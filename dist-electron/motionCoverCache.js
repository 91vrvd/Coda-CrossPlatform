"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MotionCoverManager = exports.motionCoverSettings = void 0;
// SPDX-License-Identifier: AGPL-3.0-or-later
// Cover Flow Motion Cover Manager & Windows Metered Network Policy (H2).
// Disabled by default. Enforces Windows NetworkCostType (unrestricted vs metered/roaming),
// configurable disk cache quota (default 500 MB), LRU eviction, and safe cache-only fallback.
const node_crypto_1 = __importDefault(require("node:crypto"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const node_child_process_1 = require("node:child_process");
const motionCover_1 = require("./motionCover");
Object.defineProperty(exports, "motionCoverSettings", { enumerable: true, get: function () { return motionCover_1.motionCoverSettings; } });
class MotionCoverManager {
    dir;
    cachedCost = { value: 'unknown', at: 0 };
    inflight = new Map();
    constructor(userDataDir) {
        this.dir = node_path_1.default.join(userDataDir, 'motion-covers');
        node_fs_1.default.mkdirSync(this.dir, { recursive: true });
    }
    getCacheDir() {
        return this.dir;
    }
    async getWindowsNetworkCost() {
        const now = Date.now();
        if (now - this.cachedCost.at < 20_000)
            return this.cachedCost.value;
        if (process.platform !== 'win32')
            return 'unrestricted';
        const ps = `
      try {
        [Windows.Networking.Connectivity.NetworkInformation, Windows.Networking.Connectivity, ContentType = WindowsRuntime] | Out-Null
        $p = [Windows.Networking.Connectivity.NetworkInformation]::GetInternetConnectionProfile()
        if ($null -eq $p) { Write-Output 'offline'; exit 0 }
        $c = $p.GetConnectionCost()
        if ($c.Roaming) { Write-Output 'roaming'; exit 0 }
        if ($c.OverDataLimit -or $c.ApproachingDataLimit -or $c.BackgroundDataUsageRestricted -or $c.NetworkCostType -ne 'Unrestricted') {
          Write-Output 'metered'; exit 0
        }
        Write-Output 'unrestricted'
      } catch {
        Write-Output 'unknown'
      }
    `;
        const value = await new Promise((resolve) => {
            (0, node_child_process_1.execFile)('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', ps], { timeout: 2500, windowsHide: true }, (err, stdout) => {
                if (err)
                    return resolve('unknown');
                const txt = String(stdout || '').trim().toLowerCase();
                if (txt === 'unrestricted' || txt === 'metered' || txt === 'roaming' || txt === 'offline') {
                    resolve(txt);
                }
                else {
                    resolve('unknown');
                }
            });
        });
        this.cachedCost = { value, at: Date.now() };
        return value;
    }
    keyFor(title, artists, album = '') {
        const norm = (s) => s.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
        return node_crypto_1.default.createHash('sha1').update(`${norm(title)}|${norm(artists)}|${norm(album)}`).digest('hex');
    }
    getCacheStats() {
        let bytes = 0;
        let count = 0;
        try {
            for (const name of node_fs_1.default.readdirSync(this.dir)) {
                if (!name.endsWith('.mp4'))
                    continue;
                const st = node_fs_1.default.statSync(node_path_1.default.join(this.dir, name));
                if (st.isFile()) {
                    bytes += st.size;
                    count++;
                }
            }
        }
        catch { /* ignore */ }
        return { bytes, count, dir: this.dir };
    }
    clearCache() {
        let removed = 0;
        let freedBytes = 0;
        try {
            for (const name of node_fs_1.default.readdirSync(this.dir)) {
                const full = node_path_1.default.join(this.dir, name);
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
        return { removed, freedBytes };
    }
    enforceQuota(maxCacheMB) {
        const limitBytes = Math.max(100, maxCacheMB) * 1024 * 1024;
        try {
            const entries = node_fs_1.default
                .readdirSync(this.dir)
                .filter((f) => f.endsWith('.mp4'))
                .map((f) => {
                const full = node_path_1.default.join(this.dir, f);
                const st = node_fs_1.default.statSync(full);
                return { full, size: st.size, atimeMs: st.atimeMs || st.mtimeMs };
            })
                .sort((a, b) => a.atimeMs - b.atimeMs);
            let total = entries.reduce((sum, e) => sum + e.size, 0);
            for (const e of entries) {
                if (total <= limitBytes)
                    break;
                try {
                    node_fs_1.default.unlinkSync(e.full);
                    total -= e.size;
                }
                catch { /* ignore */ }
            }
        }
        catch { /* ignore */ }
    }
    async resolveMotionCover(query, opts) {
        if (!opts.enabled || opts.networkPolicy === 'off') {
            return { localPath: null, cached: false, blockedReason: 'disabled' };
        }
        const key = this.keyFor(query.title, query.artists, query.album || '');
        const dest = node_path_1.default.join(this.dir, `${key}.mp4`);
        if (node_fs_1.default.existsSync(dest)) {
            try {
                const now = new Date();
                node_fs_1.default.utimesSync(dest, now, now);
            }
            catch { /* ignore */ }
            return { localPath: dest, cached: true };
        }
        if (opts.networkPolicy === 'cache_only') {
            return { localPath: null, cached: false, blockedReason: 'cache_only' };
        }
        const cost = await this.getWindowsNetworkCost();
        if (cost === 'offline')
            return { localPath: null, cached: false, blockedReason: 'offline', networkCost: cost };
        if (opts.networkPolicy === 'unrestricted_only' && cost !== 'unrestricted') {
            // Conservative policy: metered, roaming, OR unknown -> cache-only!
            return { localPath: null, cached: false, blockedReason: 'metered_or_unknown', networkCost: cost };
        }
        // Only download explicit verified MP4 motion cover URLs (never scrape arbitrary untrusted hosts)
        const videoUrl = query.explicitVideoUrl;
        if (!videoUrl || !/^https:\/\/[a-z0-9.-]+\//i.test(videoUrl)) {
            return { localPath: null, cached: false, blockedReason: 'no_source', networkCost: cost };
        }
        if (this.inflight.has(key)) {
            const p = await this.inflight.get(key);
            return { localPath: p, cached: false, networkCost: cost };
        }
        const task = (async () => {
            const tmp = `${dest}.${node_crypto_1.default.randomUUID().slice(0, 8)}.part`;
            try {
                const resp = await fetch(videoUrl, { signal: AbortSignal.timeout(15_000) });
                if (!resp.ok)
                    return null;
                const ct = (resp.headers.get('content-type') || '').toLowerCase();
                if (!ct.includes('video/mp4') && !ct.includes('application/octet-stream'))
                    return null;
                const cl = parseInt(resp.headers.get('content-length') || '0', 10);
                if (cl > 25 * 1024 * 1024)
                    return null; // safety cap 25 MB per motion cover
                const buf = Buffer.from(await resp.arrayBuffer());
                if (buf.length < 1024 || buf.length > 25 * 1024 * 1024)
                    return null;
                if (buf.toString('ascii', 4, 8) !== 'ftyp')
                    return null;
                node_fs_1.default.writeFileSync(tmp, buf);
                node_fs_1.default.renameSync(tmp, dest);
                this.enforceQuota(opts.maxCacheMB);
                return dest;
            }
            catch {
                return null;
            }
            finally {
                if (node_fs_1.default.existsSync(tmp)) {
                    try {
                        node_fs_1.default.unlinkSync(tmp);
                    }
                    catch { /* ignore */ }
                }
                this.inflight.delete(key);
            }
        })();
        this.inflight.set(key, task);
        const saved = await task;
        return { localPath: saved, cached: false, networkCost: cost };
    }
}
exports.MotionCoverManager = MotionCoverManager;
