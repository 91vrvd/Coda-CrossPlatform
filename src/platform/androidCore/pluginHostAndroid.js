// SPDX-License-Identifier: AGPL-3.0-or-later
// Coda Plugin SDK v1 Host Runtime for Android (JSZip + CryptoJS + Native CORS-free HTTP).
import JSZip from 'jszip';
import CryptoJS from 'crypto-js';
import { nativeHttp } from './httpClient.js';

class CodaSourceError extends Error {
  constructor(code, message, details) {
    super(message || code);
    this.name = 'CodaSourceError';
    this.code = String(code || 'unknown');
    if (details !== undefined) this.details = details;
  }
}

function toUint8(input) {
  if (input == null) return new Uint8Array(0);
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  if (typeof input === 'string') return new TextEncoder().encode(input);
  if (Array.isArray(input)) return new Uint8Array(input);
  if (typeof input === 'object') {
    if (typeof input.base64 === 'string') return base64ToBytes(input.base64);
    if (typeof input.hex === 'string') return hexToBytes(input.hex);
  }
  return new TextEncoder().encode(String(input));
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const clean = String(hex || '').replace(/^0x/i, '').replace(/\s+/g, '');
  const out = new Uint8Array(Math.floor(clean.length / 2));
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16) || 0;
  }
  return out;
}

function bytesToBase64(bytes, urlSafe = false) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  let b64 = btoa(bin);
  if (urlSafe) b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return b64;
}

function base64ToBytes(b64) {
  const clean = String(b64 || '').replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(clean);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function bytesToWordArray(bytes) {
  return CryptoJS.enc.Hex.parse(bytesToHex(bytes));
}

function wordArrayToBytes(wa) {
  return hexToBytes(CryptoJS.enc.Hex.stringify(wa));
}

function formatOut(bytes, encoding) {
  if (encoding === 'hex') return bytesToHex(bytes);
  if (encoding === 'base64') return bytesToBase64(bytes);
  if (encoding === 'utf8') return new TextDecoder().decode(bytes);
  return bytes;
}

function modPow(base, exp, mod) {
  let result = 1n;
  let b = base % mod;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) result = (result * b) % mod;
    e >>= 1n;
    b = (b * b) % mod;
  }
  return result;
}

function cipherMode(modeName) {
  switch (String(modeName || 'cbc').toLowerCase()) {
    case 'ecb': return CryptoJS.mode.ECB;
    case 'cfb': return CryptoJS.mode.CFB;
    case 'ofb': return CryptoJS.mode.OFB;
    case 'ctr': return CryptoJS.mode.CTR;
    default: return CryptoJS.mode.CBC;
  }
}

function cipherPad(padName) {
  if (padName === false || String(padName || '').toLowerCase() === 'none' || String(padName || '').toLowerCase() === 'nopadding') {
    return CryptoJS.pad.NoPadding;
  }
  return CryptoJS.pad.Pkcs7;
}

function symmetricCipher(kind, encrypt, data, key, opts = {}) {
  const algo = kind === 'des' ? CryptoJS.DES : kind === '3des' ? CryptoJS.TripleDES : CryptoJS.AES;
  const keyWa = bytesToWordArray(toUint8(key));
  const cfg = { mode: cipherMode(opts.mode), padding: cipherPad(opts.padding) };
  if (opts.iv != null) cfg.iv = bytesToWordArray(toUint8(opts.iv));
  if (encrypt) {
    const res = algo.encrypt(bytesToWordArray(toUint8(data)), keyWa, cfg);
    return formatOut(wordArrayToBytes(res.ciphertext), opts.encoding);
  }
  const cipherParams = CryptoJS.lib.CipherParams.create({ ciphertext: bytesToWordArray(toUint8(data)) });
  const dec = algo.decrypt(cipherParams, keyWa, cfg);
  return formatOut(wordArrayToBytes(dec), opts.encoding);
}

function rsaEncrypt(data, publicKey, opts = {}) {
  const hexCandidate = String(publicKey || '').trim().replace(/^0x/i, '');
  if (hexCandidate.length >= 32 && /^[0-9a-fA-F]+$/.test(hexCandidate)) {
    const cleanHex = hexCandidate.length % 2 === 1 ? '0' + hexCandidate : hexCandidate;
    const mod = BigInt('0x' + cleanHex);
    const exp = BigInt(opts.exponent || 65537);
    const keyLen = cleanHex.length / 2;
    const input = toUint8(data);
    const m = BigInt('0x' + (bytesToHex(input) || '00'));
    const c = modPow(m, exp, mod).toString(16).padStart(keyLen * 2, '0');
    return formatOut(hexToBytes(c), opts.encoding || 'hex');
  }
  throw new CodaSourceError('unsupported', 'Android plugin runtime currently supports raw-modulus RSA');
}

