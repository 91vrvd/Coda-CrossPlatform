"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.motionCoverSettings = motionCoverSettings;
function motionCoverSettings(raw) {
    const policy = raw?.networkPolicy;
    return {
        enabled: raw?.enabled === true, // Strictly OFF by default!
        centerOnly: raw?.centerOnly !== false,
        pauseOnFastScroll: raw?.pauseOnFastScroll !== false,
        pauseInBackground: raw?.pauseInBackground !== false,
        pauseInPowerSave: raw?.pauseInPowerSave !== false,
        pauseDuringYouTube: raw?.pauseDuringYouTube !== false,
        networkPolicy: policy === 'off' || policy === 'cache_only' || policy === 'unrestricted_only' || policy === 'always'
            ? policy
            : 'unrestricted_only',
        maxCacheMB: Number.isFinite(raw?.maxCacheMB)
            ? Math.max(100, Math.min(2048, Math.round(raw.maxCacheMB)))
            : 500,
    };
}
