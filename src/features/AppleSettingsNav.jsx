// SPDX-License-Identifier: AGPL-3.0-or-later
// Apple-style 4-Group Settings Sidebar + Dedicated Lyrics/Folia-19, Audio Studio, and TV Settings Panes.
import React, { useCallback, useEffect, useState } from 'react';
import {
  FOLIA_BACKGROUND_MODES,
  FOLIA_STAGE_MODES,
  getFoliaBackgroundMeta,
  getFoliaStageMeta,
  resolveFoliaBackgroundMode,
  resolveFoliaStageMode,
} from './foliaRegistry.js';
import {
  TV_MODE_CHANGED_EVENT,
  detectPlatform,
  setTvModeOverride,
} from '../platform/detect.js';
import {
  CINEMA_DEFAULT_URL,
  CINEMA_PREF_CHANGED_EVENT,
  clearCodaCinemaData,
  isCinemaEntryEnabled,
  openCodaCinema,
  setCinemaEntryEnabled,
} from './cinemaBridge.js';

export const SETTINGS_GROUPS = [
  {
    id: 'visual',
    title: '视觉与歌词',
    items: [
      { id: 'appearance', label: '外观与主题', icon: '🎨', keywords: '主题 深浅色 壁纸 自定义背景 模糊 透明度 水波纹 布局' },
      { id: 'lyrics', label: '歌词与 Folia 19', icon: '✨', keywords: 'folia 动态歌词 19 舞台 背景 字体 逐字 光晕 翻译 罗马音 桌面歌词 沉浸' },
      { id: 'actionBar', label: '播放页功能栏', icon: '🧩', keywords: '底部 功能栏 按钮 自定义 排列' },
    ],
  },
  {
    id: 'playback',
    title: '播放与存储',
    items: [
      { id: 'prefs', label: '播放与通用', icon: '▶️', keywords: '自动播放 续播 音质 音源模式 省电 MV AutoMix 高潮 耳机 崩溃 上报' },
      { id: 'audio', label: '专业音效与调音', icon: '🎛', keywords: '音效 EQ 均衡器 升降调 变速 38 空间音频' },
      { id: 'storage', label: '缓存与存储目录', icon: '💾', keywords: '缓存 目录 下载 文件夹 SQLite 索引 标签 补写 动态封面' },
    ],
  },
  {
    id: 'sources',
    title: '账号与音源',
    items: [
      { id: 'accounts', label: '平台账号登录', icon: '👤', keywords: '账号 登录 网易云 QQ 酷狗 汽水 Cookie 切换' },
      { id: 'plugins', label: '平台插件', icon: '🔌', keywords: '插件 .codaplugin 安装 启停' },
      { id: 'lx', label: '自定义音源', icon: '🌊', keywords: 'LX 音源 脚本 测速 排序 剪贴板 GitHub Token' },
      { id: 'store', label: '插件源仓库', icon: '📦', keywords: '插件源 仓库 下载' },
      { id: 'youtube', label: 'YouTube 播放', icon: '📺', keywords: 'YouTube 视频 登录' },
    ],
  },
  {
    id: 'control',
    title: '影视、大屏与同步',
    items: [
      { id: 'cinema', label: '7obo 影视（在线版）', icon: '🎬', keywords: '7obo 影视 电影 电视剧 综艺 动漫 弹幕 全屏 倍速 vrvd 在线 配对 登录' },
      { id: 'sync', label: '同步、备份与一起听', icon: '🔄', keywords: '局域网 同步 备份 codabackup 一起听 房间' },
      { id: 'tv', label: 'TV 大屏与手机遥控', icon: '📡', keywords: 'TV 电视 遥控 扫码 输入 键盘 大屏' },
      { id: 'keys', label: '快捷键', icon: '⌨️', keywords: '快捷键 全局 媒体键', desktopOnly: true },
      { id: 'guide', label: '功能百科与关于', icon: 'ℹ️', keywords: '使用说明 功能百科 关于 反馈 崩溃' },
    ],
  },
];

export const ALL_SETTINGS_ITEMS = SETTINGS_GROUPS.flatMap((g) => g.items);

