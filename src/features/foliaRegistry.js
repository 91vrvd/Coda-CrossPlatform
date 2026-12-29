// SPDX-License-Identifier: AGPL-3.0-or-later
// Official 19-mode Folia stage registry & 6 offline background modes —
// 100% aligned with Mac/iOS FoliaStageMode, FoliaBackgroundMode, FoliaLyricPayloadBuilder,
// and FoliaThermalBudget in 91vrvd/Coda.

export const FOLIA_STAGE_MODES = [
  { id: 'tune', index: 1, badge: '01', shortName: '调谐', displayName: '调谐 · Tune', subtitle: '像素点阵与节拍合成器动态舞台' },
  { id: 'sonnet', index: 2, badge: '02', shortName: '商籁', displayName: '商籁 · Sonnet', subtitle: '电影镜头运动与高级动态平面排版' },
  { id: 'tempera', index: 3, badge: '03', shortName: '凝彩', displayName: '凝彩 · Tempera', subtitle: '艺术海报色块拼贴与撞色构图' },
  { id: 'lumiere', index: 4, badge: '04', shortName: '绘光', displayName: '绘光 · Lumière', subtitle: '光影投射与荧光流体轨迹' },
  { id: 'hanabi', index: 5, badge: '05', shortName: '花火', displayName: '花火 · Hanabi', subtitle: '烟火粒子随节拍逐词绽放' },
  { id: 'machi', index: 6, badge: '06', shortName: '町景', displayName: '町景 · Machi', subtitle: '城市取景框与漫游街景氛围' },
  { id: 'nebbia', index: 7, badge: '07', shortName: '雾笺', displayName: '雾笺 · Nebbia', subtitle: '雾气玻璃手写笔迹与雨滴消散' },
  { id: 'metaphor', index: 8, badge: '08', shortName: '隐喻', displayName: '隐喻 · Metaphor', subtitle: '诗意几何与极简文学排版' },
  { id: 'classic', index: 9, badge: '09', shortName: '流光', displayName: '流光 · Classic', subtitle: '经典流光居中呼吸与逐词点亮' },
  { id: 'cadenza', index: 10, badge: '10', shortName: '心象', displayName: '心象 · Cadenza', subtitle: '3D 透视心象舞台与纵深光束' },
  { id: 'partita', index: 11, badge: '11', shortName: '云阶', displayName: '云阶 · Partita', subtitle: '阶梯律动错落进场与辅助标线' },
  { id: 'fume', index: 12, badge: '12', shortName: '浮名', displayName: '浮名 · Fume', subtitle: '印刷质感纸面推拉运镜' },
  { id: 'tilt', index: 13, badge: '13', shortName: '倾诉', displayName: '倾诉 · Tilt', subtitle: '倾斜切分构图与动态张力' },
  { id: 'claddagh', index: 14, badge: '14', shortName: '回环', displayName: '回环 · Claddagh', subtitle: '3D 倾斜椭圆轨道环形环绕' },
  { id: 'monet', index: 15, badge: '15', shortName: '莫奈', displayName: '莫奈 · Monet', subtitle: '印象派油画构图与封面浮影' },
  { id: 'pendolo', index: 16, badge: '16', shortName: '时计', displayName: '时计 · Pendolo', subtitle: '精密机械齿轮摆轮与表盘弧线' },
  { id: 'cappella', index: 17, badge: '17', shortName: '群唱', displayName: '群唱 · Cappella', subtitle: '你唱我和往复聊天气泡与表情' },
  { id: 'diorama', index: 18, badge: '18', shortName: '镜台', displayName: '镜台 · Diorama', subtitle: 'Three.js 3D 纵深走廊舞台' },
  { id: 'still', index: 19, badge: '19', shortName: '静止', displayName: '静止 · Still', subtitle: '极简静谧专注排版，更省电' },
];

