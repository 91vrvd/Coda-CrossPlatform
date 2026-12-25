"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.downloadLX = downloadLX;
exports.isScript = isScript;
exports.canonicalLX = canonicalLX;
exports.parseLXRepository = parseLXRepository;
exports.discoverLX = discoverLX;
// SPDX-License-Identifier: AGPL-3.0-or-later
const node_net_1 = require("node:net");
const promises_1 = require("node:dns/promises");
const node_https_1 = require("node:https");
const node_http_1 = require("node:http");
const maxBytes = 5 * 1024 * 1024;
function cleanUrl(raw, base) {
    const url = new URL(raw, base);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.href.length > 4096)
        throw Error('请输入有效的 HTTP 或 HTTPS 地址');
    url.hash = '';
    if (url.hostname === 'github.com' && /^\/[^/]+\/[^/]+\/(?:blob|raw)\//.test(url.pathname)) {
        url.hostname = 'raw.githubusercontent.com';
        url.pathname = url.pathname.replace(/^(\/[^/]+\/[^/]+)\/(?:blob|raw)\//, '$1/');
    }
    return url;
}
function publicAddress(ip) {
    if ((0, node_net_1.isIP)(ip) === 6)
        return /^[23][0-9a-f]{3}:/i.test(ip) && !/^2002:|^2001:(?:db8:|0:|:)/i.test(ip);
    return ((0, node_net_1.isIP)(ip) === 4 &&
        !/^(?:0|10|127|22[4-9]|23\d|24\d|25[0-5])\.|^169\.254\.|^172\.(1[6-9]|2\d|3[01])\.|^192\.168\.|^100\.(6[4-9]|[78]\d|9\d|1[01]\d|12[0-7])\.|^198\.1[89]\./.test(ip));
}
const GITHUB_TOKEN_HOSTS = new Set(['github.com', 'api.github.com', 'raw.githubusercontent.com']);
// Resolve once and pin the address, including on redirects. Never load the
// supplied document in a browser or leak GitHub credentials to non-GitHub hosts.
async function readPage(url, signal, redirects = 0, githubToken) {
    if (redirects > 5)
        throw Error('重定向次数过多');
    const addresses = await (0, promises_1.lookup)(url.hostname.replace(/^\[|\]$/g, ''), { all: true });
    const address = addresses.find((a) => a.family === 4) ?? addresses[0];
    // Some Windows proxy clients synthesize DNS addresses in the benchmark
    // block. Allow these for certificate-checked HTTPS hostnames, never IP literals.
    const virtualDns = url.protocol === 'https:' && url.hostname.includes('.') && !(0, node_net_1.isIP)(url.hostname);
    if (!address ||
        addresses.some((a) => !publicAddress(a.address) && !(virtualDns && /^198\.1[89]\./.test(a.address))))
        throw Error('音源仓库仅支持公网地址');
    const headers = { 'User-Agent': 'Coda-Studio/Windows', 'Accept-Encoding': 'identity' };
    if (githubToken && url.protocol === 'https:' && GITHUB_TOKEN_HOSTS.has(url.hostname.toLowerCase())) {
        headers.Authorization = `Bearer ${githubToken}`;
    }
    return new Promise((resolve, reject) => {
        const req = (url.protocol === 'https:' ? node_https_1.request : node_http_1.request)(url, {
            agent: false,
            signal,
            family: address.family,
            lookup: (_host, _opts, cb) => cb(null, address.address, address.family),
            headers,
        }, (res) => {
            const status = res.statusCode || 0;
            if (status >= 300 && status < 400 && res.headers.location) {
                res.destroy();
                try {
                    const next = cleanUrl(res.headers.location, url.href);
                    if (url.protocol === 'https:' && next.protocol !== 'https:')
                        throw Error('链接跳转至不安全的 HTTP 地址');
                    resolve(readPage(next, signal, redirects + 1, githubToken));
                }
                catch (e) {
                    reject(e);
                }
                return;
            }
            if (status === 403 && GITHUB_TOKEN_HOSTS.has(url.hostname.toLowerCase())) {
                res.destroy();
                reject(Error(githubToken
                    ? 'GitHub 返回 HTTP 403（请检查个人 Token 权限或是否已过期）'
                    : 'GitHub 触发 HTTP 403 访问限流，请在「设置 → 自定义音源」配置个人 GitHub Token 后重试'));
                return;
            }
            if (status !== 200) {
                res.destroy();
                reject(Error('下载失败（HTTP ' + status + '）'));
                return;
            }
            let size = 0;
            const chunks = [];
            res.on('error', reject);
            res.on('data', (buf) => {
                size += buf.length;
                if (size > maxBytes) {
                    res.destroy(Error('内容超过 5 MB 限制'));
                    return;
                }
                chunks.push(buf);
            });
            res.on('end', () => resolve({
                text: Buffer.concat(chunks)
                    .toString('utf8')
                    .replace(/^\uFEFF/, ''),
                url: url.href,
            }));
        });
        req.on('error', reject);
        req.end();
    });
}
async function downloadLX(raw, githubToken) {
    try {
        return await readPage(cleanUrl(raw.trim()), AbortSignal.timeout(16000), 0, githubToken);
    }
    catch (e) {
        if (e.name === 'AbortError')
            throw Error('下载超时，请检查网络或改用其他链接');
        if (e.code)
            throw Error('下载失败，请检查地址或网络（' + e.code + '）');
        throw e;
    }
}
function isScript(text) {
    return (!/^\s*</.test(text) &&
        /\b(?:lx|LX)\b|@name\s+\S+/.test(text) &&
        !/<(?:html|!doctype|body)\b/i.test(text.slice(0, 500)));
}
function canonicalLX(url) {
    const u = cleanUrl(url);
    const raw = u.pathname.match(/^\/(?:https?:\/\/)?raw\.githubusercontent\.com(\/.+)/i);
    return raw ? 'https://raw.githubusercontent.com' + raw[1] + u.search : u.href;
}
function decode(text) {
    return text
        .replace(/&amp;|&#38;/gi, '&')
        .replace(/&#47;|&#x2f;/gi, '/')
        .replace(/&quot;/gi, '"')
        .replace(/&nbsp;/gi, ' ');
}
function fileTitle(url) {
    const parts = new URL(url).pathname.split('/');
    const file = parts.pop().replace(/\.js$/i, '');
    const label = /^(latest|main|index|source)$/i.test(file) ? parts.pop() || file : file;
    try {
        return decodeURIComponent(label);
    }
    catch {
        return label;
    }
}
function parseLXRepository(text, base) {
    const groups = new Map();
    const add = (raw, name = '') => {
        if (groups.size >= 100 || raw.length > 4096)
            return;
        try {
            const u = cleanUrl(decode(raw.trim()), base);
            if (!/\.js$/i.test(u.pathname))
                return;
            const key = canonicalLX(u.href);
            const entry = groups.get(key);
            if (entry) {
                if (u.href !== entry.url && !entry.mirrors.includes(u.href) && entry.mirrors.length < 4) {
                    if (key === u.href) {
                        entry.mirrors.unshift(entry.url);
                        entry.url = u.href;
                    }
                    else
                        entry.mirrors.push(u.href);
                }
            }
            else
                groups.set(key, { name: (name.trim() || fileTitle(key)).slice(0, 95), url: u.href, mirrors: [] });
        }
        catch {
            /* Ignore invalid links in prose. */
        }
    };
    if (/^\s*[\[{]/.test(text)) {
        try {
            const json = JSON.parse(text);
            const stack = [json];
            while (stack.length && groups.size < 100) {
                const obj = stack.pop();
                if (typeof obj === 'string') {
                    if (/^(?:https?:\/\/|\.{0,2}\/).+\.js\b/i.test(obj))
                        add(obj);
                    continue;
                }
                if (!obj || typeof obj !== 'object')
                    continue;
                for (const item of Object.values(obj)) {
                    if (typeof item === 'string' && /\.js(?:[?#]|$)/i.test(item))
                        add(item, typeof obj.name === 'string' ? obj.name : '');
                    else if (item && typeof item === 'object')
                        stack.push(item);
                }
            }
            return [...groups.values()];
        }
        catch {
            /* Markdown may start with a link. */
        }
    }
    let heading = '';
    const body = decode(text.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, ' '));
    // Read headings, anchor destinations and visible text, never script tags or
    // other asset attributes. Static blogs often put raw URLs inside code blocks.
    const tokens = body
        .replace(/<h[2-5]\b[^>]*>([\s\S]*?)<\/h[2-5]>/gi, (_, s) => '\n### ' + s.replace(/<[^>]*>/g, '') + '\n')
        .replace(/<a\b[^>]*?\bhref\s*=\s*["']([^"']+)["'][^>]*>/gi, '\n[$1]($1)\n')
        .replace(/<[^>]*>/g, '\n');
    for (const line of tokens.split(/\r?\n/)) {
        if (/^#{2,5}\s+/.test(line)) {
            heading = line.replace(/^#+\s+/, '').trim();
            continue;
        }
        for (const match of line.matchAll(/(?:https?:\/\/|(?<=\()\s*(?:\.{0,2}\/)?)[^\s"'()\[\]<>|#\x60]+\.js(?:\?[^\s"'()\[\]<>|\x60]*)?(?=$|[\s"'()\[\]<>|#\x60])/gi)) {
            add(match[0], heading);
        }
    }
    return [...groups.values()];
}
async function discoverLX(raw, githubToken) {
    const u = cleanUrl(raw.trim());
    if (/\.js$/i.test(u.pathname))
        return [{ name: fileTitle(u.href), url: u.href, mirrors: [] }];
    if (u.hostname === 'github.com' && /^\/[^/]+\/[^/]+\/?$/.test(u.pathname)) {
        u.hostname = 'raw.githubusercontent.com';
        u.pathname = u.pathname.replace(/\/$/, '') + '/HEAD/README.md';
    }
    const { text, url } = await downloadLX(u.href, githubToken);
    const entries = parseLXRepository(text, url);
    if (entries.length)
        return entries;
    if (isScript(text) && !/^\s*[\[{]/.test(text))
        return [{ name: fileTitle(url), url, mirrors: [] }];
    throw Error('未找到音源，请使用包含 .js 链接的网页、仓库 README 或脚本直链');
}
