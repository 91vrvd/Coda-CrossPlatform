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

const LX_PLATFORMS = ['kw', 'kg', 'tx', 'wy', 'mg', 'qs'];
const LX_ALIASES = { qsvip: 'qs' };
const GITHUB_TOKEN_HOSTS = new Set(['github.com', 'api.github.com', 'raw.githubusercontent.com']);

export function normalizeStats(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    successCount: Number(src.successCount ?? src.ok ?? 0) || 0,
    failCount: Number(src.failCount ?? src.fail ?? 0) || 0,
    avgLatencyMs: Number(src.avgLatencyMs ?? src.avgMs ?? 0) || 0,
    lastFailureReason: src.lastFailureReason || undefined,
  };
}

export function normalizeDeclaredPlatforms(declared, sourceKeys = {}) {
  const src = declared && typeof declared === 'object' ? declared : {};
  const out = {};
  const normalizeEntry = (key, s) => ({
    name: typeof s.name === 'string' ? s.name : key,
    actions: Array.isArray(s.actions) ? s.actions.filter((a) => typeof a === 'string') : ['musicUrl'],
    qualitys: Array.isArray(s.qualitys) ? s.qualitys.filter((q) => typeof q === 'string') : ['320k', '128k'],
  });
  for (const p of LX_PLATFORMS) {
    const s = src[p];
    if (s && typeof s === 'object' && (s.type == null || s.type === 'music')) {
      out[p] = normalizeEntry(p, s);
    }
  }
  for (const [alias, target] of Object.entries(LX_ALIASES)) {
    const s = src[alias];
    if (s && typeof s === 'object' && (s.type == null || s.type === 'music') && !out[target]) {
      out[target] = normalizeEntry(target, s);
      sourceKeys[target] = alias;
    }
  }
  for (const [k, s] of Object.entries(src)) {
    if (out[k] || LX_ALIASES[k]) continue;
    if (s && typeof s === 'object' && (s.type == null || s.type === 'music')) {
      out[k] = normalizeEntry(k, s);
    }
  }
  return out;
}

function cleanLxUrl(raw, base) {
  const url = new URL(raw, base);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.href.length > 4096) {
    throw new Error('请输入有效的 HTTP 或 HTTPS 地址');
  }
  url.hash = '';
  if (url.hostname === 'github.com' && /^\/[^/]+\/[^/]+\/(?:blob|raw)\//.test(url.pathname)) {
    url.hostname = 'raw.githubusercontent.com';
    url.pathname = url.pathname.replace(/^(\/[^/]+\/[^/]+)\/(?:blob|raw)\//, '$1/');
  }
  return url;
}

export function isValidLxScript(text) {
  const s = String(text || '');
  return (
    !/^\s*</.test(s) &&
    /\b(?:lx|LX)\b|@name\s+\S+/.test(s) &&
    !/<(?:html|!doctype|body)\b/i.test(s.slice(0, 500))
  );
}

export function canonicalLxUrl(url) {
  const u = cleanLxUrl(url);
  const raw = u.pathname.match(/^\/(?:https?:\/\/)?raw\.githubusercontent\.com(\/.+)/i);
  return raw ? 'https://raw.githubusercontent.com' + raw[1] + u.search : u.href;
}

