"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppStorage = void 0;
exports.atomicWrite = atomicWrite;
// SPDX-License-Identifier: AGPL-3.0-or-later
// Persistent local store for Coda Studio Windows (Library, Accounts, Settings,
// Studio DSP/EQ Presets, Per-Track Tuning Memory, Listening Stats, Local Tracks,
// Recognition History).
const youtube_1 = require("./youtube");
const motionCover_1 = require("./motionCover");
const audioMeta_1 = require("./audioMeta");
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const node_crypto_1 = require("node:crypto");
const DEFAULT_REPOS = [];
function atomicWrite(file, contents) {
    const tmp = file + '.' + (0, node_crypto_1.randomUUID)() + '.tmp';
    try {
        node_fs_1.default.writeFileSync(tmp, contents, { encoding: 'utf8', flag: 'wx', flush: true });
        node_fs_1.default.renameSync(tmp, file);
    }
    finally {
        if (node_fs_1.default.existsSync(tmp))
            node_fs_1.default.unlinkSync(tmp);
    }
}
function localId(file) {
    const key = node_path_1.default.resolve(file).normalize('NFC').toLowerCase();
    return 'local_' + (0, node_crypto_1.createHash)('sha256').update(key).digest('hex');
}
// LAN payloads contain only portable track metadata. Never import local paths or plugin-private data.
function portableTracks(items) {
    if (!Array.isArray(items))
        return [];
    return items.flatMap((t) => {
        if (!t || typeof t.source !== 'string' || t.source === 'local' || !t.id ||
            typeof t.title !== 'string' || typeof t.artists !== 'string')
            return [];
        return [{ source: t.source, id: String(t.id), title: t.title, artists: t.artists,
                album: typeof t.album === 'string' ? t.album : undefined,
                durationMs: Number.isFinite(t.durationMs) ? t.durationMs : undefined,
                coverUrl: typeof t.coverUrl === 'string' && /^https:\/\//i.test(t.coverUrl) ? t.coverUrl : undefined }];
    });
}
function portableLibrary(data) {
    const localPlaylists = [];
    for (const pl of Array.isArray(data.localPlaylists) ? data.localPlaylists : []) {
        if (typeof pl?.id !== 'string' || typeof pl.title !== 'string')
            continue;
        localPlaylists.push({ id: pl.id, title: pl.title, createdAt: Number(pl.createdAt) || Date.now(),
            tracks: portableTracks(pl.tracks) });
    }
    const playHistory = [];
    for (const h of Array.isArray(data.playHistory) ? data.playHistory.slice(0, 300) : []) {
        const [track] = portableTracks([h?.track]);
        if (track && Number.isFinite(h.playedAt))
            playHistory.push({ track, playedAt: h.playedAt,
                playedSeconds: Math.max(0, Number(h.playedSeconds) || 0) });
    }
    return { likedTracks: portableTracks(data.likedTracks), localPlaylists, playHistory };
}
function createDefaultData() {
    return {
        likedTracks: [],
        localPlaylists: [],
        localTracks: [],
        downloadedTracks: [],
        playHistory: [],
        accounts: {},
        pluginRepos: [...DEFAULT_REPOS],
        settings: {
            activeSourceId: 'netease',
            desiredQuality: 'lossless',
            preferredSourceMode: 'auto',
            preferSpatialAudio: false,
            crossfadeSeconds: 0,
            powerSaveMode: false,
            youtube: (0, youtube_1.youtubeSettings)(),
            desktopLyricsEnabled: false,
            desktopLyricsLocked: false,
            desktopLyricsFontSize: 28,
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
            volume: 0.85,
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
            customCacheDir: '',
            customDownloadDir: '',
            motionCover: (0, motionCover_1.motionCoverSettings)(),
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
            headphoneAutoPause: false,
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
const AUDIO_EXTS = new Set(['.mp3', '.flac', '.wav', '.m4a', '.ogg', '.aac', '.opus', '.wma']);
class AppStorage {
    protector;
    filePath;
    data;
    cursorPath;
    queuePath;
    sealedAccounts;
    lastAccounts;
    githubToken = '';
    sealedGithubToken;
    queueVersion = '';
    lastRawQueue;
    constructor(userDataDir, protector) {
        this.protector = protector;
        this.filePath = node_path_1.default.join(userDataDir, 'coda-studio-data.json');
        this.cursorPath = node_path_1.default.join(userDataDir, 'playback-position.json');
        this.queuePath = node_path_1.default.join(userDataDir, 'playback-queue.json');
        node_fs_1.default.mkdirSync(userDataDir, { recursive: true });
        this.data = this.load();
        this.loadPlayback();
        const migrated = this.migrateLocalIds();
        if (migrated && this.data.playbackState)
            this.savePlaybackState(this.data.playbackState);
        if (migrated || (!this.sealedAccounts && Object.keys(this.data.accounts).length))
            this.save();
    }
    load() {
        const def = createDefaultData();
        if (!node_fs_1.default.existsSync(this.filePath))
            return def;
        let parsed;
        try {
            parsed = JSON.parse(node_fs_1.default.readFileSync(this.filePath, 'utf8'));
        }
        catch {
            // Keep the damaged file for manual recovery. Do not silently overwrite it.
            const backup = this.filePath + '.bak';
            if (!node_fs_1.default.existsSync(backup))
                throw new Error('曲库文件无法读取，已保留原文件。请检查 ' + this.filePath);
            parsed = JSON.parse(node_fs_1.default.readFileSync(backup, 'utf8'));
            node_fs_1.default.copyFileSync(this.filePath, this.filePath + '.damaged-' + Date.now());
            atomicWrite(this.filePath, JSON.stringify(parsed));
        }
        const { sealedAccounts, sealedGithubToken, accounts: legacy, ...rest } = parsed;
        let accounts = legacy || {};
        if (sealedAccounts) {
            if (!this.protector?.isEncryptionAvailable())
                throw new Error('当前 Windows 账户无法读取受保护的登录信息，原数据已保留。');
            accounts = JSON.parse(this.protector.decryptString(Buffer.from(sealedAccounts, 'base64')));
            this.sealedAccounts = sealedAccounts;
            this.lastAccounts = accounts;
        }
        else if (Object.keys(accounts).length && !this.protector?.isEncryptionAvailable()) {
            throw new Error('Windows 安全存储不可用，未改写旧版账号文件。');
        }
        if (typeof sealedGithubToken === 'string' && sealedGithubToken) {
            if (this.protector?.isEncryptionAvailable()) {
                try {
                    this.githubToken = this.protector.decryptString(Buffer.from(sealedGithubToken, 'base64'));
                    this.sealedGithubToken = sealedGithubToken;
                }
                catch {
                    this.githubToken = '';
                }
            }
        }
        return {
            ...def,
            ...rest,
            accounts,
            importedPlayHistory: rest.importedPlayHistory && typeof rest.importedPlayHistory === 'object' ? rest.importedPlayHistory : {},
            subscribedAlbums: rest.subscribedAlbums && typeof rest.subscribedAlbums === 'object' ? rest.subscribedAlbums : {},
            subscribedPlaylists: rest.subscribedPlaylists && typeof rest.subscribedPlaylists === 'object' ? rest.subscribedPlaylists : {},
            playlistPrefs: {
                order: rest.playlistPrefs?.order || {},
                hidden: rest.playlistPrefs?.hidden || {},
            },
            unmatchedTransferTracks: Array.isArray(rest.unmatchedTransferTracks) ? rest.unmatchedTransferTracks : [],
            tombstones: {
                liked: rest.tombstones?.liked || {},
                playlistTracks: rest.tombstones?.playlistTracks || {},
            },
            settings: {
                ...def.settings,
                ...rest.settings,
                youtube: (0, youtube_1.youtubeSettings)(rest.settings?.youtube),
                motionCover: (0, motionCover_1.motionCoverSettings)(rest.settings?.motionCover),
                watchedFolders: Array.isArray(rest.settings?.watchedFolders) ? rest.settings.watchedFolders : [],
                playerActionBarItems: Array.isArray(rest.settings?.playerActionBarItems) && rest.settings.playerActionBarItems.length > 0
                    ? rest.settings.playerActionBarItems
                    : def.settings.playerActionBarItems,
                roamingConfig: rest.settings?.roamingConfig?.channels
                    ? rest.settings.roamingConfig
                    : def.settings.roamingConfig,
            },
            pluginRepos: Array.isArray(rest.pluginRepos) ? rest.pluginRepos : def.pluginRepos,
        };
    }
    migrateLocalIds() {
        const d = this.data;
        const migrated = new Map();
        const update = (t) => {
            if (!t?.localPath || t.source !== 'local')
                return;
            const next = localId(t.localPath);
            if (t.id === next)
                return;
            const oldKey = 'local:' + t.id;
            if (!migrated.has(oldKey))
                migrated.set(oldKey, new Set());
            migrated.get(oldKey).add('local:' + next);
            t.id = next;
        };
        for (const tracks of [d.localTracks, d.downloadedTracks, d.likedTracks, d.playbackState?.queue])
            tracks?.forEach(update);
        d.localPlaylists.forEach(pl => pl.tracks?.forEach(update));
        d.playHistory.forEach(h => update(h.track));
        update(d.playbackState?.currentTrack);
        for (const [old, keys] of migrated) {
            if (keys.size !== 1)
                continue; // Ambiguous legacy settings cannot be assigned safely.
            const [next] = keys;
            for (const map of [d.perTrackTuning, d.perTrackSource]) {
                if (Object.hasOwn(map, old)) {
                    map[next] ??= map[old];
                    delete map[old];
                }
            }
        }
        return migrated.size > 0;
    }
    loadPlayback() {
        try {
            const q = JSON.parse(node_fs_1.default.readFileSync(this.queuePath, 'utf8'));
            if (!q.version || !Array.isArray(q.queue))
                return;
            this.queueVersion = q.version;
            this.data.playbackState = q;
            const pos = JSON.parse(node_fs_1.default.readFileSync(this.cursorPath, 'utf8'));
            if (pos.version === q.version)
                Object.assign(q, pos);
        }
        catch { /* First run or interrupted position update. Keep the last complete snapshot. */ }
    }
    save() {
        const { accounts, playbackState, ...library } = this.data;
        const changed = accounts !== this.lastAccounts;
        let encrypted = this.sealedAccounts;
        if (changed) {
            encrypted = undefined;
            if (Object.keys(accounts).length && this.protector?.isEncryptionAvailable()) {
                const json = JSON.stringify(accounts);
                const cipher = this.protector.encryptString(json);
                if (this.protector.decryptString(cipher) !== json)
                    throw new Error('登录数据加密校验失败');
                encrypted = cipher.toString('base64');
            }
        }
        const disk = JSON.stringify({
            ...library,
            sealedAccounts: encrypted,
            sealedGithubToken: this.sealedGithubToken,
            playbackState: this.queueVersion ? undefined : playbackState,
        });
        if (!changed && node_fs_1.default.existsSync(this.filePath)) {
            node_fs_1.default.copyFileSync(this.filePath, this.filePath + '.bak');
        }
        atomicWrite(this.filePath, disk);
        // Never preserve a plaintext legacy copy or a logged-out account in the backup.
        if (changed)
            atomicWrite(this.filePath + '.bak', disk);
        this.lastAccounts = accounts;
        this.sealedAccounts = encrypted;
    }
    publicAccounts() {
        return Object.fromEntries(Object.entries(this.data.accounts).map(([id, a]) => [id, {
                sourceId: id, nickname: a.nickname, avatarUrl: a.avatarUrl, userId: a.userId,
                vipName: a.vipName, isMember: a.isMember, savedAt: a.savedAt,
            }]));
    }
    getAll() {
        return this.data;
    }
    getGithubToken() {
        return this.githubToken;
    }
    getGithubTokenStatus() {
        const t = this.githubToken;
        if (!t)
            return { hasToken: false, masked: '' };
        const head = t.slice(0, 4);
        const tail = t.length > 8 ? t.slice(-4) : '';
        return { hasToken: true, masked: `${head}••••${tail}` };
    }
    setGithubToken(raw) {
        const clean = String(raw || '').trim();
        if (!clean) {
            this.githubToken = '';
            this.sealedGithubToken = undefined;
            this.save();
            return { hasToken: false, masked: '' };
        }
        if (!this.protector?.isEncryptionAvailable()) {
            throw new Error('Windows 安全存储不可用，已拒绝明文保存 GitHub Token');
        }
        const cipher = this.protector.encryptString(clean);
        if (this.protector.decryptString(cipher) !== clean) {
            throw new Error('GitHub Token 加密校验失败');
        }
        this.githubToken = clean;
        this.sealedGithubToken = cipher.toString('base64');
        this.save();
        return this.getGithubTokenStatus();
    }
    patch(partial) {
        if (partial.settings) {
            this.data.settings = { ...this.data.settings, ...partial.settings };
        }
        const keys = [
            'likedTracks',
            'localPlaylists',
            'localTracks',
            'downloadedTracks',
            'playHistory',
            'importedPlayHistory',
            'subscribedAlbums',
            'subscribedPlaylists',
            'accounts',
            'pluginRepos',
            'playlistPrefs',
            'unmatchedTransferTracks',
            'tombstones',
            'studioState',
            'perTrackTuning',
            'perTrackSource',
            'customEqPresets',
            'customTuningPresets',
            'recognitionHistory',
            'playbackState',
        ];
        for (const k of keys) {
            if (partial[k] !== undefined) {
                this.data[k] = partial[k];
            }
        }
        this.save();
        return this.data;
    }
    savePlaybackState(state) {
        const prev = this.data.playbackState;
        if (!Array.isArray(state.queue) && prev && this.queueVersion) {
            prev.duration = Number.isFinite(state.duration) ? Math.max(0, state.duration) : prev.duration;
            prev.currentTime = Math.min(prev.duration || Infinity, Math.max(0, Number(state.currentTime) || 0));
            prev.savedAt = Date.now();
            this.writeCursor(prev);
            return;
        }
        const rawQueue = Array.isArray(state?.queue) ? state.queue : [];
        const maxQueue = 500;
        let queue = rawQueue;
        let queueIndex = typeof state?.queueIndex === 'number' ? state.queueIndex : -1;
        if (rawQueue.length > maxQueue) {
            const start = Math.max(0, Math.min(rawQueue.length - maxQueue, Math.max(0, queueIndex) - Math.floor(maxQueue / 2)));
            queue = rawQueue.slice(start, start + maxQueue);
            if (queueIndex >= 0) {
                queueIndex = Math.max(0, Math.min(queue.length - 1, queueIndex - start));
            }
        }
        const duration = Number.isFinite(state?.duration) && state.duration > 0 ? state.duration : 0;
        const rawTime = Number.isFinite(state?.currentTime) && state.currentTime >= 0 ? state.currentTime : 0;
        const currentTime = duration > 0 ? Math.min(rawTime, duration) : rawTime;
        this.data.playbackState = {
            currentTrack: state?.currentTrack || null,
            queue,
            queueIndex,
            currentTime,
            duration,
            savedAt: typeof state?.savedAt === 'number' ? state.savedAt : Date.now(),
        };
        if (!this.queueVersion || this.lastRawQueue !== rawQueue || prev?.queueIndex !== queueIndex ||
            prev?.currentTrack?.id !== state.currentTrack?.id || prev?.currentTrack?.source !== state.currentTrack?.source) {
            const version = (0, node_crypto_1.randomUUID)();
            atomicWrite(this.queuePath, JSON.stringify({ ...this.data.playbackState, version }));
            this.queueVersion = version;
            this.lastRawQueue = rawQueue;
        }
        this.writeCursor(this.data.playbackState);
    }
    writeCursor(state) {
        const { currentTime, duration, savedAt } = state;
        atomicWrite(this.cursorPath, JSON.stringify({ version: this.queueVersion, currentTime, duration, savedAt }));
    }
    scanLocalFolder(folderPath) {
        const found = [];
        const walk = (dir, depth = 0) => {
            if (depth > 5)
                return;
            let entries;
            try {
                entries = node_fs_1.default.readdirSync(dir, { withFileTypes: true });
            }
            catch {
                return;
            }
            for (const e of entries) {
                const full = node_path_1.default.join(dir, e.name);
                if (e.isDirectory()) {
                    walk(full, depth + 1);
                }
                else {
                    const ext = node_path_1.default.extname(e.name).toLowerCase();
                    if (!AUDIO_EXTS.has(ext))
                        continue;
                    const base = node_path_1.default.basename(e.name, ext);
                    let title = base;
                    let artists = '本地音乐';
                    if (base.includes(' - ')) {
                        const parts = base.split(' - ');
                        artists = parts[0].trim();
                        title = parts.slice(1).join(' - ').trim();
                    }
                    found.push({
                        id: localId(full),
                        source: 'local',
                        title,
                        artists,
                        album: node_path_1.default.basename(dir),
                        localPath: full,
                    });
                }
            }
        };
        walk(folderPath);
        const map = new Map();
        for (const t of this.data.localTracks) {
            if (t.localPath)
                map.set(t.localPath, t);
        }
        for (const t of found) {
            if (t.localPath)
                map.set(t.localPath, t);
        }
        this.data.localTracks = Array.from(map.values());
        this.save();
        return this.data.localTracks;
    }
    getResolvedCacheDir() {
        const custom = String(this.data.settings?.customCacheDir || '').trim();
        if (custom && node_path_1.default.isAbsolute(custom)) {
            return custom;
        }
        return node_path_1.default.dirname(this.filePath);
    }
    getResolvedDownloadsDir() {
        const custom = String(this.data.settings?.customDownloadDir || '').trim();
        if (custom && node_path_1.default.isAbsolute(custom)) {
            return custom;
        }
        return node_path_1.default.join(node_path_1.default.dirname(this.filePath), 'downloads');
    }
    relinkMissingFiles(extraDirs = []) {
        const d = this.data;
        const dirs = new Set([
            this.getResolvedDownloadsDir(),
            node_path_1.default.join(node_path_1.default.dirname(this.filePath), 'downloads'),
            ...(d.settings.watchedFolders || []),
            ...extraDirs,
        ]);
        for (const t of [...d.localTracks, ...d.downloadedTracks]) {
            const fp = t.downloadedPath || t.localPath;
            if (fp)
                dirs.add(node_path_1.default.dirname(fp));
        }
        const candidatesByHash = new Map();
        const candidatesByNameSize = new Map();
        const missingList = [];
        for (const t of d.downloadedTracks) {
            if (t.downloadedPath && !node_fs_1.default.existsSync(t.downloadedPath))
                missingList.push({ track: t, field: 'downloadedPath' });
        }
        for (const t of d.localTracks) {
            if (t.localPath && !node_fs_1.default.existsSync(t.localPath))
                missingList.push({ track: t, field: 'localPath' });
        }
        if (missingList.length === 0) {
            return { relinked: 0, ambiguous: [], missingCount: 0, downloadedTracks: d.downloadedTracks, localTracks: d.localTracks };
        }
        const wantedSizes = new Set(missingList.map((m) => m.track.fileMeta?.size || 0).filter((s) => s > 0));
        const walkIndex = (dir, depth = 0) => {
            if (depth > 4 || !dir || !node_fs_1.default.existsSync(dir))
                return;
            let entries;
            try {
                entries = node_fs_1.default.readdirSync(dir, { withFileTypes: true });
            }
            catch {
                return;
            }
            for (const e of entries) {
                const full = node_path_1.default.join(dir, e.name);
                if (e.isDirectory()) {
                    walkIndex(full, depth + 1);
                }
                else if (e.isFile() && AUDIO_EXTS.has(node_path_1.default.extname(e.name).toLowerCase())) {
                    try {
                        const st = node_fs_1.default.statSync(full);
                        if (wantedSizes.size > 0 && !wantedSizes.has(st.size))
                            continue;
                        const meta = (0, audioMeta_1.computePartialFileHash)(full);
                        if (!meta)
                            continue;
                        const hk = `${meta.size}:${meta.partialHash}`;
                        const arr = candidatesByHash.get(hk) || [];
                        if (!arr.includes(full))
                            arr.push(full);
                        candidatesByHash.set(hk, arr);
                        const nk = `${e.name.toLowerCase()}:${meta.size}`;
                        const narr = candidatesByNameSize.get(nk) || [];
                        if (!narr.includes(full))
                            narr.push(full);
                        candidatesByNameSize.set(nk, narr);
                    }
                    catch { /* ignore */ }
                }
            }
        };
        for (const dir of dirs)
            walkIndex(dir, 0);
        let relinked = 0;
        const ambiguous = [];
        for (const item of missingList) {
            const fm = item.track.fileMeta;
            let matches = [];
            if (fm?.partialHash && fm.size > 0) {
                matches = candidatesByHash.get(`${fm.size}:${fm.partialHash}`) || [];
            }
            if (matches.length === 0 && fm?.size) {
                const oldPath = item.track[item.field] || '';
                matches = candidatesByNameSize.get(`${node_path_1.default.basename(oldPath).toLowerCase()}:${fm.size}`) || [];
            }
            if (matches.length === 1) {
                item.track[item.field] = matches[0];
                const fresh = (0, audioMeta_1.computePartialFileHash)(matches[0]);
                if (fresh)
                    item.track.fileMeta = fresh;
                relinked++;
            }
            else if (matches.length > 1) {
                ambiguous.push({ track: item.track, candidates: matches });
            }
        }
        if (relinked > 0)
            this.save();
        const stillMissing = d.downloadedTracks.filter((t) => !t.downloadedPath || !node_fs_1.default.existsSync(t.downloadedPath)).length +
            d.localTracks.filter((t) => !t.localPath || !node_fs_1.default.existsSync(t.localPath)).length;
        return { relinked, ambiguous, missingCount: stillMissing, downloadedTracks: d.downloadedTracks, localTracks: d.localTracks };
    }
    relinkTrackToPath(trackId, source, newPath, isDownload) {
        if (!newPath || !node_fs_1.default.existsSync(newPath))
            throw new Error('所选文件不存在');
        const meta = (0, audioMeta_1.computePartialFileHash)(newPath);
        const info = (0, audioMeta_1.readAudioMetadata)(newPath);
        const list = isDownload ? this.data.downloadedTracks : this.data.localTracks;
        for (const t of list) {
            if (t.id === trackId && t.source === source) {
                if (isDownload)
                    t.downloadedPath = newPath;
                else
                    t.localPath = newPath;
                if (meta)
                    t.fileMeta = meta;
                if (info.quality)
                    t.quality = info.quality;
                if (info.qualityDisplay)
                    t.qualityDisplay = info.qualityDisplay;
                break;
            }
        }
        this.save();
        return list;
    }
    pruneMissingFiles(remove = false) {
        const missing = (file) => !file || !node_fs_1.default.existsSync(file);
        const d = this.data;
        const offline = new Set([...d.downloadedTracks.filter(t => missing(t.downloadedPath)),
            ...d.localTracks.filter(t => missing(t.localPath))]);
        if (remove && offline.size) {
            d.downloadedTracks = d.downloadedTracks.filter(t => !offline.has(t));
            d.localTracks = d.localTracks.filter(t => !offline.has(t));
            this.save();
        }
        return { downloadedTracks: d.downloadedTracks, localTracks: d.localTracks,
            missingCount: offline.size, removedCount: remove ? offline.size : 0 };
    }
    deleteDownloadedTrack(trackId, source, deleteFile = true, trashHandler) {
        const target = this.data.downloadedTracks.find((t) => t.id === trackId && t.source === source);
        if (deleteFile && target?.downloadedPath && node_fs_1.default.existsSync(target.downloadedPath)) {
            const file = node_path_1.default.resolve(target.downloadedPath);
            const defaultDir = node_path_1.default.resolve(node_path_1.default.join(node_path_1.default.dirname(this.filePath), 'downloads'));
            const activeDir = node_path_1.default.resolve(this.getResolvedDownloadsDir());
            const dir = node_path_1.default.dirname(file) === activeDir ? activeDir : defaultDir;
            const shared = this.data.downloadedTracks.some((t) => t !== target && t.downloadedPath && node_path_1.default.resolve(t.downloadedPath).toLowerCase() === file.toLowerCase());
            if (shared)
                throw new Error('该文件由多条记录共用，请只从列表移除。');
            if (target.fileOrigin && target.fileOrigin !== 'download') {
                throw new Error('该文件为用户导入文件，已保护原文件，请仅移除记录。');
            }
            if (node_path_1.default.dirname(file) !== dir ||
                node_fs_1.default.lstatSync(dir).isSymbolicLink() ||
                !node_fs_1.default.lstatSync(file).isFile() ||
                !AUDIO_EXTS.has(node_path_1.default.extname(file).toLowerCase())) {
                throw new Error('仅允许删除下载目录中的音频文件');
            }
            // A11: Protect externally modified or replaced files from deletion!
            if (target.fileMeta?.partialHash) {
                const current = (0, audioMeta_1.computePartialFileHash)(file);
                if (!current || current.size !== target.fileMeta.size || current.partialHash !== target.fileMeta.partialHash) {
                    throw new Error('检测到该文件已被外部修改或替换，为保护你的文件已取消删除，可选择“仅从列表移除”。');
                }
            }
            if (trashHandler) {
                void trashHandler(file);
            }
            else {
                node_fs_1.default.unlinkSync(file);
            }
        }
        this.data.downloadedTracks = this.data.downloadedTracks.filter((t) => !(t.id === trackId && t.source === source));
        this.save();
        return this.data.downloadedTracks;
    }
    recordLikedTombstone(source, id, deleted) {
        const k = `${source}:${id}`;
        if (deleted)
            this.data.tombstones.liked[k] = Date.now();
        else
            delete this.data.tombstones.liked[k];
    }
    recordPlaylistTrackTombstone(playlistId, source, id, deleted) {
        const k = `${playlistId}::${source}:${id}`;
        if (deleted)
            this.data.tombstones.playlistTracks[k] = Date.now();
        else
            delete this.data.tombstones.playlistTracks[k];
    }
    exportSyncPayload() {
        return {
            ...portableLibrary(this.data),
            tombstones: this.data.tombstones,
            exportedAt: Date.now(),
            customEqPresets: this.data.customEqPresets,
            customTuningPresets: this.data.customTuningPresets,
        };
    }
    mergeSyncPayload(incoming) {
        let accountsMerged = 0;
        let likedMerged = 0;
        let playlistsMerged = 0;
        let presetsMerged = 0;
        const incomingExportedAt = Number(incoming.exportedAt) || 0;
        const incomingTombstones = {
            liked: incoming.tombstones?.liked && typeof incoming.tombstones.liked === 'object' ? incoming.tombstones.liked : {},
            playlistTracks: incoming.tombstones?.playlistTracks && typeof incoming.tombstones.playlistTracks === 'object'
                ? incoming.tombstones.playlistTracks
                : {},
        };
        // Merge remote tombstones
        for (const [k, ts] of Object.entries(incomingTombstones.liked)) {
            if (Number.isFinite(ts) && ts > (this.data.tombstones.liked[k] || 0)) {
                this.data.tombstones.liked[k] = ts;
            }
        }
        for (const [k, ts] of Object.entries(incomingTombstones.playlistTracks)) {
            if (Number.isFinite(ts) && ts > (this.data.tombstones.playlistTracks[k] || 0)) {
                this.data.tombstones.playlistTracks[k] = ts;
            }
        }
        const sanitized = {
            ...portableLibrary(incoming),
            customEqPresets: incoming.customEqPresets,
            customTuningPresets: incoming.customTuningPresets,
        };
        if (Array.isArray(sanitized.likedTracks)) {
            const map = new Map();
            for (const t of this.data.likedTracks)
                map.set(`${t.source}:${t.id}`, t);
            for (const t of sanitized.likedTracks) {
                const k = `${t.source}:${t.id}`;
                const deletedAt = this.data.tombstones.liked[k] || 0;
                // A15: Do not resurrect locally deleted tracks from an older peer snapshot!
                if (deletedAt > 0 && (!incomingExportedAt || incomingExportedAt <= deletedAt))
                    continue;
                if (!map.has(k)) {
                    map.set(k, t);
                    likedMerged++;
                }
            }
            this.data.likedTracks = Array.from(map.values());
        }
        if (Array.isArray(sanitized.localPlaylists)) {
            const map = new Map();
            for (const pl of this.data.localPlaylists)
                map.set(pl.id, pl);
            for (const pl of sanitized.localPlaylists) {
                if (!pl?.id)
                    continue;
                const ex = map.get(pl.id);
                if (!ex) {
                    map.set(pl.id, pl);
                    playlistsMerged++;
                }
                else {
                    const trackMap = new Map();
                    for (const t of ex.tracks || [])
                        trackMap.set(`${t.source}:${t.id}`, t);
                    for (const t of pl.tracks || []) {
                        const key = t.source + ':' + t.id;
                        const deletedAt = this.data.tombstones.playlistTracks[`${pl.id}::${key}`] || 0;
                        if (deletedAt > 0 && (!incomingExportedAt || incomingExportedAt <= deletedAt))
                            continue;
                        if (!trackMap.has(key))
                            trackMap.set(key, t);
                    }
                    ex.tracks = Array.from(trackMap.values());
                    playlistsMerged++;
                }
            }
            this.data.localPlaylists = Array.from(map.values());
        }
        if (Array.isArray(sanitized.playHistory)) {
            const seen = new Set(this.data.playHistory.map((h) => `${h.track?.source}:${h.track?.id}:${h.playedAt}`));
            const extra = sanitized.playHistory.filter((h) => h?.track && !seen.has(`${h.track.source}:${h.track.id}:${h.playedAt}`));
            this.data.playHistory = [...extra, ...this.data.playHistory]
                .sort((a, b) => (b.playedAt || 0) - (a.playedAt || 0))
                .slice(0, 300);
        }
        if (Array.isArray(sanitized.customEqPresets)) {
            const map = new Map();
            for (const p of this.data.customEqPresets)
                map.set(p.id, p);
            for (const p of sanitized.customEqPresets) {
                if (p?.id && !map.has(p.id)) {
                    map.set(p.id, p);
                    presetsMerged++;
                }
            }
            this.data.customEqPresets = Array.from(map.values());
        }
        if (Array.isArray(sanitized.customTuningPresets)) {
            const map = new Map();
            for (const p of this.data.customTuningPresets)
                map.set(p.id, p);
            for (const p of sanitized.customTuningPresets) {
                if (p?.id && !map.has(p.id)) {
                    map.set(p.id, p);
                    presetsMerged++;
                }
            }
            this.data.customTuningPresets = Array.from(map.values());
        }
        this.save();
        return { accountsMerged, likedMerged, playlistsMerged, presetsMerged };
    }
}
exports.AppStorage = AppStorage;
