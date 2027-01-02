// SPDX-License-Identifier: AGPL-3.0-or-later
// Apple TV 10-Foot Living-Room Rail, Dual-Mode Folia 19 / Classic Stage,
// Spatial D-Pad Engine, Phone Keyboard QR Input Panel & Companion Bridge.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { useCodaStore } from '../legacy/codaApp.js';
import {
  TV_MODE_CHANGED_EVENT,
  detectPlatform,
  setTvModeOverride,
} from '../platform/detect.js';
import {
  collectFocusables,
  cycleSelectInput,
  getActiveFocusScope,
  getTvFocusedElement,
  isTextInputElement,
  moveSpatialFocus,
  normalizeTvKey,
  restoreFocusInScope,
  setTvFocusedElement,
} from './tvSpatialNav.js';
import FoliaLyricsStage from './FoliaLyricsStage.jsx';
import { getPlaybackModeMeta, nextPlaybackMode, savePersistedPlaybackMode } from './playbackModeEngine.js';
import {
  CINEMA_PREF_CHANGED_EVENT,
  isCinemaEntryEnabled,
  openCodaCinema,
} from './cinemaBridge.js';

function formatClock(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export default function TvModeLayer() {
  const [platform, setPlatform] = useState(() => detectPlatform());
  const [cinemaEnabled, setCinemaEnabled] = useState(() => isCinemaEntryEnabled());
  const [stageOpen, setStageOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [inputPanelOpen, setInputPanelOpen] = useState(false);
  const [inputPanelLabel, setInputPanelLabel] = useState('搜索或输入内容');
  const lastBackAtRef = useRef(0);
  const activeLyricRef = useRef(null);

  const currentTrack = useCodaStore((s) => s.currentTrack);
  const isPlaying = useCodaStore((s) => s.isPlaying);
  const currentTime = useCodaStore((s) => s.currentTime) || 0;
  const duration = useCodaStore((s) => s.duration) || 0;
  const lyrics = useCodaStore((s) => s.lyrics);
  const lyricOffsetMs = useCodaStore((s) => s.lyricOffsetMs) || 0;
  const lyricsFontScale = useCodaStore((s) => s.lyricsFontScale) || 1;
  const playMode = useCodaStore((s) => s.playMode) || 'loop';
  const activeTab = useCodaStore((s) => s.activeTab);
  const nowPlayingOpen = useCodaStore((s) => s.nowPlayingOpen);
  const lyricsVisualMode = useCodaStore((s) => s.lyricsVisualMode) || 'folia';
  const setLyricsVisualMode = useCodaStore((s) => s.setLyricsVisualMode);
  const foliaStageMode = useCodaStore((s) => s.foliaStageMode) || 'diorama';
  const setFoliaStageMode = useCodaStore((s) => s.setFoliaStageMode);
  const foliaBackgroundMode = useCodaStore((s) => s.foliaBackgroundMode) || 'latent';
  const setFoliaBackgroundMode = useCodaStore((s) => s.setFoliaBackgroundMode);
  const foliaHideSec = useCodaStore((s) => s.foliaImmersiveAutoHideSec) || 6;
  const coverPalette = useCodaStore((s) => s.coverPalette);
  const showTranslation = useCodaStore((s) => s.showTranslation);
  const showRomaji = useCodaStore((s) => s.showRomaji);
  const powerSaveMode = useCodaStore((s) => s.powerSaveMode);
  const toast = useCodaStore((s) => s.toast);

  const [companionState, setCompanionState] = useState({
    running: false,
    url: '',
    urls: [],
    selectedIndex: 0,
    hasLanIp: true,
    token: '',
    qr: '',
    error: '',
    loading: false,
  });

  const isTv = platform.isTv;

  // Sync TV mode state when resized or toggled manually
  useEffect(() => {
    const refresh = () => setPlatform(detectPlatform());
    const refreshCinema = () => setCinemaEnabled(isCinemaEntryEnabled());
    window.addEventListener(TV_MODE_CHANGED_EVENT, refresh);
    window.addEventListener('resize', refresh);
    window.addEventListener(CINEMA_PREF_CHANGED_EVENT, refreshCinema);
    return () => {
      window.removeEventListener(TV_MODE_CHANGED_EVENT, refresh);
      window.removeEventListener('resize', refresh);
      window.removeEventListener(CINEMA_PREF_CHANGED_EVENT, refreshCinema);
    };
  }, []);

  // Report JS readiness & TV mode flag to MainActivity so keys are never swallowed or deadlocked
  useEffect(() => {
    window.codaAPI?.setTvRuntimeState?.({ ready: true, tvModeActive: isTv });
    window.codaAPI?.setTvDisplayMode?.(isTv);
    return () => {
      if (isTv) window.codaAPI?.setTvRuntimeState?.({ ready: false });
    };
  }, [isTv]);

  // Track real text input focus so Android IME & keyboard work cleanly without remote hijack
  useEffect(() => {
    if (!isTv) return undefined;
    const onFocusIn = (e) => {
      const el = e.target;
      const editing = isTextInputElement(el);
      if (editing) {
        window.__codaTvLastInputEl = el;
        window.__codaTvInputContext = {
          active: true,
          label: el.getAttribute?.('aria-label') || el.placeholder || '电视输入框',
          placeholder: el.placeholder || '',
          value: String(el.value || '').slice(0, 200),
        };
      }
      window.codaAPI?.setTvRuntimeState?.({ textInputFocused: editing });
    };
    const onFocusOut = () => {
      setTimeout(() => {
        const editing = isTextInputElement(document.activeElement);
        window.codaAPI?.setTvRuntimeState?.({ textInputFocused: editing });
      }, 60);
    };
    document.addEventListener('focusin', onFocusIn, true);
    document.addEventListener('focusout', onFocusOut, true);
    return () => {
      document.removeEventListener('focusin', onFocusIn, true);
      document.removeEventListener('focusout', onFocusOut, true);
      window.codaAPI?.setTvRuntimeState?.({ textInputFocused: false });
    };
  }, [isTv]);

  // Phone-initiated custom events (from QR companion virtual remote / Folia switcher)
  useEffect(() => {
    if (!isTv) return undefined;
    const onToggleStage = () => setStageOpen((v) => !v);
    const onOpenStage = () => setStageOpen(true);
    window.addEventListener('coda:tv-toggle-stage', onToggleStage);
    window.addEventListener('coda:tv-open-stage', onOpenStage);
    return () => {
      window.removeEventListener('coda:tv-toggle-stage', onToggleStage);
      window.removeEventListener('coda:tv-open-stage', onOpenStage);
    };
  }, [isTv]);

  // Compute active lyric line index for classic TV stage
  const lyricLines = useMemo(() => (Array.isArray(lyrics?.lines) ? lyrics.lines : []), [lyrics]);
  const activeLyricIdx = useMemo(() => {
    if (!lyricLines.length) return -1;
    const nowMs = currentTime * 1000 + lyricOffsetMs;
    let idx = -1;
    for (let i = 0; i < lyricLines.length; i += 1) {
      if ((lyricLines[i]?.startMs ?? 0) <= nowMs + 120) idx = i;
      else break;
    }
    return idx;
  }, [lyricLines, currentTime, lyricOffsetMs]);

  useEffect(() => {
    if (stageOpen && lyricsVisualMode !== 'folia' && activeLyricRef.current) {
      try { activeLyricRef.current.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch { /* ignore */ }
    }
  }, [stageOpen, lyricsVisualMode, activeLyricIdx]);

  // Start / refresh pure-Java TV Companion QR server
  const startCompanion = useCallback(async () => {
    const api = typeof window !== 'undefined' ? window.codaAPI : null;
    if (!api?.startTvCompanion) {
      setCompanionState({
        running: false,
        url: '',
        urls: [],
        selectedIndex: 0,
        hasLanIp: false,
        token: '',
        qr: '',
        loading: false,
        error: '当前环境未启用扫码服务（请在 Android TV 真机上打开）',
      });
      return;
    }
    setCompanionState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const status = await api.startTvCompanion();
      if (status?.running && status?.url) {
        const urls = Array.isArray(status.urls) && status.urls.length > 0 ? status.urls : [status.url];
        const primaryUrl = urls[0] || status.url;
        const hasLanIp = status.hasLanIp !== false && !/^https?:\/\/127\.0\.0\.1[:/]/i.test(primaryUrl);
        let qr = '';
        if (hasLanIp && api.qrDataUrl) {
          try { qr = await api.qrDataUrl(primaryUrl); } catch { /* ignore */ }
        }
        setCompanionState({
          running: true,
          url: primaryUrl,
          urls,
          selectedIndex: 0,
          hasLanIp,
          token: status.token || '',
          qr,
          loading: false,
          error: hasLanIp ? '' : '未检测到电视局域网 IP（仅识别到本机 127.0.0.1），请确认电视已连入路由器 Wi-Fi 或网线，并关闭热点/AP 隔离。',
        });
      } else {
        setCompanionState({
          running: false,
          url: '',
          urls: [],
          selectedIndex: 0,
          hasLanIp: false,
          token: '',
          qr: '',
          loading: false,
          error: status?.reason || status?.error || '请在 Android TV 真机上启用手机扫码服务',
        });
      }
    } catch (err) {
      setCompanionState({
        running: false,
        url: '',
        urls: [],
        selectedIndex: 0,
        hasLanIp: false,
        token: '',
        qr: '',
        loading: false,
        error: err?.message || '启动手机扫码服务失败',
      });
    }
  }, []);

  const selectCompanionUrl = useCallback(async (idx) => {
    const targetUrl = companionState.urls[idx];
    if (!targetUrl) return;
    let qr = '';
    if (window.codaAPI?.qrDataUrl) {
      try { qr = await window.codaAPI.qrDataUrl(targetUrl); } catch { /* ignore */ }
    }
    setCompanionState((prev) => ({ ...prev, url: targetUrl, selectedIndex: idx, qr }));
  }, [companionState.urls]);

  useEffect(() => {
    if (isTv && (setupOpen || inputPanelOpen)) {
      void startCompanion();
    }
  }, [isTv, setupOpen, inputPanelOpen, startCompanion]);

  // Unified Back handler for Android TV remote & Esc
  const handleBackAction = useCallback(() => {
    if (inputPanelOpen) { setInputPanelOpen(false); return true; }
    if (setupOpen) { setSetupOpen(false); return true; }
    if (stageOpen) { setStageOpen(false); return true; }
    const closeBtn = document.querySelector(
      '.folia-picker-backdrop .folia-pill-btn, .coda-announcement-close, [role="dialog"] button[aria-label*="关闭"], [role="dialog"] button[aria-label*="Close"]'
    );
    if (closeBtn) { closeBtn.click(); return true; }
    const st = useCodaStore.getState();
    if (st.contextMenu) { st.closeTrackContextMenu?.(); return true; }
    if (st.lyricShareModalOpen) { st.setLyricShareModalOpen?.(false); return true; }
    if (st.playerActionBarModalOpen) { st.setPlayerActionBarModalOpen?.(false); return true; }
    if (st.transferModal) { st.closeTransferModal?.(); return true; }
    if (st.detailedEqOpen) { st.setDetailedEqOpen?.(false); return true; }
    if (st.moreTuningOpen) { st.setMoreTuningOpen?.(false); return true; }
    if (st.drivingModeOpen) { st.setDrivingModeOpen?.(false); return true; }
    if (st.mvOpen) { st.setMvOpen?.(false); return true; }
    if (st.nowPlayingOpen) { st.setNowPlayingOpen?.(false); return true; }
    if (st.queueDrawerOpen) { st.setQueueDrawerOpen?.(false); return true; }
    if (Array.isArray(st.navHistory) && st.navHistory.length > 0) {
      st.goBack?.();
      return true;
    }
    if (st.activeTab !== 'home') {
      st.setTab?.('home');
      return true;
    }
    const now = Date.now();
    if (now - lastBackAtRef.current < 2200) {
      lastBackAtRef.current = 0;
      CapApp.minimizeApp?.();
      return true;
    }
    lastBackAtRef.current = now;
    st.toast?.('再按一次返回键回到电视桌面（音乐将继续后台播放）');
    return true;
  }, [inputPanelOpen, setupOpen, stageOpen]);

  // Unified TV Remote Key Dispatcher
  const handleTvCommand = useCallback((cmd) => {
    if (!cmd) return false;
    const st = useCodaStore.getState();

    if (cmd === 'play_pause') { st.togglePlay?.(); return true; }
    if (cmd === 'play') { if (!st.isPlaying) st.togglePlay?.(); return true; }
    if (cmd === 'pause' || cmd === 'stop') { if (st.isPlaying) st.togglePlay?.(); return true; }
    if (cmd === 'next') { st.nextTrack?.(); return true; }
    if (cmd === 'prev') { st.prevTrack?.(); return true; }
    if (cmd === 'seek_forward') { st.seekTo?.(Math.min(st.duration || 9999, (st.currentTime || 0) + 10)); return true; }
    if (cmd === 'seek_backward') { st.seekTo?.(Math.max(0, (st.currentTime || 0) - 10)); return true; }

    if (!isTv) return false;

    if (cmd === 'menu') {
      if (inputPanelOpen) setInputPanelOpen(false);
      else if (setupOpen) setSetupOpen(false);
      else setStageOpen((v) => !v);
      return true;
    }
    if (cmd === 'back') return handleBackAction();

    if (cmd === 'up' || cmd === 'down' || cmd === 'left' || cmd === 'right') {
      moveSpatialFocus(cmd);
      return true;
    }

    if (cmd === 'select') {
      const el = getTvFocusedElement();
      if (!el) {
        restoreFocusInScope(getActiveFocusScope(document));
        return true;
      }
      if (el.tagName === 'SELECT') {
        cycleSelectInput(el);
        return true;
      }
      if (isTextInputElement(el)) {
        // myMusic-style Phone Keyboard QR Panel when pressing OK on a text input (with 1-click IME fallback!)
        window.__codaTvLastInputEl = el;
        const label = el.getAttribute?.('aria-label') || el.placeholder || '电视输入框';
        window.__codaTvInputContext = { active: true, label, placeholder: el.placeholder || '', value: String(el.value || '').slice(0, 200) };
        setInputPanelLabel(label);
        setInputPanelOpen(true);
        return true;
      }
      el.click();
      return true;
    }
    return false;
  }, [isTv, inputPanelOpen, setupOpen, handleBackAction]);

  // Register native bridge callback from MainActivity.dispatchKeyEvent
  useEffect(() => {
    window.__codaHandleNativeTvKey = (rawKey) => handleTvCommand(normalizeTvKey(rawKey));
    return () => { delete window.__codaHandleNativeTvKey; };
  }, [handleTvCommand]);

  // Keyboard navigation (Bluetooth remote / USB keyboard / Windows TV testing)
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey && e.shiftKey && (e.key === 'T' || e.key === 't')) || (e.altKey && (e.key === 't' || e.key === 'T'))) {
        e.preventDefault();
        const next = setTvModeOverride(detectPlatform().isTv ? 'off' : 'on');
        toast?.(next.isTv ? '已开启 TV 电视大屏遥控模式（方向键导航）' : '已退出 TV 电视大屏模式');
        return;
      }
      const editing = isTextInputElement(document.activeElement) && !['Escape', 'F2'].includes(e.key);
      if (editing) return;
      const cmd = normalizeTvKey(e.key);
      if (!cmd) return;
      if (!isTv && !['play_pause', 'play', 'pause', 'next', 'prev', 'stop', 'seek_forward', 'seek_backward'].includes(cmd)) {
        return;
      }
      if (handleTvCommand(cmd)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isTv, handleTvCommand, toast]);

  // Android hardware Back button listener when in TV mode
  useEffect(() => {
    if (!isTv || !platform.isAndroid) return undefined;
    let handle = null;
    CapApp.addListener('backButton', () => { handleBackAction(); }).then((h) => { handle = h; }).catch(() => {});
    return () => { handle?.remove?.(); };
  }, [isTv, platform.isAndroid, handleBackAction]);

  // Restore focus cleanly when routes / overlays / modals mount
  useEffect(() => {
    if (!isTv) return undefined;
    let timer = null;
    const ensureFocusInScope = () => {
      const scope = getActiveFocusScope(document);
      const cur = getTvFocusedElement();
      if (!cur || !scope.contains(cur)) {
        restoreFocusInScope(scope);
      }
    };
    const schedule = (delay = 90) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(ensureFocusInScope, delay);
    };
    schedule(110);
    const mo = typeof MutationObserver !== 'undefined'
      ? new MutationObserver((muts) => {
        for (const m of muts) {
          for (const n of m.addedNodes) {
            if (n.nodeType === 1 && n.matches?.('.modal-backdrop, .modal-sheet, .fluid-overlay, .folia-picker-backdrop, .coda-tv-setup-backdrop, .coda-tv-input-backdrop, [role="dialog"]')) {
              schedule(70);
              return;
            }
          }
        }
      })
      : null;
    mo?.observe(document.body, { childList: true, subtree: true });
    return () => {
      if (timer) clearTimeout(timer);
      mo?.disconnect();
    };
  }, [isTv, activeTab, nowPlayingOpen, stageOpen, setupOpen, inputPanelOpen]);

  if (!isTv) return null;

  const modeMeta = getPlaybackModeMeta(playMode);
  const progressPct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const openSettingsSection = (section) => {
    useCodaStore.getState().setTab?.('plugins');
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('coda:open-settings-section', { detail: { section } }));
    }, 60);
  };

  return (
    <>
      {/* Apple TV-style Frosted Left Navigation Rail */}
      <aside className="coda-tv-rail" aria-label="TV 主导航">
        <div className="coda-tv-rail-brand">
          <span className="coda-tv-rail-dot" />
          <div>
            <div className="coda-tv-rail-name">Coda TV</div>
            <div className="coda-tv-rail-sub">{platform.tvBrandLabel || 'Android TV'}</div>
          </div>
        </div>

        <nav className="coda-tv-rail-nav">
          <button type="button" className={`coda-tv-rail-btn ${activeTab === 'home' ? 'active' : ''}`} onClick={() => useCodaStore.getState().setTab?.('home')}>
            <span>⌂</span><span>推荐首页</span>
          </button>
          <button type="button" className={`coda-tv-rail-btn ${activeTab === 'explore' ? 'active' : ''}`} onClick={() => useCodaStore.getState().setTab?.('explore')}>
            <span>◎</span><span>探索搜歌</span>
          </button>
          <button type="button" className={`coda-tv-rail-btn ${['library', 'liked', 'local', 'recent', 'cloud'].includes(activeTab) ? 'active' : ''}`} onClick={() => useCodaStore.getState().setTab?.('library')}>
            <span>♫</span><span>我的音乐库</span>
          </button>
          <button type="button" className="coda-tv-rail-btn" onClick={() => setStageOpen(true)}>
            <span>✨</span><span>Folia 大屏</span>
          </button>
          {cinemaEnabled ? (
            <button type="button" className="coda-tv-rail-btn" onClick={() => void openCodaCinema({ isTv: true })}>
              <span>🎬</span><span>7obo 影视</span>
            </button>
          ) : null}
          <button type="button" className="coda-tv-rail-btn" onClick={() => setSetupOpen(true)}>
            <span>📱</span><span>扫码遥控</span>
          </button>
          <button type="button" className={`coda-tv-rail-btn ${activeTab === 'plugins' ? 'active' : ''}`} onClick={() => openSettingsSection('tv')}>
            <span>⚙</span><span>大屏设置</span>
          </button>
        </nav>

        <button
          type="button"
          className="coda-tv-rail-now"
          onClick={() => setStageOpen(true)}
          title="打开客厅全屏播放舞台"
        >
          {currentTrack?.coverUrl ? (
            <img src={currentTrack.coverUrl} alt="" />
          ) : (
            <div className="coda-tv-rail-now-ph">♫</div>
          )}
          <div className="coda-tv-rail-now-meta">
            <div className="t">{currentTrack?.title || '未在播放'}</div>
            <div className="a">{currentTrack?.artists || '按确定打开舞台'}</div>
          </div>
        </button>

        <button
          type="button"
          className="coda-tv-rail-exit"
          onClick={() => {
            setStageOpen(false);
            setSetupOpen(false);
            setInputPanelOpen(false);
            setTvModeOverride('off');
            toast?.('已退出 TV 大屏模式（可随时按 Alt+T 或在设置开启）');
          }}
        >
          退出 TV 模式
        </button>
      </aside>

      {/* Dual-Mode Fullscreen Living-Room Stage (Authentic Folia 19 OR Apple TV Classic) */}
      {stageOpen ? (
        <div className="coda-tv-stage" role="dialog" aria-modal="true" aria-label="客厅大屏播放页">
          {lyricsVisualMode === 'folia' ? (
            <FoliaLyricsStage
              variant="seamless"
              lyrics={lyrics}
              track={currentTrack}
              trackKey={currentTrack ? `${currentTrack.source}:${currentTrack.id}` : 'empty'}
              coverPalette={coverPalette}
              isPlaying={isPlaying}
              duration={duration}
              currentTime={currentTime}
              lyricOffsetMs={lyricOffsetMs}
              showTranslation={showTranslation}
              showRomaji={showRomaji}
              powerSaveMode={powerSaveMode}
              isTv
              stageMode={foliaStageMode}
              backgroundMode={foliaBackgroundMode}
              immersiveAutoHideSec={foliaHideSec}
              lyricsFontScale={lyricsFontScale}
              isVisible={stageOpen && !setupOpen && !inputPanelOpen}
              onStageModeChange={setFoliaStageMode}
              onBackgroundModeChange={setFoliaBackgroundMode}
              onSeek={(sec) => useCodaStore.getState().seekTo?.(sec)}
              onTogglePlay={() => useCodaStore.getState().togglePlay?.()}
              onPrev={() => useCodaStore.getState().prevTrack?.()}
              onNext={() => useCodaStore.getState().nextTrack?.()}
              onClose={() => setStageOpen(false)}
              onSwitchClassic={() => setLyricsVisualMode?.('native')}
              onToast={toast}
            />
          ) : (
            <>
              {currentTrack?.coverUrl ? (
                <img className="coda-tv-stage-bg" src={currentTrack.coverUrl} alt="" aria-hidden="true" />
              ) : null}
              <div className="coda-tv-stage-scrim" />

              <div className="coda-tv-stage-grid">
                <div className="coda-tv-stage-left">
                  <div className="coda-tv-cover-wrap">
                    {currentTrack?.coverUrl ? (
                      <img className="coda-tv-cover" src={currentTrack.coverUrl} alt={currentTrack.title || '封面'} />
                    ) : (
                      <div className="coda-tv-cover placeholder">♫</div>
                    )}
                  </div>
                  <div className="coda-tv-meta">
                    <h1 className="coda-tv-title">{currentTrack?.title || '尚未播放歌曲'}</h1>
                    <p className="coda-tv-artist">
                      {currentTrack?.artists || '使用遥控器返回列表选一首喜欢的歌吧'}
                      {currentTrack?.album ? ` · ${currentTrack.album}` : ''}
                    </p>
                  </div>
                  <div className="coda-tv-progress">
                    <div className="coda-tv-progress-track">
                      <div className="coda-tv-progress-fill" style={{ width: `${progressPct}%` }} />
                    </div>
                    <div className="coda-tv-progress-time">
                      <span>{formatClock(currentTime)}</span>
                      <span>{formatClock(duration)}</span>
                    </div>
                  </div>
                  <div className="coda-tv-controls">
                    <button type="button" className="coda-tv-ctrl-btn" onClick={() => useCodaStore.getState().prevTrack?.()}>⏮ 上首</button>
                    <button type="button" className="coda-tv-ctrl-btn primary" onClick={() => useCodaStore.getState().togglePlay?.()}>{isPlaying ? '⏸ 暂停' : '▶ 播放'}</button>
                    <button type="button" className="coda-tv-ctrl-btn" onClick={() => useCodaStore.getState().nextTrack?.()}>⏭ 下首</button>
                  </div>
                  <div className="coda-tv-controls secondary">
                    <button type="button" className="coda-tv-ctrl-btn sm" onClick={() => setLyricsVisualMode?.('folia')}>✨ Folia 19 舞台</button>
                    <button
                      type="button"
                      className="coda-tv-ctrl-btn sm"
                      onClick={() => {
                        const next = nextPlaybackMode(playMode);
                        savePersistedPlaybackMode(next);
                        useCodaStore.getState().setPlayMode?.(next);
                        toast?.(`播放模式：${getPlaybackModeMeta(next).label}`);
                      }}
                    >
                      {modeMeta.icon} {modeMeta.shortTitle}
                    </button>
                    <button type="button" className="coda-tv-ctrl-btn sm" onClick={() => setStageOpen(false)}>↩ 返回</button>
                  </div>
                </div>

                <div className="coda-tv-stage-right" aria-label="客厅大字滚动歌词">
                  {lyricLines.length === 0 ? (
                    <div className="coda-tv-lyrics-empty">
                      {currentTrack ? '暂无同步歌词，尽情享受音乐…' : '选择任意歌曲开始客厅听歌'}
                    </div>
                  ) : (
                    <div className="coda-tv-lyrics-list">
                      {lyricLines.map((line, i) => {
                        const active = i === activeLyricIdx;
                        const past = activeLyricIdx >= 0 && i < activeLyricIdx;
                        return (
                          <button
                            key={`${line.startMs ?? i}-${i}`}
                            type="button"
                            ref={active ? activeLyricRef : null}
                            className={`coda-tv-lyric-line ${active ? 'active' : past ? 'past' : 'future'}`}
                            onClick={() => useCodaStore.getState().seekTo?.(Math.max(0, ((line.startMs ?? 0) - lyricOffsetMs) / 1000))}
                          >
                            <span className="coda-tv-lyric-main">{line.text}</span>
                            {line.translation ? <span className="coda-tv-lyric-sub">{line.translation}</span> : null}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="coda-tv-remote-hints">
                方向键 移动焦点 · 确定 播放/跳句 · 菜单 开关客厅舞台 · 返回 退出全屏
              </div>
            </>
          )}
        </div>
      ) : null}

      {/* myMusic-inspired Phone Keyboard QR Input Panel (opens when OK pressed on an input) */}
      {inputPanelOpen ? (
        <div
          className="coda-tv-input-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="手机扫码输入键盘"
          onClick={(e) => { if (e.target === e.currentTarget) setInputPanelOpen(false); }}
        >
          <div className="coda-tv-setup-card" style={{ width: 'min(760px, 100%)' }}>
            <div className="coda-tv-setup-head">
              <div>
                <h2>手机扫码打字 · {inputPanelLabel}</h2>
                <p>手机扫码打开网页，即可直接输入文字、粘贴音源/插件网址或使用虚拟遥控器。</p>
              </div>
              <button type="button" className="coda-tv-ctrl-btn sm" onClick={() => setInputPanelOpen(false)}>关闭</button>
            </div>
            <div className="coda-tv-qr-panel">
              <div className="coda-tv-qr-box">
                {companionState.loading ? (
                  <span>正在启动扫码服务…</span>
                ) : companionState.qr ? (
                  <img src={companionState.qr} alt="手机扫码键盘二维码" />
                ) : (
                  <span>{companionState.error || '暂无二维码'}</span>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 17, fontWeight: 800 }}>
                  {companionState.running && companionState.hasLanIp
                    ? '🟢 等待手机扫码输入'
                    : companionState.running
                      ? '🟠 未检测到局域网 IP'
                      : '⚪ 服务未就绪'}
                </div>
                {companionState.token ? (
                  <div className="coda-tv-qr-url">配对码：{companionState.token} · {companionState.url}</div>
                ) : null}
                {companionState.urls.length > 1 ? (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {companionState.urls.map((u, idx) => (
                      <button
                        key={u}
                        type="button"
                        className={`coda-tv-ctrl-btn sm ${idx === companionState.selectedIndex ? 'primary' : ''}`}
                        onClick={() => void selectCompanionUrl(idx)}
                      >
                        {u.replace(/^https?:\/\//i, '').replace(/\/.*$/, '')}
                      </button>
                    ))}
                  </div>
                ) : null}
                {companionState.error ? (
                  <div style={{ fontSize: 13.5, color: '#fbbf24', lineHeight: 1.5 }}>{companionState.error}</div>
                ) : null}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="coda-tv-ctrl-btn sm primary"
                    onClick={() => {
                      setInputPanelOpen(false);
                      const el = window.__codaTvLastInputEl;
                      if (el) {
                        window.codaAPI?.setTvRuntimeState?.({ textInputFocused: true });
                        el.focus();
                        el.click();
                      }
                    }}
                  >
                    改用电视软键盘
                  </button>
                  <button type="button" className="coda-tv-ctrl-btn sm" onClick={() => void startCompanion()}>
                    刷新二维码
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Phone-to-TV Companion QR Hub Modal */}
      {setupOpen ? (
        <div
          className="coda-tv-setup-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="手机扫码遥控与传音源"
          onClick={(e) => { if (e.target === e.currentTarget) setSetupOpen(false); }}
        >
          <div className="coda-tv-setup-card">
            <div className="coda-tv-setup-head">
              <div>
                <h2>📱 手机扫码助手 · 键盘 / 遥控 / 传音源 / Cookie</h2>
                <p>手机与电视连同一 Wi-Fi，扫码即可打字、虚拟遥控、远程切换 Folia 19 舞台、上传 .js 音源/插件/.codabackup 或登录 Cookie：</p>
              </div>
              <button type="button" className="coda-tv-ctrl-btn sm" onClick={() => setSetupOpen(false)}>关闭</button>
            </div>

            <div className="coda-tv-qr-panel">
              <div className="coda-tv-qr-box">
                {companionState.loading ? (
                  <span>正在启动局域网扫码服务…</span>
                ) : companionState.qr ? (
                  <img src={companionState.qr} alt="手机扫码连接电视二维码" />
                ) : (
                  <span>{companionState.error || '暂无二维码'}</span>
                )}
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#ffffff' }}>
                  {companionState.running && companionState.hasLanIp
                    ? '🟢 局域网扫码服务运行中'
                    : companionState.running
                      ? '🟠 未检测到局域网 IP（请检查电视网络）'
                      : '⚪ 局域网扫码服务未就绪'}
                </div>
                {companionState.url && companionState.hasLanIp ? (
                  <div className="coda-tv-qr-url">{companionState.url}</div>
                ) : (
                  <div style={{ fontSize: 14, color: companionState.running ? '#fbbf24' : 'rgba(255,255,255,0.72)', margin: '8px 0 12px', lineHeight: 1.5 }}>
                    {companionState.error || '点击重试启动手机扫码助手，或使用下方局域网同步与备份恢复。'}
                  </div>
                )}
                {companionState.urls.length > 1 ? (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
                    <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.68)' }}>切换网卡：</span>
                    {companionState.urls.map((u, idx) => (
                      <button
                        key={u}
                        type="button"
                        className={`coda-tv-ctrl-btn sm ${idx === companionState.selectedIndex ? 'primary' : ''}`}
                        onClick={() => void selectCompanionUrl(idx)}
                      >
                        {u.replace(/^https?:\/\//i, '').replace(/\/.*$/, '')}
                      </button>
                    ))}
                  </div>
                ) : null}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {companionState.token ? (
                    <span className="coda-tv-chip">
                      令牌：{companionState.token}
                    </span>
                  ) : null}
                  {companionState.url && companionState.hasLanIp ? (
                    <button type="button" className="coda-tv-ctrl-btn sm" onClick={() => { window.codaAPI?.copyText?.(companionState.url); toast?.('已复制网址'); }}>
                      复制网址
                    </button>
                  ) : null}
                  <button type="button" className="coda-tv-ctrl-btn sm" onClick={() => void startCompanion()}>刷新 / 重试</button>
                </div>
                <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.58)', marginTop: 10, lineHeight: 1.5 }}>
                  提示：请确认手机与电视连接同一个路由器 Wi-Fi（未开启访客网络/AP 隔离）；若电视同时接了网线和 Wi-Fi，可切换上方备选网卡地址。
                </div>
              </div>
            </div>

            <div className="coda-tv-setup-grid">
              <button type="button" className="coda-tv-setup-option" onClick={() => { setSetupOpen(false); openSettingsSection('accounts'); }}>
                <div className="coda-tv-setup-icon">👤</div>
                <div className="coda-tv-setup-title">账号登录管理</div>
                <div className="coda-tv-setup-desc">前往账号页管理多平台登录，或直接用手机网页端粘贴 Cookie 直传电视。</div>
              </button>
              <button type="button" className="coda-tv-setup-option" onClick={() => { setSetupOpen(false); openSettingsSection('sync'); }}>
                <div className="coda-tv-setup-icon">📦</div>
                <div className="coda-tv-setup-title">局域网同步 / 备份恢复</div>
                <div className="coda-tv-setup-desc">同 Wi-Fi 一键合并歌单与设置，或导入 .codabackup 免重登恢复。</div>
              </button>
              <button type="button" className="coda-tv-setup-option" onClick={() => { setSetupOpen(false); openSettingsSection('lx'); }}>
                <div className="coda-tv-setup-icon">🌊</div>
                <div className="coda-tv-setup-title">自定义音源与插件</div>
                <div className="coda-tv-setup-desc">查看、启停或测速电视上已安装的 .codaplugin 插件和 LX 音源。</div>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
