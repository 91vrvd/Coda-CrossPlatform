// SPDX-License-Identifier: AGPL-3.0-or-later
// Folia Dynamic Lyrics Stage with 4 visual presets (aurora / spotlight / editorial / zen),
// critically-damped spring scrolling, manual-browse pause, audio-reactive pulse, and 450ms word afterglow.
import React, { useEffect, useMemo, useRef, useState } from 'react';

export const FOLIA_STYLES = [
  { id: 'aurora', label: '极光流体', desc: '封面取色极光网格 + 低频律动' },
  { id: 'spotlight', label: '舞台光束', desc: '剧场光束微尘 + 弹性聚焦' },
  { id: 'editorial', label: '黑胶杂志', desc: '左对齐动态排版 + 景深视差' },
  { id: 'zen', label: '纯粹沉浸', desc: '克制磨砂玻璃 + 高对比焦点行' },
];

const AFTERGLOW_MS = 450;
const MANUAL_PAUSE_MS = 3500;

function computeActiveIndices(lines, nowMs) {
  const out = [];
  if (!Array.isArray(lines) || !lines.length) return out;
  for (let i = 0; i < lines.length; i += 1) {
    const ln = lines[i];
    const start = Number(ln?.startMs) || 0;
    const end = Number(ln?.endMs) > start
      ? Number(ln.endMs)
      : (i + 1 < lines.length ? Number(lines[i + 1]?.startMs) || start + 4000 : start + 6000);
    if (nowMs >= start - 60 && nowMs <= end + 80) {
      out.push(i);
    }
  }
  if (!out.length) {
    let last = -1;
    for (let i = 0; i < lines.length; i += 1) {
      if ((Number(lines[i]?.startMs) || 0) <= nowMs) last = i;
      else break;
    }
    if (last >= 0) out.push(last);
  }
  return out;
}

