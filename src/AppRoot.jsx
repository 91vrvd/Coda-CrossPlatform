// SPDX-License-Identifier: AGPL-3.0-or-later
import React, { useEffect } from 'react';
import { CodaAppRoot, bindCodaWindowVisibility, useCodaStore } from './legacy/codaApp.js';
import RemoteAnnouncementModal from './features/RemoteAnnouncementModal.jsx';
import MobileBottomNav from './features/MobileBottomNav.jsx';
import { detectPlatform } from './platform/detect.js';

export default function AppRoot() {
  useEffect(() => {
    const unbind = bindCodaWindowVisibility();
    return () => {
      if (typeof unbind === 'function') unbind();
    };
  }, []);

  // Sync live playback metadata to Android Foreground MediaSession Service
  useEffect(() => {
    const info = detectPlatform();
    if (!info.isAndroid && !window.__codaAndroidBridge) return undefined;
    const pushState = () => {
      const st = useCodaStore.getState();
      const tr = st.currentTrack;
      window.codaAPI?.syncAndroidMediaSession?.({
        title: tr?.title || 'Coda Studio',
        artist: tr?.artists || '',
        album: tr?.album || '',
        artwork: tr?.coverUrl || '',
        isPlaying: Boolean(st.isPlaying),
        positionMs: Math.round((st.currentTime || 0) * 1000),
        durationMs: Math.round((st.duration || 0) * 1000),
      });
    };
    const unsub = useCodaStore.subscribe(pushState);
    const timer = setInterval(pushState, 3000);
    return () => {
      unsub();
      clearInterval(timer);
    };
  }, []);

  return (
    <>
      <CodaAppRoot />
      <MobileBottomNav />
      <RemoteAnnouncementModal />
    </>
  );
}
