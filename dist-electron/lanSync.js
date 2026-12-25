"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LanSyncService = void 0;
// SPDX-License-Identifier: AGPL-3.0-or-later
// Coda Studio LAN One-Click Sync Service (HTTP REST API + Built-in Web Console + UDP Auto-Discovery).
// Designed for seamless cross-platform sync across Windows, macOS, iOS, Android, and Web browsers on the same Wi-Fi.
const node_crypto_1 = __importDefault(require("node:crypto"));
const node_dgram_1 = __importDefault(require("node:dgram"));
const node_http_1 = __importDefault(require("node:http"));
const node_os_1 = __importDefault(require("node:os"));
const DISCOVERY_PORT = 45873;
const PROTOCOL_VERSION = 1;
function pickBestLanIPv4() {
    const nets = node_os_1.default.networkInterfaces();
    const candidates = [];
    for (const [name, list] of Object.entries(nets)) {
        if (!list)
            continue;
        const lname = name.toLowerCase();
        for (const addr of list) {
            if (addr.family !== 'IPv4' || addr.internal)
                continue;
            let score = 50;
            if (/wi-?fi|wlan|wireless|ethernet|以太网/i.test(lname))
                score += 30;
            if (/vethernet|wsl|hyper-v|virtual|vmware|vbox|docker|tailscale|zerotier|loopback/i.test(lname))
                score -= 40;
            if (addr.address.startsWith('192.168.'))
                score += 20;
            else if (addr.address.startsWith('10.'))
                score += 12;
            else if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(addr.address))
                score += 8;
            candidates.push({ ip: addr.address, score });
        }
    }
    candidates.sort((a, b) => b.score - a.score);
    return candidates[0]?.ip || '127.0.0.1';
}
function readJsonBody(req, maxBytes = 25 * 1024 * 1024) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        let total = 0;
        req.on('data', (chunk) => {
            total += chunk.length;
            if (total > maxBytes) {
                reject(new Error('请求体过大'));
                req.destroy();
                return;
            }
            chunks.push(chunk);
        });
        req.on('end', () => {
            try {
                const text = Buffer.concat(chunks).toString('utf8');
                resolve(text ? JSON.parse(text) : {});
            }
            catch {
                reject(new Error('JSON 格式无效'));
            }
        });
        req.on('error', reject);
    });
}
function buildWebConsoleHtml(deviceName) {
    return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Coda Studio 局域网同步</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;display:grid;place-items:center;padding:20px;background:radial-gradient(circle at 20% 10%,#2a1426,#0e1118 65%);color:#f5f6fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC',sans-serif}
  .card{width:100%;max-width:460px;padding:26px;border-radius:26px;background:rgba(255,255,255,0.08);backdrop-filter:blur(26px);border:1px solid rgba(255,255,255,0.16);box-shadow:0 24px 60px rgba(0,0,0,0.45)}
  h1{margin:0 0 6px;font-size:22px}
  p{margin:0 0 18px;font-size:13px;opacity:.72;line-height:1.55}
  .row{display:flex;gap:10px;margin-bottom:14px}
  input{flex:1;padding:12px 14px;border-radius:14px;border:1px solid rgba(255,255,255,0.16);background:rgba(255,255,255,0.09);color:#fff;font-size:18px;letter-spacing:6px;text-align:center;outline:none}
  input:focus{border-color:#fa243c}
  button{padding:12px 18px;border-radius:14px;border:none;background:#fa243c;color:#fff;font-size:14px;font-weight:700;cursor:pointer;transition:transform .12s,filter .15s}
  button:hover{filter:brightness(1.08)}
  button:active{transform:scale(.97)}
  button.sec{background:rgba(255,255,255,0.14)}
  .actions{display:none;flex-direction:column;gap:10px;margin-top:16px}
  .status{margin-top:14px;font-size:13px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,0.08);display:none}
</style>
</head>
<body>
  <div class="card">
    <h1>Coda Studio 局域网同步</h1>
    <p>设备：${deviceName.replace(/</g, '&lt;')}。输入 6 位一次性配对码，并在电脑端确认。仅在可信网络使用。同步范围为歌曲、歌单、历史和预设，不含登录凭据或脚本。</p>
    <div class="row">
      <input id="code" maxlength="6" placeholder="6位配对码" inputmode="numeric" />
      <button id="pairBtn">验证配对</button>
    </div>
    <div class="actions" id="actions">
      <button id="dlBtn">⬇ 一键下载全部同步数据包 (.json)</button>
      <button class="sec" id="upBtn">⬆ 从本地 .json 数据包推送同步到此电脑</button>
      <input type="file" id="fileInput" accept=".json,application/json" style="display:none" />
    </div>
    <div class="status" id="status"></div>
  </div>
<script>
let token = '';
const $ = (id) => document.getElementById(id);
const setStatus = (t) => { const el=$('status'); el.style.display='block'; el.textContent=t; };
$('pairBtn').onclick = async () => {
  const code = $('code').value.trim();
  const r = await fetch('/api/pair', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ code }) });
  const j = await r.json();
  if (!r.ok || !j.token) { setStatus('❌ ' + (j.error || '配对码错误')); return; }
  token = j.token;
  $('actions').style.display = 'flex';
  setStatus('✅ 配对成功，现在可以导出或推送同步数据');
};
$('dlBtn').onclick = async () => {
  const r = await fetch('/api/sync/bundle', { headers:{ Authorization: 'Bearer ' + token } });
  const blob = await r.blob();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'coda-studio-sync-' + new Date().toISOString().slice(0,10) + '.json';
  a.click();
  setStatus('✅ 同步数据包已下载');
};
$('upBtn').onclick = () => $('fileInput').click();
$('fileInput').onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const text = await file.text();
  const r = await fetch('/api/sync/bundle', {
    method:'POST',
    headers:{ 'Content-Type':'application/json', Authorization: 'Bearer ' + token },
    body: text
  });
  const j = await r.json();
  setStatus(r.ok ? '✅ 推送合并成功：' + (j.summary || '已完成') : '❌ ' + (j.error || '导入失败'));
};
</script>
</body>
</html>`;
}
class LanSyncService {
    storage;
    confirmPair;
    onDataSynced;
    server = null;
    udpSocket = null;
    beaconTimer = null;
    host = '127.0.0.1';
    port = 0;
    pairingCode = '';
    activeTokens = new Map();
    attempts = 0;
    expires = 0;
    pairing = false;
    rotateCode() {
        const last = this.pairingCode;
        do {
            this.pairingCode = String(node_crypto_1.default.randomInt(100000, 1000000));
        } while (this.pairingCode === last);
        this.attempts = 0;
        this.expires = Date.now() + 120000;
        for (const [token, until] of this.activeTokens)
            if (until <= Date.now())
                this.activeTokens.delete(token);
    }
    lastSyncAt = null;
    lastSyncSummary = '';
    deviceName = node_os_1.default.hostname() || 'Coda-Windows';
    constructor(storage, confirmPair, onDataSynced) {
        this.storage = storage;
        this.confirmPair = confirmPair;
        this.onDataSynced = onDataSynced;
    }
    getStatus() {
        if (this.server && !this.pairing && Date.now() >= this.expires)
            this.rotateCode();
        return {
            running: Boolean(this.server && this.port > 0),
            url: this.port > 0 ? `http://${this.host}:${this.port}` : '',
            host: this.host,
            port: this.port,
            pairingCode: this.pairingCode,
            deviceName: this.deviceName,
            lastSyncAt: this.lastSyncAt,
            lastSyncSummary: this.lastSyncSummary,
        };
    }
    buildFullBundle() {
        return {
            codaSyncProtocol: PROTOCOL_VERSION,
            exportedAt: Date.now(),
            deviceName: this.deviceName,
            platform: 'windows',
            data: this.storage.exportSyncPayload(),
        };
    }
    async applyIncomingBundle(bundle) {
        const payload = bundle?.data || bundle;
        if (!payload || typeof payload !== 'object') {
            throw new Error('同步数据包格式无效');
        }
        const merged = this.storage.mergeSyncPayload(payload);
        const parts = [
            `喜欢 ${merged.likedMerged}`,
            `歌单 ${merged.playlistsMerged}`,
            `预设 ${merged.presetsMerged}`,
        ].filter(Boolean);
        const summary = `已合并：${parts.join(' · ')}`;
        this.lastSyncAt = Date.now();
        this.lastSyncSummary = summary;
        this.onDataSynced(summary);
        return summary;
    }
    async startServer() {
        if (this.server)
            return this.getStatus();
        this.host = pickBestLanIPv4();
        this.rotateCode();
        this.activeTokens.clear();
        this.server = node_http_1.default.createServer((req, res) => {
            void this.handleHttp(req, res);
        });
        await new Promise((resolve, reject) => {
            this.server.once('error', reject);
            this.server.listen(0, this.host, () => {
                const addr = this.server.address();
                if (addr && typeof addr === 'object')
                    this.port = addr.port;
                resolve();
            });
        });
        // Broadcast UDP discovery beacon every 2 seconds on LAN
        try {
            const sock = node_dgram_1.default.createSocket({ type: 'udp4', reuseAddr: true });
            sock.on('error', () => { });
            sock.bind(() => {
                try {
                    sock.setBroadcast(true);
                }
                catch { /* ignore */ }
            });
            this.udpSocket = sock;
            const sendBeacon = () => {
                if (!this.udpSocket || !this.port)
                    return;
                const msg = Buffer.from(JSON.stringify({
                    service: 'coda-studio-lan-sync',
                    version: PROTOCOL_VERSION,
                    deviceName: this.deviceName,
                    platform: 'windows',
                    host: this.host,
                    port: this.port,
                }));
                try {
                    this.udpSocket.send(msg, 0, msg.length, DISCOVERY_PORT, '255.255.255.255');
                }
                catch { /* ignore */ }
            };
            sendBeacon();
            this.beaconTimer = setInterval(sendBeacon, 2000);
        }
        catch { /* UDP broadcast optional */ }
        return this.getStatus();
    }
    stopServer() {
        if (this.beaconTimer) {
            clearInterval(this.beaconTimer);
            this.beaconTimer = null;
        }
        if (this.udpSocket) {
            try {
                this.udpSocket.close();
            }
            catch { /* ignore */ }
            this.udpSocket = null;
        }
        if (this.server) {
            try {
                this.server.close();
            }
            catch { /* ignore */ }
            this.server = null;
        }
        this.port = 0;
        this.pairingCode = '';
        this.activeTokens.clear();
        return this.getStatus();
    }
    async handleHttp(req, res) {
        const cors = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
        if (req.headers.host !== this.host + ':' + this.port ||
            (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host)) {
            res.writeHead(403, cors);
            res.end();
            return;
        }
        const pathname = (req.url || '/').split('?')[0];
        try {
            if (pathname === '/' && req.method === 'GET') {
                res.writeHead(200, { ...cors, 'Content-Type': 'text/html; charset=utf-8' });
                res.end(buildWebConsoleHtml(this.deviceName));
                return;
            }
            if (pathname === '/api/info' && req.method === 'GET') {
                res.writeHead(200, { ...cors, 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({
                    service: 'coda-studio-lan-sync',
                    version: PROTOCOL_VERSION,
                    deviceName: this.deviceName,
                    platform: 'windows',
                }));
                return;
            }
            if (pathname === '/api/pair' && req.method === 'POST') {
                const body = await readJsonBody(req, 1024);
                if (!this.server || this.pairing || !this.pairingCode || Date.now() >= this.expires ||
                    String(body?.code || '').trim() !== this.pairingCode) {
                    if (this.server && !this.pairing && (++this.attempts >= 5 || Date.now() >= this.expires))
                        this.rotateCode();
                    res.writeHead(401, { ...cors, 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: '配对码错误或已更新，请核对电脑端' }));
                    return;
                }
                this.pairing = true;
                const server = this.server;
                const deadline = this.expires;
                this.rotateCode();
                let approved = false;
                try {
                    approved = await this.confirmPair(req.socket.remoteAddress || '局域网设备');
                }
                finally {
                    this.pairing = false;
                }
                if (server !== this.server || !approved || Date.now() >= deadline) {
                    res.writeHead(403, cors);
                    res.end(JSON.stringify({ error: '配对未获确认或已过期' }));
                    return;
                }
                const token = node_crypto_1.default.randomBytes(24).toString('hex');
                this.activeTokens.set(token, Date.now() + 300000);
                res.writeHead(200, { ...cors, 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ token, deviceName: this.deviceName, version: PROTOCOL_VERSION }));
                return;
            }
            // Authenticated sync routes
            const auth = String(req.headers.authorization || '');
            const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
            if (!token || (this.activeTokens.get(token) || 0) <= Date.now()) {
                res.writeHead(401, { ...cors, 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ error: '未配对或配对已失效' }));
                return;
            }
            if (pathname === '/api/sync/bundle' && req.method === 'GET') {
                const bundle = this.buildFullBundle();
                this.lastSyncAt = Date.now();
                this.lastSyncSummary = '已向其他设备发送同步数据包';
                res.writeHead(200, { ...cors, 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify(bundle));
                return;
            }
            if (pathname === '/api/sync/bundle' && req.method === 'POST') {
                const incoming = await readJsonBody(req);
                if ((this.activeTokens.get(token) || 0) <= Date.now()) {
                    res.writeHead(403);
                    res.end();
                    return;
                }
                const summary = await this.applyIncomingBundle(incoming);
                res.writeHead(200, { ...cors, 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ ok: true, summary }));
                return;
            }
            res.writeHead(404, cors);
            res.end('Not found');
        }
        catch (err) {
            res.writeHead(500, { ...cors, 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ error: err?.message || String(err) }));
        }
    }
    async discoverPeers(durationMs = 2600) {
        const found = new Map();
        await new Promise((resolve) => {
            let sock = null;
            const done = () => {
                if (sock) {
                    try {
                        sock.close();
                    }
                    catch { /* ignore */ }
                    sock = null;
                }
                resolve();
            };
            try {
                sock = node_dgram_1.default.createSocket({ type: 'udp4', reuseAddr: true });
                sock.on('message', (msg, rinfo) => {
                    try {
                        const parsed = JSON.parse(msg.toString('utf8'));
                        if (parsed?.service !== 'coda-studio-lan-sync' || !parsed.port)
                            return;
                        const host = rinfo.address;
                        // Ignore self
                        if (host === this.host && Number(parsed.port) === this.port)
                            return;
                        const url = `http://${host}:${parsed.port}`;
                        found.set(url, {
                            deviceName: String(parsed.deviceName || host),
                            platform: String(parsed.platform || 'unknown'),
                            host,
                            port: Number(parsed.port),
                            url,
                            seenAt: Date.now(),
                        });
                    }
                    catch { /* ignore */ }
                });
                sock.on('error', () => done());
                sock.bind(DISCOVERY_PORT, () => {
                    setTimeout(done, durationMs);
                });
            }
            catch {
                done();
            }
        });
        return Array.from(found.values());
    }
    async syncWithPeer(opts) {
        const base = opts.url.trim().replace(/\/+$/, '');
        const endpoint = new URL(base);
        if (!/^https?:$/.test(endpoint.protocol) || !endpoint.port || endpoint.pathname !== '/' ||
            endpoint.username || endpoint.password || endpoint.hash || endpoint.search ||
            !/^(?:192\.168\.|10\.|172\.(?:1[6-9]|2\d|3[01])\.|127\.)\d+(?:\.\d+){1,2}$/.test(endpoint.hostname) ||
            !/^\d{6}$/.test(opts.code.trim()))
            throw new Error('请填写局域网 IPv4 地址、端口和 6 位配对码');
        const pairResp = await fetch(`${base}/api/pair`, {
            signal: AbortSignal.timeout(120000), redirect: 'error',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: opts.code.trim() }),
        });
        const pairJson = await pairResp.json().catch(() => ({}));
        if (!pairResp.ok || !pairJson?.token) {
            throw new Error(pairJson?.error || `配对失败 (HTTP ${pairResp.status})`);
        }
        const headers = {
            Authorization: `Bearer ${pairJson.token}`,
            'Content-Type': 'application/json',
        };
        const msgs = [];
        if (opts.direction === 'pull' || opts.direction === 'both') {
            const pullResp = await fetch(`${base}/api/sync/bundle`, { headers, redirect: 'error', signal: AbortSignal.timeout(30000) });
            if (!pullResp.ok)
                throw new Error(`拉取数据失败 (HTTP ${pullResp.status})`);
            const remoteBundle = await pullResp.json();
            const s = await this.applyIncomingBundle(remoteBundle);
            msgs.push(`拉取：${s}`);
        }
        if (opts.direction === 'push' || opts.direction === 'both') {
            const localBundle = this.buildFullBundle();
            const pushResp = await fetch(`${base}/api/sync/bundle`, {
                redirect: 'error', signal: AbortSignal.timeout(30000),
                method: 'POST',
                headers,
                body: JSON.stringify(localBundle),
            });
            const pushJson = await pushResp.json().catch(() => ({}));
            if (!pushResp.ok)
                throw new Error(pushJson?.error || `推送数据失败 (HTTP ${pushResp.status})`);
            msgs.push(`推送：${pushJson.summary || '成功'}`);
        }
        return { ok: true, summary: msgs.join(' ｜ ') };
    }
}
exports.LanSyncService = LanSyncService;
