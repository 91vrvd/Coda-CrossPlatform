// SPDX-License-Identifier: AGPL-3.0-or-later
// Listening Report analytics: day / week / month / year / all, 3-scope (All / Local / Cloud),
// album & platform rankings, 10s cross-source deduplication, CSV (UTF-8 BOM) & JSON v2 backup.

const DAY_MS = 24 * 60 * 60 * 1000;

export function windowCutoffMs(windowKey, now = Date.now()) {
  if (windowKey === 'day') return now - DAY_MS;
  if (windowKey === 'week') return now - 7 * DAY_MS;
  if (windowKey === 'month') return now - 30 * DAY_MS;
  if (windowKey === 'year') return now - 365 * DAY_MS;
  return 0;
}

export function normalizeReportScope(scope) {
  if (scope === 'local' || scope === 'cloud') return scope;
  return 'all';
}

export function deduplicateCrossSourceEvents(entries = [], windowMs = 10_000) {
  if (!Array.isArray(entries) || entries.length <= 1) return { items: Array.isArray(entries) ? [...entries] : [], removed: 0 };
  const sorted = [...entries].filter(Boolean).sort((a, b) => Number(a.playedAt || 0) - Number(b.playedAt || 0));
  const kept = [];
  const indexByKey = new Map();
  let removed = 0;

  for (const entry of sorted) {
    const title = String(entry.track?.title || entry.title || entry.track?.name || '').trim().toLowerCase();
    const artists = String(entry.track?.artists || entry.artists || '').trim().toLowerCase();
    const key = title ? `${title}|${artists}` : String(entry.track?.id || entry.id || Math.random());
    const playedAt = Number(entry.playedAt || 0);
    const candidates = indexByKey.get(key) || [];
    const matchIdx = candidates.find((idx) => Math.abs(Number(kept[idx].playedAt || 0) - playedAt) <= windowMs);
    if (matchIdx !== undefined) {
      if (Number(entry.playedSeconds || 0) > Number(kept[matchIdx].playedSeconds || 0)) {
        kept[matchIdx] = entry;
      }
      removed += 1;
    } else {
      candidates.push(kept.length);
      indexByKey.set(key, candidates);
      kept.push(entry);
    }
  }
  return { items: kept, removed };
}