const MOTES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${(i * 7.3 + 5) % 94}%`,
  top: `${(i * 19.7 + 12) % 86}%`,
  dur: `${6.5 + (i % 5) * 1.4}s`,
  delay: `${-(i * 0.9)}s`,
}));

export default function FoliaLyricsStage({
  lyrics,
  track,
  trackKey,
  coverPalette,
  isPlaying,
  lyricOffsetMs = 0,
  showTranslation = true,
  showRomaji = false,
  powerSaveMode = false,
  styleVariant = 'aurora',
  enhancedLyricGlow = true,
  customFontFamily = '',
  onSeek,
  getAudioElement,
  getFrequencyData,
}) {
  const safeStyle = FOLIA_STYLES.some((s) => s.id === styleVariant) ? styleVariant : 'aurora';
  const scrollRef = useRef(null);
  const lineRefs = useRef([]);
  const wordRefs = useRef(new Map());
  const glowRef = useRef(new WeakMap());
  const ambientPulseRef = useRef(null);

  const [activeLines, setActiveLines] = useState([]);
  const [afterglowLines, setAfterglowLines] = useState([]);
  const [manualPaused, setManualPaused] = useState(false);

  const activeRef = useRef([]);
  const afterglowExpiryRef = useRef(new Map());
  const cachedFontSizeRef = useRef(26);
  const manualPauseUntilRef = useRef(0);
  const springRef = useRef({ pos: 0, vel: 0, target: 0 });
  const lastFrameRef = useRef(0);

  const latestPropsRef = useRef({});
  latestPropsRef.current = { lyrics, lyricOffsetMs, isPlaying, powerSaveMode, enhancedLyricGlow, safeStyle };

  const lines = useMemo(() => (Array.isArray(lyrics?.lines) ? lyrics.lines : []), [lyrics]);

  // Cache font size outside rAF loop to avoid forced layout/style thrashing
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    const measure = () => {
      const sample = el.querySelector('.folia-main');
      const sz = sample ? parseFloat(window.getComputedStyle(sample).fontSize) : 26;
      cachedFontSizeRef.current = Number.isFinite(sz) && sz > 10 ? sz : 26;
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [customFontFamily, safeStyle, lines.length]);

  // Reset per track
  useEffect(() => {
    activeRef.current = [];
    afterglowExpiryRef.current.clear();
    wordRefs.current.clear();
    setActiveLines([]);
    setAfterglowLines([]);
    springRef.current = { pos: 0, vel: 0, target: 0 };
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [trackKey]);

  // Track manual scroll / touch browsing so auto-scroll politely pauses for 3.5s
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    let timer = null;
    const onUserBrowse = () => {
      manualPauseUntilRef.current = performance.now() + MANUAL_PAUSE_MS;
      springRef.current.pos = el.scrollTop;
      springRef.current.vel = 0;
      setManualPaused(true);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        if (performance.now() >= manualPauseUntilRef.current - 20) {
          setManualPaused(false);
        }
      }, MANUAL_PAUSE_MS + 40);
    };
    el.addEventListener('wheel', onUserBrowse, { passive: true });
    el.addEventListener('touchmove', onUserBrowse, { passive: true });
    return () => {
      if (timer) clearTimeout(timer);
      el.removeEventListener('wheel', onUserBrowse);
      el.removeEventListener('touchmove', onUserBrowse);
    };
  }, []);

  // Recompute target scroll offset whenever active lyric line changes
  const leadActiveIdx = activeLines.length > 0 ? activeLines[activeLines.length - 1] : -1;
  useEffect(() => {
    const container = scrollRef.current;
    const targetEl = leadActiveIdx >= 0 ? lineRefs.current[leadActiveIdx] : null;
    if (!container || !targetEl) return;
    const nextTarget = Math.max(0, targetEl.offsetTop - container.clientHeight * 0.42 + targetEl.clientHeight * 0.5);
    springRef.current.target = nextTarget;
  }, [leadActiveIdx, lines]);

  // Main silky rAF loop: audio clock sync + critically-damped spring scroll + word karaoke + bass pulse
  useEffect(() => {
    const reducedMotion = typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const freqBuf = new Uint8Array(64);
    let rafId = 0;
    let smoothMs = 0;
    lastFrameRef.current = performance.now();

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      const { lyrics: curLyrics, lyricOffsetMs: offsetMs, powerSaveMode: saveMode, enhancedLyricGlow: glowOn, safeStyle: variant } = latestPropsRef.current;
      const calm = saveMode || reducedMotion;
      const curLines = Array.isArray(curLyrics?.lines) ? curLyrics.lines : [];

      const audioEl = getAudioElement?.();
      const rawMs = ((audioEl && Number.isFinite(audioEl.currentTime) ? audioEl.currentTime : 0) * 1000) + offsetMs;
      if (audioEl && !audioEl.paused && rawMs < smoothMs && smoothMs - rawMs < 80) {
        // anti-jitter guard
      } else {
        smoothMs = rawMs;
      }

      // Critically-damped spring scroll (paused while user manually browses)
      const container = scrollRef.current;
      if (container && now >= manualPauseUntilRef.current) {
        const sp = springRef.current;
        const delta = sp.target - sp.pos;
        if (Math.abs(delta) > 0.35 || Math.abs(sp.vel) > 1.2) {
          if (calm) {
            sp.pos = sp.target;
            sp.vel = 0;
          } else {
            const omega = 8.4;
            const acc = omega * omega * delta - 2 * omega * sp.vel;
            sp.vel += acc * dt;
            sp.pos += sp.vel * dt;
          }
          container.scrollTop = Math.max(0, sp.pos);
        }
      }

      // Audio-reactive low-frequency bass pulse for aurora / spotlight stages
      if (ambientPulseRef.current) {
        if (!calm && (variant === 'aurora' || variant === 'spotlight') && typeof getFrequencyData === 'function' && getFrequencyData(freqBuf)) {
          let bass = 0;
          for (let i = 0; i < 8; i += 1) bass += freqBuf[i] || 0;
          const norm = bass / (8 * 255);
          const scale = (1 + norm * 0.085).toFixed(3);
          const opacity = (0.46 + norm * 0.28).toFixed(3);
          ambientPulseRef.current.style.transform = `translate3d(0,0,0) scale(${scale})`;
          ambientPulseRef.current.style.opacity = opacity;
        } else {
          ambientPulseRef.current.style.transform = 'translate3d(0,0,0) scale(1)';
          ambientPulseRef.current.style.opacity = calm ? '0.24' : '0.46';
        }
      }

      if (!curLines.length) return;

      const nextActive = computeActiveIndices(curLines, smoothMs);
      const prevActive = activeRef.current;
      const changed = nextActive.length !== prevActive.length || nextActive.some((idx, i) => idx !== prevActive[i]);
      if (changed) {
        const nextSet = new Set(nextActive);
        for (const oldIdx of prevActive) {
          if (!nextSet.has(oldIdx)) {
            afterglowExpiryRef.current.set(oldIdx, now + AFTERGLOW_MS);
          }
        }
        activeRef.current = nextActive;
        setActiveLines(nextActive);
      }

      // Prune expired afterglow windows cleanly
      let glowChanged = changed;
      const keptGlow = [];
      for (const [idx, exp] of afterglowExpiryRef.current.entries()) {
        if (exp > now && !nextActive.includes(idx)) {
          keptGlow.push(idx);
        } else {
          afterglowExpiryRef.current.delete(idx);
          glowChanged = true;
        }
      }
      if (glowChanged) {
        setAfterglowLines(keptGlow);
      }

      // Update karaoke word spans with GPU-friendly text-shadow glow + elastic lift
      const renderLines = [...nextActive, ...keptGlow];
      const baseGlowPx = Math.min(20, Math.max(8, Math.round(cachedFontSizeRef.current * 0.48)));
      for (const lineIdx of renderLines) {
        const words = curLines[lineIdx]?.words;
        const spans = wordRefs.current.get(lineIdx);
        if (!Array.isArray(words) || !words.length || !spans) continue;
        for (let w = 0; w < words.length; w += 1) {
          const span = spans[w];
          if (!span) continue;
          const wd = words[w];
          const dur = Math.max(40, Number(wd.durationMs) || 260);
          const rawP = (smoothMs - (Number(wd.startMs) || 0)) / dur;
          const p = rawP <= 0 ? 0 : rawP >= 1 ? 1 : rawP;
          const sinceEnd = smoothMs - ((Number(wd.startMs) || 0) + dur);
          const tail = glowOn && !calm && sinceEnd >= 0 && sinceEnd < AFTERGLOW_MS
            ? Math.max(0, 1 - sinceEnd / AFTERGLOW_MS)
            : 0;
          const key = `${calm ? 0 : glowOn ? 2 : 1}:${p.toFixed(3)}:${tail.toFixed(2)}`;
          if (glowRef.current.get(span) === key) continue;
          glowRef.current.set(span, key);

          span.style.setProperty('--p', `${(-11 + p * 122).toFixed(2)}%`);
          if (calm) {
            span.style.removeProperty('transform');
            span.style.removeProperty('text-shadow');
          } else if (p > 0 && p < 1) {
            const arc = Math.sin(p * Math.PI);
            const lift = (-2.2 * arc).toFixed(2);
            const scale = (1 + 0.055 * arc).toFixed(3);
            const alpha = (glowOn ? 0.42 + 0.24 * arc : 0.28).toFixed(2);
            span.style.transform = `translate3d(0, ${lift}px, 0) scale(${scale})`;
            span.style.textShadow = `0 0 ${baseGlowPx}px rgba(255, 255, 255, ${alpha})`;
          } else if (tail > 0.02) {
            const lift = (-0.6 * tail - 0.2).toFixed(2);
            const alpha = (0.36 * tail).toFixed(2);
            const r = Math.max(5, Math.round(baseGlowPx * (0.45 + 0.55 * tail)));
            span.style.transform = `translate3d(0, ${lift}px, 0)`;
            span.style.textShadow = `0 0 ${r}px rgba(255, 255, 255, ${alpha})`;
          } else if (p >= 1) {
            span.style.transform = 'translate3d(0, -0.25px, 0)';
            span.style.textShadow = 'none';
          } else {
            span.style.transform = 'translate3d(0, 0, 0)';
            span.style.textShadow = 'none';
          }
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [trackKey, getAudioElement, getFrequencyData]);

  const activeSet = useMemo(() => new Set(activeLines), [activeLines]);
  const afterglowSet = useMemo(() => new Set(afterglowLines), [afterglowLines]);
  const lead = activeLines.length > 0 ? activeLines[activeLines.length - 1] : -1;
  const reducedNow = typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const cssVars = {
    '--folia-c1': coverPalette?.primary || '#fa243c',
    '--folia-c2': coverPalette?.secondary || '#3b82f6',
    ...(customFontFamily ? { fontFamily: `"${customFontFamily}", inherit` } : {}),
  };

  return (
    <div
      className={`folia-stage folia-stage-${safeStyle}${isPlaying ? '' : ' is-paused'}${powerSaveMode || reducedNow ? ' is-reduced' : ''}`}
      style={cssVars}
      data-folia-style={safeStyle}
    >
      <div className="folia-ambient" aria-hidden="true">
        {safeStyle === 'aurora' && (
          <div ref={ambientPulseRef} style={{ position: 'absolute', inset: 0 }}>
            <div className="folia-blob folia-blob-a" />
            <div className="folia-blob folia-blob-b" />
            <div className="folia-blob folia-blob-c" />
          </div>
        )}
        {safeStyle === 'spotlight' && (
          <div ref={ambientPulseRef} style={{ position: 'absolute', inset: 0 }}>
            <div className="folia-beam folia-beam-left" />
            <div className="folia-beam folia-beam-right" />
            {MOTES.map((m) => (
              <span
                key={m.id}
                className="folia-mote"
                style={{ left: m.left, top: m.top, animationDuration: m.dur, animationDelay: m.delay }}
              />
            ))}
          </div>
        )}
        {safeStyle === 'editorial' && (
          <>
            <div className="folia-editorial-rule" />
            <div className="folia-editorial-watermark">
              {track?.title || 'CODA'}
            </div>
          </>
        )}
        {safeStyle === 'zen' && <div className="folia-zen-halo" />}
      </div>

      <div className="folia-scroll" ref={scrollRef}>
        {lines.length === 0 ? (
          <div className="folia-empty">暂无同步歌词，尽情享受音乐…</div>
        ) : (
          lines.map((line, i) => {
            const isActive = activeSet.has(i);
            const keepWords = isActive || afterglowSet.has(i);
            const isPast = !isActive && lead >= 0 && i < activeLines[0];
            const dist = lead >= 0 ? Math.abs(i - lead) : i;
            const blurPx = !isActive && !powerSaveMode && !reducedNow ? Math.min(2.8, 0.55 + dist * 0.36) : 0;
            return (
              <div
                key={`${line.startMs ?? i}-${i}`}
                ref={(el) => { lineRefs.current[i] = el; }}
                className={`folia-line ${isActive ? 'active' : isPast ? 'past' : 'future'}`}
                style={blurPx > 0 ? { filter: `blur(${blurPx.toFixed(2)}px)` } : { filter: 'none' }}
                onClick={() => onSeek?.(Math.max(0, ((Number(line.startMs) || 0) - lyricOffsetMs) / 1000))}
              >
                <div className="folia-main">
                  {Array.isArray(line.words) && line.words.length > 0 && keepWords
                    ? line.words.map((wd, wIdx) => (
                      <span
                        key={wIdx}
                        ref={(el) => {
                          let arr = wordRefs.current.get(i);
                          if (!arr) {
                            arr = [];
                            wordRefs.current.set(i, arr);
                          }
                          arr[wIdx] = el;
                        }}
                        className="folia-word"
                      >
                        {wd.text}
                      </span>
                    ))
                    : line.text}
                </div>
                {showTranslation && line.translation ? (
                  <div className="folia-sub">{line.translation}</div>
                ) : null}
                {showRomaji && line.romanization ? (
                  <div className="folia-sub" style={{ fontSize: 12.5, opacity: 0.62 }}>{line.romanization}</div>
                ) : null}
              </div>
            );
          })
        )}
      </div>

      {manualPaused ? (
        <button
          type="button"
          className="folia-browse-hint"
          onClick={() => {
            manualPauseUntilRef.current = 0;
            setManualPaused(false);
          }}
        >
          ↩ 回到当前歌词
        </button>
      ) : null}
    </div>
  );
}