export function AppleSettingsSidebar({
  activeTab,
  onSelect,
  pluginCount = 0,
  lxCount = 0,
  isElectron = false,
  isTv = false,
}) {
  return (
    <nav className="coda-settings-nav" aria-label="设置分组导航">
      {SETTINGS_GROUPS.map((group) => {
        const visibleItems = group.items.filter((item) => {
          if (item.desktopOnly && (!isElectron || isTv)) return false;
          return true;
        });
        if (!visibleItems.length) return null;
        return (
          <div className="coda-settings-group" key={group.id}>
            <div className="coda-settings-group-title">{group.title}</div>
            {visibleItems.map((item) => {
              const count = item.id === 'plugins' ? pluginCount : item.id === 'lx' ? lxCount : null;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-settings-nav={item.id}
                  className={`coda-settings-nav-item ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => onSelect(item.id)}
                >
                  <span className="coda-settings-nav-label">
                    <span aria-hidden="true">{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  {count != null ? <span className="coda-settings-nav-count">{count}</span> : null}
                </button>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}

export function LyricsFoliaSettingsPane({
  cardStyle,
  lyricsVisualMode,
  setLyricsVisualMode,
  foliaStageMode,
  setFoliaStageMode,
  foliaBackgroundMode,
  setFoliaBackgroundMode,
  foliaImmersiveAutoHideSec,
  setFoliaImmersiveAutoHideSec,
  lyricsFontScale = 1,
  setLyricsFontScale,
  enhancedLyricGlow,
  setEnhancedLyricGlow,
  showTranslation,
  setShowTranslation,
  showRomaji,
  setShowRomaji,
  customLyricFontFamily,
  customLyricFontName,
  setCustomLyricFont,
  importCustomLyricFont,
  resetCustomLyricFont,
  desktopLyricsNode,
  onToast,
}) {
  const modeId = resolveFoliaStageMode(foliaStageMode);
  const bgId = resolveFoliaBackgroundMode(foliaBackgroundMode);
  const modeMeta = getFoliaStageMeta(modeId);
  const bgMeta = getFoliaBackgroundMeta(bgId);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 860 }}>
      <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15.5 }}>默认播放页歌词舞台</div>
            <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 3 }}>
              内嵌与 Mac / iOS 同源的原版 19 套 WebGL / PixiJS / Three.js Folia 舞台与 6 套离线背景，无损直出
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className={`pill-chip ${lyricsVisualMode !== 'folia' ? 'active' : ''}`}
              onClick={() => setLyricsVisualMode?.('native')}
            >
              经典逐字歌词
            </button>
            <button
              type="button"
              className={`pill-chip ${lyricsVisualMode === 'folia' ? 'active' : ''}`}
              onClick={() => setLyricsVisualMode?.('folia')}
            >
              Folia 19 舞台
            </button>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>
            当前预设：{modeMeta.badge} · {modeMeta.displayName} ｜ 背景：{bgMeta.shortName}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>沉浸自动隐藏控件：{foliaImmersiveAutoHideSec || 4} 秒</span>
            <input
              type="range"
              className="coda-slider"
              min={2}
              max={12}
              step={1}
              style={{ width: 120 }}
              value={foliaImmersiveAutoHideSec || 4}
              onChange={(e) => setFoliaImmersiveAutoHideSec?.(Number(e.target.value))}
            />
          </div>
        </div>
      </div>

      <div style={cardStyle}>
        <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 10 }}>选择 Folia 动态歌词舞台（全部 19 套）</div>
        <div className="folia-picker-grid" style={{ maxHeight: 'none', overflow: 'visible' }}>
          {FOLIA_STAGE_MODES.map((m) => {
            const active = m.id === modeId;
            return (
              <button
                key={m.id}
                type="button"
                className={`folia-mode-card ${active ? 'active' : ''}`}
                style={{
                  background: active ? 'var(--accent-soft)' : 'var(--surface)',
                  color: 'var(--text)',
                  borderColor: active ? 'var(--accent)' : 'var(--border)',
                }}
                onClick={() => {
                  setFoliaStageMode?.(m.id);
                  setLyricsVisualMode?.('folia');
                  onToast?.(`已选择 Folia 舞台：${m.badge} · ${m.shortName}`);
                }}
              >
                <div className="folia-mode-card-top">
                  <span className="folia-mode-num" style={{ color: 'var(--text-sec)' }}>{m.badge}</span>
                  {active ? <span className="folia-mode-active-dot">当前</span> : null}
                </div>
                <div className="folia-mode-name" style={{ color: 'var(--text)' }}>{m.displayName}</div>
                <div className="folia-mode-desc" style={{ color: 'var(--text-sec)' }}>{m.subtitle}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div style={cardStyle}>
        <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 10 }}>选择离线舞台背景（6 套）</div>
        <div className="folia-picker-grid bg-grid" style={{ maxHeight: 'none', overflow: 'visible' }}>
          {FOLIA_BACKGROUND_MODES.map((bg) => {
            const active = bg.id === bgId;
            return (
              <button
                key={bg.id}
                type="button"
                className={`folia-mode-card ${active ? 'active' : ''}`}
                style={{
                  background: active ? 'var(--accent-soft)' : 'var(--surface)',
                  color: 'var(--text)',
                  borderColor: active ? 'var(--accent)' : 'var(--border)',
                }}
                onClick={() => {
                  setFoliaBackgroundMode?.(bg.id);
                  onToast?.(`已选择舞台背景：${bg.shortName}`);
                }}
              >
                <div className="folia-mode-card-top">
                  <span className="folia-mode-name" style={{ color: 'var(--text)' }}>{bg.shortName}</span>
                  {active ? <span className="folia-mode-active-dot">当前</span> : null}
                </div>
                <div className="folia-mode-desc" style={{ color: 'var(--text-sec)' }}>{bg.displayName}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>播放页歌词字号</div>
            <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2 }}>
              同时作用于经典逐字歌词与全部 19 套 Folia 动态舞台（70% – 135%）
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {[
              [0.8, '紧凑 80%'],
              [1.0, '标准 100%'],
              [1.2, '偏大 120%'],
            ].map(([preset, label]) => (
              <button
                key={label}
                type="button"
                className={`pill-chip ${Math.abs((Number(lyricsFontScale) || 1) - preset) < 0.02 ? 'active' : ''}`}
                onClick={() => setLyricsFontScale?.(preset)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <input
            type="range"
            className="coda-slider"
            min={0.7}
            max={1.35}
            step={0.05}
            style={{ flex: 1, minWidth: 180 }}
            value={Math.round(Math.max(0.7, Math.min(1.35, Number(lyricsFontScale) || 1)) * 100) / 100}
            onChange={(e) => setLyricsFontScale?.(Number(e.target.value))}
          />
          <span style={{ fontSize: 13, fontWeight: 700, minWidth: 46, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
            {Math.round((Number(lyricsFontScale) || 1) * 100)}%
          </span>
          {Math.abs((Number(lyricsFontScale) || 1) - 1) > 0.01 ? (
            <button type="button" className="btn" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => setLyricsFontScale?.(1)}>
              恢复默认
            </button>
          ) : null}
        </div>
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 12,
            background: 'rgba(128, 128, 140, 0.1)',
            border: '1px solid var(--border)',
          }}
        >
          <div style={{ fontSize: `calc(21px * ${Math.max(0.7, Math.min(1.35, Number(lyricsFontScale) || 1))})`, fontWeight: 800, lineHeight: 1.38 }}>
            夜空中最亮的星，能否听清
          </div>
          <div style={{ fontSize: `calc(13.5px * ${Math.max(0.7, Math.min(1.35, Number(lyricsFontScale) || 1))})`, color: 'var(--text-sec)', marginTop: 4 }}>
            Brightest star in the night sky, can you hear me
          </div>
        </div>
      </div>

      <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>逐字歌词增强光晕与余晖</div>
            <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>唱完音节柔和余晖退场（省电模式自动简化）</div>
          </div>
          <button type="button" className={`ios-switch ${enhancedLyricGlow ? 'on' : ''}`} onClick={() => setEnhancedLyricGlow?.(!enhancedLyricGlow)} />
        </div>
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <span style={{ fontSize: 13.5, fontWeight: 600 }}>显示翻译 / 罗马音</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className={`pill-chip ${showTranslation ? 'active' : ''}`} onClick={() => setShowTranslation?.(!showTranslation)}>翻译</button>
            <button type="button" className={`pill-chip ${showRomaji ? 'active' : ''}`} onClick={() => setShowRomaji?.(!showRomaji)}>罗马音</button>
          </div>
        </div>
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>歌词自定义字体（同步生效于 Folia 19 舞台）</span>
            <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>当前：{customLyricFontName || '系统默认'}</span>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[['', '系统默认'], ['KaiTi', '楷体'], ['FangSong', '仿宋'], ['SimSun', '宋体'], ['Microsoft YaHei UI', '微软雅黑']].map(([val, lbl]) => (
              <button key={lbl} type="button" className={`pill-chip ${customLyricFontFamily === val ? 'active' : ''}`} onClick={() => setCustomLyricFont?.(val, lbl)}>
                {lbl}
              </button>
            ))}
            <button type="button" className="btn" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => importCustomLyricFont?.()}>
              导入本地 .ttf / .otf / .woff2…
            </button>
            {customLyricFontFamily ? (
              <button type="button" className="btn" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => resetCustomLyricFont?.()}>
                恢复默认
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {desktopLyricsNode}
    </div>
  );
}

export function AudioStudioSettingsPane({ cardStyle, studio, onOpenEq, onOpenTuning }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 740 }}>
      <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 16 }}>专业音效、38 套预设与无级调音</div>
          <div style={{ fontSize: 12.5, color: 'var(--text-sec)', marginTop: 4, lineHeight: 1.55 }}>
            实时 WebAudio DSP 音频工作站：包含 38 套空间/胆机/HiFi 预设、10 段图示均衡器、低音冲击、电子管暖声、混响、声场宽度，以及独立升降调（±12 半音）与无级变速。
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: 12.5, color: 'var(--text-sec)' }}>
          <span className="pill-chip active">音效状态：{studio?.fxEnabled ? '已开启' : '原声直通'}</span>
          <span className="pill-chip">变调：{studio?.tuning?.pitchSemitones || 0} 半音</span>
          <span className="pill-chip">变速：{studio?.tuning?.playbackSpeed || 1}x</span>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 4 }}>
          <button type="button" className="btn btn-primary" onClick={() => onOpenEq?.()}>
            打开 38 套音效与 10 段 EQ
          </button>
          <button type="button" className="btn" onClick={() => onOpenTuning?.()}>
            打开升降调与变速工作台
          </button>
        </div>
      </div>
    </div>
  );
}

export function TvSettingsPane({ cardStyle, onToast }) {
  const [platform, setPlatform] = useState(() => detectPlatform());
  const [companion, setCompanion] = useState({ running: false, url: '', urls: [], hasLanIp: true, selectedIndex: 0, token: '', qr: '', error: '', loading: false });

  const applyCompanionStatus = useCallback(async (st, chosenIdx = 0) => {
    const urls = Array.isArray(st?.urls) && st.urls.length > 0 ? st.urls : (st?.url ? [st.url] : []);
    const idx = Math.max(0, Math.min(chosenIdx, Math.max(0, urls.length - 1)));
    const activeUrl = urls[idx] || st?.url || '';
    const hasLanIp = st?.hasLanIp !== false && !/^https?:\/\/127\.0\.0\.1[:/]/i.test(activeUrl);
    let qr = '';
    if (activeUrl && hasLanIp) {
      try { qr = (await window.codaAPI?.qrDataUrl?.(activeUrl)) || ''; } catch { /* ignore */ }
    }
    setCompanion({
      running: Boolean(st?.running),
      url: activeUrl,
      urls,
      hasLanIp,
      selectedIndex: idx,
      token: st?.token || '',
      qr,
      error: hasLanIp ? '' : '未检测到电视局域网 IP（仅识别到本机回环 127.0.0.1），请确认电视已连接路由器 Wi-Fi 或有线网。',
      loading: false,
    });
  }, []);

  useEffect(() => {
    const sync = () => setPlatform(detectPlatform());
    window.addEventListener(TV_MODE_CHANGED_EVENT, sync);
    window.codaAPI?.getTvCompanionStatus?.().then(async (st) => {
      if (st?.running && st?.url) {
        await applyCompanionStatus(st, 0);
      }
    }).catch(() => {});
    return () => window.removeEventListener(TV_MODE_CHANGED_EVENT, sync);
  }, [applyCompanionStatus]);

  const startQr = useCallback(async () => {
    if (!window.codaAPI?.startTvCompanion) {
      setCompanion((prev) => ({ ...prev, running: false, loading: false, error: '当前环境未启用局域网扫码服务（请在 Android TV 真机上使用）' }));
      return;
    }
    setCompanion((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const st = await window.codaAPI.startTvCompanion();
      if (st?.running && st?.url) {
        await applyCompanionStatus(st, 0);
        onToast?.('已开启手机扫码遥控 / 传音源服务');
      } else {
        setCompanion({ running: false, url: '', urls: [], hasLanIp: false, selectedIndex: 0, token: '', qr: '', error: st?.reason || st?.error || '启动失败', loading: false });
      }
    } catch (err) {
      setCompanion({ running: false, url: '', urls: [], hasLanIp: false, selectedIndex: 0, token: '', qr: '', error: err?.message || '启动失败', loading: false });
    }
  }, [applyCompanionStatus, onToast]);

  const selectCompanionUrl = useCallback(async (idx) => {
    if (!companion.urls[idx]) return;
    const nextUrl = companion.urls[idx];
    let qr = '';
    try { qr = (await window.codaAPI?.qrDataUrl?.(nextUrl)) || ''; } catch { /* ignore */ }
    setCompanion((prev) => ({ ...prev, url: nextUrl, selectedIndex: idx, qr }));
  }, [companion.urls]);

  const stopQr = useCallback(async () => {
    await window.codaAPI?.stopTvCompanion?.();
    setCompanion({ running: false, url: '', urls: [], hasLanIp: true, selectedIndex: 0, token: '', qr: '', error: '', loading: false });
    onToast?.('已停止手机扫码辅助服务');
  }, [onToast]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 780 }}>
      <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 16 }}>TV 电视大屏模式</div>
          <div style={{ fontSize: 12.5, color: 'var(--text-sec)', marginTop: 3 }}>
            当前识别：{platform.isTv ? `已开启（${platform.tvBrandLabel || 'TV'} · ${platform.tvReason}）` : '普通手机 / 桌面模式'}。可随时按 Alt+T 切换。
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            ['auto', '自动识别（推荐）'],
            ['on', '强制开启 TV 大屏'],
            ['off', '强制关闭 TV 模式'],
          ].map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              className={`pill-chip ${platform.tvOverride === mode ? 'active' : ''}`}
              onClick={() => {
                const next = setTvModeOverride(mode);
                setPlatform(next);
                onToast?.(next.isTv ? '已开启 TV 电视大屏遥控模式' : '已切换为标准模式');
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15.5 }}>手机扫码键盘 / 虚拟遥控器 / 传音源 & Cookie</div>
            <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 3 }}>
              与电视连接同一 Wi-Fi，扫码即可用手机打字填入输入框、虚拟遥控器操控、切换 Folia 19 舞台、传 .js 音源、插件、备份或登录 Cookie。
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-primary" disabled={companion.loading} onClick={() => void startQr()}>
              {companion.running ? '刷新二维码' : '开启扫码服务'}
            </button>
            {companion.running ? (
              <button type="button" className="btn" onClick={() => void stopQr()}>停止</button>
            ) : null}
          </div>
        </div>

        {companion.qr ? (
          <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap', paddingTop: 6 }}>
            <img src={companion.qr} alt="手机扫码连接电视" style={{ width: 176, height: 176, borderRadius: 14, background: '#fff', padding: 8 }} />
            <div style={{ flex: 1, minWidth: 220, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>配对令牌：{companion.token}</div>
              <div style={{ fontSize: 12.5, fontFamily: 'ui-monospace, monospace', color: 'var(--accent)', wordBreak: 'break-all' }}>{companion.url}</div>
              {companion.urls.length > 1 ? (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>切换网卡地址：</span>
                  {companion.urls.map((u, idx) => {
                    const host = u.replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
                    return (
                      <button
                        key={u}
                        type="button"
                        className={`pill-chip ${idx === companion.selectedIndex ? 'active' : ''}`}
                        onClick={() => void selectCompanionUrl(idx)}
                      >
                        {host}
                      </button>
                    );
                  })}
                </div>
              ) : null}
              <div style={{ fontSize: 12, color: 'var(--text-sec)', lineHeight: 1.5 }}>
                若手机浏览器打开超时，请确认与电视同处一个路由器网段（关闭路由器 AP 隔离/访客网络）或切换上方备选网卡地址。
              </div>
              <button type="button" className="btn" style={{ alignSelf: 'flex-start' }} onClick={() => { window.codaAPI?.copyText?.(companion.url); onToast?.('已复制连接网址'); }}>
                复制网址
              </button>
            </div>
          </div>
        ) : companion.error ? (
          <div style={{ fontSize: 12.5, color: '#f59e0b', lineHeight: 1.5 }}>{companion.error}</div>
        ) : null}
      </div>
    </div>
  );
}

export function CinemaSettingsPane({ cardStyle, onToast }) {
  const [entryEnabled, setEntryEnabled] = useState(() => isCinemaEntryEnabled());
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    const sync = () => setEntryEnabled(isCinemaEntryEnabled());
    window.addEventListener(CINEMA_PREF_CHANGED_EVENT, sync);
    return () => window.removeEventListener(CINEMA_PREF_CHANGED_EVENT, sync);
  }, []);

  const toggleEntry = () => {
    const next = setCinemaEntryEnabled(!entryEnabled);
    setEntryEnabled(next);
    onToast?.(next ? '已在导航栏显示 7obo 影视入口' : '已隐藏导航栏 7obo 影视入口（仍可在此打开）');
  };

  const handleClear = async () => {
    if (clearing) return;
    setClearing(true);
    try {
      await clearCodaCinemaData();
      onToast?.('已清空 7obo 影视本地缓存与网页登录态');
    } catch (err) {
      onToast?.(`清理失败：${err?.message || err}`);
    } finally {
      setClearing(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 780 }}>
      <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>7obo 影视（在线版 · vrvd.cc.cd）</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-sec)', marginTop: 4, lineHeight: 1.55 }}>
              直连在线版 7obo 影视（支持六位码登录与跨端 120 秒配对、全屏横屏播放、长按 2× 倍速、进度条缩略图预览与 6 平台弹幕聚合）。进入影视或开始播放时将自动暂停音乐。
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>在导航栏显示 7obo 影视入口</div>
            <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2 }}>
              作用于 Windows 侧栏 / 顶栏、Android 底部导航栏与 Android TV 客厅左侧导航栏
            </div>
          </div>
          <button type="button" className={`ios-switch ${entryEnabled ? 'on' : ''}`} onClick={toggleEntry} />
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 4 }}>
          <button type="button" className="btn btn-primary" onClick={() => void openCodaCinema()}>
            🎬 立即打开 7obo 影视
          </button>
          <button type="button" className="btn" disabled={clearing} onClick={() => void handleClear()}>
            {clearing ? '正在清理…' : '清理影视缓存与登录态'}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              if (window.codaAPI?.openExternal) {
                void window.codaAPI.openExternal(CINEMA_DEFAULT_URL);
              } else {
                window.open(CINEMA_DEFAULT_URL, '_blank', 'noopener,noreferrer');
              }
            }}
          >
            在系统浏览器打开
          </button>
        </div>
      </div>

      <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontWeight: 700, fontSize: 14 }}>纯在线热更新与合规说明</div>
        <div style={{ fontSize: 12.5, color: 'var(--text-sec)', lineHeight: 1.6 }}>
          • 客户端不内置任何离线影视资源包、也不为未登录新设备预填播放源；首次使用请自行在网页中配置播放源，或使用六位码 / 配对码同步你的个人配置。
          <br />
          • 后续影视界面、播放器、弹幕源与线路策略更新由服务器实时发布，无需重新安装 Coda 安装包。
        </div>
      </div>
    </div>
  );
}