export function computeListeningReport({
  playHistory = [],
  importedPlayHistory = {},
  windowKey = 'all',
  scope = 'all',
  now = Date.now(),
} = {}) {
  const activeScope = normalizeReportScope(scope);
  const cutoff = windowCutoffMs(windowKey, now);
  const snapshots = Array.isArray(importedPlayHistory)
    ? importedPlayHistory
    : Object.values(importedPlayHistory || {});

  const localItems = (Array.isArray(playHistory) ? playHistory : []).filter(
    (entry) => entry && (cutoff === 0 || Number(entry.playedAt || 0) >= cutoff)
  );

  const cloudItems = [];
  for (const snap of snapshots) {
    for (const entry of snap?.entries || []) {
      if (!entry) continue;
      if (cutoff === 0 || Number(entry.playedAt || 0) >= cutoff) {
        cloudItems.push(entry);
      }
    }
  }

  const localSeconds = localItems.reduce((sum, item) => sum + Math.max(0, Number(item.playedSeconds || 0)), 0);
  const cloudSeconds = cloudItems.reduce((sum, item) => sum + Math.max(0, Number(item.playedSeconds || 0)), 0);
  const localPlays = localItems.length;
  const cloudPlays = cloudItems.reduce((sum, item) => sum + Math.max(1, Number(item.playCount || 1)), 0);

  const localMinutes = Math.round(localSeconds / 60);
  const cloudMinutes = Math.round(cloudSeconds / 60);
  const totalMinutes = Math.round((localSeconds + cloudSeconds) / 60);
  const totalPlays = localPlays + cloudPlays;

  const scopedRaw = activeScope === 'local' ? localItems : activeScope === 'cloud' ? cloudItems : [...localItems, ...cloudItems];
  const deduped = activeScope === 'all' ? deduplicateCrossSourceEvents(scopedRaw) : { items: scopedRaw, removed: 0 };
  const scopedItems = deduped.items;

  const scopedMinutes =
    activeScope === 'local' ? localMinutes : activeScope === 'cloud' ? cloudMinutes : totalMinutes;
  const scopedPlays =
    activeScope === 'local' ? localPlays : activeScope === 'cloud' ? cloudPlays : totalPlays;

  const artistCounts = new Map();
  const albumMap = new Map();
  const platformMap = new Map();

  for (const item of scopedItems) {
    const plays = Math.max(1, Number(item.playCount || 1));
    const sec = Math.max(0, Number(item.playedSeconds || 0));
    const artist = (item.track?.artists || item.artists || '未知歌手').trim() || '未知歌手';
    artistCounts.set(artist, (artistCounts.get(artist) || 0) + plays);

    const album = String(item.track?.album || item.album || '').trim();
    if (album) {
      const aKey = `${album.toLowerCase()}|${artist.toLowerCase()}`;
      const prev = albumMap.get(aKey) || { name: album, artist, plays: 0, seconds: 0 };
      prev.plays += plays;
      prev.seconds += sec;
      albumMap.set(aKey, prev);
    }

    const platform = String(item.track?.source || item.source || 'local').trim() || 'local';
    const prevPlat = platformMap.get(platform) || { platform, plays: 0, seconds: 0 };
    prevPlat.plays += plays;
    prevPlat.seconds += sec;
    platformMap.set(platform, prevPlat);
  }

  const topArtists = Array.from(artistCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  const topAlbums = Array.from(albumMap.values())
    .sort((a, b) => (b.plays - a.plays) || (b.seconds - a.seconds))
    .slice(0, 8);
  const platformStats = Array.from(platformMap.values())
    .sort((a, b) => (b.seconds - a.seconds) || (b.plays - a.plays));

  return {
    scope: activeScope,
    windowKey,
    snapshotCount: snapshots.length,
    localMinutes,
    cloudMinutes,
    totalMinutes,
    localPlays,
    cloudPlays,
    totalPlays,
    scopedMinutes,
    scopedPlays,
    deduplicatedCount: deduped.removed,
    topArtists,
    topAlbums,
    platformStats,
  };
}

export function exportListeningHistoryCSV(entries = []) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = ['\uFEFF时间,歌名,歌手,专辑,平台,实听秒数,播放次数'];
  for (const item of [...entries].filter(Boolean).sort((a, b) => Number(b.playedAt || 0) - Number(a.playedAt || 0))) {
    const iso = item.playedAt ? new Date(Number(item.playedAt)).toISOString() : '';
    const title = item.track?.title || item.title || '';
    const artist = item.track?.artists || item.artists || '';
    const album = item.track?.album || item.album || '';
    const source = item.track?.source || item.source || 'local';
    const sec = Math.max(0, Math.round(Number(item.playedSeconds || 0)));
    const plays = Math.max(1, Number(item.playCount || 1));
    lines.push([iso, esc(title), esc(artist), esc(album), esc(source), sec, plays].join(','));
  }
  return lines.join('\n');
}

export function encodeListeningBackupV2({ playHistory = [], importedPlayHistory = {} } = {}) {
  return JSON.stringify({
    format: 2,
    exportedAt: new Date().toISOString(),
    playHistory,
    importedPlayHistory,
  });
}

export function decodeListeningBackupV2(raw) {
  const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (!obj || typeof obj !== 'object') throw new Error('无效的听歌备份数据');
  return {
    playHistory: Array.isArray(obj.playHistory) ? obj.playHistory : [],
    importedPlayHistory: obj.importedPlayHistory && typeof obj.importedPlayHistory === 'object' ? obj.importedPlayHistory : {},
  };
}
