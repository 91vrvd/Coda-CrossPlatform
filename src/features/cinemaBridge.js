// SPDX-License-Identifier: AGPL-3.0-or-later
// Unified cross-platform launcher & preference helper for online 7obo Cinema (https://vrvd.cc.cd/).
import { detectPlatform } from '../platform/detect.js';

export const CINEMA_DEFAULT_URL = 'https://vrvd.cc.cd/';
export const CINEMA_PREF_KEY = 'coda_cinema_shell_enabled_v1';
export const CINEMA_PREF_CHANGED_EVENT = 'coda:cinema-pref-changed';
export const CINEMA_WEB_FALLBACK_EVENT = 'coda:cinema-web-fallback';

export function isCinemaEntryEnabled() {
  try {
    const raw = localStorage.getItem(CINEMA_PREF_KEY);
    if (raw === null || raw === undefined) return true;
    return raw !== '0' && raw !== 'false';
  } catch {
    return true;
  }
}

export function setCinemaEntryEnabled(enabled) {
  const next = Boolean(enabled);
  try {
    localStorage.setItem(CINEMA_PREF_KEY, next ? '1' : '0');
  } catch {
    // ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CINEMA_PREF_CHANGED_EVENT, { detail: { enabled: next } }));
  }
  return next;
}

export function pauseMusicIfPlaying() {
  try {
    const st = typeof window !== 'undefined' ? window.__codaStore?.getState?.() : null;
    if (st?.isPlaying && typeof st.togglePlay === 'function') {
      st.togglePlay(true);
    }
  } catch {
    // ignore
  }
}

export async function openCodaCinema(options = {}) {
  pauseMusicIfPlaying();
  const st = typeof window !== 'undefined' ? window.__codaStore?.getState?.() : null;
  const plat = detectPlatform();
  const payload = {
    url: options.url || CINEMA_DEFAULT_URL,
    theme: options.theme || (st?.themeMode === 'light' ? 'light' : 'dark'),
    isTv: options.isTv !== undefined ? Boolean(options.isTv) : Boolean(plat.isTv),
    reload: Boolean(options.reload),
  };

  if (typeof window !== 'undefined' && typeof window.codaAPI?.openCinema === 'function') {
    const res = await window.codaAPI.openCinema(payload);
    if (res?.fallbackWeb) {
      window.dispatchEvent(new CustomEvent(CINEMA_WEB_FALLBACK_EVENT, { detail: { open: true, url: payload.url } }));
    }
    return res;
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CINEMA_WEB_FALLBACK_EVENT, { detail: { open: true, url: payload.url } }));
  }
  return { ok: true, fallbackWeb: true, url: payload.url };
}

export async function closeCodaCinema() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CINEMA_WEB_FALLBACK_EVENT, { detail: { open: false } }));
    if (typeof window.codaAPI?.closeCinema === 'function') {
      return await window.codaAPI.closeCinema();
    }
  }
  return { ok: true };
}

export async function clearCodaCinemaData() {
  if (typeof window !== 'undefined' && typeof window.codaAPI?.clearCinemaData === 'function') {
    return await window.codaAPI.clearCinemaData();
  }
  return { ok: true };
}