function describeSourceDef(def) {
  const capabilities = {};
  const addCap = (capName, capObj) => {
    if (!capObj || typeof capObj !== 'object') return;
    const members = [];
    const values = {};
    for (const k of Object.keys(capObj)) {
      const val = capObj[k];
      if (typeof val === 'function') {
        members.push(k);
      } else if (val !== undefined) {
        try {
          values[k] = JSON.parse(JSON.stringify(val));
        } catch {
          // ignore non-serializable values
        }
      }
    }
    capabilities[capName] = { members, values };
  };

  if (def && typeof def === 'object' && def.capabilities && typeof def.capabilities === 'object') {
    for (const cap of Object.keys(def.capabilities)) {
      addCap(cap, def.capabilities[cap]);
    }
  }
  const topKeys = new Set([
    'auth', 'browse', 'search', 'track', 'playlist', 'album', 'artist', 'lyrics', 'comments', 'library', 'cloud', 'user',
    ...(def && typeof def === 'object' ? Object.keys(def).filter((k) => k.includes('@')) : []),
  ]);
  for (const cap of topKeys) {
    if (capabilities[cap]) continue;
    if (def && typeof def[cap] === 'object' && def[cap] !== null) {
      addCap(cap, def[cap]);
    }
  }
  return {
    id: String(def.id),
    name: String(def.name || def.id),
    capabilities,
  };
}

export class AndroidPluginHost {
  constructor(store) {
    this.store = store;
    this.plugins = new Map();
    this.sourceToPlugin = new Map();
    this.pluginKv = {};
  }

  async init() {
    const saved = await this.store.getPluginsRaw();
    for (const [id, rec] of Object.entries(saved || {})) {
      try {
        await this.activateRecord(id, rec);
      } catch (err) {
        console.warn('[AndroidPluginHost] failed to activate', id, err);
      }
    }
  }

  async persistAll() {
    const out = {};
    for (const [id, p] of this.plugins.entries()) {
      out[id] = {
        manifest: p.manifest,
        code: p.code,
        enabled: p.enabled,
        kv: p.kv || {},
        cookies: p.cookies || {},
      };
    }
    await this.store.savePluginsRaw(out);
  }

