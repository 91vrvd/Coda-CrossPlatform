// SPDX-License-Identifier: AGPL-3.0-or-later
// Platform detection & viewport helpers for Windows (Electron), Android Phone/Tablet, and Android TV.
import { Capacitor } from '@capacitor/core';

export const TV_MODE_OVERRIDE_KEY = 'coda_tv_mode_override_v1';
export const TV_MODE_CHANGED_EVENT = 'coda:tv-mode-changed';

const UA_TV_PATTERNS = [
  /\bAndroid\s*TV\b/i,
  /\bGoogleTV\b/i,
  /\bSmartTV\b/i,
  /\bAFT[A-Z0-9]{1,5}\b/i,
  /\bBRAVIA\b/i,
  /\bSHIELD\s*Android\s*TV\b/i,
  /\bMiTV\b/i,
  /\bMiBOX\b/i,
  /\bRedmiTV\b/i,
  /\bFFALCON\b/i,
  /\bVIDAA\b/i,
  /\bCoocaa\b/i,
  /\bDangbei\b/i,
  /\bXGIMI\b/i,
  /\bJMGO\b/i,
  /\bFengmi\b/i,
  /\bZidoo\b/i,
  /\bTVBox\b/i,
  /\bCrKey\b/i,
];

export function readNativeDeviceProfile() {
  try {
    if (typeof window !== 'undefined' && window.__codaNativeDeviceProfile && typeof window.__codaNativeDeviceProfile === 'object') {
      return window.__codaNativeDeviceProfile;
    }
    if (typeof window !== 'undefined' && window.__CodaAndroidDeviceBridge?.getJson) {
      const parsed = JSON.parse(window.__CodaAndroidDeviceBridge.getJson() || '{}');
      if (parsed && typeof parsed === 'object') {
        window.__codaNativeDeviceProfile = parsed;
        return parsed;
      }
    }
  } catch {
    // ignore malformed bridge json
  }
  return null;
}

/**
 * Asynchronously fetches device profile via Capacitor plugin to eliminate any
 * addJavascriptInterface timing race on first paint (e.g. Android TV boxes).
 */
export async function syncNativeDeviceProfile() {
  try {
    if (typeof window === 'undefined' || !window.codaAPI?.getDeviceProfile) return null;
    const profile = await window.codaAPI.getDeviceProfile();
    if (profile && typeof profile === 'object') {
      window.__codaNativeDeviceProfile = profile;
      applyPlatformClasses();
      const info = detectPlatform();
      window.dispatchEvent(new CustomEvent(TV_MODE_CHANGED_EVENT, { detail: info }));
      return info;
    }
  } catch {
    // ignore
  }
  return null;
}

export function getTvModeOverride() {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(TV_MODE_OVERRIDE_KEY) : null;
    if (raw === 'on' || raw === 'off' || raw === 'auto') return raw;
  } catch {
    // ignore storage errors
  }
  return 'auto';
}

export function setTvModeOverride(mode) {
  const normalized = mode === 'on' || mode === 'off' ? mode : 'auto';
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(TV_MODE_OVERRIDE_KEY, normalized);
    }
  } catch {
    // ignore storage errors
  }
  applyPlatformClasses();
  const info = detectPlatform();
  try {
    window.codaAPI?.setTvDisplayMode?.(info.isTv);
  } catch {
    // non-fatal
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(TV_MODE_CHANGED_EVENT, { detail: info }));
  }
  return info;
}

/**
 * Pure TV detection helper (unit-testable across mainstream TV brands & phones).
 */
export function detectTvFromEnv({
  override = 'auto',
  nativeProfile = null,
  userAgent = '',
  hasCoarsePointer = false,
  hasAnyHover = true,
  innerWidth = 1280,
  innerHeight = 720,
} = {}) {
  if (override === 'on') {
    return {
      isTv: true,
      brandLabel: nativeProfile?.brandLabel && nativeProfile.brandLabel !== 'Android'
        ? nativeProfile.brandLabel
        : 'TV 大屏模式',
      reason: 'manual_override',
    };
  }
  if (override === 'off') {
    return { isTv: false, brandLabel: '', reason: 'manual_disabled' };
  }
  if (nativeProfile && typeof nativeProfile.isTv === 'boolean') {
    return {
      isTv: nativeProfile.isTv,
      brandLabel: nativeProfile.brandLabel || (nativeProfile.isTv ? 'Android TV' : ''),
      reason: nativeProfile.reason || 'native_bridge',
    };
  }
  const ua = String(userAgent || '');
  if (UA_TV_PATTERNS.some((re) => re.test(ua))) {
    return { isTv: true, brandLabel: 'Android TV', reason: 'user_agent' };
  }
  // Fallback for non-touch landscape Android WebViews (e.g. domestic AOSP boxes without Leanback)
  if (/Android/i.test(ua) && !/Mobile/i.test(ua) && !hasCoarsePointer && !hasAnyHover && innerWidth >= 960 && innerWidth > innerHeight) {
    return { isTv: true, brandLabel: 'Android TV', reason: 'non_touch_landscape' };
  }
  return { isTv: false, brandLabel: '', reason: 'default' };
}

export function detectPlatform() {
  const isElectron =
    typeof window !== 'undefined' &&
    Boolean(window.codaAPI && !window.__codaAndroidBridge);
  const isCapacitorNative = Capacitor.isNativePlatform();
  const ua = typeof navigator !== 'undefined' ? (navigator.userAgent || '') : '';
  const isAndroidUA = /Android/i.test(ua);
  const isAndroid = isCapacitorNative && Capacitor.getPlatform() === 'android';
  const innerWidth = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const innerHeight = typeof window !== 'undefined' ? window.innerHeight : 720;
  const isMobileViewport = innerWidth <= 860;

  let hasCoarsePointer = false;
  let hasAnyHover = true;
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      hasCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
      hasAnyHover = window.matchMedia('(any-hover: hover)').matches;
    }
  } catch {
    // ignore
  }

  const nativeProfile = readNativeDeviceProfile();
  const tvOverride = getTvModeOverride();
  const tvInfo = detectTvFromEnv({
    override: tvOverride,
    nativeProfile,
    userAgent: ua,
    hasCoarsePointer,
    hasAnyHover,
    innerWidth,
    innerHeight,
  });

  const isTv = tvInfo.isTv;
  const isMobile = !isTv && (isAndroid || isAndroidUA || (!isElectron && isMobileViewport));

  return {
    isElectron,
    isCapacitorNative,
    isAndroid,
    isTv,
    tvBrandLabel: tvInfo.brandLabel,
    tvReason: tvInfo.reason,
    tvOverride,
    isMobile,
    platformName: isTv
      ? (isAndroid ? 'android-tv' : 'tv')
      : isElectron
        ? 'windows'
        : isAndroid
          ? 'android'
          : 'web',
  };
}

export function applyPlatformClasses() {
  if (typeof document === 'undefined') return;
  const info = detectPlatform();
  const body = document.body;
  body.classList.toggle('platform-electron', info.isElectron && !info.isTv);
  body.classList.toggle('platform-android', !info.isTv && (info.isAndroid || (!info.isElectron && info.isMobile)));
  body.classList.toggle('platform-mobile', info.isMobile);
  body.classList.toggle('platform-tv', info.isTv);
  body.dataset.platform = info.platformName;

  if (typeof window !== 'undefined') {
    window.__setCodaTvMode = (mode) => setTvModeOverride(mode);
    window.__toggleCodaTvMode = () => {
      const cur = detectPlatform();
      return setTvModeOverride(cur.isTv ? 'off' : 'on');
    };
  }
}
