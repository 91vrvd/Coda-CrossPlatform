// SPDX-License-Identifier: AGPL-3.0-or-later
// Mainstream Android TV 10-Foot Living-Room UI, Spatial D-Pad Engine & Phone-to-TV Quick Sync Layer.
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
  getActiveFocusScope,
  getTvFocusedElement,
  moveSpatialFocus,
  normalizeTvKey,
  setTvFocusedElement,
} from './tvSpatialNav.js';
import {
  OPEN_PLAYLIST_SWITCHER_EVENT,
} from './PlaybackModeSheet.jsx';
import { getPlaybackModeMeta, nextPlaybackMode, savePersistedPlaybackMode } from './playbackModeEngine.js';

function formatClock(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export default function TvModeLayer() {
  const [platform, setPlatform] = useState(() => detectPlatform());
  const [stageOpen, setStageOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const lastBackAtRef = useRef(0);
  const activeLyricRef = useRef(null);

  const currentTrack = useCodaStore((s) => s.currentTrack);
  const isPlaying = useCodaStore((s) => s.isPlaying);
  const currentTime = useCodaStore((s) => s.currentTime) || 0;
  const duration = useCodaStore((s) => s.duration) || 0;
  const lyrics = useCodaStore((s) => s.lyrics);
  const lyricOffsetMs = useCodaStore((s) => s.lyricOffsetMs) || 0;
  const playMode = useCodaStore((s) => s.playMode) || 'loop';
  const toast = useCodaStore((s) => s.toast);

  const isTv = platform.isTv;

  // Sync TV mode state when resized or toggled manually
  useEffect(() => {
    const refresh = () => setPlatform(detectPlatform());
    window.addEventListener(TV_MODE_CHANGED_EVENT, refresh);
    window.addEventListener('resize', refresh);
    return () => {
      window.removeEventListener(TV_MODE_CHANGED_EVENT, refresh);
      window.removeEventListener('resize', refresh);
    };
  }, []);

  // Compute active lyric line index for the 10-foot Living-Room Lyrics Stage
  const lyricLines = useMemo(() => (Array.isArray(lyrics?.lines) ? lyrics.lines : []), [lyrics]);
  const activeLyricIdx = useMemo(() => {
    if (!lyricLines.length) return -1;
    const nowMs = currentTime * 1000 + lyricOffsetMs;
    let idx = -1;
    for (let i = 0; i < lyricLines.length; i += 1) {
      if ((lyricLines[i]?.startMs ?? 0) <= nowMs + 120) {
        idx = i;
      } else {
        break;
      }
    }
    return idx;
  }, [lyricLines, currentTime, lyricOffsetMs]);

  useEffect(() => {
    if (stageOpen && activeLyricRef.current) {
      try {
        activeLyricRef.current.scrollIntoView({ block: 'center', behavior: 'smooth' });
      } catch {
        // ignore older webview scroll options
      }
    }
  }, [stageOpen, activeLyricIdx]);

  // Unified Back handler for Android TV remote & Esc
  const handleBackAction = useCallback(() => {
    if (setupOpen) {
      setSetupOpen(false);
      return true;
    }
    if (stageOpen) {
      setStageOpen(false);
      return true;
    }
    // Dismiss open backdrop/modal dialogs if present
    const closeBtn = document.querySelector(
      '.coda-announcement-close, [role="dialog"] button[aria-label*="关闭"], [role="dialog"] button[aria-label*="Close"]'
    );
    if (closeBtn) {
      closeBtn.click();
      return true;
    }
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
    // Double-press Back within 2 seconds to return to TV home screen (keep audio alive)
    const now = Date.now();
    if (now - lastBackAtRef.current < 2200) {
      lastBackAtRef.current = 0;
      CapApp.minimizeApp?.();
      return true;
    }
    lastBackAtRef.current = now;
    st.toast?.('再按一次返回键回到电视桌面（音乐将继续后台播放）');
    return true;
  }, [setupOpen, stageOpen]);

  // Unified TV Remote Key Dispatcher (called by native MainActivity AND keyboard events)
  const handleTvCommand = useCallback((cmd) => {
    if (!cmd) return false;
    const st = useCodaStore.getState();

    // Always allow remote media buttons even outside TV mode
    if (cmd === 'play_pause') { st.togglePlay?.(); return true; }
    if (cmd === 'play') { if (!st.isPlaying) st.togglePlay?.(); return true; }
    if (cmd === 'pause' || cmd === 'stop') { if (st.isPlaying) st.togglePlay?.(); return true; }
    if (cmd === 'next') { st.nextTrack?.(); return true; }
    if (cmd === 'prev') { st.prevTrack?.(); return true; }

    if (!isTv) return false;

    if (cmd === 'menu') {
      if (setupOpen) {
        setSetupOpen(false);
      } else {
        setStageOpen((v) => !v);
      }
      return true;
    }
    if (cmd === 'back') {
      return handleBackAction();
    }
    if (cmd === 'up' || cmd === 'down' || cmd === 'left' || cmd === 'right') {
      moveSpatialFocus(cmd);
      return true;
    }
    if (cmd === 'select') {
      const el = getTvFocusedElement();
      if (!el) {
        const scope = getActiveFocusScope(document);
        const list = collectFocusables(scope);
        if (list[0]) setTvFocusedElement(list[0]);
        return true;
      }
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.focus();
        el.click();
        return true;
      }
      el.click();
      return true;
    }
    return false;
  }, [isTv, setupOpen, handleBackAction]);

  // Register native bridge callback from MainActivity.dispatchKeyEvent
  useEffect(() => {
    window.__codaHandleNativeTvKey = (rawKey) => {
      const cmd = normalizeTvKey(rawKey);
      return handleTvCommand(cmd);
    };
    return () => {
      delete window.__codaHandleNativeTvKey;
    };
  }, [handleTvCommand]);

  // Handle keyboard navigation (Bluetooth remote / USB keyboard / Windows TV testing)
  useEffect(() => {
    const onKeyDown = (e) => {
      // Quick shortcut Ctrl+Shift+T or Alt+T to toggle TV mode anytime
      if ((e.ctrlKey && e.shiftKey && (e.key === 'T' || e.key === 't')) || (e.altKey && (e.key === 't' || e.key === 'T'))) {
        e.preventDefault();
        const next = setTvModeOverride(detectPlatform().isTv ? 'off' : 'on');
        toast?.(next.isTv ? '已开启 TV 电视大屏遥控模式（方向键导航）' : '已退出 TV 电视大屏模式');
        return;
      }

      const tag = document.activeElement?.tagName;
      const isEditing = (tag === 'INPUT' || tag === 'TEXTAREA') && !['Escape', 'F2'].includes(e.key);
      if (isEditing) return;

      const cmd = normalizeTvKey(e.key);
      if (!cmd) return;

      // In desktop/non-TV mode, only intercept hardware media keys
      if (!isTv && !['play_pause', 'play', 'pause', 'next', 'prev', 'stop'].includes(cmd)) {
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
    CapApp.addListener('backButton', () => {
      handleBackAction();
    }).then((h) => {
      handle = h;
    }).catch(() => {});
    return () => {
      handle?.remove?.();
    };
  }, [isTv, platform.isAndroid, handleBackAction]);

  // Ensure initial focus lands cleanly whenever TV mode, Stage, or Quick Setup opens
  useEffect(() => {
    if (!isTv) return undefined;
    const t = setTimeout(() => {
      const scope = getActiveFocusScope(document);
      const list = collectFocusables(scope);
      if (list.length > 0) {
        const cur = getTvFocusedElement();
        if (!cur || !scope.contains(cur)) {
          setTvFocusedElement(list[0]);
        }
      }
    }, 120);
    return () => clearTimeout(t);
  }, [isTv, stageOpen, setupOpen]);

  if (!isTv) return null;

  const modeMeta = getPlaybackModeMeta(playMode);
  const progressPct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <>
      {/* Persistent TV 10-Foot Top Quick Bar */}
      <div className="coda-tv-topbar" role="toolbar" aria-label="TV 遥控快捷栏">
        <div className="coda-tv-brand-pill">
          <span aria-hidden="true">📺</span>
          <span>{platform.tvBrandLabel || 'Android TV'}</span>
        </div>

        <div className="coda-tv-topbar-actions">
          <button
            type="button"
            className="coda-tv-chip primary"
            onClick={() => setStageOpen(true)}
          >
            🎬 客厅全屏歌词
          </button>
          <button
            type="button"
            className="coda-tv-chip"
            onClick={() => setSetupOpen(true)}
          >
            📱 手机传账号 / 插件
          </button>
          <button
            type="button"
            className="coda-tv-chip"
            onClick={() => window.dispatchEvent(new CustomEvent(OPEN_PLAYLIST_SWITCHER_EVENT))}
          >
            🎵 歌单快切
          </button>
          <button
            type="button"
            className="coda-tv-chip"
            onClick={() => {
              const next = nextPlaybackMode(playMode);
              savePersistedPlaybackMode(next);
              useCodaStore.getState().setPlayMode?.(next);
              toast?.(`播放模式：${getPlaybackModeMeta(next).label}`);
            }}
          >
            {modeMeta.icon} {modeMeta.shortTitle}
          </button>
          <button
            type="button"
            className="coda-tv-chip subtle"
            onClick={() => {
              setStageOpen(false);
              setSetupOpen(false);
              setTvModeOverride('off');
              toast?.('已退出 TV 大屏模式（可随时按 Alt+T 或在 7obuAI助手重新开启）');
            }}
          >
            退出 TV 模式
          </button>
        </div>
      </div>

      {/* 10-Foot Living-Room Fullscreen Lyrics & Artwork Stage */}
      {stageOpen ? (
        <div className="coda-tv-stage" role="dialog" aria-modal="true" aria-label="客厅大屏播放页">
          {currentTrack?.coverUrl ? (
            <img
              className="coda-tv-stage-bg"
              src={currentTrack.coverUrl}
              alt=""
              aria-hidden="true"
            />
          ) : null}
          <div className="coda-tv-stage-scrim" />

          <div className="coda-tv-stage-grid">
            {/* Left column: Artwork, Meta, Progress & Remote Controls */}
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
                <button
                  type="button"
                  className="coda-tv-ctrl-btn"
                  onClick={() => useCodaStore.getState().prevTrack?.()}
                >
                  ⏮ 上一首
                </button>
                <button
                  type="button"
                  className="coda-tv-ctrl-btn primary"
                  onClick={() => useCodaStore.getState().togglePlay?.()}
                >
                  {isPlaying ? '⏸ 暂停' : '▶ 播放'}
                </button>
                <button
                  type="button"
                  className="coda-tv-ctrl-btn"
                  onClick={() => useCodaStore.getState().nextTrack?.()}
                >
                  ⏭ 下一首
                </button>
              </div>

              <div className="coda-tv-controls secondary">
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
                  {modeMeta.icon} {modeMeta.label}
                </button>
                <button
                  type="button"
                  className="coda-tv-ctrl-btn sm"
                  onClick={() => {
                    setStageOpen(false);
                    useCodaStore.getState().setMvOpen?.(true);
                  }}
                >
                  🎬 高清 MV
                </button>
                <button
                  type="button"
                  className="coda-tv-ctrl-btn sm"
                  onClick={() => setStageOpen(false)}
                >
                  ↩ 返回列表
                </button>
              </div>
            </div>

            {/* Right column: 10-Foot Synced Scrolling Lyrics */}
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
                        onClick={() => {
                          const targetSec = Math.max(0, ((line.startMs ?? 0) - lyricOffsetMs) / 1000);
                          useCodaStore.getState().seekTo?.(targetSec);
                        }}
                      >
                        <span className="coda-tv-lyric-main">{line.text}</span>
                        {line.translation ? (
                          <span className="coda-tv-lyric-sub">{line.translation}</span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="coda-tv-remote-hints">
            方向键 移动焦点 · 确定 播放/跳句 · 菜单 开关客厅歌词 · 频道± 切歌 · 返回 退出全屏
          </div>
        </div>
      ) : null}

      {/* Phone-to-TV Zero-Typing Quick Setup Modal */}
      {setupOpen ? (
        <div
          className="coda-tv-setup-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="手机快速把账号与插件传到电视"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSetupOpen(false);
          }}
        >
          <div className="coda-tv-setup-card">
            <div className="coda-tv-setup-head">
              <div>
                <h2>电视免打字 · 手机一键同步账号与插件</h2>
                <p>遥控器输密码太麻烦？先在手机 / 电脑登录好账号和插件，再用下面任意方式 3 秒同步到电视：</p>
              </div>
              <button
                type="button"
                className="coda-tv-ctrl-btn sm"
                onClick={() => setSetupOpen(false)}
              >
                关闭
              </button>
            </div>

            <div className="coda-tv-setup-grid">
              <button
                type="button"
                className="coda-tv-setup-option"
                onClick={() => {
                  setSetupOpen(false);
                  useCodaStore.getState().setTab?.('sync');
                }}
              >
                <div className="coda-tv-setup-icon">📡</div>
                <div className="coda-tv-setup-title">方式一：局域网一键同步（推荐）</div>
                <div className="coda-tv-setup-desc">
                  电视和手机连同一个 Wi-Fi，进入「局域网同步」输入手机端配对码，自动迁移歌单与设置。
                </div>
              </button>

              <button
                type="button"
                className="coda-tv-setup-option"
                onClick={() => {
                  setSetupOpen(false);
                  useCodaStore.getState().setTab?.('sync');
                }}
              >
                <div className="coda-tv-setup-icon">📦</div>
                <div className="coda-tv-setup-title">方式二：导入 .codabackup 备份（免重登）</div>
                <div className="coda-tv-setup-desc">
                  兼容导入 Apple / Windows / Android 导出的 .codabackup 备份，直接恢复所有已登录账号与歌单。
                </div>
              </button>

              <button
                type="button"
                className="coda-tv-setup-option"
                onClick={() => {
                  setSetupOpen(false);
                  useCodaStore.getState().setTab?.('plugins');
                }}
              >
                <div className="coda-tv-setup-icon">🔌</div>
                <div className="coda-tv-setup-title">方式三：插件与音源管理</div>
                <div className="coda-tv-setup-desc">
                  直接前往插件管理页导入或启用已安装的 .codaplugin 插件与自定义音源。
                </div>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
