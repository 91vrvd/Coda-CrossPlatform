// SPDX-License-Identifier: AGPL-3.0-or-later
// Unified 7-mode playback engine + zero-AI local multi-signal Music Roaming
// matching Apple Coda PlaybackMode & MusicRoamingEngine parity.

export const PLAYBACK_MODES = [
  { id: 'sequence', shortTitle: '顺序', label: '顺序播放', desc: '按歌单顺序播完后停止', icon: '→|' },
  { id: 'loop', shortTitle: '循环', label: '列表循环', desc: '播完列表后从头循环播放', icon: '↻' },
  { id: 'single', shortTitle: '单曲', label: '单曲循环', desc: '持续循环播放当前歌曲', icon: '↻1' },
  { id: 'shuffle', shortTitle: '随机', label: '随机播放', desc: '乱序播放当前列表，不重复已播曲目', icon: '⇄' },
  { id: 'roaming', shortTitle: '漫游', label: '音乐漫游', desc: '结合口味、收藏与跳过记录智能续播相似好歌', icon: '◉' },
  { id: 'libraryShuffle', shortTitle: '全库', label: '全库随机', desc: '打散曲库所有收藏、歌单与历史曲目随机播放', icon: '✦' },
  { id: 'stopAfterCurrent', shortTitle: '播完停', label: '播完停止', desc: '当前歌曲自然播放结束后自动暂停', icon: '■' },
];

export const PLAYBACK_MODE_STORAGE_KEY = 'coda_unified_playback_mode_v1';
export const ACTIVE_PLAYLIST_STORAGE_KEY = 'coda_active_playlist_v1';
export const ROAMING_FEEDBACK_STORAGE_KEY = 'coda_roaming_feedback_v1';

export function getPlaybackModeMeta(modeId) {
  return PLAYBACK_MODES.find((m) => m.id === modeId) || PLAYBACK_MODES[1];
}

export function normalizePlaybackMode(raw) {
  if (PLAYBACK_MODES.some((m) => m.id === raw)) return raw;
  if (raw === 'sequential') return 'sequence';
  if (raw === 'listLoop') return 'loop';
  if (raw === 'singleLoop') return 'single';
  return 'loop';
}

export function nextPlaybackMode(current) {
  const normalized = normalizePlaybackMode(current);
  const idx = PLAYBACK_MODES.findIndex((m) => m.id === normalized);
  return PLAYBACK_MODES[(idx + 1) % PLAYBACK_MODES.length].id;
}

export function resolveNextTrackIndex({ queueLength, currentIndex, mode, userInitiated = false, lastTrackId = null, queue = null }) {
  if (!queueLength || queueLength <= 0) return -1;
  const m = normalizePlaybackMode(mode);
  if (m === 'stopAfterCurrent' && !userInitiated) return -1;
  if (m === 'single' && !userInitiated) return currentIndex >= 0 ? currentIndex : 0;

  if ((m === 'shuffle' || m === 'libraryShuffle') && queueLength > 1) {
    const candidates = [];
    for (let i = 0; i < queueLength; i += 1) {
      if (i === currentIndex) continue;
      if (lastTrackId != null && queue && queue[i]?.id === lastTrackId) continue;
      candidates.push(i);
    }
    if (candidates.length > 0) {
      return candidates[Math.floor(Math.random() * candidates.length)];
    }
    return (currentIndex + 1) % queueLength;
  }

  const next = currentIndex + 1;
  if (next < queueLength) return next;
  if (m === 'sequence' || m === 'stopAfterCurrent') return -1;
  return 0;
}

export function createEmptyRoamingFeedback() {
  return {
    skipByTrack: {},
    skipByArtist: {},
    completeByArtist: {},
    recentIds: [],
  };
}

export function recordRoamingTransition(feedback, track, { listenedSeconds = 0, duration = 0, userSkipped = false } = {}) {
  const state = feedback ? {
    skipByTrack: { ...(feedback.skipByTrack || {}) },
    skipByArtist: { ...(feedback.skipByArtist || {}) },
    completeByArtist: { ...(feedback.completeByArtist || {}) },
    recentIds: Array.isArray(feedback.recentIds) ? [...feedback.recentIds] : [],
  } : createEmptyRoamingFeedback();
  if (!track) return state;

  const tid = String(track.id ?? track.songId ?? '');
  const artist = String(track.artists || track.artist || '').trim().toLowerCase();
  const dur = Number(duration || track.duration || 0);
  const listened = Number(listenedSeconds || 0);

  if (tid) {
    state.recentIds = [tid, ...state.recentIds.filter((x) => x !== tid)].slice(0, 60);
  }

  const isEarlySkip = userSkipped && ((dur >= 45 && listened < 20) || listened < 12);
  if (isEarlySkip) {
    if (tid) state.skipByTrack[tid] = Math.min(6, (state.skipByTrack[tid] || 0) + 1);
    if (artist) state.skipByArtist[artist] = Math.min(8, (state.skipByArtist[artist] || 0) + 1);
  } else if ((dur > 10 && listened / dur >= 0.65) || listened >= 90) {
    if (artist) state.completeByArtist[artist] = Math.min(20, (state.completeByArtist[artist] || 0) + 1);
    if (tid && state.skipByTrack[tid] > 0) state.skipByTrack[tid] -= 1;
  }
  return state;
}

