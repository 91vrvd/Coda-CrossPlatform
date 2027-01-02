// SPDX-License-Identifier: AGPL-3.0-or-later
// Cross-platform 7obo Cinema host layer:
// - Subscribes to native Android / Electron cinema events (auto-pauses Coda music on video playback)
// - Renders the slim 40px draggable Windows return/control bar above Electron WebContentsView
// - Provides a clean fullscreen web fallback overlay in browser preview mode
import React, { useEffect, useState } from 'react';
import {
  CINEMA_DEFAULT_URL,
  CINEMA_WEB_FALLBACK_EVENT,
  closeCodaCinema,
  pauseMusicIfPlaying,
} from './cinemaBridge.js';

export default function CinemaHostOverlay() {
  const [electronOpen, setElectronOpen] = useState(false);
  const [electronFullscreen, setElectronFullscreen] = useState(false);
  const [webFallbackUrl, setWebFallbackUrl] = useState('');

  useEffect(() => {
    const offCinema = window.codaAPI?.onCinemaEvent?.((ev) => {
      if (!ev || typeof ev !== 'object') return;
      if (ev.type === 'videoPlay') {
        pauseMusicIfPlaying();
      } else if (ev.type === 'opened') {
        if (!window.__codaAndroidBridge) {
          setElectronOpen(true);
          setElectronFullscreen(false);
        }
      } else if (ev.type === 'closed') {
        setElectronOpen(false);
        setElectronFullscreen(false);
      } else if (ev.type === 'fullscreen') {
        setElectronFullscreen(Boolean(ev.enter));
      }
    });

    const offFs = window.codaAPI?.onFullscreenChange?.((fs) => {
      setElectronFullscreen(Boolean(fs));
    });

    const onFallback = (e) => {
      const detail = e?.detail || {};
      setWebFallbackUrl(detail.open ? (detail.url || CINEMA_DEFAULT_URL) : '');
    };
    window.addEventListener(CINEMA_WEB_FALLBACK_EVENT, onFallback);

    return () => {
      try { offCinema?.(); } catch { /* ignore */ }
      try { offFs?.(); } catch { /* ignore */ }
      window.removeEventListener(CINEMA_WEB_FALLBACK_EVENT, onFallback);
    };
  }, []);

  useEffect(() => {
    if (!webFallbackUrl) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        void closeCodaCinema();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [webFallbackUrl]);

  if (electronOpen && !electronFullscreen) {
    return (
      <div
        className="coda-cinema-winbar"
        role="banner"
        aria-label="7obo 影视顶栏"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 40,
          zIndex: 9998,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '0 8px 0 10px',
          background: 'var(--bg-elev, #14161d)',
          borderBottom: '1px solid var(--border, rgba(255,255,255,0.12))',
          color: 'var(--text, #f5f5f7)',
          WebkitAppRegion: 'drag',
          userSelect: 'none',
        }}
      >
        <button
          type="button"
          className="btn btn-primary"
          style={{ padding: '4px 12px', fontSize: 12.5, height: 28, borderRadius: 999, WebkitAppRegion: 'no-drag' }}
          onClick={() => void closeCodaCinema()}
        >
          ← 返回 Coda 音乐
        </button>
        <span style={{ fontSize: 12.5, fontWeight: 700, opacity: 0.9, whiteSpace: 'nowrap' }}>
          7obo 影视 · 在线版
        </span>
        <span style={{ fontSize: 11.5, color: 'var(--text-sec, #9ca3af)', whiteSpace: 'nowrap' }}>
          vrvd.cc.cd
        </span>
        <div style={{ flex: 1 }} />
        <button
          type="button"
          className="btn"
          style={{ padding: '4px 10px', fontSize: 12, height: 26, WebkitAppRegion: 'no-drag' }}
          onClick={() => void window.codaAPI?.reloadCinema?.()}
          title="刷新 7obo 影视页面"
        >
          刷新
        </button>
        <button
          type="button"
          className="btn"
          style={{ padding: '4px 10px', fontSize: 12, height: 26, WebkitAppRegion: 'no-drag' }}
          onClick={() => void window.codaAPI?.openExternal?.(CINEMA_DEFAULT_URL)}
          title="在系统浏览器打开"
        >
          浏览器打开
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, WebkitAppRegion: 'no-drag' }}>
          <button type="button" className="win-ctrl-btn" title="最小化" onClick={() => void window.codaAPI?.minimize?.()}>—</button>
          <button type="button" className="win-ctrl-btn" title="最大化 / 还原" onClick={() => void window.codaAPI?.maximize?.()}>□</button>
          <button type="button" className="win-ctrl-btn close" title="最小化到托盘" onClick={() => void window.codaAPI?.close?.()}>✕</button>
        </div>
      </div>
    );
  }

  if (webFallbackUrl) {
    return (
      <div
        className="coda-cinema-fallback"
        role="dialog"
        aria-modal="true"
        aria-label="7obo 影视"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9998,
          display: 'flex',
          flexDirection: 'column',
          background: '#0e1015',
        }}
      >
        <div
          style={{
            height: 44,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '0 12px',
            background: '#14161d',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            color: '#f5f5f7',
          }}
        >
          <button
            type="button"
            className="btn btn-primary"
            style={{ padding: '5px 12px', fontSize: 12.5, borderRadius: 999 }}
            onClick={() => void closeCodaCinema()}
          >
            ← 返回 Coda 音乐
          </button>
          <span style={{ fontSize: 13, fontWeight: 700 }}>7obo 影视（在线版 · vrvd.cc.cd）</span>
          <div style={{ flex: 1 }} />
          <a
            href={webFallbackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
            style={{ padding: '5px 10px', fontSize: 12, textDecoration: 'none' }}
          >
            新窗口打开
          </a>
        </div>
        <iframe
          src={webFallbackUrl}
          title="7obo 影视"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          style={{ flex: 1, width: '100%', border: 'none', background: '#0e1015' }}
        />
      </div>
    );
  }

  return null;
}
