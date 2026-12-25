// SPDX-License-Identifier: AGPL-3.0-or-later
// Full `window.codaAPI` implementation for Android (Capacitor + Kotlin CodaNativePlugin) and Web Preview.
import QRCode from 'qrcode';
import { Clipboard } from '@capacitor/clipboard';
import { StatusBar, Style } from '@capacitor/status-bar';
import { CodaNative, isAndroidNative, nativeFetchJson, nativeHttp } from './androidCore/httpClient.js';
import { AndroidStorageStore } from './androidCore/storageStore.js';
import { AndroidPluginHost } from './androidCore/pluginHostAndroid.js';
import { AndroidLXRuntime } from './androidCore/lxRuntimeAndroid.js';
import {
  checkAppUpdateAndroid,
  fetchAnnouncementAndroid,
  fetchChorusAndroid,
  fetchLyricsAndroid,
  resolveTrackMvsAndroid,
} from './androidCore/mvAndLyricsAndroid.js';
import { syncWithLanPeer } from './androidCore/lanSyncAndroid.js';

function pickFileViaInput(accept, multiple = false) {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    if (accept) input.accept = accept;
    input.multiple = multiple;
    input.style.display = 'none';
    document.body.appendChild(input);
    input.onchange = () => {
      const files = Array.from(input.files || []);
      document.body.removeChild(input);
      resolve(files);
    };
    input.oncancel = () => {
      document.body.removeChild(input);
      resolve([]);
    };
    input.click();
  });
}

