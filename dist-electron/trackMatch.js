"use strict";
// SPDX-License-Identifier: AGPL-3.0-or-later
// Cross-platform track matching (same-title + strict FeoEarth CodaAndroid v0.1.8-beta.3 alt-title rules).
Object.defineProperty(exports, "__esModule", { value: true });
exports.matchTrack = matchTrack;
exports.matchVideoAudio = matchVideoAudio;
exports.buildArtistAlbumFallbackQuery = buildArtistAlbumFallbackQuery;
exports.extractScripts = extractScripts;
exports.extractVersionTags = extractVersionTags;
exports.extractIsrc = extractIsrc;

const IGNORED_ARTISTS = new Set(['本地音乐', '未知歌手', 'unknown', 'unknownartist', 'variousartists']);

const VERSION_PATTERNS = [
    ['live', /\b(?:live|concert)\b|现场|演唱会|音樂會|音乐会/i],
    ['remix', /\b(?:remix|mix|dj|bootleg|flip)\b|混音/i],
    ['remaster', /\b(?:remaster(?:ed)?)\b|重制|重置版/i],
    ['instrumental', /\b(?:instrumental|karaoke|off\s*vocal|inst)\b|伴奏|纯音乐|纯伴奏/i],
    ['acoustic', /\bacoustic\b|不插电/i],
    ['demo', /\bdemo\b|小样/i],
    ['cover', /\bcover\b|翻唱/i],
    ['speed', /\b(?:sped\s*up|slowed|reverb|nightcore)\b|加速版|减速版/i],
    ['duet', /\b(?:duet|feat|ft\.?)\b|合唱/i],
    ['edit', /\b(?:tv\s*size|short\s*ver(?:sion)?|extended|radio\s*edit|cut\s*ver)\b/i],
];

const EPISODE_PATTERN = /\b(?:ep|episode|vol|pt|part)\.?\s*(\d+)\b|第\s*(\d+)\s*[集期话部]/gi;

function normalize(text) {
    return String(text || '')
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[\p{P}\p{Z}\s]/gu, '');
}

function splitBracketAliases(text) {
    const raw = String(text || '').trim();
    if (!raw)
        return [];
    const out = new Set();
    const full = normalize(raw);
    if (full)
        out.add(full);
    // Strip bracketed segments as base name, and keep inner aliases separately.
    const stripped = normalize(raw.replace(/[([{（【][^)\]}）】]*[)\]}）】]/g, ' '));
    if (stripped)
        out.add(stripped);
    const re = /[([{（【]([^)\]}）】]+)[)\]}）】]/g;
    let m;
    while ((m = re.exec(raw)) !== null) {
        for (const piece of m[1].split(/[/、,;；|]/)) {
            const n = normalize(piece);
            if (n)
                out.add(n);
        }
    }
    return [...out];
}

function artists(input) {
    const entries = Array.isArray(input) ? input : [input];
    return entries.flatMap((item) => {
        const text = typeof item === 'string' ? item : item?.name;
        return typeof text === 'string'
            ? text
                .split(/[,，、&/;；×xX]|\s+feat\.?\s+|\s+ft\.?\s+/i)
                .flatMap((part) => splitBracketAliases(part))
                .filter(Boolean)
            : [];
    });
}

function extractRawArtistText(input) {
    const entries = Array.isArray(input) ? input : [input];
    return entries
        .map((item) => (typeof item === 'string' ? item : item?.name || ''))
        .map((s) => String(s || '').trim())
        .filter(Boolean)
        .join(' ');
}

function extractAlbumAliases(album) {
    const raw = typeof album === 'string' ? album : album?.name || '';
    return splitBracketAliases(raw).filter((a) => a && a !== 'unknownalbum' && a !== '未知专辑');
}

function extractScripts(text) {
    const cleaned = String(text || '')
        .normalize('NFKC')
        .replace(/[\p{P}\p{Z}\p{N}\s]/gu, '');
    const scripts = new Set();
    for (const ch of cleaned) {
        if (/\p{Script=Latin}/u.test(ch))
            scripts.add('latin');
        else if (/\p{Script=Han}/u.test(ch))
            scripts.add('han');
        else if (/\p{Script=Hangul}/u.test(ch))
            scripts.add('hangul');
        else if (/\p{Script=Hiragana}|\p{Script=Katakana}/u.test(ch))
            scripts.add('kana');
        else if (/\p{Script=Cyrillic}/u.test(ch))
            scripts.add('cyrillic');
        else if (/\p{Script=Arabic}/u.test(ch))
            scripts.add('arabic');
        else if (/\p{Script=Thai}/u.test(ch))
            scripts.add('thai');
        else if (/\p{L}/u.test(ch))
            scripts.add('other');
    }
    return scripts;
}

function hasDisjointScripts(titleA, titleB) {
    const a = extractScripts(titleA);
    const b = extractScripts(titleB);
    if (a.size === 0 || b.size === 0)
        return false;
    for (const s of a) {
        if (b.has(s))
            return false;
    }
    return true;
}

function extractIsrc(track) {
    const raw = track?.isrc || track?.data?.isrc || track?.externalIds?.isrc || '';
    const norm = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    return norm.length >= 8 ? norm : '';
}

