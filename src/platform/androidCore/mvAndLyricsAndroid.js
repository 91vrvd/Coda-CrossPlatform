// SPDX-License-Identifier: AGPL-3.0-or-later
import { APP_VERSION } from '../../version.js';
// Multi-platform HD MV resolver, official chorus lookup, AMLL TTML lyrics, and remote announcement/updater for Android.
import { nativeFetchJson, nativeHttp } from './httpClient.js';

const ANNOUNCEMENT_URLS = [
  'https://cdn.jsdelivr.net/gh/91vrvd/Coda@main/announcement.json',
  'https://raw.githubusercontent.com/91vrvd/Coda/main/announcement.json',
];
const RELEASE_API_URL = 'https://api.github.com/repos/91vrvd/Coda/releases/latest';

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[\(\（\[\【].*?[\)\）\]\】]/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function matchScore(targetTitle, targetArtists, candTitle, candArtists) {
  const t1 = norm(targetTitle);
  const t2 = norm(candTitle);
  if (!t1 || !t2) return 0;
  let score = 0;
  if (t1 === t2) score += 65;
  else if (t2.includes(t1) || t1.includes(t2)) score += 45;
  else {
    const w1 = new Set(t1.split(' '));
    const w2 = new Set(t2.split(' '));
    let hit = 0;
    for (const w of w1) if (w && w2.has(w)) hit++;
    if (w1.size > 0) score += Math.round((hit / w1.size) * 40);
  }
  const a1 = norm(targetArtists);
  const a2 = norm(candArtists);
  if (a1 && a2) {
    if (a1 === a2 || a2.includes(a1) || a1.includes(a2)) score += 35;
    else {
      const aw1 = a1.split(' ').filter(Boolean);
      if (aw1.some((w) => a2.includes(w))) score += 20;
    }
  }
  return Math.min(100, score);
}

