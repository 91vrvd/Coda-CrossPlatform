// SPDX-License-Identifier: AGPL-3.0-or-later
import React, { useEffect, useState } from 'react';
import {
  PLAYBACK_MODES,
  getPlaybackModeMeta,
  savePersistedPlaybackMode,
} from './playbackModeEngine.js';
import { useCodaStore } from '../legacy/codaApp.js';

export const OPEN_MODE_SHEET_EVENT = 'coda:open-playback-mode-sheet';
export const OPEN_PLAYLIST_SWITCHER_EVENT = 'coda:open-playlist-switcher';

export default function PlaybackModeSheet({ onSelectMode }) {
  const [open, setOpen] = useState(false);
  const currentMode = useCodaStore((s) => s.playMode) || 'loop';
  const toast = useCodaStore((s) => s.toast);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener(OPEN_MODE_SHEET_EVENT, handler);
    return () => window.removeEventListener(OPEN_MODE_SHEET_EVENT, handler);
  }, []);

  if (!open) return null;
  const activeMeta = getPlaybackModeMeta(currentMode);

  const handleChoose = (mode) => {
    savePersistedPlaybackMode(mode.id);
    if (typeof onSelectMode === 'function') {
      onSelectMode(mode.id);
    } else {
      useCodaStore.getState().setPlayMode?.(mode.id);
    }
    toast?.(`播放模式：${mode.label}`);
    setTimeout(() => setOpen(false), 140);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9600,
        background: 'rgba(0,0,0,0.5)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-label="播放模式"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(480px, 100%)',
          background: 'rgba(28,28,32,0.96)',
          color: '#fff',
          borderRadius: '20px 20px 0 0',
          padding: '16px 16px 24px',
          boxShadow: '0 -8px 32px rgba(0,0,0,0.45)',
          transition: 'transform 0.24s cubic-bezier(0.22,1,0.36,1)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>播放模式</div>
            <div style={{ fontSize: 12, opacity: 0.65 }}>以下模式互斥，切换后立即同步</div>
          </div>
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              padding: '4px 10px',
              borderRadius: 999,
              background: 'rgba(236,73,73,0.2)',
              color: '#ff6b6b',
            }}
          >
            {activeMeta.icon} {activeMeta.shortTitle}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: '60vh', overflowY: 'auto' }}>
          {PLAYBACK_MODES.map((mode) => {
            const active = currentMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => handleChoose(mode)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  width: '100%',
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: 12,
                  border: active ? '1px solid rgba(236,73,73,0.45)' : '1px solid transparent',
                  background: active ? 'rgba(236,73,73,0.14)' : 'rgba(255,255,255,0.04)',
                  color: '#fff',
                  cursor: 'pointer',
                  transition: 'all 0.2s cubic-bezier(0.22,1,0.36,1)',
                }}
              >
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 15,
                    fontWeight: 700,
                    background: active ? 'rgba(236,73,73,0.26)' : 'rgba(255,255,255,0.08)',
                    color: active ? '#ff6b6b' : '#fff',
                  }}
                >
                  {mode.icon}
                </span>
                <span style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: active ? 700 : 500 }}>{mode.label}</div>
                  <div style={{ fontSize: 11.5, opacity: 0.65 }}>{mode.desc}</div>
                </span>
                <span style={{ fontSize: 14, color: active ? '#ff6b6b' : 'rgba(255,255,255,0.25)' }}>
                  {active ? '✓' : '○'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
