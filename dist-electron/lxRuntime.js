"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LXRuntimeManager = void 0;
exports.qualityTierRank = qualityTierRank;
// SPDX-License-Identifier: AGPL-3.0-or-later
// LX Music 2.0 Custom Source Runtime (`globalThis.lx`) & Smart Multi-Source Audio Resolver.
const node_crypto_1 = __importDefault(require("node:crypto"));
const lxRepository_1 = require("./lxRepository");
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const node_vm_1 = __importDefault(require("node:vm"));
const CODA_TO_LX_PLATFORM = {
    netease: 'wy',
    qq: 'tx',
    kugou: 'kg',
    bodian: 'kw',
    kuwo: 'kw',
    qishui: 'qs',
    migu: 'mg',
};
const CODA_QUALITY_TO_LX = {
    jymaster: ['master', 'atmos_plus', 'atmos', 'hires', 'flac24bit', 'flac', '320k', '128k'],
    sky: ['atmos_plus', 'atmos', 'master', 'hires', 'flac24bit', 'flac', '320k', '128k'],
    jyeffect: ['atmos', 'hires', 'flac24bit', 'flac', '320k', '128k'],
    hires: ['hires', 'flac24bit', 'flac', '320k', '128k'],
    lossless: ['flac', 'flac24bit', '320k', '128k'],
    exhigh: ['320k', '128k'],
    higher: ['320k', '128k'],
    standard: ['128k', '320k'],
};
function qualityTierRank(q) {
    const k = String(q || '').toLowerCase();
    if (k === 'jymaster' || k === 'master')
        return 8;
    if (k === 'sky' || k === 'atmos_plus')
        return 7;
    if (k === 'jyeffect' || k === 'atmos')
        return 6;
    if (k === 'hires' || k === 'flac24bit' || k === 'hr')
        return 5;
    if (k === 'lossless' || k === 'flac' || k === 'sq')
        return 4;
    if (k === 'exhigh' || k === '320k' || k === 'hq')
        return 3;
    if (k === 'higher' || k === '192k')
        return 2;
    if (k === 'standard' || k === '128k')
        return 1;
    return 0;
}
function parseLXHeader(code, fallbackName) {
    const head = code.slice(0, 4096);
    const grab = (tag) => {
        const m = new RegExp(`@${tag}\\s+([^\\r\\n*]+)`, 'i').exec(head);
        return m ? m[1].trim() : '';
    };
    return {
        name: grab('name') || fallbackName,
        description: grab('description') || '',
        version: grab('version') || '1.0.0',
        author: grab('author') || '',
        homepage: grab('homepage') || '',
    };
}
function toBuf(input) {
    if (Buffer.isBuffer(input))
        return input;
    if (typeof input === 'string')
        return Buffer.from(input, 'utf8');
    if (input instanceof Uint8Array)
        return Buffer.from(input.buffer, input.byteOffset, input.byteLength);
    if (input instanceof ArrayBuffer)
        return Buffer.from(input);
    if (Array.isArray(input))
        return Buffer.from(input);
    return Buffer.alloc(0);
}
class LXRuntimeManager {
    scriptsDir;
    statePath;
    scripts = new Map();
    persistedState = {};
    constructor(userDataDir) {
        this.scriptsDir = node_path_1.default.join(userDataDir, 'lx-sources');
        this.statePath = node_path_1.default.join(userDataDir, 'lx-sources-state.json');
        node_fs_1.default.mkdirSync(this.scriptsDir, { recursive: true });
        this.loadState();
    }
    loadState() {
        try {
            if (node_fs_1.default.existsSync(this.statePath)) {
                this.persistedState = JSON.parse(node_fs_1.default.readFileSync(this.statePath, 'utf8'));
            }
        }
        catch {
            this.persistedState = {};
        }
    }
    saveState() {
        try {
            node_fs_1.default.writeFileSync(this.statePath, JSON.stringify(this.persistedState, null, 2), 'utf8');
        }
        catch { /* ignore */ }
    }
    async loadAllInstalled() {
        const files = node_fs_1.default.readdirSync(this.scriptsDir).filter((f) => f.endsWith('.js'));
        for (const file of files) {
            try {
                await this.loadScriptFile(node_path_1.default.join(this.scriptsDir, file));
            }
            catch {
                console.warn('[LX] 已跳过无法读取的脚本', file);
            }
        }
        return this.listSources();
    }
    async importScriptFile(sourcePath) {
        const code = node_fs_1.default.readFileSync(sourcePath, 'utf8');
        if (code.length > 5 * 1024 * 1024)
            throw new Error('脚本超过 5 MB 限制');
        const fileName = node_path_1.default.basename(sourcePath);
        const dest = node_path_1.default.join(this.scriptsDir, fileName);
        node_fs_1.default.writeFileSync(dest, code, 'utf8');
        return await this.loadScriptFile(dest);
    }
    async importScriptFromUrl(url, githubToken) {
        const { text: code } = await (0, lxRepository_1.downloadLX)(url, githubToken);
        if (!(0, lxRepository_1.isScript)(code))
            throw Error('链接返回的不是 LX 音源脚本，请先解析仓库或检查链接');
        return this.installLinkedScript(url, code);
    }
    // Repositories often call every script latest.js. Use the full original URL
    // for identity, preserve existing settings on updates and roll back bad scripts.
    async installLinkedScript(url, code) {
        new node_vm_1.default.Script(code);
        const id = 'lx-' + node_crypto_1.default.createHash('sha256').update((0, lxRepository_1.canonicalLX)(url)).digest('hex').slice(0, 20);
        const dest = node_path_1.default.join(this.scriptsDir, id + '.js');
        const old = node_fs_1.default.existsSync(dest) ? node_fs_1.default.readFileSync(dest, 'utf8') : null;
        const existing = this.scripts.get(id);
        if (existing && code === old && !existing.meta.error)
            return { ...existing.meta, unchanged: true };
        if (old === null) {
            for (const item of this.scripts.values()) {
                const other = node_path_1.default.join(this.scriptsDir, item.meta.fileName);
                if (!item.meta.error && node_fs_1.default.existsSync(other) && node_fs_1.default.statSync(other).size === Buffer.byteLength(code) && node_fs_1.default.readFileSync(other, 'utf8') === code)
                    return { ...item.meta, unchanged: true };
            }
        }
        const saved = this.persistedState[id];
        const tmp = dest + '.tmp';
        node_fs_1.default.writeFileSync(tmp, code, 'utf8');
        node_fs_1.default.renameSync(tmp, dest);
        try {
            const meta = await this.loadScriptFile(dest);
            if (meta.error)
                throw Error(meta.error);
            return meta;
        }
        catch (err) {
            await this.removeSource(id);
            if (old !== null) {
                if (saved)
                    this.persistedState[id] = saved;
                node_fs_1.default.writeFileSync(dest, old, 'utf8');
                await this.loadScriptFile(dest);
            }
            else if (node_fs_1.default.existsSync(dest))
                node_fs_1.default.unlinkSync(dest);
            throw err;
        }
    }
    async setEnabled(id, enabled) {
        const s = this.scripts.get(id);
        if (!s)
            return null;
        if (enabled === s.meta.enabled)
            return s.meta;
        s.meta.enabled = enabled;
        this.persistedState[id] = {
            enabled,
            priority: s.meta.priority,
            stats: s.meta.stats,
        };
        this.saveState();
        return this.loadScriptFile(node_path_1.default.join(this.scriptsDir, s.meta.fileName));
    }
    async removeSource(id) {
        const s = this.scripts.get(id);
        if (!s)
            return;
        s.dispose?.();
        this.scripts.delete(id);
        delete this.persistedState[id];
        this.saveState();
        const fp = node_path_1.default.join(this.scriptsDir, s.meta.fileName);
        try {
            node_fs_1.default.unlinkSync(fp);
        }
        catch { /* ignore */ }
    }
    smartSortByPerformance() {
        const all = Array.from(this.scripts.values());
        all.sort((a, b) => {
            const score = (m) => {
                const total = m.stats.successCount + m.stats.failCount;
                const rate = total > 0 ? (m.stats.successCount + 1) / (total + 2) : 0.5;
                const latencyPenalty = m.stats.avgLatencyMs > 0 ? Math.min(0.45, m.stats.avgLatencyMs / 8000) : 0.12;
                return rate - latencyPenalty;
            };
            return score(b.meta) - score(a.meta);
        });
        all.forEach((s, idx) => {
            s.meta.priority = idx;
            this.persistedState[s.meta.id] = {
                enabled: s.meta.enabled,
                priority: idx,
                stats: s.meta.stats,
            };
        });
        this.saveState();
        return this.listSources();
    }
    clearStats() {
        for (const s of this.scripts.values()) {
            s.meta.stats = { successCount: 0, failCount: 0, avgLatencyMs: 0 };
            this.persistedState[s.meta.id] = {
                enabled: s.meta.enabled,
                priority: s.meta.priority,
                stats: s.meta.stats,
            };
        }
        this.saveState();
        return this.listSources();
    }
    exportBundleJson() {
        const items = [];
        for (const s of this.scripts.values()) {
            const fp = node_path_1.default.join(this.scriptsDir, s.meta.fileName);
            if (node_fs_1.default.existsSync(fp)) {
                items.push({ fileName: s.meta.fileName, code: node_fs_1.default.readFileSync(fp, 'utf8') });
            }
        }
        return JSON.stringify({ codaLxBundle: 1, exportedAt: Date.now(), scripts: items });
    }
    async importFromClipboardText(rawText) {
        const text = rawText.trim();
        if (!text)
            throw new Error('剪贴板内容为空');
        // 1. JSON bundle exported by Coda
        if (text.startsWith('{')) {
            try {
                const parsed = JSON.parse(text);
                if (Array.isArray(parsed?.scripts)) {
                    const out = [];
                    for (const item of parsed.scripts) {
                        if (typeof item?.code === 'string' && item.code.length > 20) {
                            const name = (typeof item.fileName === 'string' && item.fileName.endsWith('.js'))
                                ? node_path_1.default.basename(item.fileName)
                                : `clipboard_${Date.now()}_${out.length}.js`;
                            const dest = node_path_1.default.join(this.scriptsDir, name);
                            node_fs_1.default.writeFileSync(dest, item.code, 'utf8');
                            out.push(await this.loadScriptFile(dest));
                        }
                    }
                    if (out.length > 0)
                        return out;
                }
            }
            catch { /* fall through */ }
        }
        // 2. URL(s) separated by newlines
        const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        if (lines.every((l) => /^https?:\/\//i.test(l))) {
            const out = [];
            for (const u of lines)
                out.push(await this.importScriptFromUrl(u));
            return out;
        }
        // 3. Raw JS script pasted directly
        if (text.includes('lx') || text.includes('EVENT_NAMES') || text.includes('musicUrl')) {
            const hdr = parseLXHeader(text, `clipboard_${Date.now()}`);
            const safeName = `${hdr.name.replace(/[<>:"/\\|?*\s]+/g, '_').slice(0, 48)}.js`;
            const dest = node_path_1.default.join(this.scriptsDir, safeName);
            node_fs_1.default.writeFileSync(dest, text, 'utf8');
            return [await this.loadScriptFile(dest)];
        }
        throw new Error('剪贴板内容不是有效的音源脚本、链接或 Coda 音源包');
    }
    async benchmarkLatency(probeFn) {
        // Standard known public track (NetEase 2668397359 / QQ 0039MnYb0qxYhV) for realistic ping
        const testSong = {
            id: '186016',
            title: '晴天',
            artists: '周杰伦',
            album: '叶惠美',
            durationMs: 269000,
            data: { songmid: '0039MnYb0qxYhV', strMediaMid: '0039MnYb0qxYhV' },
        };
        const enabled = Array.from(this.scripts.values()).filter((s) => s.meta.enabled && s.meta.loaded && s.requestHandler);
        await Promise.all(enabled.map(async (s) => {
            const plat = s.meta.platforms.wy
                ? 'wy'
                : s.meta.platforms.tx
                    ? 'tx'
                    : Object.keys(s.meta.platforms)[0];
            if (!plat)
                return;
            const started = Date.now();
            try {
                const hit = await this.resolveSingleScript(s, plat, testSong, 'exhigh');
                if (hit && (await probeFn(hit.url, hit.encryption))) {
                    const elapsed = Date.now() - started;
                    s.meta.stats.successCount += 1;
                    s.meta.stats.avgLatencyMs = elapsed;
                    s.meta.stats.lastFailureReason = undefined;
                }
                else {
                    s.meta.stats.failCount += 1;
                    s.meta.stats.lastFailureReason = '测速链接不可播放';
                }
            }
            catch (err) {
                s.meta.stats.failCount += 1;
                s.meta.stats.lastFailureReason = err?.message || '测速超时';
            }
            this.persistedState[s.meta.id] = {
                enabled: s.meta.enabled,
                priority: s.meta.priority,
                stats: s.meta.stats,
            };
        }));
        this.saveState();
        return this.listSources();
    }
    async resolveSingleScript(script, lxPlatform, song, desiredQuality, timeoutMs = 4500) {
        if (!script.requestHandler)
            return null;
        const extra = song.data || {};
        const qHashes = extra.kugouQualityHashes || {};
        let qualityChain = [...(CODA_QUALITY_TO_LX[desiredQuality] || ['flac', '320k', '128k'])];
        // For KuGou tracks with explicit quality hashes, skip non-existent lossless/hires hashes so we don't waste timeouts
        if (lxPlatform === 'kg' && Object.keys(qHashes).length > 0) {
            const availLx = new Set();
            if (qHashes.hires)
                availLx.add('flac24bit');
            if (qHashes.lossless)
                availLx.add('flac');
            if (qHashes.exhigh || qHashes.higher)
                availLx.add('320k');
            if (qHashes.standard)
                availLx.add('128k');
            const filtered = qualityChain.filter((q) => availLx.has(q));
            if (filtered.length > 0)
                qualityChain = filtered;
        }
        const supported = script.meta.platforms[lxPlatform]?.qualitys || ['320k', '128k'];
        const orderedQ = qualityChain.filter((q) => supported.includes(q));
        const tryQualities = orderedQ.length ? orderedQ.slice(0, 2) : [supported[supported.length - 1] || '320k'];
        const scriptSourceKey = script.sourceKeys[lxPlatform] || lxPlatform;
        const singer = Array.isArray(song.artists)
            ? song.artists.map((a) => a.name).join('、')
            : String(song.artists || '');
        const albumName = typeof song.album === 'string' ? song.album : song.album?.name || '';
        const baseKgHash = String(extra.kugouHash || extra.hash || song.id);
        const albumId = String(extra.kugouAlbumId || extra.albumId || '');
        const albumAudioId = String(extra.kugouAlbumAudioId || extra.kugouMixSongID || '');
        const qqMid = String(extra.songmid || extra.mid || extra.qqMid || song.id);
        const qqMediaMid = String(extra.strMediaMid || extra.mediaMid || qqMid);
        for (const q of tryQualities) {
            const kgHashForQ = lxPlatform === 'kg'
                ? String((q === 'flac24bit' && (qHashes.hires || qHashes.lossless)) ||
                    (q === 'flac' && (qHashes.lossless || qHashes.hires)) ||
                    (q === '320k' && (qHashes.exhigh || qHashes.higher)) ||
                    (q === '128k' && qHashes.standard) ||
                    baseKgHash)
                : baseKgHash;
            const musicInfo = {
                name: song.title,
                singer,
                source: lxPlatform,
                songmid: qqMid,
                strMediaMid: qqMediaMid,
                hash: kgHashForQ,
                albumId,
                albumAudioId,
                rid: String(extra.rid || extra.musicrid || song.id),
                id: String(song.id),
                songId: String(song.id),
                albumName,
                interval: song.durationMs
                    ? `${Math.floor(song.durationMs / 60000)}:${String(Math.floor((song.durationMs % 60000) / 1000)).padStart(2, '0')}`
                    : '',
                meta: {
                    songId: String(song.id),
                    songmid: qqMid,
                    strMediaMid: qqMediaMid,
                    hash: kgHashForQ,
                    albumId,
                    albumAudioId,
                    albumName,
                },
            };
            try {
                const rawResult = await Promise.race([
                    Promise.resolve(script.requestHandler({
                        source: scriptSourceKey,
                        action: 'musicUrl',
                        info: { type: q, musicInfo },
                    })),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), timeoutMs)),
                ]);
                let url = '';
                let encryption;
                if (typeof rawResult === 'string' && /^https?:\/\//i.test(rawResult)) {
                    url = rawResult;
                }
                else if (rawResult && typeof rawResult === 'object') {
                    const holder = rawResult.url || rawResult.playUrl || rawResult.music_url
                        ? rawResult
                        : rawResult.data;
                    const addr = holder?.url || holder?.playUrl || holder?.music_url;
                    if (typeof addr === 'string' && /^https?:\/\//i.test(addr)) {
                        url = addr;
                        const ekey = holder?.ekey || holder?.qmc2_ekey;
                        const spade = holder?.spade_a || holder?.spadeA || holder?.play_auth;
                        if (ekey)
                            encryption = { scheme: 'qmc', key: String(ekey) };
                        else if (spade)
                            encryption = { scheme: 'qishui', key: String(spade) };
                    }
                }
                if (url) {
                    return {
                        url,
                        scriptId: script.meta.id,
                        scriptName: script.meta.name,
                        quality: q,
                        encryption,
                    };
                }
            }
            catch {
                // Try next quality in chain if first timed out or failed
            }
        }
        return null;
    }
    async loadScriptFile(filePath) {
        const fileName = node_path_1.default.basename(filePath);
        const id = fileName.replace(/\.js$/i, '');
        const code = node_fs_1.default.readFileSync(filePath, 'utf8');
        const hdr = parseLXHeader(code, id);
        const saved = this.persistedState[id];
        const meta = {
            id,
            fileName,
            name: hdr.name,
            description: hdr.description,
            version: hdr.version,
            author: hdr.author,
            homepage: hdr.homepage,
            enabled: saved ? saved.enabled : true,
            priority: saved ? saved.priority : this.scripts.size,
            platforms: {},
            loaded: false,
            stats: saved?.stats || { successCount: 0, failCount: 0, avgLatencyMs: 0 },
        };
        const record = { meta, sourceKeys: {} };
        this.scripts.get(id)?.dispose?.();
        this.scripts.set(id, record);
        if (!meta.enabled)
            return meta;
        const timers = new Set();
        const requests = new Set();
        let disposed = false;
        record.dispose = () => {
            disposed = true;
            record.requestHandler = undefined;
            for (const t of timers)
                clearTimeout(t);
            for (const ac of requests)
                ac.abort();
            timers.clear();
            requests.clear();
        };
        const schedule = (repeat) => (fn, ms, ...args) => {
            if (disposed)
                return;
            const loop = () => {
                if (!repeat)
                    timers.delete(t);
                if (!disposed) {
                    try {
                        fn(...args);
                    }
                    catch { /* isolate callback failure */ }
                }
            };
            const t = repeat ? setInterval(loop, ms) : setTimeout(loop, ms);
            timers.add(t);
            return t;
        };
        const cancel = (t) => { if (timers.delete(t))
            clearTimeout(t); };
        try {
            let initedResolve = null;
            const initedPromise = new Promise((resolve) => {
                initedResolve = resolve;
            });
            const EVENT_NAMES = Object.freeze({
                request: 'request',
                inited: 'inited',
                updateAlert: 'updateAlert',
            });
            const lxRequest = (url, optionsOrCb, maybeCb) => {
                if (disposed)
                    return () => { };
                let options = {};
                let callback;
                if (typeof optionsOrCb === 'function') {
                    callback = optionsOrCb;
                }
                else {
                    options = optionsOrCb || {};
                    callback = maybeCb;
                }
                const controller = new AbortController();
                requests.add(controller);
                const timeoutMs = Math.min(20000, Number(options.timeout) || 10000);
                const timer = setTimeout(() => controller.abort(), timeoutMs);
                const method = String(options.method || 'GET').toUpperCase();
                const headers = {};
                if (options.headers && typeof options.headers === 'object') {
                    for (const [k, v] of Object.entries(options.headers)) {
                        if (v != null)
                            headers[k] = String(v);
                    }
                }
                if (!Object.keys(headers).some((k) => k.toLowerCase() === 'user-agent')) {
                    headers['User-Agent'] = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36';
                }
                let body;
                if (options.form && typeof options.form === 'object') {
                    body = new URLSearchParams(options.form).toString();
                    if (!Object.keys(headers).some((k) => k.toLowerCase() === 'content-type')) {
                        headers['Content-Type'] = 'application/x-www-form-urlencoded';
                    }
                }
                else if (options.body != null) {
                    if (typeof options.body === 'object' && !Buffer.isBuffer(options.body) && !(options.body instanceof Uint8Array)) {
                        body = JSON.stringify(options.body);
                        if (!Object.keys(headers).some((k) => k.toLowerCase() === 'content-type')) {
                            headers['Content-Type'] = 'application/json';
                        }
                    }
                    else {
                        body = typeof options.body === 'string' ? options.body : Buffer.from(options.body);
                    }
                }
                fetch(String(url), {
                    method,
                    headers,
                    body: method === 'GET' || method === 'HEAD' ? undefined : body,
                    signal: controller.signal,
                })
                    .then(async (resp) => {
                    if (disposed)
                        return;
                    const rawHeaders = {};
                    resp.headers.forEach((v, k) => {
                        rawHeaders[k.toLowerCase()] = v;
                    });
                    const buf = Buffer.from(await resp.arrayBuffer());
                    let parsedBody;
                    if (options.binary === true) {
                        parsedBody = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
                    }
                    else {
                        const text = buf.toString('utf8');
                        try {
                            parsedBody = JSON.parse(text);
                        }
                        catch {
                            parsedBody = text;
                        }
                    }
                    const resObj = {
                        statusCode: resp.status,
                        statusMessage: resp.statusText,
                        headers: rawHeaders,
                        rawHeaders,
                        body: parsedBody,
                        raw: buf.toString('utf8'),
                    };
                    if (!disposed)
                        callback?.(null, resObj, parsedBody);
                })
                    .catch((err) => {
                    if (!disposed)
                        callback?.(err instanceof Error ? err : new Error(String(err)), null, null);
                }).finally(() => { clearTimeout(timer); requests.delete(controller); });
                return () => {
                    clearTimeout(timer);
                    controller.abort();
                };
            };
            const PLATFORMS = ['kw', 'kg', 'tx', 'wy', 'mg', 'qs'];
            const ALIASES = { qsvip: 'qs' };
            const lx = Object.freeze({
                EVENT_NAMES,
                request: lxRequest,
                on: (eventName, handler) => {
                    if (eventName === EVENT_NAMES.request && typeof handler === 'function') {
                        record.requestHandler = handler;
                    }
                    return Promise.resolve();
                },
                send: (eventName, data) => {
                    if (eventName === EVENT_NAMES.inited) {
                        const declared = data?.sources || {};
                        const sources = {};
                        for (const p of PLATFORMS) {
                            const s = declared[p];
                            if (s && s.type === 'music') {
                                sources[p] = {
                                    name: typeof s.name === 'string' ? s.name : p,
                                    actions: Array.isArray(s.actions) ? s.actions.filter((a) => typeof a === 'string') : [],
                                    qualitys: Array.isArray(s.qualitys) ? s.qualitys.filter((q) => typeof q === 'string') : [],
                                };
                            }
                        }
                        for (const [alias, target] of Object.entries(ALIASES)) {
                            const s = declared[alias];
                            if (s && s.type === 'music' && !sources[target]) {
                                sources[target] = {
                                    name: typeof s.name === 'string' ? s.name : target,
                                    actions: Array.isArray(s.actions) ? s.actions.filter((a) => typeof a === 'string') : [],
                                    qualitys: Array.isArray(s.qualitys) ? s.qualitys.filter((q) => typeof q === 'string') : [],
                                };
                                record.sourceKeys[target] = alias;
                            }
                        }
                        meta.platforms = sources;
                        meta.loaded = Object.keys(sources).length > 0;
                        initedResolve?.();
                        return Promise.resolve();
                    }
                    return Promise.resolve();
                },
                utils: Object.freeze({
                    crypto: Object.freeze({
                        md5: (str) => node_crypto_1.default.createHash('md5').update(String(str), 'utf8').digest('hex'),
                        randomBytes: (size) => new Uint8Array(node_crypto_1.default.randomBytes(size)),
                        aesEncrypt: (buffer, mode, key, iv) => {
                            const keyBuf = toBuf(key);
                            const ivBuf = iv == null ? null : toBuf(iv);
                            const nodeAlg = String(mode).toLowerCase().startsWith('aes-')
                                ? String(mode).toLowerCase()
                                : `aes-${keyBuf.length * 8}-${String(mode).toLowerCase()}`;
                            const cipher = node_crypto_1.default.createCipheriv(nodeAlg, keyBuf, nodeAlg.includes('ecb') ? null : ivBuf);
                            const out = Buffer.concat([cipher.update(toBuf(buffer)), cipher.final()]);
                            return new Uint8Array(out.buffer, out.byteOffset, out.byteLength);
                        },
                        rsaEncrypt: (buffer, publicKey) => {
                            const out = node_crypto_1.default.publicEncrypt({ key: publicKey, padding: node_crypto_1.default.constants.RSA_NO_PADDING }, toBuf(buffer));
                            return new Uint8Array(out.buffer, out.byteOffset, out.byteLength);
                        },
                    }),
                    buffer: Object.freeze({
                        from: (input, enc) => {
                            const b = typeof input === 'string' ? Buffer.from(input, enc || 'utf8') : toBuf(input);
                            return new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
                        },
                        bufToString: (buf, fmt) => toBuf(buf).toString(fmt || 'utf8'),
                    }),
                }),
                currentScriptInfo: Object.freeze({
                    name: meta.name,
                    description: meta.description,
                    version: meta.version,
                    author: meta.author,
                    homepage: meta.homepage,
                    rawScript: code,
                }),
                version: '2.0.0',
                env: 'desktop',
            });
            const sandbox = {
                lx,
                console: {
                    log: () => { },
                    info: () => { },
                    warn: (...a) => console.warn(`[lx:${id}]`, ...a),
                    error: (...a) => console.error(`[lx:${id}]`, ...a),
                    debug: () => { },
                },
                setTimeout: schedule(false), clearTimeout: cancel,
                setInterval: schedule(true), clearInterval: cancel,
                URL,
                URLSearchParams,
                TextEncoder,
                TextDecoder,
                Buffer,
                atob: (s) => Buffer.from(String(s), 'base64').toString('latin1'),
                btoa: (s) => Buffer.from(String(s), 'latin1').toString('base64'),
            };
            sandbox.globalThis = sandbox;
            sandbox.window = sandbox;
            const ctx = node_vm_1.default.createContext(sandbox);
            node_vm_1.default.runInContext(code, ctx, { filename: fileName, timeout: 8000 });
            // Wait briefly for async init scripts
            await Promise.race([initedPromise, new Promise((r) => setTimeout(r, 2500))]);
            if (!meta.loaded) {
                meta.error = '脚本初始化超时或未声明可用平台';
            }
        }
        catch (err) {
            meta.error = err?.message || String(err);
        }
        if (disposed)
            return meta;
        if (meta.error)
            record.dispose?.();
        this.persistedState[id] = {
            enabled: meta.enabled,
            priority: meta.priority,
            stats: meta.stats,
        };
        this.saveState();
        return meta;
    }
    listSources() {
        return Array.from(this.scripts.values())
            .map((s) => ({ ...s.meta, stats: { ...s.meta.stats } }))
            .sort((a, b) => a.priority - b.priority);
    }
    async resolveFromLX(codaSourceId, song, desiredQuality = 'lossless', preferredScriptId, validator, excludeScriptIds, preferHighQualityWait = true, strictPreferred = false) {
        const lxPlatform = CODA_TO_LX_PLATFORM[codaSourceId];
        if (!lxPlatform)
            return null;
        const excluded = new Set(excludeScriptIds || []);
        const candidates = Array.from(this.scripts.values())
            .filter((s) => s.meta.enabled &&
            s.meta.loaded &&
            s.requestHandler &&
            !excluded.has(s.meta.id) &&
            (!strictPreferred || !preferredScriptId || s.meta.id === preferredScriptId) &&
            s.meta.platforms[lxPlatform]?.actions.includes('musicUrl'))
            .sort((a, b) => {
            if (preferredScriptId) {
                if (a.meta.id === preferredScriptId)
                    return -1;
                if (b.meta.id === preferredScriptId)
                    return 1;
            }
            // Dynamic reliability boost: proven fast sources first, proven failing sources last
            const rank = (m) => {
                const ok = m.stats.successCount;
                const fail = m.stats.failCount;
                if (ok > 0) {
                    const rate = ok / (ok + fail);
                    const speedBonus = m.stats.avgLatencyMs > 0 ? Math.max(0, 1 - m.stats.avgLatencyMs / 6000) * 0.35 : 0.1;
                    return 2.0 + rate + speedBonus;
                }
                if (fail >= 2)
                    return -1.0 - Math.min(fail, 10) * 0.05;
                return 1.0 - m.priority * 0.001;
            };
            return rank(b.meta) - rank(a.meta);
        });
        const recordResult = (script, ok, elapsedMs, failReason) => {
            const st = script.meta.stats;
            if (ok) {
                st.successCount += 1;
                st.avgLatencyMs = st.avgLatencyMs > 0 ? Math.round(st.avgLatencyMs * 0.65 + elapsedMs * 0.35) : elapsedMs;
                st.lastFailureReason = undefined;
            }
            else {
                st.failCount += 1;
                if (failReason)
                    st.lastFailureReason = failReason;
            }
            this.persistedState[script.meta.id] = {
                enabled: script.meta.enabled,
                priority: script.meta.priority,
                stats: st,
            };
        };
        const attemptScript = async (script, timeoutMs) => {
            const started = Date.now();
            try {
                const hit = await this.resolveSingleScript(script, lxPlatform, song, desiredQuality, timeoutMs);
                if (!hit) {
                    recordResult(script, false, Date.now() - started, '未返回播放地址');
                    return null;
                }
                let mimeType;
                if (validator) {
                    const check = await validator({ url: hit.url, encryption: hit.encryption });
                    if (!check.ok) {
                        recordResult(script, false, Date.now() - started, check.reason || '链接探测失败');
                        return null;
                    }
                    mimeType = check.mimeType;
                }
                recordResult(script, true, Date.now() - started);
                this.saveState();
                return { ...hit, mimeType };
            }
            catch (err) {
                recordResult(script, false, Date.now() - started, err?.message || String(err));
                return null;
            }
        };
        // 1. If user explicitly pinned a specific LX script, try it alone first
        let remaining = candidates;
        if (preferredScriptId) {
            const pinned = candidates.find((c) => c.meta.id === preferredScriptId);
            if (pinned) {
                const pinnedHit = await attemptScript(pinned, 6000);
                if (pinnedHit)
                    return pinnedHit;
                remaining = candidates.filter((c) => c.meta.id !== preferredScriptId);
            }
        }
        // 2. Concurrent Wave Racing (8 scripts per wave) with High-Quality Race Guard (#29):
        // When user requests lossless+ and preferHighQualityWait is ON, prevent a fast 128k/320k
        // response from winning prematurely while true lossless/Hi-Res scripts are still in flight!
        const desiredRank = qualityTierRank(desiredQuality);
        const hqFloorRank = desiredRank >= 4 ? 4 : desiredRank;
        const WAVE_SIZE = 8;
        let overallBestFallback = null;
        for (let i = 0; i < remaining.length; i += WAVE_SIZE) {
            const wave = remaining.slice(i, i + WAVE_SIZE);
            const winner = await new Promise((resolve) => {
                let settled = false;
                let pending = wave.length;
                let waveBest = null;
                let graceTimer = null;
                const finish = (hit) => {
                    if (settled)
                        return;
                    settled = true;
                    if (graceTimer)
                        clearTimeout(graceTimer);
                    resolve(hit);
                };
                for (const script of wave) {
                    void attemptScript(script, 4500).then((res) => {
                        if (settled)
                            return;
                        pending -= 1;
                        if (res) {
                            const r = qualityTierRank(res.quality);
                            if (!preferHighQualityWait || desiredRank < 4 || r >= hqFloorRank) {
                                if (!waveBest || r > qualityTierRank(waveBest.quality)) {
                                    waveBest = res;
                                }
                                // Immediately settle when lossless/target floor is satisfied!
                                if (!preferHighQualityWait || desiredRank < 4 || r >= hqFloorRank) {
                                    finish(waveBest);
                                    return;
                                }
                            }
                            else {
                                // Lower-bitrate candidate arrived early; hold as fallback & wait up to 1600ms for lossless!
                                if (!waveBest || r > qualityTierRank(waveBest.quality)) {
                                    waveBest = res;
                                }
                                if (!graceTimer && pending > 0) {
                                    graceTimer = setTimeout(() => finish(waveBest), 1600);
                                }
                            }
                        }
                        if (pending <= 0) {
                            finish(waveBest);
                        }
                    });
                }
            });
            if (winner) {
                if (!preferHighQualityWait || desiredRank < 4 || qualityTierRank(winner.quality) >= hqFloorRank) {
                    return winner;
                }
                if (!overallBestFallback || qualityTierRank(winner.quality) > qualityTierRank(overallBestFallback.quality)) {
                    overallBestFallback = winner;
                }
            }
        }
        this.saveState();
        return overallBestFallback;
    }
}
exports.LXRuntimeManager = LXRuntimeManager;