export const FOLIA_BACKGROUND_MODES = [
  { id: 'latent', shortName: '隐现', displayName: '隐现 · Latent（流体光晕）' },
  { id: 'transparent', shortName: '通透融合', displayName: '通透融合 · Coda（原生流体）' },
  { id: 'common', shortName: '通用', displayName: '通用 · Common（几何氛围）' },
  { id: 'monet', shortName: '莫奈', displayName: '莫奈 · Monet（油画笔触）' },
  { id: 'nomand', shortName: '漫游', displayName: '漫游 · Nomand（动态字符）' },
  { id: 'sora', shortName: '星空', displayName: '星空 · Sora（静谧星野）' },
];

// Matches Mac/iOS FoliaStageMode.fromDigitKey (digits 1-9)
export const FOLIA_QUICK_DIGIT_MODES = [
  'diorama', 'sonnet', 'hanabi', 'nebbia', 'pendolo', 'claddagh', 'fume', 'cappella', 'classic',
];

const STAGE_ID_SET = new Set(FOLIA_STAGE_MODES.map((m) => m.id));
const BG_ID_SET = new Set(FOLIA_BACKGROUND_MODES.map((b) => b.id));

const LEGACY_STAGE_MIGRATION = {
  aurora: 'diorama',
  spotlight: 'cadenza',
  editorial: 'fume',
  zen: 'still',
  cantus: 'partita',
  nimbus: 'classic',
};

export function resolveFoliaStageMode(raw) {
  const key = String(raw || '').trim().toLowerCase();
  if (STAGE_ID_SET.has(key)) return key;
  if (LEGACY_STAGE_MIGRATION[key]) return LEGACY_STAGE_MIGRATION[key];
  return 'diorama';
}

export function resolveFoliaBackgroundMode(raw) {
  const key = String(raw || '').trim().toLowerCase();
  if (BG_ID_SET.has(key)) return key;
  return 'latent';
}

export function getFoliaStageMeta(raw) {
  const id = resolveFoliaStageMode(raw);
  return FOLIA_STAGE_MODES.find((m) => m.id === id) || FOLIA_STAGE_MODES[17];
}

export function getFoliaBackgroundMeta(raw) {
  const id = resolveFoliaBackgroundMode(raw);
  return FOLIA_BACKGROUND_MODES.find((b) => b.id === id) || FOLIA_BACKGROUND_MODES[0];
}

export function nextFoliaStageMode(raw) {
  const cur = resolveFoliaStageMode(raw);
  const idx = FOLIA_STAGE_MODES.findIndex((m) => m.id === cur);
  return FOLIA_STAGE_MODES[(idx + 1) % FOLIA_STAGE_MODES.length].id;
}

export function foliaModeFromDigitKey(digit) {
  const n = Number(digit);
  if (!Number.isInteger(n) || n < 1 || n > FOLIA_QUICK_DIGIT_MODES.length) return null;
  return FOLIA_QUICK_DIGIT_MODES[n - 1];
}

// Legacy alias kept so older references never crash
export const FOLIA_STYLES = FOLIA_STAGE_MODES.map((m) => ({
  id: m.id,
  label: m.shortName,
  desc: m.subtitle,
  badge: m.badge,
}));

function hasCJK(text) {
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if ((code >= 0x4e00 && code <= 0x9fff) || (code >= 0x3040 && code <= 0x30ff) || (code >= 0xac00 && code <= 0xd7af)) {
      return true;
    }
  }
  return false;
}

function estimateVocalDuration(text) {
  const s = String(text || '').trim();
  if (!s) return 1.5;
  if (hasCJK(s)) return Math.min(8.5, Math.max(0.9, s.length * 0.28));
  const words = s.split(/\s+/).filter(Boolean).length;
  return Math.min(8.5, Math.max(0.9, words * 0.42));
}

function tokenizeLineText(text) {
  if (hasCJK(text)) return Array.from(text);
  const tokens = [];
  let cur = '';
  for (const ch of text) {
    cur += ch;
    if (ch === ' ') {
      tokens.push(cur);
      cur = '';
    }
  }
  if (cur) tokens.push(cur);
  return tokens.length ? tokens : [text];
}