  buildCodaApi(record) {
    const kv = record.kv || (record.kv = {});
    if (!kv.__coda_device_id) {
      kv.__coda_device_id = (crypto?.randomUUID ? crypto.randomUUID() : `and_${Date.now()}_${Math.random().toString(16).slice(2)}`);
    }
    const cookies = record.cookies || (record.cookies = {});
    const declaredMap = new Map((record.manifest.sources || []).map((s) => [s.id, s]));

    const pluginFetch = async (url, init = {}) => {
      const headers = { ...(init.headers || {}) };
      if (!headers.Cookie && !headers.cookie && Object.keys(cookies).length) {
        headers.Cookie = Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; ');
      }
      const res = await nativeHttp(url, {
        method: init.method || 'GET',
        headers,
        body: init.body,
        timeoutMs: init.timeout || 15000,
        responseType: 'text',
      });
      const setCookie = res.headers?.['set-cookie'];
      if (setCookie) {
        for (const part of String(setCookie).split(/,(?=\s*[^;=]+=[^;]*)/)) {
          const kvPair = part.trim().split(';')[0];
          const eq = kvPair.indexOf('=');
          if (eq > 0) cookies[kvPair.slice(0, eq).trim()] = kvPair.slice(eq + 1).trim();
        }
      }
      return {
        ok: res.ok,
        status: res.status,
        headers: {
          get: (k) => res.headers?.[String(k).toLowerCase()] ?? null,
          entries: () => Object.entries(res.headers || {}),
        },
        text: async () => res.text,
        json: async () => JSON.parse(res.text),
        arrayBuffer: async () => new TextEncoder().encode(res.text).buffer,
        bytes: async () => new TextEncoder().encode(res.text),
      };
    };

    const hashFn = (alg) => (data, encoding = 'hex') => {
      const wa = bytesToWordArray(toUint8(data));
      const digest =
        alg === 'md5' ? CryptoJS.MD5(wa) :
        alg === 'sha1' ? CryptoJS.SHA1(wa) :
        alg === 'sha512' ? CryptoJS.SHA512(wa) :
        CryptoJS.SHA256(wa);
      return formatOut(wordArrayToBytes(digest), encoding);
    };

    return {
      version: '0.1.7',
      plugin: Object.freeze({ id: record.manifest.id, version: record.manifest.version }),
      sources: Object.freeze({
        error: (code, message, details) => new CodaSourceError(code, message, details),
        register: (def) => {
          if (!def || typeof def !== 'object') throw new TypeError('register needs source def');
          const sid = String(def.id);
          if (declaredMap.size && !declaredMap.has(sid)) {
            throw new CodaSourceError('invalid-source', `Source ${sid} not in plugin.json`);
          }
          record.registeredSources.set(sid, def);
          record.sourceDescriptors.set(sid, describeSourceDef(def));
          this.sourceToPlugin.set(sid, record.id);
          return Object.freeze({
            id: sid,
            changed: () => record.sourceDescriptors.set(sid, describeSourceDef(def)),
          });
        },
      }),
      net: Object.freeze({
        fetch: pluginFetch,
        cookies: Object.freeze({
          list: () => Object.entries(cookies).map(([name, value]) => ({ name, value, domain: '' })),
          get: (name) => (cookies[name] != null ? { name, value: cookies[name] } : null),
          set: (c) => { if (c?.name) cookies[c.name] = String(c.value ?? ''); },
          remove: (name) => { delete cookies[name]; },
          clear: () => { for (const k of Object.keys(cookies)) delete cookies[k]; },
        }),
      }),
      crypto: Object.freeze({
        md5: hashFn('md5'),
        sha1: hashFn('sha1'),
        sha256: hashFn('sha256'),
        sha512: hashFn('sha512'),
        hash: (alg, data, encoding = 'hex') => hashFn(String(alg).toLowerCase())(data, encoding),
        hmac: (alg, key, data, encoding = 'hex') => {
          const wa = bytesToWordArray(toUint8(data));
          const k = bytesToWordArray(toUint8(key));
          const fn = alg === 'sha1' ? CryptoJS.HmacSHA1 : alg === 'md5' ? CryptoJS.HmacMD5 : alg === 'sha512' ? CryptoJS.HmacSHA512 : CryptoJS.HmacSHA256;
          return formatOut(wordArrayToBytes(fn(wa, k)), encoding);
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
          const out = new Uint8Array(Math.max(0, Math.min(65536, Number(count) || 0)));
          crypto.getRandomValues(out);
          return out;
        },
        uuid: () => (crypto?.randomUUID ? crypto.randomUUID() : `u_${Date.now()}_${Math.random().toString(16).slice(2)}`),
      }),
      codec: Object.freeze({
        utf8: Object.freeze({
          encode: (t) => new TextEncoder().encode(String(t ?? '')),
          decode: (b) => new TextDecoder().decode(toUint8(b)),
        }),
        base64: Object.freeze({
          encode: (b, opts) => bytesToBase64(toUint8(b), Boolean(opts?.url)),
          decode: (t) => base64ToBytes(t),
        }),
        hex: Object.freeze({
          encode: (b) => bytesToHex(toUint8(b)),
          decode: (t) => hexToBytes(t),
        }),
        latin1: Object.freeze({
          encode: (t) => Uint8Array.from(String(t ?? ''), (c) => c.charCodeAt(0) & 0xff),
          decode: (b) => Array.from(toUint8(b), (x) => String.fromCharCode(x)).join(''),
        }),
      }),
      storage: Object.freeze({
        get: (k, fallback) => (k in kv ? kv[k] : fallback !== undefined ? fallback : null),
        set: (k, v) => {
          if (v === undefined || v === null) delete kv[k];
          else kv[k] = v;
          this.persistAll().catch(() => {});
        },
        remove: (k) => { delete kv[k]; this.persistAll().catch(() => {}); },
        keys: () => Object.keys(kv).filter((k) => !k.startsWith('__coda_')),
        clear: () => {
          for (const k of Object.keys(kv)) {
            if (!k.startsWith('__coda_')) delete kv[k];
          }
          this.persistAll().catch(() => {});
        },
      }),
      secrets: Object.freeze({
        get: (slot) => {
          const bag = kv.__coda_secrets;
          return bag && typeof bag === 'object' && slot in bag ? bag[slot] : null;
        },
        set: (slot, value) => {
          if (!kv.__coda_secrets || typeof kv.__coda_secrets !== 'object') kv.__coda_secrets = {};
          if (value == null) delete kv.__coda_secrets[slot];
          else kv.__coda_secrets[slot] = String(value);
          this.persistAll().catch(() => {});
        },
        remove: (slot) => {
          if (kv.__coda_secrets && typeof kv.__coda_secrets === 'object') {
            delete kv.__coda_secrets[slot];
            this.persistAll().catch(() => {});
          }
        },
        legacy: () => null,
      }),
      ui: Object.freeze({
        toast: () => {},
        openExternal: async () => {},
      }),
      device: Object.freeze({
        id: kv.__coda_device_id,
        deviceId: kv.__coda_device_id,
        platform: 'android',
        locale: (typeof navigator !== 'undefined' && navigator.language) || 'zh-Hans',
        language: (typeof navigator !== 'undefined' && navigator.language) || 'zh-Hans',
        appVersion: '0.1.7',
        osVersion: 'Android',
      }),
      i18n: Object.freeze({
        locale: (typeof navigator !== 'undefined' && navigator.language) || 'zh-Hans',
        language: () => (typeof navigator !== 'undefined' && navigator.language) || 'zh-Hans',
        t: (k) => String(k || ''),
        text: (k, values) => {
          let txt = String(k || '');
          if (values && typeof values === 'object') {
            txt = txt.replace(/\{(\w+)\}/g, (m, key) => (values[key] !== undefined ? String(values[key]) : m));
          }
          return txt;
        },
      }),
      log: Object.freeze({
        debug: (...a) => console.debug(`[plugin:${record.id}]`, ...a),
        info: (...a) => console.info(`[plugin:${record.id}]`, ...a),
        warn: (...a) => console.warn(`[plugin:${record.id}]`, ...a),
        error: (...a) => console.error(`[plugin:${record.id}]`, ...a),
      }),
    };
  }

