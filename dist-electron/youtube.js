"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.youtubeSettings = youtubeSettings;
exports.isYouTube = isYouTube;
exports.youtubeId = youtubeId;
function youtubeSettings(value) {
    return {
        pipMinimize: value?.pipMinimize !== false,
        pipTray: value?.pipTray !== false,
        pipTop: value?.pipTop !== false,
        pipRemember: value?.pipRemember !== false,
        detailScale: Number.isFinite(value?.detailScale)
            ? Math.max(0, Math.min(100, Math.round(value.detailScale)))
            : 100,
        onBack: value?.onBack === 'original' || value?.onBack === 'audio' || value?.onBack === 'pause'
            ? value.onBack
            : 'smart',
        mode: value?.mode === 'direct' || value?.mode === 'official' ? value.mode : 'smart',
        reuse: value?.reuse !== false,
        remember: value?.remember !== false,
        savePower: value?.savePower !== false,
        matchOthers: value?.matchOthers !== false,
    };
}
function isYouTube(source) {
    return source === 'youtube' || source === 'youtube-music';
}
function youtubeId(track) {
    return [track.data?.videoId, track.id].find((v) => typeof v === 'string' && /^[a-zA-Z0-9_-]{11}$/.test(v));
}