function extractVersionTags(track) {
    const text = [
        track?.title || '',
        typeof track?.version === 'string' ? track.version : '',
        typeof track?.data?.version === 'string' ? track.data.version : '',
    ].join(' ');
    const tags = new Set();
    for (const [label, re] of VERSION_PATTERNS) {
        if (re.test(text))
            tags.add(label);
    }
    EPISODE_PATTERN.lastIndex = 0;
    let m;
    while ((m = EPISODE_PATTERN.exec(text)) !== null) {
        const num = m[1] || m[2];
        if (num)
            tags.add(`ep:${parseInt(num, 10)}`);
    }
    return tags;
}

function sameTagSet(a, b) {
    if (a.size !== b.size)
        return false;
    for (const x of a) {
        if (!b.has(x))
            return false;
    }
    return true;
}

function albumsMatch(sourceAliases, candAliases) {
    if (!sourceAliases.length || !candAliases.length)
        return false;
    for (const a of sourceAliases) {
        if (candAliases.includes(a))
            return true;
    }
    return false;
}

function isStrictCrossScriptMatch(track, song) {
    if (!song?.id || typeof song.title !== 'string')
        return false;
    // 1. Disjoint scripts between normalized titles (e.g., Latin vs Hangul/Han/Kana)
    if (!hasDisjointScripts(track.title, song.title))
        return false;
    // 2. ISRC conflict rejects immediately
    const srcIsrc = extractIsrc(track);
    const candIsrc = extractIsrc(song);
    if (srcIsrc && candIsrc && srcIsrc !== candIsrc)
        return false;
    // 3. Version / live / remix / remaster / instrumental / duet / episode mismatch rejects
    if (!sameTagSet(extractVersionTags(track), extractVersionTags(song)))
        return false;
    // 4. Both sides must have matching artists (supports bracketed aliases)
    const srcArtists = artists(track.artists).filter((a) => !IGNORED_ARTISTS.has(a));
    const candArtists = artists(song.artists).filter((a) => !IGNORED_ARTISTS.has(a));
    if (!srcArtists.length || !candArtists.length)
        return false;
    if (!srcArtists.some((a) => candArtists.includes(a)))
        return false;
    // 5. Album match is REQUIRED for alt-title cross-script fallback
    const srcAlbums = extractAlbumAliases(track.album);
    const candAlbums = extractAlbumAliases(song.album);
    if (!albumsMatch(srcAlbums, candAlbums))
        return false;
    // 6. Strict duration tolerance <= 2000 ms (both durations required > 0)
    const d1 = Number(track.durationMs);
    const d2 = Number(song.durationMs);
    if (!(d1 > 0 && d2 > 0))
        return false;
    return Math.abs(d1 - d2) <= 2000;
}

// Match the recording before asking another platform to play it. Keep version labels in titles.
function matchTrack(track, items) {
    if (!Array.isArray(items) || !track?.title)
        return undefined;
    const target = normalize(track.title);
    if (!target)
        return undefined;
    const srcIsrc = extractIsrc(track);
    const names = artists(track.artists).filter((a) => !IGNORED_ARTISTS.has(a));
    let match, best = -Infinity;
    for (const song of items) {
        if (!song?.id || typeof song.title !== 'string' || normalize(song.title) !== target)
            continue;
        const candIsrc = extractIsrc(song);
        if (srcIsrc && candIsrc && srcIsrc !== candIsrc)
            continue;
        const singers = artists(song.artists);
        if (names.length && !names.some((n) => singers.includes(n)))
            continue;
        const timed = Number(track.durationMs) > 0 && Number(song.durationMs) > 0;
        const diff = timed ? Math.abs(Number(track.durationMs) - Number(song.durationMs)) : 0;
        if (diff > 5000)
            continue;
        const score = (timed ? 10 - diff / 1000 : 0) + names.filter((n) => singers.includes(n)).length;
        if (score > best) {
            best = score;
            match = song;
        }
    }
    if (match)
        return match;
    // Strict cross-script alt-title fallback (FeoEarth CodaAndroid v0.1.8-beta.3 rules):
    // must match artist + album + disjoint scripts + version/episode/ISRC + <=2000ms duration,
    // and MUST be a UNIQUE candidate on the platform.
    const altMatches = items.filter((song) => isStrictCrossScriptMatch(track, song));
    if (altMatches.length === 1)
        return altMatches[0];
    return undefined;
}

// Builds a secondary artist+album fallback search query ONLY when normal title+artist queries
// return zero matches across all platforms.
function buildArtistAlbumFallbackQuery(track) {
    const artistText = extractRawArtistText(track?.artists);
    const albumText = (typeof track?.album === 'string' ? track.album : track?.album?.name || '').trim();
    if (!artistText || !albumText)
        return '';
    if (IGNORED_ARTISTS.has(normalize(artistText)))
        return '';
    const normAlbum = normalize(albumText);
    if (!normAlbum || normAlbum === 'unknownalbum' || normAlbum === '未知专辑')
        return '';
    return `${artistText} ${albumText}`.trim();
}

// Returning from a video must not silently start a different recording.
// Unlike generic searches, require known durations and artist metadata.
function matchVideoAudio(track, items) {
    const duration = Number(track.durationMs);
    if (!(duration > 0) ||
        !Array.isArray(items) ||
        !artists(track.artists).some((a) => !IGNORED_ARTISTS.has(a)))
        return;
    return matchTrack(track, items.filter((t) => t?.durationMs > 0 && Math.abs(t.durationMs - duration) <= 2500));
}
