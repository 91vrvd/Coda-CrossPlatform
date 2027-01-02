// SPDX-License-Identifier: AGPL-3.0-or-later
// iOS Apple Music-style frosted glass mobile bottom navigation bar + Android hardware Back handler.
import React, { useEffect, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { useCodaStore } from '../legacy/codaApp.js';
import { detectPlatform } from '../platform/detect.js';
import {
  CINEMA_PREF_CHANGED_EVENT,
  isCinemaEntryEnabled,
  openCodaCinema,
} from './cinemaBridge.js';

function NavIcon({ id }) {
  const props = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  if (id === 'home') {
    return (
      <svg {...props}>
        <path d="M3 10.5L12 3l9 7.5" />
        <path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5" />
      </svg>
    );
  }
  if (id === 'explore') {
    return (
      <svg {...props}>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
    );
  }
  if (id === 'library') {
    return (
      <svg {...props}>
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    );
  }
  if (id === 'cinema') {
    return (
      <svg {...props}>
        <rect x="2.5" y="4.5" width="19" height="15" rx="2.6" />
        <polygon points="10,9 15.5,12 10,15" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

const BASE_TABS = [
  { id: 'home', label: '推荐' },
  { id: 'explore', label: '探索' },
  { id: 'library', label: '音乐库' },
  { id: 'cinema', label: '影视' },
  { id: 'plugins', label: '设置' },
];

export default function MobileBottomNav() {
  const activeTab = useCodaStore((s) => s.activeTab);
  const setTab = useCodaStore((s) => s.setTab);
  const nowPlayingOpen = useCodaStore((s) => s.nowPlayingOpen);
  const drivingModeOpen = useCodaStore((s) => s.drivingModeOpen);
  const mvOpen = useCodaStore((s) => s.mvOpen);
  const [isMobile, setIsMobile] = useState(() => detectPlatform().isMobile);
  const [cinemaEnabled, setCinemaEnabled] = useState(() => isCinemaEntryEnabled());

  useEffect(() => {
    const onResize = () => setIsMobile(detectPlatform().isMobile);
    const onCinemaPref = () => setCinemaEnabled(isCinemaEntryEnabled());
    window.addEventListener('resize', onResize);
    window.addEventListener('coda:tv-mode-changed', onResize);
    window.addEventListener(CINEMA_PREF_CHANGED_EVENT, onCinemaPref);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('coda:tv-mode-changed', onResize);
      window.removeEventListener(CINEMA_PREF_CHANGED_EVENT, onCinemaPref);
    };
  }, []);

  // Android hardware back button handling (TV mode uses TvModeLayer's stack)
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
      CapApp.minimizeApp?.();
    }).then((h) => {
      handle = h;
    }).catch(() => {});
    return () => {
      handle?.remove?.();
    };
  }, []);

  if (!isMobile || nowPlayingOpen || drivingModeOpen || mvOpen) return null;

  const visibleTabs = cinemaEnabled ? BASE_TABS : BASE_TABS.filter((item) => item.id !== 'cinema');

  return (
    <nav className="coda-mobile-tabbar" aria-label="移动端主导航">
      {visibleTabs.map((item) => {
        const active =
          activeTab === item.id ||
          (item.id === 'library' && ['liked', 'local', 'recent', 'cloud', 'playlist', 'album', 'artist'].includes(activeTab)) ||
          (item.id === 'plugins' && ['account', 'sync', 'stats', 'recognize'].includes(activeTab));
        return (
          <button
            key={item.id}
            type="button"
            className={`coda-mobile-tab ${active ? 'active' : ''}`}
            onClick={() => {
              if (item.id === 'cinema') {
                void openCodaCinema();
              } else {
                setTab?.(item.id);
              }
            }}
          >
            <span className="coda-mobile-tab-icon"><NavIcon id={item.id} /></span>
            <span className="coda-mobile-tab-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
