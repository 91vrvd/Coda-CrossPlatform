"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LibraryDatabase = void 0;
// SPDX-License-Identifier: AGPL-3.0-or-later
// SQLite-backed Library, Metadata, Lyrics, Transfer History, Tombstone & Range Cache Index (H3).
// Uses Electron 45 / Node 24 built-in `node:sqlite` (zero native rebuilds!) with safe JSON fallback
// so v0.1.17 rollback remains 100% compatible at all times.
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
class LibraryDatabase {
    db = null;
    dbPath;
    fallbackPath;
    fallbackState = {
        media: {},
        tombstones: {},
        transfers: [],
        rangeCache: {},
    };
    constructor(userDataDir) {
        this.dbPath = node_path_1.default.join(userDataDir, 'library-index.sqlite');
        this.fallbackPath = node_path_1.default.join(userDataDir, 'library-index-fallback.json');
        this.init();
    }
    init() {
        try {
            // Built-in node:sqlite in Node 22.5+ / Node 24 (Electron 45)
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            const sqlite = require('node:sqlite');
            if (sqlite?.DatabaseSync) {
                const db = new sqlite.DatabaseSync(this.dbPath);
                db.exec(`
          PRAGMA journal_mode = WAL;
          PRAGMA synchronous = NORMAL;
          PRAGMA temp_store = MEMORY;
          CREATE TABLE IF NOT EXISTS media_files (
            id TEXT PRIMARY KEY,
            source TEXT NOT NULL,
            file_origin TEXT NOT NULL,
            file_path TEXT NOT NULL,
            size INTEGER NOT NULL,
            mtime_ms INTEGER NOT NULL,
            partial_hash TEXT NOT NULL,
            codec TEXT,
            quality TEXT,
            quality_display TEXT,
            bitrate_kbps INTEGER,
            sample_rate INTEGER,
            bit_depth INTEGER,
            duration_ms INTEGER,
            title TEXT,
            artists TEXT,
            album TEXT,
            year TEXT,
            track_number TEXT,
            composer TEXT,
            lyricist TEXT,
            isrc TEXT,
            cover_hash TEXT,
            has_embedded_lyrics INTEGER DEFAULT 0,
            tags_written INTEGER DEFAULT 0,
            user_edited INTEGER DEFAULT 0,
            updated_at INTEGER NOT NULL
          );
          CREATE INDEX IF NOT EXISTS idx_media_hash ON media_files(partial_hash, size);
          CREATE INDEX IF NOT EXISTS idx_media_path ON media_files(file_path);

          CREATE TABLE IF NOT EXISTS tombstones (
            kind TEXT NOT NULL,
            item_key TEXT NOT NULL,
            deleted_at INTEGER NOT NULL,
            PRIMARY KEY (kind, item_key)
          );

          CREATE TABLE IF NOT EXISTS transfer_history (
            id TEXT PRIMARY KEY,
            source_label TEXT NOT NULL,
            target_label TEXT NOT NULL,
            source_info_json TEXT NOT NULL,
            target_info_json TEXT NOT NULL,
            total INTEGER NOT NULL,
            matched INTEGER NOT NULL,
            added INTEGER NOT NULL,
            skipped INTEGER NOT NULL,
            failed INTEGER NOT NULL,
            unmatched_json TEXT NOT NULL,
            created_at INTEGER NOT NULL,
            updated_at INTEGER NOT NULL
          );

          CREATE TABLE IF NOT EXISTS range_cache (
            cache_key TEXT PRIMARY KEY,
            file_name TEXT NOT NULL,
            total_size INTEGER NOT NULL,
            mime_type TEXT NOT NULL,
            etag TEXT NOT NULL,
            ranges_json TEXT NOT NULL,
            cached_bytes INTEGER NOT NULL,
            last_access_at INTEGER NOT NULL,
            expires_at INTEGER NOT NULL
          );
        `);
                this.db = db;
                return;
            }
        }
        catch (err) {
            console.warn('[LibraryDB] SQLite unavailable, using JSON fallback:', err);
        }
        this.loadFallback();
    }
    loadFallback() {
        try {
            if (node_fs_1.default.existsSync(this.fallbackPath)) {
                const parsed = JSON.parse(node_fs_1.default.readFileSync(this.fallbackPath, 'utf8'));
                this.fallbackState = { ...this.fallbackState, ...parsed };
            }
        }
        catch { /* ignore */ }
    }
    saveFallback() {
        try {
            node_fs_1.default.writeFileSync(this.fallbackPath, JSON.stringify(this.fallbackState), 'utf8');
        }
        catch { /* ignore */ }
    }
    isSqliteActive() {
        return this.db !== null;
    }
    getStats() {
        let dbBytes = 0;
        try {
            if (node_fs_1.default.existsSync(this.dbPath))
                dbBytes = node_fs_1.default.statSync(this.dbPath).size;
            else if (node_fs_1.default.existsSync(this.fallbackPath))
                dbBytes = node_fs_1.default.statSync(this.fallbackPath).size;
        }
        catch { /* ignore */ }
        if (!this.db) {
            return {
                engine: 'json',
                mediaCount: Object.keys(this.fallbackState.media).length,
                transferCount: this.fallbackState.transfers.length,
                tombstoneCount: Object.keys(this.fallbackState.tombstones).length,
                rangeCacheCount: Object.keys(this.fallbackState.rangeCache).length,
                dbBytes,
            };
        }
        const countOf = (table) => Number(this.db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get()?.c || 0);
        return {
            engine: 'sqlite',
            mediaCount: countOf('media_files'),
            transferCount: countOf('transfer_history'),
            tombstoneCount: countOf('tombstones'),
            rangeCacheCount: countOf('range_cache'),
            dbBytes,
        };
    }
    upsertMedia(rec) {
        if (!this.db) {
            this.fallbackState.media[rec.id] = rec;
            this.saveFallback();
            return;
        }
        this.db
            .prepare(`INSERT INTO media_files (
          id, source, file_origin, file_path, size, mtime_ms, partial_hash,
          codec, quality, quality_display, bitrate_kbps, sample_rate, bit_depth, duration_ms,
          title, artists, album, year, track_number, composer, lyricist, isrc,
          cover_hash, has_embedded_lyrics, tags_written, user_edited, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          file_origin=excluded.file_origin, file_path=excluded.file_path, size=excluded.size,
          mtime_ms=excluded.mtime_ms, partial_hash=excluded.partial_hash,
          codec=excluded.codec, quality=excluded.quality, quality_display=excluded.quality_display,
          bitrate_kbps=excluded.bitrate_kbps, sample_rate=excluded.sample_rate, bit_depth=excluded.bit_depth,
          duration_ms=excluded.duration_ms, title=excluded.title, artists=excluded.artists,
          album=excluded.album, year=excluded.year, track_number=excluded.track_number,
          composer=excluded.composer, lyricist=excluded.lyricist, isrc=excluded.isrc,
          cover_hash=excluded.cover_hash, has_embedded_lyrics=excluded.has_embedded_lyrics,
          tags_written=excluded.tags_written, user_edited=excluded.user_edited, updated_at=excluded.updated_at`)
            .run(rec.id, rec.source, rec.fileOrigin, rec.filePath, rec.size, rec.mtimeMs, rec.partialHash, rec.codec ?? null, rec.quality ?? null, rec.qualityDisplay ?? null, rec.bitrateKbps ?? null, rec.sampleRate ?? null, rec.bitDepth ?? null, rec.durationMs ?? null, rec.title ?? null, rec.artists ?? null, rec.album ?? null, rec.year ?? null, rec.trackNumber ?? null, rec.composer ?? null, rec.lyricist ?? null, rec.isrc ?? null, rec.coverHash ?? null, rec.hasEmbeddedLyrics ? 1 : 0, rec.tagsWritten ? 1 : 0, rec.userEdited ? 1 : 0, rec.updatedAt);
    }
    getMediaById(id) {
        if (!this.db)
            return this.fallbackState.media[id] || null;
        const row = this.db.prepare('SELECT * FROM media_files WHERE id = ?').get(id);
        return row ? this.mapMediaRow(row) : null;
    }
    findMediaByHash(partialHash, size) {
        if (!this.db) {
            return Object.values(this.fallbackState.media).filter((r) => r.partialHash === partialHash && r.size === size);
        }
        const rows = this.db.prepare('SELECT * FROM media_files WHERE partial_hash = ? AND size = ?').all(partialHash, size);
        return rows.map((r) => this.mapMediaRow(r));
    }
    mapMediaRow(r) {
        return {
            id: r.id,
            source: r.source,
            fileOrigin: r.file_origin,
            filePath: r.file_path,
            size: r.size,
            mtimeMs: r.mtime_ms,
            partialHash: r.partial_hash,
            codec: r.codec || undefined,
            quality: r.quality || undefined,
            qualityDisplay: r.quality_display || undefined,
            bitrateKbps: r.bitrate_kbps || undefined,
            sampleRate: r.sample_rate || undefined,
            bitDepth: r.bit_depth || undefined,
            durationMs: r.duration_ms || undefined,
            title: r.title || undefined,
            artists: r.artists || undefined,
            album: r.album || undefined,
            year: r.year || undefined,
            trackNumber: r.track_number || undefined,
            composer: r.composer || undefined,
            lyricist: r.lyricist || undefined,
            isrc: r.isrc || undefined,
            coverHash: r.cover_hash || undefined,
            hasEmbeddedLyrics: Boolean(r.has_embedded_lyrics),
            tagsWritten: Boolean(r.tags_written),
            userEdited: Boolean(r.user_edited),
            updatedAt: r.updated_at,
        };
    }
    // --- Tombstones (A15: LAN sync deletion safety) ---
    recordTombstone(kind, itemKey, deletedAt = Date.now()) {
        if (!this.db) {
            this.fallbackState.tombstones[`${kind}:${itemKey}`] = deletedAt;
            this.saveFallback();
            return;
        }
        this.db
            .prepare(`INSERT INTO tombstones (kind, item_key, deleted_at) VALUES (?, ?, ?)
         ON CONFLICT(kind, item_key) DO UPDATE SET deleted_at = excluded.deleted_at`)
            .run(kind, itemKey, deletedAt);
    }
    clearTombstone(kind, itemKey) {
        if (!this.db) {
            delete this.fallbackState.tombstones[`${kind}:${itemKey}`];
            this.saveFallback();
            return;
        }
        this.db.prepare('DELETE FROM tombstones WHERE kind = ? AND item_key = ?').run(kind, itemKey);
    }
    getTombstones(kind) {
        const out = {};
        if (!this.db) {
            const prefix = `${kind}:`;
            for (const [k, ts] of Object.entries(this.fallbackState.tombstones)) {
                if (k.startsWith(prefix))
                    out[k.slice(prefix.length)] = ts;
            }
            return out;
        }
        const rows = this.db.prepare('SELECT item_key, deleted_at FROM tombstones WHERE kind = ?').all(kind);
        for (const r of rows)
            out[r.item_key] = r.deleted_at;
        return out;
    }
    // --- Transfer History (C1) ---
    saveTransferRecord(entry) {
        if (!this.db) {
            this.fallbackState.transfers = [entry, ...this.fallbackState.transfers.filter((x) => x.id !== entry.id)].slice(0, 60);
            this.saveFallback();
            return;
        }
        this.db
            .prepare(`INSERT INTO transfer_history (
          id, source_label, target_label, source_info_json, target_info_json,
          total, matched, added, skipped, failed, unmatched_json, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          matched=excluded.matched, added=excluded.added, skipped=excluded.skipped,
          failed=excluded.failed, unmatched_json=excluded.unmatched_json, updated_at=excluded.updated_at`)
            .run(entry.id, entry.sourceLabel, entry.targetLabel, JSON.stringify(entry.sourceInfo || {}), JSON.stringify(entry.targetInfo || {}), entry.total, entry.matched, entry.added, entry.skipped, entry.failed, JSON.stringify(entry.unmatched || []), entry.createdAt, entry.updatedAt);
    }
    listTransferHistory(limit = 30) {
        if (!this.db)
            return this.fallbackState.transfers.slice(0, limit);
        const rows = this.db.prepare('SELECT * FROM transfer_history ORDER BY updated_at DESC LIMIT ?').all(limit);
        return rows.map((r) => ({
            id: r.id,
            sourceLabel: r.source_label,
            targetLabel: r.target_label,
            sourceInfo: JSON.parse(r.source_info_json || '{}'),
            targetInfo: JSON.parse(r.target_info_json || '{}'),
            total: r.total,
            matched: r.matched,
            added: r.added,
            skipped: r.skipped,
            failed: r.failed,
            unmatched: JSON.parse(r.unmatched_json || '[]'),
            createdAt: r.created_at,
            updatedAt: r.updated_at,
        }));
    }
    deleteTransferRecord(id) {
        if (!this.db) {
            this.fallbackState.transfers = this.fallbackState.transfers.filter((x) => x.id !== id);
            this.saveFallback();
            return;
        }
        this.db.prepare('DELETE FROM transfer_history WHERE id = ?').run(id);
    }
    // --- Range Cache Index (H4) ---
    getRangeCache(cacheKey) {
        if (!this.db)
            return this.fallbackState.rangeCache[cacheKey] || null;
        const r = this.db.prepare('SELECT * FROM range_cache WHERE cache_key = ?').get(cacheKey);
        if (!r)
            return null;
        return {
            cacheKey: r.cache_key,
            fileName: r.file_name,
            totalSize: r.total_size,
            mimeType: r.mime_type,
            etag: r.etag,
            ranges: JSON.parse(r.ranges_json || '[]'),
            cachedBytes: r.cached_bytes,
            lastAccessAt: r.last_access_at,
            expiresAt: r.expires_at,
        };
    }
    upsertRangeCache(rec) {
        if (!this.db) {
            this.fallbackState.rangeCache[rec.cacheKey] = rec;
            this.saveFallback();
            return;
        }
        this.db
            .prepare(`INSERT INTO range_cache (
          cache_key, file_name, total_size, mime_type, etag, ranges_json, cached_bytes, last_access_at, expires_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(cache_key) DO UPDATE SET
          total_size=excluded.total_size, mime_type=excluded.mime_type, etag=excluded.etag,
          ranges_json=excluded.ranges_json, cached_bytes=excluded.cached_bytes,
          last_access_at=excluded.last_access_at, expires_at=excluded.expires_at`)
            .run(rec.cacheKey, rec.fileName, rec.totalSize, rec.mimeType, rec.etag, JSON.stringify(rec.ranges), rec.cachedBytes, rec.lastAccessAt, rec.expiresAt);
    }
    listRangeCaches() {
        if (!this.db)
            return Object.values(this.fallbackState.rangeCache).sort((a, b) => a.lastAccessAt - b.lastAccessAt);
        const rows = this.db.prepare('SELECT * FROM range_cache ORDER BY last_access_at ASC').all();
        return rows.map((r) => ({
            cacheKey: r.cache_key,
            fileName: r.file_name,
            totalSize: r.total_size,
            mimeType: r.mime_type,
            etag: r.etag,
            ranges: JSON.parse(r.ranges_json || '[]'),
            cachedBytes: r.cached_bytes,
            lastAccessAt: r.last_access_at,
            expiresAt: r.expires_at,
        }));
    }
    deleteRangeCache(cacheKey) {
        if (!this.db) {
            delete this.fallbackState.rangeCache[cacheKey];
            this.saveFallback();
            return;
        }
        this.db.prepare('DELETE FROM range_cache WHERE cache_key = ?').run(cacheKey);
    }
    clearAllRangeCaches() {
        if (!this.db) {
            this.fallbackState.rangeCache = {};
            this.saveFallback();
            return;
        }
        this.db.exec('DELETE FROM range_cache');
    }
    close() {
        try {
            this.db?.close();
        }
        catch { /* ignore */ }
        this.db = null;
    }
}
exports.LibraryDatabase = LibraryDatabase;
