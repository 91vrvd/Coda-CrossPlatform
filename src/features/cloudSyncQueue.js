// SPDX-License-Identifier: AGPL-3.0-or-later
// Cross-platform cloud sync capability matrix + persistent retry outbox
// with strict deduplication, account isolation, and exponential backoff.

export const CLOUD_SYNC_OUTBOX_KEY = 'coda_cloud_sync_outbox_v1';
export const MAX_OUTBOX_ITEMS = 500;
export const OUTBOX_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;
export const MIN_SCROBBLE_SECONDS = 5;

export const PLATFORM_SYNC_CAPABILITIES = {
  netease: {
    id: 'netease',
    name: '网易云音乐',
    uploadsPlaybackLog: true,
    uploadsRecentPlay: true,
    syncsFavoritesAndPlaylists: true,
    pullsListeningHistory: true,
    pullsRankingsAndStats: true,
    uploadLevelTitle: '真实时长上报',
    limitationNote: '支持插件 reports@1 或原生 weblog 写入听歌记录、排行与最近播放',
  },
  kugou: {
    id: 'kugou',
    name: '酷狗音乐',
    uploadsPlaybackLog: true,
    uploadsRecentPlay: true,
    syncsFavoritesAndPlaylists: true,
    pullsListeningHistory: true,
    pullsRankingsAndStats: true,
    uploadLevelTitle: '真实时长上报',
    limitationNote: '依赖插件 CSCC 协议上报；拉取与收藏双向同步',
  },
  bodian: {
    id: 'bodian',
    name: '波点音乐',
    uploadsPlaybackLog: false,
    uploadsRecentPlay: true,
    syncsFavoritesAndPlaylists: true,
    pullsListeningHistory: true,
    pullsRankingsAndStats: false,
    uploadLevelTitle: '最近播放上报',
    limitationNote: '平台接口仅支持最近播放写入',
  },
  qishui: {
    id: 'qishui',
    name: '汽水音乐',
    uploadsPlaybackLog: false,
    uploadsRecentPlay: true,
    syncsFavoritesAndPlaylists: true,
    pullsListeningHistory: true,
    pullsRankingsAndStats: false,
    uploadLevelTitle: '最近播放上报',
    limitationNote: '平台接口仅支持最近播放写入',
  },
  youtubeMusic: {
    id: 'youtubeMusic',
    name: 'YouTube Music',
    uploadsPlaybackLog: true,
    uploadsRecentPlay: true,
    syncsFavoritesAndPlaylists: true,
    pullsListeningHistory: true,
    pullsRankingsAndStats: false,
    uploadLevelTitle: '真实时长上报',
    limitationNote: '依赖插件 reports@1 汇报播放记录',
  },
  qq: {
    id: 'qq',
    name: 'QQ 音乐',
    uploadsPlaybackLog: false,
    uploadsRecentPlay: false,
    syncsFavoritesAndPlaylists: true,
    pullsListeningHistory: true,
    pullsRankingsAndStats: true,
    uploadLevelTitle: '暂不支持上报',
    limitationNote: '支持收藏/歌单与拉取多周期听歌榜；听歌行为上传受 QQ 协议限制暂不支持',
  },
  spotify: {
    id: 'spotify',
    name: 'Spotify',
    uploadsPlaybackLog: false,
    uploadsRecentPlay: false,
    syncsFavoritesAndPlaylists: true,
    pullsListeningHistory: false,
    pullsRankingsAndStats: false,
    uploadLevelTitle: '暂不支持上报',
    limitationNote: '支持收藏/歌单；历史建议导入 Spotify 导出 JSON',
  },
};

export function getPlatformSyncCapability(provider) {
  return PLATFORM_SYNC_CAPABILITIES[provider] || {
    id: String(provider || 'local'),
    name: String(provider || '本地'),
    uploadsPlaybackLog: false,
    uploadsRecentPlay: false,
    syncsFavoritesAndPlaylists: false,
    pullsListeningHistory: false,
    pullsRankingsAndStats: false,
    uploadLevelTitle: '仅本地',
    limitationNote: '仅保留本机听歌统计，不支持云端回写',
  };
}

export function computeBackoffMs(attempt) {
  const clamped = Math.max(1, Math.min(8, Number(attempt) || 1));
  return Math.min(3600 * 1000, 30 * 1000 * (2 ** (clamped - 1)));
}

export function isAuthFailureMessage(message = '') {
  const lower = String(message || '').toLowerCase();
  return (
    lower.includes('auth-required')
    || lower.includes('not signed in')
    || lower.includes('未登录')
    || lower.includes('登录已失效')
    || lower.includes('需要登录')
    || lower.includes('301')
    || lower.includes('401')
  );
}

export function canSubmitOutboxItem(item, activeAccountUserId) {
  if (!item || !item.accountUserId || !activeAccountUserId) return false;
  return String(item.accountUserId) === String(activeAccountUserId);
}

export function isDuplicateOutboxItem(incoming, list = []) {
  if (!incoming) return true;
  return list.some((it) => {
    if (!it) return false;
    if (incoming.eventId && it.eventId === incoming.eventId) return true;
    return (
      it.kind === incoming.kind
      && it.provider === incoming.provider
      && String(it.accountUserId) === String(incoming.accountUserId)
      && String(it.trackId) === String(incoming.trackId)
      && Math.abs(Number(it.playedAt || 0) - Number(incoming.playedAt || 0)) <= 10000
    );
  });
}

export function enqueueOutboxItem(outbox, rawItem, now = Date.now()) {
  const list = (Array.isArray(outbox) ? outbox : []).filter(
    (it) => it && now - Number(it.playedAt || 0) <= OUTBOX_RETENTION_MS
  );
  if (!rawItem || !rawItem.provider || !rawItem.accountUserId || !rawItem.trackId) {
    return list;
  }
  const cap = getPlatformSyncCapability(rawItem.provider);
  const kind = rawItem.kind || (cap.uploadsPlaybackLog ? 'playbackLog' : 'recentPlay');
  if (kind === 'playbackLog' && !cap.uploadsPlaybackLog) return list;
  if (kind === 'recentPlay' && !cap.uploadsRecentPlay) return list;
  if (kind === 'playbackLog' && Number(rawItem.heardSeconds || 0) < MIN_SCROBBLE_SECONDS) return list;

  const item = {
    eventId: rawItem.eventId || `${rawItem.provider}-${rawItem.trackId}-${Math.round(rawItem.playedAt || now)}`,
    kind,
    provider: rawItem.provider,
    accountUserId: String(rawItem.accountUserId),
    trackId: String(rawItem.trackId),
    trackName: String(rawItem.trackName || ''),
    heardSeconds: Math.max(0, Math.round(Number(rawItem.heardSeconds || 0))),
    durationSeconds: Math.max(0, Math.round(Number(rawItem.durationSeconds || 0))),
    completed: Boolean(rawItem.completed),
    playedAt: Number(rawItem.playedAt || now),
    attempts: Number(rawItem.attempts || 0),
    nextRetryAt: Number(rawItem.nextRetryAt || now),
    lastError: rawItem.lastError || '',
  };
  if (isDuplicateOutboxItem(item, list)) return list;
  const next = [...list, item];
  return next.length > MAX_OUTBOX_ITEMS ? next.slice(next.length - MAX_OUTBOX_ITEMS) : next;
}
