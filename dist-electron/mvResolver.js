"use strict";
// SPDX-License-Identifier: AGPL-3.0-or-later
// Multi-platform HD MV Resolver (NetEase / QQ Music / KuGou)
// Strictly on-demand: zero network requests unless user enables MV and clicks MV button.
Object.defineProperty(exports, "__esModule", { value: true });
exports.matchScore = matchScore;
exports.resolveTrackMvs = resolveTrackMvs;
exports.fetchOfficialNetEaseChorus = fetchOfficialNetEaseChorus;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
async function fetchJson(url, headers = {}, timeoutMs = 6000) {
    const resp = await fetch(url, {
        headers: { 'User-Agent': UA, ...headers },
        signal: AbortSignal.timeout(timeoutMs),
    });
    if (!resp.ok)
        throw new Error(`HTTP ${resp.status}`);
    return await resp.json();
}
function norm(s) {
    return String(s || '')
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[\s()[\]【】《》<>「」『』\-·,，.。/\\'"!?！？:：~～]+/g, '');
}
function stripBrackets(s) {
    return String(s || '')
        .replace(/\([^)]*\)|（[^）]*）|\[[^\]]*\]|【[^】]*】/g, '')
        .trim();
}
function artistTokens(artists) {
    return String(artists || '')
        .split(/[/、,&，;；|]+/)
        .map((x) => norm(x))
        .filter((x) => x.length >= 1);
}
function titleParts(s) {
    const base = String(s || '');
    const parts = [norm(base), norm(stripBrackets(base))];
    for (const seg of base.split(/\s*[/／|｜]\s*|\s+[-—–]\s+/)) {
        const n1 = norm(seg);
        const n2 = norm(stripBrackets(seg));
        if (n1) parts.push(n1);
        if (n2) parts.push(n2);
    }
    return [...new Set(parts.filter(Boolean))];
}
function matchScore(title, artists, candTitle, candArtists) {
    const t1 = norm(title);
    const t2 = norm(candTitle);
    const s1 = norm(stripBrackets(title));
    const s2 = norm(stripBrackets(candTitle));
    if (!t1 || !t2)
        return 0;
    let score = 0;
    const p1 = titleParts(title);
    const p2 = titleParts(candTitle);
    if (t1 === t2) {
        score += 65;
    }
    else if ((s1 && s2 && s1 === s2) || p1.some((x) => p2.includes(x))) {
        score += 58;
    }
    else {
        const a = s1 || t1;
        const b = s2 || t2;
        const minLen = Math.min(a.length, b.length);
        const maxLen = Math.max(a.length, b.length);
        if (minLen < 2)
            return 0;
        const ratio = minLen / maxLen;
        if (b.includes(a) || a.includes(b)) {
            if (ratio >= 0.55)
                score += 42;
            else if (ratio >= 0.32)
                score += 24;
            else
                return 0;
        }
        else {
            return 0;
        }
    }
    const toks1 = artistTokens(artists);
    const toks2 = artistTokens(candArtists);
    if (toks1.length > 0 && toks2.length > 0) {
        const matched = toks1.some((x) => toks2.some((y) => x === y || (Math.min(x.length, y.length) >= 2 && (x.includes(y) || y.includes(x)))));
        if (matched)
            score += 35;
        else
            score -= 22;
    }
    return score;
}
async function resolveNetEaseMvUrls(mvId) {
    const id = String(mvId);
    const qualities = [];
    try {
        const detail = await fetchJson(`https://music.163.com/api/mv/detail?id=${encodeURIComponent(id)}&type=mp4`, { Referer: 'https://music.163.com/' });
        const brs = detail?.data?.brs || {};
        const order = [
            ['1080', '1080P 超清'],
            ['720', '720P 高清'],
            ['480', '480P 标清'],
        ];
        for (const [k, label] of order) {
            const u = brs[k] || brs[Number(k)];
            if (typeof u === 'string' && /^https?:\/\//i.test(u)) {
                qualities.push({ quality: k, label, url: u.replace(/^http:\/\//i, 'https://'), referer: 'https://music.163.com/' });
            }
        }
    }
    catch {
        /* ignore */
    }
    if (qualities.length === 0) {
        for (const [k, label] of [
            ['1080', '1080P 超清'],
            ['720', '720P 高清'],
            ['480', '480P 标清'],
        ]) {
            try {
                const res = await fetchJson(`https://music.163.com/api/song/enhance/player/url?id=${encodeURIComponent(id)}&r=${k}`, { Referer: 'https://music.163.com/' }, 4000);
                const u = res?.data?.url;
                if (typeof u === 'string' && /^https?:\/\//i.test(u)) {
                    qualities.push({ quality: k, label, url: u.replace(/^http:\/\//i, 'https://'), referer: 'https://music.163.com/' });
                }
            }
            catch {
                /* ignore */
            }
        }
    }
    return qualities;
}
async function searchNetEaseMvs(track) {
    const out = [];
    const seenIds = new Set();
    // Direct mvid from NetEase track detail if available
    let directMvId = track.data?.mvid || track.data?.mv || track.data?.mvId;
    if (!directMvId && track.source === 'netease' && /^\d+$/.test(track.id)) {
        try {
            const det = await fetchJson(`https://music.163.com/api/song/detail?ids=[${encodeURIComponent(track.id)}]`, { Referer: 'https://music.163.com/' }, 4500);
            directMvId = det?.songs?.[0]?.mvid || 0;
        }
        catch {
            /* ignore */
        }
    }
    if (directMvId && Number(directMvId) > 0) {
        const mid = String(directMvId);
        const qualities = await resolveNetEaseMvUrls(mid);
        if (qualities.length > 0) {
            seenIds.add(mid);
            out.push({
                id: `ne_${mid}`,
                platform: 'netease',
                platformLabel: '网易云音乐',
                title: track.title,
                artists: track.artists,
                score: 100,
                qualities,
            });
        }
    }
    // Fallback search NetEase MV catalog (type=1004)
    try {
        const q = encodeURIComponent(`${track.title} ${track.artists}`.trim());
        const sr = await fetchJson(`https://music.163.com/api/search/get?s=${q}&type=1004&limit=5&offset=0`, { Referer: 'https://music.163.com/' }, 5000);
        const mvs = Array.isArray(sr?.result?.mvs) ? sr.result.mvs : [];
        for (const mv of mvs) {
            const mid = String(mv?.id || '');
            if (!mid || seenIds.has(mid))
                continue;
            const candArtists = Array.isArray(mv.artists)
                ? mv.artists.map((a) => a?.name || '').join(' / ')
                : String(mv.artistName || '');
            const sc = matchScore(track.title, track.artists, String(mv.name || ''), candArtists);
            if (sc < 45)
                continue;
            const qualities = await resolveNetEaseMvUrls(mid);
            if (qualities.length > 0) {
                seenIds.add(mid);
                out.push({
                    id: `ne_${mid}`,
                    platform: 'netease',
                    platformLabel: '网易云音乐',
                    title: String(mv.name || track.title),
                    artists: candArtists || track.artists,
                    coverUrl: typeof mv.cover === 'string' ? mv.cover.replace(/^http:\/\//i, 'https://') : undefined,
                    durationMs: Number(mv.duration) || undefined,
                    score: sc,
                    qualities,
                });
            }
            if (out.length >= 2)
                break;
        }
    }
    catch {
        /* ignore */
    }
    return out;
}
async function searchQQMvs(track) {
    const out = [];
    try {
        const vids = [];
        const directVid = track.data?.mv?.vid || track.data?.vid;
        if (typeof directVid === 'string' && directVid.length > 3) {
            vids.push({ vid: directVid, name: track.title, singer: track.artists, score: 100 });
        }
        // Use verified working QQ MV search endpoint (t=12); DoSearchForQQMusicDesktop search_type=4 returns empty without auth!
        const q = encodeURIComponent(`${track.title} ${track.artists}`.trim());
        const sr = await fetchJson(`https://c.y.qq.com/soso/fcgi-bin/client_search_cp?p=1&n=6&w=${q}&format=json&t=12`, { Referer: 'https://y.qq.com/' }, 5500).catch(() => null);
        const list = Array.isArray(sr?.data?.mv?.list) ? sr.data.mv.list : [];
        for (const item of list) {
            const vid = String(item?.v_id || item?.vid || '');
            if (!vid || vids.some((x) => x.vid === vid))
                continue;
            const name = String(item?.mv_name || item?.name || '').replace(/<\/?em>/gi, '');
            const singer = String(item?.singer_name || item?.singerName || '').replace(/<\/?em>/gi, '');
            const sc = matchScore(track.title, track.artists, name, singer);
            if (sc < 45)
                continue;
            vids.push({
                vid,
                name,
                singer,
                pic: typeof item?.mv_pic_url === 'string' ? item.mv_pic_url.replace(/^http:\/\//i, 'https://') : undefined,
                dur: Number(item?.duration) ? Number(item.duration) * 1000 : undefined,
                score: sc,
            });
            if (vids.length >= 2)
                break;
        }
        if (!vids.length)
            return out;
        const urlResp = await fetch('https://u.y.qq.com/cgi-bin/musicu.fcg', {
            method: 'POST',
            headers: { 'User-Agent': UA, 'Content-Type': 'application/json', Referer: 'https://y.qq.com/' },
            body: JSON.stringify({
                comm: { ct: 24, cv: 4747474 },
                getMvUrl: {
                    module: 'gosrf.Stream.MvUrlProxy',
                    method: 'GetMvUrls',
                    param: { vids: vids.map((v) => v.vid), request_typet: 10001 },
                },
            }),
            signal: AbortSignal.timeout(5500),
        });
        if (!urlResp.ok)
            return out;
        const urlJson = await urlResp.json();
        const dataMap = urlJson?.getMvUrl?.data || {};
        for (const v of vids) {
            const mp4List = dataMap[v.vid]?.mp4 || [];
            const qualities = [];
            const pickByType = (types, quality, label) => {
                const hit = mp4List.find((m) => types.includes(Number(m?.filetype)) && Array.isArray(m?.freeflow_url) && m.freeflow_url.length > 0);
                if (hit) {
                    const urls = hit.freeflow_url
                        .filter((u) => typeof u === 'string' && /^https?:\/\//i.test(u));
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
            if (qualities.length > 0) {
                out.push({
                    id: `qq_${v.vid}`,
                    platform: 'qq',
                    platformLabel: 'QQ 音乐',
                    title: v.name || track.title,
                    artists: v.singer || track.artists,
                    coverUrl: v.pic,
                    durationMs: v.dur,
                    score: v.score,
                    qualities,
                });
            }
        }
    }
    catch {
        /* ignore */
    }
    return out;
}
async function resolveKuGouMvByHash(hash, meta) {
    try {
        const det = await fetchJson(`https://m.kugou.com/app/i/mv.php?cmd=100&hash=${encodeURIComponent(hash)}&ismp3=1&ext=mp4`, { Referer: 'https://www.kugou.com/' }, 4500);
        const mvdata = det?.mvdata || {};
        const qualities = [];
        const addQ = (node, quality, label) => {
            // IMPORTANT: Keep original http:// protocol for KuGou MV CDNs (fsmvpc.kugou.com / fsmvpc.tx.kugou.com).
            // Rewriting to https:// triggers ERR_TLS_CERT_ALTNAME_INVALID in Node fetch!
            // All MV streams pass through local 127.0.0.1 audioProxy so http:// has zero mixed-content issues.
            const primary = typeof node?.downurl === 'string' && /^https?:\/\//i.test(node.downurl) ? node.downurl : '';
            const backups = Array.isArray(node?.backupdownurl)
                ? node.backupdownurl.filter((u) => typeof u === 'string' && /^https?:\/\//i.test(u) && u !== primary)
                : [];
            const first = primary || backups[0];
            if (first) {
                qualities.push({
                    quality,
                    label,
                    url: first,
                    backupUrls: primary ? backups : backups.slice(1),
                    referer: 'https://www.kugou.com/',
                });
            }
        };
        addQ(mvdata.rq || mvdata.sq, '1080', '1080P 超清');
        addQ(mvdata.hd, '720', '720P 高清');
        addQ(mvdata.sd || mvdata.le, '480', '480P 标清');
        if (qualities.length === 0)
            return null;
        return {
            id: `kg_${hash}`,
            platform: 'kugou',
            platformLabel: '酷狗音乐',
            title: meta.title,
            artists: meta.artists,
            coverUrl: meta.coverUrl,
            durationMs: meta.durationMs,
            score: meta.score,
            qualities,
        };
    }
    catch {
        return null;
    }
}
async function searchKuGouMvs(track) {
    const out = [];
    const seenHashes = new Set();
    const directHash = String(track.data?.mvhash || track.data?.mvHash || track.data?.MvHash || '').trim();
    if (directHash && directHash.length >= 16) {
        const hit = await resolveKuGouMvByHash(directHash, { title: track.title, artists: track.artists, score: 100 });
        if (hit) {
            seenHashes.add(directHash.toUpperCase());
            out.push(hit);
        }
    }
    try {
        const q = encodeURIComponent(`${track.title} ${track.artists}`.trim());
        const sr = await fetchJson(`https://mvsearch.kugou.com/mv_search?keyword=${q}&page=1&pagesize=6&platform=WebFilter`, { Referer: 'https://www.kugou.com/' }, 5000);
        const lists = sr?.data?.lists || [];
        for (const item of lists) {
            const hash = String(item?.MvHash || item?.Hash || '').trim();
            if (!hash || seenHashes.has(hash.toUpperCase()))
                continue;
            const name = String(item?.MvName || '').replace(/<\/?em>/gi, '').trim();
            const singer = String(item?.SingerName || '').replace(/<\/?em>/gi, '').trim();
            const sc = matchScore(track.title, track.artists, name, singer);
            if (sc < 45)
                continue;
            const hit = await resolveKuGouMvByHash(hash, {
                title: name || track.title,
                artists: singer || track.artists,
                coverUrl: typeof item?.Pic === 'string' ? item.Pic.replace('{size}', '400').replace(/^http:\/\//i, 'https://') : undefined,
                durationMs: Number(item?.Duration) ? Number(item.Duration) * 1000 : undefined,
                score: sc,
            });
            if (hit) {
                seenHashes.add(hash.toUpperCase());
                out.push(hit);
            }
            if (out.length >= 2)
                break;
        }
    }
    catch {
        /* ignore */
    }
    return out;
}
async function resolveTrackMvs(track) {
    if (!track?.title)
        return [];
    const results = await Promise.allSettled([
        searchNetEaseMvs(track),
        searchQQMvs(track),
        searchKuGouMvs(track),
    ]);
    const all = [];
    for (const r of results) {
        if (r.status === 'fulfilled' && Array.isArray(r.value))
            all.push(...r.value);
    }
    // Rank by match accuracy + same-platform preference + available HD tiers
    all.sort((a, b) => {
        const rankA = (a.score || 50) + (a.platform === track.source ? 12 : 0) + a.qualities.length * 2;
        const rankB = (b.score || 50) + (b.platform === track.source ? 12 : 0) + b.qualities.length * 2;
        return rankB - rankA;
    });
    return all;
}
// Layer 1 official NetEase chorus timestamp lookup (cached per track key)
const chorusCache = new Map();
async function fetchOfficialNetEaseChorus(track) {
    const key = `${track.source}:${track.id}:${norm(track.title)}`;
    const cached = chorusCache.get(key);
    if (cached !== undefined && (cached === null || Date.now() - cached.ts < 30 * 60 * 1000)) {
        return cached ? { startSec: cached.startSec, endSec: cached.endSec } : null;
    }
    let neId = track.source === 'netease' && /^\d+$/.test(track.id) ? track.id : '';
    if (!neId && track.title) {
        try {
            const q = encodeURIComponent(`${track.title} ${track.artists}`.trim());
            const sr = await fetchJson(`https://music.163.com/api/search/get?s=${q}&type=1&limit=3&offset=0`, { Referer: 'https://music.163.com/' }, 3000);
            const songs = sr?.result?.songs || [];
            const best = songs.find((s) => {
                const ar = Array.isArray(s?.artists) ? s.artists.map((a) => a?.name || '').join(' ') : '';
                return matchScore(track.title, track.artists, String(s?.name || ''), ar) >= 60;
            });
            if (best?.id)
                neId = String(best.id);
        }
        catch {
            /* ignore */
        }
    }
    if (!neId) {
        chorusCache.set(key, null);
        return null;
    }
    try {
        const res = await fetchJson(`https://music.163.com/api/song/chorus?id=${encodeURIComponent(neId)}`, { Referer: 'https://music.163.com/' }, 3000);
        const list = Array.isArray(res?.chorus) ? res.chorus : [];
        const first = list.find((c) => Number(c?.startTime) > 0 && Number(c?.endTime) > Number(c?.startTime));
        if (first) {
            const val = {
                startSec: Math.round(Number(first.startTime) / 100) / 10,
                endSec: Math.round(Number(first.endTime) / 100) / 10,
                ts: Date.now(),
            };
            chorusCache.set(key, val);
            return { startSec: val.startSec, endSec: val.endSec };
        }
    }
    catch {
        /* ignore */
    }
    chorusCache.set(key, null);
    return null;
}