async function resolveNetEaseMvs(track) {
  const out = [];
  try {
    const q = encodeURIComponent(`${track.title} ${track.artists || ''}`.trim());
    const sr = await nativeFetchJson(
      `https://music.163.com/api/search/get?s=${q}&type=1004&limit=4&offset=0`,
      { Referer: 'https://music.163.com/' },
      6000
    );
    const mvs = sr?.result?.mvs || [];
    for (const item of mvs.slice(0, 3)) {
      const id = String(item?.id || '');
      if (!id) continue;
      const sc = matchScore(track.title, track.artists, item.name, item.artistName);
      if (sc < 45) continue;
      const detail = await nativeFetchJson(
        `https://music.163.com/api/mv/detail?id=${encodeURIComponent(id)}&type=mp4`,
        { Referer: 'https://music.163.com/' },
        6000
      );
      const brs = detail?.data?.brs || {};
      const qualities = Object.entries(brs)
        .filter(([, u]) => typeof u === 'string' && /^https?:\/\//i.test(u))
        .map(([k, u]) => ({ label: `${k}P`, quality: String(k), url: u.replace(/^http:\/\//i, 'https://'), referer: 'https://music.163.com/' }))
        .sort((a, b) => Number(b.quality) - Number(a.quality));
      if (qualities.length) {
        out.push({
          id: `netease_mv_${id}`,
          platform: 'netease',
          title: item.name || track.title,
          artists: item.artistName || track.artists || '',
          coverUrl: String(item.cover || '').replace(/^http:\/\//i, 'https://'),
          durationMs: Number(item.duration) || undefined,
          score: sc,
          qualities,
        });
      }
    }
  } catch {
    // ignore network errors
  }
  return out;
}

async function resolveKuGouMvs(track) {
  const out = [];
  try {
    const q = encodeURIComponent(`${track.title} ${track.artists || ''}`.trim());
    const sr = await nativeFetchJson(
      `https://mvsearch.kugou.com/mv_search?keyword=${q}&page=1&pagesize=4&platform=WebFilter`,
      { Referer: 'https://www.kugou.com/' },
      6000
    );
    for (const item of (sr?.data?.lists || []).slice(0, 2)) {
      const hash = String(item?.MvHash || item?.Hash || '').trim();
      if (!hash) continue;
      const name = String(item?.MvName || '').replace(/<\/?em>/gi, '').trim();
      const singer = String(item?.SingerName || '').replace(/<\/?em>/gi, '').trim();
      const sc = matchScore(track.title, track.artists, name, singer);
      if (sc < 45) continue;
      const info = await nativeFetchJson(
        `https://m.kugou.com/app/i/mv.php?cmd=100&hash=${encodeURIComponent(hash)}&ismp3=1&ext=mp4`,
        { Referer: 'https://m.kugou.com/' },
        6000
      );
      const mvdata = info?.mvdata || {};
      const qualities = [];
      for (const [k, label, qnum] of [['rq', '1080P', '1080'], ['sq', '720P', '720'], ['hd', '720P', '720'], ['le', '480P', '480']]) {
        const u = mvdata?.[k]?.downurl;
        if (typeof u === 'string' && /^https?:\/\//i.test(u)) {
          qualities.push({ label, quality: qnum, url: u.replace(/^http:\/\//i, 'https://'), referer: 'https://www.kugou.com/' });
        }
      }
      if (qualities.length) {
        out.push({
          id: `kugou_mv_${hash}`,
          platform: 'kugou',
          title: name || track.title,
          artists: singer || track.artists || '',
          coverUrl: typeof item?.Pic === 'string' ? item.Pic.replace('{size}', '400').replace(/^http:\/\//i, 'https://') : '',
          durationMs: Number(item?.Duration) ? Number(item.Duration) * 1000 : undefined,
          score: sc,
          qualities,
        });
      }
    }
  } catch {
    // ignore
  }
  return out;
}

export async function resolveTrackMvsAndroid(track) {
  if (!track?.title) return [];
  const results = await Promise.allSettled([resolveNetEaseMvs(track), resolveKuGouMvs(track)]);
  const all = [];
  for (const r of results) {
    if (r.status === 'fulfilled' && Array.isArray(r.value)) all.push(...r.value);
  }
  all.sort((a, b) => ((b.score || 50) + (b.platform === track.source ? 12 : 0)) - ((a.score || 50) + (a.platform === track.source ? 12 : 0)));
  return all;
}

const chorusCache = new Map();
export async function fetchChorusAndroid(track) {
  if (!track?.title) return null;
  const key = `${track.source}:${track.id}:${norm(track.title)}`;
  if (chorusCache.has(key)) return chorusCache.get(key);
  let neId = track.source === 'netease' && /^\d+$/.test(String(track.id)) ? String(track.id) : '';
  if (!neId) {
    try {
      const q = encodeURIComponent(`${track.title} ${track.artists || ''}`.trim());
      const sr = await nativeFetchJson(
        `https://music.163.com/api/search/get?s=${q}&type=1&limit=3&offset=0`,
        { Referer: 'https://music.163.com/' },
        4000
      );
      const best = (sr?.result?.songs || []).find((s) => {
        const ar = Array.isArray(s?.artists) ? s.artists.map((a) => a?.name || '').join(' ') : '';
        return matchScore(track.title, track.artists, s?.name, ar) >= 60;
      });
      if (best?.id) neId = String(best.id);
    } catch {
      // ignore
    }
  }
  if (!neId) {
    chorusCache.set(key, null);
    return null;
  }
  try {
    const res = await nativeFetchJson(
      `https://music.163.com/api/song/chorus?id=${encodeURIComponent(neId)}`,
      { Referer: 'https://music.163.com/' },
      4000
    );
    const first = (res?.chorus || []).find((c) => Number(c?.startTime) > 0 && Number(c?.endTime) > Number(c?.startTime));
    const val = first ? { startSec: Math.round(first.startTime / 100) / 10, endSec: Math.round(first.endTime / 100) / 10 } : null;
    chorusCache.set(key, val);
    return val;
  } catch {
    chorusCache.set(key, null);
    return null;
  }
}

export async function fetchLyricsAndroid(track) {
  if (!track?.title) return { lrc: '', tlyric: '', romalrc: '', ttml: '', source: 'none' };
  let neId = track.source === 'netease' && /^\d+$/.test(String(track.id)) ? String(track.id) : '';
  if (!neId) {
    try {
      const q = encodeURIComponent(`${track.title} ${track.artists || ''}`.trim());
      const sr = await nativeFetchJson(
        `https://music.163.com/api/search/get?s=${q}&type=1&limit=3&offset=0`,
        { Referer: 'https://music.163.com/' },
        5000
      );
      const best = (sr?.result?.songs || []).find((s) => {
        const ar = Array.isArray(s?.artists) ? s.artists.map((a) => a?.name || '').join(' ') : '';
        return matchScore(track.title, track.artists, s?.name, ar) >= 55;
      });
      if (best?.id) neId = String(best.id);
    } catch {
      // ignore
    }
  }
  if (!neId) return { lrc: '', tlyric: '', romalrc: '', ttml: '', source: 'none' };

  // Try AMLL TTML DB first for word-by-word & duet lyrics
  let ttml = '';
  try {
    const r = await nativeHttp(
      `https://raw.githubusercontent.com/amll-dev/amll-ttml-db/main/ncm-lyrics/${encodeURIComponent(neId)}.ttml`,
      { method: 'GET', timeoutMs: 4500, responseType: 'text' }
    );
    if (r.ok && r.text && r.text.includes('<tt')) ttml = r.text;
  } catch {
    // fallback to standard LRC
  }

  try {
    const res = await nativeFetchJson(
      `https://music.163.com/api/song/lyric?id=${encodeURIComponent(neId)}&lv=1&kv=1&tv=1&rv=1&yv=1`,
      { Referer: 'https://music.163.com/' },
      5000
    );
    return {
      lrc: res?.lrc?.lyric || '',
      tlyric: res?.tlyric?.lyric || '',
      romalrc: res?.romalrc?.lyric || '',
      yrc: res?.yrc?.lyric || '',
      ttml,
      source: ttml ? 'amll-ttml' : 'netease',
    };
  } catch {
    return { lrc: '', tlyric: '', romalrc: '', ttml, source: ttml ? 'amll-ttml' : 'none' };
  }
}

export async function fetchAnnouncementAndroid(currentVersion = APP_VERSION) {
  for (const url of ANNOUNCEMENT_URLS) {
    try {
      const data = await nativeFetchJson(url, { Accept: 'application/json' }, 7000);
      if (!data || typeof data !== 'object' || !data.enabled) {
        return { enabled: false, announcement: null };
      }
      if (data.expiresAt && Date.now() > Date.parse(data.expiresAt)) {
        return { enabled: false, announcement: null };
      }
      return { enabled: true, sourceUrl: url, announcement: data, currentVersion };
    } catch {
      // try next mirror
    }
  }
  return { enabled: false, announcement: null };
}

export async function checkAppUpdateAndroid(currentVersion = APP_VERSION, githubToken = '') {
  try {
    const headers = { Accept: 'application/json' };
    if (githubToken) headers.Authorization = `Bearer ${githubToken}`;
    const data = await nativeFetchJson(RELEASE_API_URL, headers, 7000);
    const tag = String(data?.tag_name || '');
    const latestVersion = tag.replace(/^v/i, '');
    return {
      ok: true,
      currentVersion,
      latestVersion,
      tagName: tag,
      name: String(data?.name || tag),
      notes: String(data?.body || ''),
      htmlUrl: data?.html_url || 'https://github.com/91vrvd/Coda/releases',
      hasUpdate: Boolean(latestVersion && latestVersion !== currentVersion),
    };
  } catch (err) {
    return { ok: false, currentVersion, hasUpdate: false, error: String(err?.message || err) };
  }
}
