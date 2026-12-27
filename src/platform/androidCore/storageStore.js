// SPDX-License-Identifier: AGPL-3.0-or-later
// IndexedDB-backed persistent storage for Android/Web matching Electron AppStorage schema 1:1.

const DB_NAME = 'coda_studio_android_v1';
const STORE_NAME = 'kv';
const DATA_KEY = 'app_storage_v1';
const PLUGINS_KEY = 'installed_plugins_v1';
const LX_KEY = 'installed_lx_v1';
const GITHUB_TOKEN_KEY = 'github_token_v1';

export function createDefaultStorageData() {
  return {
    likedTracks: [],
    localPlaylists: [],
    localTracks: [],
    downloadedTracks: [],
    playHistory: [],
    accounts: {},
    pluginRepos: [],
    settings: {
      activeSourceId: 'netease',
      desiredQuality: 'lossless',
      audioSourceMode: 'auto',
      preferredSourceMode: 'auto',
      preferSpatialAudio: false,
      crossfadeSeconds: 0,
      powerSaveMode: false,
      youtube: { enabled: true, quality: 'auto', onBack: 'audio', pip: false },
      desktopLyricsEnabled: false,
      desktopLyricsLocked: false,
      desktopLyricsFontSize: 24,
      desktopLyricsColor: '#ffffff',
      themeMode: 'dark',
      accentColor: '#fa243c',
      wallpaperPath: '',
      wallpaperKind: 'none',
      wallpaperOpacity: 45,
      wallpaperBlur: 6,
      nowPlayingBgStyle: 'fluid',
      nowPlayingBgOpacity: 85,
      nowPlayingBgBlur: 50,
      heartbeatIntensity: 60,
      volume: 0.9,
      playMode: 'sequence',
      sleepTimerMinutes: 0,
      layoutMode: 'desktop',
      automixEnabled: false,
      automixAutoTransition: true,
      automixSmartOrder: true,
      automixLoudnessNorm: true,
      automixCrossfadeSec: 6,
      automixFadeCurve: 'equalPower',
      smoothStartFade: true,
      enhancedLyricGlow: true,
      cloudOriginalOnly: false,
      autoWriteDownloadTags: true,
      playbackCacheEnabled: true,
      playbackCacheMaxMB: 512,
      motionCover: { enabled: false, wifiOnly: true, meteredPolicy: 'pause' },
      watchedFolders: [],
      desktopLyricsLines: 2,
      desktopLyricsShowTranslation: true,
      desktopLyricsOpacity: 100,
      desktopLyricsWidth: 860,
      desktopLyricsHeight: 146,
      desktopLyricsX: null,
      desktopLyricsY: null,
      desktopLyricsFollowAccent: true,
      showDrivingVolumeBar: true,
      autoResumeOnLaunch: false,
      preferHighQualityWait: true,
      mvEnabled: false,
      mvAutoFollowNext: true,
      mvPreferredQuality: '1080',
      mvAudioMode: 'song',
      mvAspectMode: 'cover',
      mvShowLyrics: true,
      chorusHighlightStyle: 'red',
      chorusSurfDurationSec: 30,
      chorusSurfScope: 'all',
      customLyricFontFamily: '',
      customLyricFontPath: '',
      customLyricFontName: '',
      playerActionBarItems: ['chorus', 'eq', 'tuning', 'similar', 'lyricCard', 'comments', 'queue', 'lyrics'],
      headphoneAutoPause: true,
      headphoneAutoResume: true,
      coverTransitionStyle: 'default',
      rippleDurationMs: 900,
      rippleAmplitude: 18,
      rippleFrequency: 16,
      roamingConfig: { channels: {} },
    },
    importedPlayHistory: {},
    subscribedAlbums: {},
    subscribedPlaylists: {},
    playlistPrefs: { order: {}, hidden: {} },
    unmatchedTransferTracks: [],
    tombstones: { liked: {}, playlistTracks: {} },
    studioState: {},
    perTrackTuning: {},
    perTrackSource: {},
    customEqPresets: [],
    customTuningPresets: [],
    recognitionHistory: [],
    playbackState: {
      currentTrack: null,
      queue: [],
      queueIndex: -1,
      currentTime: 0,
      duration: 0,
      savedAt: 0,
    },
  };
}

let cachedDbPromise = null;
function openDb() {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB unavailable'));
  }
  if (cachedDbPromise) return cachedDbPromise;
  cachedDbPromise = new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        cachedDbPromise = null;
        reject(new Error('IndexedDB open timeout'));
      }
    }, 3000);
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(req.result);
        }
      };
      req.onerror = () => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          cachedDbPromise = null;
          reject(req.error);
        }
      };
    } catch (err) {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        cachedDbPromise = null;
        reject(err);
      }
    }
  });
  return cachedDbPromise;
}

async function idbGet(key) {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : undefined;
    } catch {
      return undefined;
    }
  }
}

async function idbSet(key, value) {
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore quota errors
    }
  }
}

export class AndroidStorageStore {
  constructor() {
    this.data = createDefaultStorageData();
    this.loaded = false;
    this.githubToken = '';
    this.transfers = [];
  }

  async ensureLoaded() {
    if (this.loaded) return this.data;
    const saved = await idbGet(DATA_KEY);
    if (saved && typeof saved === 'object') {
      const def = createDefaultStorageData();
      this.data = {
        ...def,
        ...saved,
        settings: { ...def.settings, ...(saved.settings || {}) },
        tombstones: { ...def.tombstones, ...(saved.tombstones || {}) },
        playbackState: { ...def.playbackState, ...(saved.playbackState || {}) },
      };
    }
    const token = await idbGet(GITHUB_TOKEN_KEY);
    if (typeof token === 'string') this.githubToken = token;
    const transfers = await idbGet('transfers_v1');
    if (Array.isArray(transfers)) this.transfers = transfers;
    this.loaded = true;
    return this.data;
  }