  async activateRecord(id, savedRec) {
    const record = {
      id,
      manifest: savedRec.manifest,
      code: savedRec.code,
      enabled: savedRec.enabled !== false,
      kv: savedRec.kv || {},
      cookies: savedRec.cookies || {},
      registeredSources: new Map(),
      sourceDescriptors: new Map(),
      error: null,
    };
    this.plugins.set(id, record);
    if (!record.enabled) return record;
    try {
      const codaApi = this.buildCodaApi(record);
      const mod = { exports: {} };
      const fn = new Function('module', 'exports', 'coda', 'fetch', 'console', record.code);
      fn(mod, mod.exports, codaApi, codaApi.net.fetch, console);
      const activate = mod.exports?.activate || mod.exports?.default?.activate || (typeof mod.exports === 'function' ? mod.exports : null);
      if (typeof activate !== 'function') throw new Error('Plugin does not export activate(coda)');
      await Promise.resolve(activate(codaApi));
    } catch (err) {
      record.error = String(err?.message || err);
    }
    return record;
  }

  async installFromZipBuffer(arrayBuffer) {
    const zip = await JSZip.loadAsync(arrayBuffer);
    const manifestKey = Object.keys(zip.files).find((k) => !zip.files[k].dir && (k === 'plugin.json' || k.endsWith('/plugin.json')));
    if (!manifestKey) throw new Error('无效的 .codaplugin 包：缺少 plugin.json');
    const prefix = manifestKey.slice(0, manifestKey.length - 'plugin.json'.length);
    const manifest = JSON.parse(await zip.files[manifestKey].async('string'));
    if (!manifest?.id || manifest.coda !== 1) throw new Error('无效的 Coda 插件清单 (coda != 1)');
    const mainKey = prefix + String(manifest.main || 'index.js').replace(/^\.\//, '');
    const mainFile = zip.files[mainKey];
    if (!mainFile) throw new Error(`插件入口文件缺失：${mainKey}`);
    const code = await mainFile.async('string');
    await this.activateRecord(manifest.id, { manifest, code, enabled: true, kv: {}, cookies: {} });
    await this.persistAll();
    return this.listPlugins();
  }

  async installFromUrl(url) {
    const res = await nativeHttp(url, { method: 'GET', timeoutMs: 25000, responseType: 'base64' });
    if (!res.ok || !res.data) throw new Error(`下载插件失败 (HTTP ${res.status})`);
    const bytes = base64ToBytes(res.data);
    return this.installFromZipBuffer(bytes.buffer);
  }

  async setEnabled(pluginId, enabled) {
    const p = this.plugins.get(pluginId);
    if (!p) return this.listPlugins();
    p.enabled = Boolean(enabled);
    if (p.enabled) {
      await this.activateRecord(pluginId, p);
    } else {
      for (const sid of p.registeredSources.keys()) this.sourceToPlugin.delete(sid);
      p.registeredSources.clear();
      p.sourceDescriptors.clear();
    }
    await this.persistAll();
    return this.listPlugins();
  }

  async removePlugin(pluginId) {
    const p = this.plugins.get(pluginId);
    if (p) {
      for (const sid of p.registeredSources.keys()) this.sourceToPlugin.delete(sid);
      this.plugins.delete(pluginId);
      await this.persistAll();
    }
    return this.listPlugins();
  }

  getPluginInfo(pluginId) {
    const p = this.plugins.get(pluginId);
    if (!p) return null;
    const manifest = p.manifest || {};
    return {
      id: p.id,
      name: manifest.name || p.id,
      version: manifest.version || '1.0.0',
      author: manifest.author || '',
      description: manifest.description || '',
      enabled: Boolean(p.enabled),
      loaded: Boolean(p.enabled && !p.error && p.registeredSources.size > 0),
      error: p.error || null,
      sources: [...p.sourceDescriptors.values()],
      registeredSources: [...p.sourceDescriptors.entries()].map(([id, d]) => ({
        id,
        capabilities: d.capabilities,
      })),
      manifest,
    };
  }

  listPlugins() {
    return [...this.plugins.keys()].map((id) => this.getPluginInfo(id));
  }

  listActiveSources() {
    const out = [];
    for (const p of this.plugins.values()) {
      if (!p.enabled || p.error) continue;
      const manifestSources = Array.isArray(p.manifest?.sources) ? p.manifest.sources : [];
      const pick = (t, fallback) => (typeof t === 'string' ? t : t?.['zh-Hans'] || t?.en || Object.values(t || {})[0] || fallback);
      if (manifestSources.length > 0) {
        for (const sm of manifestSources) {
          const desc = p.sourceDescriptors.get(sm.id);
          if (!desc) continue;
          out.push({
            id: sm.id,
            pluginId: p.id,
            name: pick(sm.name, desc.name || sm.id),
            shortName: pick(sm.shortName || sm.name, desc.name || sm.id),
            palette: sm.mark?.palette || ['#fa243c', '#ff6a7a', '#b31227', '#ff9aa6'],
            capabilities: desc.capabilities,
          });
        }
      } else {
        for (const desc of p.sourceDescriptors.values()) {
          out.push({
            id: desc.id,
            pluginId: p.id,
            name: desc.name || desc.id,
            shortName: desc.name || desc.id,
            palette: ['#fa243c', '#ff6a7a', '#b31227', '#ff9aa6'],
            capabilities: desc.capabilities,
          });
        }
      }
    }
    return out;
  }

  hasCapability(sourceId, capability, member) {
    const pluginId = this.sourceToPlugin.get(sourceId);
    const plugin = pluginId ? this.plugins.get(pluginId) : null;
    if (!plugin || !plugin.enabled || plugin.error) return false;
    const def = plugin.registeredSources?.get(sourceId);
    if (!def) return false;
    const capObj = capability ? (def.capabilities?.[capability] ?? def[capability]) : def;
    if (!capObj || typeof capObj !== 'object') return false;
    return member ? typeof capObj[member] === 'function' : true;
  }

  async invoke(sourceId, capability, member, args = []) {
    const pluginId = this.sourceToPlugin.get(sourceId);
    const plugin = pluginId ? this.plugins.get(pluginId) : null;
    if (!plugin || !plugin.enabled || plugin.error) {
      throw new CodaSourceError('source-not-found', `未安装或未启用音源插件：${sourceId}`);
    }
    const def = plugin.registeredSources?.get(sourceId);
    if (!def) throw new CodaSourceError('source-not-found', `未安装或未启用音源插件：${sourceId}`);
    const capObj = capability ? (def.capabilities?.[capability] ?? def[capability]) : def;
    const fn = capObj?.[member];
    if (typeof fn !== 'function') {
      throw new CodaSourceError('not-implemented', `插件 ${sourceId} 不支持 ${capability}.${member}`);
    }
    return await fn.apply(capObj, Array.isArray(args) ? args : [args]);
  }
}
