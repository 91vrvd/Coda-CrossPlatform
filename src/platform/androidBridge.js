// SPDX-License-Identifier: AGPL-3.0-or-later
import { APP_VERSION } from '../version.js';
// Full `window.codaAPI` implementation for Android (Capacitor + Kotlin CodaNativePlugin) and Web Preview.
import QRCode from 'qrcode';
import { Clipboard } from '@capacitor/clipboard';
import { StatusBar, Style } from '@capacitor/status-bar';
import { CodaNative, isAndroidNative, nativeFetchJson, nativeHttp } from './androidCore/httpClient.js';
import { AndroidStorageStore } from './androidCore/storageStore.js';
import { AndroidPluginHost } from './androidCore/pluginHostAndroid.js';
import { AndroidLXRuntime, discoverLXAndroid } from './androidCore/lxRuntimeAndroid.js';
import {
  checkAppUpdateAndroid,
  fetchAnnouncementAndroid,
  fetchChorusAndroid,
  fetchLyricsAndroid,
  resolveTrackMvsAndroid,
} from './androidCore/mvAndLyricsAndroid.js';
import { syncWithLanPeer } from './androidCore/lanSyncAndroid.js';
import { buildArtistAlbumFallbackQuery, matchTrack } from './androidCore/trackMatchShared.js';
import { recognizeAudioPCM8kAndroid } from './androidCore/recognitionAndroid.js';
import { createTvCompanionHandler } from '../features/tvCompanionHandler.js';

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

