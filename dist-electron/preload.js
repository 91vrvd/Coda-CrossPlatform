"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const codaBridge = {
    loginYouTube: (music = false) => electron_1.ipcRenderer.send('yt:login', music),
    openYouTube: (request, rect) => electron_1.ipcRenderer.invoke('yt:open', request, rect),
    placeYouTube: (token, rect) => electron_1.ipcRenderer.send('yt:place', token, rect),
    controlYouTube: (token, action, value) => electron_1.ipcRenderer.send('yt:control', token, action, value),
    onYouTube: (fn) => {
        const listener = (_e, data) => fn(data);
        electron_1.ipcRenderer.on('yt:event', listener);
        return () => electron_1.ipcRenderer.removeListener('yt:event', listener);
    },
    // Window
    onWindowVisible: (fn) => {
        const listener = (_e, visible) => fn(visible);
        electron_1.ipcRenderer.on('win:visible', listener);
        return () => { electron_1.ipcRenderer.removeListener('win:visible', listener); };
    },
    onFullscreenChange: (fn) => {
        const listener = (_e, fs) => fn(fs);
        electron_1.ipcRenderer.on('win:fullscreen-change', listener);
        return () => { electron_1.ipcRenderer.removeListener('win:fullscreen-change', listener); };
    },
    minimize: () => electron_1.ipcRenderer.invoke('win:minimize'),
    maximize: () => electron_1.ipcRenderer.invoke('win:maximize'),
    toggleFullscreen: () => electron_1.ipcRenderer.invoke('win:toggleFullscreen'),
    setFullscreen: (flag) => electron_1.ipcRenderer.invoke('win:setFullscreen', flag),
    isFullscreen: () => electron_1.ipcRenderer.invoke('win:isFullscreen'),
    close: () => electron_1.ipcRenderer.invoke('win:close'),
    quit: () => electron_1.ipcRenderer.invoke('win:quit'),
    // Utilities & Clipboard
    copyText: (text) => electron_1.ipcRenderer.invoke('util:copyText', text),
    copyImageDataUrl: (dataUrl) => electron_1.ipcRenderer.invoke('util:copyImageDataUrl', dataUrl),
    saveImageDataUrl: (dataUrl, defaultName) => electron_1.ipcRenderer.invoke('util:saveImageDataUrl', dataUrl, defaultName),
    readClipboard: () => electron_1.ipcRenderer.invoke('util:readClipboard'),
    qrDataUrl: (text) => electron_1.ipcRenderer.invoke('util:qrDataUrl', text),
    proxyImageUrl: (rawUrl) => electron_1.ipcRenderer.invoke('util:proxyImageUrl', rawUrl),
    pickWallpaperFile: () => electron_1.ipcRenderer.invoke('wallpaper:pickFile'),
    streamWallpaperPath: (fp) => electron_1.ipcRenderer.invoke('wallpaper:streamPath', fp),
    // Desktop Lyrics
    toggleDesktopLyrics: (enabled) => electron_1.ipcRenderer.invoke('lyricsWin:toggle', enabled),
    setDesktopLyricsLocked: (locked) => electron_1.ipcRenderer.invoke('lyricsWin:setLocked', locked),
    getDesktopLyricsBounds: () => electron_1.ipcRenderer.invoke('lyricsWin:getBounds'),
    setDesktopLyricsBounds: (bounds) => electron_1.ipcRenderer.invoke('lyricsWin:setBounds', bounds),
    resetDesktopLyricsBounds: () => electron_1.ipcRenderer.invoke('lyricsWin:resetBounds'),
    setAudioPlayingState: (playing) => electron_1.ipcRenderer.invoke('audio:setPlayingState', playing),
    sendDesktopLyricsState: (payload) => electron_1.ipcRenderer.send('lyricsWin:update', payload),
    sendDesktopLyricsControl: (cmd) => electron_1.ipcRenderer.send('lyricsWin:control', cmd),
    onLyricsOptions: (cb) => {
        const fn = (_event, state) => cb(state);
        electron_1.ipcRenderer.on('coda:lyrics-options', fn);
        return () => electron_1.ipcRenderer.removeListener('coda:lyrics-options', fn);
    },
    onDesktopLyricsState: (cb) => {
        const fn = (_e, payload) => cb(payload);
        electron_1.ipcRenderer.on('coda:lyrics-state', fn);
        return () => electron_1.ipcRenderer.removeListener('coda:lyrics-state', fn);
    },
    onDesktopLyricsLock: (cb) => {
        const fn = (_e, locked) => cb(locked);
        electron_1.ipcRenderer.on('coda:lyrics-lock', fn);
        return () => electron_1.ipcRenderer.removeListener('coda:lyrics-lock', fn);
    },
    // Global / Tray Controls & Toast
    readShortcuts: () => electron_1.ipcRenderer.invoke('shortcuts:read'),
    saveShortcuts: (config) => electron_1.ipcRenderer.invoke('shortcuts:save', config),
    toggleMainWindow: () => electron_1.ipcRenderer.invoke('win:toggleVisibility'),
    onShortcut: (cb) => {
        const fn = (_e, action, combo) => cb(action, combo);
        electron_1.ipcRenderer.on('coda:shortcut', fn);
        return () => electron_1.ipcRenderer.removeListener('coda:shortcut', fn);
    },
    onControl: (cb) => {
        const fn = (_e, cmd) => cb(cmd);
        electron_1.ipcRenderer.on('coda:control', fn);
        return () => electron_1.ipcRenderer.removeListener('coda:control', fn);
    },
    onToast: (cb) => {
        const fn = (_e, msg) => cb(msg);
        electron_1.ipcRenderer.on('coda:toast', fn);
        return () => electron_1.ipcRenderer.removeListener('coda:toast', fn);
    },
    onDownloadProgress: (cb) => {
        const fn = (_e, payload) => cb(payload);
        electron_1.ipcRenderer.on('coda:download-progress', fn);
        return () => electron_1.ipcRenderer.removeListener('coda:download-progress', fn);
    },
    onScanProgress: (cb) => {
        const fn = (_e, payload) => cb(payload);
        electron_1.ipcRenderer.on('coda:scan-progress', fn);
        return () => electron_1.ipcRenderer.removeListener('coda:scan-progress', fn);
    },
    onLanSynced: (cb) => {
        const fn = (_e, summary) => cb(summary);
        electron_1.ipcRenderer.on('coda:lan-synced', fn);
        return () => electron_1.ipcRenderer.removeListener('coda:lan-synced', fn);
    },
    // Storage & Account Clipboard Sync
    getAllStorage: () => electron_1.ipcRenderer.invoke('storage:getAll'),
    patchStorage: (partial) => electron_1.ipcRenderer.invoke('storage:patch', partial),
    patchStorageSync: (partial) => electron_1.ipcRenderer.sendSync('storage:patchSync', partial),
    savePlayback: (state) => electron_1.ipcRenderer.send('storage:savePlayback', state),
    savePlaybackSync: (state) => electron_1.ipcRenderer.sendSync('storage:savePlaybackSync', state),
    saveAccount: (id, account) => electron_1.ipcRenderer.invoke('accounts:save', id, account),
    restoreAccount: (id) => electron_1.ipcRenderer.invoke('accounts:restore', id),
    exportAccountsClipboard: () => electron_1.ipcRenderer.invoke('accounts:exportClipboard'),
    importAccountsClipboard: () => electron_1.ipcRenderer.invoke('accounts:importClipboard'),
    // Local Music & Files (A6, A11, A12, E1, E2)
    pickLocalFolder: () => electron_1.ipcRenderer.invoke('local:pickFolder'),
    pickLocalFiles: () => electron_1.ipcRenderer.invoke('local:pickFiles'),
    scanDownloadsFolder: () => electron_1.ipcRenderer.invoke('local:scanDownloadsFolder'),
    scanLocalPaths: (folders, files) => electron_1.ipcRenderer.invoke('local:scanPaths', folders, files),
    pickAudioFile: () => electron_1.ipcRenderer.invoke('local:pickAudioFile'),
    streamLocalPath: (localPath) => electron_1.ipcRenderer.invoke('local:streamPath', localPath),
    pruneMissingFiles: (interactive = false) => electron_1.ipcRenderer.invoke('library:pruneMissingFiles', interactive),
    relinkMissingFiles: (extraDirs) => electron_1.ipcRenderer.invoke('library:relinkMissing', extraDirs),
    relinkTrackFile: (trackId, source, isDownload) => electron_1.ipcRenderer.invoke('library:relinkTrackFile', trackId, source, isDownload),
    revealInFolder: (filePath) => electron_1.ipcRenderer.invoke('library:revealInFolder', filePath),
    deleteDownloaded: (trackId, source, deleteFile = false) => electron_1.ipcRenderer.invoke('library:deleteDownloaded', trackId, source, deleteFile),
    recordTombstone: (kind, itemKey, deleted) => electron_1.ipcRenderer.invoke('storage:recordTombstone', kind, itemKey, deleted),
    // Transfer History (C1)
    listTransferHistory: (limit) => electron_1.ipcRenderer.invoke('transfer:list', limit),
    saveTransferHistory: (entry) => electron_1.ipcRenderer.invoke('transfer:save', entry),
    deleteTransferHistory: (id) => electron_1.ipcRenderer.invoke('transfer:delete', id),
    // Tag Backfill (H1), Motion Covers (H2), SQLite & Playback Cache (H3, H4)
    previewTagBackfill: () => electron_1.ipcRenderer.invoke('tags:previewBackfill'),
    runTagBackfill: (options) => electron_1.ipcRenderer.invoke('tags:runBackfill', options),
    resolveMotionCover: (query) => electron_1.ipcRenderer.invoke('motionCover:resolve', query),
    getMotionCoverStats: () => electron_1.ipcRenderer.invoke('motionCover:stats'),
    clearMotionCoverCache: () => electron_1.ipcRenderer.invoke('motionCover:clear'),
    getStorageStats: () => electron_1.ipcRenderer.invoke('storage:stats'),
    clearPlaybackCache: () => electron_1.ipcRenderer.invoke('cache:clearPlayback'),
    updatePlaybackCacheConfig: (enabled, maxMB) => electron_1.ipcRenderer.invoke('cache:updateConfig', enabled, maxMB),
    getStorageDirs: () => electron_1.ipcRenderer.invoke('storage:getDirs'),
    setStorageDirs: (dirs) => electron_1.ipcRenderer.invoke('storage:setDirs', dirs),
    pickStorageDir: (target) => electron_1.ipcRenderer.invoke('storage:pickDir', target),
    openStorageDir: (target) => electron_1.ipcRenderer.invoke('storage:openDir', target),
    resetStorageDirs: () => electron_1.ipcRenderer.invoke('storage:resetDirs'),
    // LAN One-Click Sync
    lanSyncStatus: () => electron_1.ipcRenderer.invoke('lanSync:status'),
    lanSyncStart: () => electron_1.ipcRenderer.invoke('lanSync:start'),
    lanSyncStop: () => electron_1.ipcRenderer.invoke('lanSync:stop'),
    lanSyncDiscover: (durationMs) => electron_1.ipcRenderer.invoke('lanSync:discover', durationMs),
    lanSyncWithPeer: (opts) => electron_1.ipcRenderer.invoke('lanSync:syncWithPeer', opts),
    // Plugins
    listPlugins: () => electron_1.ipcRenderer.invoke('plugins:list'),
    installPluginFile: (filePath) => electron_1.ipcRenderer.invoke('plugins:installFile', filePath),
    installPluginUrl: (url) => electron_1.ipcRenderer.invoke('plugins:installUrl', url),
    setPluginEnabled: (pluginId, enabled) => electron_1.ipcRenderer.invoke('plugins:setEnabled', pluginId, enabled),
    removePlugin: (pluginId) => electron_1.ipcRenderer.invoke('plugins:remove', pluginId),
    fetchPluginRepo: (repoUrl) => electron_1.ipcRenderer.invoke('plugins:fetchRepo', repoUrl),
    importBundledPlugins: () => electron_1.ipcRenderer.invoke('plugins:importBundled'),
    invokePlugin: (sourceId, capability, member, args = []) => electron_1.ipcRenderer.invoke('plugins:invoke', sourceId, capability, member, args),
    // LX Sources
    listLXSources: () => electron_1.ipcRenderer.invoke('lx:list'),
    importLXFile: () => electron_1.ipcRenderer.invoke('lx:importFile'),
    discoverLX: (url) => electron_1.ipcRenderer.invoke('lx:discover', url),
    importLXUrl: (url) => electron_1.ipcRenderer.invoke('lx:importUrl', url),
    setLXEnabled: (id, enabled) => electron_1.ipcRenderer.invoke('lx:setEnabled', id, enabled),
    removeLXSource: (id) => electron_1.ipcRenderer.invoke('lx:remove', id),
    smartSortLXSources: () => electron_1.ipcRenderer.invoke('lx:smartSort'),
    clearLXStats: () => electron_1.ipcRenderer.invoke('lx:clearStats'),
    benchmarkLXSources: () => electron_1.ipcRenderer.invoke('lx:benchmark'),
    exportLXClipboard: () => electron_1.ipcRenderer.invoke('lx:exportClipboard'),
    importLXClipboard: () => electron_1.ipcRenderer.invoke('lx:importClipboard'),
    getGithubTokenStatus: () => electron_1.ipcRenderer.invoke('githubToken:status'),
    setGithubToken: (token) => electron_1.ipcRenderer.invoke('githubToken:set', token),
    // Audio, Lyrics, Chorus, MV, Export, Listening Import & Custom Fonts
    getQualityOptions: (track) => electron_1.ipcRenderer.invoke('audio:qualityOptions', track),
    resolveAudio: (track, quality, options) => electron_1.ipcRenderer.invoke('audio:resolve', track, quality, options),
    getChorus: (track) => electron_1.ipcRenderer.invoke('audio:getChorus', track),
    resolveTrackMvs: (track) => electron_1.ipcRenderer.invoke('mv:resolve', track),
    proxyMvUrl: (rawUrl, referer) => electron_1.ipcRenderer.invoke('mv:proxyUrl', rawUrl, referer),
    exportTracks: (tracks) => electron_1.ipcRenderer.invoke('library:exportTracks', tracks),
    importPlatformHistory: (sourceId) => electron_1.ipcRenderer.invoke('stats:importPlatformHistory', sourceId),
    importExternalHistoryFile: (directPath) => electron_1.ipcRenderer.invoke('stats:importExternalFile', directPath),
    removeImportedHistorySnapshot: (snapId) => electron_1.ipcRenderer.invoke('stats:removeImportedSnapshot', snapId),
    pickCustomLyricFont: () => electron_1.ipcRenderer.invoke('font:pickFile'),
    readFontDataUrl: (fp) => electron_1.ipcRenderer.invoke('font:readDataUrl', fp),
    downloadTrack: (track, resolved, downloadId) => electron_1.ipcRenderer.invoke('audio:download', track, resolved, downloadId),
    openDownloadsDir: () => electron_1.ipcRenderer.invoke('audio:openDownloadsDir'),
    fetchLyrics: (track, preferredSource) => electron_1.ipcRenderer.invoke('lyrics:fetch', track, preferredSource),
    // Recognition
    recognizePCM8k: (pcmArray, durationSec) => electron_1.ipcRenderer.invoke('recognize:pcm8k', pcmArray, durationSec),
    // Remote announcement, updater, 7obo Cinema & safe external browser open
    getFoliaStageUrl: () => electron_1.ipcRenderer.invoke('folia:getStageUrl'),
    fetchAnnouncement: () => electron_1.ipcRenderer.invoke('announcement:fetch'),
    checkAppUpdate: () => electron_1.ipcRenderer.invoke('updater:check'),
    openCinema: (options) => electron_1.ipcRenderer.invoke('cinema:open', options),
    closeCinema: () => electron_1.ipcRenderer.invoke('cinema:close'),
    reloadCinema: () => electron_1.ipcRenderer.invoke('cinema:reload'),
    clearCinemaData: () => electron_1.ipcRenderer.invoke('cinema:clearData'),
    getCinemaStatus: () => electron_1.ipcRenderer.invoke('cinema:status'),
    onCinemaEvent: (cb) => {
        const fn = (_e, ev) => cb(ev);
        electron_1.ipcRenderer.on('cinema:event', fn);
        return () => electron_1.ipcRenderer.removeListener('cinema:event', fn);
    },
    openExternal: (url) => electron_1.ipcRenderer.invoke('util:openExternal', url),
};
const { getDesktopLyricsBounds, setDesktopLyricsBounds, sendDesktopLyricsControl, onDesktopLyricsState, onDesktopLyricsLock, readFontDataUrl } = codaBridge;
const lyrics = { getDesktopLyricsBounds, setDesktopLyricsBounds, sendDesktopLyricsControl, onDesktopLyricsState, onDesktopLyricsLock, readFontDataUrl };
electron_1.contextBridge.exposeInMainWorld('codaAPI', globalThis.location.pathname.endsWith('/desktop-lyrics.html') ? lyrics : codaBridge);
