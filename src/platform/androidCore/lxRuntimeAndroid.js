// SPDX-License-Identifier: AGPL-3.0-or-later
// LX Music 2.0 Custom Source Runtime for Android (`globalThis.lx`) backed by native CORS-free HTTP.
import CryptoJS from 'crypto-js';
import { nativeHttp } from './httpClient.js';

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

function parseHeader(code, fallbackName) {
  const head = String(code || '').slice(0, 4096);
  const grab = (tag) => {
    const m = new RegExp(`@${tag}\\s+([^\\r\\n*]+)`, 'i').exec(head);
    return m ? m[1].trim() : '';
  };
  return {
    name: grab('name') || fallbackName || 'LX 音源',
    description: grab('description') || '',
    version: grab('version') || '1.0.0',
    author: grab('author') || '',
    homepage: grab('homepage') || '',
  };
}

function makeId(name) {
  return 'lx_' + CryptoJS.MD5(String(name)).toString(CryptoJS.enc.Hex).slice(0, 12);
}

export class AndroidLXRuntime {
  constructor(store) {
    this.store = store;
    this.sources = new Map();
    this.state = {};
  }

  async init() {
    const raw = await this.store.getLxRaw();
    this.state = raw?.state || {};
    for (const [id, rec] of Object.entries(raw?.scripts || {})) {
      try {
        await this.activateScript(id, rec.code, rec.filename || rec.name);
      } catch (err) {
        console.warn('[AndroidLX] failed to activate', id, err);
      }
    }
  }

  async persist() {
    const scripts = {};
    for (const [id, s] of this.sources.entries()) {
      scripts[id] = { code: s.code, filename: s.filename, name: s.name };
    }
    await this.store.saveLxRaw({ scripts, state: this.state });
  }

  async activateScript(id, code, filename = 'source.js') {
    const meta = parseHeader(code, filename.replace(/\.js$/i, ''));
    const st = this.state[id] || (this.state[id] = { enabled: true, order: this.sources.size, stats: { ok: 0, fail: 0, avgMs: 0 } });
    const entry = {
      id,
      filename,
      code,
      ...meta,
      enabled: st.enabled !== false,
      order: st.order ?? this.sources.size,
      stats: st.stats || { ok: 0, fail: 0, avgMs: 0 },
      supportedSources: {},
      handler: null,
      status: 'initializing',
      error: null,
    };
    this.sources.set(id, entry);
    if (!entry.enabled) {
      entry.status = 'disabled';
      return entry;
    }

    let initedResolve;
    const initedPromise = new Promise((r) => { initedResolve = r; });
    const lxApi = {
      EVENT_NAMES: { request: 'request', inited: 'inited', updateAlert: 'updateAlert' },
      version: '2.0.0',
      env: 'mobile',
      currentScriptInfo: { name: entry.name, description: entry.description, version: entry.version, author: entry.author, homepage: entry.homepage },
      request(url, options, callback) {
        const cb = typeof options === 'function' ? options : callback;
        const opts = typeof options === 'object' && options ? options : {};
        nativeHttp(url, {
          method: opts.method || 'GET',
          headers: opts.headers || {},
          body: opts.body ?? opts.form ?? opts.formData,
          timeoutMs: opts.timeout || 15000,
          responseType: 'text',
        })
          .then((res) => {
            let body = res.text;
            try { body = JSON.parse(res.text); } catch { /* keep text */ }
            cb?.(null, { statusCode: res.status, headers: res.headers, body }, body);
          })
          .catch((err) => cb?.(err, null, null));
        return () => {};
      },
      on(eventName, handler) {
        if (eventName === 'request' && typeof handler === 'function') entry.handler = handler;
      },
      send(eventName, data) {
        if (eventName === 'inited') {
          entry.supportedSources = data?.sources || {};
          entry.status = 'ready';
          initedResolve?.(true);
        }
        return Promise.resolve();
      },
      utils: {
        crypto: {
          md5: (s) => CryptoJS.MD5(String(s)).toString(CryptoJS.enc.Hex),
          randomBytes: (n) => {
            const b = new Uint8Array(n);
            crypto.getRandomValues(b);
            return b;
          },
        },
        buffer: {
          from: (s) => new TextEncoder().encode(String(s)),
          bufToString: (b) => new TextDecoder().decode(b),
        },
      },
    };

    try {
      const fn = new Function('lx', 'globalThis', 'console', code);
      fn(lxApi, { ...globalThis, lx: lxApi }, console);
      await Promise.race([initedPromise, new Promise((r) => setTimeout(r, 3500))]);
      if (entry.status === 'initializing') entry.status = entry.handler ? 'ready' : 'error';
    } catch (err) {
      entry.status = 'error';
      entry.error = String(err?.message || err);
    }
    return entry;
  }

