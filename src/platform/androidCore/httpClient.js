// SPDX-License-Identifier: AGPL-3.0-or-later
// CORS-free HTTP transport for Android (via Kotlin CodaNativePlugin) with fetch fallback.
import { Capacitor, registerPlugin } from '@capacitor/core';

export const CodaNative = registerPlugin('CodaNative');

export function isAndroidNative() {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function nativeHttp(url, options = {}) {
  const method = String(options.method || 'GET').toUpperCase();
  const headers = { ...(options.headers || {}) };
  const timeoutMs = Number(options.timeoutMs || options.timeout || 15000);
  const responseType = options.responseType || 'text'; // 'text' | 'json' | 'base64'

  let bodyStr = '';
  let bodyIsBase64 = false;
  if (options.body != null) {
    if (typeof options.body === 'string') {
      bodyStr = options.body;
    } else if (options.body instanceof Uint8Array || ArrayBuffer.isView(options.body)) {
      const bytes = options.body instanceof Uint8Array
        ? options.body
        : new Uint8Array(options.body.buffer, options.body.byteOffset, options.body.byteLength);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      bodyStr = btoa(bin);
      bodyIsBase64 = true;
    } else if (options.body instanceof ArrayBuffer) {
      const bytes = new Uint8Array(options.body);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      bodyStr = btoa(bin);
      bodyIsBase64 = true;
    } else {
      bodyStr = JSON.stringify(options.body);
      if (!headers['Content-Type'] && !headers['content-type']) {
        headers['Content-Type'] = 'application/json';
      }
    }
  }

  if (isAndroidNative()) {
    const res = await CodaNative.httpRequest({
      url: String(url),
      method,
      headers,
      body: bodyStr,
      bodyIsBase64,
      timeoutMs,
      binary: responseType === 'base64',
    });
    const status = Number(res?.status || 0);
    const respHeaders = res?.headers || {};
    if (responseType === 'base64') {
      return { status, ok: status >= 200 && status < 300, headers: respHeaders, data: res?.bodyBase64 || '' };
    }
    const text = String(res?.body || '');
    if (responseType === 'json') {
      try {
        return { status, ok: status >= 200 && status < 300, headers: respHeaders, data: JSON.parse(text), text };
      } catch {
        return { status, ok: status >= 200 && status < 300, headers: respHeaders, data: null, text };
      }
    }
    return { status, ok: status >= 200 && status < 300, headers: respHeaders, data: text, text };
  }

  // Web/Preview fallback
  const resp = await fetch(url, {
    method,
    headers,
    body: method === 'GET' || method === 'HEAD' ? undefined : (bodyIsBase64 ? Uint8Array.from(atob(bodyStr), (c) => c.charCodeAt(0)) : (bodyStr || undefined)),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const respHeaders = {};
  resp.headers.forEach((v, k) => { respHeaders[k.toLowerCase()] = v; });
  if (responseType === 'base64') {
    const buf = new Uint8Array(await resp.arrayBuffer());
    let bin = '';
    for (let i = 0; i < buf.length; i++) bin += String.fromCharCode(buf[i]);
    return { status: resp.status, ok: resp.ok, headers: respHeaders, data: btoa(bin) };
  }
  const text = await resp.text();
  if (responseType === 'json') {
    try {
      return { status: resp.status, ok: resp.ok, headers: respHeaders, data: JSON.parse(text), text };
    } catch {
      return { status: resp.status, ok: resp.ok, headers: respHeaders, data: null, text };
    }
  }
  return { status: resp.status, ok: resp.ok, headers: respHeaders, data: text, text };
}

export async function nativeFetchJson(url, headers = {}, timeoutMs = 8000) {
  const res = await nativeHttp(url, { method: 'GET', headers, timeoutMs, responseType: 'json' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.data;
}
