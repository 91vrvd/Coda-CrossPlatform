// SPDX-License-Identifier: AGPL-3.0-or-later
// Authentic 19-mode + 6-background Folia Dynamic Lyrics Stage powered by Mac/iOS offline FoliaStageBundle.
// Mirrors Swift FoliaSeamlessStageView & FoliaStageWebView 1:1 across Windows, Android Phone, and Android TV.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FOLIA_BACKGROUND_MODES,
  FOLIA_STAGE_MODES,
  FOLIA_STYLES,
  buildFoliaLines,
  computeFoliaThermalBudget,
  extractSixBandSpectrum,
  foliaModeFromDigitKey,
  getFoliaBackgroundMeta,
  getFoliaStageMeta,
  nextFoliaStageMode,
  resolveFoliaBackgroundMode,
  resolveFoliaStageMode,
} from './foliaRegistry.js';

export { FOLIA_STYLES, FOLIA_STAGE_MODES, FOLIA_BACKGROUND_MODES };

function formatClock(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

async function resolveCoverForStage(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  if (/^(data:|blob:|coda-folia:)/i.test(rawUrl)) return rawUrl;
  if (/^https?:\/\//i.test(rawUrl) && window.codaAPI?.proxyImageUrl) {
    try {
      const proxied = await window.codaAPI.proxyImageUrl(rawUrl);
      if (proxied) return proxied;
    } catch { /* fall back to rawUrl */ }
  }
  return rawUrl;
}

export default function FoliaLyricsStage({
  variant = 'embedded',
  lyrics,
  track,
  trackKey,
  coverPalette,
  isPlaying = false,
  duration = 0,
  currentTime = 0,
  playbackRate = 1,
  lyricOffsetMs = 0,
  showTranslation = true,
  showRomaji = false,
  powerSaveMode = false,
  isTv = false,
  isMobile = false,
  stageMode = 'diorama',
  backgroundMode = 'latent',
  styleVariant,
  immersiveAutoHideSec = 4,
  lyricsFontScale = 1,
  customFontUrl = null,
  customFontFamily = '',
  isLiked = false,
  currentChorus = null,
  isVisible = true,
  onStageModeChange,
  onBackgroundModeChange,
  onSeek,
  onTogglePlay,
  onPrev,
  onNext,
  onToggleLike,
  onJumpChorus,
  onOpenShare,
  onOpenDrivingMode,
  onOpenAudioStudio,
  onClose,
  onSwitchClassic,
  onToast,
  getAudioElement,
  getFrequencyData,
}) {
  const resolvedMode = resolveFoliaStageMode(stageMode || styleVariant || 'diorama');
  const resolvedBg = resolveFoliaBackgroundMode(backgroundMode || 'latent');
  const resolvedFontScale = Math.round(Math.max(0.7, Math.min(1.35, Number(lyricsFontScale) || 1)) * 100) / 100;
  const modeMeta = getFoliaStageMeta(resolvedMode);
  const bgMeta = getFoliaBackgroundMeta(resolvedBg);

  const iframeRef = useRef(null);
  const readyRef = useRef(false);
  const lastContentSigRef = useRef('');
  const lastModeRef = useRef(resolvedMode);
  const lastBgRef = useRef(resolvedBg);
  const lastScaleRef = useRef(resolvedFontScale);
  const crashDatesRef = useRef([]);
  const followUpTimersRef = useRef([]);
  const hudTimerRef = useRef(null);
  const isDraggingRef = useRef(false);

  const [stageUrl, setStageUrl] = useState('./folia-stage/coda-stage.html?obs=1&splash=0');
  const [stageReady, setStageReady] = useState(false);
  const [fallbackError, setFallbackError] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTab, setPickerTab] = useState('stages');
  const [isImmersive, setIsImmersive] = useState(false);
  const [hudVisible, setHudVisible] = useState(true);
  const [liveTime, setLiveTime] = useState(Number(currentTime) || 0);
  const [isDraggingProgress, setIsDraggingProgress] = useState(false);
  const [resolvedCoverUrl, setResolvedCoverUrl] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(() => (
    typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  ));

  const latestRef = useRef({});
  latestRef.current = {
    track,
    lyrics,
    duration,
    playbackRate,
    isPlaying,
    lyricOffsetMs,
    showTranslation,
    showRomaji,
    powerSaveMode,
    reducedMotion,
    isVisible,
    isTv,
    isMobile,
    resolvedMode,
    resolvedBg,
    resolvedFontScale,
    customFontUrl,
    customFontFamily,
    onSeek,
    onOpenShare,
    onToast,
    onStageModeChange,
    onSwitchClassic,
    getAudioElement,
    getFrequencyData,
  };

  const staticMode = Boolean(powerSaveMode || reducedMotion);
  const seamless = variant === 'seamless';
  const effectiveAutoHideMs = Math.max(2, Math.min(15, Number(immersiveAutoHideSec) || (isTv ? 6 : 4))) * 1000;

  // Listen to OS reduced-motion preference changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(Boolean(mq.matches));
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Resolve optimal offline bundle URL (coda-folia:// in packaged Electron, relative path in Capacitor/Vite)
  useEffect(() => {
    let active = true;
    const getUrl = window.codaAPI?.getFoliaStageUrl;
    if (typeof getUrl === 'function') {
      getUrl()
        .then((u) => {
          if (active && u && typeof u === 'string') setStageUrl(u);
        })
        .catch(() => {});
    }
    return () => { active = false; };
  }, []);

  // Resolve CORS-friendly artwork URL for WebGL/PixiJS/Three.js textures
  useEffect(() => {
    let active = true;
    resolveCoverForStage(track?.coverUrl || null).then((u) => {
      if (active) setResolvedCoverUrl(u);
    });
    return () => { active = false; };
  }, [track?.id, track?.source, track?.coverUrl]);

  const postToStage = useCallback((cmd, data) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage({ __codaFoliaHost: true, cmd, data }, '*');
    } catch { /* ignore detached iframe */ }
  }, []);

  const clearFollowUpPulses = useCallback(() => {
    for (const id of followUpTimersRef.current) clearTimeout(id);
    followUpTimersRef.current = [];
  }, []);

  const pushClockSample = useCallback((freqBuf) => {
    if (!readyRef.current) return;
    const cur = latestRef.current;
    const audioEl = cur.getAudioElement?.();
    const rawTime = audioEl && Number.isFinite(audioEl.currentTime)
      ? audioEl.currentTime
      : (Number(currentTime) || 0);
    const syncedTime = Math.max(0, rawTime + (Number(cur.lyricOffsetMs) || 0) / 1000);
    const dur = Math.max(0, Number(cur.duration) || (audioEl && Number.isFinite(audioEl.duration) ? audioEl.duration : 0));
    const rate = Math.max(0.25, Number(cur.playbackRate) || 1);
    const activePlay = Boolean(cur.isPlaying && cur.isVisible && !cur.powerSaveMode && !cur.reducedMotion);
    const skipSpectrum = !activePlay || cur.resolvedMode === 'still' || cur.isTv || cur.powerSaveMode;
    const bands = skipSpectrum
      ? [0, 0, 0, 0, 0, 0]
      : extractSixBandSpectrum(cur.getFrequencyData, freqBuf);

    postToStage('syncClock', {
      time: syncedTime,
      playing: activePlay,
      rate,
      duration: dur,
      bands,
    });
    if (!isDraggingRef.current && seamless) {
      setLiveTime(rawTime);
    }
  }, [currentTime, postToStage, seamless]);

  const scheduleFollowUpPulses = useCallback(() => {
    clearFollowUpPulses();
    const buf = new Uint8Array(64);
    for (const delay of [180, 500, 1000]) {
      const tid = setTimeout(() => pushClockSample(buf), delay);
      followUpTimersRef.current.push(tid);
    }
  }, [clearFollowUpPulses, pushClockSample]);

  const foliaLines = useMemo(
    () => buildFoliaLines(lyrics, Number(duration) || (Number(track?.durationMs) || 0) / 1000),
    [lyrics, duration, track?.durationMs]
  );

  const buildStatePayload = useCallback(() => {
    const audioEl = latestRef.current.getAudioElement?.();
    const rawTime = audioEl && Number.isFinite(audioEl.currentTime) ? audioEl.currentTime : (Number(currentTime) || 0);
    const liveSec = Math.max(0, rawTime + (Number(lyricOffsetMs) || 0) / 1000);
    const dur = Number(duration) > 0 ? Number(duration) : (Number(track?.durationMs) || 0) / 1000;
    const budget = computeFoliaThermalBudget({
      isMobile,
      isTv,
      powerSaveMode,
      width: typeof window !== 'undefined' ? window.innerWidth : 1280,
      height: typeof window !== 'undefined' ? window.innerHeight : 720,
    });
    const effLowPower = Boolean(powerSaveMode || budget.forceLowPowerShader);
    const paletteColors = [
      coverPalette?.primary || '#fa243c',
      coverPalette?.secondary || '#3b82f6',
    ];
    return {
      mode: resolvedMode,
      backgroundMode: resolvedBg,
      track: track ? {
        id: String(track.id ?? ''),
        title: String(track.title || '未知歌曲'),
        artist: String(track.artists || ''),
        album: track.album ? String(track.album) : null,
        duration: dur,
        coverUrl: resolvedCoverUrl,
        seed: `${track.id ?? ''}-${track.title || ''}`,
      } : null,
      lines: foliaLines,
      paletteColors,
      showTranslation: Boolean(showTranslation),
      showRomaji: Boolean(showRomaji),
      customFontUrl: customFontUrl || null,
      customFontFamily: customFontUrl ? (customFontFamily || 'CodaCustomLyricFont') : null,
      staticMode,
      lowPower: effLowPower,
      isDaylight: false,
      lyricsFontScale: resolvedFontScale,
      playing: Boolean(isPlaying && isVisible && !staticMode),
      time: liveSec,
      rate: Math.max(0.25, Number(playbackRate) || 1),
      duration: dur,
    };
  }, [
    coverPalette?.primary,
    coverPalette?.secondary,
    currentTime,
    customFontFamily,
    customFontUrl,
    duration,
    foliaLines,
    isMobile,
    isPlaying,
    isTv,
    isVisible,
    lyricOffsetMs,
    playbackRate,
    powerSaveMode,
    resolvedBg,
    resolvedCoverUrl,
    resolvedFontScale,
    resolvedMode,
    showRomaji,
    showTranslation,
    staticMode,
    track,
  ]);

  const applyBudget = useCallback(() => {
    const budget = computeFoliaThermalBudget({
      isMobile,
      isTv,
      powerSaveMode,
      width: typeof window !== 'undefined' ? window.innerWidth : 1280,
      height: typeof window !== 'undefined' ? window.innerHeight : 720,
    });
    postToStage('setBudget', { maxDPR: budget.maxDPR });
  }, [isMobile, isTv, postToStage, powerSaveMode]);

  const bumpHud = useCallback(() => {
    setHudVisible(true);
    if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
    if (isImmersive && !isDraggingRef.current && !pickerOpen) {
      hudTimerRef.current = setTimeout(() => {
        setHudVisible(false);
      }, effectiveAutoHideMs);
    }
  }, [effectiveAutoHideMs, isImmersive, pickerOpen]);

  // Listen to messages from FoliaStageBundle iframe
  useEffect(() => {
    const onMessage = (ev) => {
      if (!iframeRef.current || ev.source !== iframeRef.current.contentWindow) return;
      const msg = ev.data;
      if (!msg || msg.__codaFoliaStage !== true || !msg.payload) return;
      const { type, time, lineIndex, message } = msg.payload;
      if (type === 'ready') {
        readyRef.current = true;
        setStageReady(true);
        setFallbackError('');
        applyBudget();
        postToStage('setState', buildStatePayload());
        postToStage('setMode', latestRef.current.resolvedMode);
        postToStage('setBackgroundMode', latestRef.current.resolvedBg);
        postToStage('setLyricsFontScale', latestRef.current.resolvedFontScale);
        lastModeRef.current = latestRef.current.resolvedMode;
        lastBgRef.current = latestRef.current.resolvedBg;
        lastScaleRef.current = latestRef.current.resolvedFontScale;
        scheduleFollowUpPulses();
      } else if (type === 'requestSync') {
        pushClockSample(new Uint8Array(64));
      } else if (type === 'seek' && Number.isFinite(Number(time)) && Number(time) >= 0) {
        const offsetSec = (Number(latestRef.current.lyricOffsetMs) || 0) / 1000;
        latestRef.current.onSeek?.(Math.max(0, Number(time) - offsetSec));
      } else if (type === 'longPressLine') {
        latestRef.current.onOpenShare?.(Number.isFinite(Number(lineIndex)) ? Number(lineIndex) : -1);
      } else if (type === 'tapStage') {
        if (isImmersive) {
          setHudVisible((prev) => {
            const next = !prev;
            if (next) {
              if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
              hudTimerRef.current = setTimeout(() => setHudVisible(false), effectiveAutoHideMs);
            }
            return next;
          });
        }
      } else if (type === 'error') {
        const now = Date.now();
        crashDatesRef.current = [...crashDatesRef.current.filter((t) => now - t < 30000), now];
        const msgStr = String(message || '舞台渲染异常');
        if (crashDatesRef.current.length >= 4) {
          setFallbackError(msgStr);
          latestRef.current.onToast?.('当前设备显存紧张，已自动切回经典歌词以保证流畅');
          latestRef.current.onSwitchClassic?.();
        } else if (crashDatesRef.current.length >= 2 && latestRef.current.resolvedMode !== 'still') {
          latestRef.current.onToast?.('检测到显卡负载较高，已自动切换为轻量静止舞台');
          latestRef.current.onStageModeChange?.('still');
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [applyBudget, buildStatePayload, effectiveAutoHideMs, isImmersive, postToStage, pushClockSample, scheduleFollowUpPulses]);

  // Tear down WebGL contexts cleanly on unmount
  useEffect(() => () => {
    clearFollowUpPulses();
    if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
    postToStage('teardown', null);
    readyRef.current = false;
  }, [clearFollowUpPulses, postToStage]);

  // Push full state when track / lyrics / cover / font / toggles change
  useEffect(() => {
    const sig = JSON.stringify([
      trackKey || track?.id || '',
      foliaLines.length,
      foliaLines[0]?.startTime || 0,
      foliaLines[foliaLines.length - 1]?.fullText || '',
      resolvedCoverUrl || '',
      Boolean(showTranslation),
      Boolean(showRomaji),
      customFontUrl ? customFontFamily : '',
      staticMode,
      isVisible,
      coverPalette?.primary || '',
      coverPalette?.secondary || '',
    ]);
    if (sig === lastContentSigRef.current) return;
    lastContentSigRef.current = sig;
    if (!readyRef.current) return;
    applyBudget();
    postToStage('setState', buildStatePayload());
    scheduleFollowUpPulses();
  }, [
    applyBudget,
    buildStatePayload,
    coverPalette?.primary,
    coverPalette?.secondary,
    customFontFamily,
    customFontUrl,
    foliaLines,
    isVisible,
    postToStage,
    resolvedCoverUrl,
    scheduleFollowUpPulses,
    showRomaji,
    showTranslation,
    staticMode,
    track?.id,
    trackKey,
  ]);

  // Lightweight hot-switch for stage mode changes (zero reset of lyrics or cover)
  useEffect(() => {
    if (lastModeRef.current === resolvedMode) return;
    lastModeRef.current = resolvedMode;
    if (!readyRef.current) return;
    postToStage('setMode', resolvedMode);
    scheduleFollowUpPulses();
  }, [postToStage, resolvedMode, scheduleFollowUpPulses]);

  // Lightweight hot-switch for background mode changes
  useEffect(() => {
    if (lastBgRef.current === resolvedBg) return;
    lastBgRef.current = resolvedBg;
    if (!readyRef.current) return;
    postToStage('setBackgroundMode', resolvedBg);
    scheduleFollowUpPulses();
  }, [postToStage, resolvedBg, scheduleFollowUpPulses]);

  // Lightweight hot-update for playback lyrics font scale (issue #9, zero stage remount)
  useEffect(() => {
    if (lastScaleRef.current === resolvedFontScale) return;
    lastScaleRef.current = resolvedFontScale;
    if (!readyRef.current) return;
    postToStage('setLyricsFontScale', resolvedFontScale);
  }, [postToStage, resolvedFontScale]);

  // 10 Hz audio clock + 6-band FFT anchor (3 Hz in static/low-power/TV)
  useEffect(() => {
    if (!isVisible) return undefined;
    const freqBuf = new Uint8Array(64);
    const intervalMs = staticMode || isTv ? 350 : 100;
    pushClockSample(freqBuf);
    const timer = setInterval(() => {
      pushClockSample(freqBuf);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPlaying, isTv, isVisible, pushClockSample, staticMode]);

  // Re-sync on window resize (DPR budget) & foreground visibility recovery
  useEffect(() => {
    const onResize = () => applyBudget();
    const onVis = () => {
      if (!document.hidden && readyRef.current) {
        applyBudget();
        scheduleFollowUpPulses();
      }
    };
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [applyBudget, scheduleFollowUpPulses]);

  // Desktop digits 1-9 quick-switch matching Mac FoliaStageMode.fromDigitKey
  useEffect(() => {
    if (!seamless) return undefined;
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!e.ctrlKey && !e.altKey && !e.metaKey && e.key >= '1' && e.key <= '9') {
        const mode = foliaModeFromDigitKey(e.key);
        if (mode) {
          e.preventDefault();
          onStageModeChange?.(mode);
          const meta = getFoliaStageMeta(mode);
          onToast?.(`已切换主题：${meta.badge} · ${meta.shortName}`);
          bumpHud();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bumpHud, onStageModeChange, onToast, seamless]);

  // Manage immersive HUD auto-hide
  useEffect(() => {
    if (isImmersive) {
      setHudVisible(false);
      if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
    } else {
      setHudVisible(true);
      if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
    }
  }, [isImmersive]);

  const handleCycleNextMode = () => {
    const next = nextFoliaStageMode(resolvedMode);
    onStageModeChange?.(next);
    const meta = getFoliaStageMeta(next);
    onToast?.(`已切换主题：${meta.badge} · ${meta.shortName}`);
    bumpHud();
  };

  const controlsShown = !isImmersive || hudVisible || pickerOpen;
  const safeDur = Math.max(1, Number(duration) || 1);
  const progressPct = Math.min(100, Math.max(0, (liveTime / safeDur) * 100));
  const chorusLeftPct = currentChorus && safeDur > 15 ? Math.max(0, Math.min(98, (currentChorus.startSec / safeDur) * 100)) : 0;
  const chorusWidthPct = currentChorus && safeDur > 15
    ? Math.max(1.5, Math.min(100 - chorusLeftPct, ((currentChorus.endSec - currentChorus.startSec) / safeDur) * 100))
    : 0;

  return (
    <div
      className={`folia-host ${seamless ? 'is-seamless' : 'is-embedded'}${isTv ? ' is-tv' : ''}`}
      data-folia-mode={resolvedMode}
      data-folia-bg={resolvedBg}
      onMouseMove={() => { if (isImmersive) bumpHud(); }}
    >
      {/* Full-bleed authentic offline Folia WebGL / PixiJS / Three.js stage */}
      <iframe
        ref={iframeRef}
        className="folia-host-iframe"
        src={stageUrl}
        title="Folia 动态歌词舞台"
        allow="autoplay; fullscreen"
        sandbox="allow-scripts allow-same-origin"
      />

      {!stageReady && !fallbackError ? (
        <div className="folia-host-loading">
          <span>正在加载 Folia 原版舞台（{modeMeta.badge} · {modeMeta.shortName}）…</span>
        </div>
      ) : null}

      {fallbackError ? (
        <div className="folia-host-loading">
          <div>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>当前舞台暂不可用</div>
            <div style={{ fontSize: 12.5, opacity: 0.72, marginBottom: 12 }}>{fallbackError}</div>
            <button type="button" className="folia-pill-btn" onClick={() => onSwitchClassic?.()}>
              切回经典歌词
            </button>
          </div>
        </div>
      ) : null}

      {seamless ? (
        <>
          {/* Top floating frosted glass control pills (matches Mac/iOS FoliaSeamlessStageView) */}
          <div className={`folia-seamless-topbar ${controlsShown ? 'is-shown' : 'is-hidden'}`}>
            <button
              type="button"
              className="folia-icon-pill"
              onClick={() => { setIsImmersive(false); onClose?.(); }}
              title="收起播放页"
              aria-label="收起播放页"
            >
              ∨
            </button>

            <div className="folia-topbar-spacer" />

            <div className="folia-topbar-cluster">
              <button
                type="button"
                className="folia-pill-btn"
                onClick={() => { setPickerTab('stages'); setPickerOpen(true); bumpHud(); }}
                title="打开 19 套原版 Folia 动态歌词舞台与 6 套背景"
              >
                <span className="folia-pill-badge">{modeMeta.badge}</span>
                <span>{modeMeta.shortName}</span>
                <span style={{ opacity: 0.7, fontSize: 10 }}>▾</span>
              </button>

              <button
                type="button"
                className="folia-pill-btn"
                onClick={handleCycleNextMode}
                title="一键切换到下一个 Folia 舞台主题"
              >
                <span>»</span>
                <span className="folia-hide-xs">下个主题</span>
              </button>

              <button
                type="button"
                className="folia-pill-btn folia-hide-sm"
                onClick={() => { setPickerTab('backgrounds'); setPickerOpen(true); bumpHud(); }}
                title="切换舞台背景样式（隐现 / 通透融合 / 通用 / 莫奈 / 漫游 / 星空）"
              >
                <span>背景 · {bgMeta.shortName}</span>
              </button>

              <button
                type="button"
                className={`folia-pill-btn ${isImmersive ? 'is-accent' : ''}`}
                onClick={() => setIsImmersive((v) => !v)}
                title={isImmersive ? '退出全屏沉浸，恢复底部播控条' : '全屏沉浸播放，控件自动淡隐'}
              >
                <span>{isImmersive ? '退出沉浸' : '全屏沉浸'}</span>
              </button>

              <button
                type="button"
                className="folia-pill-btn"
                onClick={() => { setIsImmersive(false); onSwitchClassic?.(); }}
                title="关闭动态歌词，切回经典左侧封面 + 右侧歌词布局"
              >
                <span>切回经典</span>
              </button>
            </div>
          </div>

          {/* Bottom ultra-slim translucent liquid-glass playback bar */}
          <div className={`folia-seamless-bottom-wrap ${controlsShown ? 'is-shown' : 'is-hidden'}`}>
            <div className="folia-slim-bar">
              <div className="folia-slim-progress-wrap">
                {currentChorus && safeDur > 15 ? (
                  <span
                    className="folia-slim-chorus-mark"
                    style={{ left: `${chorusLeftPct}%`, width: `${chorusWidthPct}%` }}
                  />
                ) : null}
                <input
                  type="range"
                  className="folia-slim-slider"
                  min={0}
                  max={safeDur}
                  step={0.1}
                  value={Math.min(liveTime, safeDur)}
                  aria-label="播放进度"
                  onPointerDown={() => { isDraggingRef.current = true; setIsDraggingProgress(true); bumpHud(); }}
                  onPointerUp={() => { isDraggingRef.current = false; setIsDraggingProgress(false); bumpHud(); }}
                  onChange={(e) => {
                    const nextSec = Number(e.target.value);
                    setLiveTime(nextSec);
                    onSeek?.(nextSec);
                  }}
                  style={{
                    background: `linear-gradient(90deg, rgba(255,255,255,0.92) ${progressPct}%, rgba(255,255,255,0.22) ${progressPct}%)`,
                  }}
                />
              </div>

              <div className="folia-slim-row">
                <div className="folia-slim-cover">
                  {track?.coverUrl ? (
                    <img src={track.coverUrl} alt={track.title || ''} />
                  ) : (
                    <span>♪</span>
                  )}
                </div>

                <div className="folia-slim-meta">
                  <div className="folia-slim-title">{track?.title || '未在播放'}</div>
                  <div className="folia-slim-sub">
                    <span>{track?.artists || ''}</span>
                    <span className="folia-hide-xs folia-slim-clock">
                      {formatClock(liveTime)} / {formatClock(duration)}
                    </span>
                  </div>
                </div>

                <div className="folia-slim-actions">
                  {onJumpChorus && duration > 10 ? (
                    <button
                      type="button"
                      className="folia-slim-icon-btn"
                      onClick={() => { onJumpChorus(); bumpHud(); }}
                      title="一键直达高潮"
                    >
                      🔥
                    </button>
                  ) : null}

                  {onToggleLike && track ? (
                    <button
                      type="button"
                      className={`folia-slim-icon-btn ${isLiked ? 'is-liked' : ''}`}
                      onClick={() => { onToggleLike(); bumpHud(); }}
                      title={isLiked ? '取消喜欢' : '喜欢'}
                    >
                      {isLiked ? '♥' : '♡'}
                    </button>
                  ) : null}

                  <button type="button" className="folia-slim-icon-btn" onClick={() => { onPrev?.(); bumpHud(); }} title="上一首">
                    ⏮
                  </button>
                  <button type="button" className="folia-slim-play-btn" onClick={() => { onTogglePlay?.(); bumpHud(); }} title={isPlaying ? '暂停' : '播放'}>
                    {isPlaying ? '❚❚' : '▶'}
                  </button>
                  <button type="button" className="folia-slim-icon-btn" onClick={() => { onNext?.(); bumpHud(); }} title="下一首">
                    ⏭
                  </button>

                  {onOpenAudioStudio ? (
                    <button type="button" className="folia-slim-icon-btn folia-hide-xs" onClick={() => { setIsImmersive(false); onOpenAudioStudio(); }} title="音效与调音">
                      🎛
                    </button>
                  ) : null}
                  {onOpenDrivingMode ? (
                    <button type="button" className="folia-slim-icon-btn folia-hide-sm" onClick={() => { setIsImmersive(false); onOpenDrivingMode(); }} title="驾驶模式">
                      🚗
                    </button>
                  ) : null}
                  {onOpenShare ? (
                    <button type="button" className="folia-slim-icon-btn" onClick={() => { setIsImmersive(false); onOpenShare(-1); }} title="生成歌词分享卡片">
                      ↗
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* 19-Mode Stage & 6-Background Apple Frosted Picker Sheet */}
          {pickerOpen ? (
            <div
              className="folia-picker-backdrop"
              role="dialog"
              aria-modal="true"
              aria-label="切换 Folia 动态歌词舞台与背景"
              onClick={(e) => { if (e.target === e.currentTarget) setPickerOpen(false); }}
            >
              <div className="folia-picker-sheet">
                <div className="folia-picker-head">
                  <div>
                    <h3>Folia 原版动态歌词舞台</h3>
                    <p>与 Mac / iOS 同源 19 套 WebGL / PixiJS / Three.js 舞台与 6 套离线背景</p>
                  </div>
                  <button type="button" className="folia-pill-btn" onClick={() => setPickerOpen(false)}>
                    完成
                  </button>
                </div>

                <div className="folia-picker-tabs">
                  <button
                    type="button"
                    className={`folia-picker-tab ${pickerTab === 'stages' ? 'active' : ''}`}
                    onClick={() => setPickerTab('stages')}
                  >
                    19 套歌词舞台
                  </button>
                  <button
                    type="button"
                    className={`folia-picker-tab ${pickerTab === 'backgrounds' ? 'active' : ''}`}
                    onClick={() => setPickerTab('backgrounds')}
                  >
                    6 套离线背景
                  </button>
                </div>

                {pickerTab === 'stages' ? (
                  <div className="folia-picker-grid">
                    {FOLIA_STAGE_MODES.map((m) => {
                      const active = m.id === resolvedMode;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          className={`folia-mode-card ${active ? 'active' : ''}`}
                          onClick={() => {
                            onStageModeChange?.(m.id);
                            onToast?.(`已切换主题：${m.badge} · ${m.shortName}`);
                          }}
                        >
                          <div className="folia-mode-card-top">
                            <span className="folia-mode-num">{m.badge}</span>
                            {active ? <span className="folia-mode-active-dot">当前</span> : null}
                          </div>
                          <div className="folia-mode-name">{m.displayName}</div>
                          <div className="folia-mode-desc">{m.subtitle}</div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="folia-picker-grid bg-grid">
                    {FOLIA_BACKGROUND_MODES.map((bg) => {
                      const active = bg.id === resolvedBg;
                      return (
                        <button
                          key={bg.id}
                          type="button"
                          className={`folia-mode-card ${active ? 'active' : ''}`}
                          onClick={() => {
                            onBackgroundModeChange?.(bg.id);
                            onToast?.(`已切换舞台背景：${bg.shortName}`);
                          }}
                        >
                          <div className="folia-mode-card-top">
                            <span className="folia-mode-name">{bg.shortName}</span>
                            {active ? <span className="folia-mode-active-dot">当前</span> : null}
                          </div>
                          <div className="folia-mode-desc">{bg.displayName}</div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="folia-picker-foot">
                  <span>桌面快捷键：数字键 1–9 快速切换 9 大招牌舞台</span>
                  <button
                    type="button"
                    className="folia-pill-btn"
                    onClick={() => { setPickerOpen(false); setIsImmersive(false); onSwitchClassic?.(); }}
                  >
                    切回经典歌词
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