  async persist() {
    await idbSet(DATA_KEY, this.data);
  }

  async getAll() {
    await this.ensureLoaded();
    return this.data;
  }

  async patch(partial = {}) {
    await this.ensureLoaded();
    if (partial.settings && typeof partial.settings === 'object') {
      this.data.settings = { ...this.data.settings, ...partial.settings };
      const { settings: _s, ...rest } = partial;
      Object.assign(this.data, rest);
    } else {
      Object.assign(this.data, partial);
    }
    await this.persist();
    return this.data;
  }

  async savePlayback(pb = {}) {
    await this.ensureLoaded();
    this.data.playbackState = {
      ...this.data.playbackState,
      ...pb,
      savedAt: Date.now(),
    };
    await this.persist();
    return true;
  }

  async saveAccount(sourceId, payload) {
    await this.ensureLoaded();
    if (payload == null) {
      delete this.data.accounts[sourceId];
    } else {
      this.data.accounts[sourceId] = payload;
    }
    await this.persist();
    return { ...this.data.accounts };
  }

  async recordTombstone(kind, key) {
    await this.ensureLoaded();
    if (!this.data.tombstones[kind]) this.data.tombstones[kind] = {};
    this.data.tombstones[kind][String(key)] = Date.now();
    await this.persist();
    return true;
  }

  async getGithubTokenStatus() {
    await this.ensureLoaded();
    const t = this.githubToken || '';
    return {
      hasToken: Boolean(t),
      configured: Boolean(t),
      masked: t ? `${t.slice(0, 4)}****${t.slice(-4)}` : '',
    };
  }

  async setGithubToken(token) {
    await this.ensureLoaded();
    this.githubToken = String(token || '').trim();
    await idbSet(GITHUB_TOKEN_KEY, this.githubToken);
    return this.getGithubTokenStatus();
  }

  async listTransfers(limit) {
    await this.ensureLoaded();
    return limit > 0 ? this.transfers.slice(0, limit) : this.transfers;
  }

  async saveTransfer(record) {
    await this.ensureLoaded();
    const id = String(record?.id || `tx_${Date.now()}`);
    const idx = this.transfers.findIndex((t) => t.id === id);
    const next = { ...record, id, updatedAt: Date.now() };
    if (idx >= 0) this.transfers[idx] = next;
    else this.transfers.unshift(next);
    this.transfers = this.transfers.slice(0, 100);
    await idbSet('transfers_v1', this.transfers);
    return next;
  }

  async deleteTransfer(id) {
    await this.ensureLoaded();
    this.transfers = this.transfers.filter((t) => t.id !== id);
    await idbSet('transfers_v1', this.transfers);
    return true;
  }

  async getPluginsRaw() {
    return (await idbGet(PLUGINS_KEY)) || {};
  }

  async savePluginsRaw(map) {
    await idbSet(PLUGINS_KEY, map);
  }

  async getLxRaw() {
    return (await idbGet(LX_KEY)) || { scripts: {}, state: {} };
  }

  async saveLxRaw(payload) {
    await idbSet(LX_KEY, payload);
  }

  mergeLanBundle(bundle) {
    if (!bundle || typeof bundle !== 'object') return { merged: 0 };
    const lib = bundle.library || bundle;
    let addedLiked = 0;
    let addedPlaylists = 0;
    const likedTomb = this.data.tombstones?.liked || {};
    const existingLiked = new Set(this.data.likedTracks.map((t) => `${t.source}:${t.id}`));
    for (const tr of Array.isArray(lib.likedTracks) ? lib.likedTracks : []) {
      const k = `${tr.source}:${tr.id}`;
      if (!existingLiked.has(k) && !likedTomb[k]) {
        this.data.likedTracks.push(tr);
        existingLiked.add(k);
        addedLiked++;
      }
    }
    const existingPl = new Map(this.data.localPlaylists.map((p) => [p.id, p]));
    for (const pl of Array.isArray(lib.localPlaylists) ? lib.localPlaylists : []) {
      if (!pl?.id) continue;
      if (!existingPl.has(pl.id)) {
        this.data.localPlaylists.push(pl);
        existingPl.set(pl.id, pl);
        addedPlaylists++;
      } else {
        const cur = existingPl.get(pl.id);
        const curKeys = new Set((cur.tracks || []).map((t) => `${t.source}:${t.id}`));
        for (const tr of pl.tracks || []) {
          const k = `${tr.source}:${tr.id}`;
          if (!curKeys.has(k)) {
            cur.tracks.push(tr);
            curKeys.add(k);
          }
        }
      }
    }
    if (Array.isArray(lib.playHistory) && lib.playHistory.length) {
      const seen = new Set(this.data.playHistory.map((h) => `${h.track?.source}:${h.track?.id}:${h.playedAt}`));
      for (const h of lib.playHistory) {
        const k = `${h.track?.source}:${h.track?.id}:${h.playedAt}`;
        if (!seen.has(k)) {
          this.data.playHistory.push(h);
          seen.add(k);
        }
      }
      this.data.playHistory.sort((a, b) => (b.playedAt || 0) - (a.playedAt || 0));
      this.data.playHistory = this.data.playHistory.slice(0, 300);
    }
    return { addedLiked, addedPlaylists };
  }
}
