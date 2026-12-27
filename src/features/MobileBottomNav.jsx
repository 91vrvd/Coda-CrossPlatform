// SPDX-License-Identifier: AGPL-3.0-or-later
// Mobile bottom navigation bar + Android hardware Back button handler.
import React, { useEffect, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { useCodaStore } from '../legacy/codaApp.js';
import { detectPlatform } from '../platform/detect.js';

const TABS = [
  { id: 'home', label: '首页', icon: '⌂' },
  { id: 'explore', label: '发现', icon: '◎' },
  { id: 'library', label: '音乐库', icon: '♫' },
  { id: 'plugins', label: '插件音源', icon: '⊞' },
  { id: 'account', label: '设置', icon: '⚙' },
];

export default function MobileBottomNav() {
  const activeTab = useCodaStore((s) => s.activeTab);
  const setTab = useCodaStore((s) => s.setTab);
  const nowPlayingOpen = useCodaStore((s) => s.nowPlayingOpen);
  const drivingModeOpen = useCodaStore((s) => s.drivingModeOpen);
  const mvOpen = useCodaStore((s) => s.mvOpen);
  const [isMobile, setIsMobile] = useState(() => detectPlatform().isMobile);

  useEffect(() => {
    const onResize = () => setIsMobile(detectPlatform().isMobile);
    window.addEventListener('resize', onResize);
    window.addEventListener('coda:tv-mode-changed', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('coda:tv-mode-changed', onResize);
    };
  }, []);

  // Android hardware back button handling (TV mode uses TvModeLayer's double-back & stage stack)
  useEffect(() => {
    const info = detectPlatform();
    if (!info.isAndroid || info.isTv) return undefined;
    let handle = null;
    CapApp.addListener('backButton', () => {
      const st = useCodaStore.getState();
      if (st.contextMenu) return st.closeTrackContextMenu?.();
      if (st.lyricShareModalOpen) return st.setLyricShareModalOpen?.(false);
      if (st.playerActionBarModalOpen) return st.setPlayerActionBarModalOpen?.(false);
      if (st.transferModal) return st.closeTransferModal?.();
      if (st.detailedEqOpen) return st.setDetailedEqOpen?.(false);
      if (st.moreTuningOpen) return st.setMoreTuningOpen?.(false);
      if (st.drivingModeOpen) return st.setDrivingModeOpen?.(false);
      if (st.mvOpen) return st.setMvOpen?.(false);
      if (st.nowPlayingOpen) return st.setNowPlayingOpen?.(false);
      if (st.queueDrawerOpen) return st.setQueueDrawerOpen?.(false);
      if (Array.isArray(st.navHistory) && st.navHistory.length > 0) {
        return st.goBack?.();
      }
      if (st.activeTab !== 'home') {
        return st.setTab?.('home');
      }
      // Minimize instead of killing playback
      CapApp.minimizeApp?.();
    }).then((h) => {
      handle = h;
    }).catch(() => {});
    return () => {
      handle?.remove?.();
    };
  }, []);

  if (!isMobile || nowPlayingOpen || drivingModeOpen || mvOpen) return null;

  return (
    <nav className="coda-mobile-tabbar" aria-label="移动端主导航">
      {TABS.map((item) => {
        const active =
          activeTab === item.id ||
          (item.id === 'library' && ['liked', 'local', 'recent', 'cloud', 'playlist', 'album', 'artist'].includes(activeTab)) ||
          (item.id === 'account' && ['sync', 'stats', 'recognize'].includes(activeTab));
        return (
          <button
            key={item.id}
            type="button"
            className={`coda-mobile-tab ${active ? 'active' : ''}`}
            onClick={() => setTab?.(item.id)}
          >
            <span className="coda-mobile-tab-icon" aria-hidden="true">{item.icon}</span>
            <span className="coda-mobile-tab-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
