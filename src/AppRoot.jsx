// SPDX-License-Identifier: AGPL-3.0-or-later
import React, { useEffect } from 'react';
import { CodaAppRoot, bindCodaWindowVisibility, useCodaStore } from './legacy/codaApp.js';
import RemoteAnnouncementModal from './features/RemoteAnnouncementModal.jsx';
import MobileBottomNav from './features/MobileBottomNav.jsx';
import TvModeLayer from './features/TvModeLayer.jsx';
import CrashReportModal, { CrashErrorBoundary } from './features/CrashReportModal.jsx';
import ListenTogetherModal from './features/ListenTogetherModal.jsx';
import AIAssistantModal from './features/AIAssistantModal.jsx';
import PlaybackModeSheet from './features/PlaybackModeSheet.jsx';
import QuickPlaylistSwitcherModal from './features/QuickPlaylistSwitcherModal.jsx';
import CinemaHostOverlay from './features/CinemaHostOverlay.jsx';
import { getPlaybackModeMeta } from './features/playbackModeEngine.js';
import { detectPlatform, syncNativeDeviceProfile } from './platform/detect.js';

import { APP_VERSION } from './version.js';

export default function AppRoot() {
  useEffect(() => {
    const unbind = bindCodaWindowVisibility();
    void syncNativeDeviceProfile();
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
      const modeMeta = getPlaybackModeMeta(st.playMode);
      window.codaAPI?.syncAndroidMediaSession?.({
        title: tr?.title || 'Coda Studio',
        artist: tr?.artists ? `${tr.artists} · ${modeMeta.shortTitle}` : modeMeta.shortTitle,
        album: tr?.album || '',
        artwork: tr?.coverUrl || '',
        isPlaying: Boolean(st.isPlaying),
        positionMs: Math.round((st.currentTime || 0) * 1000),
        durationMs: Math.round((st.duration || 0) * 1000),
        playMode: modeMeta.id,
        playModeLabel: modeMeta.label,
      });
    };
    const unsub = useCodaStore.subscribe(pushState);
    const timer = setInterval(pushState, 3000);
    return () => {
      unsub();
      clearInterval(timer);
    };
  }, []);

  const toast = useCodaStore((s) => s.toast);

  return (
    <CrashErrorBoundary appVersion={APP_VERSION}>
      <CodaAppRoot />
      <MobileBottomNav />
      <TvModeLayer />
      <ListenTogetherModal />
      <AIAssistantModal />
      <PlaybackModeSheet />
      <QuickPlaylistSwitcherModal />
      <CrashReportModal appVersion={APP_VERSION} onToast={(msg) => toast?.(msg)} />
      <RemoteAnnouncementModal />
      <CinemaHostOverlay />
    </CrashErrorBoundary>
  );
}
