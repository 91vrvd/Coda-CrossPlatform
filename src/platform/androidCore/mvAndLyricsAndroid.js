// SPDX-License-Identifier: AGPL-3.0-or-later
import { APP_VERSION } from '../../version.js';
// Multi-platform HD MV resolver, official chorus lookup, AMLL TTML lyrics, and remote announcement/updater for Android.
import { nativeFetchJson, nativeHttp } from './httpClient.js';

const ANNOUNCEMENT_URLS = [
  'https://cdn.jsdelivr.net/gh/91vrvd/Coda@main/announcement.json',
  'https://raw.githubusercontent.com/91vrvd/Coda/main/announcement.json',
];
const RELEASE_API_URL = 'https://api.github.com/repos/91vrvd/Coda-CrossPlatform/releases/latest';

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[\(\（\[\【].*?[\)\）\]\】]/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function titleSegments(s) {
  const base = String(s || '');
  const parts = [norm(base)];
  for (const seg of base.split(/\s*[/／|｜]\s*|\s+[-—–]\s+/)) {
    const n = norm(seg);
    if (n) parts.push(n);
  }
  return [...new Set(parts.filter(Boolean))];
}

export function matchScore(targetTitle, targetArtists, candTitle, candArtists) {
  const t1 = norm(targetTitle);
  const t2 = norm(candTitle);
  if (!t1 || !t2) return 0;
  let score = 0;
  const p1 = titleSegments(targetTitle);
  const p2 = titleSegments(candTitle);
  if (t1 === t2) score += 65;
  else if (p1.some((x) => p2.includes(x))) score += 60;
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

async function resolveNetEaseMvUrlsAndroid(mvId) {
  const id = String(mvId);
  const qualities = [];
  try {
    const detail = await nativeFetchJson(
      `https://music.163.com/api/mv/detail?id=${encodeURIComponent(id)}&type=mp4`,
      { Referer: 'https://music.163.com/' },
      6000
    );
    const brs = detail?.data?.brs || {};
    for (const [k, label] of [['1080', '1080P 超清'], ['720', '720P 高清'], ['480', '480P 标清']]) {
      const u = brs[k] || brs[Number(k)];
      if (typeof u === 'string' && /^https?:\/\//i.test(u)) {
        qualities.push({
          label,
          quality: k,
          url: u.replace(/^http:\/\//i, 'https://'),
          referer: 'https://music.163.com/',
        });
      }
    }
  } catch {
    // fallback below
  }
  if (!qualities.length) {
    for (const [k, label] of [['1080', '1080P 超清'], ['720', '720P 高清'], ['480', '480P 标清']]) {
      try {
        const res = await nativeFetchJson(
          `https://music.163.com/api/song/enhance/play/mv/url?id=${encodeURIComponent(id)}&r=${k}`,
          { Referer: 'https://music.163.com/' },
          4500
        );
        const u = res?.data?.url;
        if (typeof u === 'string' && /^https?:\/\//i.test(u)) {
          qualities.push({
            label,
            quality: k,
            url: u.replace(/^http:\/\//i, 'https://'),
            referer: 'https://music.163.com/',
          });
        }
      } catch {
        // ignore
      }
    }
  }
  return qualities;
}

async function resolveNetEaseMvs(track) {
  const out = [];
  const seenIds = new Set();
  try {
    let directMvId = track.data?.mvid || track.data?.mv || track.data?.mvId;
    if (!directMvId && track.source === 'netease' && /^\d+$/.test(String(track.id || ''))) {
      try {
        const det = await nativeFetchJson(
          `https://music.163.com/api/song/detail?ids=[${encodeURIComponent(String(track.id))}]`,
          { Referer: 'https://music.163.com/' },
          4500
        );
        directMvId = det?.songs?.[0]?.mvid || 0;
      } catch {
        // ignore
      }
    }
    if (directMvId && Number(directMvId) > 0) {
      const mid = String(directMvId);
      const qualities = await resolveNetEaseMvUrlsAndroid(mid);
      if (qualities.length) {
        seenIds.add(mid);
        out.push({
          id: `netease_mv_${mid}`,
          platform: 'netease',
          platformLabel: '网易云音乐',
          title: track.title,
          artists: track.artists || '',
          score: 100,
          qualities,
        });
      }
    }

    const q = encodeURIComponent(`${track.title} ${track.artists || ''}`.trim());
    const sr = await nativeFetchJson(
      `https://music.163.com/api/search/get?s=${q}&type=1004&limit=5&offset=0`,
      { Referer: 'https://music.163.com/' },
      6000
    );
    const mvs = sr?.result?.mvs || [];
    for (const item of mvs.slice(0, 4)) {
      const id = String(item?.id || '');
      if (!id || seenIds.has(id)) continue;
      const candArtists = Array.isArray(item.artists)
        ? item.artists.map((a) => a?.name || '').join(' / ')
        : String(item.artistName || '');
      const sc = matchScore(track.title, track.artists, item.name, candArtists);
      if (sc < 45) continue;
      const qualities = await resolveNetEaseMvUrlsAndroid(id);
      if (qualities.length) {
        seenIds.add(id);
        out.push({
          id: `netease_mv_${id}`,
          platform: 'netease',
          platformLabel: '网易云音乐',
          title: item.name || track.title,
          artists: candArtists || track.artists || '',
          coverUrl: String(item.cover || '').replace(/^http:\/\//i, 'https://'),
          durationMs: Number(item.duration) || undefined,
          score: sc,
          qualities,
        });
      }
      if (out.length >= 2) break;
    }
  } catch {
    // ignore network errors
  }
  return out;
}

async function resolveQQMvs(track) {
  const out = [];
  try {
    const vids = [];
    const directVid = track.data?.mv?.vid || track.data?.vid;
    if (typeof directVid === 'string' && directVid.length > 3) {
      vids.push({ vid: directVid, name: track.title, singer: track.artists || '', score: 100 });
    }
    const q = encodeURIComponent(`${track.title} ${track.artists || ''}`.trim());
    const sr = await nativeFetchJson(
      `https://c.y.qq.com/soso/fcgi-bin/client_search_cp?p=1&n=6&w=${q}&format=json&t=12`,
      { Referer: 'https://y.qq.com/' },
      5500
    ).catch(() => null);
    const list = Array.isArray(sr?.data?.mv?.list) ? sr.data.mv.list : [];
    for (const item of list) {
      const vid = String(item?.v_id || item?.vid || '');
      if (!vid || vids.some((x) => x.vid === vid)) continue;
      const name = String(item?.mv_name || item?.name || '').replace(/<\/?em>/gi, '');
      const singer = String(item?.singer_name || item?.singerName || '').replace(/<\/?em>/gi, '');
      const sc = matchScore(track.title, track.artists, name, singer);
      if (sc < 45) continue;
      vids.push({
        vid,
        name,
        singer,
        pic: typeof item?.mv_pic_url === 'string' ? item.mv_pic_url.replace(/^http:\/\//i, 'https://') : '',
        dur: Number(item?.duration) ? Number(item.duration) * 1000 : undefined,
        score: sc,
      });
      if (vids.length >= 2) break;
    }
    if (!vids.length) return out;

    const urlResp = await nativeHttp('https://u.y.qq.com/cgi-bin/musicu.fcg', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Referer: 'https://y.qq.com/' },
      body: JSON.stringify({
        comm: { ct: 24, cv: 4747474 },
        getMvUrl: {
          module: 'gosrf.Stream.MvUrlProxy',
          method: 'GetMvUrls',
          param: { vids: vids.map((v) => v.vid), request_typet: 10001 },
        },
      }),
      timeoutMs: 6000,
      responseType: 'text',
    });
    if (!urlResp?.ok || !urlResp?.text) return out;
    const urlJson = JSON.parse(urlResp.text);
    const dataMap = urlJson?.getMvUrl?.data || {};
    for (const v of vids) {
      const mp4List = dataMap[v.vid]?.mp4 || [];
      const qualities = [];
      const pickByType = (types, quality, label) => {
        const hit = mp4List.find(
          (m) => types.includes(Number(m?.filetype)) && Array.isArray(m?.freeflow_url) && m.freeflow_url.length > 0
        );
        if (hit) {
          const urls = hit.freeflow_url.filter((u) => typeof u === 'string' && /^https?:\/\//i.test(u));
          if (urls.length > 0) {
            qualities.push({
              quality,
              label,
              url: urls[0],
              backupUrls: urls.slice(1),
              referer: 'https://y.qq.com/',
            });
          }
        }
      };
      pickByType([40, 50], '1080', '1080P 超清');
      pickByType([30], '720', '720P 高清');
      pickByType([20, 10], '480', '480P 标清');
      if (qualities.length) {
        out.push({
          id: `qq_mv_${v.vid}`,
          platform: 'qq',
          platformLabel: 'QQ 音乐',
          title: v.name || track.title,
          artists: v.singer || track.artists || '',
          coverUrl: v.pic,
          durationMs: v.dur,
          score: v.score,
          qualities,
        });
      }
    }
  } catch {
    // ignore
  }
  return out;
}

export function extractKuGouMvQualities(mvdata) {
  const qualities = [];
  const addQ = (node, quality, label) => {
    // IMPORTANT: Keep original http:// protocol for KuGou MV CDNs (fsmvpc.kugou.com / fsmvpc.tx.kugou.com).
    // Rewriting to https:// triggers TLS cert hostname mismatch errors!
    // Streams play through LocalAudioProxyServer (127.0.0.1) so http:// has zero mixed-content issues.
    const primary = typeof node?.downurl === 'string' && /^https?:\/\//i.test(node.downurl) ? node.downurl : '';
    const backups = Array.isArray(node?.backupdownurl)
      ? node.backupdownurl.filter((u) => typeof u === 'string' && /^https?:\/\//i.test(u) && u !== primary)
      : [];
    const first = primary || backups[0];
    if (first) {
      qualities.push({
        label,
        quality,
        url: first,
        backupUrls: primary ? backups : backups.slice(1),
        referer: 'https://www.kugou.com/',
      });
    }
  };
  addQ(mvdata?.rq || mvdata?.sq, '1080', '1080P 超清');
  addQ(mvdata?.hd, '720', '720P 高清');
  addQ(mvdata?.sd || mvdata?.le, '480', '480P 标清');
  return qualities;
}

async function resolveKuGouMvByHashAndroid(hash, meta) {
  try {
    const info = await nativeFetchJson(
      `https://m.kugou.com/app/i/mv.php?cmd=100&hash=${encodeURIComponent(hash)}&ismp3=1&ext=mp4`,
      { Referer: 'https://www.kugou.com/' },
      6000
    );
    const qualities = extractKuGouMvQualities(info?.mvdata || {});
    if (!qualities.length) return null;
    return {
      id: `kugou_mv_${hash}`,
      platform: 'kugou',
      platformLabel: '酷狗音乐',
      title: meta.title,
      artists: meta.artists || '',
      coverUrl: meta.coverUrl || '',
      durationMs: meta.durationMs,
      score: meta.score,
      qualities,
    };
  } catch {
    return null;
  }
}

async function resolveKuGouMvs(track) {
  const out = [];
  const seenHashes = new Set();
  const directHash = String(track.data?.mvhash || track.data?.mvHash || track.data?.MvHash || '').trim();
  if (directHash && directHash.length >= 16) {
    const hit = await resolveKuGouMvByHashAndroid(directHash, {
      title: track.title,
      artists: track.artists || '',
      score: 100,
    });
    if (hit) {
      seenHashes.add(directHash.toUpperCase());
      out.push(hit);
    }
  }
  try {
    const q = encodeURIComponent(`${track.title} ${track.artists || ''}`.trim());
    const sr = await nativeFetchJson(
      `https://mvsearch.kugou.com/mv_search?keyword=${q}&page=1&pagesize=6&platform=WebFilter`,
      { Referer: 'https://www.kugou.com/' },
      6000
    );
    for (const item of (sr?.data?.lists || []).slice(0, 4)) {
      const hash = String(item?.MvHash || item?.Hash || '').trim();
      if (!hash || seenHashes.has(hash.toUpperCase())) continue;
      const name = String(item?.MvName || '').replace(/<\/?em>/gi, '').trim();
      const singer = String(item?.SingerName || '').replace(/<\/?em>/gi, '').trim();
      const sc = matchScore(track.title, track.artists, name, singer);
      if (sc < 45) continue;
      const hit = await resolveKuGouMvByHashAndroid(hash, {
        title: name || track.title,
        artists: singer || track.artists || '',
        coverUrl: typeof item?.Pic === 'string' ? item.Pic.replace('{size}', '400').replace(/^http:\/\//i, 'https://') : '',
        durationMs: Number(item?.Duration) ? Number(item.Duration) * 1000 : undefined,
        score: sc,
      });
      if (hit) {
        seenHashes.add(hash.toUpperCase());
        out.push(hit);
      }
      if (out.length >= 2) break;
    }
  } catch {
    // ignore
  }
  return out;
}

export async function resolveTrackMvsAndroid(track) {
  if (!track?.title) return [];
  const results = await Promise.allSettled([
    resolveNetEaseMvs(track),
    resolveQQMvs(track),
    resolveKuGouMvs(track),
  ]);
  const all = [];
  for (const r of results) {
    if (r.status === 'fulfilled' && Array.isArray(r.value)) all.push(...r.value);
  }
  all.sort((a, b) => {
    const rankA = (a.score || 50) + (a.platform === track.source ? 12 : 0) + (a.qualities?.length || 0) * 2;
    const rankB = (b.score || 50) + (b.platform === track.source ? 12 : 0) + (b.qualities?.length || 0) * 2;
    return rankB - rankA;
  });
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
      htmlUrl: data?.html_url || 'https://github.com/91vrvd/Coda-CrossPlatform/releases',
      hasUpdate: Boolean(latestVersion && latestVersion !== currentVersion),
    };
  } catch (err) {
    return { ok: false, currentVersion, hasUpdate: false, error: String(err?.message || err) };
  }
}
