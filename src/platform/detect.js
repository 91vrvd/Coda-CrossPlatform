// SPDX-License-Identifier: AGPL-3.0-or-later
// Platform detection & viewport helpers for Windows (Electron) & Android (Capacitor).
import { Capacitor } from '@capacitor/core';

export function detectPlatform() {
  const isElectron =
    typeof window !== 'undefined' &&
    Boolean(window.codaAPI && !window.__codaAndroidBridge);
  const isCapacitorNative = Capacitor.isNativePlatform();
  const isAndroidUA =
    typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent || '');
  const isAndroid = isCapacitorNative && Capacitor.getPlatform() === 'android';
  const isMobileViewport =
    typeof window !== 'undefined' && window.innerWidth <= 860;

  return {
    isElectron,
    isCapacitorNative,
    isAndroid,
    isMobile: isAndroid || isAndroidUA || (!isElectron && isMobileViewport),
    platformName: isElectron ? 'windows' : isAndroid ? 'android' : 'web',
  };
}

export function applyPlatformClasses() {
  if (typeof document === 'undefined') return;
  const info = detectPlatform();
  const body = document.body;
  body.classList.toggle('platform-electron', info.isElectron);
  body.classList.toggle('platform-android', info.isAndroid || (!info.isElectron && info.isMobile));
  body.classList.toggle('platform-mobile', info.isMobile);
  body.dataset.platform = info.platformName;
}