export function createAndroidAudioResolver({ pluginHost, lxRuntime, proxyStreamUrl, ensureReady = async () => {} }) {
  return async function resolveAudio(track, quality = 'lossless', options = {}) {
    await ensureReady();
    const mode = options?.preferredMode || 'auto';
    const globalMode = options?.audioSourceMode === 'official' || options?.audioSourceMode === 'custom'
      ? options.audioSourceMode
      : 'auto';
    const excluded = new Set(options?.excludeProviders || []);
    const excludeScriptIds = Array.from(excluded).filter((k) => k.startsWith('lx:')).map((k) => k.slice(3));
    const allowLx = globalMode !== 'official';

    if (mode === 'auto' && !excluded.has('local') && track?.source === 'local' && track.localPath) {
      const proxyUrl = await proxyStreamUrl(track.localPath);
      return { url: proxyUrl, rawUrl: track.localPath, proxyUrl, quality: 'lossless', provider: '手机本地', providerKey: 'local', sourceName: '手机本地' };
    }

    const songArg = {
      source: track.source,
      id: track.id,
      title: track.title,
      artists: track.artists,
      album: track.album,
      durationMs: track.durationMs,
      fee: track.fee,
      kind: track.kind,
      data: track.data,
    };

    const tryPluginDirect = async (targetSourceId, targetSong, label) => {
      const pKey = `plugin:${targetSourceId}`;
      if (excluded.has(pKey)) return null;
      try {
        let r = null;
        if (pluginHost.hasCapability(targetSourceId, 'playback.audio@1', 'getAudioSource')) {
          r = await pluginHost.invoke(targetSourceId, 'playback.audio@1', 'getAudioSource', [targetSong, quality]);
        } else if (pluginHost.hasCapability(targetSourceId, 'track', 'stream')) {
          r = await pluginHost.invoke(targetSourceId, 'track', 'stream', [targetSong.id, quality]);
        } else {
          return null;
        }
        const rawUrl = typeof r === 'string' ? r : r?.url;
        if (rawUrl && /^https?:\/\//i.test(rawUrl)) {
          const proxyUrl = await proxyStreamUrl(rawUrl, r?.headers || {});
          return {
            url: rawUrl,
            rawUrl,
            proxyUrl,
            quality: r?.quality || quality,
            sourceName: targetSourceId,
            provider: label,
            providerKey: pKey,
          };
        }
      } catch { /* fall through */ }
      return null;
    };

    const tryLx = async (targetSourceId, targetSong, scriptId = null) => {
      if (!allowLx && !scriptId) return null;
      const lxRes = await lxRuntime.resolveAudio({ ...targetSong, source: targetSourceId }, quality, { scriptId, excludeScriptIds });
      if (lxRes?.url && !excluded.has(lxRes.providerKey)) {
        const proxyUrl = await proxyStreamUrl(lxRes.url);
        return { ...lxRes, proxyUrl };
      }
      return null;
    };

    const searchCrossPlatform = async (targetSources) => {
      const query = `${track.title || ''} ${track.artists || ''}`.trim();
      const runPass = async (q, limit) => {
        const hits = [];
        for (const alt of targetSources) {
          if (!pluginHost.hasCapability(alt.id, 'search@1', 'searchSongs')) continue;
          try {
            const page = await pluginHost.invoke(alt.id, 'search@1', 'searchSongs', [q, limit, 0]);
            const best = matchTrack(track, page?.items);
            if (best) hits.push({ alt, best });
          } catch { /* continue */ }
        }
        return hits;
      };
      let hits = query ? await runPass(query, 5) : [];
      if (!hits.length) {
        const fbQuery = buildArtistAlbumFallbackQuery(track);
        if (fbQuery && fbQuery !== query) {
          hits = await runPass(fbQuery, 8);
        }
      }
      return hits;
    };

    // Mode A: pinned LX source (`lx:<id>`) — STRICT lock
    if (mode.startsWith('lx:')) {
      if (!excluded.has(mode)) {
        const hit = await tryLx(track.source, songArg, mode.slice(3));
        if (hit) return hit;
      }
      throw new Error('所选自定义音源当前不可用（已锁定此音源，未自动切换）');
    }
    // Mode B: pinned platform (`platform:<id>`) — STRICT lock
    if (mode.startsWith('platform:')) {
      const targetSid = mode.slice(9);
      if (targetSid === track.source) {
        const direct = await tryPluginDirect(track.source, songArg, `${track.source} 官方直连`);
        if (direct) return direct;
        if (allowLx) {
          const lxSame = await tryLx(track.source, songArg);
          if (lxSame) return lxSame;
        }
      } else {
        const altObj = pluginHost.listActiveSources().find((s) => s.id === targetSid);
        if (altObj) {
          const hits = await searchCrossPlatform([altObj]);
          if (hits.length) {
            const { alt, best } = hits[0];
            const direct = await tryPluginDirect(alt.id, best, `${alt.shortName || alt.id} 跨平台直连`);
            if (direct) return direct;
            if (allowLx) {
              const altTrack = {
                source: alt.id,
                id: String(best.id),
                title: String(best.title || track.title),
                artists: Array.isArray(best.artists) ? best.artists.map((a) => a.name).join('、') : String(best.artists || ''),
                album: typeof best.album === 'string' ? best.album : best.album?.name || '',
                durationMs: best.durationMs,
                data: best.data,
              };
              const lxAlt = await tryLx(alt.id, altTrack);
              if (lxAlt) return { ...lxAlt, provider: `${alt.shortName || alt.id} · ${lxAlt.scriptName}` };
            }
          }
        }
      }
      throw new Error(`所选平台 ${targetSid} 当前不可用（已锁定此平台，未自动切换）`);
    }
    // Mode C: force current platform plugin — STRICT lock
    if (mode === 'plugin') {
      const direct = await tryPluginDirect(track.source, songArg, `${track.source} 官方直连`);
      if (direct) return direct;
      throw new Error(`${track.source} 官方直连当前不可用（已锁定官方直连，未自动切换）`);
    }

    // Mode D: Smart Auto respecting globalMode (`auto` | `official` | `custom`)
    if (globalMode === 'custom') {
      const lxFirst = await tryLx(track.source, songArg);
      if (lxFirst) return lxFirst;
    }
    const primary = await tryPluginDirect(track.source, songArg, `${track.source} 直连`);
    if (primary) return primary;
    if (allowLx && globalMode !== 'custom') {
      const lxHit = await tryLx(track.source, songArg);
      if (lxHit) return lxHit;
    }
    const others = pluginHost.listActiveSources().filter((s) => s.id !== track.source);
    const hits = await searchCrossPlatform(others);
    for (const { alt, best } of hits) {
      const direct = await tryPluginDirect(alt.id, best, `跨平台 (${alt.shortName || alt.id})`);
      if (direct) return direct;
    }
    if (allowLx) {
      for (const { alt, best } of hits) {
        const altTrack = {
          source: alt.id,
          id: String(best.id),
          title: String(best.title || track.title),
          artists: Array.isArray(best.artists) ? best.artists.map((a) => a.name).join('、') : String(best.artists || ''),
          album: typeof best.album === 'string' ? best.album : best.album?.name || '',
          durationMs: best.durationMs,
          data: best.data,
        };
        const lxAlt = await tryLx(alt.id, altTrack);
        if (lxAlt) return { ...lxAlt, provider: `跨平台 · ${alt.shortName || alt.id} · ${lxAlt.scriptName}` };
      }
    }
    throw new Error('未能获取到可用播放地址，请检查插件登录或自定义音源配置');
  };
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
    saveImageDataUrl: async (dataUrl, defaultName = 'coda-lyric-card.png') => {
      if (!dataUrl) return null;
      if (isAndroidNative()) {
        const res = await CodaNative.saveImageBase64({ dataUrl: String(dataUrl), filename: String(defaultName || 'coda-lyric-card.png') });
        if (res?.ok) {
          emitToast('已保存高清歌词卡片到相册 Pictures/Coda Studio');
          return res.filePath || defaultName;
        }
        throw new Error(res?.error || '保存图片失败');
      }
      const a = document.createElement('a');
      a.href = String(dataUrl);
      a.download = String(defaultName || 'coda-lyric-card.png');
      document.body.appendChild(a);
      a.click();
      a.remove();
      return a.download;
    },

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
      await initReadyPromise;
      const all = await store.getAll();
      const account = all.accounts?.[sourceId] || null;
      if (account?.credentials && pluginHost.hasCapability(sourceId, 'auth@1', 'restoreSession')) {
        try {
          await pluginHost.invoke(sourceId, 'auth@1', 'restoreSession', [account.credentials]);
        } catch { /* ignore */ }
      }
      return account;
    },
    exportAccountsClipboard: async () => {
      const all = await store.getAll();
      const count = Object.keys(all.accounts || {}).length;
      await bridge.copyText(JSON.stringify(all.accounts || {}));
      return count;
    },
    importAccountsClipboard: async () => {
      await initReadyPromise;
      const txt = await bridge.readClipboard();
      const parsed = JSON.parse(txt || '{}');
      const incoming = parsed?.accounts && typeof parsed.accounts === 'object' && !Array.isArray(parsed.accounts)
        ? parsed.accounts
        : parsed;
      if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
        throw new Error('登录备份无效');
      }
      let restored = 0;
      let latestAccounts = {};
      for (const [k, v] of Object.entries(incoming)) {
        latestAccounts = await store.saveAccount(k, v);
        if (v?.credentials && pluginHost.hasCapability(k, 'auth@1', 'restoreSession')) {
          try {
            await pluginHost.invoke(k, 'auth@1', 'restoreSession', [v.credentials]);
            restored++;
          } catch { /* ignore */ }
        }
      }
      return { total: Object.keys(incoming).length, restored, accounts: latestAccounts };
    },
    recordTombstone: (kind, key) => store.recordTombstone(kind, key),
    getStorageStats: async () => {
      await initReadyPromise;
      const all = await store.getAll();
      const mediaCount = (all.localTracks?.length || 0) + (all.downloadedTracks?.length || 0);
      return {
        db: {
          engine: 'indexeddb',
          mediaCount,
          transferCount: store.transfers?.length || 0,
          dbBytes: 0,
        },
        playbackCache: { entries: 0, bytes: 0 },
        cacheBytes: 0,
        cacheMaxMB: 512,
        sqliteEnabled: false,
        platform: 'android',
      };
    },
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
    deleteDownloaded: async (trackId, source, deleteFile = false) => {
      await initReadyPromise;
      const all = await store.getAll();
      const prev = Array.isArray(all.downloadedTracks) ? all.downloadedTracks : [];
      const target = prev.find((x) => x && String(x.id) === String(trackId) && (!source || x.source === source));
      if (deleteFile && target?.downloadedPath && isAndroidNative()) {
        try { await CodaNative.deleteLocalFile({ path: target.downloadedPath }); } catch { /* ignore */ }
      }
      const next = prev.filter((x) => x && !(String(x.id) === String(trackId) && (!source || x.source === source)));
      await store.patch({ downloadedTracks: next });
      return true;
    },
    pruneMissingFiles: async () => ({ pruned: 0 }),
    relinkMissing: async () => ({ relinked: 0 }),
    relinkMissingFiles: async () => ({ relinked: 0 }),
    relinkTrackFile: async () => false,
    onScanProgress: () => () => {},
    onFullscreenChange: () => () => {},
    onLyricsOptions: () => () => {},
    onShortcut: () => () => {},
    previewTagBackfill: async () => ({
      eligible: 0,
      estimatedBytes: 0,
      skippedUserEdited: 0,
      skippedMissing: 0,
      skippedUnsupported: 0,
      items: [],
    }),
    runTagBackfill: async () => ({ updated: 0 }),
    pickWallpaperFile: async () => {
      if (typeof document === 'undefined') return null;
      return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.style.display = 'none';
        let settled = false;
        const finish = (val) => {
          if (settled) return;
          settled = true;
          input.remove();
          resolve(val);
        };
        input.addEventListener('change', () => {
          const file = input.files?.[0];
          if (!file) return finish(null);
          const reader = new FileReader();
          reader.onerror = () => finish(null);
          reader.onload = () => {
            const rawUrl = typeof reader.result === 'string' ? reader.result : '';
            if (!rawUrl) return finish(null);
            const saveAndResolve = (finalUrl) => {
              try { localStorage.setItem('coda_android_wallpaper_v1', finalUrl); } catch { /* ignore quota */ }
              finish({ path: file.name || 'wallpaper.jpg', kind: 'image', url: finalUrl });
            };
            try {
              const img = new Image();
              img.onload = () => {
                const maxDim = 1920;
                const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
                const w = Math.max(1, Math.round((img.width || 1) * scale));
                const h = Math.max(1, Math.round((img.height || 1) * scale));
                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                if (!ctx) return saveAndResolve(rawUrl);
                ctx.drawImage(img, 0, 0, w, h);
                saveAndResolve(canvas.toDataURL('image/jpeg', 0.86));
              };
              img.onerror = () => saveAndResolve(rawUrl);
              img.src = rawUrl;
            } catch {
              saveAndResolve(rawUrl);
            }
          };
          reader.readAsDataURL(file);
        });
        input.addEventListener('cancel', () => finish(null));
        document.body.appendChild(input);
        input.click();
      });
    },
    streamWallpaperPath: async (p) => {
      if (!p) return null;
      let url = p;
      if (!/^(data:|blob:|https?:)/i.test(p)) {
        try {
          url = localStorage.getItem('coda_android_wallpaper_v1') || p;
        } catch {
          url = p;
        }
      }
      const isVideo = /^data:video\//i.test(url) || /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(String(p));
      return { url, kind: isVideo ? 'video' : 'image' };
    },

    // Transfer history
    listTransfers: (limit) => store.listTransfers(limit),
    saveTransfer: (r) => store.saveTransfer(r),
    deleteTransfer: (id) => store.deleteTransfer(id),
    listTransferHistory: (limit) => store.listTransfers(limit),
    saveTransferHistory: (r) => store.saveTransfer(r),
    deleteTransferHistory: (id) => store.deleteTransfer(id),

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
    listPlugins: async () => {
      await initReadyPromise;
      return {
        plugins: pluginHost.listPlugins(),
        sources: pluginHost.listActiveSources(),
        bundledAvailable: false,
      };
    },
    installPluginFile: async () => {
      const files = await pickFileViaInput('.codaplugin,.zip', true);
      if (!files.length) return null;
      const beforeIds = new Set(pluginHost.listPlugins().map((p) => p.id));
      for (const f of files) {
        const buf = await f.arrayBuffer();
        await pluginHost.installFromZipBuffer(buf);
      }
      const after = pluginHost.listPlugins();
      const added = after.filter((p) => !beforeIds.has(p.id));
      return added.length ? added : after;
    },
    installPluginUrl: (url) => pluginHost.installFromUrl(url),
    installPluginZipBase64: async (base64) => {
      await initReadyPromise;
      const clean = String(base64 || '').replace(/^data:[^;]+;base64,/, '');
      const bin = atob(clean);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
      return pluginHost.installFromZipBuffer(bytes.buffer);
    },
    setPluginEnabled: (id, enabled) => pluginHost.setEnabled(id, enabled),
    removePlugin: (id) => pluginHost.removePlugin(id),
    fetchPluginRepo: async (repoUrl) => {
      const headers = {};
      try {
        const u = new URL(String(repoUrl || ''));
        if (store.githubToken && u.protocol === 'https:' && ['github.com', 'api.github.com', 'raw.githubusercontent.com'].includes(u.hostname.toLowerCase())) {
          headers.Authorization = `Bearer ${store.githubToken}`;
        }
      } catch { /* ignore invalid url */ }
      return nativeFetchJson(repoUrl, headers, 12000);
    },
    importBundledPlugins: async () => ({ plugins: 0, lxSources: 0 }),
    invokePlugin: (sourceId, capability, member, args = []) => pluginHost.invoke(sourceId, capability, member, args),

    // LX Sources
    listLXSources: async () => { await initReadyPromise; return lxRuntime.listSources(); },
    importLXFile: async () => {
      const files = await pickFileViaInput('.js,.txt', true);
      if (!files.length) return null;
      const imported = [];
      for (const f of files) {
        const code = await f.text();
        imported.push(await lxRuntime.importScriptTextAndReturnMeta(code, f.name));
      }
      return imported;
    },
    discoverLX: (url) => discoverLXAndroid(url, store.githubToken),
    importLXUrl: (url) => lxRuntime.importFromUrl(url, store.githubToken),
    importLXText: (code, filename = 'remote.js') => lxRuntime.importScriptTextAndReturnMeta(String(code || ''), String(filename || 'remote.js')),
    setLXEnabled: (id, enabled) => lxRuntime.setEnabled(id, enabled),
    removeLXSource: (id) => lxRuntime.remove(id),
    smartSortLXSources: () => lxRuntime.smartSort(),
    clearLXStats: () => lxRuntime.clearStats(),
    benchmarkLXSources: () => lxRuntime.benchmarkLatency(),
    exportLXClipboard: async () => {
      const raw = await store.getLxRaw();
      const entries = Object.entries(raw?.scripts || {});
      const scripts = entries.map(([id, s]) => ({
        fileName: s?.filename || `${id}.js`,
        code: s?.code || '',
      })).filter((s) => s.code);
      await bridge.copyText(JSON.stringify({ codaLxBundle: 1, exportedAt: Date.now(), scripts }));
      return scripts.length;
    },
    importLXClipboard: async () => {
      const rawText = await bridge.readClipboard();
      const txt = String(rawText || '').trim();
      if (!txt) throw new Error('剪贴板内容为空');
      if (txt.startsWith('{')) {
        try {
          const parsed = JSON.parse(txt);
          if (Array.isArray(parsed?.scripts)) {
            const out = [];
            for (const item of parsed.scripts) {
              if (typeof item?.code === 'string' && item.code.length > 20) {
                out.push(await lxRuntime.importScriptTextAndReturnMeta(item.code, item.fileName || 'clip.js'));
              }
            }
            if (out.length > 0) return out;
          } else if (parsed && typeof parsed === 'object') {
            const out = [];
            for (const v of Object.values(parsed)) {
              if (v?.code) {
                out.push(await lxRuntime.importScriptTextAndReturnMeta(v.code, v.filename || v.fileName || 'clip.js'));
              }
            }
            if (out.length > 0) return out;
          }
        } catch { /* fall through */ }
      }
      const lines = txt.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length && lines.every((l) => /^https?:\/\//i.test(l))) {
        const out = [];
        for (const u of lines) out.push(await lxRuntime.importFromUrl(u, store.githubToken));
        return out;
      }
      if (txt.includes('lx') || txt.includes('EVENT_NAMES') || txt.includes('musicUrl')) {
        return [await lxRuntime.importScriptTextAndReturnMeta(txt, 'clipboard.js')];
      }
      throw new Error('剪贴板内容不是有效的音源脚本、链接或 Coda 音源包');
    },
    getGithubTokenStatus: () => store.getGithubTokenStatus(),
    setGithubToken: (token) => store.setGithubToken(token),

    // Audio Resolve, Lyrics, Chorus, MV, Downloads, Fonts & Stats
    getQualityOptions: async (track) => {
      if (track?.source && pluginHost.hasCapability(track.source, 'playback.audio@1', 'qualityOptions')) {
        try {
          const opts = await pluginHost.invoke(track.source, 'playback.audio@1', 'qualityOptions', [
            { id: track.id, title: track.title, artists: track.artists, album: track.album, durationMs: track.durationMs, data: track.data },
          ]);
          if (Array.isArray(opts) && opts.length > 0) return opts;
        } catch { /* fallback to standard list */ }
      }
      return [
        { quality: 'standard', title: '标准 128k' },
        { quality: 'higher', title: '较高 192k' },
        { quality: 'exhigh', title: '极高 320k' },
        { quality: 'lossless', title: '无损 FLAC 16bit' },
        { quality: 'hires', title: 'Hi-Res 24bit' },
        { quality: 'jyeffect', title: '高清臻音' },
        { quality: 'sky', title: '沉浸全景声' },
        { quality: 'jymaster', title: '超清母带' },
      ];
    },
    resolveAudio: createAndroidAudioResolver({
      pluginHost,
      lxRuntime,
      proxyStreamUrl,
      ensureReady: () => initReadyPromise,
    }),
    getChorus: (track) => fetchChorusAndroid(track),
    resolveTrackMvs: (track) => resolveTrackMvsAndroid(track),
    proxyMvUrl: (rawUrl, referer) => proxyStreamUrl(rawUrl, referer ? { Referer: referer } : {}),
    exportTracks: async (tracks) => {
      const list = Array.isArray(tracks) ? tracks.filter((x) => x && x.id != null) : [];
      if (!list.length) return { exported: 0 };
      const jsonText = JSON.stringify({ format: 'coda-tracks-v1', exportedAt: Date.now(), count: list.length, tracks: list }, null, 2);
      const blob = new Blob([jsonText], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Coda-Tracks-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      emitToast(`已导出 ${list.length} 首歌曲清单`);
      return { exported: list.length };
    },
    importPlatformHistory: async () => ({ imported: 0 }),
    importExternalHistoryFile: async () => ({ imported: 0 }),
    removeImportedHistorySnapshot: async () => true,
    pickCustomLyricFont: async () => {
      const files = await pickFileViaInput('.ttf,.otf,.woff2,.woff', false);
      if (!files.length) return null;
      const f = files[0];
      if (f.size > 16 * 1024 * 1024) {
        emitToast('字体文件过大（上限 16 MB）');
        return null;
      }
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.onerror = () => reject(new Error('读取字体文件失败'));
        reader.readAsDataURL(f);
      });
      if (!dataUrl) return null;
      const safeName = String(f.name || 'CustomFont').replace(/\.(ttf|otf|woff2?|ttc)$/i, '');
      const fontKey = `android_font_${Date.now()}`;
      try { localStorage.setItem(`coda_font_data_${fontKey}`, dataUrl); } catch { /* quota */ }
      return {
        path: `android://font/${fontKey}`,
        name: safeName,
        family: 'CodaCustomLyricFont',
        dataUrl,
      };
    },
    readFontDataUrl: async (fp) => {
      if (!fp || typeof fp !== 'string') return '';
      if (fp.startsWith('data:')) return fp;
      if (fp.startsWith('android://font/')) {
        const key = fp.slice('android://font/'.length);
        try { return localStorage.getItem(`coda_font_data_${key}`) || ''; } catch { return ''; }
      }
      return '';
    },
    downloadTrack: async (track, resolved, downloadId) => {
      const dlId = String(downloadId || Date.now());
      if (!isAndroidNative()) {
        emitToast('请在 Android 真机上使用本地下载');
        return { ok: false, error: '请在 Android 真机上使用本地下载' };
      }
      const dlUrl = resolved?.url || resolved?.proxyUrl || resolved?.rawUrl;
      if (!dlUrl) {
        return { ok: false, error: '未能获取到有效下载地址' };
      }
      try {
        const res = await CodaNative.downloadAudio({
          url: dlUrl,
          title: track?.title || 'track',
          artist: track?.artists || '',
          downloadId: dlId,
        });
        if (!res?.ok || !res?.filePath) {
          const errMsg = res?.error || '下载失败';
          for (const fn of downloadListeners) {
            try { fn({ downloadId: dlId, track, status: 'error', error: errMsg }); } catch { /* ignore */ }
          }
          return { ok: false, error: errMsg };
        }
        const updatedTrack = {
          ...(track && typeof track === 'object' ? track : {}),
          id: track?.id ?? track?.songId ?? String(Date.now()),
          source: track?.source || 'netease',
          downloadedPath: res.filePath,
          localPath: res.filePath,
          fileOrigin: 'download',
          downloadedAt: Date.now(),
        };
        try {
          const all = await store.getAll();
          const existing = Array.isArray(all.downloadedTracks) ? all.downloadedTracks : [];
          const nextList = [
            updatedTrack,
            ...existing.filter((x) => x && typeof x === 'object' && x.id != null && !(x.id === updatedTrack.id && x.source === updatedTrack.source)),
          ];
          await store.patch({ downloadedTracks: nextList });
        } catch { /* non-fatal persistence error */ }
        for (const fn of downloadListeners) {
          try {
            fn({
              downloadId: dlId,
              track: updatedTrack,
              status: 'done',
              percent: 100,
              filePath: res.filePath,
            });
          } catch { /* ignore */ }
        }
        return { ok: true, filePath: res.filePath, track: updatedTrack };
      } catch (err) {
        const errMsg = err?.message || '下载失败';
        for (const fn of downloadListeners) {
          try { fn({ downloadId: dlId, track, status: 'error', error: errMsg }); } catch { /* ignore */ }
        }
        return { ok: false, error: errMsg };
      }
    },
    openDownloadsDir: async () => false,
    fetchLyrics: (track) => fetchLyricsAndroid(track),
    recognizePCM8k: (pcmArray) => recognizeAudioPCM8kAndroid(pcmArray),

    // Remote Announcement, Updater, TV Device Profile & Safe External Open
    getSystemVolume: async () => {
      if (isAndroidNative()) {
        try { return await CodaNative.getSystemVolume(); } catch { /* ignore */ }
      }
      return { volume: 1.0, isVolumeFixed: false };
    },
    setSystemVolume: async (vol) => {
      if (isAndroidNative()) {
        try { return await CodaNative.setSystemVolume({ volume: Math.min(1, Math.max(0, Number(vol) || 0)) }); } catch { /* ignore */ }
      }
      return { volume: Math.min(1, Math.max(0, Number(vol) || 0)), isVolumeFixed: false };
    },
    onSystemVolumeChanged: (cb) => {
      if (!isAndroidNative() || typeof cb !== 'function') return () => {};
      let handle = null;
      CodaNative.addListener('codaSystemVolumeChanged', (ev) => {
        try { cb(ev); } catch { /* ignore */ }
      }).then((h) => { handle = h; }).catch(() => {});
      return () => { try { handle?.remove?.(); } catch { /* ignore */ } };
    },
    getDeviceProfile: async () => {
      if (isAndroidNative()) {
        try {
          return await CodaNative.getDeviceProfile();
        } catch {
          return { isTv: false, brandLabel: 'Android' };
        }
      }
      return { isTv: false, brandLabel: 'Web' };
    },
    setTvDisplayMode: async (enabled) => {
      if (isAndroidNative()) {
        try {
          return await CodaNative.setTvDisplayMode({ enabled: Boolean(enabled) });
        } catch {
          return { enabled: Boolean(enabled) };
        }
      }
      return { enabled: Boolean(enabled) };
    },
    setTvRuntimeState: async (state = {}) => {
      if (isAndroidNative()) {
        try {
          return await CodaNative.setTvRuntimeState(state);
        } catch {
          return state;
        }
      }
      return state;
    },
    getFoliaStageUrl: async () => './folia-stage/coda-stage.html?obs=1&splash=0',
    startTvCompanion: async (opts = {}) => {
      if (!isAndroidNative()) {
        return { running: false, unsupported: true, reason: '请在 Android 设备上使用电视扫码辅助服务' };
      }
      return CodaNative.startTvCompanion(opts);
    },
    stopTvCompanion: async () => {
      if (!isAndroidNative()) return { running: false };
      return CodaNative.stopTvCompanion();
    },
    getTvCompanionStatus: async () => {
      if (!isAndroidNative()) return { running: false, port: 0, url: '' };
      return CodaNative.getTvCompanionStatus();
    },
    fetchAnnouncement: () => fetchAnnouncementAndroid(APP_VERSION),
    checkAppUpdate: () => checkAppUpdateAndroid(APP_VERSION, store.githubToken),
    openCinema: async (options = {}) => {
      const url = options?.url || 'https://vrvd.cc.cd/';
      if (isAndroidNative()) {
        return await CodaNative.openCinema({
          url,
          theme: options?.theme || 'dark',
          isTv: Boolean(options?.isTv),
        });
      }
      return { ok: true, fallbackWeb: true, url };
    },
    closeCinema: async () => {
      if (isAndroidNative()) {
        return await CodaNative.closeCinema();
      }
      return { ok: true };
    },
    reloadCinema: async () => ({ ok: true }),
    clearCinemaData: async () => {
      if (isAndroidNative()) {
        return await CodaNative.clearCinemaData();
      }
      return { ok: true };
    },
    onCinemaEvent: (cb) => {
      if (!isAndroidNative() || typeof cb !== 'function') return () => {};
      let handle = null;
      CodaNative.addListener('codaCinemaEvent', (ev) => {
        try { cb(ev); } catch { /* ignore */ }
      }).then((h) => { handle = h; }).catch(() => {});
      return () => { try { handle?.remove?.(); } catch { /* ignore */ } };
    },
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

  if (isAndroidNative()) {
    const companionHandler = createTvCompanionHandler({
      getStore: () => window.__codaStore,
      api: bridge,
    });
    try {
      CodaNative.addListener('codaTvCompanionRequest', async (ev) => {
        if (!ev?.requestId) return;
        const resp = await companionHandler(ev);
        try {
          await CodaNative.replyTvCompanionRequest({
            requestId: ev.requestId,
            status: resp.status,
            contentType: resp.contentType,
            body: resp.body,
          });
        } catch { /* ignore reply errors */ }
      });
    } catch { /* ignore */ }
  }
}