export function installAndroidBridgeIfNeeded() {
  if (typeof window === 'undefined') return;
  // Already running inside Electron Desktop (preload.js exposed real IPC codaAPI)
  if (window.codaAPI && !window.__codaAndroidBridge) return;

  const store = new AndroidStorageStore();
  const pluginHost = new AndroidPluginHost(store);
  const lxRuntime = new AndroidLXRuntime(store);

  let proxyBaseUrl = '';
  const initReadyPromise = (async () => {
    await store.ensureLoaded();
    await Promise.allSettled([pluginHost.init(), lxRuntime.init()]);
    if (isAndroidNative()) {
      try {
        await StatusBar.setStyle({ style: Style.Dark });
        await StatusBar.setBackgroundColor({ color: '#0d0d12' });
      } catch { /* ignore */ }
      try {
        const res = await CodaNative.startProxy();
        if (res?.baseUrl) proxyBaseUrl = res.baseUrl;
      } catch (err) {
        console.warn('[AndroidBridge] LocalAudioProxy unavailable:', err);
      }
    }
  })();

  const controlListeners = new Set();
  const toastListeners = new Set();
  const lanSyncedListeners = new Set();
  const downloadListeners = new Set();
  const visibleListeners = new Set();

  if (isAndroidNative()) {
    try {
      CodaNative.addListener('codaMediaControl', (ev) => {
        const action = ev?.action;
        if (!action) return;
        for (const fn of controlListeners) {
          try { fn(action, ev?.value); } catch { /* ignore */ }
        }
      });
    } catch { /* ignore */ }
  }

  document.addEventListener('visibilitychange', () => {
    const vis = !document.hidden;
    for (const fn of visibleListeners) {
      try { fn(vis); } catch { /* ignore */ }
    }
  });

  const emitToast = (msg) => {
    for (const fn of toastListeners) {
      try { fn(String(msg)); } catch { /* ignore */ }
    }
  };

  async function proxyStreamUrl(rawUrl, headers = {}) {
    if (!rawUrl) return '';
    if (!isAndroidNative() || !proxyBaseUrl) return rawUrl;
    try {
      const reg = await CodaNative.registerProxyUrl({ url: String(rawUrl), headers });
      return reg?.proxyUrl || rawUrl;
    } catch {
      return rawUrl;
    }
  }

  const bridge = {
    // Platform helpers
    syncAndroidMediaSession: (state) => {
      if (!isAndroidNative()) return Promise.resolve(false);
      return CodaNative.updateMediaState(state).catch(() => false);
    },

    // Window stubs (no-op on Android)
    onWindowVisible: (fn) => { visibleListeners.add(fn); return () => visibleListeners.delete(fn); },
    minimize: () => Promise.resolve(false),
    maximize: () => Promise.resolve(false),
    close: () => Promise.resolve(false),
    quit: () => Promise.resolve(false),
    toggleMainWindow: () => Promise.resolve(false),
    isFullscreen: () => Promise.resolve(false),
    setFullscreen: () => Promise.resolve(false),
    toggleFullscreen: () => Promise.resolve(false),
    onControl: (fn) => { controlListeners.add(fn); return () => controlListeners.delete(fn); },
    onToast: (fn) => { toastListeners.add(fn); return () => toastListeners.delete(fn); },
    onLanSynced: (fn) => { lanSyncedListeners.add(fn); return () => lanSyncedListeners.delete(fn); },
    onDownloadProgress: (fn) => { downloadListeners.add(fn); return () => downloadListeners.delete(fn); },
    setAudioPlayingState: (playing) => {
      if (isAndroidNative()) {
        CodaNative.updateMediaState({ isPlaying: Boolean(playing) }).catch(() => {});
      }
      return Promise.resolve(true);
    },

    // YouTube stubs on Android (opens externally or plays audio)
    loginYouTube: () => { bridge.openExternal('https://music.youtube.com'); },
    openYouTube: () => Promise.resolve(null),
    placeYouTube: () => {},
    controlYouTube: () => {},
    onYouTube: () => () => {},

    // Clipboard & Utilities
    copyText: async (text) => {
      if (isAndroidNative()) {
        await Clipboard.write({ string: String(text || '') });
        return true;
      }
      await navigator.clipboard?.writeText?.(String(text || ''));
      return true;
    },
    readClipboard: async () => {
      if (isAndroidNative()) {
        const res = await Clipboard.read();
        return String(res?.value || '');
      }
      return (await navigator.clipboard?.readText?.()) || '';
    },
    qrDataUrl: async (text) => QRCode.toDataURL(String(text || ''), { width: 220, margin: 2 }),
    proxyImageUrl: async (url) => proxyStreamUrl(url),
    copyImageDataUrl: async () => false,
    saveImageDataUrl: async () => false,

    // Desktop lyrics (not used on Android; stubbed safely)
    toggleDesktopLyrics: () => Promise.resolve(false),
    setDesktopLyricsLocked: () => Promise.resolve(false),
    getDesktopLyricsBounds: () => Promise.resolve({ x: 0, y: 0, width: 320, height: 80 }),
    setDesktopLyricsBounds: () => Promise.resolve(false),
    resetDesktopLyricsBounds: () => Promise.resolve(false),
    sendDesktopLyricsState: () => {},
    sendDesktopLyricsControl: () => {},
    onDesktopLyricsState: () => () => {},
    onDesktopLyricsLock: () => () => {},

    // Shortcuts (desktop-only)
    readShortcuts: () => Promise.resolve({}),
    saveShortcuts: () => Promise.resolve(true),

    // Storage & Accounts
    getAllStorage: async () => { await initReadyPromise; return store.getAll(); },
    patchStorage: (partial) => store.patch(partial),
    patchStorageSync: (partial) => { store.patch(partial).catch(() => {}); return true; },
    savePlayback: (pb) => store.savePlayback(pb),
    savePlaybackSync: (pb) => { store.savePlayback(pb).catch(() => {}); return true; },
    saveAccount: (sourceId, payload) => store.saveAccount(sourceId, payload),
    restoreAccount: async (sourceId) => {
      const all = await store.getAll();
      return all.accounts?.[sourceId] || null;
    },
    exportAccountsClipboard: async () => {
      const all = await store.getAll();
      const count = Object.keys(all.accounts || {}).length;
      await bridge.copyText(JSON.stringify(all.accounts || {}));
      return count;
    },
    importAccountsClipboard: async () => {
      const txt = await bridge.readClipboard();
      const parsed = JSON.parse(txt || '{}');
      for (const [k, v] of Object.entries(parsed)) await store.saveAccount(k, v);
      return Object.keys(parsed).length;
    },
    recordTombstone: (kind, key) => store.recordTombstone(kind, key),
    getStorageStats: async () => ({ cacheBytes: 0, cacheMaxMB: 512, sqliteEnabled: false, platform: 'android' }),
    clearPlaybackCache: async () => true,
    updatePlaybackCacheConfig: async () => true,

    // Local audio scanning via Android MediaStore
    pickLocalFolder: async () => (isAndroidNative() ? ['__android_mediastore__'] : []),
    pickLocalFiles: async () => [],
    pickAudioFile: async () => null,
    scanLocalPaths: async () => {
      if (!isAndroidNative()) return [];
      const res = await CodaNative.scanLocalAudio();
      const tracks = Array.isArray(res?.tracks) ? res.tracks : [];
      const all = await store.getAll();
      const merged = [...tracks];
      await store.patch({ localTracks: merged });
      emitToast(`已扫描到 ${merged.length} 首手机本地音乐`);
      return merged;
    },
    scanDownloadsFolder: async () => bridge.scanLocalPaths(),
    streamLocalPath: async (filePath) => proxyStreamUrl(filePath),
    revealInFolder: async () => false,
    deleteDownloaded: async () => false,
    pruneMissingFiles: async () => ({ pruned: 0 }),
    relinkMissing: async () => ({ relinked: 0 }),
    relinkTrackFile: async () => false,
    previewTagBackfill: async () => [],
    runTagBackfill: async () => ({ updated: 0 }),
    pickWallpaperFile: async () => null,
    streamWallpaperPath: async (p) => p || '',

    // Transfer history
    listTransfers: () => store.listTransfers(),
    saveTransfer: (r) => store.saveTransfer(r),
    deleteTransfer: (id) => store.deleteTransfer(id),

    // Motion covers
    resolveMotionCover: async () => null,
    getMotionCoverStats: async () => ({ count: 0, bytes: 0 }),
    clearMotionCoverCache: async () => true,

    // LAN One-Click Sync (connects to Windows/Mac Coda Studio LAN Sync v1)
    lanSyncStatus: async () => ({ running: false, url: '', pairingCode: '', platform: 'android', lastSyncSummary: '' }),
    lanSyncStart: async () => ({ running: false, url: '', pairingCode: '', error: 'Android 端当前作为同步客户端，请在电脑端开启局域网同步并在此输入地址与配对码' }),
    lanSyncStop: async () => ({ running: false }),
    lanSyncDiscover: async () => [],
    lanSyncWithPeer: async (opts) =>
      syncWithLanPeer({
        ...(opts || {}),
        store,
        lxManager: lxRuntime,
        onSynced: (info) => {
          for (const fn of lanSyncedListeners) {
            try { fn(info); } catch { /* ignore */ }
          }
          emitToast(info.summary);
        },
      }),

    // Plugins (Coda Plugin SDK v1)
    listPlugins: async () => { await initReadyPromise; return pluginHost.listPlugins(); },
    installPluginFile: async () => {
      const files = await pickFileViaInput('.codaplugin,.zip');
      if (!files.length) return pluginHost.listPlugins();
      const buf = await files[0].arrayBuffer();
      return pluginHost.installFromZipBuffer(buf);
    },
    installPluginUrl: (url) => pluginHost.installFromUrl(url),
    setPluginEnabled: (id, enabled) => pluginHost.setEnabled(id, enabled),
    removePlugin: (id) => pluginHost.removePlugin(id),
    fetchPluginRepo: async (repoUrl) => {
      const headers = {};
      if (store.githubToken && /github/i.test(repoUrl)) headers.Authorization = `Bearer ${store.githubToken}`;
      return nativeFetchJson(repoUrl, headers, 12000);
    },
    importBundledPlugins: async () => ({ plugins: 0, lxSources: 0 }),
    invokePlugin: (sourceId, capability, member, args = []) => pluginHost.invoke(sourceId, capability, member, args),

    // LX Sources
    listLXSources: async () => { await initReadyPromise; return lxRuntime.listSources(); },
    importLXFile: async () => {
      const files = await pickFileViaInput('.js,.txt');
      if (!files.length) return lxRuntime.listSources();
      const code = await files[0].text();
      return lxRuntime.importScriptText(code, files[0].name);
    },
    discoverLX: async (url) => [{ name: url.split('/').pop() || 'LX Source', url }],
    importLXUrl: (url) => lxRuntime.importFromUrl(url, store.githubToken),
    setLXEnabled: (id, enabled) => lxRuntime.setEnabled(id, enabled),
    removeLXSource: (id) => lxRuntime.remove(id),
    smartSortLXSources: () => lxRuntime.smartSort(),
    clearLXStats: () => lxRuntime.clearStats(),
    benchmarkLXSources: async () => lxRuntime.listSources(),
    exportLXClipboard: async () => {
      const raw = await store.getLxRaw();
      const text = JSON.stringify(raw?.scripts || {});
      await bridge.copyText(text);
      return Object.keys(raw?.scripts || {}).length;
    },
    importLXClipboard: async () => {
      const txt = await bridge.readClipboard();
      if (!txt) return lxRuntime.listSources();
      if (txt.trim().startsWith('{')) {
        const map = JSON.parse(txt);
        for (const v of Object.values(map)) {
          if (v?.code) await lxRuntime.importScriptText(v.code, v.filename || 'clip.js');
        }
        return lxRuntime.listSources();
      }
      return lxRuntime.importScriptText(txt, 'clipboard.js');
    },
    getGithubTokenStatus: () => store.getGithubTokenStatus(),
    setGithubToken: (token) => store.setGithubToken(token),

    // Audio Resolve, Lyrics, Chorus, MV, Downloads, Fonts & Stats
    getQualityOptions: async () => [
      { id: 'standard', label: '标准 128k' },
      { id: 'exhigh', label: '极高 320k' },
      { id: 'lossless', label: '无损 FLAC' },
      { id: 'hires', label: 'Hi-Res' },
    ],
    resolveAudio: async (track, quality = 'lossless', options = {}) => {
      if (track?.source === 'local' && track.localPath) {
        const proxyUrl = await proxyStreamUrl(track.localPath);
        return { url: proxyUrl, proxyUrl, quality: 'lossless', sourceName: '手机本地', provider: 'local' };
      }
      // 1. Try installed Coda plugin first unless preferredMode === 'lx'
      if (options?.preferredMode !== 'lx') {
        try {
          const r = await pluginHost.invoke(track.source, 'track', 'stream', [track.id, quality]);
          const rawUrl = typeof r === 'string' ? r : r?.url;
          if (rawUrl && /^https?:\/\//i.test(rawUrl)) {
            const proxyUrl = await proxyStreamUrl(rawUrl, r?.headers || {});
            return { url: rawUrl, proxyUrl, quality: r?.quality || quality, sourceName: track.source, provider: 'plugin' };
          }
        } catch { /* fallback to LX */ }
      }
      // 2. Fallback to LX 2.0 custom sources
      const lxRes = await lxRuntime.resolveAudio(track, quality);
      if (lxRes?.url) {
        const proxyUrl = await proxyStreamUrl(lxRes.url);
        return { ...lxRes, proxyUrl };
      }
      throw new Error('未能获取到可用播放地址，请检查插件登录或自定义音源配置');
    },
    getChorus: (track) => fetchChorusAndroid(track),
    resolveTrackMvs: (track) => resolveTrackMvsAndroid(track),
    proxyMvUrl: (rawUrl, referer) => proxyStreamUrl(rawUrl, referer ? { Referer: referer } : {}),
    exportTracks: async () => ({ exported: 0 }),
    importPlatformHistory: async () => ({ imported: 0 }),
    importExternalHistoryFile: async () => ({ imported: 0 }),
    removeImportedHistorySnapshot: async () => true,
    pickCustomLyricFont: async () => null,
    readFontDataUrl: async () => '',
    downloadTrack: async (track, resolved, downloadId) => {
      if (!isAndroidNative()) {
        emitToast('请在 Android 真机上使用本地下载');
        return { ok: false };
      }
      const res = await CodaNative.downloadAudio({
        url: resolved?.url || resolved?.proxyUrl,
        title: track?.title || 'track',
        artist: track?.artists || '',
        downloadId: String(downloadId || Date.now()),
      });
      for (const fn of downloadListeners) {
        try { fn({ id: downloadId, progress: 100, done: true, filePath: res?.filePath }); } catch { /* ignore */ }
      }
      return res;
    },
    openDownloadsDir: async () => false,
    fetchLyrics: (track) => fetchLyricsAndroid(track),
    recognizePCM8k: async () => ({ ok: false, matches: [], error: 'Android 端听歌识曲正在接入原生录音桥接' }),

    // Remote Announcement, Updater & Safe External Open
    fetchAnnouncement: () => fetchAnnouncementAndroid('0.2.2'),
    checkAppUpdate: () => checkAppUpdateAndroid('0.2.2', store.githubToken),
    openExternal: async (url) => {
      if (!/^https?:\/\//i.test(String(url || ''))) return false;
      if (isAndroidNative()) {
        await CodaNative.openExternal({ url: String(url) });
        return true;
      }
      window.open(String(url), '_blank', 'noopener,noreferrer');
      return true;
    },
  };

  window.__codaAndroidBridge = true;
  window.codaAPI = bridge;
}
