"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runScanSync = runScanSync;
// SPDX-License-Identifier: AGPL-3.0-or-later
// Non-blocking background Worker Thread for incremental local music folder & file scanning (A6, E1, E2).
// Parses audio tags, duration, accurate codec/quality, embedded cover art, embedded/sidecar lyrics,
// and partial file hashes without ever stalling the Electron main process or UI.
const node_crypto_1 = __importDefault(require("node:crypto"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const node_worker_threads_1 = require("node:worker_threads");
const audioMeta_1 = require("./audioMeta");
const AUDIO_EXTS = new Set(['.mp3', '.flac', '.wav', '.m4a', '.ogg', '.aac', '.opus', '.wma']);
const SKIP_SUFFIXES = ['.part', '.tmp', '.crdownload', '.downloading', '.bak'];
function stableLocalId(filePath) {
    const key = node_path_1.default.resolve(filePath).normalize('NFC').toLowerCase();
    return 'local_' + node_crypto_1.default.createHash('sha256').update(key).digest('hex');
}
function collectFiles(folders, files, maxDepth) {
    const collected = [];
    const seen = new Set();
    const addFile = (full) => {
        const resolved = node_path_1.default.resolve(full);
        const key = resolved.toLowerCase();
        if (seen.has(key))
            return;
        const lower = node_path_1.default.basename(resolved).toLowerCase();
        if (lower.startsWith('.') || SKIP_SUFFIXES.some((s) => lower.endsWith(s)))
            return;
        const ext = node_path_1.default.extname(lower);
        if (!AUDIO_EXTS.has(ext))
            return;
        seen.add(key);
        collected.push(resolved);
    };
    for (const f of files) {
        try {
            if (node_fs_1.default.existsSync(f) && node_fs_1.default.statSync(f).isFile())
                addFile(f);
        }
        catch { /* ignore */ }
    }
    const walk = (dir, depth) => {
        if (depth > maxDepth)
            return;
        let entries;
        try {
            entries = node_fs_1.default.readdirSync(dir, { withFileTypes: true });
        }
        catch {
            return;
        }
        for (const e of entries) {
            if (e.name.startsWith('.'))
                continue;
            const full = node_path_1.default.join(dir, e.name);
            if (e.isDirectory()) {
                walk(full, depth + 1);
            }
            else if (e.isFile()) {
                addFile(full);
            }
        }
    };
    for (const dir of folders) {
        if (dir && node_fs_1.default.existsSync(dir))
            walk(dir, 0);
    }
    return collected;
}
function parseFilenameFallback(filePath) {
    const ext = node_path_1.default.extname(filePath);
    const base = node_path_1.default.basename(filePath, ext);
    let title = base;
    let artists = '本地音乐';
    if (base.includes(' - ')) {
        const parts = base.split(' - ');
        artists = parts[0].trim() || '本地音乐';
        title = parts.slice(1).join(' - ').trim() || base;
    }
    return { title, artists, album: node_path_1.default.basename(node_path_1.default.dirname(filePath)) || '本地文件夹' };
}
function saveEmbeddedCover(coverBytes, coverMime, coverCacheDir) {
    try {
        node_fs_1.default.mkdirSync(coverCacheDir, { recursive: true });
        const hash = node_crypto_1.default.createHash('sha1').update(coverBytes).digest('hex');
        const ext = (coverMime || '').includes('png') ? '.png' : '.jpg';
        const fileName = hash + ext;
        const dest = node_path_1.default.join(coverCacheDir, fileName);
        if (!node_fs_1.default.existsSync(dest)) {
            node_fs_1.default.writeFileSync(dest, coverBytes);
        }
        return fileName;
    }
    catch {
        return undefined;
    }
}
function runScanSync(input, onProgress) {
    const allFiles = collectFiles(input.folders || [], input.files || [], input.maxDepth ?? 8);
    const tracks = [];
    const unchangedPaths = [];
    const errors = [];
    const existing = input.existingByPath || {};
    let lastReport = 0;
    for (let i = 0; i < allFiles.length; i++) {
        const full = allFiles[i];
        const now = Date.now();
        if (onProgress && (now - lastReport >= 120 || i === allFiles.length - 1)) {
            lastReport = now;
            onProgress(i + 1, allFiles.length, node_path_1.default.basename(full));
        }
        try {
            const st = node_fs_1.default.statSync(full);
            if (!st.isFile() || st.size < 128)
                continue;
            const mtimeMs = Math.round(st.mtimeMs);
            const prev = existing[full.toLowerCase()];
            if (prev && prev.size === st.size && Math.abs(prev.mtimeMs - mtimeMs) <= 2 && prev.partialHash) {
                unchangedPaths.push(full);
                continue;
            }
            const integrity = (0, audioMeta_1.computePartialFileHash)(full);
            if (!integrity)
                continue;
            const fallback = parseFilenameFallback(full);
            const meta = (0, audioMeta_1.readAudioMetadata)(full);
            const coverHash = meta.coverBytes && meta.coverBytes.length > 64
                ? saveEmbeddedCover(meta.coverBytes, meta.coverMime, input.coverCacheDir)
                : undefined;
            tracks.push({
                id: prev?.id || stableLocalId(full),
                source: 'local',
                title: meta.title || fallback.title,
                artists: meta.artists || fallback.artists,
                album: meta.album || fallback.album,
                durationMs: meta.durationMs,
                localPath: full,
                fileOrigin: input.fileOrigin,
                fileMeta: integrity,
                quality: meta.quality,
                qualityDisplay: meta.qualityDisplay,
                codec: meta.codec,
                bitrateKbps: meta.bitrateKbps,
                sampleRate: meta.sampleRate,
                bitDepth: meta.bitDepth,
                year: meta.year,
                trackNumber: meta.trackNumber,
                composer: meta.composer,
                lyricist: meta.lyricist,
                isrc: meta.isrc,
                coverHash,
                hasEmbeddedLyrics: Boolean(meta.lyricsText),
            });
        }
        catch (err) {
            errors.push({ path: full, reason: err?.message || String(err) });
        }
    }
    return { tracks, unchangedPaths, errors };
}
if (node_worker_threads_1.parentPort && node_worker_threads_1.workerData) {
    const result = runScanSync(node_worker_threads_1.workerData, (done, total, current) => {
        node_worker_threads_1.parentPort?.postMessage({ type: 'progress', done, total, current });
    });
    node_worker_threads_1.parentPort.postMessage({ type: 'done', ...result });
}
