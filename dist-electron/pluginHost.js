"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PluginHostManager = void 0;
// SPDX-License-Identifier: AGPL-3.0-or-later
// Coda Plugin SDK v1 Host Runtime for Windows (Node.js + Electron).
const node_crypto_1 = __importDefault(require("node:crypto"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const node_vm_1 = __importDefault(require("node:vm"));
const node_zlib_1 = __importDefault(require("node:zlib"));
const adm_zip_1 = __importDefault(require("adm-zip"));
const node_async_hooks_1 = require("node:async_hooks");
const youtubeSession_1 = require("./youtubeSession");
const electron_1 = require("electron");
const decrypt_1 = require("./decrypt");
class CodaSourceError extends Error {
    code;
    details;
    constructor(code, message, details) {
        super(message || code);
        this.name = 'CodaSourceError';
        this.code = String(code || 'unknown');
        if (details !== undefined)
            this.details = details;
    }
}
// ============================================================================
// Byte & Crypto Helpers
// ============================================================================
function toBuffer(input) {
    if (input == null)
        return Buffer.alloc(0);
    if (Buffer.isBuffer(input))
        return input;
    if (input instanceof Uint8Array)
        return Buffer.from(input.buffer, input.byteOffset, input.byteLength);
    if (input instanceof ArrayBuffer)
        return Buffer.from(input);
    if (ArrayBuffer.isView(input))
        return Buffer.from(input.buffer, input.byteOffset, input.byteLength);
    if (typeof input === 'string')
        return Buffer.from(input, 'utf8');
    if (Array.isArray(input))
        return Buffer.from(input);
    if (typeof input === 'object') {
        const o = input;
        if (typeof o.base64 === 'string')
            return Buffer.from(o.base64, 'base64');
        if (typeof o.hex === 'string')
            return Buffer.from(o.hex, 'hex');
    }
    return Buffer.from(String(input), 'utf8');
}
function formatOutput(buf, encoding) {
    switch (encoding) {
        case 'hex':
            return buf.toString('hex');
        case 'base64':
            return buf.toString('base64');
        case 'utf8':
            return buf.toString('utf8');
        default:
            return new Uint8Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
    }
}
function modPow(base, exp, mod) {
    let result = 1n;
    let b = base % mod;
    let e = exp;
    while (e > 0n) {
        if (e & 1n)
            result = (result * b) % mod;
        e >>= 1n;
        b = (b * b) % mod;
    }
    return result;
}
function normalizeRsaKey(publicKey) {
    const trimmed = publicKey.trim();
    // Bare hex modulus (e.g. NetEase weapi)
    const hexCandidate = trimmed.replace(/^0x/i, '');
    if (hexCandidate.length >= 32 && /^[0-9a-fA-F]+$/.test(hexCandidate)) {
        const cleanHex = hexCandidate.length % 2 === 1 ? '0' + hexCandidate : hexCandidate;
        const modBuf = Buffer.from(cleanHex, 'hex');
        const mod = BigInt('0x' + cleanHex);
        return { modulus: mod, exponent: 65537n, keySizeBytes: modBuf.length };
    }
    let pem = trimmed;
    if (!pem.includes('-----BEGIN')) {
        // Raw base64 DER (e.g. QQ Music QIMEI_RSA_DER_B64)
        const body = pem.replace(/\s+/g, '');
        const wrapped = body.match(/.{1,64}/g)?.join('\n') || body;
        // Try SubjectPublicKeyInfo first, fallback to PKCS#1 RSA PUBLIC KEY
        pem = `-----BEGIN PUBLIC KEY-----\n${wrapped}\n-----END PUBLIC KEY-----`;
        try {
            const keyObj = node_crypto_1.default.createPublicKey(pem);
            const jwk = keyObj.export({ format: 'jwk' });
            const nBuf = Buffer.from(jwk.n, 'base64url');
            const eBuf = Buffer.from(jwk.e, 'base64url');
            return {
                pem,
                modulus: BigInt('0x' + nBuf.toString('hex')),
                exponent: BigInt('0x' + eBuf.toString('hex')),
                keySizeBytes: nBuf.length,
            };
        }
        catch {
            pem = `-----BEGIN RSA PUBLIC KEY-----\n${wrapped}\n-----END RSA PUBLIC KEY-----`;
        }
    }
    const keyObj = node_crypto_1.default.createPublicKey(pem);
    const jwk = keyObj.export({ format: 'jwk' });
    const nBuf = Buffer.from(jwk.n, 'base64url');
    const eBuf = Buffer.from(jwk.e, 'base64url');
    return {
        pem: keyObj.export({ type: 'spki', format: 'pem' }).toString(),
        modulus: BigInt('0x' + nBuf.toString('hex')),
        exponent: BigInt('0x' + eBuf.toString('hex')),
        keySizeBytes: nBuf.length,
    };
}
function rsaEncrypt(data, publicKey, options) {
    const input = toBuffer(data);
    const padding = (options?.padding || 'pkcs1').toLowerCase();
    const parsed = normalizeRsaKey(publicKey);
    if (padding === 'none' || padding === 'raw') {
        if (!parsed.modulus || !parsed.exponent || !parsed.keySizeBytes) {
            throw new CodaSourceError('crypto', 'Invalid RSA modulus');
        }
        const keySize = parsed.keySizeBytes;
        const padded = Buffer.alloc(keySize, 0);
        const slice = input.length > keySize ? input.subarray(input.length - keySize) : input;
        slice.copy(padded, keySize - slice.length);
        const m = BigInt('0x' + (padded.toString('hex') || '00'));
        const c = modPow(m, parsed.exponent, parsed.modulus);
        const hexOut = c.toString(16).padStart(keySize * 2, '0');
        const outBuf = Buffer.from(hexOut, 'hex');
        return formatOutput(outBuf, options?.output || 'bytes');
    }
    if (!parsed.pem)
        throw new CodaSourceError('crypto', 'RSA PEM key required for padded encryption');
    let padConst = node_crypto_1.default.constants.RSA_PKCS1_PADDING;
    let oaepHash;
    if (padding === 'oaep' || padding === 'oaep-sha1') {
        padConst = node_crypto_1.default.constants.RSA_PKCS1_OAEP_PADDING;
        oaepHash = 'sha1';
    }
    else if (padding === 'oaep-sha256') {
        padConst = node_crypto_1.default.constants.RSA_PKCS1_OAEP_PADDING;
        oaepHash = 'sha256';
    }
    const encrypted = node_crypto_1.default.publicEncrypt({
        key: parsed.pem,
        padding: padConst,
        ...(oaepHash ? { oaepHash } : {}),
    }, input);
    return formatOutput(encrypted, options?.output || 'bytes');
}
function symmetricCipher(algorithm, encrypt, data, keyInput, options) {
    const input = toBuffer(data);
    const key = toBuffer(keyInput);
    const mode = (options?.mode || 'cbc').toLowerCase();
    const autoPad = options?.padding !== false && options?.padding !== 'none';
    if (mode === 'gcm') {
        if (algorithm !== 'aes')
            throw new CodaSourceError('crypto', 'GCM requires AES');
        const bits = key.length * 8;
        const alg = `aes-${bits}-gcm`;
        const iv = toBuffer(options?.iv);
        const aad = options?.aad != null ? toBuffer(options.aad) : undefined;
        if (encrypt) {
            const cipher = node_crypto_1.default.createCipheriv(alg, key, iv);
            if (aad && aad.length)
                cipher.setAAD(aad);
            const out = Buffer.concat([cipher.update(input), cipher.final(), cipher.getAuthTag()]);
            return formatOutput(out, options?.output || 'bytes');
        }
        else {
            let body = input;
            let tag;
            if (options?.tag != null) {
                tag = toBuffer(options.tag);
            }
            else {
                tag = input.subarray(input.length - 16);
                body = input.subarray(0, input.length - 16);
            }
            const decipher = node_crypto_1.default.createDecipheriv(alg, key, iv);
            if (aad && aad.length)
                decipher.setAAD(aad);
            decipher.setAuthTag(tag);
            const out = Buffer.concat([decipher.update(body), decipher.final()]);
            return formatOutput(out, options?.output || 'bytes');
        }
    }
    let nodeAlg = '';
    let blockSize = 16;
    if (algorithm === 'aes') {
        const bits = key.length * 8;
        if (![128, 192, 256].includes(bits))
            throw new CodaSourceError('crypto', `Invalid AES key length ${key.length}`);
        nodeAlg = `aes-${bits}-${mode}`;
        blockSize = 16;
    }
    else if (algorithm === 'des') {
        nodeAlg = `des-${mode}`;
        blockSize = 8;
    }
    else {
        nodeAlg = `des-ede3-${mode}`;
        blockSize = 8;
    }
    const iv = mode === 'ecb' ? null : options?.iv != null ? toBuffer(options.iv) : Buffer.alloc(blockSize, 0);
    if (encrypt) {
        const cipher = node_crypto_1.default.createCipheriv(nodeAlg, key, iv);
        if (mode !== 'ctr')
            cipher.setAutoPadding(autoPad);
        const out = Buffer.concat([cipher.update(input), cipher.final()]);
        return formatOutput(out, options?.output || 'bytes');
    }
    else {
        const decipher = node_crypto_1.default.createDecipheriv(nodeAlg, key, iv);
        if (mode !== 'ctr')
            decipher.setAutoPadding(autoPad);
        const out = Buffer.concat([decipher.update(input), decipher.final()]);
        return formatOutput(out, options?.output || 'bytes');
    }
}
function decodeTextWithCharset(buf, label = 'utf-8') {
    const norm = label.trim().toLowerCase();
    try {
        return new TextDecoder(norm).decode(buf);
    }
    catch {
        if (norm === 'latin1' || norm === 'iso-8859-1')
            return buf.toString('latin1');
        return buf.toString('utf8');
    }
}
// ============================================================================
// Cookie Jar (per plugin)
// ============================================================================
class PluginCookieJar {
    cookies = [];
    matchDomain(cookieDomain, requestHost) {
        const cd = cookieDomain.toLowerCase().replace(/^\./, '');
        const rh = requestHost.toLowerCase();
        return rh === cd || rh.endsWith('.' + cd);
    }
    list(domain) {
        const now = Date.now();
        this.cookies = this.cookies.filter((c) => !c.expires || c.expires > now);
        if (!domain)
            return this.cookies.map((c) => ({ ...c }));
        return this.cookies.filter((c) => this.matchDomain(c.domain, domain)).map((c) => ({ ...c }));
    }
    get(name, domain) {
        const matches = this.list(domain);
        const found = matches.find((c) => c.name === name);
        return found ? { ...found } : null;
    }
    set(cookie) {
        const domain = (cookie.domain || '').toLowerCase().replace(/^\./, '');
        const pathVal = cookie.path || '/';
        const idx = this.cookies.findIndex((c) => c.name === cookie.name && c.domain.toLowerCase().replace(/^\./, '') === domain && (c.path || '/') === pathVal);
        const entry = {
            name: String(cookie.name),
            value: String(cookie.value),
            domain,
            path: pathVal,
            ...(cookie.expires ? { expires: cookie.expires } : {}),
        };
        if (idx >= 0)
            this.cookies[idx] = entry;
        else
            this.cookies.push(entry);
    }
    remove(name, domain) {
        if (!name && !domain) {
            this.cookies = [];
            return;
        }
        this.cookies = this.cookies.filter((c) => {
            const nameMatch = !name || c.name === name;
            const domMatch = !domain || this.matchDomain(c.domain, domain);
            return !(nameMatch && domMatch);
        });
    }
    clear() {
        this.cookies = [];
    }
    headerForUrl(urlStr) {
        try {
            const u = new URL(urlStr);
            const matched = this.list(u.hostname).filter((c) => u.pathname.startsWith(c.path || '/'));
            return matched.map((c) => `${c.name}=${c.value}`).join('; ');
        }
        catch {
            return '';
        }
    }
    ingestSetCookies(urlStr, setCookies) {
        let defaultHost = '';
        try {
            defaultHost = new URL(urlStr).hostname;
        }
        catch {
            return;
        }
        for (const raw of setCookies) {
            const parts = raw.split(';').map((p) => p.trim());
            if (!parts.length)
                continue;
            const eq = parts[0].indexOf('=');
            if (eq <= 0)
                continue;
            const name = parts[0].slice(0, eq).trim();
            const value = parts[0].slice(eq + 1).trim();
            let domain = defaultHost;
            let pathVal = '/';
            let expires;
            for (let i = 1; i < parts.length; i++) {
                const p = parts[i];
                const peq = p.indexOf('=');
                const k = (peq >= 0 ? p.slice(0, peq) : p).trim().toLowerCase();
                const v = peq >= 0 ? p.slice(peq + 1).trim() : '';
                if (k === 'domain' && v)
                    domain = v.replace(/^\./, '');
                else if (k === 'path' && v)
                    pathVal = v;
                else if (k === 'max-age') {
                    const sec = parseInt(v, 10);
                    if (Number.isFinite(sec))
                        expires = Date.now() + sec * 1000;
                }
                else if (k === 'expires' && !expires) {
                    const ts = Date.parse(v);
                    if (Number.isFinite(ts))
                        expires = ts;
                }
            }
            if (expires && expires <= Date.now()) {
                this.remove(name, domain);
            }
            else {
                this.set({ name, value, domain, path: pathVal, expires });
            }
        }
    }
}
function describeSourceDef(def) {
    const capabilities = {};
    const caps = def?.capabilities || {};
    for (const id of Object.keys(caps)) {
        const cap = caps[id];
        if (!cap || typeof cap !== 'object')
            continue;
        const members = [];
        const values = {};
        for (const name of Object.keys(cap)) {
            const val = cap[name];
            if (typeof val === 'function')
                members.push(name);
            else if (val !== undefined) {
                try {
                    values[name] = JSON.parse(JSON.stringify(val));
                }
                catch {
                    // ignore non-serializable
                }
            }
        }
        capabilities[id] = { members, values };
    }
    return { capabilities };
}
function isHostAllowed(hostname, patterns) {
    if (!patterns || patterns.length === 0)
        return true;
    const host = hostname.toLowerCase();
    for (const raw of patterns) {
        const p = raw.trim().toLowerCase();
        if (p === '*' || p === host)
            return true;
        if (p.startsWith('*.')) {
            const base = p.slice(2);
            if (host === base || host.endsWith('.' + base))
                return true;
        }
    }
    return false;
}
// ============================================================================
// PluginHostManager
// ============================================================================
function pluginDirectory(root, id) {
    if (typeof id !== 'string' || !/^[a-zA-Z0-9_-][a-zA-Z0-9._-]{0,127}$/.test(id) ||
        id.endsWith('.') || /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(id))
        throw new Error('插件标识无效');
    const dir = node_path_1.default.resolve(root, id);
    if (node_path_1.default.dirname(dir) !== node_path_1.default.resolve(root) || (node_fs_1.default.existsSync(dir) && node_fs_1.default.lstatSync(dir).isSymbolicLink())) {
        throw new Error('插件目录超出允许范围');
    }
    return dir;
}
function pluginFile(dir, name) {
    if (typeof name !== 'string' || !name || /[\0:]/.test(name) || node_path_1.default.isAbsolute(name) ||
        name.split(/[\\/]/).includes('..'))
        throw new Error('无效的插件文件名');
    const file = node_path_1.default.resolve(dir, name);
    if (!file.startsWith(node_path_1.default.resolve(dir) + node_path_1.default.sep))
        throw new Error('插件文件超出目录');
    return file;
}
async function withTimeout(task, ms) {
    let timer;
    try {
        return await Promise.race([task, new Promise((_, reject) => {
                timer = setTimeout(() => reject(new Error('插件响应超时')), ms);
            })]);
    }
    finally {
        clearTimeout(timer);
    }
}
class PluginHostManager {
    installing = new Set();
    pluginsRoot;
    storageRoot;
    secretsRoot;
    statePath;
    plugins = new Map();
    sourceToPlugin = new Map();
    pickedFiles = new Map();
    disabledPlugins = new Set();
    toastCallback;
    loginScope = new node_async_hooks_1.AsyncLocalStorage();
    rememberYoutube;
    parentWindowGetter;
    constructor(userDataDir, options) {
        this.pluginsRoot = node_path_1.default.join(userDataDir, 'plugins');
        this.storageRoot = node_path_1.default.join(userDataDir, 'plugin-storage');
        this.secretsRoot = node_path_1.default.join(userDataDir, 'plugin-secrets');
        this.statePath = node_path_1.default.join(userDataDir, 'plugins-state.json');
        this.rememberYoutube = options?.rememberYoutube;
        this.toastCallback = options?.onToast;
        this.parentWindowGetter = options?.getParentWindow;
        node_fs_1.default.mkdirSync(this.pluginsRoot, { recursive: true });
        node_fs_1.default.mkdirSync(this.storageRoot, { recursive: true });
        node_fs_1.default.mkdirSync(this.secretsRoot, { recursive: true });
        this.loadState();
    }
    loadState() {
        try {
            if (node_fs_1.default.existsSync(this.statePath)) {
                const json = JSON.parse(node_fs_1.default.readFileSync(this.statePath, 'utf8'));
                if (Array.isArray(json.disabled)) {
                    this.disabledPlugins = new Set(json.disabled);
                }
            }
        }
        catch {
            // ignore
        }
    }
    saveState() {
        try {
            node_fs_1.default.writeFileSync(this.statePath, JSON.stringify({ disabled: Array.from(this.disabledPlugins) }, null, 2), 'utf8');
        }
        catch {
            // ignore
        }
    }
    readPluginStorage(pluginId) {
        const file = node_path_1.default.join(this.storageRoot, `${pluginId}.json`);
        try {
            if (node_fs_1.default.existsSync(file))
                return JSON.parse(node_fs_1.default.readFileSync(file, 'utf8'));
        }
        catch {
            // ignore
        }
        return {};
    }
    writePluginStorage(pluginId, data) {
        const file = node_path_1.default.join(this.storageRoot, `${pluginId}.json`);
        node_fs_1.default.writeFileSync(file, JSON.stringify(data), 'utf8');
    }
    readPluginSecrets(pluginId) {
        const file = node_path_1.default.join(this.secretsRoot, `${pluginId}.sec`);
        try {
            if (!node_fs_1.default.existsSync(file))
                return {};
            const raw = node_fs_1.default.readFileSync(file);
            let text;
            if (electron_1.safeStorage && electron_1.safeStorage.isEncryptionAvailable()) {
                try {
                    text = electron_1.safeStorage.decryptString(raw);
                }
                catch {
                    text = raw.toString('utf8');
                }
            }
            else {
                text = raw.toString('utf8');
            }
            return JSON.parse(text);
        }
        catch {
            return {};
        }
    }
    writePluginSecrets(pluginId, data) {
        const file = node_path_1.default.join(this.secretsRoot, `${pluginId}.sec`);
        const text = JSON.stringify(data);
        if (electron_1.safeStorage?.isEncryptionAvailable())
            node_fs_1.default.writeFileSync(file, electron_1.safeStorage.encryptString(text));
    }
    async loadAllInstalled() {
        const entries = node_fs_1.default.readdirSync(this.pluginsRoot, { withFileTypes: true });
        for (const entry of entries) {
            if (!entry.isDirectory())
                continue;
            const dir = node_path_1.default.join(this.pluginsRoot, entry.name);
            if (node_fs_1.default.existsSync(node_path_1.default.join(dir, 'plugin.json'))) {
                try {
                    await this.loadPluginFromDir(dir);
                }
                catch {
                    console.warn('[PluginHost] 已跳过损坏的插件', entry.name);
                }
            }
        }
        return this.listPlugins();
    }
    async installFromArchive(archivePath) {
        const zip = new adm_zip_1.default(archivePath);
        const entries = zip.getEntries();
        // Find plugin.json (either at root or one subfolder deep)
        const manifestEntry = entries.find((e) => !e.isDirectory && (e.entryName === 'plugin.json' || e.entryName.endsWith('/plugin.json')));
        if (!manifestEntry)
            throw new Error('插件包中未找到 plugin.json');
        const prefix = manifestEntry.entryName.slice(0, manifestEntry.entryName.length - 'plugin.json'.length);
        const manifest = JSON.parse(manifestEntry.getData().toString('utf8'));
        if (!manifest.id || manifest.coda !== 1)
            throw new Error('无效的 Coda 插件清单 (coda != 1)');
        const id = manifest.id;
        const targetDir = pluginDirectory(this.pluginsRoot, id);
        const lockKey = id.toLowerCase();
        if (this.installing.has(lockKey))
            throw new Error('正在安装此插件');
        const work = node_fs_1.default.mkdtempSync(node_path_1.default.join(node_path_1.default.dirname(this.pluginsRoot), '.coda-install-'));
        this.installing.add(lockKey);
        const fresh = node_path_1.default.join(work, 'new');
        const old = node_path_1.default.join(work, 'old');
        let preserveBackup = false;
        try {
            node_fs_1.default.mkdirSync(fresh);
            let size = 0;
            if (entries.length > 4096)
                throw new Error('插件文件数过多');
            for (const e of entries) {
                if (e.isDirectory || !e.entryName.startsWith(prefix))
                    continue;
                size += e.header.size;
                if (size > 64 * 1024 * 1024)
                    throw new Error('插件解包体积过大');
                const out = pluginFile(fresh, e.entryName.slice(prefix.length));
                node_fs_1.default.mkdirSync(node_path_1.default.dirname(out), { recursive: true });
                node_fs_1.default.writeFileSync(out, e.getData(), { flag: 'wx' });
            }
            const entry = pluginFile(fresh, manifest.main);
            new node_vm_1.default.Script(node_fs_1.default.readFileSync(entry, 'utf8'));
            if (node_fs_1.default.existsSync(targetDir)) {
                const previous = JSON.parse(node_fs_1.default.readFileSync(node_path_1.default.join(targetDir, 'plugin.json'), 'utf8'));
                if (previous.id !== id)
                    throw new Error('目标目录与插件标识不同');
                await this.unloadPlugin(id);
                node_fs_1.default.renameSync(targetDir, old);
                preserveBackup = true;
            }
            try {
                node_fs_1.default.renameSync(fresh, targetDir);
                await this.loadPluginFromDir(targetDir);
                const info = this.getPluginInfo(id);
                if (!info || info.error)
                    throw new Error(info?.error || '插件加载失败');
                preserveBackup = false;
                return info;
            }
            catch (error) {
                await this.unloadPlugin(id);
                this.plugins.delete(id);
                if (!node_fs_1.default.existsSync(fresh) && node_fs_1.default.existsSync(targetDir))
                    node_fs_1.default.renameSync(targetDir, fresh);
                if (preserveBackup) {
                    node_fs_1.default.renameSync(old, targetDir);
                    preserveBackup = false;
                    await this.loadPluginFromDir(targetDir);
                }
                throw error;
            }
        }
        finally {
            this.installing.delete(lockKey);
            if (!preserveBackup)
                node_fs_1.default.rmSync(work, { recursive: true, force: true });
        }
    }
    async installFromUrl(downloadUrl) {
        const resp = await fetch(downloadUrl, {
            headers: { 'User-Agent': 'Coda-Windows/0.1.7' },
        });
        if (!resp.ok)
            throw new Error(`下载插件失败: HTTP ${resp.status}`);
        const buf = Buffer.from(await resp.arrayBuffer());
        const tmp = node_path_1.default.join(this.pluginsRoot, `_dl_${Date.now()}.codaplugin`);
        node_fs_1.default.writeFileSync(tmp, buf);
        try {
            return await this.installFromArchive(tmp);
        }
        finally {
            try {
                node_fs_1.default.unlinkSync(tmp);
            }
            catch { /* ignore */ }
        }
    }
    async setPluginEnabled(pluginId, enabled) {
        if (enabled) {
            this.disabledPlugins.delete(pluginId);
        }
        else {
            this.disabledPlugins.add(pluginId);
        }
        this.saveState();
        const existing = this.plugins.get(pluginId);
        if (!existing)
            return null;
        const dir = existing.dir;
        await this.unloadPlugin(pluginId);
        await this.loadPluginFromDir(dir);
        return this.getPluginInfo(pluginId);
    }
    async removePlugin(pluginId) {
        const existing = this.plugins.get(pluginId);
        await this.unloadPlugin(pluginId);
        this.plugins.delete(pluginId);
        this.disabledPlugins.delete(pluginId);
        this.saveState();
        if (existing && node_fs_1.default.existsSync(existing.dir)) {
            const target = pluginDirectory(this.pluginsRoot, pluginId);
            if (target !== node_path_1.default.resolve(existing.dir))
                throw new Error('插件目录不匹配');
            node_fs_1.default.rmSync(target, { recursive: true, force: true });
        }
    }
    async unloadPlugin(pluginId) {
        const loaded = this.plugins.get(pluginId);
        if (!loaded)
            return;
        if (loaded.dispose) {
            try {
                loaded.dispose();
            }
            catch { /* ignore */ }
        }
        for (const win of loaded.openPages.values()) {
            try {
                if (!win.isDestroyed())
                    win.close();
            }
            catch { /* ignore */ }
        }
        loaded.openPages.clear();
        for (const sid of loaded.registeredSources.keys()) {
            if (this.sourceToPlugin.get(sid) === pluginId) {
                this.sourceToPlugin.delete(sid);
            }
        }
        loaded.registeredSources.clear();
        loaded.sourceDescriptors.clear();
    }
    async loadPluginFromDir(dir) {
        const manifestPath = node_path_1.default.join(dir, 'plugin.json');
        const manifest = JSON.parse(node_fs_1.default.readFileSync(manifestPath, 'utf8'));
        if (pluginDirectory(this.pluginsRoot, manifest.id) !== node_path_1.default.resolve(dir))
            throw new Error('插件目录不匹配');
        const enabled = !this.disabledPlugins.has(manifest.id);
        const record = {
            id: manifest.id,
            manifest,
            dir,
            enabled,
            cookieJar: new PluginCookieJar(),
            registeredSources: new Map(),
            sourceDescriptors: new Map(),
            openPages: new Map(),
        };
        this.plugins.set(manifest.id, record);
        if (!enabled)
            return;
        try {
            const entryPath = pluginFile(dir, manifest.main);
            if (!node_fs_1.default.realpathSync(entryPath).startsWith(node_fs_1.default.realpathSync(dir) + node_path_1.default.sep))
                throw new Error('插件入口不在安装目录');
            const code = node_fs_1.default.readFileSync(entryPath, 'utf8');
            const codaApi = this.buildCodaApi(record);
            // Load locales if specified
            const sandbox = {
                console: {
                    log: (...args) => console.log(`[plugin:${manifest.id}]`, ...args),
                    info: (...args) => console.info(`[plugin:${manifest.id}]`, ...args),
                    debug: (...args) => console.debug(`[plugin:${manifest.id}]`, ...args),
                    warn: (...args) => console.warn(`[plugin:${manifest.id}]`, ...args),
                    error: (...args) => console.error(`[plugin:${manifest.id}]`, ...args),
                },
                setTimeout,
                clearTimeout,
                setInterval,
                clearInterval,
                queueMicrotask,
                URL,
                URLSearchParams,
                TextEncoder,
                TextDecoder,
                atob: (s) => Buffer.from(String(s), 'base64').toString('latin1'),
                btoa: (s) => Buffer.from(String(s), 'latin1').toString('base64'),
                Uint8Array,
                Int8Array,
                Uint16Array,
                Int16Array,
                Uint32Array,
                Int32Array,
                Float32Array,
                Float64Array,
                ArrayBuffer,
                DataView,
                BigInt,
                fetch: codaApi.net.fetch,
                Headers: codaApi._HeadersClass,
                module: { exports: {} },
                exports: {},
            };
            sandbox.exports = sandbox.module.exports;
            sandbox.globalThis = sandbox;
            const ctx = node_vm_1.default.createContext(sandbox);
            node_vm_1.default.runInContext(code, ctx, { filename: `${manifest.id}/${manifest.main}`, timeout: 15000 });
            const mod = sandbox.module;
            const activate = mod?.exports?.activate ||
                mod?.exports?.default?.activate ||
                sandbox.activate;
            if (typeof activate !== 'function') {
                throw new Error('Plugin does not export activate(coda)');
            }
            const res = await withTimeout(Promise.resolve(activate(codaApi)), 12000);
            if (typeof res === 'function') {
                record.dispose = res;
            }
        }
        catch (err) {
            record.error = err?.message || String(err);
            console.error(`[PluginHost] Failed loading plugin ${manifest.id}:`, err);
        }
    }
    buildCodaApi(plugin) {
        const manifest = plugin.manifest;
        const storageCache = this.readPluginStorage(plugin.id);
        if (!storageCache.__coda_device_id) {
            storageCache.__coda_device_id = node_crypto_1.default.randomUUID();
            this.writePluginStorage(plugin.id, storageCache);
        }
        const secretsCache = this.readPluginSecrets(plugin.id);
        // Load locale tables if present
        const locales = {};
        if (manifest.locales) {
            const locDir = node_path_1.default.join(plugin.dir, manifest.locales);
            if (node_fs_1.default.existsSync(locDir)) {
                for (const f of node_fs_1.default.readdirSync(locDir)) {
                    if (f.endsWith('.json')) {
                        try {
                            locales[f.slice(0, -5)] = JSON.parse(node_fs_1.default.readFileSync(node_path_1.default.join(locDir, f), 'utf8'));
                        }
                        catch { /* ignore */ }
                    }
                }
            }
        }
        class CodaHeaders {
            _raw;
            _setCookies;
            constructor(raw, setCookies) {
                this._raw = raw;
                this._setCookies = setCookies;
            }
            get(name) {
                const v = this._raw[String(name).toLowerCase()];
                return v === undefined ? null : v;
            }
            has(name) {
                return String(name).toLowerCase() in this._raw;
            }
            getSetCookie() {
                return this._setCookies.slice();
            }
            forEach(fn) {
                for (const [k, v] of Object.entries(this._raw))
                    fn(v, k, this);
            }
            entries() {
                return Object.entries(this._raw)[Symbol.iterator]();
            }
            keys() {
                return Object.keys(this._raw)[Symbol.iterator]();
            }
            [Symbol.iterator]() {
                return this.entries();
            }
            toJSON() {
                return { ...this._raw };
            }
        }
        const wrapResponse = (status, statusText, url, redirected, rawHeaders, setCookies, bodyBuf) => {
            const headers = new CodaHeaders(rawHeaders, setCookies);
            return {
                status,
                statusText,
                ok: status >= 200 && status < 300,
                url,
                redirected,
                headers,
                bytes: async () => new Uint8Array(bodyBuf.buffer.slice(bodyBuf.byteOffset, bodyBuf.byteOffset + bodyBuf.byteLength)),
                arrayBuffer: async () => bodyBuf.buffer.slice(bodyBuf.byteOffset, bodyBuf.byteOffset + bodyBuf.byteLength),
                text: async () => {
                    const ct = headers.get('content-type') || '';
                    const m = /charset=([^;\s]+)/i.exec(ct);
                    return decodeTextWithCharset(bodyBuf, m ? m[1] : 'utf-8');
                },
                json: async () => {
                    const ct = headers.get('content-type') || '';
                    const m = /charset=([^;\s]+)/i.exec(ct);
                    return JSON.parse(decodeTextWithCharset(bodyBuf, m ? m[1] : 'utf-8'));
                },
            };
        };
        const pluginFetch = async (input, init = {}) => {
            let urlStr = typeof input === 'string' ? input : input?.href ? String(input.href) : String(input);
            if (init.query) {
                const params = init.query instanceof URLSearchParams ? init.query : new URLSearchParams(init.query);
                const qs = params.toString();
                if (qs)
                    urlStr += (urlStr.includes('?') ? '&' : '?') + qs;
            }
            const parsedUrl = new URL(urlStr);
            if (!isHostAllowed(parsedUrl.hostname, manifest.hosts)) {
                throw new CodaSourceError('permission-denied', `Host ${parsedUrl.hostname} is not allowed by plugin.json`);
            }
            const headers = {};
            if (init.headers) {
                if (typeof init.headers.forEach === 'function' && !Array.isArray(init.headers)) {
                    init.headers.forEach((v, k) => { headers[String(k)] = String(v); });
                }
                else if (Array.isArray(init.headers)) {
                    for (const [k, v] of init.headers)
                        headers[String(k)] = String(v);
                }
                else {
                    for (const [k, v] of Object.entries(init.headers)) {
                        if (v != null)
                            headers[k] = String(v);
                    }
                }
            }
            if (init.userAgent && !Object.keys(headers).some((k) => k.toLowerCase() === 'user-agent')) {
                headers['User-Agent'] = String(init.userAgent);
            }
            let bodyData;
            let autoContentType;
            if (init.json !== undefined) {
                bodyData = JSON.stringify(init.json);
                autoContentType = 'application/json';
            }
            else if (init.form !== undefined) {
                const p = init.form instanceof URLSearchParams ? init.form : new URLSearchParams(init.form);
                bodyData = p.toString();
                autoContentType = 'application/x-www-form-urlencoded';
            }
            else if (init.body instanceof URLSearchParams) {
                bodyData = init.body.toString();
                autoContentType = 'application/x-www-form-urlencoded;charset=UTF-8';
            }
            else if (init.body && init.body.__codaMultipart) {
                bodyData = Buffer.from(init.body.body);
                autoContentType = init.body.contentType;
            }
            else if (init.body != null) {
                bodyData = typeof init.body === 'string' ? init.body : toBuffer(init.body);
            }
            if (autoContentType && !Object.keys(headers).some((k) => k.toLowerCase() === 'content-type')) {
                headers['Content-Type'] = autoContentType;
            }
            const useCookies = init.cookies !== false;
            if (useCookies) {
                const jarHeader = plugin.cookieJar.headerForUrl(urlStr);
                if (jarHeader) {
                    const existingCookieKey = Object.keys(headers).find((k) => k.toLowerCase() === 'cookie');
                    if (existingCookieKey) {
                        headers[existingCookieKey] = `${jarHeader}; ${headers[existingCookieKey]}`;
                    }
                    else {
                        headers['Cookie'] = jarHeader;
                    }
                }
            }
            const method = String(init.method || (bodyData !== undefined ? 'POST' : 'GET')).toUpperCase();
            const timeoutMs = Math.min(60000, Math.max(1000, Number(init.timeout) || 20000));
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), timeoutMs);
            try {
                // Handle redirects manually when cookies are enabled so Set-Cookie is captured at each hop
                const redirectMode = init.redirect || 'follow';
                let currentUrl = urlStr;
                let currentMethod = method;
                let currentBody = bodyData;
                let redirected = false;
                for (let hop = 0; hop < 10; hop++) {
                    const hopHeaders = { ...headers };
                    if (hop > 0 && useCookies) {
                        const jh = plugin.cookieJar.headerForUrl(currentUrl);
                        if (jh)
                            hopHeaders['Cookie'] = jh;
                    }
                    const resp = await fetch(currentUrl, {
                        method: currentMethod,
                        headers: hopHeaders,
                        body: currentMethod === 'GET' || currentMethod === 'HEAD' ? undefined : currentBody,
                        redirect: 'manual',
                        signal: controller.signal,
                    });
                    const setCookies = typeof resp.headers.getSetCookie === 'function'
                        ? resp.headers.getSetCookie()
                        : resp.headers.get('set-cookie')
                            ? [resp.headers.get('set-cookie')]
                            : [];
                    if (useCookies && setCookies.length > 0) {
                        plugin.cookieJar.ingestSetCookies(currentUrl, setCookies);
                    }
                    const loc = resp.headers.get('location');
                    if (loc && resp.status >= 300 && resp.status < 400 && redirectMode === 'follow') {
                        currentUrl = new URL(loc, currentUrl).toString();
                        redirected = true;
                        if (resp.status === 301 || resp.status === 302 || resp.status === 303) {
                            currentMethod = 'GET';
                            currentBody = undefined;
                        }
                        continue;
                    }
                    const rawHeaders = {};
                    resp.headers.forEach((v, k) => {
                        rawHeaders[k.toLowerCase()] = v;
                    });
                    const bodyBuf = Buffer.from(await resp.arrayBuffer());
                    return wrapResponse(resp.status, resp.statusText, currentUrl, redirected, rawHeaders, setCookies, bodyBuf);
                }
                throw new CodaSourceError('network', 'Too many redirects');
            }
            catch (err) {
                if (err instanceof CodaSourceError)
                    throw err;
                throw new CodaSourceError('network', err?.message || 'Network request failed');
            }
            finally {
                clearTimeout(timer);
            }
        };
        const declaredMap = new Map(manifest.sources.map((s) => [s.id, s]));
        const openWebSession = async (options) => {
            if (typeof electron_1.BrowserWindow !== 'function') {
                throw new CodaSourceError('unsupported', 'Web session requires desktop window');
            }
            const partName = `coda-web-${plugin.id}-${Date.now()}`;
            const scope = this.loginScope.getStore();
            const sharedLogin = scope && scope.id === plugin.id && !scope.used && options.finish?.button
                ? (0, youtubeSession_1.loginDestination)(plugin.id, options.url) : undefined;
            const verify = plugin.id === 'youtube' && (0, youtubeSession_1.youtubePage)(options.url) &&
                new URL(options.url).pathname === '/watch' && !!options.finish?.button;
            const youtube = !!sharedLogin || verify;
            if (sharedLogin && scope)
                scope.used = true;
            const ses = youtube ? (0, youtubeSession_1.youtubeSession)(this.rememberYoutube?.() !== false) : electron_1.session.fromPartition(partName);
            if (!youtube && options.cookies?.length) {
                for (const c of options.cookies) {
                    try {
                        await ses.cookies.set({
                            url: options.url,
                            name: c.name,
                            value: c.value,
                            domain: c.domain,
                            path: c.path || '/',
                        });
                    }
                    catch { /* ignore */ }
                }
            }
            const parent = this.parentWindowGetter?.() || undefined;
            const win = new electron_1.BrowserWindow({
                width: 520,
                height: 700,
                title: options.title || '登录',
                parent,
                autoHideMenuBar: true,
                webPreferences: {
                    session: ses,
                    nodeIntegration: false,
                    contextIsolation: true,
                },
            });
            if (youtube)
                (0, youtubeSession_1.guardYoutubeWindow)(win);
            if (!youtube && options.userAgent) {
                win.webContents.setUserAgent(options.userAgent);
            }
            const finishCookies = options.finish?.cookie
                ? Array.isArray(options.finish.cookie)
                    ? options.finish.cookie
                    : [options.finish.cookie]
                : [];
            const finishPrefixes = options.finish?.urlPrefix
                ? Array.isArray(options.finish.urlPrefix)
                    ? options.finish.urlPrefix
                    : [options.finish.urlPrefix]
                : [];
            return await new Promise((resolve, reject) => {
                let settled = false;
                const done = async (finalUrl) => {
                    if (settled)
                        return;
                    settled = true;
                    try {
                        // A verification page only returns its URL. Plugin account login
                        // receives YouTube cookies after an explicit click on YouTube itself.
                        const rawCookies = verify ? [] : await ses.cookies.get(sharedLogin ? { url: new URL(sharedLogin).searchParams.get('continue') } : {});
                        if (youtube)
                            await ses.cookies.flushStore();
                        const mapped = rawCookies.map((c) => ({
                            name: c.name,
                            value: c.value,
                            domain: c.domain || '',
                            path: c.path,
                            expires: c.expirationDate ? c.expirationDate * 1000 : undefined,
                        }));
                        for (const c of mapped)
                            plugin.cookieJar.set(c);
                        if (!win.isDestroyed())
                            win.close();
                        resolve({ url: finalUrl, cookies: mapped });
                    }
                    catch (e) {
                        if (!win.isDestroyed())
                            win.close();
                        reject(new CodaSourceError('network', String(e)));
                    }
                };
                const checkUrl = (url) => {
                    if (!youtube && finishPrefixes.some((p) => url.startsWith(p))) {
                        void done(url);
                    }
                };
                const checkCookies = async () => {
                    if (youtube || settled || finishCookies.length === 0)
                        return;
                    const all = await ses.cookies.get({});
                    const names = new Set(all.map((c) => c.name));
                    if (finishCookies.every((req) => names.has(req))) {
                        await done(win.webContents.getURL());
                    }
                };
                win.webContents.on('will-redirect', (_e, url) => checkUrl(url));
                win.webContents.on('will-navigate', (_e, url) => checkUrl(url));
                win.webContents.on('did-navigate', (_e, url) => {
                    checkUrl(url);
                    void checkCookies();
                });
                win.webContents.on('did-finish-load', () => {
                    void checkCookies();
                    if (options.finish?.button && (!youtube || (0, youtubeSession_1.youtubePage)(win.webContents.getURL()))) {
                        const label = JSON.stringify(options.finish.button);
                        void win.webContents.executeJavaScript(`
              (() => {
                if (document.getElementById('__coda_done_btn')) return;
                const b = document.createElement('button');
                b.id = '__coda_done_btn';
                b.textContent = ${label};
                Object.assign(b.style, {
                  position:'fixed', bottom:'16px', right:'16px', zIndex:2147483647,
                  background:'#fa243c', color:'#fff', border:'none', borderRadius:'20px',
                  padding:'10px 20px', fontSize:'14px', fontWeight:'600', cursor:'pointer',
                  boxShadow:'0 6px 20px rgba(0,0,0,0.35)'
                });
                b.onclick = () => { window.location.href = 'coda-finish://done'; };
                document.body.appendChild(b);
              })();
            `);
                    }
                });
                win.webContents.on('will-navigate', (e, url) => {
                    if (url === 'coda-finish://done' && (!youtube || (0, youtubeSession_1.youtubePage)(win.webContents.getURL()))) {
                        e.preventDefault();
                        void done(win.webContents.getURL());
                    }
                });
                const pollTimer = setInterval(() => {
                    if (settled || win.isDestroyed()) {
                        clearInterval(pollTimer);
                        return;
                    }
                    void checkCookies();
                }, 1200);
                win.on('closed', () => {
                    clearInterval(pollTimer);
                    if (!settled) {
                        settled = true;
                        reject(new CodaSourceError('cancelled', '用户取消了登录'));
                    }
                });
                void win.loadURL(sharedLogin || options.url).catch(() => { if (!settled && !win.isDestroyed())
                    win.setTitle('登录页面加载失败，请检查网络'); });
            });
        };
        const openPage = async (options) => {
            if (typeof electron_1.BrowserWindow !== 'function') {
                throw new CodaSourceError('unsupported', 'openPage requires desktop window');
            }
            const pageId = node_crypto_1.default.randomUUID();
            const ses = electron_1.session.fromPartition(`coda-page-${plugin.id}-${pageId}`);
            const win = new electron_1.BrowserWindow({
                width: 480,
                height: 680,
                show: false,
                autoHideMenuBar: true,
                webPreferences: {
                    session: ses,
                    nodeIntegration: false,
                    contextIsolation: true,
                },
            });
            if (options.userAgent)
                win.webContents.setUserAgent(options.userAgent);
            plugin.openPages.set(pageId, win);
            win.on('close', (e) => {
                if (plugin.openPages.has(pageId) && win.isVisible()) {
                    e.preventDefault();
                    win.hide();
                    void win.webContents.executeJavaScript("window.dispatchEvent(new Event('coda:dismiss'));").catch(() => { });
                }
            });
            await win.loadURL(options.url);
            return {
                async load() {
                    if (win.isDestroyed())
                        throw new CodaSourceError('cancelled', 'Page closed');
                    await win.loadURL(options.url);
                },
                async evaluate(script, args = {}) {
                    if (win.isDestroyed())
                        throw new CodaSourceError('cancelled', 'Page closed');
                    const keys = Object.keys(args || {});
                    const vals = keys.map((k) => args[k]);
                    const wrapper = `(async function(${keys.join(',')}) {\n${script}\n})(...${JSON.stringify(vals)})`;
                    return await win.webContents.executeJavaScript(wrapper, true);
                },
                async runScript(relPath) {
                    if (win.isDestroyed())
                        throw new CodaSourceError('cancelled', 'Page closed');
                    const full = node_path_1.default.join(plugin.dir, relPath);
                    const content = node_fs_1.default.readFileSync(full, 'utf8');
                    await win.webContents.executeJavaScript(content, true);
                },
                async cookies() {
                    if (win.isDestroyed())
                        return [];
                    const list = await ses.cookies.get({});
                    return list.map((c) => ({
                        name: c.name,
                        value: c.value,
                        domain: c.domain || '',
                        path: c.path,
                        expires: c.expirationDate ? c.expirationDate * 1000 : undefined,
                    }));
                },
                async show(opts) {
                    if (win.isDestroyed())
                        return;
                    if (opts?.title)
                        win.setTitle(opts.title);
                    win.show();
                    win.focus();
                },
                async hide() {
                    if (!win.isDestroyed())
                        win.hide();
                },
                async close() {
                    plugin.openPages.delete(pageId);
                    if (!win.isDestroyed())
                        win.destroy();
                },
            };
        };
        const hashFn = (alg) => (data, encoding = 'hex') => {
            const digest = node_crypto_1.default.createHash(alg).update(toBuffer(data)).digest();
            return formatOutput(digest, encoding);
        };
        return {
            _HeadersClass: CodaHeaders,
            version: '0.1.7',
            plugin: Object.freeze({ id: manifest.id, version: manifest.version }),
            sources: Object.freeze({
                error: (code, message, details) => new CodaSourceError(code, message, details),
                register: (def) => {
                    if (!def || typeof def !== 'object')
                        throw new TypeError('register needs a source definition');
                    const sid = String(def.id);
                    if (!declaredMap.has(sid))
                        throw new CodaSourceError('invalid-source', `Source ${sid} not in plugin.json`);
                    plugin.registeredSources.set(sid, def);
                    plugin.sourceDescriptors.set(sid, describeSourceDef(def));
                    this.sourceToPlugin.set(sid, plugin.id);
                    return Object.freeze({
                        id: sid,
                        changed: () => {
                            plugin.sourceDescriptors.set(sid, describeSourceDef(def));
                        },
                    });
                },
            }),
            net: Object.freeze({
                fetch: pluginFetch,
                cookies: Object.freeze({
                    list: (domain) => plugin.cookieJar.list(domain),
                    get: (name, domain) => plugin.cookieJar.get(name, domain),
                    set: (cookie) => plugin.cookieJar.set(cookie),
                    remove: (name, domain) => plugin.cookieJar.remove(name, domain),
                    clear: () => plugin.cookieJar.clear(),
                }),
                multipart: (fields) => {
                    const boundary = '----CodaBoundary' + node_crypto_1.default.randomBytes(12).toString('hex');
                    const chunks = [];
                    for (const f of fields || []) {
                        let hdr = `--${boundary}\r\nContent-Disposition: form-data; name="${f.name}"`;
                        if (f.filename)
                            hdr += `; filename="${f.filename}"`;
                        hdr += '\r\n';
                        if (f.contentType)
                            hdr += `Content-Type: ${f.contentType}\r\n`;
                        hdr += '\r\n';
                        chunks.push(Buffer.from(hdr, 'utf8'));
                        chunks.push(toBuffer(f.value));
                        chunks.push(Buffer.from('\r\n', 'utf8'));
                    }
                    chunks.push(Buffer.from(`--${boundary}--\r\n`, 'utf8'));
                    return Object.freeze({
                        __codaMultipart: true,
                        body: Buffer.concat(chunks),
                        contentType: `multipart/form-data; boundary=${boundary}`,
                    });
                },
                upload: async (url, options) => {
                    const filePath = this.pickedFiles.get(options.file) || options.file;
                    if (!node_fs_1.default.existsSync(filePath))
                        throw new CodaSourceError('not-found', 'File not found');
                    const stat = node_fs_1.default.statSync(filePath);
                    const off = options.offset || 0;
                    const len = options.length != null && options.length >= 0 ? options.length : stat.size - off;
                    const fd = node_fs_1.default.openSync(filePath, 'r');
                    const slice = Buffer.allocUnsafe(len);
                    try {
                        node_fs_1.default.readSync(fd, slice, 0, len, off);
                    }
                    finally {
                        node_fs_1.default.closeSync(fd);
                    }
                    const resp = await pluginFetch(url, {
                        method: options.method || 'POST',
                        headers: options.headers,
                        body: slice,
                        timeout: options.timeout,
                        cookies: options.cookies,
                    });
                    if (options.onProgress) {
                        try {
                            options.onProgress(len, len);
                        }
                        catch { /* ignore */ }
                    }
                    return resp;
                },
            }),
            crypto: Object.freeze({
                md5: hashFn('md5'),
                sha1: hashFn('sha1'),
                sha256: hashFn('sha256'),
                sha512: hashFn('sha512'),
                hash: (alg, data, encoding = 'hex') => hashFn(alg.toLowerCase())(data, encoding),
                hmac: (alg, key, data, encoding = 'hex') => {
                    const out = node_crypto_1.default.createHmac(alg.toLowerCase(), toBuffer(key)).update(toBuffer(data)).digest();
                    return formatOutput(out, encoding);
                },
                aes: Object.freeze({
                    encrypt: (d, k, o) => symmetricCipher('aes', true, d, k, o),
                    decrypt: (d, k, o) => symmetricCipher('aes', false, d, k, o),
                }),
                des: Object.freeze({
                    encrypt: (d, k, o) => symmetricCipher('des', true, d, k, o),
                    decrypt: (d, k, o) => symmetricCipher('des', false, d, k, o),
                }),
                tripleDes: Object.freeze({
                    encrypt: (d, k, o) => symmetricCipher('3des', true, d, k, o),
                    decrypt: (d, k, o) => symmetricCipher('3des', false, d, k, o),
                }),
                rsa: Object.freeze({ encrypt: rsaEncrypt }),
                randomBytes: (count) => {
                    const b = node_crypto_1.default.randomBytes(Math.max(0, Math.min(65536, Number(count) || 0)));
                    return new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
                },
                uuid: () => node_crypto_1.default.randomUUID(),
            }),
            codec: Object.freeze({
                utf8: Object.freeze({
                    encode: (text) => new Uint8Array(Buffer.from(String(text), 'utf8')),
                    decode: (bytes) => toBuffer(bytes).toString('utf8'),
                }),
                base64: Object.freeze({
                    encode: (bytes, opts) => {
                        const b = toBuffer(bytes);
                        return opts?.url ? b.toString('base64url') : b.toString('base64');
                    },
                    decode: (text) => {
                        const clean = String(text).replace(/-/g, '+').replace(/_/g, '/');
                        const b = Buffer.from(clean, 'base64');
                        return new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
                    },
                }),
                hex: Object.freeze({
                    encode: (bytes) => toBuffer(bytes).toString('hex'),
                    decode: (text) => {
                        const b = Buffer.from(String(text).trim(), 'hex');
                        return new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
                    },
                }),
                latin1: Object.freeze({
                    encode: (text) => new Uint8Array(Buffer.from(String(text), 'latin1')),
                    decode: (bytes) => toBuffer(bytes).toString('latin1'),
                }),
                zlib: Object.freeze({
                    inflate: (bytes, format = 'zlib') => {
                        const b = toBuffer(bytes);
                        let out;
                        if (format === 'gzip')
                            out = node_zlib_1.default.gunzipSync(b);
                        else if (format === 'raw')
                            out = node_zlib_1.default.inflateRawSync(b);
                        else if (format === 'auto')
                            out = node_zlib_1.default.unzipSync(b);
                        else
                            out = node_zlib_1.default.inflateSync(b);
                        return new Uint8Array(out.buffer, out.byteOffset, out.byteLength);
                    },
                    deflate: (bytes, format = 'zlib') => {
                        const b = toBuffer(bytes);
                        let out;
                        if (format === 'gzip')
                            out = node_zlib_1.default.gzipSync(b);
                        else if (format === 'raw')
                            out = node_zlib_1.default.deflateRawSync(b);
                        else
                            out = node_zlib_1.default.deflateSync(b);
                        return new Uint8Array(out.buffer, out.byteOffset, out.byteLength);
                    },
                }),
                gzip: Object.freeze({
                    decompress: (bytes) => {
                        const out = node_zlib_1.default.gunzipSync(toBuffer(bytes));
                        return new Uint8Array(out.buffer, out.byteOffset, out.byteLength);
                    },
                    compress: (bytes) => {
                        const out = node_zlib_1.default.gzipSync(toBuffer(bytes));
                        return new Uint8Array(out.buffer, out.byteOffset, out.byteLength);
                    },
                }),
                concat: (...parts) => {
                    const out = Buffer.concat(parts.map((p) => toBuffer(p)));
                    return new Uint8Array(out.buffer, out.byteOffset, out.byteLength);
                },
            }),
            decrypt: Object.freeze({
                schemes: () => ({ audio: ['qmc', 'qishui'], lyrics: ['qrc', 'krc', 'lrcx'] }),
                lyrics: (scheme, payload) => {
                    if (scheme === 'krc')
                        return (0, decrypt_1.decryptKRC)(payload) || '';
                    if (scheme === 'qrc')
                        return (0, decrypt_1.decryptQRC)(payload) || '';
                    return '';
                },
                lrcxTiming: (text) => {
                    const factors = (0, decrypt_1.lrcxFactors)(text);
                    return (a, b) => (0, decrypt_1.lrcxDecode)(a, b, factors);
                },
            }),
            storage: Object.freeze({
                get: (key, fallback) => key in storageCache ? storageCache[key] : fallback !== undefined ? fallback : null,
                set: (key, value) => {
                    if (value === undefined || value === null)
                        delete storageCache[key];
                    else
                        storageCache[key] = value;
                    this.writePluginStorage(plugin.id, storageCache);
                },
                remove: (key) => {
                    delete storageCache[key];
                    this.writePluginStorage(plugin.id, storageCache);
                },
                keys: () => Object.keys(storageCache).filter((k) => !k.startsWith('__coda_')),
            }),
            secrets: Object.freeze({
                get: (slot) => (slot in secretsCache ? secretsCache[slot] : null),
                set: (slot, value) => {
                    if (value == null)
                        delete secretsCache[slot];
                    else
                        secretsCache[slot] = String(value);
                    this.writePluginSecrets(plugin.id, secretsCache);
                },
                remove: (slot) => {
                    delete secretsCache[slot];
                    this.writePluginSecrets(plugin.id, secretsCache);
                },
                legacy: (_key) => null,
            }),
            files: Object.freeze({
                pick: async (options) => {
                    if (!electron_1.dialog)
                        return null;
                    const res = await electron_1.dialog.showOpenDialog({
                        properties: ['openFile'],
                        filters: options?.types?.length
                            ? [{ name: 'Audio', extensions: options.types }]
                            : [{ name: 'Audio Files', extensions: ['mp3', 'flac', 'wav', 'm4a', 'ogg', 'aac'] }],
                    });
                    if (res.canceled || !res.filePaths[0])
                        return null;
                    const handle = node_crypto_1.default.randomUUID();
                    this.pickedFiles.set(handle, res.filePaths[0]);
                    return handle;
                },
                describe: async (handle) => {
                    const fp = this.pickedFiles.get(handle) || handle;
                    const stat = node_fs_1.default.statSync(fp);
                    const buf = node_fs_1.default.readFileSync(fp);
                    const md5 = node_crypto_1.default.createHash('md5').update(buf).digest('hex');
                    const ext = node_path_1.default.extname(fp).replace(/^\./, '').toLowerCase();
                    return {
                        name: node_path_1.default.basename(fp),
                        extension: ext,
                        size: stat.size,
                        md5,
                        isAudio: ['mp3', 'flac', 'wav', 'm4a', 'ogg', 'aac', 'wma'].includes(ext),
                        title: node_path_1.default.basename(fp, node_path_1.default.extname(fp)),
                    };
                },
                read: async (handle, offset = 0, length = -1) => {
                    const fp = this.pickedFiles.get(handle) || handle;
                    const stat = node_fs_1.default.statSync(fp);
                    const len = length < 0 ? stat.size - offset : Math.min(length, stat.size - offset);
                    const buf = Buffer.allocUnsafe(len);
                    const fd = node_fs_1.default.openSync(fp, 'r');
                    try {
                        node_fs_1.default.readSync(fd, buf, 0, len, offset);
                    }
                    finally {
                        node_fs_1.default.closeSync(fd);
                    }
                    return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
                },
            }),
            ui: Object.freeze({
                openWebSession,
                openPage,
                openExternal: async (url) => {
                    if (electron_1.shell)
                        await electron_1.shell.openExternal(url);
                },
                toast: (text) => {
                    this.toastCallback?.(String(text));
                },
            }),
            device: Object.freeze({
                platform: 'macos', // Desktop tier in Coda PluginSDK
                osVersion: process.platform + ' ' + process.arch,
                appVersion: '0.1.7',
                language: 'zh-Hans',
                deviceId: String(storageCache.__coda_device_id),
            }),
            i18n: Object.freeze({
                language: () => 'zh-Hans',
                text: (key, values) => {
                    let txt = locales['zh-Hans']?.[key] ?? locales['zh']?.[key] ?? locales['en']?.[key] ?? key;
                    if (values) {
                        txt = txt.replace(/\{(\w+)\}/g, (m, k) => (values[k] !== undefined ? String(values[k]) : m));
                    }
                    return txt;
                },
            }),
            log: Object.freeze({
                debug: (...a) => console.debug(`[plugin:${manifest.id}]`, ...a),
                info: (...a) => console.info(`[plugin:${manifest.id}]`, ...a),
                warn: (...a) => console.warn(`[plugin:${manifest.id}]`, ...a),
                error: (...a) => console.error(`[plugin:${manifest.id}]`, ...a),
            }),
        };
    }
    getPluginInfo(pluginId) {
        const p = this.plugins.get(pluginId);
        if (!p)
            return null;
        return {
            id: p.id,
            manifest: p.manifest,
            enabled: p.enabled,
            dir: p.dir,
            loaded: p.enabled && !p.error && p.registeredSources.size > 0,
            error: p.error,
            registeredSources: Array.from(p.sourceDescriptors.entries()).map(([id, d]) => ({
                id,
                capabilities: d.capabilities,
            })),
        };
    }
    listPlugins() {
        return Array.from(this.plugins.keys()).map((id) => this.getPluginInfo(id));
    }
    listActiveSources() {
        const out = [];
        for (const p of this.plugins.values()) {
            if (!p.enabled || p.error)
                continue;
            for (const sm of p.manifest.sources) {
                const desc = p.sourceDescriptors.get(sm.id);
                if (!desc)
                    continue;
                const pick = (t) => typeof t === 'string' ? t : t?.['zh-Hans'] || t?.['en'] || Object.values(t || {})[0] || sm.id;
                out.push({
                    id: sm.id,
                    pluginId: p.id,
                    name: pick(sm.name),
                    shortName: pick(sm.shortName || sm.name),
                    palette: sm.mark?.palette || ['#fa243c', '#ff6a7a', '#b31227', '#ff9aa6'],
                    capabilities: desc.capabilities,
                });
            }
        }
        return out;
    }
    hasCapability(sourceId, capability, member) {
        const pid = this.sourceToPlugin.get(sourceId);
        if (!pid)
            return false;
        const p = this.plugins.get(pid);
        const def = p?.registeredSources.get(sourceId);
        const cap = def?.capabilities?.[capability];
        if (!cap)
            return false;
        if (!member)
            return true;
        return typeof cap[member] === 'function';
    }
    async invoke(sourceId, capability, member, args = []) {
        const pid = this.sourceToPlugin.get(sourceId);
        if (!pid)
            throw new CodaSourceError('not-registered', `平台 ${sourceId} 未启用`);
        const p = this.plugins.get(pid);
        const def = p?.registeredSources.get(sourceId);
        if (!def)
            throw new CodaSourceError('not-registered', `平台 ${sourceId} 未注册`);
        const target = capability ? def.capabilities?.[capability] : def;
        if (!target)
            throw new CodaSourceError('unsupported', `能力 ${capability} 不可用`);
        const fn = target[member];
        if (typeof fn !== 'function')
            throw new CodaSourceError('unsupported', `${capability}.${member} 不存在`);
        if (capability === 'auth@1' && member === 'webLogin' && sourceId === pid && (pid === 'youtube' || pid === 'youtube-music')) {
            const scope = { id: pid, used: false };
            try {
                return await this.loginScope.run(scope, () => fn.apply(target, args));
            }
            finally {
                scope.used = true;
            }
        }
        const result = Promise.resolve(fn.apply(target, args));
        if (capability === 'auth@1' && member !== 'restoreSession')
            return await result;
        return await withTimeout(result, member === 'restoreSession' ? 8000 : 20000);
    }
}
exports.PluginHostManager = PluginHostManager;