function synthesizeWords(text, start, nextStart, nextGap) {
  const trimmed = String(text || '').trim();
  if (!trimmed) {
    const end = Math.min(nextStart, start + 2.0);
    const safeEnd = Math.max(start + 0.2, end);
    return { words: [{ text: '♪', startTime: start, endTime: safeEnd }], endTime: safeEnd };
  }
  const vocalDuration = Math.min(nextGap, Math.max(0.35, estimateVocalDuration(trimmed)));
  const tokens = tokenizeLineText(trimmed);
  const weights = tokens.map((tok) => Math.max(1.0, tok.trim().length));
  const totalWeight = Math.max(1.0, weights.reduce((a, b) => a + b, 0));

  const words = [];
  let cursor = start;
  for (let i = 0; i < tokens.length; i += 1) {
    const share = vocalDuration * (weights[i] / totalWeight);
    const tokenEnd = i === tokens.length - 1 ? start + vocalDuration : cursor + share;
    words.push({
      text: tokens[i],
      startTime: cursor,
      endTime: Math.max(cursor + 0.03, tokenEnd),
    });
    cursor = tokenEnd;
  }

  // Match Swift FoliaLyricPayloadBuilder: hold smoothly across normal gaps (<= 9s), release on interludes.
  const lineEnd = nextGap <= 9.0
    ? Math.max(start + vocalDuration, nextStart)
    : Math.min(nextStart, start + vocalDuration + 0.6);
  return { words, endTime: Math.max(start + 0.2, lineEnd) };
}

/**
 * Converts Coda cross-platform parsed lyrics ({ lines: [{ startMs, endMs, text, translation, romanization, words }] })
 * into the exact word-timed Line[] contract expected by Mac/iOS FoliaStageBundle.
 */
export function buildFoliaLines(lyrics, durationSec = 0) {
  const rawLines = Array.isArray(lyrics?.lines) ? lyrics.lines : [];
  if (!rawLines.length) return [];
  const safeDuration = Number.isFinite(durationSec) && durationSec > 0 ? durationSec : 0;
  const count = rawLines.length;
  const out = [];

  for (let i = 0; i < count; i += 1) {
    const ln = rawLines[i] || {};
    const startRaw = Number.isFinite(Number(ln.startMs)) ? Number(ln.startMs) / 1000 : 0;
    const start = Math.max(0, startRaw);
    const text = String(ln.text || '');

    let nextStart = 0;
    if (i + 1 < count && Number.isFinite(Number(rawLines[i + 1]?.startMs))) {
      const cand = Number(rawLines[i + 1].startMs) / 1000;
      if (cand > start) nextStart = cand;
    }
    if (!nextStart) {
      if (safeDuration > start + 0.3) nextStart = safeDuration;
      else nextStart = start + Math.max(3.5, estimateVocalDuration(text));
    }
    const nextGap = Math.max(0.25, nextStart - start);

    let words = null;
    let endTime = 0;

    if (Array.isArray(ln.words) && ln.words.length > 0) {
      const built = [];
      let maxWordEnd = start + 0.12;
      for (const w of ln.words) {
        const wText = String(w?.text ?? '');
        if (!wText) continue;
        const wsRaw = Number.isFinite(Number(w.startMs))
          ? Number(w.startMs) / 1000
          : (Number.isFinite(Number(w.startTime)) ? Number(w.startTime) : start);
        const ws = Math.max(start, wsRaw);
        const weRaw = Number.isFinite(Number(w.durationMs)) && Number(w.durationMs) > 0
          ? ws + Number(w.durationMs) / 1000
          : (Number.isFinite(Number(w.endTime)) ? Number(w.endTime) : ws + 0.12);
        const we = Math.max(ws + 0.04, weRaw);
        if (we > maxWordEnd) maxWordEnd = we;
        built.push({ text: wText, startTime: ws, endTime: we });
      }
      if (built.length > 0) {
        words = built;
        const holdEnd = Math.min(nextStart, maxWordEnd + 0.45);
        endTime = Math.max(maxWordEnd, holdEnd);
      }
    }

    if (!words) {
      const synth = synthesizeWords(text, start, nextStart, nextGap);
      words = synth.words;
      endTime = synth.endTime;
    }

    out.push({
      id: String(ln.id ?? i),
      startTime: start,
      endTime: Math.max(start + 0.15, endTime),
      fullText: text,
      translation: ln.translation ? String(ln.translation) : null,
      romanization: ln.romanization || ln.romaji ? String(ln.romanization || ln.romaji) : null,
      words,
    });
  }
  return out;
}