  listSources() {
    return [...this.sources.values()]
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((s) => ({
        id: s.id,
        name: s.name,
        description: s.description,
        version: s.version,
        author: s.author,
        homepage: s.homepage,
        enabled: s.enabled,
        status: s.status,
        error: s.error,
        supportedSources: s.supportedSources,
        stats: s.stats,
      }));
  }

  async importScriptText(code, filename = 'custom.js') {
    const meta = parseHeader(code, filename);
    const id = makeId(meta.name + ':' + meta.author);
    await this.activateScript(id, code, filename);
    await this.persist();
    return this.listSources();
  }

  async importFromUrl(url, githubToken = '') {
    const headers = {};
    if (githubToken && /github/i.test(url)) headers.Authorization = `Bearer ${githubToken}`;
    const res = await nativeHttp(url, { method: 'GET', headers, timeoutMs: 20000, responseType: 'text' });
    if (!res.ok) throw new Error(`下载音源脚本失败 (HTTP ${res.status})`);
    const fname = url.split('/').pop()?.split('?')[0] || 'remote.js';
    return this.importScriptText(res.text, fname);
  }

  async setEnabled(id, enabled) {
    const s = this.sources.get(id);
    if (!s) return this.listSources();
    s.enabled = Boolean(enabled);
    if (!this.state[id]) this.state[id] = {};
    this.state[id].enabled = s.enabled;
    if (s.enabled) await this.activateScript(id, s.code, s.filename);
    else s.status = 'disabled';
    await this.persist();
    return this.listSources();
  }

  async remove(id) {
    this.sources.delete(id);
    delete this.state[id];
    await this.persist();
    return this.listSources();
  }

  async smartSort() {
    const list = [...this.sources.values()];
    list.sort((a, b) => {
      const score = (x) => (x.stats?.ok || 0) * 100 - (x.stats?.fail || 0) * 40 - (x.stats?.avgMs || 1500) * 0.05;
      return score(b) - score(a);
    });
    list.forEach((s, idx) => {
      s.order = idx;
      if (!this.state[s.id]) this.state[s.id] = {};
      this.state[s.id].order = idx;
    });
    await this.persist();
    return this.listSources();
  }

  async clearStats() {
    for (const s of this.sources.values()) {
      s.stats = { ok: 0, fail: 0, avgMs: 0 };
      if (this.state[s.id]) this.state[s.id].stats = s.stats;
    }
    await this.persist();
    return this.listSources();
  }

  async resolveAudio(track, desiredQuality = 'lossless', options = {}) {
    const lxPlat = CODA_TO_LX_PLATFORM[track?.source];
    if (!lxPlat) return null;
    const scriptId = options?.scriptId || null;
    const excluded = new Set(options?.excludeScriptIds || []);
    const qualities = CODA_QUALITY_TO_LX[desiredQuality] || ['flac', '320k', '128k'];
    const ordered = [...this.sources.values()]
      .filter((s) => {
        if (!s.enabled || !s.handler) return false;
        if (excluded.has(s.id)) return false;
        if (scriptId && s.id !== scriptId) return false;
        return !Object.keys(s.supportedSources).length || Boolean(s.supportedSources[lxPlat]);
      })
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    for (const src of ordered) {
      for (const q of qualities) {
        const started = Date.now();
        try {
          const url = await Promise.race([
            Promise.resolve(src.handler({
              source: lxPlat,
              action: 'musicUrl',
              info: {
                type: q,
                musicInfo: {
                  songmid: String(track.id),
                  id: String(track.id),
                  hash: String(track.hash || track.id),
                  name: track.title || '',
                  singer: track.artists || '',
                  albumName: track.album || '',
                },
              },
            })),
            new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 7000)),
          ]);
          if (typeof url === 'string' && /^https?:\/\//i.test(url)) {
            const ms = Date.now() - started;
            src.stats.ok = (src.stats.ok || 0) + 1;
            src.stats.avgMs = src.stats.avgMs ? Math.round(src.stats.avgMs * 0.7 + ms * 0.3) : ms;
            return {
              url,
              rawUrl: url,
              quality: q,
              sourceName: src.name,
              sourceId: src.id,
              scriptId: src.id,
              scriptName: src.name,
              provider: `自定义音源 · ${src.name}`,
              providerKey: `lx:${src.id}`,
            };
          }
        } catch {
          src.stats.fail = (src.stats.fail || 0) + 1;
        }
      }
    }
    return null;
  }
}
