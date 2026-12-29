"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalAudioProxy = void 0;
exports.normalizeAudioMime = normalizeAudioMime;
exports.sniffAudioMagic = sniffAudioMagic;
exports.probeAudioUrl = probeAudioUrl;
// SPDX-License-Identifier: AGPL-3.0-or-later
// Local HTTP Audio Proxy + Upstream Stream Prober & Magic-Byte MIME Sniffer.
// Eliminates "Failed to load because no supported source was found." by validating
// upstream streams, normalizing MIME types, and decrypting QMC / Qishui on the fly.
const node_crypto_1 = __importDefault(require("node:crypto"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_http_1 = __importDefault(require("node:http"));
const node_path_1 = __importDefault(require("node:path"));
const decrypt_1 = require("./decrypt");
function mergeByteIntervals(intervals) {
    if (intervals.length <= 1)
        return intervals;
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
    const out = [sorted[0]];
    for (let i = 1; i < sorted.length; i++) {
        const prev = out[out.length - 1];
        const cur = sorted[i];
        if (cur[0] <= prev[1] + 1)
            prev[1] = Math.max(prev[1], cur[1]);
        else
            out.push(cur);
    }
    return out;
}
function hasCoveredRange(intervals, start, end) {
    for (const [a, b] of intervals) {
        if (a <= start && b >= end)
            return true;
    }
    return false;
}
function countCoveredBytes(intervals) {
    return intervals.reduce((sum, [a, b]) => sum + Math.max(0, b - a + 1), 0);
}
function normalizeAudioMime(hint, urlOrPath = '') {
    const cleanHint = (hint || '').toLowerCase().split(';')[0].trim();
    if (cleanHint.startsWith('video/') || cleanHint.startsWith('image/'))
        return cleanHint;
    const map = {
        mp3: 'audio/mpeg',
        mpeg: 'audio/mpeg',
        'audio/mp3': 'audio/mpeg',
        'audio/mpeg': 'audio/mpeg',
        m4a: 'audio/mp4',
        mp4: 'audio/mp4',
        aac: 'audio/mp4',
        'audio/m4a': 'audio/mp4',
        'audio/x-m4a': 'audio/mp4',
        'audio/mp4': 'audio/mp4',
        'audio/aac': 'audio/aac',
        flac: 'audio/flac',
        mflac: 'audio/flac',
        'audio/flac': 'audio/flac',
        'audio/x-flac': 'audio/flac',
        ogg: 'audio/ogg',
        mgg: 'audio/ogg',
        'audio/ogg': 'audio/ogg',
        wav: 'audio/wav',
        'audio/wav': 'audio/wav',
        'audio/x-wav': 'audio/wav',
        opus: 'audio/webm',
        webm: 'audio/webm',
        'audio/webm': 'audio/webm',
    };
    if (cleanHint && map[cleanHint])
        return map[cleanHint];
    const lower = urlOrPath.toLowerCase().split('?')[0].split('#')[0];
    if (lower.endsWith('.flac') || lower.endsWith('.mflac'))
        return 'audio/flac';
    if (lower.endsWith('.m4a') || lower.endsWith('.mp4'))
        return 'audio/mp4';
    if (lower.endsWith('.ogg') || lower.endsWith('.mgg'))
        return 'audio/ogg';
    if (lower.endsWith('.wav'))
        return 'audio/wav';
    if (lower.endsWith('.aac'))
        return 'audio/aac';
    if (lower.endsWith('.opus') || lower.endsWith('.webm'))
        return 'audio/webm';
    if (lower.endsWith('.mp3'))
        return 'audio/mpeg';
    // Video & image MIME types for local wallpaper streaming
    if (lower.endsWith('.mp4') || lower.endsWith('.m4v'))
        return 'video/mp4';
    if (lower.endsWith('.mov'))
        return 'video/quicktime';
    if (lower.endsWith('.mkv'))
        return 'video/x-matroska';
    if (lower.endsWith('.png'))
        return 'image/png';
    if (lower.endsWith('.jpg') || lower.endsWith('.jpeg'))
        return 'image/jpeg';
    if (lower.endsWith('.webp'))
        return 'image/webp';
    if (lower.endsWith('.gif'))
        return 'image/gif';
    if (lower.endsWith('.avif'))
        return 'image/avif';
    if (lower.endsWith('.bmp'))
        return 'image/bmp';
    return 'audio/mpeg';
}
function sniffAudioMagic(buf) {
    if (buf.length < 12)
        return null;
    // FLAC: "fLaC"
    if (buf[0] === 0x66 && buf[1] === 0x4c && buf[2] === 0x61 && buf[3] === 0x43)
        return 'audio/flac';
    // ID3v2 MP3: "ID3"
    if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33)
        return 'audio/mpeg';
    // Raw MP3 frame sync (0xFF 0xE0..0xFF)
    if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)
        return 'audio/mpeg';
    // MP4 / M4A: offset 4..8 "ftyp"
    if (buf[4] === 0x66 && buf[5] === 0x74 && buf[6] === 0x79 && buf[7] === 0x70)
        return 'audio/mp4';
    // Ogg: "OggS"
    if (buf[0] === 0x4f && buf[1] === 0x67 && buf[2] === 0x67 && buf[3] === 0x53)
        return 'audio/ogg';
    // WAV: "RIFF....WAVE"
    if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
        buf[8] === 0x57 && buf[9] === 0x41 && buf[10] === 0x56 && buf[11] === 0x45) {
        return 'audio/wav';
    }
    // WebM / Matroska: 0x1A 0x45 0xDF 0xA3
    if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3)
        return 'audio/webm';
    // Reject HTML / JSON / XML error pages explicitly
    const headText = Buffer.from(buf.subarray(0, Math.min(64, buf.length))).toString('utf8').trimStart();
    if (headText.startsWith('<') || headText.startsWith('{') || headText.startsWith('['))
        return 'INVALID_TEXT';
    // Reject APE ("MAC ") and WMA (unsupported natively in Chromium)
    if (buf[0] === 0x4d && buf[1] === 0x41 && buf[2] === 0x43 && buf[3] === 0x20)
        return 'UNSUPPORTED';
    return null;
}
async function probeAudioUrl(rawUrl, options) {
    const cleanUrl = rawUrl.split('#')[0];
    let encryption = options?.encryption;
    const hashIdx = rawUrl.indexOf('#');
    if (!encryption && hashIdx >= 0) {
        const frag = rawUrl.slice(hashIdx + 1);
        if (frag.startsWith('coda-ekey='))
            encryption = { scheme: 'qmc', key: decodeURIComponent(frag.slice(10)) };
        else if (frag.startsWith('coda-spade='))
            encryption = { scheme: 'qishui', key: decodeURIComponent(frag.slice(11)) };
    }
    // Reject clearly unsupported extensions before network call
    const lowerPath = cleanUrl.toLowerCase().split('?')[0];
    if (lowerPath.endsWith('.ape') || lowerPath.endsWith('.wma') || lowerPath.endsWith('.dsf')) {
        return { ok: false, mimeType: '', totalSize: 0, isLikelyTrial: false, reason: 'Chromium 不支持的音频容器格式' };
    }
    try {
        const resp = await fetch(cleanUrl, {
            method: 'GET',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36',
                Range: 'bytes=0-4095',
            },
            signal: AbortSignal.timeout(5500),
        });
        if (!resp.ok && resp.status !== 206) {
            void resp.body?.cancel().catch(() => { });
            return { ok: false, mimeType: '', totalSize: 0, isLikelyTrial: false, reason: `HTTP ${resp.status}` };
        }
        const ct = (resp.headers.get('content-type') || '').toLowerCase();
        if (ct.includes('text/html') || ct.includes('application/json') || ct.includes('text/plain') || ct.includes('application/xml')) {
            void resp.body?.cancel().catch(() => { });
            return { ok: false, mimeType: '', totalSize: 0, isLikelyTrial: false, reason: `非音频响应 (${ct})` };
        }
        let totalSize = 0;
        const cr = resp.headers.get('content-range');
        if (cr) {
            const m = /\/(\d+)/.exec(cr);
            if (m)
                totalSize = parseInt(m[1], 10);
        }
        if (!totalSize) {
            const cl = resp.headers.get('content-length');
            if (cl)
                totalSize = parseInt(cl, 10);
        }
        // Some origins ignore Range and stream the entire track. Stop after the
        // requested prefix, including when headers arrive but the body stalls.
        const reader = resp.body?.getReader();
        const prefix = Buffer.allocUnsafe(4096);
        let used = 0;
        if (reader)
            try {
                while (used < prefix.length) {
                    const { done, value } = await reader.read();
                    if (done)
                        break;
                    const chunk = value.subarray(0, prefix.length - used);
                    prefix.set(chunk, used);
                    used += chunk.length;
                }
            }
            finally {
                void reader.cancel().catch(() => { });
            }
        const sample = prefix.subarray(0, used);
        if (sample.length < 64) {
            return { ok: false, mimeType: '', totalSize, isLikelyTrial: false, reason: '音频响应为空' };
        }
        let inspectBuf = sample;
        if (encryption?.scheme === 'qmc') {
            try {
                const dec = new decrypt_1.QMCDecryptor(encryption.key);
                inspectBuf = Buffer.from(sample);
                dec.decryptInPlace(inspectBuf, 0);
            }
            catch {
                return { ok: false, mimeType: '', totalSize, isLikelyTrial: false, reason: 'QMC 密钥无效' };
            }
        }
        const sniffed = encryption?.scheme === 'qishui' ? 'audio/mp4' : sniffAudioMagic(inspectBuf);
        if (sniffed === 'INVALID_TEXT') {
            return { ok: false, mimeType: '', totalSize, isLikelyTrial: false, reason: '上游返回了文本/错误页' };
        }
        if (sniffed === 'UNSUPPORTED') {
            return { ok: false, mimeType: '', totalSize, isLikelyTrial: false, reason: '不支持的编码格式' };
        }
        if (totalSize > 0 && totalSize < 24000) {
            return { ok: false, mimeType: '', totalSize, isLikelyTrial: false, reason: '文件过小' };
        }
        // Detect 30s VIP trial preview (e.g. song is 3+ mins, file is < 580KB)
        const expMs = options?.expectedDurationMs || 0;
        const isLikelyTrial = expMs > 90_000 && totalSize > 0 && totalSize < 620_000;
        const mimeType = sniffed || normalizeAudioMime(options?.formatHint || ct, cleanUrl);
        return { ok: true, mimeType, totalSize, isLikelyTrial };
    }
    catch (err) {
        return { ok: false, mimeType: '', totalSize: 0, isLikelyTrial: false, reason: err?.message || '探测超时' };
    }
}
class LocalAudioProxy {
    server = null;
    port = 0;
    cacheDir;
    rangeCacheDir;
    coverCacheDir;
    downloadsDir;
    streams = new Map();
    decryptedCache = new Map();
    imageCache = new Map();
    rangeCacheEnabled = true;
    rangeCacheMaxMB = 512;
    db;
    imageBytes = 0;
    cacheImage(url, buf, mime) {
        // Keep original image bytes. Oversized images are served without retaining them.
        const limit = 32 * 1024 * 1024;
        if (buf.length > limit || this.imageCache.has(url))
            return;
        while (this.imageCache.size >= 48 || this.imageBytes + buf.length > limit) {
            const first = this.imageCache.keys().next().value;
            if (first === undefined)
                break;
            this.imageBytes -= this.imageCache.get(first).buf.length;
            this.imageCache.delete(first);
        }
        this.imageCache.set(url, { buf, mime });
        this.imageBytes += buf.length;
    }
    constructor(userDataDir, db) {
        this.db = db;
        this.cacheDir = node_path_1.default.join(userDataDir, 'audio-cache');
        this.rangeCacheDir = node_path_1.default.join(userDataDir, 'playback-cache');
        this.coverCacheDir = node_path_1.default.join(userDataDir, 'cover-cache');
        this.downloadsDir = node_path_1.default.join(userDataDir, 'downloads');
        node_fs_1.default.mkdirSync(this.cacheDir, { recursive: true });
        node_fs_1.default.mkdirSync(this.rangeCacheDir, { recursive: true });
        node_fs_1.default.mkdirSync(this.coverCacheDir, { recursive: true });
        node_fs_1.default.mkdirSync(this.downloadsDir, { recursive: true });
    }
    setRangeCacheConfig(enabled, maxMB) {
        this.rangeCacheEnabled = enabled;
        this.rangeCacheMaxMB = Math.max(64, Math.min(4096, Math.round(maxMB || 512)));
        if (enabled)
            this.enforceRangeCacheQuota();
    }
    setStorageDirs({ cacheRootDir, downloadsDir } = {}) {
        const ensureSafeDir = (candidate) => {
            if (!candidate || typeof candidate !== 'string' || !node_path_1.default.isAbsolute(candidate))
                return null;
            const resolved = node_path_1.default.resolve(candidate);
            node_fs_1.default.mkdirSync(resolved, { recursive: true });
            if (node_fs_1.default.lstatSync(resolved).isSymbolicLink())
                throw new Error('不允许使用符号链接作为缓存或下载目录');
            return resolved;
        };
        const prevRangeCacheDir = this.rangeCacheDir;
        const safeCacheRoot = ensureSafeDir(cacheRootDir);
        if (safeCacheRoot) {
            if (node_path_1.default.basename(safeCacheRoot).toLowerCase() === 'playback-cache') {
                this.rangeCacheDir = safeCacheRoot;
                this.cacheDir = ensureSafeDir(node_path_1.default.join(node_path_1.default.dirname(safeCacheRoot), 'audio-cache'));
            }
            else {
                this.cacheDir = ensureSafeDir(node_path_1.default.join(safeCacheRoot, 'audio-cache'));
                this.rangeCacheDir = ensureSafeDir(node_path_1.default.join(safeCacheRoot, 'playback-cache'));
            }
            node_fs_1.default.mkdirSync(this.rangeCacheDir, { recursive: true });
            if (prevRangeCacheDir !== this.rangeCacheDir && this.db && typeof this.db.listRangeCaches === 'function') {
                try {
                    for (const row of this.db.listRangeCaches()) {
                        const fp = node_path_1.default.join(this.rangeCacheDir, row.fileName);
                        if (!node_fs_1.default.existsSync(fp)) {
                            this.db.deleteRangeCache(row.cacheKey);
                        }
                    }
                }
                catch (err) {
                    console.warn('[LocalAudioProxy] range cache prune failed:', err?.message || err);
                }
            }
        }
        const safeDownloads = ensureSafeDir(downloadsDir);
        if (safeDownloads) {
            this.downloadsDir = safeDownloads;
        }
        return {
            cacheDir: this.cacheDir,
            rangeCacheDir: this.rangeCacheDir,
            downloadsDir: this.downloadsDir,
        };
    }
    getRangeCacheStats() {
        let bytes = 0;
        let entries = 0;
        try {
            for (const name of node_fs_1.default.readdirSync(this.rangeCacheDir)) {
                if (!name.endsWith('.bin'))
                    continue;
                const st = node_fs_1.default.statSync(node_path_1.default.join(this.rangeCacheDir, name));
                if (st.isFile()) {
                    bytes += st.size;
                    entries++;
                }
            }
        }
        catch { /* ignore */ }
        return { bytes, entries, enabled: this.rangeCacheEnabled, maxMB: this.rangeCacheMaxMB };
    }
    clearRangeCache() {
        let removed = 0;
        let freedBytes = 0;
        try {
            for (const name of node_fs_1.default.readdirSync(this.rangeCacheDir)) {
                const full = node_path_1.default.join(this.rangeCacheDir, name);
                try {
                    const st = node_fs_1.default.statSync(full);
                    node_fs_1.default.unlinkSync(full);
                    removed++;
                    freedBytes += st.size;
                }
                catch { /* ignore */ }
            }
        }
        catch { /* ignore */ }
        this.db?.clearAllRangeCaches();
        return { removed, freedBytes };
    }
    enforceRangeCacheQuota() {
        const limitBytes = this.rangeCacheMaxMB * 1024 * 1024;
        const rows = this.db?.listRangeCaches() || [];
        let total = rows.reduce((s, r) => s + r.cachedBytes, 0);
        const now = Date.now();
        for (const r of rows) {
            if (total <= limitBytes && r.expiresAt > now)
                continue;
            const fp = node_path_1.default.join(this.rangeCacheDir, r.fileName);
            try {
                if (node_fs_1.default.existsSync(fp))
                    node_fs_1.default.unlinkSync(fp);
            }
            catch { /* ignore */ }
            this.db?.deleteRangeCache(r.cacheKey);
            total -= r.cachedBytes;
        }
    }
    writeCachedChunk(cacheKey, totalSize, mimeType, etag, offset, chunk) {
        if (!this.rangeCacheEnabled || !cacheKey || totalSize <= 0 || totalSize > 250 * 1024 * 1024 || chunk.length === 0)
            return;
        try {
            node_fs_1.default.mkdirSync(this.rangeCacheDir, { recursive: true });
            const hash = node_crypto_1.default.createHash('sha1').update(cacheKey).digest('hex');
            const fileName = `${hash}.bin`;
            const fp = node_path_1.default.join(this.rangeCacheDir, fileName);
            const prev = this.db?.getRangeCache(cacheKey);
            let fileExists = node_fs_1.default.existsSync(fp);
            let ranges = fileExists && prev && prev.totalSize === totalSize && prev.etag === etag ? prev.ranges : [];
            if (prev && (prev.totalSize !== totalSize || prev.etag !== etag) && fileExists) {
                try {
                    node_fs_1.default.unlinkSync(fp);
                    fileExists = false;
                }
                catch (unlinkErr) {
                    console.warn('[LocalAudioProxy] range cache unlink failed:', unlinkErr?.message || unlinkErr);
                }
                ranges = [];
            }
            const fd = node_fs_1.default.openSync(fp, fileExists ? 'r+' : 'w+');
            try {
                node_fs_1.default.writeSync(fd, chunk, 0, chunk.length, offset);
            }
            finally {
                node_fs_1.default.closeSync(fd);
            }
            ranges = mergeByteIntervals([...ranges, [offset, offset + chunk.length - 1]]);
            const rec = {
                cacheKey,
                fileName,
                totalSize,
                mimeType,
                etag,
                ranges,
                cachedBytes: countCoveredBytes(ranges),
                lastAccessAt: Date.now(),
                expiresAt: Date.now() + 7 * 86400_000,
            };
            this.db?.upsertRangeCache(rec);
        }
        catch (err) {
            console.warn('[LocalAudioProxy] range cache write failed:', err?.message || err);
        }
    }
    tryServeFromRangeCache(spec, req, res) {
        if (!this.rangeCacheEnabled || !spec.cacheKey || !this.db)
            return false;
        const rec = this.db.getRangeCache(spec.cacheKey);
        if (!rec || rec.expiresAt <= Date.now() || rec.totalSize <= 0)
            return false;
        const fp = node_path_1.default.join(this.rangeCacheDir, rec.fileName);
        if (!node_fs_1.default.existsSync(fp))
            return false;
        const total = rec.totalSize;
        let start = 0;
        let end = total - 1;
        let isRange = false;
        if (req.headers.range) {
            const m = /^bytes=(\d*)-(\d*)$/i.exec(req.headers.range.trim());
            if (!m)
                return false;
            isRange = true;
            const suffix = !m[1] && m[2] ? Number(m[2]) : 0;
            start = suffix ? Math.max(0, total - suffix) : m[1] ? Number(m[1]) : 0;
            end = !suffix && m[2] ? Math.min(total - 1, Number(m[2])) : total - 1;
            if (start >= total || start > end)
                return false;
        }
        if (!hasCoveredRange(rec.ranges, start, end))
            return false;
        // Touch access time
        this.db.upsertRangeCache({ ...rec, lastAccessAt: Date.now() });
        if (isRange) {
            res.writeHead(206, {
                'Content-Type': rec.mimeType || spec.mimeType || 'audio/mpeg',
                'Content-Range': `bytes ${start}-${end}/${total}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': String(end - start + 1),
                'X-Coda-Cache': 'HIT',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Content-Type, X-Coda-Cache',
            });
        }
        else {
            res.writeHead(200, {
                'Content-Type': rec.mimeType || spec.mimeType || 'audio/mpeg',
                'Accept-Ranges': 'bytes',
                'Content-Length': String(total),
                'X-Coda-Cache': 'HIT',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Content-Type, X-Coda-Cache',
            });
        }
        if (req.method === 'HEAD') {
            res.end();
            return true;
        }
        const stream = node_fs_1.default.createReadStream(fp, { start, end });
        stream.once('error', () => res.destroy());
        res.once('close', () => stream.destroy());
        stream.pipe(res);
        return true;
    }
    getCoverCacheDir() {
        return this.coverCacheDir;
    }
    getLocalCoverUrl(coverHash) {
        if (!coverHash || !this.port || !/^[a-f0-9]+\.(jpg|png|webp)$/i.test(coverHash))
            return undefined;
        return `http://127.0.0.1:${this.port}/cover/${coverHash}`;
    }
    getDownloadsDir() {
        return this.downloadsDir;
    }
    getCacheDir() {
        return this.cacheDir;
    }
    getPort() {
        return this.port;
    }
    getImageProxyUrl(rawUrl) {
        if (!rawUrl || !/^https?:\/\//i.test(rawUrl) || !this.port)
            return rawUrl;
        return `http://127.0.0.1:${this.port}/image?url=${encodeURIComponent(rawUrl)}`;
    }
    async start() {
        if (this.server && this.port > 0)
            return this.port;
        this.server = node_http_1.default.createServer((req, res) => {
            void this.handleRequest(req, res);
        });
        await new Promise((resolve) => {
            this.server.listen(0, '127.0.0.1', () => {
                const addr = this.server.address();
                if (addr && typeof addr === 'object')
                    this.port = addr.port;
                resolve();
            });
        });
        return this.port;
    }
    stop() {
        if (this.server) {
            this.server.close();
            this.server = null;
        }
    }
    invalidateCacheKey(cacheKey) {
        if (!cacheKey)
            return false;
        const hash = node_crypto_1.default.createHash('sha1').update(cacheKey).digest('hex');
        const fp = node_path_1.default.join(this.rangeCacheDir, `${hash}.bin`);
        try {
            if (node_fs_1.default.existsSync(fp))
                node_fs_1.default.unlinkSync(fp);
        }
        catch { /* ignore */ }
        this.db?.deleteRangeCache(cacheKey);
        return true;
    }
    registerStream(spec) {
        if (spec.bypassCache && spec.cacheKey) {
            this.invalidateCacheKey(spec.cacheKey);
        }
        const id = node_crypto_1.default.randomBytes(12).toString('hex');
        const mimeType = spec.mimeType
            ? normalizeAudioMime(spec.mimeType, spec.url || spec.localPath || '')
            : undefined;
        this.streams.set(id, { ...spec, mimeType, id, cacheKey: spec.bypassCache ? undefined : spec.cacheKey });
        // Keep up to 160 recent entries so long paused sessions never evict active stream
        if (this.streams.size > 160) {
            const oldest = this.streams.keys().next().value;
            if (oldest)
                this.streams.delete(oldest);
        }
        return `http://127.0.0.1:${this.port}/stream/${id}`;
    }
    async downloadTrack(spec, safeFileName, onProgress) {
        let ext = (spec.format || '').replace(/^\./, '').toLowerCase();
        if (!ext) {
            const mime = normalizeAudioMime(spec.mimeType, spec.url);
            ext = mime === 'audio/flac' ? 'flac' : mime === 'audio/mp4' ? 'm4a' : mime === 'audio/ogg' ? 'ogg' : 'mp3';
        }
        const clean = safeFileName.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').slice(0, 120);
        if (!/^(mp3|flac|m4a|wav|ogg|opus|aac|wma|mp4)$/.test(ext))
            throw new Error('不支持的音频格式');
        if (ext === 'mp4')
            ext = 'm4a';
        const dest = node_path_1.default.join(this.downloadsDir, clean + ' [' + node_crypto_1.default.randomUUID().slice(0, 12) + '].' + ext);
        if (node_fs_1.default.lstatSync(this.downloadsDir).isSymbolicLink())
            throw new Error('下载路径无效');
        const resp = await fetch(spec.url.split('#')[0], {
            signal: AbortSignal.timeout(300000),
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36',
            },
        });
        if (!resp.ok)
            throw new Error(`下载失败: HTTP ${resp.status}`);
        const totalBytes = parseInt(resp.headers.get('content-length') || '0', 10) || 0;
        const maxBytes = spec.encryption ? 512 * 1024 * 1024 : Infinity;
        if (totalBytes > maxBytes)
            throw new Error('文件超过 512 MB 限制');
        const chunks = [];
        let receivedBytes = 0;
        const startedAt = Date.now();
        let lastEmit = 0;
        const tempPath = dest + '.part';
        const output = await node_fs_1.default.promises.open(tempPath, 'wx');
        try {
            if (resp.body) {
                const reader = resp.body.getReader();
                while (true) {
                    const { done, value } = await reader.read();
                    if (done)
                        break;
                    if (value && value.length > 0) {
                        const chunk = Buffer.from(value);
                        receivedBytes += chunk.length;
                        if (receivedBytes > maxBytes) {
                            await reader.cancel();
                            throw new Error('文件超过 512 MB 限制');
                        }
                        if (spec.encryption)
                            chunks.push(chunk);
                        else
                            await output.writeFile(chunk);
                        const now = Date.now();
                        if (onProgress && (now - lastEmit >= 110 || (totalBytes > 0 && receivedBytes >= totalBytes))) {
                            lastEmit = now;
                            const elapsedSec = Math.max(0.05, (now - startedAt) / 1000);
                            const percent = totalBytes > 0 ? Math.min(99, Math.round((receivedBytes / totalBytes) * 100)) : 50;
                            onProgress({
                                receivedBytes,
                                totalBytes,
                                percent,
                                speedBps: Math.round(receivedBytes / elapsedSec),
                            });
                        }
                    }
                }
            }
            else {
                throw new Error('空的音频响应');
            }
            if (!receivedBytes || (totalBytes && !resp.headers.get('content-encoding') && totalBytes !== receivedBytes)) {
                throw new Error('下载不完整，请重试');
            }
            if (spec.encryption) {
                let buf = Buffer.concat(chunks);
                if (spec.encryption?.scheme === 'qmc') {
                    const dec = new decrypt_1.QMCDecryptor(spec.encryption.key);
                    dec.decryptInPlace(buf, 0);
                }
                else if (spec.encryption?.scheme === 'qishui') {
                    const key = (0, decrypt_1.qishuiKeyFromPlayAuth)(spec.encryption.key);
                    buf = (0, decrypt_1.decryptQishuiMp4)(buf, key);
                }
                await output.writeFile(buf);
                receivedBytes = buf.length;
            }
            await output.close();
            await node_fs_1.default.promises.rename(tempPath, dest);
            onProgress?.({ receivedBytes, totalBytes: receivedBytes, percent: 100, speedBps: 0 });
            return { filePath: dest, size: receivedBytes };
        }
        finally {
            await output.close().catch(() => { });
            await node_fs_1.default.promises.unlink(tempPath).catch(() => { });
        }
    }
    serveLocalFile(filePath, mimeType, req, res) {
        if (!node_fs_1.default.existsSync(filePath)) {
            res.writeHead(404, { 'Access-Control-Allow-Origin': '*' });
            res.end('Not found');
            return;
        }
        const stat = node_fs_1.default.statSync(filePath, { throwIfNoEntry: false });
        if (!stat?.isFile()) {
            res.writeHead(404);
            res.end();
            return;
        }
        const send = (range) => {
            if (req.method === 'HEAD') {
                res.end();
                return;
            }
            const stream = node_fs_1.default.createReadStream(filePath, range);
            stream.once('error', () => res.destroy());
            res.once('close', () => stream.destroy());
            stream.pipe(res);
        };
        const total = stat.size;
        const range = req.headers.range;
        if (range) {
            const m = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
            const suffix = m && !m[1] && m[2] ? Number(m[2]) : 0;
            const start = suffix ? Math.max(0, total - suffix) : m?.[1] ? Number(m[1]) : total;
            const end = !suffix && m?.[2] ? Math.min(total - 1, Number(m[2])) : total - 1;
            if (!m || start >= total || start > end) {
                res.writeHead(416, {
                    'Content-Range': `bytes */${total}`,
                    'Access-Control-Allow-Origin': '*',
                });
                res.end();
                return;
            }
            res.writeHead(206, {
                'Content-Type': mimeType,
                'Content-Range': `bytes ${start}-${end}/${total}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': String(end - start + 1),
                'Access-Control-Allow-Origin': '*',
            });
            send({ start, end });
        }
        else {
            res.writeHead(200, {
                'Content-Type': mimeType,
                'Accept-Ranges': 'bytes',
                'Content-Length': String(total),
                'Access-Control-Allow-Origin': '*',
            });
            send();
        }
    }
    async handleRequest(req, res) {
        if (req.method === 'OPTIONS') {
            res.writeHead(204, {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
                'Access-Control-Allow-Headers': 'Range, Content-Type',
            });
            res.end();
            return;
        }
        const rawUrlStr = req.url || '';
        const pathname = rawUrlStr.split('?')[0];
        // CORS-safe cover artwork proxy for WebGL Fluid Artwork Background
        if (pathname === '/image') {
            try {
                const parsed = new URL(rawUrlStr, `http://127.0.0.1:${this.port}`);
                const target = parsed.searchParams.get('url') || '';
                if (!/^https?:\/\//i.test(target)) {
                    res.writeHead(400, { 'Access-Control-Allow-Origin': '*' });
                    res.end('Bad URL');
                    return;
                }
                const hit = this.imageCache.get(target);
                if (hit) {
                    this.imageCache.delete(target);
                    this.imageCache.set(target, hit);
                    res.writeHead(200, {
                        'Content-Type': hit.mime,
                        'Access-Control-Allow-Origin': '*',
                        'Cache-Control': 'public, max-age=86400',
                    });
                    res.end(hit.buf);
                    return;
                }
                const imgResp = await fetch(target, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36',
                    },
                });
                if (!imgResp.ok) {
                    res.writeHead(imgResp.status, { 'Access-Control-Allow-Origin': '*' });
                    res.end();
                    return;
                }
                const mime = imgResp.headers.get('content-type') || 'image/jpeg';
                const buf = Buffer.from(await imgResp.arrayBuffer());
                this.cacheImage(target, buf, mime);
                res.writeHead(200, {
                    'Content-Type': mime,
                    'Access-Control-Allow-Origin': '*',
                    'Cache-Control': 'public, max-age=86400',
                });
                res.end(buf);
                return;
            }
            catch {
                res.writeHead(502, { 'Access-Control-Allow-Origin': '*' });
                res.end();
                return;
            }
        }
        // Cached local embedded artwork endpoint (/cover/<hash>.jpg)
        const coverMatch = /^\/cover\/([a-f0-9]+\.(?:jpg|png|webp))$/i.exec(pathname);
        if (coverMatch) {
            const fp = node_path_1.default.join(this.coverCacheDir, coverMatch[1]);
            if (!node_fs_1.default.existsSync(fp)) {
                res.writeHead(404, { 'Access-Control-Allow-Origin': '*' });
                res.end();
                return;
            }
            const mime = coverMatch[1].toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
            res.writeHead(200, {
                'Content-Type': mime,
                'Access-Control-Allow-Origin': '*',
                'Cache-Control': 'public, max-age=31536000, immutable',
            });
            node_fs_1.default.createReadStream(fp).pipe(res);
            return;
        }
        const match = /^\/stream\/([a-f0-9]+)$/.exec(pathname);
        if (!match) {
            res.writeHead(404);
            res.end('Not found');
            return;
        }
        const spec = this.streams.get(match[1]);
        if (!spec) {
            res.writeHead(404);
            res.end('Stream expired');
            return;
        }
        try {
            if (spec.localPath) {
                this.serveLocalFile(spec.localPath, normalizeAudioMime(spec.mimeType, spec.localPath), req, res);
                return;
            }
            // H4: Serve verified cached byte range directly from local disk on seek / replay!
            if (this.tryServeFromRangeCache(spec, req, res)) {
                return;
            }
            if (!spec.url) {
                res.writeHead(400);
                res.end('No URL');
                return;
            }
            let cleanUrl = spec.url;
            let encryption = spec.encryption;
            const hashIdx = cleanUrl.indexOf('#');
            if (hashIdx >= 0) {
                const frag = cleanUrl.slice(hashIdx + 1);
                cleanUrl = cleanUrl.slice(0, hashIdx);
                if (!encryption && frag.startsWith('coda-ekey=')) {
                    encryption = { scheme: 'qmc', key: decodeURIComponent(frag.slice('coda-ekey='.length)) };
                }
                else if (!encryption && frag.startsWith('coda-spade=')) {
                    encryption = { scheme: 'qishui', key: decodeURIComponent(frag.slice('coda-spade='.length)) };
                }
            }
            if (encryption?.scheme === 'qishui') {
                let cached = this.decryptedCache.get(spec.id);
                if (!cached || !node_fs_1.default.existsSync(cached)) {
                    const resp = await fetch(cleanUrl, {
                        headers: {
                            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36',
                            ...(spec.headers || {}),
                        },
                    });
                    if (!resp.ok)
                        throw new Error(`Upstream HTTP ${resp.status}`);
                    const raw = Buffer.from(await resp.arrayBuffer());
                    const key = (0, decrypt_1.qishuiKeyFromPlayAuth)(encryption.key);
                    const dec = (0, decrypt_1.decryptQishuiMp4)(raw, key);
                    cached = node_path_1.default.join(this.cacheDir, `qishui_${spec.id}.m4a`);
                    node_fs_1.default.writeFileSync(cached, dec);
                    this.decryptedCache.set(spec.id, cached);
                }
                this.serveLocalFile(cached, 'audio/mp4', req, res);
                return;
            }
            const baseHeaders = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36',
                ...(spec.headers || {}),
            };
            const reqHeaders = { ...baseHeaders };
            if (req.headers.range)
                reqHeaders['Range'] = req.headers.range;
            let clientClosed = false;
            const clientAbort = new AbortController();
            const onClientClose = () => {
                clientClosed = true;
                clientAbort.abort();
            };
            req.once('close', onClientClose);
            res.once('close', onClientClose);
            const fetchWithTimeout = async (headers) => {
                const ac = new AbortController();
                const onParent = () => ac.abort();
                clientAbort.signal.addEventListener('abort', onParent, { once: true });
                const timer = setTimeout(() => ac.abort(), 22000);
                try {
                    return await fetch(cleanUrl, { headers, signal: ac.signal });
                }
                finally {
                    clearTimeout(timer);
                    clientAbort.signal.removeEventListener('abort', onParent);
                }
            };
            let upstream = await fetchWithTimeout(reqHeaders);
            // Retry once on transient 5xx before sending headers
            if (!upstream.ok && upstream.status >= 500 && !clientClosed) {
                await new Promise((r) => setTimeout(r, 350));
                upstream = await fetchWithTimeout(reqHeaders);
            }
            const rawCt = upstream.headers.get('content-type') || '';
            const resolvedMime = spec.mimeType || normalizeAudioMime(rawCt, cleanUrl);
            const outHeaders = {
                'Content-Type': resolvedMime,
                'Accept-Ranges': 'bytes',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Content-Type',
            };
            const cl = upstream.headers.get('content-length');
            const cr = upstream.headers.get('content-range');
            if (cl)
                outHeaders['Content-Length'] = cl;
            if (cr)
                outHeaders['Content-Range'] = cr;
            res.writeHead(upstream.status, outHeaders);
            if (req.method === 'HEAD' || !upstream.body) {
                res.end();
                return;
            }
            let startOffset = 0;
            let expectedEnd = -1;
            let knownTotalSize = 0;
            if (upstream.status === 200) {
                startOffset = 0;
            }
            else if (cr) {
                const cm = /bytes\s+(\d+)-(\d+)\/(\d+|\*)/.exec(cr);
                if (cm) {
                    startOffset = parseInt(cm[1], 10);
                    expectedEnd = parseInt(cm[2], 10) + 1;
                    if (cm[3] !== '*')
                        knownTotalSize = parseInt(cm[3], 10);
                }
                else {
                    const cm2 = /bytes\s+(\d+)-/.exec(cr);
                    if (cm2)
                        startOffset = parseInt(cm2[1], 10);
                }
            }
            else if (req.headers.range) {
                const rm = /bytes=(\d+)-(\d*)/.exec(req.headers.range);
                if (rm) {
                    startOffset = parseInt(rm[1], 10);
                    if (rm[2])
                        expectedEnd = parseInt(rm[2], 10) + 1;
                }
            }
            const parsedCl = cl ? parseInt(cl, 10) : 0;
            if (Number.isFinite(parsedCl) && parsedCl > 0) {
                if (upstream.status === 200) {
                    // Chromium <audio> always sends Range: bytes=0-; when origin replies 200,
                    // always cache against parsed Content-Length!
                    knownTotalSize = parsedCl;
                    expectedEnd = parsedCl;
                }
                else if (expectedEnd < 0) {
                    expectedEnd = startOffset + parsedCl;
                }
            }
            const isChunked200 = upstream.status === 200 && (!Number.isFinite(parsedCl) || parsedCl <= 0);
            const chunkedCapBytes = Math.min(this.rangeCacheMaxMB * 1024 * 1024, 64 * 1024 * 1024);
            const etag = upstream.headers.get('etag') || upstream.headers.get('last-modified') || String(knownTotalSize);
            const qmc = encryption?.scheme === 'qmc' ? new decrypt_1.QMCDecryptor(encryption.key) : null;
            let offset = startOffset;
            let currentBody = upstream.body;
            let retriesLeft = 3;
            const cacheBufs = [];
            let cacheBufBytes = 0;
            let cacheWriteStart = startOffset;
            const chunkedBufs = [];
            let chunkedBytes = 0;
            let chunkedOverflow = false;
            let finishedCleanly = false;
            const flushRangeCache = () => {
                if (!spec.cacheKey || !knownTotalSize || cacheBufBytes === 0)
                    return;
                const merged = Buffer.concat(cacheBufs);
                cacheBufs.length = 0;
                cacheBufBytes = 0;
                this.writeCachedChunk(spec.cacheKey, knownTotalSize, resolvedMime, etag, cacheWriteStart, merged);
                cacheWriteStart = offset;
            };
            while (currentBody && !clientClosed) {
                const reader = currentBody.getReader();
                let streamBroken = false;
                try {
                    while (!clientClosed) {
                        const { done, value } = await reader.read();
                        if (done)
                            break;
                        if (value && value.length > 0) {
                            const chunk = Buffer.from(value);
                            if (qmc)
                                qmc.decryptInPlace(chunk, offset);
                            offset += chunk.length;
                            if (spec.cacheKey && this.rangeCacheEnabled && upstream.status < 300) {
                                if (knownTotalSize > 0) {
                                    cacheBufs.push(chunk);
                                    cacheBufBytes += chunk.length;
                                    if (cacheBufBytes >= 512 * 1024)
                                        flushRangeCache();
                                }
                                else if (isChunked200 && !chunkedOverflow) {
                                    if (chunkedBytes + chunk.length <= chunkedCapBytes) {
                                        chunkedBufs.push(chunk);
                                        chunkedBytes += chunk.length;
                                    }
                                    else {
                                        chunkedOverflow = true;
                                        chunkedBufs.length = 0;
                                    }
                                }
                            }
                            if (!res.write(chunk)) {
                                await new Promise((r) => {
                                    const doneWait = () => {
                                        res.off('drain', doneWait);
                                        res.off('close', doneWait);
                                        r();
                                    };
                                    res.once('drain', doneWait);
                                    res.once('close', doneWait);
                                });
                            }
                        }
                    }
                }
                catch {
                    streamBroken = !clientClosed;
                }
                finally {
                    try {
                        reader.releaseLock();
                    }
                    catch { /* ignore */ }
                }
                // Transparently resume upstream via HTTP Range if CDN dropped connection mid-song!
                const shortRead = expectedEnd > 0 && offset < expectedEnd - 16;
                if ((streamBroken || shortRead) && !clientClosed && retriesLeft > 0) {
                    retriesLeft--;
                    try {
                        await new Promise((r) => setTimeout(r, 260));
                        const rangeVal = expectedEnd > 0 ? `bytes=${offset}-${expectedEnd - 1}` : `bytes=${offset}-`;
                        const resumeResp = await fetchWithTimeout({ ...baseHeaders, Range: rangeVal });
                        if (resumeResp.status === 206 && resumeResp.body) {
                            currentBody = resumeResp.body;
                            continue;
                        }
                    }
                    catch { /* fall through */ }
                }
                if (!streamBroken && !shortRead && !clientClosed) {
                    finishedCleanly = true;
                }
                break;
            }
            if (isChunked200 && finishedCleanly && !chunkedOverflow && chunkedBytes > 0 && spec.cacheKey && this.rangeCacheEnabled) {
                knownTotalSize = chunkedBytes;
                const finalEtag = upstream.headers.get('etag') || upstream.headers.get('last-modified') || String(knownTotalSize);
                this.writeCachedChunk(spec.cacheKey, knownTotalSize, resolvedMime, finalEtag, 0, Buffer.concat(chunkedBufs));
                chunkedBufs.length = 0;
            }
            flushRangeCache();
            if (spec.cacheKey && this.rangeCacheEnabled)
                this.enforceRangeCacheQuota();
            if (!res.writableEnded)
                res.end();
        }
        catch (err) {
            if (!res.headersSent) {
                res.writeHead(502, { 'Access-Control-Allow-Origin': '*' });
            }
            if (!res.writableEnded) {
                res.end(`Proxy error: ${err?.message || err}`);
            }
        }
    }
}
exports.LocalAudioProxy = LocalAudioProxy;