function decodeHtmlEntities(text) {
  return String(text || '')
    .replace(/&amp;|&#38;/gi, '&')
    .replace(/&#47;|&#x2f;/gi, '/')
    .replace(/&quot;/gi, '"')
    .replace(/&nbsp;/gi, ' ');
}

function fileTitleFromUrl(url) {
  try {
    const parts = new URL(url).pathname.split('/');
    const file = (parts.pop() || '').replace(/\.js$/i, '');
    const label = /^(latest|main|index|source)$/i.test(file) ? parts.pop() || file : file;
    try {
      return decodeURIComponent(label);
    } catch {
      return label;
    }
  } catch {
    return 'LX 音源';
  }
}

export function parseLXRepositoryAndroid(text, base) {
  const groups = new Map();
  const add = (raw, name = '') => {
    if (groups.size >= 100 || !raw || raw.length > 4096) return;
    try {
      const u = cleanLxUrl(decodeHtmlEntities(raw.trim()), base);
      if (!/\.js$/i.test(u.pathname)) return;
      const key = canonicalLxUrl(u.href);
      const entry = groups.get(key);
      if (entry) {
        if (u.href !== entry.url && !entry.mirrors.includes(u.href) && entry.mirrors.length < 4) {
          if (key === u.href) {
            entry.mirrors.unshift(entry.url);
            entry.url = u.href;
          } else {
            entry.mirrors.push(u.href);
          }
        }
      } else {
        groups.set(key, {
          name: (String(name || '').trim() || fileTitleFromUrl(key)).slice(0, 95),
          url: u.href,
          mirrors: [],
        });
      }
    } catch {
      /* Ignore invalid links in prose. */
    }
  };

  const content = String(text || '').replace(/^\uFEFF/, '');
  if (/^\s*[\[{]/.test(content)) {
    try {
      const json = JSON.parse(content);
      const stack = [json];
      while (stack.length && groups.size < 100) {
        const obj = stack.pop();
        if (typeof obj === 'string') {
          if (/^(?:https?:\/\/|\.{0,2}\/).+\.js\b/i.test(obj)) add(obj);
          continue;
        }
        if (!obj || typeof obj !== 'object') continue;
        for (const item of Object.values(obj)) {
          if (typeof item === 'string' && /\.js(?:[?#]|$)/i.test(item)) {
            add(item, typeof obj.name === 'string' ? obj.name : '');
          } else if (item && typeof item === 'object') {
            stack.push(item);
          }
        }
      }
      return [...groups.values()];
    } catch {
      /* Markdown may start with a link. */
    }
  }

  let heading = '';
  const body = decodeHtmlEntities(
    content.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, ' '),
  );
  const tokens = body
    .replace(/<h[2-5]\b[^>]*>([\s\S]*?)<\/h[2-5]>/gi, (_, s) => '\n### ' + s.replace(/<[^>]*>/g, '') + '\n')
    .replace(/<a\b[^>]*?\bhref\s*=\s*["']([^"']+)["'][^>]*>/gi, '\n[$1]($1)\n')
    .replace(/<[^>]*>/g, '\n');

  for (const line of tokens.split(/\r?\n/)) {
    if (/^#{2,5}\s+/.test(line)) {
      heading = line.replace(/^#+\s+/, '').trim();
      continue;
    }
    for (const match of line.matchAll(/(?:https?:\/\/|(?<=\()\s*(?:\.{0,2}\/)?)[^\s"'()\[\]<>|#`]+\.js(?:\?[^\s"'()\[\]<>|`]*)?(?=$|[\s"'()\[\]<>|#`])/gi)) {
      add(match[0], heading);
    }
  }
  return [...groups.values()];
}

function githubAuthHeaders(urlObj, githubToken) {
  const headers = { 'User-Agent': 'Coda-Studio/Android' };
  if (githubToken && urlObj.protocol === 'https:' && GITHUB_TOKEN_HOSTS.has(urlObj.hostname.toLowerCase())) {
    headers.Authorization = `Bearer ${githubToken}`;
  }
  return headers;
}

export async function discoverLXAndroid(raw, githubToken = '') {
  const u = cleanLxUrl(String(raw || '').trim());
  if (/\.js$/i.test(u.pathname)) {
    return [{ name: fileTitleFromUrl(u.href), url: u.href, mirrors: [] }];
  }
  if (u.hostname === 'github.com' && /^\/[^/]+\/[^/]+\/?$/.test(u.pathname)) {
    u.hostname = 'raw.githubusercontent.com';
    u.pathname = u.pathname.replace(/\/$/, '') + '/HEAD/README.md';
  }
  const res = await nativeHttp(u.href, {
    method: 'GET',
    headers: githubAuthHeaders(u, githubToken),
    timeoutMs: 16000,
    responseType: 'text',
  });
  if (res.status === 403 && GITHUB_TOKEN_HOSTS.has(u.hostname.toLowerCase())) {
    throw new Error(
      githubToken
        ? 'GitHub 返回 HTTP 403（请检查个人 Token 权限或是否已过期）'
        : 'GitHub 触发 HTTP 403 访问限流，请在「设置 → 自定义音源」配置个人 GitHub Token 后重试',
    );
  }
  if (!res.ok) throw new Error(`下载失败（HTTP ${res.status}）`);
  const entries = parseLXRepositoryAndroid(res.text, u.href);
  if (entries.length) return entries;
  if (isValidLxScript(res.text) && !/^\s*[\[{]/.test(res.text)) {
    return [{ name: fileTitleFromUrl(u.href), url: u.href, mirrors: [] }];
  }
  throw new Error('未找到音源，请使用包含 .js 链接的网页、仓库 README 或脚本直链');
}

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

function extractLxUrlFromResult(rawResult) {
  if (typeof rawResult === 'string' && /^https?:\/\//i.test(rawResult)) {
    return rawResult;
  }
  if (rawResult && typeof rawResult === 'object') {
    const holder = rawResult.url || rawResult.playUrl || rawResult.music_url
      ? rawResult
      : rawResult.data;
    const addr = holder?.url || holder?.playUrl || holder?.music_url;
    if (typeof addr === 'string' && /^https?:\/\//i.test(addr)) {
      return addr;
    }
  }
  return '';
}

function toSourceDto(s) {
  const platforms = s.platforms && typeof s.platforms === 'object'
    ? { ...s.platforms }
    : s.supportedSources && typeof s.supportedSources === 'object'
      ? { ...s.supportedSources }
      : {};
  const enabled = Boolean(s.enabled);
  const loaded = Boolean(enabled && !s.error && (s.loaded || s.status === 'ready'));
  return {
    id: s.id,
    fileName: s.filename,
    name: s.name,
    description: s.description,
    version: s.version,
    author: s.author,
    homepage: s.homepage,
    enabled,
    priority: s.priority ?? s.order ?? 0,
    loaded,
    status: s.status,
    error: s.error || undefined,
    platforms,
    supportedSources: platforms,
    stats: normalizeStats(s.stats),
  };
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
      this.state[id] = {
        enabled: Boolean(s.enabled),
        priority: s.priority ?? s.order ?? 0,
        order: s.priority ?? s.order ?? 0,
        stats: normalizeStats(s.stats),
      };
    }
    await this.store.saveLxRaw({ scripts, state: this.state });
  }

  async activateScript(id, code, filename = 'source.js') {
    const meta = parseHeader(code, String(filename || 'source.js').replace(/\.js$/i, ''));
    const existingState = this.state[id];
    const prio = existingState?.priority ?? existingState?.order ?? this.sources.size;
    const normalizedStats = normalizeStats(existingState?.stats);
    const st = existingState || (this.state[id] = {
      enabled: true,
      priority: prio,
      order: prio,
      stats: normalizedStats,
    });
    st.stats = normalizedStats;
    st.priority = prio;
    st.order = prio;

    const entry = {
      id,
      filename,
      code,
      ...meta,
      enabled: st.enabled !== false,
      priority: prio,
      order: prio,
      stats: st.stats,
      platforms: {},
      supportedSources: {},
      sourceKeys: {},
      handler: null,
      status: 'initializing',
      loaded: false,
      error: null,
    };
    this.sources.set(id, entry);
    if (!entry.enabled) {
      entry.status = 'disabled';
      entry.loaded = false;
      return entry;
    }

    let initedResolve;
    const initedPromise = new Promise((r) => { initedResolve = r; });
    const lxApi = {
      EVENT_NAMES: { request: 'request', inited: 'inited', updateAlert: 'updateAlert' },
      version: '2.0.0',
      env: 'mobile',
      currentScriptInfo: {
        name: entry.name,
        description: entry.description,
        version: entry.version,
        author: entry.author,
        homepage: entry.homepage,
        rawScript: code,
      },
      request(url, options, callback) {
        const cb = typeof options === 'function' ? options : callback;
        const opts = typeof options === 'object' && options ? options : {};
        const headers = { ...(opts.headers || {}) };
        let bodyPayload = opts.body;
        if (opts.form && typeof opts.form === 'object') {
          bodyPayload = new URLSearchParams(opts.form).toString();
          if (!Object.keys(headers).some((k) => k.toLowerCase() === 'content-type')) {
            headers['Content-Type'] = 'application/x-www-form-urlencoded';
          }
        } else if (bodyPayload === undefined && opts.formData !== undefined) {
          bodyPayload = opts.formData;
        }
        nativeHttp(url, {
          method: opts.method || 'GET',
          headers,
          body: bodyPayload,
          timeoutMs: opts.timeout || 15000,
          responseType: 'text',
        })
          .then((res) => {
            let body = res.text;
            try { body = JSON.parse(res.text); } catch { /* keep text */ }
            cb?.(null, { statusCode: res.status, headers: res.headers, body, raw: res.text }, body);
          })
          .catch((err) => cb?.(err, null, null));
        return () => {};
      },
      on(eventName, handler) {
        if (eventName === 'request' && typeof handler === 'function') entry.handler = handler;
      },
      send(eventName, data) {
        if (eventName === 'inited') {
          const normalized = normalizeDeclaredPlatforms(data?.sources || {}, entry.sourceKeys);
          entry.platforms = normalized;
          entry.supportedSources = normalized;
          entry.loaded = Object.keys(normalized).length > 0;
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
      if (entry.status === 'initializing') {
        entry.status = entry.handler ? 'ready' : 'error';
        entry.loaded = Boolean(entry.handler && (Object.keys(entry.platforms).length > 0 || entry.status === 'ready'));
        if (!entry.handler && !entry.error) {
          entry.error = '脚本初始化超时或未声明可用平台';
        }
      }
    } catch (err) {
      entry.status = 'error';
      entry.loaded = false;
      entry.error = String(err?.message || err);
    }
    return entry;
  }

  listSources() {
    return [...this.sources.values()]
      .sort((a, b) => (a.priority ?? a.order ?? 0) - (b.priority ?? b.order ?? 0))
      .map(toSourceDto);
  }

  async importScriptTextAndReturnMeta(code, filename = 'custom.js') {
    const meta = parseHeader(code, filename);
    const id = makeId(meta.name + ':' + meta.author);
    const existing = this.sources.get(id);
    if (existing && existing.code === code && !existing.error) {
      return { ...toSourceDto(existing), unchanged: true };
    }
    const entry = await this.activateScript(id, code, filename);
    await this.persist();
    return { ...toSourceDto(entry), unchanged: false };
  }

  async importScriptText(code, filename = 'custom.js') {
    await this.importScriptTextAndReturnMeta(code, filename);
    return this.listSources();
  }

  async importFromUrl(url, githubToken = '') {
    const u = cleanLxUrl(String(url || '').trim());
    const res = await nativeHttp(u.href, {
      method: 'GET',
      headers: githubAuthHeaders(u, githubToken),
      timeoutMs: 20000,
      responseType: 'text',
    });
    if (res.status === 403 && GITHUB_TOKEN_HOSTS.has(u.hostname.toLowerCase())) {
      throw new Error(
        githubToken
          ? 'GitHub 返回 HTTP 403（请检查个人 Token 权限或是否已过期）'
          : 'GitHub 触发 HTTP 403 访问限流，请在「设置 → 自定义音源」配置个人 GitHub Token 后重试',
      );
    }
    if (!res.ok) throw new Error(`下载音源脚本失败 (HTTP ${res.status})`);
    const code = String(res.text || '').replace(/^\uFEFF/, '');
    if (!isValidLxScript(code)) {
      throw new Error('链接返回的不是 LX 音源脚本，请先解析仓库或检查链接');
    }
    for (const s of this.sources.values()) {
      if (s.code === code && !s.error) {
        return { ...toSourceDto(s), unchanged: true };
      }
    }
    const fname = u.pathname.split('/').pop() || 'remote.js';
    const meta = await this.importScriptTextAndReturnMeta(code, fname);
    if (meta.error) {
      throw new Error(meta.error);
    }
    return meta;
  }

  async setEnabled(id, enabled) {
    const s = this.sources.get(id);
    if (!s) return this.listSources();
    s.enabled = Boolean(enabled);
    if (!this.state[id]) this.state[id] = {};
    this.state[id].enabled = s.enabled;
    if (s.enabled) {
      await this.activateScript(id, s.code, s.filename);
    } else {
      s.status = 'disabled';
      s.loaded = false;
    }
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
      const score = (x) => {
        const st = normalizeStats(x.stats);
        const total = st.successCount + st.failCount;
        const rate = total > 0 ? (st.successCount + 1) / (total + 2) : 0.5;
        const latencyPenalty = st.avgLatencyMs > 0 ? Math.min(0.45, st.avgLatencyMs / 8000) : 0.12;
        return rate - latencyPenalty;
      };
      return score(b) - score(a);
    });
    list.forEach((s, idx) => {
      s.priority = idx;
      s.order = idx;
      if (!this.state[s.id]) this.state[s.id] = {};
      this.state[s.id].priority = idx;
      this.state[s.id].order = idx;
    });
    await this.persist();
    return this.listSources();
  }

  async clearStats() {
    for (const s of this.sources.values()) {
      s.stats = normalizeStats(null);
      if (this.state[s.id]) this.state[s.id].stats = s.stats;
    }
    await this.persist();
    return this.listSources();
  }

  async benchmarkLatency() {
    const testSong = {
      id: '186016',
      title: '晴天',
      artists: '周杰伦',
      album: '叶惠美',
      durationMs: 269000,
      data: { songmid: '0039MnYb0qxYhV', strMediaMid: '0039MnYb0qxYhV' },
    };
    const enabled = [...this.sources.values()].filter((s) => s.enabled && s.handler && !s.error);
    await Promise.all(enabled.map(async (s) => {
      const plats = s.platforms || s.supportedSources || {};
      const plat = plats.wy ? 'wy' : plats.tx ? 'tx' : Object.keys(plats)[0];
      if (!plat) return;
      const scriptSourceKey = s.sourceKeys?.[plat] || plat;
      const st = s.stats = normalizeStats(s.stats);
      const started = Date.now();
      try {
        const raw = await Promise.race([
          Promise.resolve(s.handler({
            source: scriptSourceKey,
            action: 'musicUrl',
            info: {
              type: '320k',
              musicInfo: {
                name: testSong.title,
                singer: testSong.artists,
                source: plat,
                songmid: testSong.data.songmid,
                strMediaMid: testSong.data.strMediaMid,
                hash: testSong.id,
                id: testSong.id,
                songId: testSong.id,
                albumName: testSong.album,
                interval: '4:29',
                meta: {
                  songId: testSong.id,
                  songmid: testSong.data.songmid,
                  strMediaMid: testSong.data.strMediaMid,
                  hash: testSong.id,
                  albumName: testSong.album,
                },
              },
            },
          })),
          new Promise((_, rej) => setTimeout(() => rej(new Error('测速超时')), 7000)),
        ]);
        const url = extractLxUrlFromResult(raw);
        if (url) {
          st.successCount += 1;
          st.avgLatencyMs = Date.now() - started;
          st.lastFailureReason = undefined;
        } else {
          st.failCount += 1;
          st.lastFailureReason = '测速未返回播放地址';
        }
      } catch (err) {
        st.failCount += 1;
        st.lastFailureReason = String(err?.message || '测速超时');
      }
    }));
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
        const plats = s.platforms || s.supportedSources || {};
        return !Object.keys(plats).length || Boolean(plats[lxPlat]);
      })
      .sort((a, b) => (a.priority ?? a.order ?? 0) - (b.priority ?? b.order ?? 0));

    const extra = track?.data || {};
    const singer = Array.isArray(track?.artists)
      ? track.artists.map((a) => a?.name || a).filter(Boolean).join('、')
      : String(track?.artists || '');
    const albumName = typeof track?.album === 'string' ? track.album : track?.album?.name || '';
    const songId = String(track?.id || '');
    const qqMid = String(extra.songmid || extra.mid || extra.qqMid || songId);
    const qqMediaMid = String(extra.strMediaMid || extra.mediaMid || qqMid);
    const hash = String(track?.hash || extra.kugouHash || extra.hash || songId);
    const albumId = String(extra.kugouAlbumId || extra.albumId || '');
    const albumAudioId = String(extra.kugouAlbumAudioId || extra.kugouMixSongID || '');
    const interval = track?.durationMs
      ? `${Math.floor(track.durationMs / 60000)}:${String(Math.floor((track.durationMs % 60000) / 1000)).padStart(2, '0')}`
      : '';

    for (const src of ordered) {
      const scriptSourceKey = src.sourceKeys?.[lxPlat] || lxPlat;
      const st = src.stats = normalizeStats(src.stats);
      for (const q of qualities) {
        const started = Date.now();
        try {
          const rawResult = await Promise.race([
            Promise.resolve(src.handler({
              source: scriptSourceKey,
              action: 'musicUrl',
              info: {
                type: q,
                musicInfo: {
                  songmid: qqMid,
                  strMediaMid: qqMediaMid,
                  id: songId,
                  songId,
                  hash,
                  albumId,
                  albumAudioId,
                  rid: String(extra.rid || extra.musicrid || songId),
                  name: track.title || '',
                  singer,
                  albumName,
                  source: lxPlat,
                  interval,
                  meta: {
                    songId,
                    songmid: qqMid,
                    strMediaMid: qqMediaMid,
                    hash,
                    albumId,
                    albumAudioId,
                    albumName,
                  },
                },
              },
            })),
            new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 7000)),
          ]);
          const url = extractLxUrlFromResult(rawResult);
          if (url) {
            const ms = Date.now() - started;
            st.successCount += 1;
            st.avgLatencyMs = st.avgLatencyMs > 0 ? Math.round(st.avgLatencyMs * 0.7 + ms * 0.3) : ms;
            st.lastFailureReason = undefined;
            this.persist().catch(() => {});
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
          st.failCount += 1;
          st.lastFailureReason = '未返回播放地址';
        } catch (err) {
          st.failCount += 1;
          st.lastFailureReason = String(err?.message || 'timeout');
        }
      }
      this.persist().catch(() => {});
    }
    return null;
  }
}
