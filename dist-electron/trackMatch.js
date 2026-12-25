"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.matchTrack = matchTrack;
exports.matchVideoAudio = matchVideoAudio;
function normalize(text) {
    return text
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[\p{P}\p{Z}\s]/gu, '');
}
function artists(input) {
    const entries = Array.isArray(input) ? input : [input];
    return entries.flatMap((item) => {
        const text = typeof item === 'string' ? item : item?.name;
        return typeof text === 'string'
            ? text
                .split(/[,，、&/;；]|\s+feat\.?\s+/i)
                .map(normalize)
                .filter(Boolean)
            : [];
    });
}
// Match the recording before asking another platform to play it. Keep version labels in titles.
function matchTrack(track, items) {
    if (!Array.isArray(items))
        return;
    const target = normalize(track.title);
    if (!target)
        return;
    const names = artists(track.artists).filter((a) => a !== '本地音乐' && a !== '未知歌手');
    let match, best = -Infinity;
    for (const song of items) {
        if (!song?.id || typeof song.title !== 'string' || normalize(song.title) !== target)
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
    return match;
}
// Returning from a video must not silently start a different recording.
// Unlike generic searches, require known durations and artist metadata.
function matchVideoAudio(track, items) {
    const duration = Number(track.durationMs);
    if (!(duration > 0) ||
        !Array.isArray(items) ||
        !artists(track.artists).some((a) => a !== '未知歌手' && a !== '本地音乐'))
        return;
    return matchTrack(track, items.filter((t) => t?.durationMs > 0 && Math.abs(t.durationMs - duration) <= 2500));
}