function detectScript(str = '') {
  if (/[\u3040-\u30ff]/.test(str)) return 'ja';
  if (/[\uac00-\ud7af]/.test(str)) return 'ko';
  if (/[\u4e00-\u9fff]/.test(str)) return 'zh';
  if (/[a-zA-Z]/.test(str)) return 'en';
  return 'other';
}

export function buildLocalRoamingQueue({
  seed = null,
  candidates = [],
  likedIds = new Set(),
  currentPlaylistId = null,
  feedback = createEmptyRoamingFeedback(),
  limit = 20,
}) {
  if (!Array.isArray(candidates) || candidates.length === 0 || limit <= 0) return [];
  const seedId = seed ? String(seed.id ?? '') : '';
  const seedArtist = seed ? String(seed.artists || seed.artist || '').trim().toLowerCase() : '';
  const seedAlbum = seed ? String(seed.album || '').trim().toLowerCase() : '';
  const seedScript = seed ? detectScript(seed.title || seed.name || '') : null;
  const seedDur = Number(seed?.duration || 0);
  const recentSet = new Set((feedback?.recentIds || []).map(String));

  const seen = new Set();
  const deduped = [];
  for (const item of candidates) {
    const tr = item?.track || item;
    if (!tr) continue;
    const tid = String(tr.id ?? tr.songId ?? '');
    if (!tid || tid === seedId || seen.has(tid)) continue;
    seen.add(tid);
    deduped.push({
      track: tr,
      originPlaylistId: item?.originPlaylistId || 'library',
      isFavorite: Boolean(item?.isFavorite || likedIds.has?.(tid) || likedIds.has?.(tr.id)),
    });
  }

  const scored = deduped.map((c) => {
    const tr = c.track;
    const tid = String(tr.id ?? tr.songId ?? '');
    const artist = String(tr.artists || tr.artist || '').trim().toLowerCase();
    const album = String(tr.album || '').trim().toLowerCase();
    const dur = Number(tr.duration || 0);
    let score = 0;

    if (seed) {
      if (seedArtist && artist && (artist === seedArtist || artist.includes(seedArtist) || seedArtist.includes(artist))) score += 4.5;
      if (seedAlbum && album && album === seedAlbum) score += 2.0;
      if (seedScript && detectScript(tr.title || tr.name || '') === seedScript) score += 1.2;
      if (seedDur > 0 && dur > 0 && Math.abs(seedDur - dur) <= 45) score += 0.8;
    }
    if (c.isFavorite) score += 1.8;
    if (artist && feedback?.completeByArtist?.[artist]) score += Math.min(3.0, feedback.completeByArtist[artist] * 0.45);
    if (currentPlaylistId && c.originPlaylistId !== currentPlaylistId) score += 1.6;
    if (feedback?.skipByTrack?.[tid]) score -= feedback.skipByTrack[tid] * 4.5;
    if (artist && feedback?.skipByArtist?.[artist]) score -= Math.min(6.0, feedback.skipByArtist[artist] * 1.2);
    if (recentSet.has(tid)) score -= 7.0;

    return { track: tr, artist, score };
  });

  scored.sort((a, b) => b.score - a.score);

  // Spread consecutive identical artists when alternatives exist
  const remaining = [...scored];
  const out = [];
  let lastArtist = '';
  while (remaining.length > 0 && out.length < limit) {
    const idx = remaining.findIndex((item) => !lastArtist || item.artist !== lastArtist);
    const picked = remaining.splice(idx >= 0 ? idx : 0, 1)[0];
    out.push(picked.track);
    lastArtist = picked.artist;
  }
  return out;
}

export function loadPersistedPlaybackMode(storage) {
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    const raw = store?.getItem(PLAYBACK_MODE_STORAGE_KEY);
    return raw ? normalizePlaybackMode(raw) : null;
  } catch {
    return null;
  }
}

export function savePersistedPlaybackMode(mode, storage) {
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    store?.setItem(PLAYBACK_MODE_STORAGE_KEY, normalizePlaybackMode(mode));
  } catch {
    // ignore storage errors
  }
}