/**
 * Computes thermal / GPU DPR budget for embedded Folia WebGL / PixiJS / Three.js stage.
 * Mirrors Swift FoliaThermalBudget with conservative caps for Android TV devices.
 */
export function computeFoliaThermalBudget({
  isMobile = false,
  isTv = false,
  powerSaveMode = false,
  width = 1280,
  height = 720,
} = {}) {
  const w = Math.max(320, Number(width) || 1280);
  const h = Math.max(320, Number(height) || 720);
  const area = w * h;
  const clampedDpr = (cap, pixelBudget) => {
    const budgetDpr = Math.sqrt(Math.max(1, pixelBudget) / area);
    return Math.max(1.0, Math.min(cap, Math.round(budgetDpr * 100) / 100));
  };

  if (isTv) {
    return {
      maxDPR: clampedDpr(1.15, 1_100_000),
      targetFPS: powerSaveMode ? 20 : 30,
      forceLowPowerShader: true,
    };
  }
  if (powerSaveMode) {
    return {
      maxDPR: clampedDpr(isMobile ? 1.15 : 1.5, isMobile ? 650_000 : 1_800_000),
      targetFPS: 24,
      forceLowPowerShader: true,
    };
  }
  if (isMobile) {
    const isLargeTablet = Math.max(w, h) >= 950;
    return isLargeTablet
      ? { maxDPR: clampedDpr(1.25, 1_100_000), targetFPS: 36, forceLowPowerShader: false }
      : { maxDPR: clampedDpr(1.35, 1_000_000), targetFPS: 40, forceLowPowerShader: false };
  }
  return {
    maxDPR: clampedDpr(2.0, 3_200_000),
    targetFPS: 60,
    forceLowPowerShader: false,
  };
}

/**
 * Extracts 6 normalized [0..1] FFT energy bands from a WebAudio Uint8Array frequency buffer.
 */
export function extractSixBandSpectrum(getFrequencyData, freqBuf) {
  const bands = [0, 0, 0, 0, 0, 0];
  if (typeof getFrequencyData !== 'function' || !freqBuf || !freqBuf.length) return bands;
  let ok = false;
  try {
    ok = Boolean(getFrequencyData(freqBuf));
  } catch {
    return bands;
  }
  if (!ok) return bands;
  const n = freqBuf.length;
  const ranges = [
    [0, Math.max(1, Math.floor(n * 0.04))],
    [Math.floor(n * 0.04), Math.max(2, Math.floor(n * 0.1))],
    [Math.floor(n * 0.1), Math.max(3, Math.floor(n * 0.22))],
    [Math.floor(n * 0.22), Math.max(4, Math.floor(n * 0.42))],
    [Math.floor(n * 0.42), Math.max(5, Math.floor(n * 0.68))],
    [Math.floor(n * 0.68), n],
  ];
  for (let b = 0; b < 6; b += 1) {
    const [start, end] = ranges[b];
    if (end <= start) continue;
    let sum = 0;
    for (let i = start; i < end; i += 1) sum += freqBuf[i] || 0;
    bands[b] = Math.round(Math.min(1, Math.max(0, sum / ((end - start) * 255))) * 1000) / 1000;
  }
  return bands;
}
