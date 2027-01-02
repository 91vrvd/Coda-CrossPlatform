import { APP_VERSION } from '../version.js';
import StorageDirsCard from '../features/StorageDirsCard.jsx';
const codaClampLyricScale = (v) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return 1;
  return Math.round(Math.max(0.7, Math.min(1.35, n)) * 100) / 100;
};
const codaApplyLyricScale = (v) => {
  const s = codaClampLyricScale(v);
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.style.setProperty("--coda-lyric-scale", String(s));
  }
  return s;
};
import FoliaLyricsStage, { FOLIA_STYLES } from '../features/FoliaLyricsStage.jsx';
import { resolveFoliaStageMode, resolveFoliaBackgroundMode, getFoliaStageMeta } from '../features/foliaRegistry.js';
import { AppleSettingsSidebar, ALL_SETTINGS_ITEMS, LyricsFoliaSettingsPane, AudioStudioSettingsPane, TvSettingsPane, CinemaSettingsPane } from '../features/AppleSettingsNav.jsx';
import { openCodaCinema as codaOpenCinema, isCinemaEntryEnabled as codaIsCinemaEnabled, CINEMA_PREF_CHANGED_EVENT as CODA_CINEMA_PREF_EVENT } from '../features/cinemaBridge.js';
import { detectPlatform as codaDetectPlatform } from '../platform/detect.js';
const _codaValidIdArr = (arr) => (Array.isArray(arr) ? arr.filter((x) => x && typeof x === 'object' && x.id != null) : []);
import { PLAYBACK_MODES, getPlaybackModeMeta, resolveNextTrackIndex, loadPersistedPlaybackMode, savePersistedPlaybackMode } from '../features/playbackModeEngine.js';
// SPDX-License-Identifier: AGPL-3.0-or-later
// Reconstructed readable React 19 UI module from Coda Studio 0.2.1
import { computeListeningReport as codaComputeReport } from "../features/listeningReportStats.js";
import { AUTO_PLAY_OPTIONS as codaAutoPlayOptions, normalizeAutoPlayMode as codaNormalizeAutoPlay, shouldTriggerAutoPlay as codaShouldAutoPlay, readAutoPlaySessionFlag as codaReadAutoPlayFlag, markAutoPlaySessionFlag as codaMarkAutoPlayFlag } from "../features/autoPlayPolicy.js";
import { isCrashPromptDisabled as codaIsCrashDisabled, setCrashPromptDisabled as codaSetCrashDisabled } from "../features/crashReporter.js";
import { buildLocalBackupArchive as codaBuildBackup, parseLocalBackupArchive as codaParseBackup, summarizeBackupArchive as codaSummarizeBackup } from "../features/localBackup.js";
var Fr = Object.defineProperty;
var _r = (t, s, a) => s in t ? Fr(t, s, { enumerable: true, configurable: true, writable: true, value: a }) : t[s] = a;
var be = (t, s, a) => _r(t, typeof s != "symbol" ? s + "" : s, a);
import { j as e, r as M, a as ft, R as Or } from "./reactBridge.js";
function Ms(t) {
  return t.tracks.length < 120 || t.disabled ? t.tracks.map(t.children) : e.jsx(qr, { ...t });
}
function qr({ tracks: t, children: s, stride: a, grid: o = false, pin: u = -1 }) {
  const f = M.useRef(null), [y, m] = M.useState({ start: 0, end: 40, columns: 1, step: a, gap: 0 }), x = t.length;
  M.useLayoutEffect(() => {
    const E = f.current, I = E.parentElement;
    let n = I;
    for (; n.parentElement && !/^(auto|scroll|overlay)$/.test(getComputedStyle(n).overflowY); ) n = n.parentElement;
    let i = 1, l = a, r = 0, w = 0;
    const S = () => {
      const A = E.nextElementSibling;
      if (!A || !n.clientHeight) return;
      const R = n.getBoundingClientRect().top - A.getBoundingClientRect().top, F = Math.ceil(x / i), q = Math.min(Math.max(0, F - 24), Math.max(0, Math.floor(R / l / 8) * 8 - 12)), $ = Math.min(F, q + Math.ceil(n.clientHeight / l) + 32);
      m((V) => V.start === q && V.end === $ && V.columns === i && V.step === l && V.gap === r ? V : { start: q, end: $, columns: i, step: l, gap: r });
    }, P = () => {
      if (!I.clientWidth) return;
      if (w === I.clientWidth) {
        S();
        return;
      }
      w = I.clientWidth;
      const A = getComputedStyle(I);
      if (i = o ? Math.max(1, A.gridTemplateColumns.split(" ").length) : 1, r = parseFloat(A.rowGap) || 0, !o) {
        const R = [];
        let F = E.nextElementSibling;
        for (; F && R.length < 8; ) !F.hasAttribute("data-row-space") && F.offsetHeight && R.push(F.offsetHeight + (parseFloat(getComputedStyle(F).marginBottom) || 0) + r), F = F.nextElementSibling;
        R.length && (l = R.sort((q, $) => q - $)[Math.floor(R.length / 2)]);
      }
      S();
    };
    P();
    const k = new ResizeObserver(P);
    return k.observe(n), n !== I && k.observe(I), n.addEventListener("scroll", S, { passive: true }), () => {
      k.disconnect(), n.removeEventListener("scroll", S);
    };
  }, [x, o, a]);
  const { start: g, end: p, columns: v, step: N, gap: c } = y, h = Math.ceil(x / v), b = Math.floor(u / v), T = [];
  let j = 0;
  function L(E, I) {
    j < E && T.push(e.jsx("div", { "data-row-space": true, "aria-hidden": "true", style: { height: (E - j) * N - c, gridColumn: "1 / -1", flexShrink: 0, pointerEvents: "none" } }, "space" + j));
    for (let n = E * v; n < Math.min(x, I * v); n++) T.push(s(t[n], n));
    j = I;
  }
  const D = Math.min(g, Math.max(0, h - 1));
  return b >= 0 && b < D && L(b, b + 1), L(D, Math.min(p, h)), b >= p && b < h && L(b, b + 1), L(h, h), e.jsxs(e.Fragment, { children: [e.jsx("span", { ref: f, "data-row-space": true, hidden: true, style: { display: "none" } }), T] });
}
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Wr = (t) => t.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), Ur = (t) => t.replace(/^([A-Z])|[\s-_]+(\w)/g, (s, a, o) => o ? o.toUpperCase() : a.toLowerCase()), za = (t) => {
  const s = Ur(t);
  return s.charAt(0).toUpperCase() + s.slice(1);
}, Io = (...t) => t.filter((s, a, o) => !!s && s.trim() !== "" && o.indexOf(s) === a).join(" ").trim(), Hr = (t) => {
  for (const s in t) if (s.startsWith("aria-") || s === "role" || s === "title") return true;
};
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Vr = { xmlns: "http://www.w3.org/2000/svg", width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Gr = M.forwardRef(({ color: t = "currentColor", size: s = 24, strokeWidth: a = 2, absoluteStrokeWidth: o, className: u = "", children: f, iconNode: y, ...m }, x) => M.createElement("svg", { ref: x, ...Vr, width: s, height: s, stroke: t, strokeWidth: o ? Number(a) * 24 / Number(s) : a, className: Io("lucide", u), ...!f && !Hr(m) && { "aria-hidden": "true" }, ...m }, [...y.map(([g, p]) => M.createElement(g, p)), ...Array.isArray(f) ? f : [f]]));
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const G = (t, s) => {
  const a = M.forwardRef(({ className: o, ...u }, f) => M.createElement(Gr, { ref: f, iconNode: s, className: Io(`lucide-${Wr(za(t))}`, `lucide-${t}`, o), ...u }));
  return a.displayName = za(t), a;
};
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Kr = [["path", { d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2", key: "169zse" }]], Qr = G("activity", Kr);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Yr = [["rect", { x: "2", y: "4", width: "20", height: "16", rx: "2", key: "izxlao" }], ["path", { d: "M10 4v4", key: "pp8u80" }], ["path", { d: "M2 8h20", key: "d11cs7" }], ["path", { d: "M6 4v4", key: "1svtjw" }]], $o = G("app-window", Yr);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Xr = [["path", { d: "M12 17V3", key: "1cwfxf" }], ["path", { d: "m6 11 6 6 6-6", key: "12ii2o" }], ["path", { d: "M19 21H5", key: "150jfl" }]], Zr = G("arrow-down-to-line", Xr);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Jr = [["path", { d: "m3 16 4 4 4-4", key: "1co6wj" }], ["path", { d: "M7 20V4", key: "1yoxec" }], ["path", { d: "m21 8-4-4-4 4", key: "1c9v7m" }], ["path", { d: "M17 4v16", key: "7dpous" }]], Eo = G("arrow-down-up", Jr);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const el = [["path", { d: "M12 5v14", key: "s699le" }], ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]], Do = G("arrow-down", el);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const tl = [["path", { d: "M8 3 4 7l4 4", key: "9rb6wj" }], ["path", { d: "M4 7h16", key: "6tx8e3" }], ["path", { d: "m16 21 4-4-4-4", key: "siv7j2" }], ["path", { d: "M20 17H4", key: "h6l3hr" }]], sl = G("arrow-left-right", tl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const nl = [["path", { d: "m12 19-7-7 7-7", key: "1l729n" }], ["path", { d: "M19 12H5", key: "x3x0zl" }]], Bs = G("arrow-left", nl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const il = [["path", { d: "m16 3 4 4-4 4", key: "1x1c3m" }], ["path", { d: "M20 7H4", key: "zbl0bi" }], ["path", { d: "m8 21-4-4 4-4", key: "h9nckh" }], ["path", { d: "M4 17h16", key: "g4d7ey" }]], un = G("arrow-right-left", il);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const al = [["path", { d: "M5 12h14", key: "1ays0h" }], ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]], ea = G("arrow-right", al);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ol = [["path", { d: "m18 9-6-6-6 6", key: "kcunyi" }], ["path", { d: "M12 3v14", key: "7cf3v8" }], ["path", { d: "M5 21h14", key: "11awu3" }]], rl = G("arrow-up-from-line", ol);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ll = [["path", { d: "M7 7h10v10", key: "1tivn9" }], ["path", { d: "M7 17 17 7", key: "1vkiza" }]], Bo = G("arrow-up-right", ll);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const cl = [["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }], ["path", { d: "M12 19V5", key: "x0mq9r" }]], dl = G("arrow-up", cl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ul = [["path", { d: "M2 10v3", key: "1fnikh" }], ["path", { d: "M6 6v11", key: "11sgs0" }], ["path", { d: "M10 3v18", key: "yhl04a" }], ["path", { d: "M14 8v7", key: "3a1oy3" }], ["path", { d: "M18 5v13", key: "123xd1" }], ["path", { d: "M22 10v3", key: "154ddg" }]], Jt = G("audio-lines", ul);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const hl = [["path", { d: "M2 13a2 2 0 0 0 2-2V7a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0V4a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0v-4a2 2 0 0 1 2-2", key: "57tc96" }]], si = G("audio-waveform", hl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const pl = [["rect", { width: "16", height: "10", x: "2", y: "7", rx: "2", ry: "2", key: "1w10f2" }], ["line", { x1: "22", x2: "22", y1: "11", y2: "13", key: "4dh1rd" }], ["line", { x1: "6", x2: "6", y1: "11", y2: "13", key: "1wd6dw" }], ["line", { x1: "10", x2: "10", y1: "11", y2: "13", key: "haxvl5" }]], ml = G("battery-medium", pl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const fl = [["path", { d: "M12 7v14", key: "1akyts" }], ["path", { d: "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z", key: "ruj8y" }]], ta = G("book-open", fl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const yl = [["path", { d: "M3 3v16a2 2 0 0 0 2 2h16", key: "c24i48" }], ["path", { d: "M18 17V9", key: "2bz60n" }], ["path", { d: "M13 17V5", key: "1frdt8" }], ["path", { d: "M8 17v-3", key: "17ska0" }]], sa = G("chart-column", yl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const xl = [["line", { x1: "18", x2: "18", y1: "20", y2: "10", key: "1xfpm4" }], ["line", { x1: "12", x2: "12", y1: "20", y2: "4", key: "be30l9" }], ["line", { x1: "6", x2: "6", y1: "20", y2: "14", key: "1r4le6" }]], gl = G("chart-no-axes-column", xl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const vl = [["path", { d: "M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z", key: "pzmjnu" }], ["path", { d: "M21.21 15.89A10 10 0 1 1 8 2.83", key: "k2fpak" }]], bl = G("chart-pie", vl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const jl = [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]], it = G("check", jl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const kl = [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]], Dt = G("chevron-down", kl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const wl = [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]], Rs = G("chevron-left", wl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Sl = [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]], Oe = G("chevron-right", Sl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ml = [["path", { d: "m18 15-6-6-6 6", key: "153udz" }]], La = G("chevron-up", Ml);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Cl = [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }], ["line", { x1: "12", x2: "12", y1: "8", y2: "12", key: "1pkeuh" }], ["line", { x1: "12", x2: "12.01", y1: "16", y2: "16", key: "4dfq90" }]], Nl = G("circle-alert", Cl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Tl = [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }], ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]], Ro = G("circle-check", Tl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Pl = [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }], ["circle", { cx: "12", cy: "10", r: "3", key: "ilqhr7" }], ["path", { d: "M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662", key: "154egf" }]], Fs = G("circle-user", Pl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Al = [["rect", { width: "8", height: "4", x: "8", y: "2", rx: "1", ry: "1", key: "tgr4d6" }], ["path", { d: "M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2", key: "4jdomd" }], ["path", { d: "M16 4h2a2 2 0 0 1 2 2v4", key: "3hqy98" }], ["path", { d: "M21 14H11", key: "1bme5i" }], ["path", { d: "m15 10-4 4 4 4", key: "5dvupr" }]], Fo = G("clipboard-copy", Al);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const zl = [["path", { d: "M11 14h10", key: "1w8e9d" }], ["path", { d: "M16 4h2a2 2 0 0 1 2 2v1.344", key: "1e62lh" }], ["path", { d: "m17 18 4-4-4-4", key: "z2g111" }], ["path", { d: "M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 1.793-1.113", key: "bjbb7m" }], ["rect", { x: "8", y: "2", width: "8", height: "4", rx: "1", key: "ublpy" }]], _o = G("clipboard-paste", zl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ll = [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }], ["polyline", { points: "12 6 12 12 16 14", key: "68esgv" }]], Qt = G("clock", Ll);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Il = [["path", { d: "M12 13v8l-4-4", key: "1f5nwf" }], ["path", { d: "m12 21 4-4", key: "1lfcce" }], ["path", { d: "M4.393 15.269A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.436 8.284", key: "ui1hmy" }]], Fi = G("cloud-download", Il);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const $l = [["path", { d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z", key: "p7xjir" }]], ci = G("cloud", $l);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const El = [["path", { d: "m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z", key: "9ktpf1" }], ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]], Dl = G("compass", El);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Bl = [["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }], ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]], di = G("copy", Bl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Rl = [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }], ["line", { x1: "22", x2: "18", y1: "12", y2: "12", key: "l9bcsi" }], ["line", { x1: "6", x2: "2", y1: "12", y2: "12", key: "13hhkx" }], ["line", { x1: "12", x2: "12", y1: "6", y2: "2", key: "10w3f3" }], ["line", { x1: "12", x2: "12", y1: "22", y2: "18", key: "15g9kq" }]], na = G("crosshair", Rl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Fl = [["ellipse", { cx: "12", cy: "5", rx: "9", ry: "3", key: "msslwz" }], ["path", { d: "M3 5V19A9 3 0 0 0 21 19V5", key: "1wlel7" }], ["path", { d: "M3 12A9 3 0 0 0 21 12", key: "mv7ke4" }]], _l = G("database", Fl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ol = [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }], ["path", { d: "M6 12c0-1.7.7-3.2 1.8-4.2", key: "oqkarx" }], ["circle", { cx: "12", cy: "12", r: "2", key: "1c9p78" }], ["path", { d: "M18 12c0 1.7-.7 3.2-1.8 4.2", key: "1eah9h" }]], Oo = G("disc-3", Ol);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ql = [["path", { d: "M12 15V3", key: "m9g1x1" }], ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }], ["path", { d: "m7 10 5 5 5-5", key: "brsn70" }]], Tt = G("download", ql);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Wl = [["path", { d: "M21.54 15H17a2 2 0 0 0-2 2v4.54", key: "1djwo0" }], ["path", { d: "M7 3.34V5a3 3 0 0 0 3 3a2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17", key: "1tzkfa" }], ["path", { d: "M11 21.95V18a2 2 0 0 0-2-2a2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05", key: "14pb5j" }], ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]], Ul = G("earth", Wl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Hl = [["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }], ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }], ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]], pn = G("ellipsis", Hl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Vl = [["path", { d: "M15 3h6v6", key: "1q9fwt" }], ["path", { d: "M10 14 21 3", key: "gplh6r" }], ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }]], Gl = G("external-link", Vl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Kl = [["path", { d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49", key: "ct8e1f" }], ["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242", key: "151rxh" }], ["path", { d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143", key: "13bj9a" }], ["path", { d: "m2 2 20 20", key: "1ooewy" }]], qo = G("eye-off", Kl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ql = [["path", { d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", key: "1nclc0" }], ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]], Wo = G("eye", Ql);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Yl = [["polygon", { points: "13 19 22 12 13 5 13 19", key: "587y9g" }], ["polygon", { points: "2 19 11 12 2 5 2 19", key: "3pweh0" }]], Xl = G("fast-forward", Yl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Zl = [["path", { d: "M17.5 22h.5a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3", key: "rslqgf" }], ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }], ["path", { d: "M2 19a2 2 0 1 1 4 0v1a2 2 0 1 1-4 0v-4a6 6 0 0 1 12 0v4a2 2 0 1 1-4 0v-1a2 2 0 1 1 4 0", key: "9f7x3i" }]], ia = G("file-audio", Zl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Jl = [["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", key: "1rqfz7" }], ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }], ["path", { d: "M9 15h6", key: "cctwl0" }], ["path", { d: "M12 18v-6", key: "17g6i2" }]], mn = G("file-plus", Jl);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ec = [["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", key: "1rqfz7" }], ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }], ["path", { d: "M8 13h2", key: "yr2amv" }], ["path", { d: "M14 13h2", key: "un5t4a" }], ["path", { d: "M8 17h2", key: "2yhykz" }], ["path", { d: "M14 17h2", key: "10kma7" }]], tc = G("file-spreadsheet", ec);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const sc = [["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }], ["path", { d: "M7 3v18", key: "bbkbws" }], ["path", { d: "M3 7.5h4", key: "zfgn84" }], ["path", { d: "M3 12h18", key: "1i2n21" }], ["path", { d: "M3 16.5h4", key: "1230mu" }], ["path", { d: "M17 3v18", key: "in4fa5" }], ["path", { d: "M17 7.5h4", key: "myr1c1" }], ["path", { d: "M17 16.5h4", key: "go4c1d" }]], fn = G("film", sc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const nc = [["path", { d: "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z", key: "96xj49" }]], yn = G("flame", nc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ic = [["path", { d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2", key: "usdka0" }]], aa = G("folder-open", ic);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ac = [["path", { d: "M12 10v6", key: "1bos4e" }], ["path", { d: "M9 13h6", key: "1uhe8q" }], ["path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z", key: "1kt360" }]], Pt = G("folder-plus", ac);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const oc = [["path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z", key: "1kt360" }]], Ia = G("folder", oc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const rc = [["path", { d: "m12 14 4-4", key: "9kzdfg" }], ["path", { d: "M3.34 19a10 10 0 1 1 17.32 0", key: "19p75a" }]], lc = G("gauge", rc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const cc = [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }], ["path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20", key: "13o1zl" }], ["path", { d: "M2 12h20", key: "9i4pu4" }]], oa = G("globe", cc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const dc = [["circle", { cx: "9", cy: "12", r: "1", key: "1vctgf" }], ["circle", { cx: "9", cy: "5", r: "1", key: "hp0tcf" }], ["circle", { cx: "9", cy: "19", r: "1", key: "fkjjf6" }], ["circle", { cx: "15", cy: "12", r: "1", key: "1tmaij" }], ["circle", { cx: "15", cy: "5", r: "1", key: "19l28e" }], ["circle", { cx: "15", cy: "19", r: "1", key: "f4zoj3" }]], $a = G("grip-vertical", dc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const uc = [["line", { x1: "22", x2: "2", y1: "12", y2: "12", key: "1y58io" }], ["path", { d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z", key: "oot6mr" }], ["line", { x1: "6", x2: "6.01", y1: "16", y2: "16", key: "sgf278" }], ["line", { x1: "10", x2: "10.01", y1: "16", y2: "16", key: "1l4acy" }]], hc = G("hard-drive", uc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const pc = [["path", { d: "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3", key: "1xhozi" }]], _s = G("headphones", pc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const mc = [["path", { d: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z", key: "c3ymky" }]], tt = G("heart", mc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const fc = [["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }], ["path", { d: "M3 3v5h5", key: "1xhq8a" }], ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]], yc = G("history", fc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const xc = [["path", { d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8", key: "5wwlr5" }], ["path", { d: "M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", key: "1d0kgt" }]], gc = G("house", xc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const vc = [["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "1m3agn" }], ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }], ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }]], Ds = G("image", vc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const bc = [["path", { d: "M6 16c5 0 7-8 12-8a4 4 0 0 1 0 8c-5 0-7-8-12-8a4 4 0 1 0 0 8", key: "18ogeb" }]], jc = G("infinity", bc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const kc = [["path", { d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z", key: "1s6t7t" }], ["circle", { cx: "16.5", cy: "7.5", r: ".5", fill: "currentColor", key: "w0ekpg" }]], wc = G("key-round", kc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Sc = [["path", { d: "M10 8h.01", key: "1r9ogq" }], ["path", { d: "M12 12h.01", key: "1mp3jc" }], ["path", { d: "M14 8h.01", key: "1primd" }], ["path", { d: "M16 12h.01", key: "1l6xoz" }], ["path", { d: "M18 8h.01", key: "emo2bl" }], ["path", { d: "M6 8h.01", key: "x9i8wu" }], ["path", { d: "M7 16h10", key: "wp8him" }], ["path", { d: "M8 12h.01", key: "czm47f" }], ["rect", { width: "20", height: "16", x: "2", y: "4", rx: "2", key: "18n3k1" }]], ra = G("keyboard", Sc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Mc = [["path", { d: "M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z", key: "1pdavp" }], ["path", { d: "M20.054 15.987H3.946", key: "14rxg9" }]], la = G("laptop", Mc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Cc = [["path", { d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z", key: "zw3jo" }], ["path", { d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12", key: "1wduqc" }], ["path", { d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17", key: "kqbvx6" }]], Ft = G("layers", Cc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Nc = [["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1", key: "1g98yp" }], ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1", key: "6d4xhi" }], ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1", key: "nxv5o0" }], ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1", key: "1bb6yr" }]], _i = G("layout-grid", Nc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Tc = [["rect", { width: "7", height: "18", x: "3", y: "3", rx: "1", key: "2obqm" }], ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1", key: "6d4xhi" }], ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1", key: "nxv5o0" }]], Pc = G("layout-panel-left", Tc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ac = [["path", { d: "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z", key: "nnexq3" }], ["path", { d: "M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12", key: "mt58a7" }]], zc = G("leaf", Ac);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Lc = [["path", { d: "m16 6 4 14", key: "ji33uf" }], ["path", { d: "M12 6v14", key: "1n7gus" }], ["path", { d: "M8 8v12", key: "1gg7y9" }], ["path", { d: "M4 4v16", key: "6qkkli" }]], Ic = G("library", Lc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const $c = [["path", { d: "M9 17H7A5 5 0 0 1 7 7h2", key: "8i5ue5" }], ["path", { d: "M15 7h2a5 5 0 1 1 0 10h-2", key: "1b9ql8" }], ["line", { x1: "8", x2: "16", y1: "12", y2: "12", key: "1jonct" }]], ni = G("link-2", $c);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ec = [["path", { d: "M16 12H3", key: "1a2rj7" }], ["path", { d: "M16 6H3", key: "1wxfjs" }], ["path", { d: "M10 18H3", key: "13769t" }], ["path", { d: "M21 6v10a2 2 0 0 1-2 2h-5", key: "ilrcs8" }], ["path", { d: "m16 16-2 2 2 2", key: "kkc6pm" }]], Dc = G("list-end", Ec);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Bc = [["path", { d: "M21 15V6", key: "h1cx4g" }], ["path", { d: "M18.5 18a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z", key: "8saifv" }], ["path", { d: "M12 12H3", key: "18klou" }], ["path", { d: "M16 6H3", key: "1wxfjs" }], ["path", { d: "M12 18H3", key: "11ftsu" }]], Yt = G("list-music", Bc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Rc = [["path", { d: "M10 12h11", key: "6m4ad9" }], ["path", { d: "M10 18h11", key: "11hvi2" }], ["path", { d: "M10 6h11", key: "c7qv1k" }], ["path", { d: "M4 10h2", key: "16xx2s" }], ["path", { d: "M4 6h1v4", key: "cnovpq" }], ["path", { d: "M6 18H4c0-1 2-2 2-3s-1-1.5-2-1", key: "m9a95d" }]], Fc = G("list-ordered", Rc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const _c = [["path", { d: "M11 12H3", key: "51ecnj" }], ["path", { d: "M16 6H3", key: "1wxfjs" }], ["path", { d: "M16 18H3", key: "12xzn7" }], ["path", { d: "M18 9v6", key: "1twb98" }], ["path", { d: "M21 12h-6", key: "bt1uis" }]], Uo = G("list-plus", _c);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Oc = [["path", { d: "M3 12h.01", key: "nlz23k" }], ["path", { d: "M3 18h.01", key: "1tta3j" }], ["path", { d: "M3 6h.01", key: "1rqtza" }], ["path", { d: "M8 12h13", key: "1za7za" }], ["path", { d: "M8 18h13", key: "1lx6n3" }], ["path", { d: "M8 6h13", key: "ik3vkj" }]], ui = G("list", Oc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const qc = [["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }]], Ze = G("loader-circle", qc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Wc = [["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }], ["rect", { x: "3", y: "10", width: "18", height: "12", rx: "2", key: "6s8ecr" }], ["path", { d: "M7 10V7a5 5 0 0 1 10 0v3", key: "1pqi11" }]], Uc = G("lock-keyhole", Wc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Hc = [["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }], ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]], Vc = G("lock", Hc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Gc = [["path", { d: "m16 17 5-5-5-5", key: "1bji2h" }], ["path", { d: "M21 12H9", key: "dn1m92" }], ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }]], Ho = G("log-out", Gc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Kc = [["path", { d: "M15 3h6v6", key: "1q9fwt" }], ["path", { d: "m21 3-7 7", key: "1l2asr" }], ["path", { d: "m3 21 7-7", key: "tjx5ai" }], ["path", { d: "M9 21H3v-6", key: "wtvkvv" }]], bn = G("maximize-2", Kc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Qc = [["path", { d: "M8 3H5a2 2 0 0 0-2 2v3", key: "1dcmit" }], ["path", { d: "M21 8V5a2 2 0 0 0-2-2h-3", key: "1e4gt3" }], ["path", { d: "M3 16v3a2 2 0 0 0 2 2h3", key: "wsl5sc" }], ["path", { d: "M16 21h3a2 2 0 0 0 2-2v-3", key: "18trek" }]], Vo = G("maximize", Qc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Yc = [["path", { d: "M7.9 20A9 9 0 1 0 4 16.1L2 22Z", key: "vv11sd" }]], Go = G("message-circle", Yc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Xc = [["path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z", key: "1lielz" }], ["path", { d: "M8 12a2 2 0 0 0 2-2V8H8", key: "1jfesj" }], ["path", { d: "M14 12a2 2 0 0 0 2-2V8h-2", key: "1dq9mh" }]], hs = G("message-square-quote", Xc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Zc = [["path", { d: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z", key: "131961" }], ["path", { d: "M19 10v2a7 7 0 0 1-14 0v-2", key: "1vc78b" }], ["line", { x1: "12", x2: "12", y1: "19", y2: "22", key: "x3vr5v" }]], Jc = G("mic", Zc);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ed = [["path", { d: "m14 10 7-7", key: "oa77jy" }], ["path", { d: "M20 10h-6V4", key: "mjg0md" }], ["path", { d: "m3 21 7-7", key: "tjx5ai" }], ["path", { d: "M4 14h6v6", key: "rmj7iw" }]], Ko = G("minimize-2", ed);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const td = [["path", { d: "M5 12h14", key: "1ays0h" }]], Os = G("minus", td);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const sd = [["path", { d: "M8 3v3a2 2 0 0 1-2 2H3", key: "hohbtr" }], ["path", { d: "M21 8h-3a2 2 0 0 1-2-2V3", key: "5jw1f3" }], ["path", { d: "M3 16h3a2 2 0 0 1 2 2v3", key: "198tvr" }], ["path", { d: "M16 21v-3a2 2 0 0 1 2-2h3", key: "ph8mxp" }]], Qo = G("minimize", sd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const nd = [["path", { d: "M10 7.75a.75.75 0 0 1 1.142-.638l3.664 2.249a.75.75 0 0 1 0 1.278l-3.664 2.25a.75.75 0 0 1-1.142-.64z", key: "1pctta" }], ["path", { d: "M12 17v4", key: "1riwvh" }], ["path", { d: "M8 21h8", key: "1ev6f3" }], ["rect", { x: "2", y: "3", width: "20", height: "14", rx: "2", key: "x3v2xh" }]], id = G("monitor-play", nd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ad = [["path", { d: "M5.5 20H8", key: "1k40s5" }], ["path", { d: "M17 9h.01", key: "1j24nn" }], ["rect", { width: "10", height: "16", x: "12", y: "4", rx: "2", key: "ixliua" }], ["path", { d: "M8 6H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h4", key: "1mp6e1" }], ["circle", { cx: "17", cy: "15", r: "1", key: "tqvash" }]], od = G("monitor-speaker", ad);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const rd = [["path", { d: "M18 8V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h8", key: "10dyio" }], ["path", { d: "M10 19v-3.96 3.15", key: "1irgej" }], ["path", { d: "M7 19h5", key: "qswx4l" }], ["rect", { width: "6", height: "10", x: "16", y: "12", rx: "2", key: "1egngj" }]], ld = G("monitor-smartphone", rd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const cd = [["rect", { width: "20", height: "14", x: "2", y: "3", rx: "2", key: "48i651" }], ["line", { x1: "8", x2: "16", y1: "21", y2: "21", key: "1svkeh" }], ["line", { x1: "12", x2: "12", y1: "17", y2: "21", key: "vw1qmm" }]], dd = G("monitor", cd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ud = [["path", { d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z", key: "a7tn18" }]], Oi = G("moon", ud);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const hd = [["path", { d: "M12 2v20", key: "t6zp3m" }], ["path", { d: "m15 19-3 3-3-3", key: "11eu04" }], ["path", { d: "m19 9 3 3-3 3", key: "1mg7y2" }], ["path", { d: "M2 12h20", key: "9i4pu4" }], ["path", { d: "m5 9-3 3 3 3", key: "j64kie" }], ["path", { d: "m9 5 3-3 3 3", key: "l8vdw6" }]], pd = G("move", hd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const md = [["circle", { cx: "8", cy: "18", r: "4", key: "1fc0mg" }], ["path", { d: "M12 18V2l7 4", key: "g04rme" }]], ps = G("music-2", md);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const fd = [["path", { d: "M9 18V5l12-2v13", key: "1jmyc2" }], ["circle", { cx: "6", cy: "18", r: "3", key: "fqmcym" }], ["circle", { cx: "18", cy: "16", r: "3", key: "1hluhg" }]], Yo = G("music", fd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const yd = [["path", { d: "M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z", key: "1a0edw" }], ["path", { d: "M12 22V12", key: "d0xqtd" }], ["polyline", { points: "3.29 7 12 12 20.71 7", key: "ousv84" }], ["path", { d: "m7.5 4.27 9 5.15", key: "1c824w" }]], xd = G("package", yd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const gd = [["path", { d: "m14.622 17.897-10.68-2.913", key: "vj2p1u" }], ["path", { d: "M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z", key: "18tc5c" }], ["path", { d: "M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15", key: "ytzfxy" }]], vd = G("paintbrush", gd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const bd = [["path", { d: "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z", key: "e79jfc" }], ["circle", { cx: "13.5", cy: "6.5", r: ".5", fill: "currentColor", key: "1okk4w" }], ["circle", { cx: "17.5", cy: "10.5", r: ".5", fill: "currentColor", key: "f64h9f" }], ["circle", { cx: "6.5", cy: "12.5", r: ".5", fill: "currentColor", key: "qy21gx" }], ["circle", { cx: "8.5", cy: "7.5", r: ".5", fill: "currentColor", key: "fotxhn" }]], Xo = G("palette", bd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const jd = [["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }], ["path", { d: "M3 15h18", key: "5xshup" }]], kd = G("panel-bottom", jd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const wd = [["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }], ["path", { d: "M15 3v18", key: "14nvp0" }], ["path", { d: "m8 9 3 3-3 3", key: "12hl5m" }]], Sd = G("panel-right-close", wd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Md = [["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }], ["path", { d: "M15 3v18", key: "14nvp0" }], ["path", { d: "m10 15-3-3 3-3", key: "1pgupc" }]], Cd = G("panel-right-open", Md);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Nd = [["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }], ["path", { d: "M3 9h18", key: "1pudct" }], ["path", { d: "M9 21V9", key: "1oto5p" }]], Td = G("panels-top-left", Nd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Pd = [["rect", { x: "14", y: "4", width: "4", height: "16", rx: "1", key: "zuxfzm" }], ["rect", { x: "6", y: "4", width: "4", height: "16", rx: "1", key: "1okwgv" }]], Cs = G("pause", Pd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ad = [["path", { d: "M21 9V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h4", key: "daa4of" }], ["rect", { width: "10", height: "7", x: "12", y: "13", rx: "2", key: "1nb8gs" }]], zd = G("picture-in-picture-2", Ad);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ld = [["path", { d: "M12 17v5", key: "bb1du9" }], ["path", { d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z", key: "1nkz8b" }]], Id = G("pin", Ld);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const $d = [["polygon", { points: "6 3 20 12 6 21 6 3", key: "1oa8hb" }]], Be = G("play", $d);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ed = [["path", { d: "M12 22v-5", key: "1ega77" }], ["path", { d: "M9 8V2", key: "14iosj" }], ["path", { d: "M15 8V2", key: "18g5xt" }], ["path", { d: "M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z", key: "osxo6l" }]], Dd = G("plug", Ed);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Bd = [["path", { d: "M5 12h14", key: "1ays0h" }], ["path", { d: "M12 5v14", key: "s699le" }]], Bt = G("plus", Bd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Rd = [["path", { d: "M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z", key: "w46dr5" }]], ii = G("puzzle", Rd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Fd = [["rect", { width: "5", height: "5", x: "3", y: "3", rx: "1", key: "1tu5fj" }], ["rect", { width: "5", height: "5", x: "16", y: "3", rx: "1", key: "1v8r4q" }], ["rect", { width: "5", height: "5", x: "3", y: "16", rx: "1", key: "1x03jg" }], ["path", { d: "M21 16h-3a2 2 0 0 0-2 2v3", key: "177gqh" }], ["path", { d: "M21 21v.01", key: "ents32" }], ["path", { d: "M12 7v3a2 2 0 0 1-2 2H7", key: "8crl2c" }], ["path", { d: "M3 12h.01", key: "nlz23k" }], ["path", { d: "M12 3h.01", key: "n36tog" }], ["path", { d: "M12 16v.01", key: "133mhm" }], ["path", { d: "M16 12h1", key: "1slzba" }], ["path", { d: "M21 12v.01", key: "1lwtk9" }], ["path", { d: "M12 21v-1", key: "1880an" }]], qi = G("qr-code", Fd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const _d = [["path", { d: "M19.07 4.93A10 10 0 0 0 6.99 3.34", key: "z3du51" }], ["path", { d: "M4 6h.01", key: "oypzma" }], ["path", { d: "M2.29 9.62A10 10 0 1 0 21.31 8.35", key: "qzzz0" }], ["path", { d: "M16.24 7.76A6 6 0 1 0 8.23 16.67", key: "1yjesh" }], ["path", { d: "M12 18h.01", key: "mhygvu" }], ["path", { d: "M17.99 11.66A6 6 0 0 1 15.77 16.67", key: "1u2y91" }], ["circle", { cx: "12", cy: "12", r: "2", key: "1c9p78" }], ["path", { d: "m13.41 10.59 5.66-5.66", key: "mhq4k0" }]], Od = G("radar", _d);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const qd = [["path", { d: "M4.9 19.1C1 15.2 1 8.8 4.9 4.9", key: "1vaf9d" }], ["path", { d: "M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5", key: "u1ii0m" }], ["circle", { cx: "12", cy: "12", r: "2", key: "1c9p78" }], ["path", { d: "M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5", key: "1j5fej" }], ["path", { d: "M19.1 4.9C23 8.8 23 15.1 19.1 19", key: "10b0cb" }]], Zo = G("radio", qd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Wd = [["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }], ["path", { d: "M21 3v5h-5", key: "1q7to0" }], ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }], ["path", { d: "M8 16H3v5", key: "1cv678" }]], st = G("refresh-cw", Wd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ud = [["path", { d: "m17 2 4 4-4 4", key: "nntrym" }], ["path", { d: "M3 11v-1a4 4 0 0 1 4-4h14", key: "84bu3i" }], ["path", { d: "m7 22-4-4 4-4", key: "1wqhfi" }], ["path", { d: "M21 13v1a4 4 0 0 1-4 4H3", key: "1rx37r" }], ["path", { d: "M11 10h1v4", key: "70cz1p" }]], hi = G("repeat-1", Ud);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Hd = [["path", { d: "m2 9 3-3 3 3", key: "1ltn5i" }], ["path", { d: "M13 18H7a2 2 0 0 1-2-2V6", key: "1r6tfw" }], ["path", { d: "m22 15-3 3-3-3", key: "4rnwn2" }], ["path", { d: "M11 6h6a2 2 0 0 1 2 2v10", key: "2f72bc" }]], Vd = G("repeat-2", Hd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Gd = [["path", { d: "m17 2 4 4-4 4", key: "nntrym" }], ["path", { d: "M3 11v-1a4 4 0 0 1 4-4h14", key: "84bu3i" }], ["path", { d: "m7 22-4-4 4-4", key: "1wqhfi" }], ["path", { d: "M21 13v1a4 4 0 0 1-4 4H3", key: "1rx37r" }]], Ns = G("repeat", Gd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Kd = [["polygon", { points: "11 19 2 12 11 5 11 19", key: "14yba5" }], ["polygon", { points: "22 19 13 12 22 5 22 19", key: "1pi1cj" }]], Qd = G("rewind", Kd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Yd = [["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }], ["path", { d: "M3 3v5h5", key: "1xhq8a" }]], Rt = G("rotate-ccw", Yd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Xd = [["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", key: "1p45f6" }], ["path", { d: "M21 3v5h-5", key: "1q7to0" }]], ca = G("rotate-cw", Xd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Zd = [["path", { d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", key: "1c8476" }], ["path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7", key: "1ydtos" }], ["path", { d: "M7 3v4a1 1 0 0 0 1 1h7", key: "t51u73" }]], Jo = G("save", Zd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Jd = [["path", { d: "M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7", key: "1m0v6g" }], ["path", { d: "M14 15H9v-5", key: "pi4jk9" }], ["path", { d: "M16 3h5v5", key: "1806ms" }], ["path", { d: "M21 3 9 15", key: "15kdhq" }]], eu = G("scaling", Jd);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const tu = [["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }], ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]], ms = G("search", tu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const su = [["path", { d: "M20 7h-9", key: "3s1dr2" }], ["path", { d: "M14 17H5", key: "gfn3mx" }], ["circle", { cx: "17", cy: "17", r: "3", key: "18b49y" }], ["circle", { cx: "7", cy: "7", r: "3", key: "dfmy0x" }]], nu = G("settings-2", su);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const iu = [["path", { d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z", key: "1qme2f" }], ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]], jn = G("settings", iu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const au = [["circle", { cx: "18", cy: "5", r: "3", key: "gq8acd" }], ["circle", { cx: "6", cy: "12", r: "3", key: "w7nqdw" }], ["circle", { cx: "18", cy: "19", r: "3", key: "1xt0gg" }], ["line", { x1: "8.59", x2: "15.42", y1: "13.51", y2: "17.49", key: "47mynk" }], ["line", { x1: "15.41", x2: "8.59", y1: "6.51", y2: "10.49", key: "1n3mei" }]], ou = G("share-2", au);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ru = [["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z", key: "oel41y" }], ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]], er = G("shield-check", ru);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const lu = [["path", { d: "m18 14 4 4-4 4", key: "10pe0f" }], ["path", { d: "m18 2 4 4-4 4", key: "pucp1d" }], ["path", { d: "M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22", key: "1ailkh" }], ["path", { d: "M2 6h1.972a4 4 0 0 1 3.6 2.2", key: "km57vx" }], ["path", { d: "M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45", key: "os18l9" }]], Ts = G("shuffle", lu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const cu = [["polygon", { points: "19 20 9 12 19 4 19 20", key: "o2sva" }], ["line", { x1: "5", x2: "5", y1: "19", y2: "5", key: "1ocqjk" }]], kn = G("skip-back", cu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const du = [["polygon", { points: "5 4 15 12 5 20 5 4", key: "16p6eg" }], ["line", { x1: "19", x2: "19", y1: "5", y2: "19", key: "futhcm" }]], wn = G("skip-forward", du);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const uu = [["line", { x1: "21", x2: "14", y1: "4", y2: "4", key: "obuewd" }], ["line", { x1: "10", x2: "3", y1: "4", y2: "4", key: "1q6298" }], ["line", { x1: "21", x2: "12", y1: "12", y2: "12", key: "1iu8h1" }], ["line", { x1: "8", x2: "3", y1: "12", y2: "12", key: "ntss68" }], ["line", { x1: "21", x2: "16", y1: "20", y2: "20", key: "14d8ph" }], ["line", { x1: "12", x2: "3", y1: "20", y2: "20", key: "m0wm8r" }], ["line", { x1: "14", x2: "14", y1: "2", y2: "6", key: "14e1ph" }], ["line", { x1: "8", x2: "8", y1: "10", y2: "14", key: "1i6ji0" }], ["line", { x1: "16", x2: "16", y1: "18", y2: "22", key: "1lctlv" }]], qs = G("sliders-horizontal", uu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const hu = [["line", { x1: "4", x2: "4", y1: "21", y2: "14", key: "1p332r" }], ["line", { x1: "4", x2: "4", y1: "10", y2: "3", key: "gb41h5" }], ["line", { x1: "12", x2: "12", y1: "21", y2: "12", key: "hf2csr" }], ["line", { x1: "12", x2: "12", y1: "8", y2: "3", key: "1kfi7u" }], ["line", { x1: "20", x2: "20", y1: "21", y2: "16", key: "1lhrwl" }], ["line", { x1: "20", x2: "20", y1: "12", y2: "3", key: "16vvfq" }], ["line", { x1: "2", x2: "6", y1: "14", y2: "14", key: "1uebub" }], ["line", { x1: "10", x2: "14", y1: "8", y2: "8", key: "1yglbp" }], ["line", { x1: "18", x2: "22", y1: "16", y2: "16", key: "1jxqpz" }]], Ws = G("sliders-vertical", hu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const pu = [["rect", { width: "14", height: "20", x: "5", y: "2", rx: "2", ry: "2", key: "1yt0o3" }], ["path", { d: "M12 18h.01", key: "mhygvu" }]], mu = G("smartphone", pu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const fu = [["path", { d: "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z", key: "4pj2yx" }], ["path", { d: "M20 3v4", key: "1olli1" }], ["path", { d: "M22 5h-4", key: "1gvqau" }], ["path", { d: "M4 17v2", key: "vumght" }], ["path", { d: "M5 18H3", key: "zchphs" }]], Kt = G("sparkles", fu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const yu = [["rect", { width: "16", height: "20", x: "4", y: "2", rx: "2", key: "1nb95v" }], ["path", { d: "M12 6h.01", key: "1vi96p" }], ["circle", { cx: "12", cy: "14", r: "4", key: "1jruaj" }], ["path", { d: "M12 14h.01", key: "1etili" }]], xu = G("speaker", yu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const gu = [["path", { d: "M21 10.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.5", key: "1uzm8b" }], ["path", { d: "m9 11 3 3L22 4", key: "1pflzl" }]], tr = G("square-check-big", gu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const vu = [["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]], Gs = G("square", vu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const bu = [["path", { d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z", key: "r04s7s" }]], da = G("star", bu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ju = [["circle", { cx: "12", cy: "12", r: "4", key: "4exip2" }], ["path", { d: "M12 2v2", key: "tus03m" }], ["path", { d: "M12 20v2", key: "1lh1kg" }], ["path", { d: "m4.93 4.93 1.41 1.41", key: "149t6j" }], ["path", { d: "m17.66 17.66 1.41 1.41", key: "ptbguv" }], ["path", { d: "M2 12h2", key: "1t8f8n" }], ["path", { d: "M20 12h2", key: "1q8mjw" }], ["path", { d: "m6.34 17.66-1.41 1.41", key: "1m8zz5" }], ["path", { d: "m19.07 4.93-1.41 1.41", key: "1shlcs" }]], ku = G("sun", ju);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const wu = [["path", { d: "M7 10v12", key: "1qc93n" }], ["path", { d: "M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z", key: "emmmcr" }]], Su = G("thumbs-up", wu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Mu = [["path", { d: "M3 6h18", key: "d0wm0j" }], ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }], ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }], ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }], ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }]], dt = G("trash-2", Mu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Cu = [["path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3", key: "wmoenq" }], ["path", { d: "M12 9v4", key: "juzpu7" }], ["path", { d: "M12 17h.01", key: "p32p05" }]], Nu = G("triangle-alert", Cu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Tu = [["path", { d: "M12 4v16", key: "1654pz" }], ["path", { d: "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2", key: "e0r10z" }], ["path", { d: "M9 20h6", key: "s66wpe" }]], Pu = G("type", Tu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Au = [["path", { d: "M12 3v12", key: "1x0j5s" }], ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }], ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]], sr = G("upload", Au);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const zu = [["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }], ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }]], ua = G("user-round", zu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Lu = [["path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2", key: "975kel" }], ["circle", { cx: "12", cy: "7", r: "4", key: "17ys0d" }]], Iu = G("user", Lu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const $u = [["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }], ["path", { d: "M16 3.128a4 4 0 0 1 0 7.744", key: "16gr8j" }], ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87", key: "kshegd" }], ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }]], Eu = G("users", $u);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Du = [["path", { d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z", key: "uqj9uw" }], ["path", { d: "M16 9a5 5 0 0 1 0 6", key: "1q6k2b" }]], Bu = G("volume-1", Du);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ru = [["path", { d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z", key: "uqj9uw" }], ["path", { d: "M16 9a5 5 0 0 1 0 6", key: "1q6k2b" }], ["path", { d: "M19.364 18.364a9 9 0 0 0 0-12.728", key: "ijwkga" }]], Xt = G("volume-2", Ru);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Fu = [["path", { d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z", key: "uqj9uw" }], ["line", { x1: "22", x2: "16", y1: "9", y2: "15", key: "1ewh16" }], ["line", { x1: "16", x2: "22", y1: "9", y2: "15", key: "5ykzw1" }]], Sn = G("volume-x", Fu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const _u = [["path", { d: "m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72", key: "ul74o6" }], ["path", { d: "m14 7 3 3", key: "1r5n42" }], ["path", { d: "M5 6v4", key: "ilb8ba" }], ["path", { d: "M19 14v4", key: "blhpug" }], ["path", { d: "M10 2v2", key: "7u0qdc" }], ["path", { d: "M7 8H3", key: "zfb6yr" }], ["path", { d: "M21 16h-4", key: "1cnmox" }], ["path", { d: "M11 3H9", key: "1obp7u" }]], xn = G("wand-sparkles", _u);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ou = [["path", { d: "M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1", key: "knzxuh" }], ["path", { d: "M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1", key: "2jd2cc" }], ["path", { d: "M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1", key: "rd2r6e" }]], qu = G("waves", Ou);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Wu = [["path", { d: "M12 20h.01", key: "zekei9" }], ["path", { d: "M8.5 16.429a5 5 0 0 1 7 0", key: "1bycff" }], ["path", { d: "M5 12.859a10 10 0 0 1 5.17-2.69", key: "1dl1wf" }], ["path", { d: "M19 12.859a10 10 0 0 0-2.007-1.523", key: "4k23kn" }], ["path", { d: "M2 8.82a15 15 0 0 1 4.177-2.643", key: "1grhjp" }], ["path", { d: "M22 8.82a15 15 0 0 0-11.288-3.764", key: "z3jwby" }], ["path", { d: "m2 2 20 20", key: "1ooewy" }]], Uu = G("wifi-off", Wu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Hu = [["path", { d: "M12 20h.01", key: "zekei9" }], ["path", { d: "M2 8.82a15 15 0 0 1 20 0", key: "dnpr2z" }], ["path", { d: "M5 12.859a10 10 0 0 1 14 0", key: "1x1e6c" }], ["path", { d: "M8.5 16.429a5 5 0 0 1 7 0", key: "1bycff" }]], ha = G("wifi", Hu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Vu = [["path", { d: "M18 6 6 18", key: "1bl5f8" }], ["path", { d: "m6 6 12 12", key: "d8bk6v" }]], He = G("x", Vu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Gu = [["path", { d: "M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17", key: "1q2vi4" }], ["path", { d: "m10 15 5-3-5-3z", key: "1jp15x" }]], pa = G("youtube", Gu);
/**
* @license lucide-react v0.511.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ku = [["path", { d: "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z", key: "1xq2db" }]], ji = G("zap", Ku), Ea = (t) => {
  let s;
  const a = /* @__PURE__ */ new Set(), o = (g, p) => {
    const v = typeof g == "function" ? g(s) : g;
    if (!Object.is(v, s)) {
      const N = s;
      s = p ?? (typeof v != "object" || v === null) ? v : Object.assign({}, s, v), a.forEach((c) => c(s, N));
    }
  }, u = () => s, m = { setState: o, getState: u, getInitialState: () => x, subscribe: (g) => (a.add(g), () => a.delete(g)) }, x = s = t(o, u, m);
  return m;
}, Qu = ((t) => t ? Ea(t) : Ea), Yu = (t) => t;
function Xu(t, s = Yu) {
  const a = ft.useSyncExternalStore(t.subscribe, ft.useCallback(() => s(t.getState()), [t, s]), () => s(t.getInitialState()));
  return ft.useDebugValue(a), a;
}
const Da = (t) => {
  const s = Qu(t), a = (o) => Xu(s, o);
  return Object.assign(a, s), a;
}, nr = ((t) => t ? Da(t) : Da);
function ki(t) {
  return { pipMinimize: (t == null ? void 0 : t.pipMinimize) !== false, pipTray: (t == null ? void 0 : t.pipTray) !== false, pipTop: (t == null ? void 0 : t.pipTop) !== false, pipRemember: (t == null ? void 0 : t.pipRemember) !== false, detailScale: Number.isFinite(t == null ? void 0 : t.detailScale) ? Math.max(0, Math.min(100, Math.round(t.detailScale))) : 100, onBack: (t == null ? void 0 : t.onBack) === "original" || (t == null ? void 0 : t.onBack) === "audio" || (t == null ? void 0 : t.onBack) === "pause" ? t.onBack : "smart", mode: (t == null ? void 0 : t.mode) === "direct" || (t == null ? void 0 : t.mode) === "official" ? t.mode : "smart", reuse: (t == null ? void 0 : t.reuse) !== false, remember: (t == null ? void 0 : t.remember) !== false, savePower: (t == null ? void 0 : t.savePower) !== false, matchOthers: (t == null ? void 0 : t.matchOthers) !== false };
}
function Vt(t) {
  return t === "youtube" || t === "youtube-music";
}
function Wi(t) {
  var s;
  return [(s = t.data) == null ? void 0 : s.videoId, t.id].find((a) => typeof a == "string" && /^[a-zA-Z0-9_-]{11}$/.test(a));
}
function wi(t) {
  const s = t == null ? void 0 : t.networkPolicy;
  return { enabled: (t == null ? void 0 : t.enabled) === true, centerOnly: (t == null ? void 0 : t.centerOnly) !== false, pauseOnFastScroll: (t == null ? void 0 : t.pauseOnFastScroll) !== false, pauseInBackground: (t == null ? void 0 : t.pauseInBackground) !== false, pauseInPowerSave: (t == null ? void 0 : t.pauseInPowerSave) !== false, pauseDuringYouTube: (t == null ? void 0 : t.pauseDuringYouTube) !== false, networkPolicy: s === "off" || s === "cache_only" || s === "unrestricted_only" || s === "always" ? s : "unrestricted_only", maxCacheMB: Number.isFinite(t == null ? void 0 : t.maxCacheMB) ? Math.max(100, Math.min(2048, Math.round(t.maxCacheMB))) : 500 };
}
function zt(t) {
  const s = t.trim(), a = s.split(":");
  if (a.length === 3) return Math.round((parseFloat(a[0]) * 3600 + parseFloat(a[1]) * 60 + parseFloat(a[2])) * 1e3);
  if (a.length === 2) return Math.round((parseFloat(a[0]) * 60 + parseFloat(a[1])) * 1e3);
  const o = parseFloat(s.replace(/s$/i, ""));
  return Number.isFinite(o) ? Math.round(o * 1e3) : 0;
}
function Zu(t) {
  var o;
  const s = /^(?:v(1|2|1000)|bg)\s*:\s*(.+)$/i.exec(t.trim());
  if (!s) return { text: t.trim() };
  const a = (o = s[1]) == null ? void 0 : o.toLowerCase();
  return a ? a === "1" ? { text: s[2].trim(), agent: "v1", voiceRole: "primary" } : a === "2" ? { text: s[2].trim(), agent: "v2", voiceRole: "secondary" } : { text: s[2].trim(), agent: "v1000", voiceRole: "chorus" } : { text: s[2].trim(), agent: "bg", voiceRole: "background" };
}
function Ba(t) {
  const s = /* @__PURE__ */ new Map();
  if (!t) return s;
  for (const a of t.split(/\r?\n/)) {
    const o = a.trim(), u = [];
    let f = o;
    const y = /^\[(\d{1,3}):(\d{1,2}(?:\.\d{1,3})?)\]/;
    for (; ; ) {
      const x = y.exec(f);
      if (!x) break;
      const g = Math.round((parseInt(x[1], 10) * 60 + parseFloat(x[2])) * 1e3);
      u.push(g), f = f.slice(x[0].length);
    }
    const m = f.trim();
    if (m) for (const x of u) s.set(x, m);
  }
  return s;
}
function Ju(t) {
  const s = [];
  for (const a of t.split(/\r?\n/)) {
    const o = a.trim();
    if (!o || o.startsWith("{") && o.endsWith("}")) continue;
    const u = [];
    let f = o;
    const y = /^\[(\d{1,3}):(\d{1,2}(?:\.\d{1,3})?)\]/;
    for (; ; ) {
      const x = y.exec(f);
      if (!x) break;
      const g = Math.round((parseInt(x[1], 10) * 60 + parseFloat(x[2])) * 1e3);
      u.push(g), f = f.slice(x[0].length);
    }
    const m = Zu(f);
    if (!(u.length === 0 || !m.text)) for (const x of u) s.push({ startMs: x, endMs: x + 4500, text: m.text, agent: m.agent, voiceRole: m.voiceRole });
  }
  s.sort((a, o) => a.startMs - o.startMs);
  for (let a = 0; a < s.length - 1; a++) {
    let o = s[a + 1].startMs;
    for (let u = a + 1; u < s.length; u++) if (s[u].startMs > s[a].startMs) {
      o = s[u].startMs;
      break;
    }
    o > s[a].startMs && (s[a].endMs = Math.max(s[a].startMs + 400, Math.min(o, s[a].startMs + 8e3)));
  }
  return s;
}
function eh(t) {
  const s = [];
  for (const a of t.split(/\r?\n/)) {
    const o = a.trim();
    if (!o || o.startsWith("{")) continue;
    const u = /^\[(\d+),(\d+)\](.*)$/.exec(o);
    if (!u) continue;
    const f = parseInt(u[1], 10), y = parseInt(u[2], 10), m = u[3], x = [], g = /\((\d+),(\d+),\d+\)([^(]*)/g;
    let p;
    for (; (p = g.exec(m)) !== null; ) x.push({ startMs: parseInt(p[1], 10), durationMs: Math.max(10, parseInt(p[2], 10)), text: p[3] });
    const v = x.map((N) => N.text).join("").trim();
    v && s.push({ startMs: f, endMs: f + Math.max(400, y), text: v, words: x });
  }
  return s.sort((a, o) => a.startMs - o.startMs);
}
function th(t) {
  const s = [];
  for (const a of t.split(/\r?\n/)) {
    const o = a.trim(), u = /^\[(\d+),(\d+)\](.*)$/.exec(o);
    if (!u) continue;
    const f = parseInt(u[1], 10), y = parseInt(u[2], 10), m = u[3], x = [], g = /([^(]*?)\((\d+),(\d+)\)/g;
    let p;
    for (; (p = g.exec(m)) !== null; ) x.push({ startMs: parseInt(p[2], 10), durationMs: Math.max(10, parseInt(p[3], 10)), text: p[1] });
    const v = x.map((N) => N.text).join("").trim();
    v && s.push({ startMs: f, endMs: f + Math.max(400, y), text: v, words: x });
  }
  return s.sort((a, o) => a.startMs - o.startMs);
}
function sh(t) {
  const s = [];
  for (const a of t.split(/\r?\n/)) {
    const o = a.trim(), u = /^\[(\d+),(\d+)\](.*)$/.exec(o);
    if (!u) continue;
    const f = parseInt(u[1], 10), y = parseInt(u[2], 10), m = u[3], x = [], g = /<(\d+),(\d+),\d+>([^<]*)/g;
    let p;
    for (; (p = g.exec(m)) !== null; ) x.push({ startMs: f + parseInt(p[1], 10), durationMs: Math.max(10, parseInt(p[2], 10)), text: p[3] });
    const v = x.map((N) => N.text).join("").trim();
    v && s.push({ startMs: f, endMs: f + Math.max(400, y), text: v, words: x });
  }
  return s.sort((a, o) => a.startMs - o.startMs);
}
function nh(t) {
  const s = /\[kuwo:([0-7]+)\]/.exec(t), a = s ? parseInt(s[1], 8) : 11, o = Math.floor(a / 10) || 1, u = a % 10 || 1, f = [], y = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Set();
  for (const x of t.split(/\r?\n/)) {
    const g = x.trim(), p = /^\[(\d+):(\d+(?:\.\d+)?)\](.*)$/.exec(g);
    if (!p) continue;
    const v = Math.round((parseInt(p[1], 10) * 60 + parseFloat(p[2])) * 1e3), N = p[3], c = [], h = /<(-?\d+),(-?\d+)>([^<]*)/g;
    let b, T = v + 3e3;
    for (; (b = h.exec(N)) !== null; ) {
      const L = parseInt(b[1], 10), D = parseInt(b[2], 10), E = Math.abs(Math.trunc((L + D) / (2 * o))), I = Math.abs(Math.trunc((L - D) / (2 * u)));
      c.push({ startMs: v + E, durationMs: Math.max(10, I), text: b[3] }), T = Math.max(T, v + E + I);
    }
    const j = (c.length ? c.map((L) => L.text).join("") : N).trim();
    if (j) {
      if (m.has(v)) {
        y.set(v, j);
        continue;
      }
      m.add(v), f.push({ startMs: v, endMs: T, text: j, words: c.length ? c : void 0 });
    }
  }
  for (const x of f) y.has(x.startMs) && (x.translation = y.get(x.startMs));
  return f.sort((x, g) => x.startMs - g.startMs);
}
function ih(t) {
  var m, x, g, p;
  const s = /* @__PURE__ */ new Map(), a = [], o = (v, N) => {
    if (N === "x-bg") return "background";
    if (!v) return;
    const c = v.trim();
    if (!c) return;
    const h = c.toLowerCase();
    return (s.get(c) || "").toLowerCase() === "group" || h === "v1000" || h.includes("chorus") || h === "all" || h === "both" ? "chorus" : (a.includes(c) || a.push(c), h === "v1" || a.indexOf(c) === 0 ? "primary" : "secondary");
  }, u = /<(?:ttm:)?agent\b([^>]*)>/gi;
  let f;
  for (; (f = u.exec(t)) !== null; ) {
    const v = f[1], N = /(?:xml:)?id\s*=\s*["']([^"']+)["']/i.exec(v), c = /\btype\s*=\s*["']([^"']+)["']/i.exec(v);
    N && (s.set(N[1], c ? c[1] : "person"), ((m = c == null ? void 0 : c.at(1)) == null ? void 0 : m.toLowerCase()) !== "group" && !a.includes(N[1]) && a.push(N[1]));
  }
  const y = [];
  if (typeof DOMParser < "u") {
    const N = new DOMParser().parseFromString(t, "application/xml"), c = Array.from(N.getElementsByTagName("p"));
    for (const h of c) {
      const b = h.getAttribute("begin"), T = h.getAttribute("end");
      if (!b) continue;
      const j = zt(b), L = T ? zt(T) : j + 4e3, D = h.getAttribute("ttm:agent") || h.getAttribute("agent") || void 0, E = h.getAttribute("ttm:role") || h.getAttribute("role") || void 0, I = o(D, E);
      let n = "", i = "";
      const l = [];
      for (const w of Array.from(h.childNodes)) if (w.nodeType === Node.ELEMENT_NODE) {
        const S = w, P = S.getAttribute("ttm:role") || S.getAttribute("role") || "";
        if (P === "x-translation") n += S.textContent || "";
        else if (P === "x-roman") i += S.textContent || "";
        else if (P === "x-bg") {
          const k = S.getAttribute("begin"), A = S.getAttribute("end"), R = (S.textContent || "").trim();
          if (k && R) {
            const F = zt(k), q = A ? zt(A) : Math.max(F + 400, L);
            y.push({ startMs: F, endMs: Math.max(F + 400, q), text: R, agent: D, voiceRole: "background" });
          }
        } else if (S.tagName.toLowerCase() === "span" && S.getAttribute("begin")) {
          const k = zt(S.getAttribute("begin")), A = S.getAttribute("end") ? zt(S.getAttribute("end")) : k + 250;
          l.push({ startMs: k, durationMs: Math.max(10, A - k), text: S.textContent || "" });
        }
      } else if (w.nodeType === Node.TEXT_NODE) {
        const S = w.textContent || "";
        l.length > 0 && S && (l[l.length - 1].text += S);
      }
      const r = (l.length ? l.map((w) => w.text).join("") : h.textContent || "").trim();
      r && y.push({ startMs: j, endMs: Math.max(j + 400, L), text: r, translation: n.trim() || void 0, romanization: i.trim() || void 0, words: l.length ? l : void 0, agent: D, voiceRole: I });
    }
  } else {
    const v = /<p\b([^>]*)>([\s\S]*?)<\/p>/gi;
    let N;
    for (; (N = v.exec(t)) !== null; ) {
      const c = N[1], h = N[2], b = /\bbegin\s*=\s*["']([^"']+)["']/i.exec(c);
      if (!b) continue;
      const T = /\bend\s*=\s*["']([^"']+)["']/i.exec(c), j = /(?:ttm:)?agent\s*=\s*["']([^"']+)["']/i.exec(c), L = /(?:ttm:)?role\s*=\s*["']([^"']+)["']/i.exec(c), D = zt(b[1]), E = T ? zt(T[1]) : D + 4e3, I = j == null ? void 0 : j[1], n = o(I, L == null ? void 0 : L[1]), i = [];
      let l = "", r = "";
      const w = /<span\b([^>]*)>([\s\S]*?)<\/span>/gi;
      let S;
      for (; (S = w.exec(h)) !== null; ) {
        const A = S[1], R = S[2].replace(/<[^>]+>/g, ""), F = ((x = /(?:ttm:)?role\s*=\s*["']([^"']+)["']/i.exec(A)) == null ? void 0 : x[1]) || "";
        if (F === "x-translation") l += R;
        else if (F === "x-roman") r += R;
        else {
          const q = (g = /\bbegin\s*=\s*["']([^"']+)["']/i.exec(A)) == null ? void 0 : g[1];
          if (q) {
            const $ = (p = /\bend\s*=\s*["']([^"']+)["']/i.exec(A)) == null ? void 0 : p[1], V = zt(q), X = $ ? zt($) : V + 250;
            i.push({ startMs: V, durationMs: Math.max(10, X - V), text: R });
          }
        }
      }
      const P = h.replace(/<[^>]+>/g, "").trim(), k = (i.length ? i.map((A) => A.text).join("") : P).trim();
      k && y.push({ startMs: D, endMs: Math.max(D + 400, E), text: k, translation: l.trim() || void 0, romanization: r.trim() || void 0, words: i.length ? i : void 0, agent: I, voiceRole: n });
    }
  }
  return y.sort((v, N) => v.startMs - N.startMs);
}
function Ra(t, s, a) {
  if (s.size === 0) return;
  const o = Array.from(s.keys());
  for (const u of t) {
    if (u[a]) continue;
    if (s.has(u.startMs)) {
      u[a] = s.get(u.startMs);
      continue;
    }
    let f = -1, y = 350;
    for (const m of o) {
      const x = Math.abs(m - u.startMs);
      x < y && (y = x, f = m);
    }
    f >= 0 && (u[a] = s.get(f));
  }
}
function _n(t) {
  var u;
  let s = [], a = false;
  if (t.ttml && (s = ih(t.ttml), a = s.some((f) => f.words && f.words.length > 0)), s.length === 0 && ((u = t.main) != null && u.text)) {
    const f = t.main.format;
    f === "yrc" ? s = eh(t.main.text) : f === "qrc" ? s = th(t.main.text) : f === "krc" ? s = sh(t.main.text) : f === "lrcx" && (s = nh(t.main.text)), a = s.some((y) => y.words && y.words.length > 0);
  }
  s.length === 0 && t.lrc && (s = Ju(t.lrc)), Ra(s, Ba(t.translation), "translation"), Ra(s, Ba(t.romanization), "romanization");
  const o = s.some((f) => f.voiceRole === "secondary");
  return { lines: s, isWordTimed: a, hasDuet: o, source: t.source };
}
function Mn(t, s) {
  let a = 0, o = t.length;
  for (; a < o; ) {
    const u = a + o >>> 1;
    t[u].startMs <= s ? a = u + 1 : o = u;
  }
  return a - 1;
}
function ah(t, s) {
  if (t.length === 0) return [];
  const a = Mn(t, s);
  if (a < 0) return [];
  const o = [], u = Math.max(0, a - 8);
  for (let f = u; f <= a; f++) {
    const y = t[f];
    y.startMs <= s && s < y.endMs && o.push(f);
  }
  if (o.length === 0) {
    const f = t[a + 1], y = f ? f.startMs - t[a].endMs : 0;
    f && y >= 5e3 && s >= t[a].endMs + 400 || o.push(a);
  }
  return o;
}
function oh(t, s) {
  if (t.length === 0 || s < 0) return null;
  const a = t[0];
  if (a.startMs >= 4500 && s < a.startMs - 150) {
    const x = a.startMs;
    return { active: true, progress: Math.max(0, Math.min(1, (s - 0) / Math.max(1, x - 0))), gapStartMs: 0, gapEndMs: x, beforeIndex: 0 };
  }
  const o = Mn(t, s);
  if (o < 0 || o >= t.length - 1) return null;
  let u = t[o].endMs;
  for (let m = Math.max(0, o - 4); m < o; m++) t[m].endMs > u && (u = t[m].endMs);
  const f = t[o + 1], y = f.startMs - u;
  return y >= 5e3 && s >= u + 350 && s < f.startMs - 150 ? { active: true, progress: Math.max(0, Math.min(1, (s - u) / Math.max(1, y))), gapStartMs: u, gapEndMs: f.startMs, beforeIndex: o + 1 } : null;
}
function rh(t, s = "equalPower") {
  const a = Math.max(0, Math.min(1, t));
  if (s === "linear") return [1 - a, a];
  if (s === "smooth") {
    const o = 0.5 - 0.5 * Math.cos(a * Math.PI);
    return [Math.cos(o * Math.PI * 0.5), Math.sin(o * Math.PI * 0.5)];
  }
  return [Math.cos(a * Math.PI * 0.5), Math.sin(a * Math.PI * 0.5)];
}
function Si(t) {
  const s = (t || "").trim().toLowerCase();
  return s ? s.split(/[\/,&、;]+/)[0].trim() || s : "unknown";
}
function Fa(t) {
  const s = `${t.title || ""} ${t.album || ""}`.toLowerCase();
  let o = 0.55 - (Math.max(90, Math.min(420, (t.durationMs || 21e4) / 1e3)) - 210) / 360 * 0.25;
  return /(remix|dj|club|dance|rock|metal|rap|hip|phonk|house|edm|fast|upbeat|电音|摇滚|舞曲|说唱)/i.test(s) && (o += 0.26), /(piano|acoustic|ballad|lullaby|ambient|sleep|slow|unplugged|纯音乐|钢琴|晚安|抒情|安静|慢)/i.test(s) && (o -= 0.24), Math.max(0.05, Math.min(0.98, o));
}
function Mi(t, s) {
  if (t.length <= s + 2) return t;
  const a = Math.max(0, Math.min(t.length - 1, s)), o = t.slice(0, a + 1), u = a + 1 + 192, f = t.slice(a + 1, u);
  if (f.length <= 1) return t;
  const y = [...o], m = f.map((x, g) => ({ track: x, artist: Si(x.artists), album: (x.album || "").trim().toLowerCase(), energy: Fa(x), durSec: (x.durationMs || 21e4) / 1e3, origIdx: g }));
  for (; m.length > 0; ) {
    const x = y[y.length - 1], g = Si(x == null ? void 0 : x.artists), p = ((x == null ? void 0 : x.album) || "").trim().toLowerCase(), v = x ? Fa(x) : 0.55, N = ((x == null ? void 0 : x.durationMs) || 21e4) / 1e3, c = y.slice(-4).map((j) => Si(j.artists));
    let h = 0, b = -1 / 0;
    for (let j = 0; j < m.length; j++) {
      const L = m[j];
      let D = 0;
      if (L.artist === g) D -= 100;
      else {
        const n = [...c].reverse().indexOf(L.artist);
        n >= 0 ? D -= (4 - n) * 18 : D += 22;
      }
      L.album && L.album === p && (D -= 14);
      const E = Math.abs(L.energy - v);
      D -= E * 34;
      const I = Math.abs(L.durSec - N) / 180;
      D -= Math.min(1.5, I) * 8, D -= L.origIdx / Math.max(1, f.length) * 3.5, D > b && (b = D, h = j);
    }
    const [T] = m.splice(h, 1);
    y.push(T.track);
  }
  return y.concat(t.slice(u));
}
function _a(t, s = -14.5) {
  if (!Number.isFinite(t) || t < -46) return 1;
  const a = Math.max(-6, Math.min(5.5, s - t));
  return Math.pow(10, a / 20);
}
const lh = { official: "\u5B98\u65B9\u526F\u6B4C\u5B9A\u4F4D", lyrics: "\u6B4C\u8BCD\u526F\u6B4C\u7ED3\u6784", energy: "\u97F3\u9891\u80FD\u91CF\u5CF0\u503C", fallback: "\u9EC4\u91D1\u6BD4\u4F8B\u4F30\u7B97" };
function nn(t) {
  return String(t || "").normalize("NFKC").toLowerCase().replace(/[\s()[\]【】\-·,，.。/\\'"!?！？~～:：;；]+/g, "");
}
function ch(t, s) {
  var c;
  if (!((c = t == null ? void 0 : t.lines) != null && c.length) || s < 25) return null;
  const a = t.lines.filter((h) => h.voiceRole !== "background" && nn(h.text).length >= 4);
  if (a.length < 6) return null;
  const o = s * 150, u = s * 680, f = /* @__PURE__ */ new Map();
  a.forEach((h, b) => {
    const T = nn(h.text), j = f.get(T) || [];
    j.push(b), f.set(T, j);
  });
  let y = -1, m = -1, x = 1;
  for (let h = 0; h < a.length; h++) {
    const b = a[h].startMs;
    if (b < o || b > u) continue;
    const T = nn(a[h].text), j = f.get(T);
    if (!j || j.length < 2) continue;
    const L = j.filter((i) => i > h && a[i].startMs - b >= 15e3);
    if (L.length === 0) continue;
    let D = 1;
    for (const i of L) {
      let l = 1;
      for (; h + l < a.length && i + l < a.length && l < 8 && nn(a[h + l].text) === nn(a[i + l].text); ) l++;
      l > D && (D = l);
    }
    const E = b / (s * 1e3), I = E >= 0.22 && E <= 0.48 ? 1.5 : 0.6, n = D * 3 + Math.min(L.length, 3) + I;
    n > y && (y = n, m = h, x = D);
  }
  if (m < 0) return null;
  const g = Math.max(0, a[m].startMs / 1e3), p = Math.min(a.length - 1, m + Math.max(x, 4)), v = Math.max(g + 24, (a[p].endMs || a[p].startMs + 5e3) / 1e3), N = Math.min(s, Math.min(g + 45, v));
  return { startSec: Math.round(g * 10) / 10, endSec: Math.round(N * 10) / 10 };
}
function dh(t, s, a) {
  if (!t || t.length < s * 20 || a < 25) return null;
  const o = Math.min(Math.floor(t.length / s), Math.floor(a));
  if (o < 25) return null;
  const u = new Float32Array(o);
  for (let p = 0; p < o; p++) {
    const v = p * s, N = Math.min(t.length, v + s);
    let c = 0, h = 0;
    for (let b = v; b < N; b += 4) {
      const T = t[b];
      c += T * T, h++;
    }
    u[p] = h > 0 ? Math.sqrt(c / h) : 0;
  }
  const f = Math.min(28, Math.max(15, Math.floor(o * 0.16))), y = Math.max(10, Math.floor(o * 0.2)), m = Math.min(o - f, Math.floor(o * 0.65));
  if (m <= y) return null;
  let x = y, g = -1;
  for (let p = y; p <= m; p++) {
    let v = 0;
    for (let T = 0; T < f; T++) v += u[p + T];
    v /= f;
    let N = 0;
    const c = Math.min(4, p);
    for (let T = 1; T <= c; T++) N += u[p - T];
    N = c > 0 ? N / c : v;
    const h = Math.max(0, v - N) * 0.45, b = v + h;
    b > g && (g = b, x = p);
  }
  return g <= 5e-3 ? null : { startSec: x, endSec: Math.min(a, x + Math.max(25, f)) };
}
function On(t) {
  const s = t.durationSec;
  if (!Number.isFinite(s) || s < 15) return null;
  const a = Math.max(10, Math.min(180, t.clipDurationSec || 30)), o = (y, m, x) => {
    const g = Math.max(0, Math.min(Math.max(0, s - 10), y)), p = Math.max(g + Math.min(12, s - g), Math.min(s, m > g + 8 ? m : g + a));
    return { startSec: Math.round(g * 10) / 10, endSec: Math.round(p * 10) / 10, layer: x, label: lh[x] };
  };
  if (t.official && t.official.startSec >= 0 && t.official.startSec < s - 5) return o(t.official.startSec, t.official.endSec, "official");
  const u = ch(t.lyrics || null, s);
  if (u) return o(u.startSec, u.endSec, "lyrics");
  if (t.energyPeak && t.energyPeak.startSec >= 0 && t.energyPeak.startSec < s - 5) return o(t.energyPeak.startSec, t.energyPeak.endSec, "energy");
  const f = Math.max(0, Math.min(s - Math.min(a, s * 0.5), s * 0.32));
  return o(f, Math.min(s, f + a), "fallback");
}
class uh {
  constructor() {
    be(this, "ctx", null);
    be(this, "timer", null);
    be(this, "running", false);
    be(this, "bpm", 120);
    be(this, "beatsPerBar", 4);
    be(this, "currentBeat", 0);
    be(this, "volume", 0.35);
    be(this, "onBeat");
  }
  setConfig(s) {
    s.bpm != null && (this.bpm = Math.max(40, Math.min(240, s.bpm))), s.timeSignature && (this.beatsPerBar = parseInt(s.timeSignature.split("/")[0], 10) || 4), s.volume != null && (this.volume = Math.max(0, Math.min(1, s.volume))), s.onBeat && (this.onBeat = s.onBeat), this.running && this.restartTimer();
  }
  start() {
    this.running || (this.ctx || (this.ctx = new (window.AudioContext || window.webkitAudioContext)()), this.ctx.state === "suspended" && this.ctx.resume(), this.running = true, this.currentBeat = 0, this.tick(), this.restartTimer());
  }
  stop() {
    this.running = false, this.timer != null && (window.clearInterval(this.timer), this.timer = null);
  }
  isRunning() {
    return this.running;
  }
  restartTimer() {
    this.timer != null && window.clearInterval(this.timer);
    const s = Math.max(200, Math.round(6e4 / this.bpm));
    this.timer = window.setInterval(() => this.tick(), s);
  }
  tick() {
    var f;
    if (!this.ctx) return;
    const s = this.currentBeat === 0, a = this.ctx.currentTime, o = this.ctx.createOscillator(), u = this.ctx.createGain();
    o.type = "triangle", o.frequency.setValueAtTime(s ? 1180 : 820, a), o.frequency.exponentialRampToValueAtTime(s ? 520 : 380, a + 0.035), u.gain.setValueAtTime(this.volume * (s ? 1 : 0.65), a), u.gain.exponentialRampToValueAtTime(1e-3, a + 0.045), o.connect(u), u.connect(this.ctx.destination), o.start(a), o.stop(a + 0.05), (f = this.onBeat) == null || f.call(this, this.currentBeat, s), this.currentBeat = (this.currentBeat + 1) % this.beatsPerBar;
  }
}
const hh = /\b(live|remix|acoustic|unplugged|dj|instrumental|demo|remaster(?:ed)?|ver\.?|version)\b|现场|伴奏|纯音乐|翻唱|重制|电音|慢摇/i;
function Ui(t) {
  return String(t || "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
}
function gn(t) {
  return Ui(String(t || "").split(/[/、,&，]/)[0] || "");
}
function ds(t) {
  const s = Ui(t.title), a = s.match(hh), o = a ? Ui(a[0]) : "studio", u = s.replace(/[\s()[\]【】\-·,，.。/\\'"!?！？]+/g, ""), f = gn(t.artists).replace(/[\s·]+/g, ""), y = t.durationMs ? Math.round(t.durationMs / 12e3) : 0;
  return `${u}::${f}::${o}::${y}`;
}
function ph(t) {
  const s = t.nowMs ?? Date.now(), a = 14400 * 1e3, o = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), y = /* @__PURE__ */ new Set(), m = (g, p) => {
    const v = gn(g);
    v && o.set(v, (o.get(v) || 0) + p);
  };
  for (const g of t.likedTracks || []) u.add(ds(g)), m(g.artists, 2.2);
  for (const g of t.playHistory || []) {
    const p = g.track;
    if (!p) continue;
    const v = ds(p);
    s - g.playedAt < a && f.add(v);
    const N = (p.durationMs || 0) / 1e3, c = N > 10 ? g.playedSeconds / N : 0;
    g.playedSeconds >= 90 || c >= 0.65 ? m(p.artists, 1.8) : g.playedSeconds > 0 && g.playedSeconds < 18 && (m(p.artists, -1.6), y.add(v));
  }
  for (const g of Object.values(t.importedHistory || {})) for (const p of (g == null ? void 0 : g.entries) || []) {
    const v = Math.min(4, 0.8 + Math.log2(1 + Math.max(1, p.playCount || 1)) * 0.9);
    m(p.artists, v), p.playedAt && s - p.playedAt < a && f.add(ds({ title: p.title, artists: p.artists, durationMs: p.durationMs }));
  }
  const x = t.feedback;
  if (x) {
    for (const [g, p] of Object.entries(x.artistBias || {})) o.set(g, (o.get(g) || 0) + p);
    for (const [g, p] of Object.entries(x.recentPlayedAt || {})) s - p < a && f.add(g);
    for (const [g, p] of Object.entries(x.fastSkips || {})) p > 0 && y.add(g);
  }
  return { artistAffinity: o, likedKeys: u, recentKeys: f, fastSkippedKeys: y };
}
function Oa(t, s) {
  const a = ds(t), o = gn(t.artists);
  let u = 0;
  const f = s.artistAffinity.get(o) || 0;
  return f > 0 ? u += Math.min(8, Math.log2(1 + f) * 2.4) : f < 0 && (u += Math.max(-8, f * 1.5)), s.likedKeys.has(a) && (u += 1.4), s.recentKeys.has(a) && (u -= 7.5), s.fastSkippedKeys.has(a) && (u -= 12), u;
}
function mh(t, s, a = /* @__PURE__ */ new Set(), o = 80) {
  const u = t.filter((p) => p.tracks.length > 0 && p.weight > 0).map((p) => ({ channelId: p.channelId, weight: p.weight, cursor: 0, sorted: [...p.tracks].sort((v, N) => Oa(N, s) - Oa(v, s)) }));
  if (u.length === 0) return [];
  const f = new Set(a), y = [], m = [], x = (p) => {
    const v = gn(p.artists);
    return v ? !y.slice(-3).some((c) => gn(c.artists) === v) : true;
  };
  let g = true;
  for (; y.length < o && g; ) {
    g = false;
    for (const p of u) {
      let v = 0;
      for (; v < p.weight && p.cursor < p.sorted.length && y.length < o; ) {
        const N = p.sorted[p.cursor++], c = ds(N);
        f.has(c) || (f.add(c), x(N) ? y.push(N) : m.push(N), v++, g = true);
      }
    }
  }
  for (const p of m) {
    if (y.length >= o) break;
    y.push(p);
  }
  return y;
}
function fh(t, s, a, o = 0) {
  const u = Math.max(0, s + 1 + o), f = t.slice(0, u), y = new Set(f.map((x) => ds(x))), m = a.filter((x) => !y.has(ds(x)));
  return [...f, ...m];
}
function yh(t) {
  const s = [], a = (o, u, f) => {
    var y, m, x;
    return !!((x = (m = (y = o.capabilities) == null ? void 0 : y[u]) == null ? void 0 : m.members) != null && x.includes(f));
  };
  for (const o of t) o.id === "qishui" && a(o, "coda.home@1", "getSceneFeed") ? s.push({ id: `${o.id}:qishui_default`, sourceId: o.id, sourceName: o.shortName, kind: "qishui_default", label: "\u9ED8\u8BA4\u63A8\u8350" }, { id: `${o.id}:qishui_familiar`, sourceId: o.id, sourceName: o.shortName, kind: "qishui_familiar", label: "\u719F\u6089\u6A21\u5F0F" }, { id: `${o.id}:qishui_fresh`, sourceId: o.id, sourceName: o.shortName, kind: "qishui_fresh", label: "\u65B0\u9C9C\u53D1\u73B0" }) : (a(o, "recommendations@1", "getPersonalFm") && s.push({ id: `${o.id}:personalFm`, sourceId: o.id, sourceName: o.shortName, kind: "personalFm", label: o.id === "netease" ? "\u79C1\u4EBA\u6F2B\u6E38 / \u5FC3\u52A8" : "\u79C1\u4EBA\u6F2B\u6E38" }), a(o, "recommendations@1", "getDailySongs") && s.push({ id: `${o.id}:daily`, sourceId: o.id, sourceName: o.shortName, kind: "daily", label: o.id === "qq" ? "\u6BCF\u65E5 30 \u9996" : "\u6BCF\u65E5\u63A8\u8350" }), (a(o, "recommendations@1", "getRecommendedSongs") || a(o, "coda.home@1", "getHomeSongs")) && s.push({ id: `${o.id}:recommended`, sourceId: o.id, sourceName: o.shortName, kind: "recommended", label: "\u4E2A\u6027\u63A8\u8350" }), a(o, "catalog@1", "getSimilarSongs") && s.push({ id: `${o.id}:similar`, sourceId: o.id, sourceName: o.shortName, kind: "similar", label: "\u76F8\u4F3C\u53E3\u5473" }));
  return s;
}
const qa = [32, 64, 125, 250, 500, 1e3, 2e3, 4e3, 8e3, 16e3], xh = ["32", "64", "125", "250", "500", "1K", "2K", "4K", "8K", "16K"], Wa = { apple: "\u82F9\u679C\u7CBE\u8C03", enhance: "\u97F3\u8D28\u589E\u5F3A", spatial: "\u7A7A\u95F4\u73AF\u7ED5", environment: "\u58F0\u5B66\u73AF\u5883", genre: "\u66F2\u98CE\u4E13\u5C5E", custom: "\u6211\u7684\u9884\u8BBE" }, Hi = [{ id: "none", name: "\u539F\u58F0\u76F4\u51FA", description: "\u4E0D\u505A\u8BBE\u5907\u9891\u54CD\u8865\u507F\uFF0C\u4FDD\u6301\u539F\u59CB\u5E73\u8861", eqDelta: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], bassBoost: 0, stereoWidthBoost: 0, crossfeed: false }, { id: "car_audio", name: "\u8F66\u8F7D\u97F3\u54CD\u4F18\u5316", description: "\u9002\u5EA6\u4F4E\u5207\u9632\u95E8\u677F\u6D51\u6D4A\uFF0C\u67D4\u5316\u9F7F\u97F3\uFF0C\u589E\u5F3A\u884C\u8F66\u4EBA\u58F0\u6E05\u6670\u5EA6", eqDelta: [-1, 1.2, -0.8, -1, 0.3, 1, 1, 0.4, 0.6, 0.5], bassBoost: 0.14, stereoWidthBoost: 0.1, crossfeed: false }, { id: "headphones_harman", name: "\u8033\u673A / AirPods \u6821\u51C6", description: "AutoEq \u54C8\u66FC 2019 \u67D4\u548C\u6821\u51C6 + Bauer bs2b \u8131\u5934\u62A4\u8033\u58F0\u573A", eqDelta: [1.2, 0.8, 0, -0.6, 0, 0.3, 0.6, 0.8, 0.4, 0.8], bassBoost: 0.08, stereoWidthBoost: 0.06, crossfeed: true }, { id: "desktop_speakers", name: "Windows \u684C\u9762\u97F3\u7BB1", description: "\u62D3\u5BBD\u8FD1\u573A\u684C\u9762\u58F0\u573A\uFF0C\u8865\u8DB3\u4E2D\u4F4E\u9891\u5F39\u6027\u4E0E\u81EA\u7136\u7A7A\u6C14\u611F", eqDelta: [1.5, 1.2, 0.4, -0.6, 0, 0.3, 0.5, 0.6, 0.8, 1], bassBoost: 0.16, stereoWidthBoost: 0.18, crossfeed: false }, { id: "bluetooth_speaker", name: "\u84DD\u7259\u97F3\u7BB1\u589E\u5F3A", description: "\u9632\u4F4E\u9891\u8FC7\u8F7D\uFF0C\u589E\u5F3A\u6237\u5916\u4E2D\u9891\u6E05\u6670\u5EA6\u4E0E\u52A8\u6001\u5F39\u6027", eqDelta: [-0.8, 1.6, 0.6, -0.8, 0.4, 1, 0.9, 0.4, 0.5, 0.4], bassBoost: 0.18, stereoWidthBoost: 0.08, crossfeed: false }, { id: "laptop_speakers", name: "\u7B14\u8BB0\u672C\u5916\u653E\u4F18\u5316", description: "\u5FC3\u7406\u58F0\u5B66\u4F4E\u9891\u5EF6\u5C55 + \u6291\u5236 2K\u20134K \u5C16\u9510\u523A\u8033\u611F", eqDelta: [-1.5, 2.2, 1.5, 0.4, -0.5, 0.4, -1.2, -1, 0.6, 1], bassBoost: 0.28, stereoWidthBoost: 0.2, crossfeed: false }], Us = [{ id: "builtin.apple_digital_master", name: "\u82F9\u679C\u6BCD\u5E26 Hi-Fi", description: "\u901A\u900F\u7EC6\u817B\u7684\u6BCD\u5E26\u5E73\u8861\u66F2\u7EBF + \u6E29\u6DA6\u80C6\u673A\u5FAE\u8C10\u6CE2 + M/S \u7A7A\u6C14\u58F0\u573A", category: "apple", featuredQuick: true, eqGains: [0.8, 1.2, 0.4, -0.5, 0.1, 0.4, 0.5, 0.7, 1.2, 1.5], preampDB: 0, bassPunch: 0.18, detailExciter: 0.28, transientClarity: 0.22, tubeWarmth: 0.18, stereoWidth: 1.18, spatialMode: "wide", spatialDepth: 0.24, reverbKind: "none", reverbWetMix: 0 }, { id: "builtin.harman_2019", name: "\u54C8\u66FC 2019 \u65D7\u8230\u53C2\u8003", description: "\u57FA\u4E8E AutoEq \u54C8\u66FC\u76EE\u6807\u66F2\u7EBF\uFF0C\u4E09\u9891\u5747\u8861\u8010\u542C\u3001\u7ED3\u50CF\u7CBE\u51C6\u4E0D\u7D2F\u8033", category: "apple", featuredQuick: true, eqGains: [1.8, 1.4, 0.3, -0.7, -0.2, 0.3, 0.7, 1, 0.5, 0.4], preampDB: 0, bassPunch: 0.1, detailExciter: 0.14, transientClarity: 0.14, tubeWarmth: 0.1, stereoWidth: 1.08, spatialMode: "bs2b", spatialDepth: 0.35, reverbKind: "none", reverbWetMix: 0 }, { id: "builtin.deep_bass", name: "\u6F8E\u6E43\u91CD\u4F4E\u97F3", description: "\u6DF1\u6F5C\u7D27\u81F4\u8D85\u4F4E\u9891 + \u5FC3\u7406\u58F0\u5B66\u4F4E\u97F3\u5EF6\u5C55\uFF0C\u6F8E\u6E43\u6709\u5F39\u6027\u4E14\u7EDD\u4E0D\u70B8\u97F3", category: "enhance", featuredQuick: true, eqGains: [3.8, 3.4, 1.8, -0.3, -0.6, 0.2, 0.4, 0.2, 0.6, 0.8], preampDB: 0, bassPunch: 0.58, detailExciter: 0.16, transientClarity: 0.18, tubeWarmth: 0.16, stereoWidth: 1.1, spatialMode: "wide", spatialDepth: 0.16, reverbKind: "none", reverbWetMix: 0 }, { id: "builtin.vocal_clarity", name: "\u6E05\u6F88\u4EBA\u58F0", description: "\u6E29\u548C\u7A81\u51FA 1K\u20133K \u4EBA\u58F0\u6838\u5FC3\u533A\uFF0C\u524A\u51CF\u6D51\u6D4A\u4F4E\u4E2D\u9891\u4E14\u4E25\u63A7\u9F7F\u97F3", category: "enhance", featuredQuick: true, eqGains: [-1, -0.8, -1.2, -1.4, 0.4, 1.8, 2, 1, 0.6, 0.8], preampDB: 0, bassPunch: 0.04, detailExciter: 0.22, transientClarity: 0.16, tubeWarmth: 0.12, stereoWidth: 1.04, spatialMode: "off", spatialDepth: 0, reverbKind: "studio", reverbWetMix: 0.08 }, { id: "builtin.surround_3d", name: "3D \u7A7A\u95F4\u73AF\u7ED5", description: "\u81EA\u7136\u53CC\u8033\u65F6\u5DEE\u5FAE\u5EF6\u8FDF + \u7ACB\u4F53\u58F0\u73AF\u7ED5\u5305\u8986\u611F\uFF0C\u5BBD\u5E7F\u800C\u4E0D\u53D1\u865A", category: "spatial", featuredQuick: true, eqGains: [1.2, 1, 0.2, -0.6, 0, 0.4, 0.7, 0.9, 1.2, 1.5], preampDB: 0, bassPunch: 0.2, detailExciter: 0.24, transientClarity: 0.16, tubeWarmth: 0.12, stereoWidth: 1.38, spatialMode: "surround3d", spatialDepth: 0.58, reverbKind: "hall", reverbWetMix: 0.12 }, { id: "builtin.env_live", name: "Live \u6F14\u5531\u4F1A", description: "\u5BBD\u5B8F\u4F53\u80B2\u9986\u73B0\u573A\u6C1B\u56F4\u4E0E\u9F13\u70B9\u5F39\u6027\uFF0C\u6E29\u6696\u8010\u542C\u65E0\u523A\u8033\u5578\u53EB", category: "environment", featuredQuick: true, eqGains: [1.8, 1.6, 0.5, -0.8, 0.2, 1, 1.2, 0.8, 1, 1], preampDB: 0, bassPunch: 0.28, detailExciter: 0.2, transientClarity: 0.26, tubeWarmth: 0.18, stereoWidth: 1.3, spatialMode: "surround3d", spatialDepth: 0.42, reverbKind: "live", reverbWetMix: 0.24 }, { id: "builtin.tube_vinyl_master", name: "\u7EAF\u6B63\u9ED1\u80F6\u80C6\u673A\u6BCD\u5E26", description: "\u4F4E\u9891\u6BB5\u5076\u6B21\u7535\u5B50\u7BA1\u6A21\u62DF\u9971\u548C + \u6E29\u6DA6\u987A\u6ED1\u9AD8\u9891\uFF0C\u4E45\u542C\u6781\u81F4\u8212\u9002", category: "apple", featuredQuick: true, eqGains: [1.2, 1.8, 1.4, 0.8, 0.4, 0.1, -0.4, -0.9, -1.2, -1.5], preampDB: 0, bassPunch: 0.22, detailExciter: 0.05, transientClarity: 0.08, tubeWarmth: 0.68, stereoWidth: 1.12, spatialMode: "wide", spatialDepth: 0.18, reverbKind: "jazz_club", reverbWetMix: 0.08 }, { id: "builtin.cinema_spatial", name: "\u5F71\u9662\u5168\u666F\u58F0", description: "\u5BBD\u94F6\u5E55\u73AF\u7ED5\u7EB5\u6DF1\u4E0E\u6D51\u539A\u7535\u5F71\u4F4E\u9891\u4E0B\u6F5C\uFF0C\u9002\u5408 OST \u4E0E\u5927\u7247\u539F\u58F0", category: "spatial", featuredQuick: true, eqGains: [3, 2.5, 1, -0.6, 0.2, 0.6, 0.9, 0.6, 1, 1.4], preampDB: 0, bassPunch: 0.42, detailExciter: 0.2, transientClarity: 0.22, tubeWarmth: 0.18, stereoWidth: 1.46, spatialMode: "cinema", spatialDepth: 0.62, reverbKind: "hall", reverbWetMix: 0.18 }, { id: "builtin.airpods_spatial_master", name: "AirPods / \u8033\u673A\u7A7A\u95F4\u6BCD\u5E26", description: "bs2b \u8131\u5934\u73AF\u7ED5\u5B9A\u4F4D + \u54C8\u66FC\u8033\u9053\u8865\u507F + \u7EC6\u817B\u7A7A\u6C14\u611F", category: "apple", eqGains: [1.5, 1.2, 0.3, -0.5, 0, 0.5, 0.8, 1.1, 1, 1.4], preampDB: 0, bassPunch: 0.14, detailExciter: 0.26, transientClarity: 0.18, tubeWarmth: 0.12, stereoWidth: 1.26, spatialMode: "bs2b", spatialDepth: 0.55, reverbKind: "studio", reverbWetMix: 0.08 }, { id: "builtin.macbook_desktop_stage", name: "\u6F8E\u6E43\u684C\u9762\u58F0\u573A", description: "\u4E13\u4E3A\u684C\u9762\u53CC\u626C\u58F0\u5668\u8C03\u6821\uFF0C\u91CA\u653E\u8D85\u5BBD\u6A2A\u5411\u58F0\u573A\u4E0E\u9971\u6EE1\u5F39\u6027\u4F4E\u9891", category: "apple", eqGains: [1.6, 2, 0.8, -0.5, 0.1, 0.5, 0.6, 0.7, 1.1, 1.4], preampDB: 0, bassPunch: 0.32, detailExciter: 0.24, transientClarity: 0.2, tubeWarmth: 0.15, stereoWidth: 1.36, spatialMode: "wide", spatialDepth: 0.34, reverbKind: "none", reverbWetMix: 0 }, { id: "builtin.iphone_speaker_master", name: "\u5916\u653E\u8D8A\u7EA7\u589E\u5F3A", description: "\u5FC3\u7406\u58F0\u5B66\u865A\u62DF\u4F4E\u6F5C + \u6291\u523A\u8033\u4E2D\u9AD8\u9891\uFF0C\u8BA9\u7B14\u8BB0\u672C/\u5C0F\u97F3\u7BB1\u66F4\u9971\u6EE1", category: "apple", eqGains: [-1.2, 2.4, 1.6, 0.4, -0.5, 0.5, -1, -0.9, 0.8, 1.2], preampDB: 0, bassPunch: 0.42, detailExciter: 0.16, transientClarity: 0.22, tubeWarmth: 0.22, stereoWidth: 1.24, spatialMode: "wide", spatialDepth: 0.24, reverbKind: "none", reverbWetMix: 0 }, { id: "builtin.airy_treble", name: "\u901A\u900F\u7A7A\u6C14\u611F", description: "\u987A\u6ED1\u9AD8\u9891\u5EF6\u5C55\u4E0E\u6CDB\u97F3\u5149\u6CFD\uFF0C\u6E05\u900F\u65E0\u9F7F\u97F3\u523A\u8033\u611F", category: "enhance", eqGains: [0, 0, -0.3, -0.5, 0, 0.3, 0.6, 1, 2.2, 2.8], preampDB: 0, bassPunch: 0, detailExciter: 0.46, transientClarity: 0.2, tubeWarmth: 0.08, stereoWidth: 1.16, spatialMode: "wide", spatialDepth: 0.2, reverbKind: "none", reverbWetMix: 0 }, { id: "builtin.hifi_detail", name: "Hi-Fi \u7EC6\u8282\u89E3\u6790", description: "\u514B\u5236\u7684\u9AD8\u89E3\u6790\u76D1\u542C\u5FAE\u8C03\uFF0C\u8FD8\u539F\u4E50\u5668\u5206\u79BB\u5EA6\u4E0E\u77AC\u6001\u8F6E\u5ED3", category: "enhance", eqGains: [0.5, 0.6, 0, -0.4, 0, 0.4, 0.6, 1, 1.4, 1.6], preampDB: 0, bassPunch: 0.06, detailExciter: 0.3, transientClarity: 0.3, tubeWarmth: 0, stereoWidth: 1.14, spatialMode: "wide", spatialDepth: 0.16, reverbKind: "none", reverbWetMix: 0 }, { id: "builtin.warm_analog", name: "\u9187\u539A\u6A21\u62DF", description: "\u9187\u539A\u4E2D\u4F4E\u9891\u4E0E\u67D4\u987A\u9AD8\u9891\uFF0C\u6A21\u62DF\u7ECF\u5178\u6A21\u62DF\u78C1\u5E26\u4E0E\u80C6\u673A\u542C\u611F", category: "enhance", eqGains: [1.2, 1.6, 1.4, 0.8, 0.3, 0, -0.5, -0.9, -1.2, -1.4], preampDB: 0, bassPunch: 0.16, detailExciter: 0.04, transientClarity: 0.06, tubeWarmth: 0.54, stereoWidth: 1.06, spatialMode: "off", spatialDepth: 0, reverbKind: "none", reverbWetMix: 0 }, { id: "builtin.night_loudness", name: "\u6DF1\u591C\u7B49\u54CD\u5EA6\u7EC6\u8282\u589E\u5F3A", description: "Fletcher-Munson \u7B49\u54CD\u5EA6\u8865\u507F\uFF0C\u5C0F\u97F3\u91CF\u4E0B\u4E5F\u80FD\u542C\u6E05\u4F4E\u9891\u4E0E\u4EBA\u58F0\u7EC6\u8282", category: "enhance", eqGains: [2.8, 2.2, 1, 0, -0.4, 0.4, 0.8, 0.8, 1.4, 1.8], preampDB: 0, bassPunch: 0.26, detailExciter: 0.22, transientClarity: 0.14, tubeWarmth: 0.16, stereoWidth: 1.06, spatialMode: "off", spatialDepth: 0, reverbKind: "none", reverbWetMix: 0, dynamicsMode: "night_loudness" }, { id: "builtin.wide_stage", name: "\u8D85\u5BBD\u58F0\u573A", description: "M/S \u7ACB\u4F53\u58F0\u573A\u81EA\u7136\u5EF6\u5C55\uFF0C\u5668\u4E50\u6A2A\u5411\u5B9A\u4F4D\u66F4\u5F00\u9614", category: "spatial", eqGains: [0.6, 0.6, 0, -0.4, 0, 0.3, 0.5, 0.8, 1.1, 1.3], preampDB: 0, bassPunch: 0.12, detailExciter: 0.2, transientClarity: 0.14, tubeWarmth: 0.08, stereoWidth: 1.54, spatialMode: "wide", spatialDepth: 0.44, reverbKind: "none", reverbWetMix: 0 }, { id: "builtin.orbital_8d", name: "8D \u73AF\u7ED5\u65CB\u8F6C", description: "\u58F0\u50CF\u56F4\u7ED5\u5934\u90E8\u5E73\u6ED1\u65CB\u8F6C\uFF0C\u914D\u5408\u8033\u673A\u4F53\u9A8C\u6700\u4F73", category: "spatial", eqGains: [1.2, 1, 0.3, -0.4, 0, 0.3, 0.6, 0.8, 1.2, 1.4], preampDB: 0, bassPunch: 0.18, detailExciter: 0.18, transientClarity: 0.14, tubeWarmth: 0.1, stereoWidth: 1.32, spatialMode: "orbital8d", spatialDepth: 0.72, reverbKind: "hall", reverbWetMix: 0.14 }, { id: "builtin.env_hall", name: "\u7EF4\u4E5F\u7EB3\u97F3\u4E50\u5385", description: "\u81EA\u7136\u4F18\u96C5\u7684\u5927\u5385\u5802\u6E29\u6696\u6B8B\u54CD\uFF0C\u9002\u5408\u4EA4\u54CD\u4E0E\u6292\u60C5\u73B0\u573A", category: "environment", eqGains: [0.8, 0.9, 0.3, -0.4, 0, 0.4, 0.7, 0.9, 1, 0.9], preampDB: 0, bassPunch: 0.1, detailExciter: 0.16, transientClarity: 0.14, tubeWarmth: 0.12, stereoWidth: 1.26, spatialMode: "wide", spatialDepth: 0.34, reverbKind: "hall", reverbWetMix: 0.26 }, { id: "builtin.env_studio", name: "\u5F55\u97F3\u68DA\u76D1\u542C", description: "\u7D27\u81F4\u5E72\u723D\u7684\u8FD1\u573A\u76D1\u542C\u53CD\u5C04\uFF0C\u7A81\u51FA\u4EBA\u58F0\u4E0E\u4E50\u5668\u8D28\u611F", category: "environment", eqGains: [0, 0.3, -0.4, -0.6, 0.1, 0.6, 0.8, 0.7, 0.6, 0.5], preampDB: 0, bassPunch: 0.06, detailExciter: 0.14, transientClarity: 0.22, tubeWarmth: 0.08, stereoWidth: 1.08, spatialMode: "off", spatialDepth: 0, reverbKind: "studio", reverbWetMix: 0.14 }, { id: "builtin.env_jazz_club", name: "\u7235\u58EB\u9152\u5427", description: "\u6728\u8D28\u4EB2\u5BC6\u5C0F\u7A7A\u95F4\u6DF7\u54CD\uFF0C\u4F4E\u97F3\u8D1D\u65AF\u6E29\u6696\u3001\u94DC\u7BA1\u987A\u6ED1\u4E0D\u523A\u8033", category: "environment", eqGains: [1.2, 1.6, 1.2, 0.6, 0.2, 0.4, 0.4, 0, -0.5, -0.8], preampDB: 0, bassPunch: 0.18, detailExciter: 0.1, transientClarity: 0.12, tubeWarmth: 0.42, stereoWidth: 1.14, spatialMode: "wide", spatialDepth: 0.2, reverbKind: "jazz_club", reverbWetMix: 0.2 }, { id: "builtin.env_cathedral", name: "\u5927\u6559\u5802", description: "\u7EF5\u957F\u5723\u6D01\u7684\u5385\u5802\u957F\u6DF7\u54CD\uFF0C\u9002\u5408\u5408\u5531\u4E0E\u7EAF\u97F3\u4E50", category: "environment", eqGains: [0.9, 0.8, 0.2, -0.5, 0, 0.5, 0.9, 1, 0.8, 0.5], preampDB: 0, bassPunch: 0.08, detailExciter: 0.16, transientClarity: 0.1, tubeWarmth: 0.14, stereoWidth: 1.32, spatialMode: "surround3d", spatialDepth: 0.42, reverbKind: "cathedral", reverbWetMix: 0.34 }, { id: "builtin.livehouse_intimate", name: "LiveHouse \u96F6\u8DDD\u79BB\u73B0\u573A", description: "\u8FD1\u573A\u9F13\u70B9\u77AC\u6001\u51B2\u51FB + \u6E29\u6696\u821E\u53F0\u67D3\u8272\uFF0C\u4EFF\u4F5B\u7AD9\u5728\u7B2C\u4E00\u6392\u542C\u4E50\u961F\u6F14\u73B0\u573A", category: "environment", eqGains: [1.8, 2, 0.8, -0.5, 0.2, 0.9, 1.1, 0.8, 0.8, 0.8], preampDB: 0, bassPunch: 0.34, detailExciter: 0.18, transientClarity: 0.32, tubeWarmth: 0.28, stereoWidth: 1.22, spatialMode: "wide", spatialDepth: 0.3, reverbKind: "livehouse", reverbWetMix: 0.18 }, { id: "builtin.genre_pop", name: "\u6D41\u884C Pop", description: "\u67D4\u548C\u5FAE\u5FAE\u7B11\u66F2\u7EBF\uFF0C\u8282\u594F\u660E\u5FEB\u3001\u4EBA\u58F0\u8D34\u8033\u8010\u542C", category: "genre", eqGains: [1.2, 1.5, 0.4, -0.5, 0.1, 0.8, 1, 0.7, 1, 1.2], preampDB: 0, bassPunch: 0.18, detailExciter: 0.2, transientClarity: 0.18, tubeWarmth: 0.12, stereoWidth: 1.12, spatialMode: "wide", spatialDepth: 0.18, reverbKind: "none", reverbWetMix: 0 }, { id: "builtin.genre_rock", name: "\u6447\u6EDA Rock", description: "\u5F3A\u5316\u7535\u5409\u4ED6\u4E2D\u9AD8\u9891\u51B2\u52B2\u4E0E\u5E95\u9F13\u5F39\u6027\uFF0C\u63A7\u5236\u6BDB\u523A\u611F", category: "genre", eqGains: [2, 2.2, 0.8, -0.8, 0.2, 1, 1.6, 1.4, 1.2, 1], preampDB: 0, bassPunch: 0.32, detailExciter: 0.2, transientClarity: 0.3, tubeWarmth: 0.26, stereoWidth: 1.18, spatialMode: "wide", spatialDepth: 0.2, reverbKind: "none", reverbWetMix: 0 }, { id: "builtin.genre_edm", name: "\u7535\u5B50 EDM", description: "\u7D27\u81F4 Sub-Bass \u4E0B\u6F5C + \u5408\u6210\u5668\u5BBD\u5E7F\u58F0\u573A\u4E0E\u6E05\u6670\u9AD8\u9891", category: "genre", eqGains: [3.4, 3, 1.2, -0.8, -0.5, 0.3, 0.8, 1.2, 1.8, 2.2], preampDB: 0, bassPunch: 0.52, detailExciter: 0.32, transientClarity: 0.28, tubeWarmth: 0.1, stereoWidth: 1.4, spatialMode: "surround3d", spatialDepth: 0.4, reverbKind: "none", reverbWetMix: 0 }, { id: "builtin.genre_folk", name: "\u6C11\u8C23 Folk", description: "\u7A81\u51FA\u6728\u5409\u4ED6\u62E8\u5F26\u8D28\u611F\u4E0E\u81EA\u7136\u4EBA\u58F0\u547C\u5438\u611F", category: "genre", eqGains: [0.3, 0.8, 0.6, 0.1, 0.4, 1.1, 1.3, 0.9, 1.2, 1], preampDB: 0, bassPunch: 0.08, detailExciter: 0.22, transientClarity: 0.2, tubeWarmth: 0.24, stereoWidth: 1.12, spatialMode: "wide", spatialDepth: 0.14, reverbKind: "studio", reverbWetMix: 0.1 }, { id: "builtin.genre_classical", name: "\u53E4\u5178 Classical", description: "\u4FDD\u7559\u5B8C\u6574\u81EA\u7136\u52A8\u6001\uFF0C\u5F26\u4E50\u4E1D\u6ED1\u3001\u58F0\u573A\u5C42\u6B21\u5206\u660E", category: "genre", eqGains: [0.6, 0.5, 0, -0.3, 0, 0.3, 0.6, 0.8, 1.1, 1.3], preampDB: 0, bassPunch: 0.04, detailExciter: 0.18, transientClarity: 0.16, tubeWarmth: 0.08, stereoWidth: 1.24, spatialMode: "wide", spatialDepth: 0.26, reverbKind: "hall", reverbWetMix: 0.16 }, { id: "builtin.genre_hiphop", name: "\u563B\u54C8 Hip-Hop", description: "808 \u9F13\u70B9\u624E\u5B9E\u6709\u529B\uFF0C\u540C\u65F6\u4FDD\u6301\u4EBA\u58F0\u54AC\u5B57\u6E05\u6670\u5229\u843D", category: "genre", eqGains: [3.4, 2.8, 1, -0.8, 0, 1.1, 1.4, 0.8, 0.9, 1.1], preampDB: 0, bassPunch: 0.48, detailExciter: 0.18, transientClarity: 0.28, tubeWarmth: 0.14, stereoWidth: 1.14, spatialMode: "wide", spatialDepth: 0.16, reverbKind: "none", reverbWetMix: 0 }, { id: "builtin.genre_acg", name: "ACG / \u65E5\u7CFB\u5973\u58F0", description: "\u6E05\u4EAE\u751C\u7F8E\u5973\u58F0\u4E0E\u6E05\u8106\u9AD8\u9891\u4E50\u5668\uFF0C\u4E0D\u95F7\u4E0D\u523A\u8033", category: "genre", eqGains: [0.8, 1, -0.5, -0.9, 0.2, 1.2, 1.6, 1, 1.4, 1.8], preampDB: 0, bassPunch: 0.12, detailExciter: 0.28, transientClarity: 0.22, tubeWarmth: 0.1, stereoWidth: 1.18, spatialMode: "wide", spatialDepth: 0.22, reverbKind: "none", reverbWetMix: 0 }, { id: "builtin.genre_sleep", name: "\u8F7B\u97F3\u4E50 / \u591C\u95F4\u52A9\u7720", description: "\u67D4\u5316\u5C16\u9510\u9AD8\u9891\u5E76\u5E73\u6ED1\u52A8\u6001\uFF0C\u8F7B\u67D4\u8212\u7F13", category: "genre", eqGains: [0.8, 1, 0.6, 0.3, 0, -0.3, -1, -2, -2.8, -3.5], preampDB: 0, bassPunch: 0.06, detailExciter: 0, transientClarity: 0, tubeWarmth: 0.34, stereoWidth: 1.08, spatialMode: "bs2b", spatialDepth: 0.36, reverbKind: "hall", reverbWetMix: 0.12, dynamicsMode: "night_loudness" }], gh = Us.filter((t) => t.featuredQuick), vh = { powerSaveMode: false, fxEnabled: false, eqGains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], preampDB: 0, bassPunch: 0, detailExciter: 0, transientClarity: 0, tubeWarmth: 0, stereoWidth: 1, spatialMode: "off", spatialDepth: 0, reverbKind: "none", reverbWetMix: 0, deviceProfile: "none", dynamicsMode: "off", antiClipping: true, pitchSemitones: 0, fineCents: 0, playbackSpeed: 1, varispeedMode: false, speedCompensation: true, formantTilt: 0, balance: 0 };
function Ci(t) {
  return Math.pow(10, t / 20);
}
function bh(t, s) {
  const a = t.sampleRate, o = { none: { duration: 0.05, decay: 1, preDelay: 0, lpHz: 4e3 }, studio: { duration: 0.38, decay: 3.6, preDelay: 8e-3, lpHz: 4200 }, jazz_club: { duration: 0.78, decay: 3, preDelay: 0.014, lpHz: 3400 }, livehouse: { duration: 0.95, decay: 2.8, preDelay: 0.016, lpHz: 3800 }, hall: { duration: 1.75, decay: 2.5, preDelay: 0.024, lpHz: 3600 }, live: { duration: 2.1, decay: 2.3, preDelay: 0.03, lpHz: 3200 }, cathedral: { duration: 3.2, decay: 2, preDelay: 0.038, lpHz: 2800 } }, u = o[s] || o.hall, f = Math.max(128, Math.floor(a * u.duration)), y = Math.floor(a * u.preDelay), m = t.createBuffer(2, f, a), x = Math.min(0.9, 2 * Math.PI * u.lpHz / a);
  for (let g = 0; g < 2; g++) {
    const p = m.getChannelData(g);
    let v = 0, N = 0, c = g === 0 ? 1234567 : 89101112;
    const h = () => (c = c * 1664525 + 1013904223 >>> 0, c / 4294967295 * 2 - 1);
    for (let b = 0; b < f; b++) {
      if (b < y) {
        p[b] = 0;
        continue;
      }
      const T = (b - y) / (f - y), j = Math.min(1, (b - y) / (a * 0.012)), L = Math.pow(1 - T, u.decay) * j, D = h() * L;
      v += x * (D - v), N += x * (v - N), p[b] = N * 0.36;
    }
  }
  return m;
}
class jh {
  constructor() {
    be(this, "deckA");
    be(this, "deckB");
    be(this, "activeDeck", "A");
    be(this, "ctx", null);
    be(this, "sourceA", null);
    be(this, "sourceB", null);
    be(this, "deckAGain", null);
    be(this, "deckBGain", null);
    be(this, "mixBus", null);
    be(this, "loudnessNormGain", null);
    be(this, "preMasterAnalyser", null);
    be(this, "directGain", null);
    be(this, "dspOutGain", null);
    be(this, "preampNode", null);
    be(this, "eqNodes", []);
    be(this, "airShelfNode", null);
    be(this, "formantNode", null);
    be(this, "speedMudCutNode", null);
    be(this, "speedClarityNode", null);
    be(this, "workletNode", null);
    be(this, "dryGain", null);
    be(this, "wetGain", null);
    be(this, "convolver", null);
    be(this, "reverbSumNode", null);
    be(this, "compressor", null);
    be(this, "compDryGain", null);
    be(this, "compWetGain", null);
    be(this, "analyser", null);
    be(this, "masterGain", null);
    be(this, "irCache", /* @__PURE__ */ new Map());
    be(this, "currentReverbKind", "none");
    be(this, "params", { ...vh });
    be(this, "volume", 0.85);
    be(this, "initialized", false);
    be(this, "initPromise", null);
    be(this, "dspBranchConnected", false);
    be(this, "reverbConnected", false);
    be(this, "compConnected", false);
    be(this, "dspDisconnectTimer", null);
    be(this, "activeElementListeners", /* @__PURE__ */ new Set());
    be(this, "loadGeneration", 0);
    be(this, "smoothStartFade", true);
    be(this, "crossfadeTimer", null);
    be(this, "isCrossfading", false);
    be(this, "standbyLoadedUrl", "");
    be(this, "loudnessNormEnabled", false);
    be(this, "currentLoudnessKey", "");
    be(this, "trackLoudnessCache", /* @__PURE__ */ new Map());
    be(this, "loudnessSamplesSqSum", 0);
    be(this, "loudnessSamplesCount", 0);
    be(this, "loudnessTimer", null);
    be(this, "rmsScratch", null);
    this.deckA = this.createDeckElement(), this.deckB = this.createDeckElement();
  }
  setSmoothStartFade(s) {
    this.smoothStartFade = s;
  }
  createDeckElement() {
    const s = new Audio();
    return s.crossOrigin = "anonymous", s.preload = "auto", s.preservesPitch = true, s.webkitPreservesPitch = true, s;
  }
  get audioEl() {
    return this.activeDeck === "A" ? this.deckA : this.deckB;
  }
  get standbyEl() {
    return this.activeDeck === "A" ? this.deckB : this.deckA;
  }
  get activeGainNode() {
    return this.activeDeck === "A" ? this.deckAGain : this.deckBGain;
  }
  get standbyGainNode() {
    return this.activeDeck === "A" ? this.deckBGain : this.deckAGain;
  }
  async selectAudioOutput(s) {
    await this.ensureInitialized();
    const a = this.ctx;
    if (!(a != null && a.setSinkId)) throw new Error("\u5F53\u524D\u7CFB\u7EDF\u4E0D\u652F\u6301\u5207\u6362\u97F3\u9891\u8F93\u51FA");
    await a.setSinkId(s);
  }
  getAudioElement() {
    return this.audioEl;
  }
  getAllAudioElements() {
    return [this.deckA, this.deckB];
  }
  isActiveElement(s) {
    return s === this.audioEl;
  }
  onActiveElementChange(s) {
    return this.activeElementListeners.add(s), () => this.activeElementListeners.delete(s);
  }
  isHealthyForResume() {
    const s = this.audioEl;
    return !(!s.src || s.error || s.networkState === HTMLMediaElement.NETWORK_NO_SOURCE || s.readyState < 1);
  }
  getCrossfading() {
    return this.isCrossfading;
  }
  async ensureInitialized() {
    if (this.initialized) {
      this.ctx && this.ctx.state === "suspended" && await this.ctx.resume().catch(() => {
      });
      return;
    }
    return this.initPromise ? this.initPromise : (this.initPromise = (async () => {
      const s = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "playback" });
      this.ctx = s;
      let a = false;
      try {
        await s.audioWorklet.addModule("./studio-dsp-processor.js"), a = true;
      } catch (u) {
        console.warn("[StudioEngine] AudioWorklet load fallback:", u);
      }
      this.deckA.volume = 1, this.deckB.volume = 1, this.sourceA = s.createMediaElementSource(this.deckA), this.sourceB = s.createMediaElementSource(this.deckB), this.deckAGain = s.createGain(), this.deckAGain.gain.value = this.activeDeck === "A" ? 1 : 0, this.deckBGain = s.createGain(), this.deckBGain.gain.value = this.activeDeck === "B" ? 1 : 0, this.mixBus = s.createGain(), this.mixBus.gain.value = 1, this.sourceA.connect(this.deckAGain), this.sourceB.connect(this.deckBGain), this.deckAGain.connect(this.mixBus), this.deckBGain.connect(this.mixBus), this.preMasterAnalyser = s.createAnalyser(), this.preMasterAnalyser.fftSize = 1024, this.mixBus.connect(this.preMasterAnalyser), this.loudnessNormGain = s.createGain(), this.loudnessNormGain.gain.value = 1, this.mixBus.connect(this.loudnessNormGain), this.directGain = s.createGain(), this.directGain.gain.value = 1, this.dspOutGain = s.createGain(), this.dspOutGain.gain.value = 0, this.preampNode = s.createGain(), this.eqNodes = qa.map((u, f) => {
        const y = s.createBiquadFilter();
        return y.type = f === 0 ? "lowshelf" : f === qa.length - 1 ? "highshelf" : "peaking", y.frequency.value = u, y.Q.value = 0.95, y.gain.value = 0, y;
      }), this.airShelfNode = s.createBiquadFilter(), this.airShelfNode.type = "highshelf", this.airShelfNode.frequency.value = 10500, this.airShelfNode.gain.value = 0, this.formantNode = s.createBiquadFilter(), this.formantNode.type = "peaking", this.formantNode.frequency.value = 2400, this.formantNode.Q.value = 0.85, this.formantNode.gain.value = 0, this.speedMudCutNode = s.createBiquadFilter(), this.speedMudCutNode.type = "peaking", this.speedMudCutNode.frequency.value = 210, this.speedMudCutNode.Q.value = 0.85, this.speedMudCutNode.gain.value = 0, this.speedClarityNode = s.createBiquadFilter(), this.speedClarityNode.type = "peaking", this.speedClarityNode.frequency.value = 3400, this.speedClarityNode.Q.value = 0.78, this.speedClarityNode.gain.value = 0, a && (this.workletNode = new AudioWorkletNode(s, "studio-dsp-processor", { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2] })), this.dryGain = s.createGain(), this.dryGain.gain.value = 1, this.wetGain = s.createGain(), this.wetGain.gain.value = 0, this.convolver = s.createConvolver(), this.reverbSumNode = s.createGain(), this.compressor = s.createDynamicsCompressor(), this.compressor.threshold.value = 0, this.compressor.knee.value = 0, this.compressor.ratio.value = 1, this.compDryGain = s.createGain(), this.compDryGain.gain.value = 1, this.compWetGain = s.createGain(), this.compWetGain.gain.value = 0, this.analyser = s.createAnalyser(), this.analyser.fftSize = 256, this.analyser.smoothingTimeConstant = 0.8, this.masterGain = s.createGain(), this.masterGain.gain.value = this.volume, this.loudnessNormGain.connect(this.directGain), this.directGain.connect(this.analyser);
      let o = this.preampNode;
      for (const u of this.eqNodes) o.connect(u), o = u;
      o.connect(this.airShelfNode), o = this.airShelfNode, o.connect(this.formantNode), o = this.formantNode, o.connect(this.speedMudCutNode), o = this.speedMudCutNode, o.connect(this.speedClarityNode), o = this.speedClarityNode, o.connect(this.dryGain), this.dryGain.connect(this.reverbSumNode), this.wetGain.connect(this.reverbSumNode), this.reverbSumNode.connect(this.compDryGain), this.compWetGain.connect(this.workletNode || this.dspOutGain), this.compDryGain.connect(this.workletNode || this.dspOutGain), this.workletNode && this.workletNode.connect(this.dspOutGain), this.dspOutGain.connect(this.analyser), this.analyser.connect(this.masterGain), this.masterGain.connect(s.destination), this.initialized = true, this.applyParams(this.params);
    })(), this.initPromise);
  }
  setVolume(s) {
    this.volume = Math.max(0, Math.min(1, s)), this.masterGain && this.ctx ? (this.deckA.volume !== 1 && (this.deckA.volume = 1), this.deckB.volume !== 1 && (this.deckB.volume = 1), this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02)) : (this.deckA.volume = this.volume, this.deckB.volume = this.volume);
  }
  setLoudnessNormEnabled(s) {
    if (this.loudnessNormEnabled = s, !s) {
      this.loudnessTimer && (clearInterval(this.loudnessTimer), this.loudnessTimer = null), this.loudnessNormGain && this.ctx && this.loudnessNormGain.gain.setTargetAtTime(1, this.ctx.currentTime, 0.12);
      return;
    }
    this.applyCachedLoudnessForCurrentTrack(), this.ensureLoudnessLoop();
  }
  setCurrentTrackLoudnessKey(s) {
    this.currentLoudnessKey = s, this.loudnessSamplesSqSum = 0, this.loudnessSamplesCount = 0, this.loudnessNormEnabled ? (this.applyCachedLoudnessForCurrentTrack(), this.ensureLoudnessLoop()) : this.loudnessNormGain && this.ctx && this.loudnessNormGain.gain.setTargetAtTime(1, this.ctx.currentTime, 0.08);
  }
  applyCachedLoudnessForCurrentTrack() {
    if (!this.loudnessNormGain || !this.ctx) return;
    const s = this.currentLoudnessKey ? this.trackLoudnessCache.get(this.currentLoudnessKey) : void 0, a = s != null ? _a(s) : 1;
    this.loudnessNormGain.gain.setTargetAtTime(a, this.ctx.currentTime, 0.18);
  }
  getInstantRmsDb() {
    if (!this.preMasterAnalyser) return -96;
    const s = this.preMasterAnalyser.fftSize;
    (!this.rmsScratch || this.rmsScratch.length !== s) && (this.rmsScratch = new Float32Array(s)), this.preMasterAnalyser.getFloatTimeDomainData(this.rmsScratch);
    let a = 0;
    for (let u = 0; u < s; u++) {
      const f = this.rmsScratch[u];
      a += f * f;
    }
    const o = Math.sqrt(a / s);
    return o > 1e-6 ? 20 * Math.log10(o) : -96;
  }
  ensureLoudnessLoop() {
    this.loudnessTimer || !this.loudnessNormEnabled || (this.loudnessTimer = setInterval(() => {
      if (!this.loudnessNormEnabled || !this.ctx || !this.loudnessNormGain || this.audioEl.paused || this.isCrossfading) return;
      const s = this.getInstantRmsDb();
      if (s < -40) return;
      const a = Math.pow(10, s / 10);
      if (this.loudnessSamplesSqSum += a, this.loudnessSamplesCount++, this.loudnessSamplesCount >= 4) {
        const o = 10 * Math.log10(this.loudnessSamplesSqSum / this.loudnessSamplesCount);
        if (this.currentLoudnessKey && (this.trackLoudnessCache.set(this.currentLoudnessKey, o), this.trackLoudnessCache.size > 300)) {
          const f = this.trackLoudnessCache.keys().next().value;
          f && this.trackLoudnessCache.delete(f);
        }
        const u = _a(o);
        this.loudnessNormGain.gain.setTargetAtTime(u, this.ctx.currentTime, 0.85);
      }
    }, 320));
  }
  cancelCrossfade() {
    var s, a, o, u;
    if (this.crossfadeTimer != null && (clearTimeout(this.crossfadeTimer), this.crossfadeTimer = null), this.isCrossfading && (this.isCrossfading = false, this.standbyEl.pause(), this.ctx)) {
      const f = this.ctx.currentTime;
      (s = this.activeGainNode) == null || s.gain.cancelScheduledValues(f), (a = this.standbyGainNode) == null || a.gain.cancelScheduledValues(f), (o = this.activeGainNode) == null || o.gain.setValueAtTime(1, f), (u = this.standbyGainNode) == null || u.gain.setValueAtTime(0, f);
    }
  }
  async preloadStandbyDeck(s, a = 0) {
    if (!s) return false;
    await this.ensureInitialized();
    const o = this.standbyEl;
    return this.standbyLoadedUrl === s && o.readyState >= 2 && !o.error ? true : (this.standbyLoadedUrl = s, o.pause(), o.src = s, this.applyRateToElement(o, this.params), o.load(), await new Promise((u) => {
      let f = false;
      const y = (v) => {
        f || (f = true, clearTimeout(p), o.removeEventListener("canplay", x), o.removeEventListener("loadedmetadata", m), o.removeEventListener("error", g), u(v));
      }, m = () => {
        if (a > 0.2 && Number.isFinite(o.duration) && a < o.duration - 2) try {
          o.currentTime = a;
        } catch {
        }
      }, x = () => {
        m(), y(true);
      }, g = () => y(false), p = setTimeout(() => y(o.readyState >= 1 && !o.error), 9e3);
      o.addEventListener("loadedmetadata", m, { once: true }), o.addEventListener("canplay", x, { once: true }), o.addEventListener("error", g, { once: true });
    }));
  }
  async crossfadeToStandby(s, a = "equalPower", o, u = () => true) {
    if (await this.ensureInitialized(), !u() || !this.ctx || !this.activeGainNode || !this.standbyGainNode) return false;
    const f = this.audioEl, y = this.standbyEl, m = this.activeGainNode, x = this.standbyGainNode;
    if (!y.src || y.error) return false;
    this.cancelCrossfade(), this.isCrossfading = true;
    const g = this.ctx.currentTime;
    m.gain.cancelScheduledValues(g), x.gain.cancelScheduledValues(g), m.gain.setValueAtTime(1, g), x.gain.setValueAtTime(0, g), this.applyRateToElement(y, this.params);
    try {
      await y.play();
    } catch {
      return this.isCrossfading = false, false;
    }
    if (!this.isCrossfading || !u()) return this.standbyEl === y && this.cancelCrossfade(), false;
    this.activeDeck = this.activeDeck === "A" ? "B" : "A", this.standbyLoadedUrl = "";
    for (const b of this.activeElementListeners) try {
      b(this.audioEl);
    } catch {
    }
    o == null || o();
    const p = Math.max(1.2, Math.min(14, s)), v = 128, N = new Float32Array(v), c = new Float32Array(v);
    for (let b = 0; b < v; b++) {
      const [T, j] = rh(b / (v - 1), a);
      N[b] = T, c[b] = j;
    }
    const h = this.ctx.currentTime;
    return m.gain.cancelScheduledValues(h), x.gain.cancelScheduledValues(h), m.gain.setValueCurveAtTime(N, h, p), x.gain.setValueCurveAtTime(c, h, p), this.crossfadeTimer = setTimeout(() => {
      if (this.crossfadeTimer = null, !!this.isCrossfading) {
        if (this.isCrossfading = false, this.ctx) {
          const b = this.ctx.currentTime;
          m.gain.cancelScheduledValues(b), x.gain.cancelScheduledValues(b), m.gain.setValueAtTime(0, b), x.gain.setValueAtTime(1, b);
        }
        f.pause();
        try {
          f.currentTime = 0;
        } catch {
        }
      }
    }, Math.round(p * 1e3) + 80), true;
  }
  applyRateToElement(s, a) {
    const o = this.computeEffectivePlaybackRate(a);
    Math.abs(s.playbackRate - o) > 5e-4 && (s.playbackRate = o);
    const u = a.powerSaveMode ? true : !a.varispeedMode;
    s.preservesPitch = u, s.webkitPreservesPitch = u;
  }
  computeEffectivePlaybackRate(s) {
    if (s.powerSaveMode) return 1;
    const a = Math.max(0.5, Math.min(2, s.playbackSpeed || 1));
    if (!s.varispeedMode) return a;
    const o = (s.pitchSemitones || 0) + (s.fineCents || 0) / 100, u = Math.pow(2, o / 12);
    return Math.max(0.5, Math.min(2, a * u));
  }
  resetPlayback() {
    ++this.loadGeneration, this.cancelCrossfade();
    for (const s of [this.deckA, this.deckB]) s.pause(), s.hasAttribute("src") && (s.removeAttribute("src"), s.load());
    this.standbyLoadedUrl = "";
  }
  async loadAndPlay(s, a = 0) {
    var m, x, g, p;
    const o = ++this.loadGeneration, u = () => {
      if (o !== this.loadGeneration) throw new Error("\u5DF2\u5207\u6362\u6B4C\u66F2");
    };
    if (await this.ensureInitialized(), u(), this.cancelCrossfade(), this.ctx) {
      this.ctx.state === "suspended" && await this.ctx.resume().catch(() => {
      }), u();
      const v = this.ctx.currentTime;
      (m = this.activeGainNode) == null || m.gain.cancelScheduledValues(v), (x = this.standbyGainNode) == null || x.gain.cancelScheduledValues(v), (g = this.activeGainNode) == null || g.gain.setValueAtTime(1, v), (p = this.standbyGainNode) == null || p.gain.setValueAtTime(0, v);
    }
    this.standbyEl.pause(), this.standbyLoadedUrl = "";
    const f = this.audioEl;
    f.pause(), f.src = s, this.applyRateToElement(f, this.params), f.load();
    const y = Number.isFinite(a) && a > 0.35 ? a : 0;
    if (y > 0 && await new Promise((v) => {
      let N = false;
      const c = () => {
        N || (N = true, clearTimeout(T), f.removeEventListener("loadedmetadata", h), f.removeEventListener("canplay", h), f.removeEventListener("error", b), v());
      }, h = () => {
        if (o !== this.loadGeneration) {
          c();
          return;
        }
        if (Number.isFinite(f.duration) && f.duration > 1) {
          const j = Math.max(0, Math.min(y, f.duration - 1));
          try {
            f.currentTime = j;
          } catch {
          }
        } else try {
          f.currentTime = y;
        } catch {
        }
        c();
      }, b = () => c(), T = setTimeout(c, 1e4);
      f.addEventListener("loadedmetadata", h, { once: true }), f.addEventListener("canplay", h, { once: true }), f.addEventListener("error", b, { once: true });
    }), u(), this.smoothStartFade && !this.isCrossfading && this.ctx && this.activeGainNode) {
      const v = this.ctx.currentTime;
      this.activeGainNode.gain.cancelScheduledValues(v), this.activeGainNode.gain.setValueAtTime(1e-3, v), this.activeGainNode.gain.linearRampToValueAtTime(1, v + 0.024);
    }
    if (await f.play(), u(), y > 0 && f.currentTime < y - 1.5) {
      const v = Number.isFinite(f.duration) && f.duration > 1 ? Math.max(0, Math.min(y, f.duration - 1)) : y;
      try {
        f.currentTime = v;
      } catch {
      }
    }
  }
  async play() {
    if (await this.ensureInitialized(), this.audioEl.error) throw new Error(`Audio element in error state (code=${this.audioEl.error.code})`);
    if (this.smoothStartFade && !this.isCrossfading && this.ctx && this.activeGainNode) {
      const s = this.ctx.currentTime;
      this.activeGainNode.gain.cancelScheduledValues(s), this.activeGainNode.gain.setValueAtTime(1e-3, s), this.activeGainNode.gain.linearRampToValueAtTime(1, s + 0.022);
    }
    await this.audioEl.play();
  }
  pause() {
    this.cancelCrossfade(), this.audioEl.pause();
  }
  seek(s) {
    if (!Number.isFinite(s) || s < 0 || !this.audioEl.src || this.audioEl.readyState < 1) return;
    const a = Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0 ? Math.min(s, this.audioEl.duration) : s;
    try {
      this.audioEl.currentTime = a;
    } catch {
    }
  }
  applyParams(s) {
    var I, n, i, l, r, w, S, P, k, A, R, F, q;
    this.params = { ...this.params, ...s };
    const a = this.params;
    this.applyRateToElement(this.deckA, a), this.applyRateToElement(this.deckB, a);
    const o = this.computeEffectivePlaybackRate(a);
    if (!this.initialized || !this.ctx) return;
    const u = this.ctx.currentTime, f = !a.powerSaveMode && a.fxEnabled, y = Hi.find(($) => $.id === a.deviceProfile) || Hi[0];
    let m = 0;
    for (let $ = 0; $ < this.eqNodes.length; $++) {
      const V = f ? Math.max(-12, Math.min(12, (a.eqGains[$] || 0) + (y.eqDelta[$] || 0))) : 0;
      V > m && (m = V), this.eqNodes[$].gain.setTargetAtTime(V, u, 0.025);
    }
    const x = o - 1;
    let g = 0, p = 0, v = 0, N = 0;
    if (!a.powerSaveMode && a.speedCompensation !== false) {
      if (x < -0.01) {
        const $ = Math.min(1, Math.abs(x) / 0.25);
        p = -2.2 * $, v = (a.varispeedMode ? 2.4 : 1.7) * $, g = (a.varispeedMode ? 2.2 : 1.4) * $;
      } else if (x > 0.01) {
        const $ = Math.min(1, x / 0.35);
        p = 1.1 * $, v = -1.3 * $;
      }
      !a.varispeedMode && Math.abs(a.pitchSemitones || 0) >= 1 && (N = Math.max(-2, Math.min(2, -(a.pitchSemitones || 0) * 0.28)));
    }
    (I = this.speedMudCutNode) == null || I.gain.setTargetAtTime(p, u, 0.03), (n = this.speedClarityNode) == null || n.gain.setTargetAtTime(v, u, 0.03);
    const c = Math.min(3.8, (f ? Math.min(3, (a.detailExciter || 0) * 2.8) : 0) + g);
    (i = this.airShelfNode) == null || i.gain.setTargetAtTime(c, u, 0.025);
    const h = a.powerSaveMode ? 0 : (a.formantTilt || 0) * 0.75 + N;
    (l = this.formantNode) == null || l.gain.setTargetAtTime(h, u, 0.025);
    const b = Math.max(0, m - 3.5) * 0.38, T = f ? Math.max(-8, Math.min(8, -b + (a.preampDB || 0))) : 0;
    (r = this.preampNode) == null || r.gain.setTargetAtTime(Ci(T), u, 0.025);
    const j = a.powerSaveMode || a.varispeedMode ? 0 : a.pitchSemitones, L = a.powerSaveMode || a.varispeedMode ? 0 : a.fineCents, D = !a.powerSaveMode && (f || Math.abs(j || 0) > 5e-3 || Math.abs(L || 0) > 0.5 || Math.abs(h) > 0.05 || Math.abs(p) > 0.05 || Math.abs(v) > 0.05 || Math.abs(c) > 0.05 || Math.abs(a.balance || 0) > 5e-3);
    if (this.dspDisconnectTimer && (clearTimeout(this.dspDisconnectTimer), this.dspDisconnectTimer = null), D && !this.dspBranchConnected && this.loudnessNormGain && this.preampNode) {
      try {
        this.loudnessNormGain.connect(this.preampNode);
      } catch {
      }
      this.dspBranchConnected = true;
    }
    if ((w = this.directGain) == null || w.gain.setTargetAtTime(D ? 0 : 1, u, 0.015), (S = this.dspOutGain) == null || S.gain.setTargetAtTime(D ? 1 : 0, u, 0.015), !D && this.dspBranchConnected && this.loudnessNormGain && this.preampNode && (this.dspDisconnectTimer = setTimeout(() => {
      if (this.dspDisconnectTimer = null, !(!this.dspBranchConnected || !this.loudnessNormGain || !this.preampNode)) {
        try {
          this.loudnessNormGain.disconnect(this.preampNode);
        } catch {
        }
        this.dspBranchConnected = false;
      }
    }, 90)), this.workletNode) {
      const $ = f && a.spatialMode !== "off" ? a.spatialMode : f && y.crossfeed ? "bs2b" : "off", V = f && a.spatialMode !== "off" ? a.spatialDepth : f && y.crossfeed ? 0.42 : 0;
      this.workletNode.port.postMessage({ bypass: !D, fxEnabled: f, pitchSemitones: j, fineCents: L, stereoWidth: f ? Math.min(1.65, (a.stereoWidth || 1) + y.stereoWidthBoost) : 1, tubeWarmth: f ? a.tubeWarmth : 0, bassPunch: f ? Math.min(0.85, (a.bassPunch || 0) + y.bassBoost) : 0, transientClarity: f ? a.transientClarity : 0, spatialMode: $, spatialDepth: V, antiClipping: a.antiClipping, balance: a.balance });
    }
    if (D && f && a.reverbKind !== "none" && a.reverbWetMix > 5e-3 && this.convolver && this.speedClarityNode && this.wetGain) {
      if (this.currentReverbKind !== a.reverbKind) {
        let V = this.irCache.get(a.reverbKind);
        V || (V = bh(this.ctx, a.reverbKind), this.irCache.set(a.reverbKind, V)), this.convolver.buffer = V, this.currentReverbKind = a.reverbKind;
      }
      if (!this.reverbConnected) try {
        this.speedClarityNode.connect(this.convolver), this.convolver.connect(this.wetGain), this.reverbConnected = true;
      } catch {
      }
      const $ = Math.min(0.34, a.reverbWetMix * 0.56);
      this.wetGain.gain.setTargetAtTime($, u, 0.04), (P = this.dryGain) == null || P.gain.setTargetAtTime(1, u, 0.04);
    } else if ((k = this.wetGain) == null || k.gain.setTargetAtTime(0, u, 0.04), (A = this.dryGain) == null || A.gain.setTargetAtTime(1, u, 0.04), this.reverbConnected && this.speedClarityNode && this.convolver && this.wetGain) {
      try {
        this.speedClarityNode.disconnect(this.convolver);
      } catch {
      }
      try {
        this.convolver.disconnect(this.wetGain);
      } catch {
      }
      this.reverbConnected = false;
    }
    if (this.compressor && this.reverbSumNode && this.compWetGain) {
      if (D && f && (a.dynamicsMode === "smart_loudness" || a.dynamicsMode === "night_loudness")) {
        if (!this.compConnected) try {
          this.reverbSumNode.connect(this.compressor), this.compressor.connect(this.compWetGain), this.compConnected = true;
        } catch {
        }
        a.dynamicsMode === "smart_loudness" ? (this.compressor.threshold.setTargetAtTime(-16, u, 0.03), this.compressor.knee.setTargetAtTime(18, u, 0.03), this.compressor.ratio.setTargetAtTime(2.4, u, 0.03), this.compressor.attack.setTargetAtTime(0.012, u, 0.03), this.compressor.release.setTargetAtTime(0.22, u, 0.03), (R = this.compDryGain) == null || R.gain.setTargetAtTime(0, u, 0.025), this.compWetGain.gain.setTargetAtTime(Ci(1.8), u, 0.025)) : (this.compressor.threshold.setTargetAtTime(-22, u, 0.03), this.compressor.knee.setTargetAtTime(22, u, 0.03), this.compressor.ratio.setTargetAtTime(3.4, u, 0.03), this.compressor.attack.setTargetAtTime(0.01, u, 0.03), this.compressor.release.setTargetAtTime(0.26, u, 0.03), (F = this.compDryGain) == null || F.gain.setTargetAtTime(0, u, 0.025), this.compWetGain.gain.setTargetAtTime(Ci(2.8), u, 0.025));
      } else if ((q = this.compDryGain) == null || q.gain.setTargetAtTime(1, u, 0.025), this.compWetGain.gain.setTargetAtTime(0, u, 0.025), this.compConnected) {
        try {
          this.reverbSumNode.disconnect(this.compressor);
        } catch {
        }
        try {
          this.compressor.disconnect(this.compWetGain);
        } catch {
        }
        this.compConnected = false;
      }
    }
  }
  getFrequencyData(s) {
    return this.analyser ? (this.analyser.getByteFrequencyData(s), true) : false;
  }
  updateMediaSession(s) {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: s.title,
      artist: s.artist,
      album: s.album || "Coda Studio",
      artwork: s.artwork ? [{ src: s.artwork, sizes: "512x512" }] : [],
    });
    navigator.mediaSession.setActionHandler("play", s.onPlay);
    navigator.mediaSession.setActionHandler("pause", s.onPause);
    navigator.mediaSession.setActionHandler("previoustrack", s.onPrev);
    navigator.mediaSession.setActionHandler("nexttrack", s.onNext);
    navigator.mediaSession.setActionHandler("seekto", (a) => {
      a.seekTime != null && s.onSeekTo(a.seekTime);
    });
    const livePos = () => {
      try {
        const val = typeof s.getPosition === "function" ? s.getPosition() : s.position;
        return Number.isFinite(val) && val >= 0 ? val : 0;
      } catch {
        return Number.isFinite(s.position) && s.position >= 0 ? s.position : 0;
      }
    };
    try {
      navigator.mediaSession.setActionHandler("seekbackward", (a) => {
        const off = a.seekOffset || 10;
        s.onSeekTo(Math.max(0, livePos() - off));
      });
      navigator.mediaSession.setActionHandler("seekforward", (a) => {
        const off = a.seekOffset || 10;
        const pos = livePos();
        const max = Number.isFinite(s.duration) && s.duration > 0 ? s.duration : pos + off;
        s.onSeekTo(Math.min(max, pos + off));
      });
    } catch {}
    navigator.mediaSession.playbackState = s.isPlaying ? "playing" : "paused";
    if (Number.isFinite(s.duration) && s.duration > 0 && typeof navigator.mediaSession.setPositionState === "function") {
      try {
        navigator.mediaSession.setPositionState({
          duration: s.duration,
          playbackRate: Number.isFinite(s.playbackRate) && s.playbackRate > 0 ? s.playbackRate : 1,
          position: Math.min(Math.max(Number(s.position) || 0, 0), s.duration),
        });
      } catch {}
    }
  }
}
const ve = new jh(), ai = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"], kh = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], wh = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
function Ua(t, s) {
  let a = 0, o = 0;
  for (let x = 0; x < 12; x++) a += t[x], o += s[x];
  a /= 12, o /= 12;
  let u = 0, f = 0, y = 0;
  for (let x = 0; x < 12; x++) {
    const g = t[x] - a, p = s[x] - o;
    u += g * p, f += g * g, y += p * p;
  }
  const m = Math.sqrt(f * y);
  return m > 1e-9 ? u / m : 0;
}
function Sh(t, s) {
  const a = Math.max(128, Math.round(s / 100)), o = a * 2, u = Math.floor((t.length - o) / a);
  if (u < 200) return 120;
  const f = new Float32Array(u);
  let y = 0;
  for (let c = 0; c < u; c++) {
    const h = c * a;
    let b = 0;
    for (let j = 0; j < o; j++) {
      const L = t[h + j];
      b += L * L;
    }
    const T = Math.sqrt(b / o);
    f[c] = Math.max(0, T - y), y = T * 0.85 + y * 0.15;
  }
  const m = s / a, x = Math.floor(m * 60 / 185), g = Math.ceil(m * 60 / 68);
  let p = Math.round(m * 60 / 120), v = -1;
  for (let c = x; c <= g && c < u / 2; c++) {
    let h = 0;
    const b = u - c;
    for (let D = 0; D < b; D++) h += f[D] * f[D + c];
    const T = m * 60 / c, j = 1 - 0.08 * Math.pow((T - 118) / 60, 2), L = h / b * Math.max(0.7, j);
    L > v && (v = L, p = c);
  }
  let N = Math.round(m * 60 / p);
  return N < 68 && (N *= 2), N > 185 && (N = Math.round(N / 2)), Math.max(60, Math.min(200, N));
}
function Mh(t, s) {
  const a = new Array(12).fill(0), o = Math.min(4096, t.length), u = Math.max(o, Math.floor((t.length - o) / 24)), f = [];
  for (let h = 36; h <= 83; h++) {
    const b = 440 * Math.pow(2, (h - 69) / 12);
    b < s * 0.45 && f.push({ pc: h % 12, omega: 2 * Math.PI * b / s });
  }
  const y = s > 24e3 ? 2 : 1, m = s / y, x = Math.floor(o / y), g = f.map((h) => ({ pc: h.pc, coeff: 2 * Math.cos(2 * Math.PI * (h.omega * s / (2 * Math.PI)) / m) })), p = new Float64Array(x), v = new Float64Array(x);
  for (let h = 0; h < x; h++) p[h] = 0.5 - 0.5 * Math.cos(2 * Math.PI * h / x);
  for (let h = 0; h + o <= t.length; h += u) {
    for (let b = 0; b < x; b++) v[b] = t[h + b * y] * p[b];
    for (const b of g) {
      let T = 0, j = 0, L = 0;
      const D = b.coeff;
      for (let I = 0; I < x; I++) T = v[I] + D * j - L, L = j, j = T;
      const E = j * j + L * L - D * j * L;
      E > 0 && (a[b.pc] += Math.sqrt(E));
    }
  }
  let N = "C \u5927\u8C03", c = -2;
  for (let h = 0; h < 12; h++) {
    const b = new Array(12);
    for (let L = 0; L < 12; L++) b[L] = a[(h + L) % 12];
    const T = Ua(b, kh);
    T > c && (c = T, N = `${ai[h]} \u5927\u8C03`);
    const j = Ua(b, wh);
    j > c && (c = j, N = `${ai[h]} \u5C0F\u8C03`);
  }
  return { keyName: N, confidence: Math.max(0, Math.min(1, (c + 1) / 2)) };
}
async function Ch(t, s) {
  try {
    const a = await fetch(t, { headers: { Range: "bytes=0-1800000" }, signal: s ? AbortSignal.any([s, AbortSignal.timeout(12e3)]) : AbortSignal.timeout(12e3) });
    if (!a.ok && a.status !== 206) return null;
    const o = await a.arrayBuffer();
    if (s != null && s.aborted || o.byteLength < 8192) return null;
    const u = new (window.AudioContext || window.webkitAudioContext)();
    try {
      const f = await u.decodeAudioData(o);
      if (s != null && s.aborted) return null;
      const y = f.sampleRate, m = f.getChannelData(0), x = f.numberOfChannels > 1 ? f.getChannelData(1) : m, g = Math.min(Math.floor(y * 8), Math.max(0, m.length - y * 15)), p = Math.min(m.length - g, Math.floor(y * 26));
      if (p < y * 4) return null;
      const v = new Float32Array(p);
      for (let T = 0; T < p; T++) v[T] = 0.5 * (m[g + T] + x[g + T]);
      const N = Sh(v, y), { keyName: c, confidence: h } = Mh(v, y), b = f.duration >= 25 ? dh(m, y, f.duration) : null;
      return { bpm: N, keyName: c, confidence: h, energyChorus: b };
    } finally {
      await u.close().catch(() => {
      });
    }
  } catch {
    return null;
  }
}
function Nh(t, s) {
  if (!s) return t;
  const a = t.split(" ");
  if (a.length < 2) return t;
  const o = ai.indexOf(a[0]);
  if (o < 0) return t;
  const u = ((o + Math.round(s)) % 12 + 12) % 12;
  return `${ai[u]} ${a.slice(1).join(" ")}`;
}
function Vi(t) {
  const s = (t || "#fa243c").replace("#", "").trim(), a = s.length === 3 ? s.split("").map((u) => u + u).join("") : s.padEnd(6, "0").slice(0, 6), o = parseInt(a, 16);
  return Number.isNaN(o) ? { r: 250, g: 36, b: 60 } : { r: o >> 16 & 255, g: o >> 8 & 255, b: o & 255 };
}
function Gi(t, s, a) {
  const o = (u) => Math.max(0, Math.min(255, Math.round(u)));
  return "#" + [o(t), o(s), o(a)].map((u) => u.toString(16).padStart(2, "0")).join("");
}
function qn(t, s, a) {
  const o = (t % 360 + 360) % 360, u = Math.max(0, Math.min(1, s)), f = Math.max(0, Math.min(1, a)), y = (1 - Math.abs(2 * f - 1)) * u, m = y * (1 - Math.abs(o / 60 % 2 - 1)), x = f - y / 2;
  let g = 0, p = 0, v = 0;
  return o < 60 ? [g, p, v] = [y, m, 0] : o < 120 ? [g, p, v] = [m, y, 0] : o < 180 ? [g, p, v] = [0, y, m] : o < 240 ? [g, p, v] = [0, m, y] : o < 300 ? [g, p, v] = [m, 0, y] : [g, p, v] = [y, 0, m], { r: Math.round((g + x) * 255), g: Math.round((p + x) * 255), b: Math.round((v + x) * 255) };
}
function Ha(t, s, a) {
  const o = t / 255, u = s / 255, f = a / 255, y = Math.max(o, u, f), m = Math.min(o, u, f), x = y - m, g = (y + m) / 2;
  let p = 0, v = 0;
  return x !== 0 && (v = x / (1 - Math.abs(2 * g - 1)), y === o ? p = 60 * ((u - f) / x % 6) : y === u ? p = 60 * ((f - o) / x + 2) : p = 60 * ((o - u) / x + 4), p < 0 && (p += 360)), { h: p, s: v, l: g };
}
function Ni(t) {
  const { r: s, g: a, b: o } = Vi(t), u = Gi(s, a, o), f = document.documentElement;
  f.style.setProperty("--accent", u), f.style.setProperty("--accent-rgb", `${s}, ${a}, ${o}`), f.style.setProperty("--accent-soft", `rgba(${s}, ${a}, ${o}, 0.18)`), f.style.setProperty("--accent-mid", `rgba(${s}, ${a}, ${o}, 0.34)`), f.style.setProperty("--accent-glow", `rgba(${s}, ${a}, ${o}, 0.42)`), f.style.setProperty("--accent-border", `rgba(${s}, ${a}, ${o}, 0.62)`);
}
const Th = [{ name: "\u7EEF\u7EA2", hex: "#fa243c" }, { name: "\u661F\u6D77\u84DD", hex: "#3b82f6" }, { name: "\u6781\u5149\u7D2B", hex: "#8b5cf6" }, { name: "\u7FE1\u7FE0\u7EFF", hex: "#10b981" }, { name: "\u7425\u73C0\u6A59", hex: "#f59e0b" }, { name: "\u6A31\u82B1\u7C89", hex: "#ec4899" }, { name: "\u6674\u7A7A\u9752", hex: "#06b6d4" }, { name: "\u843D\u65E5\u73CA\u745A", hex: "#f97316" }], Wn = { primary: "rgb(28, 62, 102)", secondary: "rgb(52, 42, 84)", deep: "rgb(14, 18, 28)" }, Va = /* @__PURE__ */ new Map();
async function Ti(t) {
  if (!t) return Wn;
  const s = Va.get(t);
  return s || await new Promise((a) => {
    const o = new Image();
    o.crossOrigin = "anonymous", o.onload = () => {
      try {
        const f = document.createElement("canvas");
        f.width = 24, f.height = 24;
        const y = f.getContext("2d");
        if (!y) return a(Wn);
        y.drawImage(o, 0, 0, 24, 24);
        const m = y.getImageData(0, 0, 24, 24).data;
        let x = 30, g = 60, p = 100, v = -1, N = 60, c = 45, h = 85, b = -1, T = 0, j = 0, L = 0, D = 0;
        for (let n = 0; n < m.length; n += 4) {
          const i = m[n], l = m[n + 1], r = m[n + 2];
          T += i, j += l, L += r, D++;
          const w = Math.max(i, l, r), S = Math.min(i, l, r), P = w > 0 ? (w - S) / w : 0, k = (0.299 * i + 0.587 * l + 0.114 * r) / 255;
          if (k < 0.12 || k > 0.88) continue;
          const A = P * 1.5 + (1 - Math.abs(k - 0.45));
          A > v ? (v = A, x = i, g = l, p = r) : Math.abs(i - x) + Math.abs(l - g) + Math.abs(r - p) > 90 && A > b && (b = A, N = i, c = l, h = r);
        }
        D > 0 && (T = Math.round(T / D * 0.35), j = Math.round(j / D * 0.35), L = Math.round(L / D * 0.35));
        const E = (n, i = 0.72) => Math.max(18, Math.min(185, Math.round(n * i))), I = { primary: `rgb(${E(x)}, ${E(g)}, ${E(p)})`, secondary: `rgb(${E(N, 0.65)}, ${E(c, 0.65)}, ${E(h, 0.65)})`, deep: `rgb(${Math.max(12, T)}, ${Math.max(14, j)}, ${Math.max(20, L)})` };
        Va.set(t, I), a(I);
      } catch {
        a(Wn);
      }
    }, o.onerror = () => a(Wn), o.src = t;
  });
}
const Jn = ["chorus", "eq", "tuning", "similar", "lyricCard", "comments", "queue", "lyrics"];
function $e(t, s) {
  var y, m, x, g;
  const a = Array.isArray(t.artists) ? t.artists.map((p) => typeof p == "string" ? p : (p == null ? void 0 : p.name) || "").filter(Boolean).join(" / ") : typeof t.artists == "string" ? t.artists : "", o = Array.isArray(t.artists) && ((y = t.artists[0]) != null && y.id) ? String(t.artists[0].id) : t.artistId ? String(t.artistId) : void 0, u = typeof t.album == "string" ? t.album : ((m = t.album) == null ? void 0 : m.name) || "", f = typeof t.album == "object" && ((x = t.album) != null && x.id) ? String(t.album.id) : t.albumId ? String(t.albumId) : void 0;
  return { id: String(t.id), source: s, title: String(t.title || "\u672A\u77E5\u6B4C\u66F2"), artists: a || "\u672A\u77E5\u6B4C\u624B", artistId: o, album: u, albumId: f, coverUrl: t.coverUrl || void 0, durationMs: typeof t.durationMs == "number" ? t.durationMs : void 0, fee: typeof t.fee == "number" ? t.fee : void 0, kind: t.kind === "cloud" ? "cloud" : void 0, year: typeof t.year == "string" ? t.year : typeof t.year == "number" ? String(t.year) : void 0, trackNumber: typeof t.trackNumber == "string" || typeof t.trackNumber == "number" ? String(t.trackNumber) : void 0, composer: typeof t.composer == "string" ? t.composer : void 0, lyricist: typeof t.lyricist == "string" ? t.lyricist : void 0, isrc: typeof t.isrc == "string" ? t.isrc : typeof ((g = t.data) == null ? void 0 : g.isrc) == "string" ? t.data.isrc : void 0, data: t.data };
}
function ut(t, s) {
  return { id: String(t.id), source: s, title: String(t.title || "\u672A\u547D\u540D\u6B4C\u5355"), coverUrl: t.coverUrl || void 0, trackCount: typeof t.trackCount == "number" ? t.trackCount : void 0, playCount: typeof t.playCount == "number" ? t.playCount : void 0, copywriter: t.copywriter, subtitle: t.subtitle || t.copywriter, creatorName: t.creatorName, description: t.description, type: t.type, isLiked: t.isLiked, isOwned: t.isOwned, data: t.data };
}
function Xe(t) {
  if (!Number.isFinite(t) || t < 0) return "0:00";
  const s = Math.floor(t / 60), a = Math.floor(t % 60);
  return `${s}:${String(a).padStart(2, "0")}`;
}
function ir(t) {
  return t ? t >= 1e8 ? `${(t / 1e8).toFixed(1)}\u4EBF` : t >= 1e4 ? `${(t / 1e4).toFixed(1)}\u4E07` : String(t) : "";
}
function $s(t) {
  return t && { jymaster: "\u8D85\u6E05\u6BCD\u5E26", master: "\u8D85\u6E05\u6BCD\u5E26", sky: "\u6C89\u6D78\u5168\u666F\u58F0", atmos_plus: "\u81FB\u54C1\u5168\u666F\u58F0", atmos: "\u5168\u666F\u58F0", jyeffect: "\u9AD8\u6E05\u81FB\u97F3", hires: "Hi-Res", flac24bit: "Hi-Res 24bit", lossless: "\u65E0\u635F FLAC", flac: "\u65E0\u635F FLAC", exhigh: "\u6781\u9AD8 320k", "320k": "\u6781\u9AD8 320k", higher: "\u8F83\u9AD8 192k", standard: "\u6807\u51C6 128k", "128k": "\u6807\u51C6 128k", unknown: "\u672A\u77E5\u97F3\u8D28" }[t.toLowerCase()] || t || "\u672A\u77E5\u97F3\u8D28";
}
let ar = 1;
function an(t) {
  return t.queueItemId ? t : { ...t, queueItemId: `qi_${Date.now().toString(36)}_${ar++}` };
}
function Un(t) {
  const s = /* @__PURE__ */ new Set();
  let a = false;
  for (const o of t) {
    if (!o.queueItemId || s.has(o.queueItemId)) {
      a = true;
      break;
    }
    s.add(o.queueItemId);
  }
  return a ? (s.clear(), t.map((o) => {
    if (o.queueItemId && !s.has(o.queueItemId)) return s.add(o.queueItemId), o;
    const u = `qi_${Date.now().toString(36)}_${ar++}`;
    return s.add(u), { ...o, queueItemId: u };
  })) : t;
}
function $t(t) {
  return t ? `${t.userId || ""}|${t.nickname || ""}|${t.savedAt || 0}` : "";
}
function Ph(t, s) {
  const a = (o) => o.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
  return `${a(t)}::${a(s)}`;
}
function ma(t, s, a, o) {
  const u = new Set(a.map((g) => g.id)), f = /* @__PURE__ */ new Set(), y = /* @__PURE__ */ new Map(), m = [], x = (g, p) => {
    var T;
    const v = `${g.source}:${g.id}`;
    if (f.has(v)) {
      const j = m.find((L) => `${L.source}:${L.id}` === v);
      j && p && !((T = j.extraSources) != null && T.includes(p)) && (j.extraSources = [...j.extraSources || [j.source], p]);
      return;
    }
    f.add(v);
    const N = Ph(g.title, g.artists), c = y.get(N), h = c && (!c.durationMs || !g.durationMs || Math.abs(c.durationMs - g.durationMs) <= 4500);
    if (c && h) {
      const j = new Set(c.extraSources || [c.source]);
      j.add(p), c.extraSources = Array.from(j);
      return;
    }
    const b = { ...g, extraSources: [p] };
    y.set(N, b), m.push(b);
  };
  for (const [g, p] of Object.entries(s || {})) if (!(!u.has(g) || !o[g]) && p.accountKey === $t(o[g])) for (const v of p.tracks) x(v, g);
  for (const g of t) x(g, "coda");
  return m;
}
const zs = new uh(), Ht = { pitchSemitones: 0, fineCents: 0, playbackSpeed: 1, varispeedMode: false, speedCompensation: true, formantTilt: 0, balance: 0 }, Pi = { fxEnabled: false, selectedPresetId: null, eqGains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], preampDB: 0, bassPunch: 0, detailExciter: 0, transientClarity: 0, tubeWarmth: 0, stereoWidth: 1, spatialMode: "off", spatialDepth: 0, reverbKind: "none", reverbWetMix: 0, deviceProfile: "none", dynamicsMode: "off", antiClipping: true, tuning: { ...Ht }, rememberPerTrackTuning: true, abLoopStart: null, abLoopEnd: null, metronomeEnabled: false, metronomeSignature: "4/4", metronomeVolume: 0.35, currentTheory: null, isAnalyzingTheory: false, customEqPresets: [], customTuningPresets: [], perTrackTuning: {} };
let Ah = 1, Ga = false, Ka = false, gs = null;
function Qa(t) {
  gs = t;
}
let os = null, pt = 0, Es;
function on() {
  return Es == null || Es.abort(), Es = void 0, ++pt;
}
let rs = null, Ai = 0, Ya = null, Xa = null, Za = -1, ln = 0;
function vt() {
  ++ln, ei = "", cn = "", dn = null, Ki = "";
}
let Ye = false, Lt = 0, Wt = 0, Ut = 0, Hn = "", Vn = false, Ja = null, ei = "", cn = "", dn = null, Ki = "";
const Ls = /* @__PURE__ */ new Map(), Is = /* @__PURE__ */ new Map(), zi = /* @__PURE__ */ new Map();
function Ct(t, s) {
  const a = (t.get(s) || 0) + 1;
  return t.set(s, a), a;
}
function bt(t, s) {
  ve.applyParams({ powerSaveMode: s, fxEnabled: t.fxEnabled, eqGains: t.eqGains, preampDB: t.preampDB, bassPunch: t.bassPunch, detailExciter: t.detailExciter, transientClarity: t.transientClarity, tubeWarmth: t.tubeWarmth, stereoWidth: t.stereoWidth, spatialMode: t.spatialMode, spatialDepth: t.spatialDepth, reverbKind: t.reverbKind, reverbWetMix: t.reverbWetMix, deviceProfile: t.deviceProfile, dynamicsMode: t.dynamicsMode, antiClipping: t.antiClipping, pitchSemitones: t.tuning.pitchSemitones, fineCents: t.tuning.fineCents, playbackSpeed: t.tuning.playbackSpeed, varispeedMode: !!t.tuning.varispeedMode, speedCompensation: t.tuning.speedCompensation !== false, formantTilt: t.tuning.formantTilt, balance: t.tuning.balance });
}
function Te(t) {
  return `${t.source}:${t.id}`;
}
const eo = /* @__PURE__ */ new WeakMap();
function ls(t, s) {
  var o;
  let a = eo.get(t);
  if (!a) {
    a = /* @__PURE__ */ new Map();
    for (const u of t) {
      if (!u || u.id == null) continue;
      let f = a.get(u.source);
      f || a.set(u.source, f = /* @__PURE__ */ new Set()), f.add(u.id);
    }
    eo.set(t, a);
  }
  return !s || s.id == null ? false : ((o = a.get(s.source)) == null ? void 0 : o.has(s.id)) ?? false;
}
let to, Gn = [];
function fa(t) {
  const s = t.playHistory;
  return to !== s && ((s.length !== Gn.length || s.some((a, o) => a.track !== Gn[o])) && (Gn = s.map((a) => a.track)), to = s), Gn;
}
const d = nr((t, s) => {
  const a = () => {
    const n = s();
    return { settings: { activeSourceId: n.activeSourceId, desiredQuality: n.desiredQuality, audioSourceMode: n.audioSourceMode, preferSpatialAudio: n.preferSpatialAudio, powerSaveMode: n.powerSaveMode, youtube: n.youtube, layoutMode: n.layoutMode, automixEnabled: n.automixEnabled, automixAutoTransition: n.automixAutoTransition, automixSmartOrder: n.automixSmartOrder, automixLoudnessNorm: n.automixLoudnessNorm, automixCrossfadeSec: n.automixCrossfadeSec, automixFadeCurve: n.automixFadeCurve, smoothStartFade: n.smoothStartFade, enhancedLyricGlow: n.enhancedLyricGlow, lyricsVisualMode: n.lyricsVisualMode, foliaLyricsStyle: n.foliaLyricsStyle, foliaStageMode: n.foliaStageMode, foliaBackgroundMode: n.foliaBackgroundMode, foliaImmersiveAutoHideSec: n.foliaImmersiveAutoHideSec, lyricsFontScale: n.lyricsFontScale, cloudOriginalOnly: n.cloudOriginalOnly, autoWriteDownloadTags: n.autoWriteDownloadTags, playbackCacheEnabled: n.playbackCacheEnabled, playbackCacheMaxMB: n.playbackCacheMaxMB, motionCover: n.motionCover, desktopLyricsLines: n.desktopLyricsLines, desktopLyricsFontSize: n.desktopLyricsFontSize, desktopLyricsColor: n.desktopLyricsColor, desktopLyricsFollowAccent: n.desktopLyricsFollowAccent, desktopLyricsShowTranslation: n.desktopLyricsShowTranslation, desktopLyricsOpacity: n.desktopLyricsOpacity, themeMode: n.themeMode, accentColor: n.accentColor, wallpaperPath: n.wallpaperPath, wallpaperKind: n.wallpaperKind, wallpaperOpacity: n.wallpaperOpacity, wallpaperBlur: n.wallpaperBlur, nowPlayingBgStyle: n.nowPlayingBgStyle, nowPlayingBgOpacity: n.nowPlayingBgOpacity, nowPlayingBgBlur: n.nowPlayingBgBlur, heartbeatIntensity: n.heartbeatIntensity, volume: n.volume, playMode: n.playMode, showDrivingVolumeBar: n.showDrivingVolumeBar, autoResumeOnLaunch: n.autoResumeOnLaunch, autoPlayMode: n.autoPlayMode, preferHighQualityWait: n.preferHighQualityWait, mvEnabled: n.mvEnabled, mvAutoFollowNext: n.mvAutoFollowNext, mvPreferredQuality: n.mvPreferredQuality, mvAudioMode: n.mvAudioMode, mvAspectMode: n.mvAspectMode, mvShowLyrics: n.mvShowLyrics, chorusHighlightStyle: n.chorusHighlightStyle, chorusSurfDurationSec: n.chorusSurfDurationSec, chorusSurfScope: n.chorusSurfScope, customLyricFontFamily: n.customLyricFontFamily, customLyricFontPath: n.customLyricFontPath, customLyricFontName: n.customLyricFontName, playerActionBarItems: n.playerActionBarItems, headphoneAutoPause: n.headphoneAutoPause, headphoneAutoResume: n.headphoneAutoResume, coverTransitionStyle: n.coverTransitionStyle, rippleDurationMs: n.rippleDurationMs, rippleAmplitude: n.rippleAmplitude, rippleFrequency: n.rippleFrequency, roamingConfig: n.roamingConfig }, studioState: { fxEnabled: n.studio.fxEnabled, selectedPresetId: n.studio.selectedPresetId, eqGains: n.studio.eqGains, preampDB: n.studio.preampDB, bassPunch: n.studio.bassPunch, detailExciter: n.studio.detailExciter, transientClarity: n.studio.transientClarity, tubeWarmth: n.studio.tubeWarmth, stereoWidth: n.studio.stereoWidth, spatialMode: n.studio.spatialMode, spatialDepth: n.studio.spatialDepth, reverbKind: n.studio.reverbKind, reverbWetMix: n.studio.reverbWetMix, deviceProfile: n.studio.deviceProfile, dynamicsMode: n.studio.dynamicsMode, antiClipping: n.studio.antiClipping, tuning: n.studio.tuning, rememberPerTrackTuning: n.studio.rememberPerTrackTuning }, perTrackTuning: n.studio.perTrackTuning, perTrackSource: n.perTrackSource, customEqPresets: n.studio.customEqPresets, customTuningPresets: n.studio.customTuningPresets };
  }, o = (n = false) => {
    var i;
    if (rs != null && (window.clearTimeout(rs), rs = null), n) {
      (i = window.codaAPI) == null || i.patchStorage(a());
      return;
    }
    rs = window.setTimeout(() => {
      var l;
      rs = null, (l = window.codaAPI) == null || l.patchStorage(a());
    }, 180);
  };
  let u = null, f = false, y = null, m = null, x = 0, g = 0, p = null;
  const v = (n) => {
    var r;
    const i = Date.now();
    u = { key: Te(n), start: i, wall: performance.now(), pos: s().currentTime };
    const l = [{ track: n, playedAt: i, playedSeconds: 0 }, ...s().playHistory].slice(0, 300);
    t({ playHistory: l }), f = false, (r = window.codaAPI) == null || r.patchStorage({ playHistory: l });
  }, N = (n, i = false) => {
    const l = s();
    if (!u || !l.currentTrack || Te(l.currentTrack) !== u.key) return;
    const r = performance.now(), w = (n.currentTime - u.pos) / (n.playbackRate || 1), S = (r - u.wall) / 1e3;
    if (u.wall = r, u.pos = n.currentTime, n.seeking || w <= 0 || w > S + 0.5 || !l.isPlaying) return;
    const P = l.playHistory.findIndex((R) => R.playedAt === (u == null ? void 0 : u.start) && Te(R.track) === u.key);
    if (P < 0) return;
    const k = l.playHistory.slice(), A = k[P];
    return k[P] = { ...A, playedSeconds: A.playedSeconds + Math.min(S, w) }, f = true, i || t({ playHistory: k }), k;
  }, c = (n = false) => {
    var l, r, w;
    if (!f) return;
    f = false;
    const i = { playHistory: s().playHistory };
    n ? (r = (l = window.codaAPI) == null ? void 0 : l.patchStorageSync) == null || r.call(l, i) : (w = window.codaAPI) == null || w.patchStorage(i);
  }, h = () => {
    var S;
    const n = s(), i = n.currentStreamUrl && !n.isLoadingTrack ? ve.getAudioElement() : null, l = i && i.src && i.readyState >= 1 && Number.isFinite(i.currentTime) ? i.currentTime : n.currentTime, r = i && i.src && Number.isFinite(i.duration) && i.duration > 0 ? i.duration : n.duration || ((S = n.currentTrack) != null && S.durationMs ? n.currentTrack.durationMs / 1e3 : 0), w = n.queue !== Ya || n.currentTrack !== Xa || n.queueIndex !== Za;
    return Ya = n.queue, Xa = n.currentTrack, Za = n.queueIndex, { currentTrack: n.currentTrack, queue: w ? n.queue : void 0, queueIndex: n.queueIndex, currentTime: Number.isFinite(l) && l >= 0 ? l : 0, duration: Number.isFinite(r) && r > 0 ? r : 0, savedAt: Date.now() };
  }, b = (n = false) => {
    if (!window.codaAPI || !s().ready) return;
    Ai = Date.now();
    const i = h();
    if (n && typeof window.codaAPI.savePlaybackSync == "function") try {
      window.codaAPI.savePlaybackSync(i);
    } catch {
    }
    else typeof window.codaAPI.savePlayback == "function" ? window.codaAPI.savePlayback(i) : window.codaAPI.patchStorage({ playbackState: i });
  }, T = () => {
    var n, i;
    if (!(!window.codaAPI || !s().ready)) {
      if (rs != null) {
        window.clearTimeout(rs), rs = null;
        try {
          (i = (n = window.codaAPI).patchStorageSync) == null || i.call(n, a());
        } catch {
        }
      }
      c(true), b(true);
    }
  }, j = () => {
    var A, R, F;
    const n = s();
    if (!n.desktopLyricsEnabled || !window.codaAPI) return;
    const i = ve.getAudioElement(), r = (n.currentStreamUrl && i && i.currentTime || n.currentTime) * 1e3 + n.lyricOffsetMs, w = ((A = n.lyrics) == null ? void 0 : A.lines) || [], S = Mn(w, r), P = S >= 0 ? w[S] : null, k = S >= 0 && S + 1 < w.length ? w[S + 1] : null;
    window.codaAPI.sendDesktopLyricsState({ title: ((R = n.currentTrack) == null ? void 0 : R.title) || "Coda Studio", artist: ((F = n.currentTrack) == null ? void 0 : F.artists) || "", isPlaying: n.isPlaying, playbackRate: (i == null ? void 0 : i.playbackRate) || 1, currentTimeMs: r, sentAtMs: Date.now(), line: P, nextLine: k, locked: n.desktopLyricsLocked, style: { lines: n.desktopLyricsLines, fontSize: n.desktopLyricsFontSize, activeColor: n.desktopLyricsFollowAccent ? n.accentColor : n.desktopLyricsColor, showTranslation: n.desktopLyricsShowTranslation, opacity: n.desktopLyricsOpacity, fontFamily: n.customLyricFontFamily || void 0, fontPath: n.customLyricFontPath || void 0 } });
  }, L = (n) => {
    if (n.queue.length === 0) return -1;
    const cur = n.queue[n.queueIndex];
    return resolveNextTrackIndex({
      queueLength: n.queue.length,
      currentIndex: n.queueIndex,
      mode: n.playMode,
      userInitiated: false,
      lastTrackId: cur ? cur.id : null,
      queue: n.queue,
    });
  }, D = async (n) => {
    var S;
    const i = s();
    if (i.youtubeSession || Vn || !i.currentTrack || !Ye || i.isLoadingTrack) return;
    const l = Te(i.currentTrack);
    if (Hn !== l && (Hn = l, Ut = 0), Ut >= 2) return;
    Ut++, Vn = true;
    const r = Math.max(0, Lt > 0.5 ? Lt - 0.3 : i.currentTime), w = [], isManualLocked = i.preferredSourceMode && i.preferredSourceMode !== "auto";
    if (Ut >= 2) {
      if (isManualLocked) {
        s().toast("\u6240\u9009\u9501\u5B9A\u97F3\u6E90\u6682\u4E0D\u53EF\u7528\uFF0C\u672A\u81EA\u52A8\u5207\u6362"), Ye = false, t({ isPlaying: false, isLoadingTrack: false }), Vn = false;
        return;
      }
      ((S = i.currentResolved) != null && S.providerKey) && w.push(i.currentResolved.providerKey);
    }
    try {
      console.warn(`[PlaybackRecovery] ${n} at ${r.toFixed(1)}s (attempt ${Ut})`), await s().playTrack(i.currentTrack, i.queue, { desiredQuality: i.desiredQuality, preferredMode: Ut === 1 || isManualLocked ? i.preferredSourceMode : "auto", startAtSec: r, excludeProviders: w, bypassCache: true, isRecovery: true });
    } finally {
      Vn = false;
    }
  }, E = (n, i) => {
    const l = s();
    if (!Ye || !l.isPlaying || l.mvOpen) return;
    const r = ln, w = () => r === ln && s().queue === l.queue && s().playMode === l.playMode && s().automixEnabled && s().automixAutoTransition && s().isPlaying && Ye && !s().isLoadingTrack;
    if (!l.automixEnabled || !l.automixAutoTransition || l.playMode === "single" || !l.currentTrack || !Number.isFinite(i) || i < 24 || l.isLoadingTrack || ve.getCrossfading()) return;
    const S = Te(l.currentTrack), P = i - n;
    if (P <= 16 && P > 2 && ei !== S && cn !== S) {
      const F = L(l);
      if (F < 0 || F === l.queueIndex) return;
      const q = l.queue[F];
      if (!q || Vt(q.source)) return;
      cn = S;
      const $ = l.perTrackSource[Te(q)] || "auto";
      window.codaAPI.resolveAudio(q, l.desiredQuality, { preferredMode: $, audioSourceMode: l.audioSourceMode }).then(async (V) => {
        if (!w() || !s().currentTrack || Te(s().currentTrack) !== S) return;
        await ve.preloadStandbyDeck(V.proxyUrl, 0.35) && w() && s().currentTrack && Te(s().currentTrack) === S && (ei = S, dn = { track: q, nextIdx: F, resolved: V });
      }).catch(() => {
      }).finally(() => {
        r === ln && cn === S && (cn = "");
      });
    }
    const k = Math.max(3, Math.min(12, l.automixCrossfadeSec || 6)), A = P <= k + 2 ? ve.getInstantRmsDb() : 0, R = P <= k + 1.8 && A < -34;
    if ((P <= k || R) && P > 0.6 && ei === S && dn && Ki !== S) {
      Ki = S;
      const F = dn;
      if (l.queue[F.nextIdx] !== F.track) {
        vt();
        return;
      }
      dn = null;
      const q = Math.min(k, Math.max(2, P));
      ve.crossfadeToStandby(q, l.automixFadeCurve, () => {
        var U;
        on(), vt();
        const $ = F.track, V = Te($), X = s();
        let B = { ...X.studio, abLoopStart: null, abLoopEnd: null, currentTheory: null, isAnalyzingTheory: !X.powerSaveMode };
        if (X.studio.rememberPerTrackTuning) {
          const ee = X.studio.perTrackTuning[V];
          B.tuning = ee ? { ...Ht, ...ee } : { ...Ht }, bt(B, X.powerSaveMode);
        }
        ve.setCurrentTrackLoudnessKey(V), Hn = V, Ut = 0, Lt = 0, Wt = Date.now(), t({ currentTrack: $, queueIndex: F.nextIdx, currentStreamUrl: F.resolved.proxyUrl, currentResolved: F.resolved, preferredSourceMode: X.perTrackSource[V] || "auto", currentTime: 0, duration: $.durationMs ? $.durationMs / 1e3 : 0, lyrics: null, lyricOffsetMs: 0, isPlaying: true, isLoadingTrack: false, studio: B }), v($), Ti($.coverUrl).then((ee) => {
          s().currentTrack === $ && t({ coverPalette: ee });
        }), (U = window.codaAPI) == null || U.fetchLyrics($, s().lyricsPreferredSource).then((ee) => {
          s().currentTrack === $ && ee && (t({ lyrics: _n(ee) }), j());
        }), s().resyncMediaControls(), j(), b(false);
      }, w).then(($) => {
        !$ && r === ln && vt();
      });
    }
  }, I = () => {
    var r, w;
    if (Ga) return;
    Ga = true, d.subscribe((S, P) => {
      var V, X;
      if (S.youtube.onBack !== P.youtube.onBack && (y = null, m = null), (S.nowPlayingOpen !== P.nowPlayingOpen || ((V = S.youtubeSession) == null ? void 0 : V.token) !== ((X = P.youtubeSession) == null ? void 0 : X.token) || S.youtube.onBack !== P.youtube.onBack) && ++x, !S.youtubeSession || !S.currentTrack) return;
      if (S.drivingModeOpen) {
        S.stopVideo();
        return;
      }
      if (S.nowPlayingOpen) return;
      const k = S.youtubeSession;
      if (!P.nowPlayingOpen && S.youtube.onBack === P.youtube.onBack) return;
      if (S.youtube.onBack === "pause") {
        S.stopVideo();
        return;
      }
      const A = S.currentTrack, R = S.youtube.onBack === "audio";
      if (y = R ? S.queue : null, m = R ? null : S.queue, R) {
        S.isPlaying && k.state === "playing" ? S.playTrack(A, S.queue, { startAtSec: S.currentTime, youtubeView: "audio", preferredMode: S.preferredSourceMode, triedDirect: k.triedDirect }) : S.stopVideo();
        return;
      }
      if (S.youtube.onBack === "original" || !S.isPlaying || k.state !== "playing") return;
      const F = ++x, q = (p == null ? void 0 : p.key) === Te(A) ? p : null, $ = q && ["local", "downloaded", "plugin:" + A.source].includes(q.providerKey || "");
      !$ && k.triedDirect || (async () => {
        var ee;
        const B = $ ? q : await window.codaAPI.resolveAudio(A, S.desiredQuality, { preferredMode: "auto", youtubeDirectOnly: true }), U = s();
        !(B != null && B.proxyUrl) || F !== x || U.nowPlayingOpen || ((ee = U.youtubeSession) == null ? void 0 : ee.token) !== k.token || pt !== k.token || !U.isPlaying || (p = { ...B, key: Te(A) }, await U.playTrack(A, U.queue, { youtubeView: "audio", startAtSec: U.currentTime, preferredMode: "auto" }));
      })().catch(() => {
      });
    }), (w = (r = window.codaAPI) == null ? void 0 : r.onYouTube) == null || w.call(r, (S) => {
      var V, X, B;
      const P = s();
      if (S.token !== ((V = P.youtubeSession) == null ? void 0 : V.token) || !P.currentTrack) return;
      if (S.state === "pip") {
        ++x;
        return;
      }
      if (S.state === "closed" && (m = null), S.state === "back") {
        P.setNowPlayingOpen(false);
        return;
      }
      if (S.token !== pt) {
        S.state === "closed" && (on(), ve.resetPlayback(), Ye = false, t({ youtubeSession: null, isLoadingTrack: false, isPlaying: false, studio: { ...P.studio, isAnalyzingTheory: false } }));
        return;
      }
      const { state: k, token: A } = S, R = P.youtubeSession.state !== k, F = k === "playing", q = S.time ?? P.currentTime, $ = S.time != null && P.isPlaying ? N({ currentTime: q, playbackRate: 1, seeking: false }, true) : void 0;
      S.volume != null && Math.abs(S.volume - P.volume) > 5e-3 && (ve.setVolume(S.volume), t({ volume: S.volume }), o()), Ye = F || k === "loading", Lt = q, Wt = Date.now(), t({ ...$ ? { playHistory: $ } : {}, youtubeSession: k === "closed" ? null : R ? { ...P.youtubeSession, state: k, message: S.message } : P.youtubeSession, isPlaying: F, isLoadingTrack: k === "loading", currentTime: q, duration: S.duration || P.duration }), F && !u && v(P.currentTrack), R && (F || c(), (B = (X = window.codaAPI) == null ? void 0 : X.setAudioPlayingState) == null || B.call(X, F), s().resyncMediaControls(), S.message && k === "closed" && P.toast(S.message)), j(), (R || Date.now() - Ai >= 3500) && b(false), k === "ended" && R && (P.playMode === "single" ? P.playTrack(P.currentTrack, P.queue) : P.nextTrack(true));
    });
    const n = (S) => {
      S.addEventListener("timeupdate", () => {
        if (!ve.isActiveElement(S) || !s().currentStreamUrl || s().isLoadingTrack) return;
        const P = N(S, true), k = S.currentTime || 0, A = Number.isFinite(S.duration) ? S.duration : s().duration;
        Math.abs(k - Lt) > 0.05 && (Lt = k, Wt = Date.now());
        const { abLoopStart: R, abLoopEnd: F } = s().studio;
        if (R != null && F != null && F > R + 0.5 && k >= F) {
          P && t({ playHistory: P }), S.currentTime = R;
          return;
        }
        (P || k !== s().currentTime || A !== s().duration) && t({ currentTime: k, duration: A, ...P ? { playHistory: P } : {} }), j();
        {
          const q = s();
          if (q.chorusSurfEnabled && !q.chorusSurfSkipThisTrack && q.currentChorus && q.isPlaying && A > 20 && (q.chorusSurfScope === "all" || q.isRoamingSession || q.activeTab === "home" || q.activeTab === "explore")) {
            const $ = Math.min(A - 0.3, q.currentChorus.startSec + q.chorusSurfDurationSec);
            if (k >= $ && $ > q.currentChorus.startSec + 4) {
              t({ chorusSurfSkipThisTrack: true }), q.nextTrack(true);
              return;
            }
          }
        }
        E(k, A), Date.now() - Ai >= 3500 && b(false);
        if ("mediaSession" in navigator && typeof navigator.mediaSession.setPositionState === "function" && Number.isFinite(A) && A > 0 && Date.now() - (window.__codaLastMSPos || 0) >= 1000) {
          window.__codaLastMSPos = Date.now();
          try {
            navigator.mediaSession.playbackState = s().isPlaying ? "playing" : "paused";
            navigator.mediaSession.setPositionState({
              duration: A,
              playbackRate: Number(S.playbackRate) > 0 ? Number(S.playbackRate) : 1,
              position: Math.min(Math.max(k, 0), A),
            });
          } catch {}
        }
      }), S.addEventListener("loadedmetadata", () => {
        ve.isActiveElement(S) && (!s().currentStreamUrl || s().isLoadingTrack || Number.isFinite(S.duration) && (t({ duration: S.duration }), s().resyncMediaControls()));
      }), S.addEventListener("play", () => {
        var P, k;
        ve.isActiveElement(S) && (s().isLoadingTrack || !s().currentStreamUrl || (u && (u.wall = performance.now(), u.pos = S.currentTime), Ye = true, Wt = Date.now(), t({ isPlaying: true }), (k = (P = window.codaAPI) == null ? void 0 : P.setAudioPlayingState) == null || k.call(P, true), j(), s().resyncMediaControls()));
      }), S.addEventListener("pause", () => {
        var P, k;
        ve.isActiveElement(S) && (!s().currentStreamUrl || s().isLoadingTrack || !S.paused || (N(S), c(), !S.ended && !S.error && (t({ isPlaying: false }), (k = (P = window.codaAPI) == null ? void 0 : P.setAudioPlayingState) == null || k.call(P, false), j(), b(false), s().resyncMediaControls())));
      }), S.addEventListener("seeked", () => {
        ve.isActiveElement(S) && s().currentStreamUrl && s().resyncMediaControls();
      }), S.addEventListener("error", () => {
        var k;
        if (!ve.isActiveElement(S)) return;
        const P = s();
        P.isLoadingTrack || !P.currentStreamUrl || (t({ isPlaying: false }), Ye && P.currentTrack && D(`audio error code=${((k = S.error) == null ? void 0 : k.code) ?? "unknown"}`));
      }), S.addEventListener("stalled", () => {
        if (!ve.isActiveElement(S)) return;
        const P = s();
        if (Ye && P.currentTrack && P.currentStreamUrl && !P.isLoadingTrack && S.readyState < 3) {
          const k = S.currentTime;
          window.setTimeout(() => {
            ve.isActiveElement(S) && Ye && !S.paused && Math.abs(S.currentTime - k) < 0.05 && D("stream stalled > 4.5s");
          }, 4500);
        }
      }), S.addEventListener("ended", () => {
        var F;
        if (!ve.isActiveElement(S)) return;
        const P = s();
        if (P.isLoadingTrack || !P.currentStreamUrl || !S.ended) return;
        N(S), c();
        const k = (F = P.currentTrack) != null && F.durationMs ? P.currentTrack.durationMs / 1e3 : 0, A = Number.isFinite(S.duration) ? S.duration : 0, R = Math.max(k, A);
        if (Ye && R > 45 && S.currentTime > 4 && S.currentTime < R - 15 && Ut < 1) {
          D(`premature ended at ${S.currentTime.toFixed(1)}s / ${R.toFixed(1)}s`);
          return;
        }
        P.playMode === "single" ? (P.currentTrack && v(P.currentTrack), S.currentTime = 0, S.play().catch(() => {
          D("single-loop replay error");
        })) : P.nextTrack(true);
      });
    }, [i, l] = ve.getAllAudioElements();
    n(i), n(l), Ja == null && (Ja = window.setInterval(() => {
      const S = s();
      if (S.youtubeSession || !Ye || !S.isPlaying || S.isLoadingTrack || !S.currentTrack || Vn) return;
      const P = ve.getAudioElement();
      if (P.paused && !P.ended) {
        (P.error || P.readyState < 1) && D("watchdog detected broken paused element");
        return;
      }
      !P.paused && Date.now() - Wt > 6500 && P.readyState < 3 && D("watchdog detected >6.5s frozen playback");
    }, 2500));
  };
  return { ready: false, activeTab: "home", navHistory: [], detailPlaylist: null, detailAlbum: null, detailArtist: null, nowPlayingOpen: false, drivingModeOpen: false, detailedEqOpen: false, moreTuningOpen: false, queueDrawerOpen: false, isFullscreen: false, themeMode: "dark", layoutMode: "desktop", accentColor: "#fa243c", wallpaperPath: "", wallpaperKind: "none", wallpaperUrl: "", wallpaperOpacity: 45, wallpaperBlur: 6, nowPlayingBgStyle: "fluid", nowPlayingBgOpacity: 85, nowPlayingBgBlur: 50, heartbeatIntensity: 60, activeSourceId: "netease", desiredQuality: "lossless", audioSourceMode: "auto", preferSpatialAudio: false, powerSaveMode: false, smoothStartFade: true, enhancedLyricGlow: true, lyricsVisualMode: "native", foliaLyricsStyle: "diorama", foliaStageMode: "diorama", foliaBackgroundMode: "latent", foliaImmersiveAutoHideSec: 4, lyricsFontScale: 1, cloudOriginalOnly: false, autoWriteDownloadTags: true, playbackCacheEnabled: true, playbackCacheMaxMB: 512, motionCover: wi(), youtube: ki(), videoQueueVisible: true, toggleVideoQueue: () => t((n) => ({ videoQueueVisible: !n.videoQueueVisible })), youtubeSession: null, stopVideo: () => {
    var i, l;
    const n = s().youtubeSession;
    n && (on(), ++x, ve.resetPlayback(), m = null, p = null, Ye = false, window.codaAPI.controlYouTube(n.token, "close"), t({ youtubeSession: null, isPlaying: false, isLoadingTrack: false, studio: { ...s().studio, isAnalyzingTheory: false } }), (l = (i = window.codaAPI) == null ? void 0 : i.setAudioPlayingState) == null || l.call(i, false), c(), j(), b(false));
  }, failVideo: (n, i) => {
    var l, r, w;
    ((l = s().youtubeSession) == null ? void 0 : l.token) === n && (window.codaAPI.controlYouTube(n, "close"), Ye = false, t({ youtubeSession: null, isPlaying: false, isLoadingTrack: false }), (w = (r = window.codaAPI) == null ? void 0 : r.setAudioPlayingState) == null || w.call(r, false), s().toast(i));
  }, setYoutube: (n) => {
    const i = ki({ ...s().youtube, ...n });
    s().youtubeSession && (i.mode === "direct" || i.remember !== s().youtube.remember) && s().stopVideo(), t({ youtube: i }), o(n.detailScale === void 0);
  }, automixEnabled: false, automixAutoTransition: true, automixSmartOrder: true, automixLoudnessNorm: true, automixCrossfadeSec: 6, automixFadeCurve: "equalPower", desktopLyricsEnabled: false, desktopLyricsLocked: false, desktopLyricsLines: 2, desktopLyricsFontSize: 28, desktopLyricsColor: "#fa243c", desktopLyricsFollowAccent: true, desktopLyricsShowTranslation: true, desktopLyricsOpacity: 100, showDrivingVolumeBar: true, autoResumeOnLaunch: false, autoPlayMode: "off", preferHighQualityWait: true, mvEnabled: false, mvAutoFollowNext: true, mvPreferredQuality: "1080", mvAudioMode: "song", mvAspectMode: "cover", mvShowLyrics: true, mvOpen: false, currentChorus: null, chorusHighlightStyle: "red", chorusSurfEnabled: false, chorusSurfDurationSec: 30, chorusSurfScope: "all", chorusSurfSkipThisTrack: false, customLyricFontFamily: "", customLyricFontPath: "", customLyricFontName: "", playerActionBarItems: [...Jn], playerActionBarModalOpen: false, lyricShareModalOpen: false, headphoneAutoPause: false, headphoneAutoResume: true, coverTransitionStyle: "default", rippleDurationMs: 900, rippleAmplitude: 18, rippleFrequency: 16, roamingConfig: { channels: {} }, roamingFeedback: { artistBias: {}, recentPlayedAt: {}, fastSkips: {} }, isRoamingSession: false, importedPlayHistory: {}, subscribedAlbums: {}, subscribedPlaylists: {}, plugins: [], activeSources: [], bundledAvailable: false, lxSources: [], accounts: {}, pluginRepos: [], platformLikedTracks: [], platformLikedBySource: {}, platformCreatedPlaylists: [], platformSubscribedPlaylists: [], platformRecentTracks: [], syncingPlatformLibrary: false, likedTracks: [], localPlaylists: [], playlistPrefs: { order: {}, hidden: {} }, unmatchedTransferTracks: [], transferModal: null, localTracks: [], downloadedTracks: [], activeDownloads: [], scanProgress: null, playHistory: [], recognitionHistory: [], contextMenu: null, exploreSearchQuery: "", currentTrack: null, currentStreamUrl: null, currentResolved: null, preferredSourceMode: "auto", perTrackSource: {}, coverPalette: { primary: "rgb(30, 62, 108)", secondary: "rgb(58, 40, 88)", deep: "rgb(14, 18, 28)" }, queue: [], queueIndex: -1, isPlaying: false, isLoadingTrack: false, currentTime: 0, duration: 0, volume: 0.85, playMode: "sequence", sleepTimerEndAt: null, lyrics: null, lyricsPreferredSource: "auto", lyricOffsetMs: 0, showTranslation: true, showRomaji: false, studio: { ...Pi }, toasts: [], toast: (n) => {
    const i = Ah++;
    t((l) => ({ toasts: [...l.toasts.slice(-3), { id: i, text: n }] })), window.setTimeout(() => {
      t((l) => ({ toasts: l.toasts.filter((r) => r.id !== i) }));
    }, 3200);
  }, init: async () => {
    var de, ye, K, oe, ie, re, le, Q, ce, ue, xe, Se, Ae, je, pe;
    if (I(), !window.codaAPI) {
      t({ ready: true });
      return;
    }
    const [n, i, l] = await Promise.all([window.codaAPI.getAllStorage(), window.codaAPI.listPlugins(), window.codaAPI.listLXSources()]), r = n.settings || {}, w = n.studioState || {}, S = { ...Pi, ...w, tuning: { ...Ht, ...w.tuning || {} }, perTrackTuning: n.perTrackTuning || {}, customEqPresets: _codaValidIdArr(n.customEqPresets), customTuningPresets: _codaValidIdArr(n.customTuningPresets) }, P = _codaValidIdArr(i.sources);
    let k = r.activeSourceId || "netease";
    P.length > 0 && !P.some((Z) => Z.id === k) && (k = P[0].id);
    const A = typeof r.volume == "number" ? r.volume : 0.85;
    ve.setVolume(A), ve.setSmoothStartFade(r.smoothStartFade !== false), bt(S, !!r.powerSaveMode);
    const R = !!r.automixEnabled, F = r.automixLoudnessNorm !== false;
    ve.setLoudnessNormEnabled(R && F);
    const q = r.themeMode === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", q);
    const $ = r.accentColor || "#fa243c";
    Ni($);
    let V = r.wallpaperPath || "", X = r.wallpaperKind || "none", B = "";
    if (V && X !== "none") try {
      const Z = await window.codaAPI.streamWallpaperPath(V);
      Z != null && Z.url ? (B = Z.url, X = Z.kind) : (V = "", X = "none");
    } catch {
      V = "", X = "none";
    }
    const U = n.playbackState, ee = (de = U == null ? void 0 : U.currentTrack) != null && de.id ? U.currentTrack : null, O = Un(Array.isArray(U == null ? void 0 : U.queue) ? U.queue.filter((Z) => Z == null ? void 0 : Z.id) : []);
    let W = typeof (U == null ? void 0 : U.queueIndex) == "number" ? U.queueIndex : -1, te = O;
    if (ee) {
      if (W < 0 || W >= te.length || ((ye = te[W]) == null ? void 0 : ye.id) !== ee.id || ((K = te[W]) == null ? void 0 : K.source) !== ee.source) {
        const Z = te.findIndex((he) => he.id === ee.id && he.source === ee.source);
        Z >= 0 ? W = Z : (te = [an(ee), ...te], W = 0);
      }
    } else W = te.length > 0 ? Math.max(0, Math.min(W, te.length - 1)) : -1;
    const se = typeof (U == null ? void 0 : U.duration) == "number" && Number.isFinite(U.duration) && U.duration > 0 ? U.duration : ee != null && ee.durationMs ? ee.durationMs / 1e3 : 0, J = typeof (U == null ? void 0 : U.currentTime) == "number" && Number.isFinite(U.currentTime) && U.currentTime >= 0 ? U.currentTime : 0, ne = se > 3 && J >= se - 1.5 ? 0 : se > 0 ? Math.min(J, se) : J, _ = n.perTrackSource || {}, me = ee && _[Te(ee)] || "auto";
    if (ee && S.rememberPerTrackTuning) {
      const Z = S.perTrackTuning[Te(ee)];
      Z && (S.tuning = { ...Ht, ...Z }, bt(S, !!r.powerSaveMode));
    }
    Lt = ne, Wt = Date.now(), Ye = false, t({ ready: true, themeMode: q, layoutMode: r.layoutMode === "mac_wide_v2" ? "mac_wide_v2" : r.layoutMode === "ios_landscape" ? "ios_landscape" : "desktop", accentColor: $, wallpaperPath: V, wallpaperKind: X, wallpaperUrl: B, wallpaperOpacity: typeof r.wallpaperOpacity == "number" ? r.wallpaperOpacity : 45, wallpaperBlur: typeof r.wallpaperBlur == "number" ? r.wallpaperBlur : 6, nowPlayingBgStyle: r.nowPlayingBgStyle || "fluid", nowPlayingBgOpacity: typeof r.nowPlayingBgOpacity == "number" ? r.nowPlayingBgOpacity : 85, nowPlayingBgBlur: typeof r.nowPlayingBgBlur == "number" ? r.nowPlayingBgBlur : 50, heartbeatIntensity: typeof r.heartbeatIntensity == "number" ? r.heartbeatIntensity : 60, activeSourceId: k, desiredQuality: r.desiredQuality || "lossless", audioSourceMode: r.audioSourceMode === "official" || r.audioSourceMode === "custom" ? r.audioSourceMode : "auto", preferredSourceMode: me, perTrackSource: _, preferSpatialAudio: !!r.preferSpatialAudio, powerSaveMode: !!r.powerSaveMode, smoothStartFade: r.smoothStartFade !== false, enhancedLyricGlow: r.enhancedLyricGlow !== false, lyricsVisualMode: r.lyricsVisualMode === "folia" ? "folia" : "native", foliaLyricsStyle: resolveFoliaStageMode(r.foliaStageMode || r.foliaLyricsStyle), foliaStageMode: resolveFoliaStageMode(r.foliaStageMode || r.foliaLyricsStyle), foliaBackgroundMode: resolveFoliaBackgroundMode(r.foliaBackgroundMode), foliaImmersiveAutoHideSec: Math.max(2, Math.min(12, Number(r.foliaImmersiveAutoHideSec) || 4)), lyricsFontScale: codaApplyLyricScale(r.lyricsFontScale), cloudOriginalOnly: !!r.cloudOriginalOnly, autoWriteDownloadTags: r.autoWriteDownloadTags !== false, playbackCacheEnabled: r.playbackCacheEnabled !== false, playbackCacheMaxMB: typeof r.playbackCacheMaxMB == "number" ? r.playbackCacheMaxMB : 512, motionCover: wi(r.motionCover), youtube: ki(r.youtube), automixEnabled: R, automixAutoTransition: r.automixAutoTransition !== false, automixSmartOrder: r.automixSmartOrder !== false, automixLoudnessNorm: F, automixCrossfadeSec: typeof r.automixCrossfadeSec == "number" ? r.automixCrossfadeSec : 6, automixFadeCurve: r.automixFadeCurve || "equalPower", desktopLyricsEnabled: !!r.desktopLyricsEnabled, desktopLyricsLocked: !!r.desktopLyricsLocked, desktopLyricsLines: r.desktopLyricsLines === 1 ? 1 : 2, desktopLyricsFontSize: typeof r.desktopLyricsFontSize == "number" ? r.desktopLyricsFontSize : 28, desktopLyricsColor: r.desktopLyricsColor || $, desktopLyricsFollowAccent: r.desktopLyricsFollowAccent !== false, desktopLyricsShowTranslation: r.desktopLyricsShowTranslation !== false, desktopLyricsOpacity: typeof r.desktopLyricsOpacity == "number" ? r.desktopLyricsOpacity : 100, showDrivingVolumeBar: r.showDrivingVolumeBar !== false, autoResumeOnLaunch: codaNormalizeAutoPlay(r.autoPlayMode, !!r.autoResumeOnLaunch) !== "off", autoPlayMode: codaNormalizeAutoPlay(r.autoPlayMode, !!r.autoResumeOnLaunch), preferHighQualityWait: r.preferHighQualityWait !== false, mvEnabled: !!r.mvEnabled, mvAutoFollowNext: r.mvAutoFollowNext !== false, mvPreferredQuality: r.mvPreferredQuality || "1080", mvAudioMode: r.mvAudioMode === "mv" ? "mv" : "song", mvAspectMode: r.mvAspectMode === "contain" ? "contain" : "cover", mvShowLyrics: r.mvShowLyrics !== false, chorusHighlightStyle: r.chorusHighlightStyle || "red", chorusSurfDurationSec: typeof r.chorusSurfDurationSec == "number" ? Math.max(10, Math.min(180, r.chorusSurfDurationSec)) : 30, chorusSurfScope: r.chorusSurfScope === "discover" ? "discover" : "all", customLyricFontFamily: r.customLyricFontFamily || "", customLyricFontPath: r.customLyricFontPath || "", customLyricFontName: r.customLyricFontName || "", playerActionBarItems: Array.isArray(r.playerActionBarItems) && r.playerActionBarItems.length > 0 ? r.playerActionBarItems : [...Jn], headphoneAutoPause: !!r.headphoneAutoPause, headphoneAutoResume: r.headphoneAutoResume !== false, coverTransitionStyle: r.coverTransitionStyle || "default", rippleDurationMs: typeof r.rippleDurationMs == "number" ? r.rippleDurationMs : 900, rippleAmplitude: typeof r.rippleAmplitude == "number" ? r.rippleAmplitude : 18, rippleFrequency: typeof r.rippleFrequency == "number" ? r.rippleFrequency : 16, roamingConfig: (oe = r.roamingConfig) != null && oe.channels ? r.roamingConfig : { channels: {} }, importedPlayHistory: n.importedPlayHistory || {}, subscribedAlbums: n.subscribedAlbums || {}, subscribedPlaylists: n.subscribedPlaylists || {}, volume: A, playMode: r.playMode || "sequence", currentTrack: ee, queue: te, queueIndex: W, currentTime: ne, duration: se, isPlaying: false, currentStreamUrl: null, currentResolved: null, plugins: i.plugins || [], activeSources: P, bundledAvailable: !!i.bundledAvailable, lxSources: _codaValidIdArr(l), accounts: n.accounts || {}, pluginRepos: n.pluginRepos || [], likedTracks: _codaValidIdArr(n.likedTracks), localPlaylists: _codaValidIdArr(n.localPlaylists).map((Z) => ({ ...Z, source: "local", isLocal: true })), playlistPrefs: n.playlistPrefs || { order: {}, hidden: {} }, unmatchedTransferTracks: n.unmatchedTransferTracks || [], localTracks: _codaValidIdArr(n.localTracks), downloadedTracks: _codaValidIdArr(n.downloadedTracks), playHistory: n.playHistory || [], recognitionHistory: n.recognitionHistory || [], studio: S }), r.customLyricFontFamily && r.customLyricFontPath && ((re = (ie = window.codaAPI) == null ? void 0 : ie.readFontDataUrl) == null || re.call(ie, r.customLyricFontPath).then((Z) => {
      if (!Z) return;
      new FontFace(r.customLyricFontFamily, `url("${Z}")`).load().then((Ne) => document.fonts.add(Ne)).catch(() => {
      });
    })), ee && (ve.setCurrentTrackLoudnessKey(Te(ee)), s().resyncMediaControls(), j(), Ti(ee.coverUrl).then((Z) => {
      var he, Ne;
      ((he = s().currentTrack) == null ? void 0 : he.id) === ee.id && ((Ne = s().currentTrack) == null ? void 0 : Ne.source) === ee.source && t({ coverPalette: Z });
    }), (le = window.codaAPI) == null || le.fetchLyrics(ee, s().lyricsPreferredSource).then((Z) => {
      var he, Ne;
      if (((he = s().currentTrack) == null ? void 0 : he.id) === ee.id && ((Ne = s().currentTrack) == null ? void 0 : Ne.source) === ee.source && Z) {
        const Re = _n(Z), Pe = s().duration || (ee.durationMs ? ee.durationMs / 1e3 : 0), Fe = Pe >= 15 ? On({ durationSec: Pe, lyrics: Re, clipDurationSec: s().chorusSurfDurationSec }) : null;
        t({ lyrics: Re, ...Fe ? { currentChorus: Fe } : {} }), j();
      }
    }), codaShouldAutoPlay(codaNormalizeAutoPlay(r.autoPlayMode, !!r.autoResumeOnLaunch), codaReadAutoPlayFlag()) && (codaMarkAutoPlayFlag(), window.setTimeout(() => {
      const Z = s();
      if (Z.autoPlayMode !== "off" && Z.currentTrack && !Z.isPlaying && !Z.isLoadingTrack) {
        Z.playTrack(Z.currentTrack, Z.queue, { startAtSec: ne });
        window.setTimeout(() => {
          const Q2 = s();
          if (Q2.autoPlayMode !== "off" && Q2.currentTrack && !Q2.isPlaying && !Q2.isLoadingTrack) {
            Q2.playTrack(Q2.currentTrack, Q2.queue, { startAtSec: ne });
          }
        }, 4000);
      }
    }, 420))), Ka || (Ka = true, window.addEventListener("beforeunload", T), document.addEventListener("visibilitychange", () => {
      document.hidden && b(false);
    })), window.codaAPI.onControl((Z, codaCtrlVal) => {
      const he = s();
      if (Z === "pluginsReady") {
        he.refreshPluginsAndLX().then(() => {
          s().syncPlatformLibrary(), s().syncAllPlatformLikes();
        });
      } else if (Z === "play") {
        !he.isPlaying && !he.isLoadingTrack && he.togglePlay();
      } else if (Z === "pause") {
        if (he.isLoadingTrack) {
          var codaPs;
          he.youtubeSession ? he.stopVideo() : (on(), Ye = false, ve.resetPlayback(), (codaPs = window.codaAPI) == null || codaPs.setAudioPlayingState == null || codaPs.setAudioPlayingState(false), t({ isLoadingTrack: false, isPlaying: false, studio: { ...he.studio, isAnalyzingTheory: false } }), j(), b(false));
        } else he.isPlaying && he.togglePlay();
      } else if (Z === "toggle" || Z === "togglePlay") {
        he.togglePlay();
      } else if (Z === "seek") {
        const codaSec = Number(codaCtrlVal);
        Number.isFinite(codaSec) && he.seekTo(codaSec);
      } else if (Z === "next") {
        he.nextTrack();
      } else if (Z === "prev") {
        he.prevTrack();
      } else if (Z === "likeLocal" && he.currentTrack) {
        he.toggleLocalLike(he.currentTrack);
      } else if (Z === "toggleDriving") {
        t({ drivingModeOpen: !he.drivingModeOpen });
      } else if (Z === "lyricsFontUp") {
        he.setDesktopLyricsFontSize(he.desktopLyricsFontSize + 2);
      } else if (Z === "lyricsFontDown") {
        he.setDesktopLyricsFontSize(he.desktopLyricsFontSize - 2);
      } else if (Z === "lyricsToggleLines") {
        he.setDesktopLyricsLines(he.desktopLyricsLines === 2 ? 1 : 2);
      } else if (Z === "duck") {
        const duckFactor = Math.max(0.1, Math.min(1, Number(codaCtrlVal) || 0.25));
        if (window.__codaPreDuckVol == null) window.__codaPreDuckVol = ve.volume ?? he.volume;
        ve.setVolume(Math.min(window.__codaPreDuckVol, duckFactor));
      } else if (Z === "unduck") {
        if (window.__codaPreDuckVol != null) {
          ve.setVolume(window.__codaPreDuckVol);
          window.__codaPreDuckVol = null;
        }
      } else if (Z === "resumeAfterInterruption") {
        if (!he.isPlaying && !he.isLoadingTrack && he.currentTrack) {
          const targetVol = window.__codaPreDuckVol != null ? window.__codaPreDuckVol : he.volume;
          window.__codaPreDuckVol = null;
          ve.setVolume(Math.min(targetVol, 0.15));
          he.togglePlay();
          let step = 0;
          const fadeTimer = window.setInterval(() => {
            step += 1;
            const ratio = step / 6;
            ve.setVolume(Math.min(targetVol, 0.15 + (targetVol - 0.15) * ratio));
            if (step >= 6) window.clearInterval(fadeTimer);
          }, 35);
        }
      } else if (Z === "routeChanged") {
        he.resyncMediaControls();
        window.codaAPI?.getSystemVolume?.().then((info) => {
          if (info && typeof info.volume === "number" && !info.isVolumeFixed) {
            window.__codaSysVol = info.volume;
          }
        }).catch(() => {});
      }
    }), (ce = (Q = window.codaAPI).onScanProgress) == null || ce.call(Q, (Z) => t({ scanProgress: Z })), window.codaAPI.onToast((Z) => s().toast(Z)), (xe = (ue = window.codaAPI).onLyricsOptions) == null || xe.call(ue, (Z) => {
      t(Z), Z.desktopLyricsEnabled && j();
    }), window.codaAPI.onDownloadProgress((Z) => {
      Z != null && Z.downloadId && t((he) => {
        const Ne = he.activeDownloads.filter((Pe) => Pe.downloadId !== Z.downloadId);
        if (Z.status === "done") {
          const validTrack = Z.track && typeof Z.track === "object" && Z.track.id != null ? Z.track : null;
          const cleanPrev = _codaValidIdArr(he.downloadedTracks);
          const Pe = validTrack ? [validTrack, ...cleanPrev.filter((Fe) => Fe && Fe.id != null && !(Fe.id === validTrack.id && Fe.source === validTrack.source))] : cleanPrev;
          return { activeDownloads: Ne, downloadedTracks: Pe };
        }
        return Z.status === "error" && window.setTimeout(() => {
          t((Pe) => ({ activeDownloads: Pe.activeDownloads.filter((Fe) => Fe.downloadId !== Z.downloadId) }));
        }, 4e3), { activeDownloads: [{ downloadId: Z.downloadId, track: Z.track, status: Z.status || "downloading", receivedBytes: Z.receivedBytes || 0, totalBytes: Z.totalBytes || 0, percent: Z.percent || 0, speedBps: Z.speedBps || 0, error: Z.error, filePath: Z.filePath }, ...Ne] };
      });
    }), window.codaAPI.onLanSynced(() => {
      s().reloadFromStorage();
    }), (Ae = (Se = window.codaAPI).onFullscreenChange) == null || Ae.call(Se, (Z) => t({ isFullscreen: !!Z })), (pe = (je = window.codaAPI).isFullscreen) == null || pe.call(je).then((Z) => t({ isFullscreen: !!Z })).catch(() => {
    }), s().syncPlatformLibrary(k), s().syncAllPlatformLikes();
  }, setTab: (n) => {
    const i = s(), r = i.activeTab === n ? i.navHistory : [...i.navHistory.slice(-29), { tab: i.activeTab, detailPlaylist: i.detailPlaylist, detailAlbum: i.detailAlbum, detailArtist: i.detailArtist }];
    t({ activeTab: n, navHistory: r, nowPlayingOpen: false, drivingModeOpen: false, mvOpen: false });
  }, goBack: () => {
    const n = s();
    if (n.navHistory.length > 0) {
      const i = n.navHistory[n.navHistory.length - 1];
      t({ activeTab: i.tab, detailPlaylist: i.detailPlaylist, detailAlbum: i.detailAlbum, detailArtist: i.detailArtist, navHistory: n.navHistory.slice(0, -1), nowPlayingOpen: false, drivingModeOpen: false, mvOpen: false });
    } else t({ activeTab: "home", nowPlayingOpen: false, drivingModeOpen: false, mvOpen: false });
  }, openPlaylist: (n) => {
    var w, S;
    const i = s(), r = i.activeTab === "playlist" && ((w = i.detailPlaylist) == null ? void 0 : w.id) === n.id && ((S = i.detailPlaylist) == null ? void 0 : S.source) === n.source ? i.navHistory : [...i.navHistory.slice(-29), { tab: i.activeTab, detailPlaylist: i.detailPlaylist, detailAlbum: i.detailAlbum, detailArtist: i.detailArtist }];
    t({ detailPlaylist: n, activeTab: "playlist", navHistory: r, nowPlayingOpen: false, drivingModeOpen: false, mvOpen: false });
  }, openAlbum: (n) => {
    var w, S;
    const i = s(), r = i.activeTab === "album" && ((w = i.detailAlbum) == null ? void 0 : w.id) === n.id && ((S = i.detailAlbum) == null ? void 0 : S.source) === n.source ? i.navHistory : [...i.navHistory.slice(-29), { tab: i.activeTab, detailPlaylist: i.detailPlaylist, detailAlbum: i.detailAlbum, detailArtist: i.detailArtist }];
    t({ detailAlbum: n, activeTab: "album", navHistory: r, nowPlayingOpen: false, drivingModeOpen: false, mvOpen: false });
  }, openArtist: (n) => {
    var w, S;
    const i = s(), r = i.activeTab === "artist" && ((w = i.detailArtist) == null ? void 0 : w.id) === n.id && ((S = i.detailArtist) == null ? void 0 : S.source) === n.source ? i.navHistory : [...i.navHistory.slice(-29), { tab: i.activeTab, detailPlaylist: i.detailPlaylist, detailAlbum: i.detailAlbum, detailArtist: i.detailArtist }];
    t({ detailArtist: n, activeTab: "artist", navHistory: r, nowPlayingOpen: false, drivingModeOpen: false, mvOpen: false });
  }, navigateToArtistByTrack: async (n) => {
    var r, w;
    const i = ((r = n.artists.split(/[/、,&]/)[0]) == null ? void 0 : r.trim()) || n.artists;
    if (n.artistId) {
      s().openArtist({ id: n.artistId, source: n.source, name: i });
      return;
    }
    const l = n.source === "local" ? s().activeSourceId : n.source;
    try {
      const S = await window.codaAPI.invokePlugin(l, "search@1", "searchArtists", [i, 5, 0]), P = (w = S == null ? void 0 : S.items) == null ? void 0 : w[0];
      if (P != null && P.id) {
        s().openArtist({ id: String(P.id), source: l, name: String(P.name || i), coverUrl: P.coverUrl, songCount: P.songCount, albumCount: P.albumCount });
        return;
      }
    } catch {
    }
    s().toast(`\u672A\u5728\u5F53\u524D\u5E73\u53F0\u627E\u5230\u6B4C\u624B\u300C${i}\u300D\u4E3B\u9875`);
  }, navigateToAlbumByTrack: async (n) => {
    var r, w;
    const i = (r = n.album) == null ? void 0 : r.trim();
    if (!i) {
      s().toast("\u5F53\u524D\u6B4C\u66F2\u6CA1\u6709\u4E13\u8F91\u4FE1\u606F");
      return;
    }
    if (n.albumId) {
      s().openAlbum({ id: n.albumId, source: n.source, title: i, artists: n.artists, coverUrl: n.coverUrl });
      return;
    }
    const l = n.source === "local" ? s().activeSourceId : n.source;
    try {
      const S = await window.codaAPI.invokePlugin(l, "search@1", "searchAlbums", [`${i} ${n.artists}`.trim(), 5, 0]), P = (w = S == null ? void 0 : S.items) == null ? void 0 : w[0];
      if (P != null && P.id) {
        s().openAlbum({ id: String(P.id), source: l, title: String(P.title || i), artists: Array.isArray(P.artists) ? P.artists.map((k) => k.name).join(" / ") : String(P.artists || n.artists), coverUrl: P.coverUrl || n.coverUrl, trackCount: P.trackCount });
        return;
      }
    } catch {
    }
    s().toast(`\u672A\u627E\u5230\u4E13\u8F91\u300C${i}\u300D\u8BE6\u60C5`);
  }, setActiveSourceId: (n) => {
    t({ activeSourceId: n }), o(), s().syncPlatformLibrary(n);
  }, syncPlatformLibrary: async (n) => {
    var V, X, B, U, ee, O, W, te;
    const i = s(), l = n || i.activeSourceId, r = i.activeSources.find((se) => se.id === l), w = i.accounts[l], S = Ct(Ls, l), P = $t(w);
    if (!r || !w || !window.codaAPI) {
      s().activeSourceId === l && t({ platformLikedTracks: [], platformCreatedPlaylists: [], platformSubscribedPlaylists: [], platformRecentTracks: [], syncingPlatformLibrary: false });
      return;
    }
    const k = () => {
      const se = s();
      return Ls.get(l) === S && se.activeSources.some((J) => J.id === l) && $t(se.accounts[l]) === P;
    };
    t({ syncingPlatformLibrary: true });
    const A = ((X = (V = r.capabilities) == null ? void 0 : V["library@1"]) == null ? void 0 : X.members) || [];
    let R = [], F = [], q = [], $ = false;
    try {
      if ((ee = (U = (B = r.capabilities) == null ? void 0 : B["auth@1"]) == null ? void 0 : U.members) != null && ee.includes("restoreSession") && await window.codaAPI.restoreAccount(l).catch(() => {
      }), !k()) return;
      const se = [];
      if (A.includes("getUserPlaylists") && se.push(window.codaAPI.invokePlugin(l, "library@1", "getUserPlaylists", []).then((de) => {
        F = (Array.isArray(de) ? de : []).map((ye) => ut(ye, l));
      }).catch(() => {
        F = [];
      })), A.includes("getLikedSongs") && se.push(window.codaAPI.invokePlugin(l, "library@1", "getLikedSongs", []).then((de) => {
        R = (Array.isArray(de) ? de : []).map((ye) => $e(ye, l));
      }).catch(() => {
        $ = true, R = [];
      })), A.includes("getRecentSongs") && se.push(window.codaAPI.invokePlugin(l, "library@1", "getRecentSongs", [50]).then((de) => {
        q = (Array.isArray(de) ? de : []).map((ye) => ye != null && ye.song ? $e(ye.song, l) : ye != null && ye.id ? $e(ye, l) : null).filter(Boolean);
      }).catch(() => {
        q = [];
      })), await Promise.all(se), !k()) return;
      if (R.length === 0) {
        const de = F.find((ye) => ye.isLiked) || F.find((ye) => /我喜欢|我最爱|默认收藏|Liked/i.test(ye.title));
        if (de && ((te = (W = (O = r.capabilities) == null ? void 0 : O["catalog@1"]) == null ? void 0 : W.members) != null && te.includes("getPlaylistDetail"))) try {
          const ye = await window.codaAPI.invokePlugin(l, "catalog@1", "getPlaylistDetail", [{ id: de.id, title: de.title, coverUrl: de.coverUrl, data: de.data }]);
          if (!k()) return;
          R = ((ye == null ? void 0 : ye.songs) || []).map((K) => $e(K, l)), $ = false;
        } catch {
        }
      }
      if (!k()) return;
      const J = F.filter((de) => !de.isLiked && de.isOwned === true), ne = F.filter((de) => !de.isLiked && de.isOwned !== true), _ = s().platformLikedBySource[l], me = $ && _ && _.accountKey === P ? { ..._, error: "\u672C\u6B21\u5237\u65B0\u5931\u8D25\uFF0C\u5DF2\u4FDD\u7559\u4E0A\u6B21\u540C\u6B65\u6570\u636E" } : { accountKey: P, syncedAt: Date.now(), tracks: R };
      t((de) => ({ platformLikedBySource: { ...de.platformLikedBySource, [l]: me }, ...de.activeSourceId === l ? { platformLikedTracks: me.tracks, platformCreatedPlaylists: J, platformSubscribedPlaylists: ne, platformRecentTracks: q, syncingPlatformLibrary: false } : {} }));
    } catch {
      k() && s().activeSourceId === l && t({ syncingPlatformLibrary: false });
    }
  }, syncAllPlatformLikes: async (n = false) => {
    const i = s();
    if (!window.codaAPI) return;
    const l = i.activeSources.filter((A) => !!i.accounts[A.id]), r = Date.now(), w = l.filter((A) => {
      const R = i.platformLikedBySource[A.id], F = $t(i.accounts[A.id]);
      return !(!n && R && R.accountKey === F && !R.error && r - R.syncedAt < 18e4);
    });
    if (w.length === 0) return;
    const S = 3;
    let P = 0;
    const k = async () => {
      var A, R, F, q, $;
      for (; P < w.length; ) {
        const V = w[P++], X = V.id, B = s().accounts[X], U = $t(B);
        if (!U) continue;
        const ee = Ct(Is, X), O = () => {
          const W = s();
          return Is.get(X) === ee && W.activeSources.some((te) => te.id === X) && $t(W.accounts[X]) === U;
        };
        try {
          const W = ((R = (A = V.capabilities) == null ? void 0 : A["library@1"]) == null ? void 0 : R.members) || [];
          let te = [];
          if (W.includes("getLikedSongs")) {
            const J = await window.codaAPI.invokePlugin(X, "library@1", "getLikedSongs", []);
            if (!O()) continue;
            te = (Array.isArray(J) ? J : []).map((ne) => $e(ne, X));
          }
          if (te.length === 0 && W.includes("getUserPlaylists")) {
            const J = await window.codaAPI.invokePlugin(X, "library@1", "getUserPlaylists", []).catch(() => []);
            if (!O()) continue;
            const ne = (Array.isArray(J) ? J : []).map((me) => ut(me, X)), _ = ne.find((me) => me.isLiked) || ne.find((me) => /我喜欢|我最爱|默认收藏|Liked/i.test(me.title));
            if (_ && (($ = (q = (F = V.capabilities) == null ? void 0 : F["catalog@1"]) == null ? void 0 : q.members) != null && $.includes("getPlaylistDetail"))) {
              const me = await window.codaAPI.invokePlugin(X, "catalog@1", "getPlaylistDetail", [{ id: _.id, title: _.title, coverUrl: _.coverUrl, data: _.data }]);
              if (!O()) continue;
              te = ((me == null ? void 0 : me.songs) || []).map((de) => $e(de, X));
            }
          }
          if (!O()) continue;
          const se = { accountKey: U, syncedAt: Date.now(), tracks: te };
          t((J) => ({ platformLikedBySource: { ...J.platformLikedBySource, [X]: se }, ...J.activeSourceId === X ? { platformLikedTracks: te } : {} }));
        } catch {
          if (!O()) continue;
          t((W) => {
            const te = W.platformLikedBySource[X];
            return te && te.accountKey === U ? { platformLikedBySource: { ...W.platformLikedBySource, [X]: { ...te, error: "\u5237\u65B0\u5931\u8D25\uFF0C\u663E\u793A\u4E0A\u6B21\u7F13\u5B58" } } } : W;
          });
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(S, w.length) }, () => k()));
  }, setNowPlayingOpen: (n) => {
    const i = s();
    if (n && i.youtubeSession) {
      t({ nowPlayingOpen: true, queueDrawerOpen: false, drivingModeOpen: false });
      return;
    }
    if (n && !i.nowPlayingOpen && i.currentTrack && Vt(i.currentTrack.source) && i.youtube.mode !== "direct" && Wi(i.currentTrack)) {
      i.playTrack(i.currentTrack, i.queue, { youtubeView: "video", pauseVideo: !i.isPlaying && !i.isLoadingTrack, startAtSec: i.currentTime, preferredMode: i.preferredSourceMode });
      return;
    }
    t({ nowPlayingOpen: n, queueDrawerOpen: n ? false : i.queueDrawerOpen, ...n ? {} : { mvOpen: false } });
  }, setDrivingModeOpen: (n) => t((i) => ({ drivingModeOpen: n, queueDrawerOpen: n ? false : i.queueDrawerOpen })), setDetailedEqOpen: (n) => t({ detailedEqOpen: n }), setMoreTuningOpen: (n) => t({ moreTuningOpen: n }), setQueueDrawerOpen: (n) => t({ queueDrawerOpen: n }), toggleFullscreen: async () => {
    var i;
    if (!((i = window.codaAPI) != null && i.toggleFullscreen)) return;
    const n = await window.codaAPI.toggleFullscreen();
    t({ isFullscreen: !!n });
  }, setFullscreen: async (n) => {
    var l;
    if (!((l = window.codaAPI) != null && l.setFullscreen)) return;
    const i = await window.codaAPI.setFullscreen(n);
    t({ isFullscreen: !!i });
  }, playTrack: async (n, i, l) => {
    var pe, Z, he, Ne, Re, Pe, Fe, Ce, nt, rt, ot, Y, qe, H;
    gs == null || gs();
    const r = on();
    Ye = true, vt();
    const w = s().youtubeSession;
    ++x;
    const S = s().youtube, P = (l == null ? void 0 : l.preferredMode) ?? (s().perTrackSource[Te(n)] || "auto"), k = (l == null ? void 0 : l.youtubeView) === "audio", A = (l == null ? void 0 : l.youtubeView) === "video", R = Vt(n.source);
    (!R || A || i && i !== s().queue) && (y = null, m = null);
    const F = R && !A && !s().nowPlayingOpen && (!!w || m === s().queue) && (S.onBack === "smart" || S.onBack === "original"), q = k && F && S.onBack === "smart" && !!w;
    g = k ? r : 0;
    const $ = R && (P === "auto" || A), V = $ && !k && S.mode !== "direct" && (A || S.mode === "official" || F && S.onBack === "original" || s().nowPlayingOpen && !(S.savePower && s().powerSaveMode)), X = !!s().currentTrack && Te(s().currentTrack) === Te(n), B = k && (p == null ? void 0 : p.key) === Te(n) ? p : null, U = s().currentStreamUrl;
    p = A && X && U ? { key: Te(n), ...s().currentResolved, proxyUrl: U } : null;
    const ee = () => {
      const { youtube: ae, powerSaveMode: ge } = s();
      return $ && !k && ae.mode !== "direct" && (A || !(ae.mode === "smart" && ae.savePower && ge));
    }, O = !!(w && (q || ee() && S.reuse));
    w && window.codaAPI.controlYouTube(w.token, O ? "hold" : "close"), s().isPlaying && !w && N(ve.getAudioElement()), c(), ve.resetPlayback(), (Z = (pe = window.codaAPI) == null ? void 0 : pe.setAudioPlayingState) == null || Z.call(pe, false);
    const W = s();
    let te = W.queue, se = W.queueIndex;
    const J = !!(i && i.length > 0 && i !== W.queue);
    if (i && i.length > 0) {
      const ae = i === W.queue;
      te = Un(i), ae && te !== W.queue && (y === W.queue && (y = te), m === W.queue && (m = te)), se = n.queueItemId ? te.findIndex((ge) => ge.queueItemId === n.queueItemId) : -1, se < 0 && (se = te.findIndex((ge) => ge.id === n.id && ge.source === n.source)), se < 0 && (te = [an(n), ...te], se = 0), J && W.automixEnabled && W.automixSmartOrder && te.length > 2 && (te = Mi(te, se));
    } else se = n.queueItemId ? te.findIndex((ae) => ae.queueItemId === n.queueItemId) : -1, se < 0 && (se = te.findIndex((ae) => ae.id === n.id && ae.source === n.source)), se < 0 && (te = [...te, an(n)], se = te.length - 1);
    const ne = (!!W.currentStreamUrl || !!(l != null && l.youtubeView)) && ((he = W.currentTrack) == null ? void 0 : he.id) === n.id && ((Ne = W.currentTrack) == null ? void 0 : Ne.source) === n.source && (((l == null ? void 0 : l.startAtSec) ?? 0) > 0 || !!(l != null && l.youtubeView)), isCodaRec = !!(l != null && l.isRecovery), _ = ((Re = W.currentTrack) == null ? void 0 : Re.id) === n.id && ((Pe = W.currentTrack) == null ? void 0 : Pe.source) === n.source && !!W.lyrics;
    let me = W.roamingFeedback;
    if (!ne && !isCodaRec && W.currentTrack && W.currentTime > 0.5) {
      const ae = W.currentTrack, ge = ds(ae), ze = ((Fe = String(ae.artists || "").split(/[/、,&，]/)[0]) == null ? void 0 : Fe.normalize("NFKC").toLowerCase().trim()) || "", Ue = W.duration || (ae.durationMs ? ae.durationMs / 1e3 : 0), Qe = Ue > 10 ? W.currentTime / Ue : 0, Ie = { ...W.roamingFeedback.artistBias }, Je = { ...W.roamingFeedback.recentPlayedAt, [ge]: Date.now() }, yt = { ...W.roamingFeedback.fastSkips };
      W.currentTime >= 90 || Qe >= 0.65 ? ze && (Ie[ze] = (Ie[ze] || 0) + 1.5) : W.currentTime < 18 && Ue > 35 && (ze && (Ie[ze] = (Ie[ze] || 0) - 1.5), yt[ge] = (yt[ge] || 0) + 1), me = { artistBias: Ie, recentPlayedAt: Je, fastSkips: yt };
    }
    ne || (u = null, Hn = Te(n), Ut = 0), Lt = (l == null ? void 0 : l.startAtSec) || 0, Wt = Date.now(), ve.setCurrentTrackLoudnessKey(Te(n));
    let de = { ...W.studio, abLoopStart: ne ? W.studio.abLoopStart : null, abLoopEnd: ne ? W.studio.abLoopEnd : null, currentTheory: ne ? W.studio.currentTheory : null, isAnalyzingTheory: ne ? false : !W.powerSaveMode };
    if (!ne && W.studio.rememberPerTrackTuning) {
      const ae = W.studio.perTrackTuning[Te(n)];
      de.tuning = ae ? { ...Ht, ...ae } : { ...Ht }, bt(de, W.powerSaveMode);
    }
    const ye = (l == null ? void 0 : l.desiredQuality) || W.desiredQuality, K = n.durationMs ? n.durationMs / 1e3 : ne || ((Ce = W.currentTrack) == null ? void 0 : Ce.id) === n.id && ((nt = W.currentTrack) == null ? void 0 : nt.source) === n.source ? W.duration : 0;
    let oe = null, ie = null;
    const re = (ae, ge) => {
      if (r !== pt) return null;
      const ze = s(), Ue = ae ?? (ze.duration || K);
      if (Ue < 15) return null;
      const Qe = On({ durationSec: Ue, official: oe, lyrics: ge !== void 0 ? ge : ze.lyrics, energyPeak: ie, clipDurationSec: ze.chorusSurfDurationSec });
      return t({ currentChorus: Qe }), Qe;
    }, le = ne && W.currentChorus ? W.currentChorus : K >= 15 ? On({ durationSec: K, lyrics: _ ? W.lyrics : null, clipDurationSec: W.chorusSurfDurationSec }) : null, Q = !ne && W.mvOpen && !!(l != null && l.keepMvOpen || W.mvAutoFollowNext), ce = Q && W.mvAudioMode === "mv";
    t({ youtubeSession: O ? w : null, ...A ? { nowPlayingOpen: true, queueDrawerOpen: false, drivingModeOpen: false } : {}, ...!ne && W.mvOpen && !Q ? { mvOpen: false } : {}, currentTrack: n, queue: te, queueIndex: se, isLoadingTrack: !ce, currentStreamUrl: null, currentResolved: null, isPlaying: false, preferredSourceMode: P, currentTime: (l == null ? void 0 : l.startAtSec) || 0, duration: K, lyrics: _ ? W.lyrics : null, lyricOffsetMs: _ ? W.lyricOffsetMs : 0, currentChorus: le, chorusSurfSkipThisTrack: ne ? W.chorusSurfSkipThisTrack : false, roamingFeedback: me, ...J ? { isRoamingSession: false } : {}, studio: de }), b(false), ne || (Ti(n.coverUrl).then((ae) => {
      r === pt && t({ coverPalette: ae });
    }), _ || (rt = window.codaAPI) == null || rt.fetchLyrics(n, s().lyricsPreferredSource).then((ae) => {
      if (r === pt && ae) {
        const ge = _n(ae);
        t({ lyrics: ge }), re(void 0, ge), j();
      }
    }), n.source !== "local" && ((ot = window.codaAPI) != null && ot.getChorus) && window.codaAPI.getChorus({ id: n.id, source: n.source, title: n.title, artists: n.artists }).then((ae) => {
      r === pt && ae && Number.isFinite(ae.startSec) && (oe = ae, re());
    }).catch(() => {
    }));
    const ue = () => {
      var ae;
      !O || !w || ((ae = s().youtubeSession) == null ? void 0 : ae.token) !== w.token || (window.codaAPI.controlYouTube(w.token, "close"), t({ youtubeSession: null }));
    };
    if (ce) {
      ue(), v(n), s().resyncMediaControls(), j(), b(false);
      return;
    }
    const xe = () => {
      const ae = Wi(n);
      if (!ae) throw Error("\u7F3A\u5C11\u6709\u6548\u7684 YouTube \u89C6\u9891\u7F16\u53F7\uFF0C\u8BF7\u91CD\u65B0\u641C\u7D22\u8BE5\u66F2\u76EE");
      const ge = s();
      ve.resetPlayback();
      const ze = { token: r, videoId: ae, music: n.source === "youtube-music", volume: ge.volume, start: (l == null ? void 0 : l.startAtSec) || 0, remember: ge.youtube.remember, reuse: ge.youtube.reuse, autoplay: !(l != null && l.pauseVideo) };
      t({ youtubeSession: { token: r, state: "loading", request: ze, triedDirect: !V }, nowPlayingOpen: !F, queueDrawerOpen: false, drivingModeOpen: false, detailedEqOpen: false, moreTuningOpen: false, contextMenu: null, studio: { ...ge.studio, isAnalyzingTheory: false } });
    }, Se = [...(l == null ? void 0 : l.excludeProviders) || []];
    let Ae = "";
    const je = V ? 0 : q || P !== "auto" ? 1 : 2;
    for (let ae = 0; ae < je; ae++) {
      if (r !== pt || !Ye) return;
      try {
        const ge = ae === 0 && B ? B : await window.codaAPI.resolveAudio(k && X && !n.durationMs ? { ...n, durationMs: Math.round(W.duration * 1e3) } : n, ye, { preferredMode: ae === 0 ? P : "auto", audioSourceMode: s().audioSourceMode, bypassCache: !!(l != null && l.bypassCache), excludeProviders: Se, youtubeDirectOnly: $, youtubeReturn: k && S.onBack === "audio" ? { matchOthers: s().youtube.matchOthers, triedDirect: !!(l != null && l.triedDirect) } : void 0 });
        if (r !== pt || !Ye) return;
        if (!ge) break;
        try {
          await ve.loadAndPlay(ge.proxyUrl, (l == null ? void 0 : l.startAtSec) || 0);
        } catch (Je) {
          Ae = (Je == null ? void 0 : Je.message) || "\u97F3\u9891\u89E3\u7801\u5931\u8D25", ge.providerKey && Se.push(ge.providerKey);
          continue;
        }
        if (r !== pt || !Ye) return;
        ue();
        const ze = ve.getAudioElement(), Ue = Number.isFinite(ze.duration) && ze.duration > 0 ? ze.duration : s().duration;
        t({ duration: Ue, currentTime: ze.currentTime || (l == null ? void 0 : l.startAtSec) || 0, currentStreamUrl: ge.proxyUrl, currentResolved: ge, isLoadingTrack: false, isPlaying: true });
        const Qe = re(Ue), Ie = s();
        Qe && !ne && !isCodaRec && !(l != null && l.startAtSec) && Ie.chorusSurfEnabled && !Ie.chorusSurfSkipThisTrack && (Ie.chorusSurfScope === "all" || Ie.isRoamingSession || Ie.activeTab === "home" || Ie.activeTab === "explore") && Ie.seekTo(Qe.startSec), k && ge.provider && s().toast("\u5DF2\u4ECE\u5F53\u524D\u8FDB\u5EA6\u7EED\u542C \xB7 " + ge.provider), (!ne || !u) && !isCodaRec && v(n), (qe = (Y = window.codaAPI) == null ? void 0 : Y.setAudioPlayingState) == null || qe.call(Y, true), j(), s().resyncMediaControls(), b(false), !ne && !s().powerSaveMode && (Es = new AbortController(), Ch(ge.proxyUrl, Es.signal).then((Je) => {
          r === pt && (Je != null && Je.energyChorus && (ie = Je.energyChorus, re()), t((yt) => ({ studio: { ...yt.studio, currentTheory: Je, isAnalyzingTheory: false } })), Je && s().studio.metronomeEnabled && zs.setConfig({ bpm: Math.round(Je.bpm * s().studio.tuning.playbackSpeed) }));
        }));
        return;
      } catch (ge) {
        Ae = (ge == null ? void 0 : ge.message) || "\u89E3\u6790\u97F3\u9891\u5931\u8D25";
        break;
      }
    }
    if (r === pt && (ee() || q)) try {
      xe();
      return;
    } catch (ae) {
      Ae = ((H = ae == null ? void 0 : ae.message) == null ? void 0 : H.replace(/^Error invoking remote method .*?: Error: /, "")) || "\u65E0\u6CD5\u6253\u5F00 YouTube \u64AD\u653E\u5668";
    }
    else k ? Ae = "\u6CA1\u6709\u53EF\u7EED\u542C\u7684\u540C\u66F2\u97F3\u9891\uFF0C\u5DF2\u4FDD\u7559\u8FDB\u5EA6\u3002\u70B9\u5F00\u8BE6\u60C5\u53EF\u7EE7\u7EED\u770B\u89C6\u9891" : $ && (Ae = s().youtube.mode === "smart" && !ee() ? "\u76F4\u8FDE\u4E0D\u53EF\u7528\uFF0C\u7701\u7535\u6A21\u5F0F\u5DF2\u963B\u6B62\u81EA\u52A8\u52A0\u8F7D\u3002\u53EF\u5728\u8BBE\u7F6E\u4E2D\u9009\u62E9\u5B98\u65B9\u64AD\u653E\u5668" : "YouTube \u76F4\u8FDE\u4E0D\u53EF\u7528\uFF0C\u53EF\u5728\u8BBE\u7F6E\u4E2D\u9009\u62E9\u5B98\u65B9\u64AD\u653E\u5668");
    r === pt && (ue(), Ye = false, ve.resetPlayback(), t({ isLoadingTrack: false, isPlaying: false, currentResolved: null, currentStreamUrl: null, studio: { ...s().studio, isAnalyzingTheory: false } }), j(), b(), s().toast(Ae || "\u8BE5\u6B4C\u66F2\u6682\u65F6\u65E0\u6CD5\u64AD\u653E\uFF0C\u53EF\u5728\u300C\u66F4\u591A\u64CD\u4F5C \u2192 \u97F3\u6E90\u4F18\u9009 / \u64AD\u653E\u5E73\u53F0\u300D\u624B\u52A8\u5207\u6362"));
  }, switchCurrentQuality: async (n) => {
    const i = s();
    if (t({ desiredQuality: n }), o(), i.youtubeSession) {
      i.toast("\u672C\u66F2\u753B\u8D28\u8BF7\u4F7F\u7528 YouTube \u64AD\u653E\u5668\u4E2D\u7684\u8BBE\u7F6E");
      return;
    }
    if (!i.currentTrack) {
      i.toast("\u9ED8\u8BA4\u671F\u671B\u97F3\u8D28\u5DF2\u5207\u6362");
      return;
    }
    const l = i.currentTime;
    i.toast("\u6B63\u5728\u5207\u6362\u97F3\u8D28\u2026"), await i.playTrack(i.currentTrack, i.queue, { desiredQuality: n, preferredMode: i.preferredSourceMode, startAtSec: l });
  }, getTrackPreferredSource: (n) => s().perTrackSource[Te(n)] || "auto", setTrackPreferredSource: (n, i) => {
    const l = Te(n), r = { ...s().perTrackSource };
    !i || i === "auto" ? delete r[l] : r[l] = i;
    const w = s().currentTrack && Te(s().currentTrack) === l;
    t({ perTrackSource: r, ...w ? { preferredSourceMode: i || "auto" } : {} }), o();
  }, clearPerTrackSources: () => {
    t({ perTrackSource: {}, preferredSourceMode: "auto" }), o(), s().toast("\u5DF2\u6E05\u7A7A\u5355\u66F2\u6307\u5B9A\u97F3\u6E90\u8BB0\u5F55");
  }, switchCurrentSourceMode: async (n) => {
    const i = s();
    if (!i.currentTrack) return;
    i.setTrackPreferredSource(i.currentTrack, n);
    const l = i.currentTime;
    i.toast(n === "auto" ? "\u5DF2\u6062\u590D\u6B64\u66F2\u81EA\u52A8\u4F18\u9009" : "\u5DF2\u4E3A\u6B64\u66F2\u6307\u5B9A\u5E76\u8BB0\u4F4F\u97F3\u6E90"), await i.playTrack(i.currentTrack, i.queue, { preferredMode: n, desiredQuality: i.desiredQuality, startAtSec: l });
  }, switchLyricsSource: async (n) => {
    var l;
    const i = s();
    if (t({ lyricsPreferredSource: n }), !!i.currentTrack) try {
      const r = await window.codaAPI.fetchLyrics(i.currentTrack, n);
      if (s().currentTrack !== i.currentTrack || s().lyricsPreferredSource !== n) return;
      r && (r.lrc || (l = r.main) != null && l.text || r.ttml) ? (t({ lyrics: _n(r) }), j(), i.toast(`\u5DF2\u5207\u6362\u6B4C\u8BCD\u6765\u6E90\uFF1A${r.source || n}`)) : i.toast("\u6240\u9009\u5E73\u53F0\u672A\u627E\u5230\u8BE5\u66F2\u6B4C\u8BCD");
    } catch {
      i.toast("\u5207\u6362\u6B4C\u8BCD\u6765\u6E90\u5931\u8D25");
    }
  }, adjustLyricOffset: (n) => {
    const i = n === "reset" ? 0 : Math.max(-1e4, Math.min(1e4, s().lyricOffsetMs + n));
    t({ lyricOffsetMs: i }), j();
  }, togglePlay: async (n = false) => {
    n || gs == null || gs();
    const i = s();
    if (i.isLoadingTrack) {
      var codaLoadApi;
      i.youtubeSession ? i.stopVideo() : (on(), Ye = false, ve.resetPlayback(), (codaLoadApi = window.codaAPI) == null || codaLoadApi.setAudioPlayingState == null || codaLoadApi.setAudioPlayingState(false), t({ isLoadingTrack: false, isPlaying: false, studio: { ...i.studio, isAnalyzingTheory: false } }), j(), b(false));
      return;
    }
    if (i.youtubeSession) {
      window.codaAPI.controlYouTube(i.youtubeSession.token, i.isPlaying ? "pause" : "play");
      return;
    }
    if (!i.currentTrack) {
      i.queue.length > 0 && await i.playTrack(i.queue[0], i.queue);
      return;
    }
    if (i.isPlaying) {
      N(ve.getAudioElement()), c(), Ye = false, ve.pause(), t({ isPlaying: false }), j(), b(false);
      return;
    }
    Ye = true, Wt = Date.now();
    const l = Math.max(0, i.currentTime || Lt || 0);
    if (!i.currentStreamUrl || !ve.isHealthyForResume()) {
      await i.playTrack(i.currentTrack, i.queue, { desiredQuality: i.desiredQuality, preferredMode: i.preferredSourceMode, startAtSec: l });
      return;
    }
    try {
      const r = ve.getAudioElement().currentTime;
      await ve.play(), t({ isPlaying: true }), j(), window.setTimeout(() => {
        var P, k, A, R;
        const w = ve.getAudioElement(), S = s();
        Ye && !S.youtubeSession && ((P = S.currentTrack) == null ? void 0 : P.source) === ((k = i.currentTrack) == null ? void 0 : k.source) && ((A = S.currentTrack) == null ? void 0 : A.id) === ((R = i.currentTrack) == null ? void 0 : R.id) && !S.isLoadingTrack && (w.error || w.readyState < 2) && Math.abs(w.currentTime - r) < 0.05 && S.playTrack(S.currentTrack, S.queue, { desiredQuality: S.desiredQuality, preferredMode: S.preferredSourceMode, startAtSec: r });
      }, 1600);
    } catch {
      await i.playTrack(i.currentTrack, i.queue, { desiredQuality: i.desiredQuality, preferredMode: i.preferredSourceMode, startAtSec: l });
    }
  }, nextTrack: async (n = false, i) => {
    var S, P;
    const l = s();
    if (l.queue.length === 0) return;
    let r = l.queueIndex + 1;
    if (l.playMode === "shuffle" && l.queue.length > 1) {
      let k = 0;
      do
        r = Math.floor(Math.random() * l.queue.length);
      while (r === l.queueIndex && k++ < 8);
    } else if (r >= l.queue.length) {
      if (n && l.playMode === "sequence") {
        Ye = false, t({ isPlaying: false }), (P = (S = window.codaAPI) == null ? void 0 : S.setAudioPlayingState) == null || P.call(S, false), j(), b(false);
        return;
      }
      r = 0;
    }
    const w = y === l.queue && !l.nowPlayingOpen && Vt(l.queue[r].source);
    await l.playTrack(l.queue[r], l.queue, { ...w ? { youtubeView: "audio" } : {}, ...i != null && i.keepMvOpen ? { keepMvOpen: true } : {} });
  }, prevTrack: async (n) => {
    const i = s();
    if (i.queue.length === 0) return;
    if (i.currentTime > 4 && !(i.mvOpen && i.mvAudioMode === "mv")) {
      i.seekTo(0);
      return;
    }
    const l = i.queueIndex >= 0 ? (i.queueIndex - 1 + i.queue.length) % i.queue.length : i.queue.length - 1, r = y === i.queue && !i.nowPlayingOpen && Vt(i.queue[l].source);
    await i.playTrack(i.queue[l], i.queue, { ...r ? { youtubeView: "audio" } : {}, ...n != null && n.keepMvOpen ? { keepMvOpen: true } : {} });
  }, seekTo: (n) => {
    const i = s(), l = i.duration > 0 ? i.duration : Number.POSITIVE_INFINITY, r = Math.max(0, Math.min(l, Number.isFinite(n) ? n : 0));
    Lt = r, Wt = Date.now(), u && (u.pos = r, u.wall = performance.now()), i.youtubeSession ? window.codaAPI.controlYouTube(i.youtubeSession.token, "seek", r) : ve.seek(r), t({ currentTime: r }), j(), b(false);
  }, setVolume: (n) => {
    const i = Math.max(0, Math.min(1, n)), l = s().youtubeSession;
    l && window.codaAPI.controlYouTube(l.token, "volume", i), ve.setVolume(i), t({ volume: i }), o();
  }, cyclePlayMode: () => {
    const n = ["sequence", "loop", "single", "shuffle", "roaming"], i = s().playMode, l = n[(n.indexOf(i) + 1) % n.length];
    s().setPlayMode(l);
  }, setPlayMode: (n) => {
    vt(), savePersistedPlaybackMode(n), t({ playMode: n }), o();
    const i = { sequence: "\u987A\u5E8F\u64AD\u653E", loop: "\u5217\u8868\u5FAA\u73AF", single: "\u5355\u66F2\u5FAA\u73AF", shuffle: "\u968F\u673A\u64AD\u653E", roaming: "\u97F3\u4E50\u6F2B\u6E38" };
    s().toast(`\u64AD\u653E\u6A21\u5F0F\uFF1A${i[n]}`);
  }, addToQueue: (n) => {
    vt(), t((i) => ({ queue: [...i.queue, an({ ...n, queueItemId: void 0 })] })), b(false), s().toast(`\u5DF2\u6DFB\u52A0\u5230\u5F85\u64AD\u961F\u5217\uFF1A${n.title}`);
  }, playNextInQueue: (n) => {
    vt(), t((i) => {
      const l = [...i.queue], r = i.queueIndex >= 0 ? i.queueIndex + 1 : 0;
      return l.splice(r, 0, an({ ...n, queueItemId: void 0 })), { queue: l, queueIndex: i.queueIndex };
    }), b(false), s().toast(`\u5DF2\u8BBE\u4E3A\u4E0B\u4E00\u9996\u64AD\u653E\uFF1A${n.title}`);
  }, removeFromQueue: (n) => {
    vt(), t((i) => {
      if (n < 0 || n >= i.queue.length) return i;
      const l = i.queue.filter((w, S) => S !== n);
      let r = i.queueIndex;
      return l.length === 0 ? r = -1 : n < i.queueIndex ? r = i.queueIndex - 1 : n === i.queueIndex && (r = Math.min(n, l.length - 1)), { queue: l, queueIndex: r };
    }), b(false);
  }, reorderQueue: (n, i) => {
    var k;
    const l = s();
    if (n === i || n < 0 || i < 0 || n >= l.queue.length || i >= l.queue.length) return;
    vt();
    const r = [...Un(l.queue)], w = l.queueIndex >= 0 ? (k = r[l.queueIndex]) == null ? void 0 : k.queueItemId : void 0, [S] = r.splice(n, 1);
    r.splice(i, 0, S);
    let P = l.queueIndex;
    if (w) {
      const A = r.findIndex((R) => R.queueItemId === w);
      A >= 0 && (P = A);
    } else n === l.queueIndex ? P = i : n < l.queueIndex && i >= l.queueIndex ? P = l.queueIndex - 1 : n > l.queueIndex && i <= l.queueIndex && (P = l.queueIndex + 1);
    t({ queue: r, queueIndex: P }), b(false);
  }, setSleepTimer: (n) => {
    if (os != null && (window.clearInterval(os), os = null), n <= 0) {
      t({ sleepTimerEndAt: null }), s().toast("\u5DF2\u5173\u95ED\u5B9A\u65F6\u5173\u95ED");
      return;
    }
    const i = Date.now() + n * 6e4;
    t({ sleepTimerEndAt: i }), s().toast(`\u7761\u7720\u5B9A\u65F6\uFF1A${n} \u5206\u949F\u540E\u6682\u505C\u64AD\u653E`), os = window.setInterval(() => {
      const l = s().sleepTimerEndAt;
      if (!l) {
        os != null && window.clearInterval(os);
        return;
      }
      if (Date.now() >= l) {
        Ye = false;
        const r = s().youtubeSession;
        r && window.codaAPI.controlYouTube(r.token, "close"), ve.pause(), t({ sleepTimerEndAt: null, isPlaying: false }), b(false), s().toast("\u5B9A\u65F6\u65F6\u95F4\u5230\uFF0C\u5DF2\u6682\u505C\u64AD\u653E"), os != null && window.clearInterval(os);
      }
    }, 1e3);
  }, playSimilarTracks: async () => {
    const i = s().currentTrack;
    if (i) try {
      const l = await window.codaAPI.invokePlugin(i.source, "catalog@1", "getSimilarSongs", [{ id: i.id, title: i.title, artists: i.artists, data: i.data }, 15]), r = (Array.isArray(l) ? l : []).map((w) => $e(w, i.source));
      if (r.length > 0) {
        const w = [i, ...r];
        t({ queue: w, queueIndex: 0 }), s().toast(`\u5DF2\u6839\u636E\u300A${i.title}\u300B\u6DFB\u52A0 ${r.length} \u9996\u76F8\u4F3C\u63A8\u8350`), await s().playTrack(r[0], w);
      } else s().toast("\u5F53\u524D\u5E73\u53F0\u6682\u672A\u8FD4\u56DE\u76F8\u4F3C\u63A8\u8350");
    } catch {
      s().toast("\u5F53\u524D\u5E73\u53F0\u6682\u4E0D\u652F\u6301\u76F8\u4F3C\u6B4C\u66F2\u63A8\u8350");
    }
  }, resyncMediaControls: () => {
    const n = s();
    n.currentTrack && ve.updateMediaSession({
      title: n.currentTrack.title,
      artist: n.currentTrack.artists,
      album: n.currentTrack.album,
      artwork: n.currentTrack.coverUrl,
      isPlaying: !!n.isPlaying,
      position: Number(n.currentTime) || 0,
      getPosition: () => {
        const el = ve.getAudioElement();
        return el && el.src && el.readyState >= 1 && Number.isFinite(el.currentTime) ? el.currentTime : Number(s().currentTime) || 0;
      },
      duration: Number(n.duration) || 0,
      playbackRate: Number(n.studio?.tuning?.playbackSpeed) > 0 ? Number(n.studio.tuning.playbackSpeed) : 1,
      onPlay: () => { s().isPlaying || s().togglePlay(); },
      onPause: () => { s().isPlaying && s().togglePlay(); },
      onPrev: () => void s().prevTrack(),
      onNext: () => void s().nextTrack(),
      onSeekTo: (i) => s().seekTo(i),
    });
  }, downloadTrack: async (n, i) => {
    var S;
    const l = s(), r = `${n.source}:${n.id}:${Date.now()}`, w = i || l.desiredQuality;
    t((P) => ({ activeDownloads: [{ downloadId: r, track: n, status: "resolving", receivedBytes: 0, totalBytes: 0, percent: 0, speedBps: 0 }, ...P.activeDownloads] })), l.toast(`\u5F00\u59CB\u4E0B\u8F7D\u300A${n.title}\u300B\uFF08\u53EF\u5728\u300C\u672C\u5730\u4E0E\u5DF2\u4E0B\u8F7D\u300D\u67E5\u770B\u8FDB\u5EA6\uFF09`);
    try {
      let P = null;
      if (!l.isLoadingTrack && l.currentStreamUrl && l.currentTrack && l.currentTrack.id === n.id && l.currentTrack.source === n.source && ((S = l.currentResolved) == null ? void 0 : S.rawUrl) && /^https?:\/\//i.test(l.currentResolved.rawUrl) && l.currentResolved.providerKey !== "local" && l.currentResolved.providerKey !== "downloaded" && (!i || i === l.currentResolved.quality) ? P = l.currentResolved : P = await window.codaAPI.resolveAudio(n, w, { preferredMode: l.perTrackSource[Te(n)] || "auto", excludeProviders: ["local", "downloaded"] }), !(P != null && P.rawUrl)) throw new Error("\u672A\u80FD\u83B7\u53D6\u5230\u53EF\u4E0B\u8F7D\u7684\u97F3\u9891\u6D41");
      if (P.providerKey === "local" || P.providerKey === "downloaded") throw new Error("\u6B64\u6B4C\u66F2\u5DF2\u5728\u672C\u5730\uFF0C\u65E0\u9700\u91CD\u590D\u4E0B\u8F7D");
      const A = await window.codaAPI.downloadTrack(n, P, r);
      const dlTrack = A != null && A.track && typeof A.track === "object" && A.track.id != null ? A.track : A != null && A.ok && n && n.id != null ? { ...n, downloadedPath: A.filePath || A.path, fileOrigin: "download" } : null;
      if (!dlTrack) {
        t((F) => ({ activeDownloads: F.activeDownloads.filter((q) => q.downloadId !== r) })), l.toast(`\u4E0B\u8F7D\u5931\u8D25\uFF1A${(A == null ? void 0 : A.error) || "\u4E0B\u8F7D\u7ED3\u679C\u65E0\u6548"}`);
        return;
      }
      const R = [dlTrack, ..._codaValidIdArr(s().downloadedTracks).filter((F) => F && F.id != null && !(F.id === dlTrack.id && F.source === dlTrack.source))];
      t((F) => ({ downloadedTracks: R, activeDownloads: F.activeDownloads.filter((q) => q.downloadId !== r) })), l.toast(`\u4E0B\u8F7D\u5B8C\u6210\uFF1A\u300A${n.title}\u300B`);
    } catch (P) {
      t((k) => ({ activeDownloads: k.activeDownloads.filter((A) => A.downloadId !== r) })), l.toast(`\u4E0B\u8F7D\u5931\u8D25\uFF1A${(P == null ? void 0 : P.message) || P}`);
    }
  }, downloadCurrentTrack: async (n) => {
    const i = s();
    i.currentTrack && await i.downloadTrack(i.currentTrack, n);
  }, toggleLocalLike: (n) => {
    var P, k, A;
    const i = s(), l = Te(n), w = !ls(i.likedTracks, n), S = w ? [n, ...i.likedTracks.filter((R) => Te(R) !== l)] : i.likedTracks.filter((R) => Te(R) !== l);
    t({ likedTracks: S }), (P = window.codaAPI) == null || P.patchStorage({ likedTracks: S }), (A = (k = window.codaAPI) == null ? void 0 : k.recordTombstone) == null || A.call(k, "liked", l, !w), i.toast(w ? `\u5DF2\u6536\u85CF\u5230 Coda \u672C\u673A\uFF1A\u300A${n.title}\u300B` : `\u5DF2\u4ECE Coda \u672C\u673A\u53D6\u6D88\u6536\u85CF\uFF1A\u300A${n.title}\u300B`);
  }, togglePlatformLike: async (n, i) => {
    const l = s(), r = i || n.source, w = l.accounts[r];
    if (!w || !window.codaAPI) return l.toast("\u5F53\u524D\u5E73\u53F0\u672A\u767B\u5F55\uFF0C\u5DF2\u4FDD\u7559\u672C\u673A\u72B6\u6001"), false;
    const S = `${r}:${n.id}`, P = Ct(zi, S), k = l.platformLikedBySource[r], A = (k == null ? void 0 : k.tracks) || (l.activeSourceId === r ? l.platformLikedTracks : []), F = !A.some((X) => X.id === n.id && X.source === r), q = $t(w), $ = (X) => {
      t((B) => {
        var U;
        return { platformLikedBySource: { ...B.platformLikedBySource, [r]: { accountKey: q, syncedAt: ((U = B.platformLikedBySource[r]) == null ? void 0 : U.syncedAt) || Date.now(), tracks: X } }, ...B.activeSourceId === r ? { platformLikedTracks: X } : {} };
      });
    }, V = F ? [n, ...A.filter((X) => !(X.id === n.id && X.source === r))] : A.filter((X) => !(X.id === n.id && X.source === r));
    $(V);
    try {
      return await window.codaAPI.invokePlugin(r, "mutations@1", "likeSong", [{ id: n.id, title: n.title, artists: n.artists, data: n.data }, F]), zi.get(S) !== P || s().toast(F ? `\u5DF2\u540C\u6B65\u5E73\u53F0\u7EA2\u5FC3\uFF1A\u300A${n.title}\u300B` : `\u5DF2\u53D6\u6D88\u5E73\u53F0\u7EA2\u5FC3\uFF1A\u300A${n.title}\u300B`), true;
    } catch {
      return zi.get(S) === P && $t(s().accounts[r]) === q && $(A), s().toast(F ? "\u5E73\u53F0\u6536\u85CF\u5931\u8D25\uFF0C\u5DF2\u6062\u590D\u539F\u72B6\u6001" : "\u5E73\u53F0\u53D6\u6D88\u7EA2\u5FC3\u5931\u8D25\uFF0C\u5DF2\u6062\u590D\u539F\u72B6\u6001"), false;
    }
  }, toggleLike: async (n) => {
    const i = s(), l = ls(i.likedTracks, n), r = i.platformLikedBySource[n.source], w = r && r.accountKey === $t(i.accounts[n.source]) && ls(r.tracks, n) || i.activeSourceId === n.source && ls(i.platformLikedTracks, n);
    if (l) {
      i.toggleLocalLike(n);
      return;
    }
    if (w) {
      await i.togglePlatformLike(n, n.source);
      return;
    }
    i.toggleLocalLike(n), i.accounts[n.source] && i.activeSources.some((S) => {
      var P, k, A;
      return S.id === n.source && ((A = (k = (P = S.capabilities) == null ? void 0 : P["mutations@1"]) == null ? void 0 : k.members) == null ? void 0 : A.includes("likeSong"));
    }) && await i.togglePlatformLike(n, n.source);
  }, batchLocalLike: (n, i) => {
    var S, P, k, A, R;
    if (!n.length) return;
    const l = s(), r = /* @__PURE__ */ new Map();
    for (const F of l.likedTracks) r.set(Te(F), F);
    for (const F of n) {
      const q = Te(F);
      i ? (r.set(q, F), (P = (S = window.codaAPI) == null ? void 0 : S.recordTombstone) == null || P.call(S, "liked", q, false)) : (r.delete(q), (A = (k = window.codaAPI) == null ? void 0 : k.recordTombstone) == null || A.call(k, "liked", q, true));
    }
    const w = Array.from(r.values());
    t({ likedTracks: w }), (R = window.codaAPI) == null || R.patchStorage({ likedTracks: w }), l.toast(i ? `\u5DF2\u6279\u91CF\u6536\u85CF ${n.length} \u9996\u5230 Coda \u672C\u673A` : `\u5DF2\u4ECE Coda \u672C\u673A\u79FB\u9664 ${n.length} \u9996\u6536\u85CF`);
  }, isLocallyLiked: (n) => ls(s().likedTracks, n), isLiked: (n) => {
    const i = s();
    if (ls(i.likedTracks, n) || ls(i.platformLikedTracks, n)) return true;
    const l = i.platformLikedBySource[n.source];
    return !!(l && i.accounts[n.source] && l.accountKey === $t(i.accounts[n.source]) && ls(l.tracks, n));
  }, createLocalPlaylist: (n) => {
    var w;
    const i = n.trim();
    if (!i) return null;
    const l = { id: `local_pl_${Date.now()}`, source: "local", title: i, isLocal: true, isOwned: true, trackCount: 0, tracks: [] }, r = [l, ...s().localPlaylists];
    return t({ localPlaylists: r }), (w = window.codaAPI) == null || w.patchStorage({ localPlaylists: r }), s().toast(`\u5DF2\u521B\u5EFA Coda \u6B4C\u5355\u300C${i}\u300D`), l;
  }, importPlaylistToCoda: (n, i, l) => {
    var k, A;
    if (!i.length) return s().toast("\u6CA1\u6709\u53EF\u5BFC\u5165\u7684\u6B4C\u66F2"), null;
    const r = s();
    if (l) return r.batchAddTracksToLocalPlaylist(l, i), r.localPlaylists.find((R) => R.id === l) || null;
    const w = Array.from(new Map(i.map((R) => [Te(R), R])).values()), S = { id: `local_pl_${Date.now()}`, source: "local", title: n.trim() || "\u5BFC\u5165\u7684\u6B4C\u5355", isLocal: true, isOwned: true, coverUrl: (k = w[0]) == null ? void 0 : k.coverUrl, trackCount: w.length, tracks: w }, P = [S, ...r.localPlaylists];
    return t({ localPlaylists: P }), (A = window.codaAPI) == null || A.patchStorage({ localPlaylists: P }), s().toast(`\u5DF2\u5BFC\u5165 ${w.length} \u9996\u6B4C\u66F2\u5230 Coda \u6B4C\u5355\u300C${S.title}\u300D`), S;
  }, addTrackToLocalPlaylist: (n, i) => {
    s().batchAddTracksToLocalPlaylist(n, [i]);
  }, batchAddTracksToLocalPlaylist: (n, i) => {
    var P;
    if (!i.length) return;
    let l = 0;
    const r = s().localPlaylists.map((k) => {
      var $, V, X;
      if (k.id !== n) return k;
      const A = k.tracks || [], R = new Set(A.map((B) => Te(B))), F = [];
      for (const B of i) {
        const U = Te(B);
        R.has(U) || (R.add(U), F.push(B), (V = ($ = window.codaAPI) == null ? void 0 : $.recordTombstone) == null || V.call($, "playlist_track", `${n}::${U}`, false));
      }
      l = F.length;
      const q = [...A, ...F];
      return { ...k, tracks: q, trackCount: q.length, coverUrl: k.coverUrl || ((X = q[0]) == null ? void 0 : X.coverUrl) };
    }), w = s().detailPlaylist, S = w && w.id === n && r.find((k) => k.id === n) || w;
    t({ localPlaylists: r, detailPlaylist: S }), (P = window.codaAPI) == null || P.patchStorage({ localPlaylists: r }), s().toast(l > 0 ? `\u5DF2\u6DFB\u52A0 ${l} \u9996\u6B4C\u66F2\u5230 Coda \u6B4C\u5355` : "\u6240\u9009\u6B4C\u66F2\u5DF2\u5728\u6B4C\u5355\u4E2D");
  }, removeTrackFromLocalPlaylist: (n, i) => {
    s().batchRemoveTracksFromLocalPlaylist(n, [Te(i)]);
  }, batchRemoveTracksFromLocalPlaylist: (n, i) => {
    var P, k, A;
    if (!i.length) return;
    const l = new Set(i);
    for (const R of l) (k = (P = window.codaAPI) == null ? void 0 : P.recordTombstone) == null || k.call(P, "playlist_track", `${n}::${R}`, true);
    const r = s().localPlaylists.map((R) => {
      if (R.id !== n) return R;
      const F = (R.tracks || []).filter((q) => !l.has(Te(q)));
      return { ...R, tracks: F, trackCount: F.length };
    }), w = s().detailPlaylist, S = w && w.id === n && r.find((R) => R.id === n) || w;
    t({ localPlaylists: r, detailPlaylist: S }), (A = window.codaAPI) == null || A.patchStorage({ localPlaylists: r }), s().toast(`\u5DF2\u4ECE\u6B4C\u5355\u79FB\u9664 ${l.size} \u9996\u6B4C\u66F2`);
  }, setPlaylistOrder: (n, i) => {
    var r;
    const l = { ...s().playlistPrefs, order: { ...s().playlistPrefs.order, [n]: i } };
    t({ playlistPrefs: l }), (r = window.codaAPI) == null || r.patchStorage({ playlistPrefs: l });
  }, togglePlaylistHidden: (n, i) => {
    var S;
    const l = `${n}::${i}`, r = { ...s().playlistPrefs.hidden };
    r[l] ? delete r[l] : r[l] = true;
    const w = { ...s().playlistPrefs, hidden: r };
    t({ playlistPrefs: w }), (S = window.codaAPI) == null || S.patchStorage({ playlistPrefs: w });
  }, showAllHiddenPlaylists: (n) => {
    var r;
    const i = { ...s().playlistPrefs.hidden };
    if (n) {
      const w = `${n}::`;
      for (const S of Object.keys(i)) S.startsWith(w) && delete i[S];
    } else for (const w of Object.keys(i)) delete i[w];
    const l = { ...s().playlistPrefs, hidden: i };
    t({ playlistPrefs: l }), (r = window.codaAPI) == null || r.patchStorage({ playlistPrefs: l }), s().toast("\u5DF2\u6062\u590D\u663E\u793A\u9690\u85CF\u6B4C\u5355");
  }, addUnmatchedTransferTracks: (n) => {
    var r;
    if (!n.length) return;
    const i = /* @__PURE__ */ new Map();
    for (const w of s().unmatchedTransferTracks) i.set(Te(w), w);
    for (const w of n) i.set(Te(w), w);
    const l = Array.from(i.values());
    t({ unmatchedTransferTracks: l }), (r = window.codaAPI) == null || r.patchStorage({ unmatchedTransferTracks: l });
  }, removeUnmatchedTransferTracks: (n) => {
    var r;
    const i = new Set(n), l = s().unmatchedTransferTracks.filter((w) => !i.has(Te(w)));
    t({ unmatchedTransferTracks: l }), (r = window.codaAPI) == null || r.patchStorage({ unmatchedTransferTracks: l });
  }, clearUnmatchedTransferTracks: () => {
    var n;
    t({ unmatchedTransferTracks: [] }), (n = window.codaAPI) == null || n.patchStorage({ unmatchedTransferTracks: [] }), s().toast("\u5DF2\u6E05\u7A7A\u672A\u6D41\u8F6C\u6B4C\u66F2");
  }, openTransferModal: (n) => t({ transferModal: n }), closeTransferModal: () => t({ transferModal: null }), scanLocalFolder: async () => {
    var n;
    try {
      const i = await ((n = window.codaAPI) == null ? void 0 : n.pickLocalFolder());
      i && (t({ localTracks: i, scanProgress: null }), s().toast(`\u672C\u5730\u97F3\u4E50\u5E93\u5DF2\u66F4\u65B0\uFF0C\u5171 ${i.length} \u9996\u66F2\u76EE`));
    } finally {
      t({ scanProgress: null });
    }
  }, scanLocalFiles: async () => {
    var n, i;
    try {
      const l = await ((i = (n = window.codaAPI) == null ? void 0 : n.pickLocalFiles) == null ? void 0 : i.call(n));
      l && (t({ localTracks: l, scanProgress: null }), s().toast(`\u5DF2\u5BFC\u5165\u672C\u5730\u97F3\u9891\uFF0C\u5F53\u524D\u5171 ${l.length} \u9996\u66F2\u76EE`));
    } finally {
      t({ scanProgress: null });
    }
  }, scanDownloadsFolder: async () => {
    var n, i;
    try {
      const l = await ((i = (n = window.codaAPI) == null ? void 0 : n.scanDownloadsFolder) == null ? void 0 : i.call(n));
      l && (t({ localTracks: l, scanProgress: null }), s().toast(`\u5DF2\u626B\u63CF\u4E0B\u8F7D\u76EE\u5F55\uFF0C\u5F53\u524D\u672C\u5730\u97F3\u4E50\u5171 ${l.length} \u9996`));
    } finally {
      t({ scanProgress: null });
    }
  }, relinkMissingFiles: async () => {
    var i, l, r;
    const n = await ((l = (i = window.codaAPI) == null ? void 0 : i.relinkMissingFiles) == null ? void 0 : l.call(i));
    return n ? (t({ downloadedTracks: n.downloadedTracks || s().downloadedTracks, localTracks: n.localTracks || s().localTracks }), n.relinked > 0 ? s().toast(`\u5DF2\u81EA\u52A8\u91CD\u65B0\u5173\u8054 ${n.relinked} \u4E2A\u6539\u540D\u6216\u79FB\u52A8\u7684\u6587\u4EF6`) : ((r = n.ambiguous) == null ? void 0 : r.length) > 0 ? s().toast(`\u53D1\u73B0 ${n.ambiguous.length} \u4E2A\u5B58\u5728\u591A\u4E2A\u5019\u9009\u7684\u6587\u4EF6\uFF0C\u8BF7\u624B\u52A8\u9009\u62E9`) : n.missingCount > 0 ? s().toast(`\u4ECD\u6709 ${n.missingCount} \u4E2A\u6587\u4EF6\u79BB\u7EBF\u6216\u672A\u627E\u5230\uFF0C\u8BB0\u5F55\u5DF2\u4FDD\u7559`) : s().toast("\u6240\u6709\u672C\u5730\u4E0E\u4E0B\u8F7D\u6587\u4EF6\u5747\u6B63\u5E38\u5173\u8054"), { relinked: n.relinked || 0, ambiguous: n.ambiguous || [], missingCount: n.missingCount || 0 }) : { relinked: 0, ambiguous: [], missingCount: 0 };
  }, pruneMissingFiles: async (n = true) => {
    if (!window.codaAPI) return 0;
    const i = await window.codaAPI.pruneMissingFiles(!n);
    return i ? (t({ downloadedTracks: i.downloadedTracks || [], localTracks: i.localTracks || [] }), n || s().toast(i.removedCount ? "\u5DF2\u6E05\u7406 " + i.removedCount + " \u6761\u8BB0\u5F55" : i.missingCount ? "\u5DF2\u4FDD\u7559 " + i.missingCount + " \u6761\u6682\u65F6\u79BB\u7EBF\u7684\u8BB0\u5F55" : "\u6587\u4EF6\u5747\u5B8C\u6574\u6709\u6548"), i.removedCount || 0) : 0;
  }, deleteDownloadedTrack: async (n, i = false) => {
    if (window.codaAPI) try {
      const l = await window.codaAPI.deleteDownloaded(n.id, n.source, i);
      t({ downloadedTracks: l || [] }), s().toast((i ? "\u5DF2\u79FB\u81F3\u56DE\u6536\u7AD9\uFF1A" : "\u5DF2\u4EC5\u4ECE\u5217\u8868\u79FB\u9664\uFF1A") + n.title);
    } catch (l) {
      s().toast(String((l == null ? void 0 : l.message) || "\u64CD\u4F5C\u5931\u8D25").replace(/^Error invoking remote method .*?: Error: /, ""));
    }
  }, openTrackContextMenu: (n, i, l, r) => {
    t({ contextMenu: { x: n, y: i, track: l, context: r } });
  }, closeTrackContextMenu: () => {
    s().contextMenu && t({ contextMenu: null });
  }, searchInExplore: (n) => {
    t({ exploreSearchQuery: n, activeTab: "explore", nowPlayingOpen: false, drivingModeOpen: false, mvOpen: false, contextMenu: null });
  }, clearExploreSearchQuery: () => t({ exploreSearchQuery: "" }), reloadFromStorage: async () => {
    var A;
    if (!window.codaAPI) return;
    const [n, i, l] = await Promise.all([window.codaAPI.getAllStorage(), window.codaAPI.listPlugins(), window.codaAPI.listLXSources()]), r = n.settings || {}, w = n.studioState || {}, S = { ...Pi, ...w, tuning: { ...Ht, ...w.tuning || {} }, perTrackTuning: n.perTrackTuning || {}, customEqPresets: _codaValidIdArr(n.customEqPresets), customTuningPresets: _codaValidIdArr(n.customTuningPresets) }, P = r.themeMode === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", P);
    const k = r.accentColor || s().accentColor;
    Ni(k), t({ themeMode: P, layoutMode: r.layoutMode === "mac_wide_v2" ? "mac_wide_v2" : r.layoutMode === "ios_landscape" ? "ios_landscape" : r.layoutMode === "desktop" ? "desktop" : s().layoutMode, accentColor: k, nowPlayingBgStyle: r.nowPlayingBgStyle || s().nowPlayingBgStyle, nowPlayingBgOpacity: typeof r.nowPlayingBgOpacity == "number" ? r.nowPlayingBgOpacity : s().nowPlayingBgOpacity, nowPlayingBgBlur: typeof r.nowPlayingBgBlur == "number" ? r.nowPlayingBgBlur : s().nowPlayingBgBlur, heartbeatIntensity: typeof r.heartbeatIntensity == "number" ? r.heartbeatIntensity : s().heartbeatIntensity, desiredQuality: r.desiredQuality || s().desiredQuality, perTrackSource: n.perTrackSource || s().perTrackSource, automixEnabled: typeof r.automixEnabled == "boolean" ? r.automixEnabled : s().automixEnabled, automixAutoTransition: typeof r.automixAutoTransition == "boolean" ? r.automixAutoTransition : s().automixAutoTransition, automixSmartOrder: typeof r.automixSmartOrder == "boolean" ? r.automixSmartOrder : s().automixSmartOrder, automixLoudnessNorm: typeof r.automixLoudnessNorm == "boolean" ? r.automixLoudnessNorm : s().automixLoudnessNorm, automixCrossfadeSec: typeof r.automixCrossfadeSec == "number" ? r.automixCrossfadeSec : s().automixCrossfadeSec, automixFadeCurve: r.automixFadeCurve || s().automixFadeCurve, desktopLyricsLines: r.desktopLyricsLines === 1 ? 1 : r.desktopLyricsLines === 2 ? 2 : s().desktopLyricsLines, desktopLyricsFontSize: typeof r.desktopLyricsFontSize == "number" ? r.desktopLyricsFontSize : s().desktopLyricsFontSize, desktopLyricsColor: r.desktopLyricsColor || s().desktopLyricsColor, desktopLyricsFollowAccent: typeof r.desktopLyricsFollowAccent == "boolean" ? r.desktopLyricsFollowAccent : s().desktopLyricsFollowAccent, desktopLyricsShowTranslation: typeof r.desktopLyricsShowTranslation == "boolean" ? r.desktopLyricsShowTranslation : s().desktopLyricsShowTranslation, desktopLyricsOpacity: typeof r.desktopLyricsOpacity == "number" ? r.desktopLyricsOpacity : s().desktopLyricsOpacity, autoResumeOnLaunch: typeof r.autoResumeOnLaunch == "boolean" ? r.autoResumeOnLaunch : s().autoResumeOnLaunch, preferHighQualityWait: typeof r.preferHighQualityWait == "boolean" ? r.preferHighQualityWait : s().preferHighQualityWait, mvEnabled: typeof r.mvEnabled == "boolean" ? r.mvEnabled : s().mvEnabled, mvAutoFollowNext: typeof r.mvAutoFollowNext == "boolean" ? r.mvAutoFollowNext : s().mvAutoFollowNext, mvPreferredQuality: r.mvPreferredQuality || s().mvPreferredQuality, chorusHighlightStyle: r.chorusHighlightStyle || s().chorusHighlightStyle, chorusSurfDurationSec: typeof r.chorusSurfDurationSec == "number" ? r.chorusSurfDurationSec : s().chorusSurfDurationSec, chorusSurfScope: r.chorusSurfScope || s().chorusSurfScope, customLyricFontFamily: typeof r.customLyricFontFamily == "string" ? r.customLyricFontFamily : s().customLyricFontFamily, customLyricFontPath: typeof r.customLyricFontPath == "string" ? r.customLyricFontPath : s().customLyricFontPath, customLyricFontName: typeof r.customLyricFontName == "string" ? r.customLyricFontName : s().customLyricFontName, playerActionBarItems: Array.isArray(r.playerActionBarItems) && r.playerActionBarItems.length > 0 ? r.playerActionBarItems : s().playerActionBarItems, headphoneAutoPause: typeof r.headphoneAutoPause == "boolean" ? r.headphoneAutoPause : s().headphoneAutoPause, headphoneAutoResume: typeof r.headphoneAutoResume == "boolean" ? r.headphoneAutoResume : s().headphoneAutoResume, coverTransitionStyle: r.coverTransitionStyle || s().coverTransitionStyle, rippleDurationMs: typeof r.rippleDurationMs == "number" ? r.rippleDurationMs : s().rippleDurationMs, rippleAmplitude: typeof r.rippleAmplitude == "number" ? r.rippleAmplitude : s().rippleAmplitude, rippleFrequency: typeof r.rippleFrequency == "number" ? r.rippleFrequency : s().rippleFrequency, roamingConfig: (A = r.roamingConfig) != null && A.channels ? r.roamingConfig : s().roamingConfig, importedPlayHistory: n.importedPlayHistory || s().importedPlayHistory, subscribedAlbums: n.subscribedAlbums || s().subscribedAlbums, subscribedPlaylists: n.subscribedPlaylists || s().subscribedPlaylists, lyricsVisualMode: r.lyricsVisualMode === "folia" ? "folia" : r.lyricsVisualMode === "native" ? "native" : s().lyricsVisualMode, foliaLyricsStyle: resolveFoliaStageMode(r.foliaStageMode || r.foliaLyricsStyle || s().foliaStageMode), foliaStageMode: resolveFoliaStageMode(r.foliaStageMode || r.foliaLyricsStyle || s().foliaStageMode), foliaBackgroundMode: resolveFoliaBackgroundMode(r.foliaBackgroundMode || s().foliaBackgroundMode), foliaImmersiveAutoHideSec: Math.max(2, Math.min(12, Number(r.foliaImmersiveAutoHideSec) || s().foliaImmersiveAutoHideSec || 4)), lyricsFontScale: codaApplyLyricScale(r.lyricsFontScale !== void 0 ? r.lyricsFontScale : s().lyricsFontScale), plugins: i.plugins || [], activeSources: _codaValidIdArr(i.sources), lxSources: _codaValidIdArr(l), accounts: n.accounts || {}, likedTracks: _codaValidIdArr(n.likedTracks), localPlaylists: _codaValidIdArr(n.localPlaylists).map((R) => ({ ...R, source: "local", isLocal: true })), localTracks: _codaValidIdArr(n.localTracks), downloadedTracks: _codaValidIdArr(n.downloadedTracks), playHistory: n.playHistory || [], studio: S }), bt(S, s().powerSaveMode), s().syncPlatformLibrary();
  }, setThemeMode: (n) => {
    document.documentElement.setAttribute("data-theme", n), t({ themeMode: n }), o();
  }, setLayoutMode: (n) => {
    const i = s().activeTab;
    t({ layoutMode: n, activeTab: n === "desktop" ? i === "library" || i === "collections" ? "liked" : i === "files" ? "local" : i : i, navHistory: n === "desktop" ? s().navHistory.filter((w) => !["files", "collections", "library"].includes(w.tab)) : s().navHistory }), o();
    const r = n === "mac_wide_v2" ? "Mac \u6A2A\u5C4F\u65B0\u7248\uFF08\u9876\u680F\u5BFC\u822A\uFF09" : n === "ios_landscape" ? "Mac \u6A2A\u5C4F\u7ECF\u5178\u7248" : "\u684C\u9762\u7ECF\u5178\u7248";
    s().toast(`\u5DF2\u5207\u6362\u81F3 ${r}`);
  }, setSmoothStartFade: (n) => {
    ve.setSmoothStartFade(n), t({ smoothStartFade: n }), o();
  }, setEnhancedLyricGlow: (n) => {
    t({ enhancedLyricGlow: n }), o();
  }, setLyricsVisualMode: (n) => {
    t({ lyricsVisualMode: n === "folia" ? "folia" : "native" }), o();
  }, setFoliaLyricsStyle: (n) => {
    const next = resolveFoliaStageMode(n);
    t({ foliaLyricsStyle: next, foliaStageMode: next }), o();
  }, setFoliaStageMode: (n) => {
    const next = resolveFoliaStageMode(n);
    t({ foliaStageMode: next, foliaLyricsStyle: next }), o();
  }, setFoliaBackgroundMode: (n) => {
    t({ foliaBackgroundMode: resolveFoliaBackgroundMode(n) }), o();
  }, setFoliaImmersiveAutoHideSec: (n) => {
    const v = Math.max(2, Math.min(12, Math.round(Number(n) || 4)));
    t({ foliaImmersiveAutoHideSec: v }), o();
  }, setLyricsFontScale: (n) => {
    const v = codaApplyLyricScale(n);
    t({ lyricsFontScale: v }), o();
  }, setCloudOriginalOnly: (n) => {
    t({ cloudOriginalOnly: n }), o();
  }, setAutoWriteDownloadTags: (n) => {
    t({ autoWriteDownloadTags: n }), o();
  }, setPlaybackCacheConfig: async (n, i) => {
    var r, w;
    const l = i ?? s().playbackCacheMaxMB;
    t({ playbackCacheEnabled: n, playbackCacheMaxMB: l }), await ((w = (r = window.codaAPI) == null ? void 0 : r.updatePlaybackCacheConfig) == null ? void 0 : w.call(r, n, l)), o();
  }, setMotionCover: (n) => {
    const i = wi({ ...s().motionCover, ...n });
    t({ motionCover: i }), o(true);
  }, setAccentColor: (n) => {
    Ni(n), t({ accentColor: n }), o(), j();
  }, pickWallpaper: async () => {
    if (!window.codaAPI) return;
    const n = await window.codaAPI.pickWallpaperFile();
    n && (t({ wallpaperPath: n.path, wallpaperKind: n.kind, wallpaperUrl: n.url }), o(), s().toast(n.kind === "video" ? "\u5DF2\u5E94\u7528\u89C6\u9891\u58C1\u7EB8" : "\u5DF2\u5E94\u7528\u56FE\u7247\u58C1\u7EB8"));
  }, clearWallpaper: () => {
    try { localStorage.removeItem("coda_android_wallpaper_v1"); } catch {} t({ wallpaperPath: "", wallpaperKind: "none", wallpaperUrl: "" }), o(), s().toast("\u5DF2\u6E05\u9664\u81EA\u5B9A\u4E49\u58C1\u7EB8");
  }, setWallpaperOpacity: (n) => {
    t({ wallpaperOpacity: Math.max(10, Math.min(100, Math.round(n))) }), o();
  }, setWallpaperBlur: (n) => {
    t({ wallpaperBlur: Math.max(0, Math.min(30, Math.round(n))) }), o();
  }, setNowPlayingBgStyle: (n) => {
    t({ nowPlayingBgStyle: n }), o();
  }, setNowPlayingBgOpacity: (n) => {
    t({ nowPlayingBgOpacity: Math.max(0, Math.min(100, Math.round(n))) }), o();
  }, setNowPlayingBgBlur: (n) => {
    t({ nowPlayingBgBlur: Math.max(0, Math.min(100, Math.round(n))) }), o();
  }, setHeartbeatIntensity: (n) => {
    t({ heartbeatIntensity: Math.max(0, Math.min(100, Math.round(n))) }), o();
  }, setDesiredQuality: (n) => {
    t({ desiredQuality: n }), o(), s().toast(`\u9ED8\u8BA4\u97F3\u8D28\u5DF2\u8BBE\u4E3A ${n}`);
  }, setAudioSourceMode: (n) => {
    const i = n === "official" || n === "custom" ? n : "auto";
    vt(), t({ audioSourceMode: i }), o();
    const l = s(), r = i === "official" ? "\u4EC5\u5B98\u65B9\u63D2\u4EF6" : i === "custom" ? "\u4F18\u5148\u81EA\u5B9A\u4E49\u97F3\u6E90" : "\u81EA\u52A8\u4F18\u9009";
    l.toast(`\u5168\u5C40\u64AD\u653E\u6E90\u6A21\u5F0F\uFF1A${r}`);
    const w = l.currentTrack ? l.perTrackSource[Te(l.currentTrack)] || "auto" : "auto";
    l.currentTrack && !l.youtubeSession && w === "auto" && l.playTrack(l.currentTrack, l.queue, { desiredQuality: l.desiredQuality, preferredMode: "auto", startAtSec: l.currentTime, bypassCache: true, isRecovery: true });
  }, setPowerSaveMode: (n) => {
    t({ powerSaveMode: n }), bt(s().studio, n), o(), s().toast(n ? "\u5DF2\u5F00\u542F\u8F7B\u91CF\u7701\u7535\u6A21\u5F0F\uFF08\u5B9E\u65F6 DSP \u5DF2\u65C1\u8DEF\uFF09" : "\u5DF2\u5173\u95ED\u8F7B\u91CF\u7701\u7535\u6A21\u5F0F\uFF0C\u97F3\u6548\u4E0E\u8C03\u8282\u5DF2\u6062\u590D");
  }, setAutomixEnabled: (n) => {
    vt();
    const i = s();
    let l = i.queue;
    n && i.automixSmartOrder && i.queue.length > 2 && i.queueIndex >= 0 && (l = Mi(i.queue, i.queueIndex)), t({ automixEnabled: n, queue: l }), ve.setLoudnessNormEnabled(n && i.automixLoudnessNorm), n || ve.cancelCrossfade(), o(), s().toast(n ? "\u5DF2\u5F00\u542F AutoMix \u667A\u80FD\u6DF7\u97F3" : "\u5DF2\u5173\u95ED AutoMix");
  }, setAutomixAutoTransition: (n) => {
    vt(), t({ automixAutoTransition: n }), n || ve.cancelCrossfade(), o();
  }, setAutomixSmartOrder: (n) => {
    vt();
    const i = s();
    let l = i.queue;
    n && i.automixEnabled && i.queue.length > 2 && i.queueIndex >= 0 && (l = Mi(i.queue, i.queueIndex), s().toast("\u5DF2\u6309\u6B4C\u624B\u4E0E\u8282\u594F\u91CD\u6392\u540E\u7EED\u961F\u5217")), t({ automixSmartOrder: n, queue: l }), o();
  }, setAutomixLoudnessNorm: (n) => {
    t({ automixLoudnessNorm: n }), ve.setLoudnessNormEnabled(s().automixEnabled && n), o();
  }, setAutomixCrossfadeSec: (n) => {
    t({ automixCrossfadeSec: Math.max(3, Math.min(12, Math.round(n))) }), o();
  }, setAutomixFadeCurve: (n) => {
    t({ automixFadeCurve: n }), o();
  }, toggleDesktopLyrics: async () => {
    const n = await window.codaAPI.toggleDesktopLyrics();
    t({ desktopLyricsEnabled: n }), n && window.setTimeout(j, 320);
  }, setDesktopLyricsLocked: async (n) => {
    await window.codaAPI.setDesktopLyricsLocked(n), t({ desktopLyricsLocked: n });
  }, setDesktopLyricsLines: (n) => {
    t({ desktopLyricsLines: n }), o(), j();
  }, setDesktopLyricsFontSize: (n) => {
    t({ desktopLyricsFontSize: Math.max(16, Math.min(56, Math.round(n))) }), o(), j();
  }, setDesktopLyricsColor: (n) => {
    t({ desktopLyricsColor: n, desktopLyricsFollowAccent: false }), o(), j();
  }, setDesktopLyricsFollowAccent: (n) => {
    t({ desktopLyricsFollowAccent: n }), o(), j();
  }, setDesktopLyricsShowTranslation: (n) => {
    t({ desktopLyricsShowTranslation: n }), o(), j();
  }, setDesktopLyricsOpacity: (n) => {
    t({ desktopLyricsOpacity: Math.max(35, Math.min(100, Math.round(n))) }), o(), j();
  }, resetDesktopLyricsBounds: async () => {
    var n, i;
    await ((i = (n = window.codaAPI) == null ? void 0 : n.resetDesktopLyricsBounds) == null ? void 0 : i.call(n)), s().toast("\u5DF2\u91CD\u7F6E\u684C\u9762\u6B4C\u8BCD\u5C3A\u5BF8\u4E0E\u4F4D\u7F6E");
  }, setShowTranslation: (n) => t({ showTranslation: n }), setShowRomaji: (n) => t({ showRomaji: n }), setFxEnabled: (n) => {
    const i = s();
    n && i.powerSaveMode && (t({ powerSaveMode: false }), i.toast("\u5DF2\u5173\u95ED\u7701\u7535\u6A21\u5F0F\u4EE5\u542F\u7528\u5B9E\u65F6\u97F3\u6548"));
    let l = { ...i.studio, fxEnabled: n };
    if (n && !l.selectedPresetId) {
      const r = Us[0];
      l = { ...l, selectedPresetId: r.id, eqGains: [...r.eqGains], preampDB: r.preampDB, bassPunch: r.bassPunch, detailExciter: r.detailExciter, transientClarity: r.transientClarity, tubeWarmth: r.tubeWarmth, stereoWidth: r.stereoWidth, spatialMode: r.spatialMode, spatialDepth: r.spatialDepth, reverbKind: r.reverbKind, reverbWetMix: r.reverbWetMix, dynamicsMode: r.dynamicsMode || l.dynamicsMode };
    }
    t({ studio: l }), bt(l, s().powerSaveMode), o();
  }, applyPreset: (n) => {
    const i = s(), r = [...Us, ...i.studio.customEqPresets].find((S) => S.id === n);
    if (!r) return;
    i.powerSaveMode && (t({ powerSaveMode: false }), i.toast("\u5DF2\u5173\u95ED\u7701\u7535\u6A21\u5F0F\u5E76\u5207\u6362\u97F3\u6548"));
    const w = { ...i.studio, fxEnabled: true, selectedPresetId: r.id, eqGains: [...r.eqGains], preampDB: r.preampDB, bassPunch: r.bassPunch, detailExciter: r.detailExciter, transientClarity: r.transientClarity, tubeWarmth: r.tubeWarmth, stereoWidth: r.stereoWidth, spatialMode: r.spatialMode, spatialDepth: r.spatialDepth, reverbKind: r.reverbKind, reverbWetMix: r.reverbWetMix, dynamicsMode: r.dynamicsMode || i.studio.dynamicsMode };
    t({ studio: w }), bt(w, false), o();
  }, setEqBand: (n, i) => {
    const l = s(), r = [...l.studio.eqGains];
    r[n] = Math.max(-12, Math.min(12, i));
    const w = { ...l.studio, fxEnabled: true, selectedPresetId: "custom.manual", eqGains: r };
    t({ studio: w, powerSaveMode: false }), bt(w, false), o();
  }, setStudioField: (n, i) => {
    const l = s(), r = { ...l.studio, [n]: i };
    t({ studio: r }), bt(r, l.powerSaveMode), o();
  }, setCarAudioOptimization: (n) => {
    const i = s(), l = n ? "car_audio" : "none", r = { ...i.studio, deviceProfile: l, fxEnabled: n ? true : i.studio.fxEnabled };
    t({ studio: r, powerSaveMode: n ? false : i.powerSaveMode }), bt(r, s().powerSaveMode), o(), i.toast(n ? "\u5DF2\u5F00\u542F\u8F66\u8F7D\u97F3\u54CD\u4F18\u5316" : "\u5DF2\u5173\u95ED\u8F66\u8F7D\u97F3\u54CD\u4F18\u5316");
  }, setTuning: (n) => {
    const i = s(), l = { ...i.studio.tuning, ...n }, r = { ...i.studio.perTrackTuning };
    i.studio.rememberPerTrackTuning && i.currentTrack && (r[Te(i.currentTrack)] = l);
    const w = { ...i.studio, tuning: l, perTrackTuning: r };
    t({ studio: w, powerSaveMode: false }), bt(w, false), w.metronomeEnabled && w.currentTheory && zs.setConfig({ bpm: Math.round(w.currentTheory.bpm * l.playbackSpeed) }), o();
  }, resetTuning: () => {
    const n = s(), i = { ...n.studio.perTrackTuning };
    n.currentTrack && delete i[Te(n.currentTrack)];
    const l = { ...n.studio, tuning: { ...Ht }, perTrackTuning: i, abLoopStart: null, abLoopEnd: null };
    t({ studio: l }), bt(l, n.powerSaveMode), o(), n.toast("\u5DF2\u6062\u590D\u539F\u8C03\u4E0E 1.0x \u539F\u901F");
  }, setRememberPerTrackTuning: (n) => {
    const i = s(), l = { ...i.studio.perTrackTuning };
    n && i.currentTrack && (l[Te(i.currentTrack)] = i.studio.tuning), t({ studio: { ...i.studio, rememberPerTrackTuning: n, perTrackTuning: l } }), o();
  }, saveCustomEqPreset: (n) => {
    const i = s(), l = i.studio, r = { id: `custom.${Date.now()}`, name: n.trim() || `\u81EA\u5B9A\u4E49\u97F3\u6548 ${l.customEqPresets.length + 1}`, description: "\u7528\u6237\u81EA\u5B9A\u4E49 10 \u6BB5\u5747\u8861\u4E0E\u7A7A\u95F4\u53C2\u6570", category: "custom", eqGains: [...l.eqGains], preampDB: l.preampDB, bassPunch: l.bassPunch, detailExciter: l.detailExciter, transientClarity: l.transientClarity, tubeWarmth: l.tubeWarmth, stereoWidth: l.stereoWidth, spatialMode: l.spatialMode, spatialDepth: l.spatialDepth, reverbKind: l.reverbKind, reverbWetMix: l.reverbWetMix, dynamicsMode: l.dynamicsMode, isCustom: true }, w = [r, ...l.customEqPresets];
    t({ studio: { ...l, customEqPresets: w, selectedPresetId: r.id } }), o(), i.toast(`\u5DF2\u4FDD\u5B58\u97F3\u6548\u9884\u8BBE\u300C${r.name}\u300D`);
  }, deleteCustomEqPreset: (n) => {
    t((i) => ({ studio: { ...i.studio, customEqPresets: i.studio.customEqPresets.filter((l) => l.id !== n) } })), o();
  }, saveCustomTuningPreset: (n) => {
    const i = s(), l = { id: `tuning.${Date.now()}`, name: n.trim() || `\u81EA\u5B9A\u4E49\u8C03\u97F3 ${i.studio.customTuningPresets.length + 1}`, settings: { ...i.studio.tuning } };
    t({ studio: { ...i.studio, customTuningPresets: [l, ...i.studio.customTuningPresets] } }), o(), i.toast(`\u5DF2\u4FDD\u5B58\u8C03\u97F3\u9884\u8BBE\u300C${l.name}\u300D`);
  }, deleteCustomTuningPreset: (n) => {
    t((i) => ({ studio: { ...i.studio, customTuningPresets: i.studio.customTuningPresets.filter((l) => l.id !== n) } })), o();
  }, toggleMetronome: () => {
    var l;
    const n = s(), i = !n.studio.metronomeEnabled;
    if (i) {
      const r = ((l = n.studio.currentTheory) == null ? void 0 : l.bpm) || 112;
      zs.setConfig({ bpm: Math.round(r * n.studio.tuning.playbackSpeed), timeSignature: n.studio.metronomeSignature, volume: n.studio.metronomeVolume }), zs.start();
    } else zs.stop();
    t({ studio: { ...n.studio, metronomeEnabled: i } });
  }, setMetronomeSignature: (n) => {
    zs.setConfig({ timeSignature: n }), t((i) => ({ studio: { ...i.studio, metronomeSignature: n } }));
  }, setAbLoop: (n) => {
    const i = s();
    if (n === "clear") t({ studio: { ...i.studio, abLoopStart: null, abLoopEnd: null } }), i.toast("\u5DF2\u6E05\u9664 A-B \u5FAA\u73AF");
    else if (n === "A") t({ studio: { ...i.studio, abLoopStart: i.currentTime, abLoopEnd: null } }), i.toast(`\u5DF2\u8BBE\u5B9A A \u70B9\uFF1A${i.currentTime.toFixed(1)}s`);
    else {
      if (i.studio.abLoopStart == null || i.currentTime <= i.studio.abLoopStart + 0.5) {
        i.toast("\u8BF7\u5148\u8BBE\u5B9A\u65E9\u4E8E\u5F53\u524D\u4F4D\u7F6E\u7684 A \u70B9");
        return;
      }
      t({ studio: { ...i.studio, abLoopEnd: i.currentTime } }), i.toast(`\u5DF2\u5F00\u542F A-B \u5FAA\u73AF\uFF1A${i.studio.abLoopStart.toFixed(1)}s - ${i.currentTime.toFixed(1)}s`);
    }
  }, refreshPluginsAndLX: async () => {
    const [n, i] = await Promise.all([window.codaAPI.listPlugins(), window.codaAPI.listLXSources()]), l = n.sources || [], r = new Set(l.map((P) => P.id));
    let w = s().activeSourceId;
    l.length > 0 && !l.some((P) => P.id === w) && (w = l[0].id);
    const S = {};
    for (const [P, k] of Object.entries(s().platformLikedBySource || {})) r.has(P) ? S[P] = k : (Ct(Ls, P), Ct(Is, P));
    t({ plugins: n.plugins || [], activeSources: l, bundledAvailable: !!n.bundledAvailable, lxSources: i || [], activeSourceId: w, platformLikedBySource: S });
  }, saveAccount: async (n, i) => {
    Ct(Ls, n), Ct(Is, n);
    const l = await window.codaAPI.saveAccount(n, i);
    t({ accounts: l }), s().activeSourceId === n && s().syncPlatformLibrary(n), s().syncAllPlatformLikes(true);
  }, logoutAccount: async (n) => {
    Ct(Ls, n), Ct(Is, n);
    try {
      await window.codaAPI.invokePlugin(n, "auth@1", "logout", []);
    } catch {
    }
    const i = await window.codaAPI.saveAccount(n, null), l = { ...s().platformLikedBySource };
    delete l[n], t({ accounts: i, platformLikedBySource: l, ...s().activeSourceId === n ? { platformLikedTracks: [], platformCreatedPlaylists: [], platformSubscribedPlaylists: [], platformRecentTracks: [], syncingPlatformLibrary: false } : {} }), s().toast("\u5DF2\u9000\u51FA\u5F53\u524D\u5E73\u53F0\u8D26\u53F7");
  }, reloadAccounts: (n) => {
    for (const i of Object.keys(s().platformLikedBySource || {})) n[i] || (Ct(Ls, i), Ct(Is, i));
    t({ accounts: n }), s().syncPlatformLibrary(s().activeSourceId), s().syncAllPlatformLikes(true);
  }, addRecognitionHistory: (n) => {
    const i = [n, ...s().recognitionHistory].slice(0, 80);
    t({ recognitionHistory: i }), window.codaAPI.patchStorage({ recognitionHistory: i });
  }, setAutoResumeOnLaunch: (n) => {
    const m = n ? "everyLaunch" : "off"; t({ autoResumeOnLaunch: n, autoPlayMode: m }), o(), s().toast(n ? "\u5DF2\u5F00\u542F\u300C\u6253\u5F00\u5E94\u7528\u81EA\u52A8\u7EE7\u7EED\u64AD\u653E\u300D" : "\u5DF2\u5173\u95ED\u542F\u52A8\u81EA\u52A8\u7EED\u64AD\uFF08\u66F4\u7701\u7535\uFF09");
  }, setAutoPlayMode: (n) => {
    const m = codaNormalizeAutoPlay(n, false); t({ autoPlayMode: m, autoResumeOnLaunch: m !== "off" }), o(), s().toast(m === "off" ? "\u5DF2\u5173\u95ED\u542F\u52A8\u81EA\u52A8\u64AD\u653E\uFF08\u66F4\u7701\u7535\uFF09" : m === "firstLaunch" ? "\u5DF2\u8BBE\u4E3A\u300C\u9996\u6B21\u8FDB\u5165\u81EA\u52A8\u64AD\u653E\u300D" : "\u5DF2\u8BBE\u4E3A\u300C\u6BCF\u6B21\u6253\u5F00\u81EA\u52A8\u64AD\u653E\u300D");
  }, setPreferHighQualityWait: (n) => {
    t({ preferHighQualityWait: n }), o(), s().toast(n ? "\u5DF2\u5F00\u542F\u4F18\u5148\u7B49\u5F85\u9AD8\u97F3\u8D28\u6E90\uFF08\u9632\u6B62\u4F4E\u7801\u7387\u62A2\u8DD1\uFF09" : "\u5DF2\u5173\u95ED\u9AD8\u97F3\u8D28\u7B49\u5F85\uFF08\u4F18\u5148\u6781\u901F\u8D77\u64AD\uFF09");
  }, setMvEnabled: (n) => {
    t({ mvEnabled: n, ...n ? {} : { mvOpen: false } }), o(), s().toast(n ? "\u5DF2\u5F00\u542F\u591A\u5E73\u53F0\u9AD8\u6E05 MV \u5F71\u9662\uFF08\u70B9\u51FB\u64AD\u653E\u9875 MV \u6309\u94AE\u6309\u9700\u52A0\u8F7D\uFF09" : "\u5DF2\u5173\u95ED\u591A\u5E73\u53F0 MV \u529F\u80FD\uFF08\u96F6\u540E\u53F0\u5360\u7528\uFF09");
  }, setMvAutoFollowNext: (n) => {
    t({ mvAutoFollowNext: n }), o();
  }, setMvPreferredQuality: (n) => {
    t({ mvPreferredQuality: n }), o();
  }, setMvAudioMode: (n) => {
    t({ mvAudioMode: n }), o();
  }, setMvAspectMode: (n) => {
    t({ mvAspectMode: n }), o();
  }, setMvShowLyrics: (n) => {
    t({ mvShowLyrics: n }), o();
  }, setMvOpen: (n) => {
    if (n && !s().mvEnabled) {
      s().toast("\u8BF7\u5148\u5728\u300C\u8BBE\u7F6E \u2192 \u64AD\u653E\u4E0E\u901A\u7528\u300D\u5F00\u542F\u591A\u5E73\u53F0\u9AD8\u6E05 MV \u5F71\u9662");
      return;
    }
    t({ mvOpen: n });
  }, jumpToChorus: () => {
    const n = s();
    if (!n.currentTrack) return;
    const i = n.duration || (n.currentTrack.durationMs ? n.currentTrack.durationMs / 1e3 : 0), l = n.currentChorus || (i >= 15 ? On({ durationSec: i, lyrics: n.lyrics, clipDurationSec: n.chorusSurfDurationSec }) : null);
    if (!l) {
      n.toast("\u5F53\u524D\u6B4C\u66F2\u65F6\u957F\u4E0D\u8DB3\uFF0C\u6682\u65E0\u53EF\u8DF3\u8F6C\u9AD8\u6F6E\u70B9");
      return;
    }
    t({ currentChorus: l }), n.seekTo(l.startSec), !n.isPlaying && !n.isLoadingTrack && n.togglePlay(), n.toast(`\u5DF2\u8DF3\u8F6C\u81F3\u9AD8\u6F6E\uFF08${l.label} \xB7 ${Math.floor(l.startSec / 60)}:${String(Math.floor(l.startSec % 60)).padStart(2, "0")}\uFF09`);
  }, setChorusHighlightStyle: (n) => {
    t({ chorusHighlightStyle: n }), o();
  }, toggleChorusSurf: (n) => {
    const i = n !== void 0 ? n : !s().chorusSurfEnabled;
    t({ chorusSurfEnabled: i, chorusSurfSkipThisTrack: false });
    const l = s();
    if (i && l.currentTrack && l.isPlaying) {
      const r = l.currentChorus;
      r && l.currentTime < r.startSec - 1 && l.seekTo(r.startSec);
    }
    l.toast(i ? `\u5DF2\u5F00\u542F\u9AD8\u6F6E\u901F\u542C\u8FDE\u64AD\uFF08\u6BCF\u9996 ${l.chorusSurfDurationSec}s\uFF09` : "\u5DF2\u5173\u95ED\u9AD8\u6F6E\u901F\u542C\u8FDE\u64AD");
  }, setChorusSurfDurationSec: (n) => {
    const i = Math.max(10, Math.min(180, Math.round(n)));
    t({ chorusSurfDurationSec: i }), o(), s().toast(`\u9AD8\u6F6E\u901F\u542C\u65F6\u957F\uFF1A${i} \u79D2`);
  }, setChorusSurfScope: (n) => {
    t({ chorusSurfScope: n }), o(), s().toast(n === "all" ? "\u9AD8\u6F6E\u901F\u542C\u8303\u56F4\uFF1A\u5168\u90E8\u64AD\u653E\u751F\u6548" : "\u9AD8\u6F6E\u901F\u542C\u8303\u56F4\uFF1A\u4EC5\u63A8\u8350\u4E0E\u63A2\u7D22\u751F\u6548");
  }, skipChorusSurfForCurrentTrack: () => {
    t({ chorusSurfSkipThisTrack: true }), s().toast("\u672C\u9996\u5DF2\u5207\u6362\u4E3A\u542C\u5B8C\u6574\u7248\uFF0C\u4E0B\u4E00\u9996\u6062\u590D\u9AD8\u6F6E\u901F\u542C");
  }, setCustomLyricFont: async (n, i, l = "") => {
    var r, w;
    if (n && l) {
      const S = await ((w = (r = window.codaAPI) == null ? void 0 : r.readFontDataUrl) == null ? void 0 : w.call(r, l));
      if (S) {
        const k = await new FontFace(n, `url("${S}")`).load();
        document.fonts.add(k);
      }
    }
    t({ customLyricFontFamily: n, customLyricFontName: i || n || "", customLyricFontPath: l }), o(), j(), s().toast(n ? `\u5DF2\u5E94\u7528\u6B4C\u8BCD\u5B57\u4F53\uFF1A${i || n}` : "\u5DF2\u6062\u590D\u9ED8\u8BA4\u6B4C\u8BCD\u5B57\u4F53");
  }, importCustomLyricFont: async () => {
    var i, l;
    const n = await ((l = (i = window.codaAPI) == null ? void 0 : i.pickCustomLyricFont) == null ? void 0 : l.call(i));
    if (n) try {
      const w = await new FontFace(n.family, `url("${n.dataUrl}")`).load();
      document.fonts.add(w), t({ customLyricFontFamily: n.family, customLyricFontName: n.name, customLyricFontPath: n.path }), o(), j(), s().toast(`\u5DF2\u5BFC\u5165\u5E76\u542F\u7528\u6B4C\u8BCD\u5B57\u4F53\uFF1A${n.name}`);
    } catch (r) {
      s().toast(`\u5B57\u4F53\u52A0\u8F7D\u5931\u8D25\uFF1A${(r == null ? void 0 : r.message) || r}`);
    }
  }, resetCustomLyricFont: () => {
    t({ customLyricFontFamily: "", customLyricFontName: "", customLyricFontPath: "" }), o(), j(), s().toast("\u5DF2\u6062\u590D\u9ED8\u8BA4\u6B4C\u8BCD\u5B57\u4F53");
  }, setPlayerActionBarItems: (n) => {
    const i = n.length > 0 ? n : [...Jn];
    t({ playerActionBarItems: i }), o();
  }, setPlayerActionBarModalOpen: (n) => t({ playerActionBarModalOpen: n }), setLyricShareModalOpen: (n) => t({ lyricShareModalOpen: n }), setHeadphoneAutoPause: (n) => {
    t({ headphoneAutoPause: n }), o(), s().toast(n ? "\u5DF2\u5F00\u542F\u62D4\u8033\u673A\u81EA\u52A8\u6682\u505C" : "\u5DF2\u5173\u95ED\u62D4\u8033\u673A\u81EA\u52A8\u6682\u505C");
  }, setHeadphoneAutoResume: (n) => {
    t({ headphoneAutoResume: n }), o();
  }, setCoverTransitionStyle: (n) => {
    t({ coverTransitionStyle: n }), o();
  }, setRippleParams: (n) => {
    t((i) => ({ rippleDurationMs: n.durationMs ?? i.rippleDurationMs, rippleAmplitude: n.amplitude ?? i.rippleAmplitude, rippleFrequency: n.frequency ?? i.rippleFrequency })), o();
  }, setRoamingConfig: (n) => {
    t({ roamingConfig: n }), o();
  }, startRoamingQueue: async (n) => {
    n.length && (await s().playTrack(n[0], n), t({ isRoamingSession: true }));
  }, replaceRoamingTail: (n) => {
    const i = s();
    if (!i.queue.length || i.queueIndex < 0) {
      s().startRoamingQueue(n);
      return;
    }
    vt();
    const l = Un(fh(i.queue, i.queueIndex, n));
    t({ queue: l, isRoamingSession: true }), b(false), s().toast(`\u5DF2\u4E3A\u4F60\u5237\u65B0\u5C3E\u90E8\u63A8\u8350\u961F\u5217\uFF08\u65B0\u589E ${Math.max(0, l.length - (i.queueIndex + 1))} \u9996\uFF0C\u5F53\u524D\u64AD\u653E\u4E0D\u4E2D\u65AD\uFF09`);
  }, importPlatformHistory: async (n) => {
    var r, w;
    const i = await ((w = (r = window.codaAPI) == null ? void 0 : r.importPlatformHistory) == null ? void 0 : w.call(r, n));
    if (!i) return 0;
    t({ importedPlayHistory: i.importedPlayHistory || {} });
    const l = (i.results || []).reduce((S, P) => S + (P.count || 0), 0);
    return l > 0 ? s().toast(`\u5DF2\u540C\u6B65 ${i.results.length} \u4E2A\u5E73\u53F0\u5171 ${l} \u6761\u542C\u6B4C\u8BB0\u5F55\uFF08\u5DF2\u81EA\u52A8\u8D4B\u80FD\u805A\u5408\u6F2B\u6E38 2.0\uFF09`) : s().toast("\u5F53\u524D\u5DF2\u767B\u5F55\u5E73\u53F0\u6682\u672A\u8FD4\u56DE\u53EF\u5BFC\u5165\u7684\u6700\u8FD1\u542C\u6B4C\u8BB0\u5F55"), l;
  }, importExternalHistoryFile: async (n) => {
    var l, r;
    const i = await ((r = (l = window.codaAPI) == null ? void 0 : l.importExternalHistoryFile) == null ? void 0 : r.call(l, n));
    return i ? (t({ importedPlayHistory: i.importedPlayHistory || {} }), s().toast(`\u5DF2\u5BFC\u5165\u300C${i.snapshot.label}\u300D\u5171 ${i.snapshot.entries.length} \u9996\u66F2\u76EE\u8BB0\u5F55`), i.snapshot) : null;
  }, removeImportedHistorySnapshot: async (n) => {
    var l, r;
    const i = await ((r = (l = window.codaAPI) == null ? void 0 : l.removeImportedHistorySnapshot) == null ? void 0 : r.call(l, n));
    t({ importedPlayHistory: i || {} }), s().toast("\u5DF2\u79FB\u9664\u8BE5\u542C\u6B4C\u6570\u636E\u5FEB\u7167\uFF08\u672C\u673A\u8BB0\u5F55\u4E0D\u53D7\u5F71\u54CD\uFF09");
  }, isAlbumSubscribed: (n) => !!s().subscribedAlbums[`${n.source}:${n.id}`], isPlaylistSubscribed: (n) => !!s().subscribedPlaylists[`${n.source}:${n.id}`], toggleSubscribeAlbum: async (n) => {
    var k, A, R, F, q, $, V, X, B, U;
    const i = `${n.source}:${n.id}`, r = !!!s().subscribedAlbums[i], w = s().activeSources.find((ee) => ee.id === n.source);
    if (!!s().accounts[n.source] && (((R = (A = (k = w == null ? void 0 : w.capabilities) == null ? void 0 : k["mutations@1"]) == null ? void 0 : A.members) == null ? void 0 : R.includes("subscribeAlbum")) || (($ = (q = (F = w == null ? void 0 : w.capabilities) == null ? void 0 : F["library@1"]) == null ? void 0 : q.members) == null ? void 0 : $.includes("subscribeAlbum")))) {
      const ee = (B = (X = (V = w == null ? void 0 : w.capabilities) == null ? void 0 : V["mutations@1"]) == null ? void 0 : X.members) != null && B.includes("subscribeAlbum") ? "mutations@1" : "library@1";
      try {
        await window.codaAPI.invokePlugin(n.source, ee, "subscribeAlbum", [{ id: n.id, title: n.title, artists: n.artists, coverUrl: n.coverUrl, data: n.data }, r]);
      } catch (O) {
        s().toast(`\u540C\u6B65\u5E73\u53F0\u6536\u85CF\u4E13\u8F91\u5931\u8D25\uFF0C\u5DF2\u4FDD\u7559\u672C\u5730\u8BB0\u5F55\uFF1A${(O == null ? void 0 : O.message) || O}`);
      }
    }
    const P = { ...s().subscribedAlbums };
    return r ? P[i] = { id: n.id, source: n.source, title: n.title, artists: n.artists, coverUrl: n.coverUrl, savedAt: Date.now() } : delete P[i], t({ subscribedAlbums: P }), (U = window.codaAPI) == null || U.patchStorage({ subscribedAlbums: P }), s().toast(r ? `\u5DF2\u6536\u85CF\u6574\u5F20\u4E13\u8F91\uFF1A${n.title}` : `\u5DF2\u53D6\u6D88\u6536\u85CF\u4E13\u8F91\uFF1A${n.title}`), r;
  }, toggleSubscribePlaylist: async (n) => {
    var k, A, R, F, q, $, V, X, B, U;
    const i = `${n.source}:${n.id}`, r = !!!s().subscribedPlaylists[i], w = s().activeSources.find((ee) => ee.id === n.source);
    if (!n.isLocal && !!s().accounts[n.source] && (((R = (A = (k = w == null ? void 0 : w.capabilities) == null ? void 0 : k["mutations@1"]) == null ? void 0 : A.members) == null ? void 0 : R.includes("subscribePlaylist")) || (($ = (q = (F = w == null ? void 0 : w.capabilities) == null ? void 0 : F["library@1"]) == null ? void 0 : q.members) == null ? void 0 : $.includes("subscribePlaylist")))) {
      const ee = (B = (X = (V = w == null ? void 0 : w.capabilities) == null ? void 0 : V["mutations@1"]) == null ? void 0 : X.members) != null && B.includes("subscribePlaylist") ? "mutations@1" : "library@1";
      try {
        await window.codaAPI.invokePlugin(n.source, ee, "subscribePlaylist", [{ id: n.id, title: n.title, coverUrl: n.coverUrl, data: n.data }, r]);
      } catch (O) {
        s().toast(`\u540C\u6B65\u5E73\u53F0\u6536\u85CF\u6B4C\u5355\u5931\u8D25\uFF0C\u5DF2\u4FDD\u7559\u672C\u5730\u8BB0\u5F55\uFF1A${(O == null ? void 0 : O.message) || O}`);
      }
    }
    const P = { ...s().subscribedPlaylists };
    return r ? P[i] = { id: n.id, source: n.source, title: n.title, coverUrl: n.coverUrl, savedAt: Date.now() } : delete P[i], t({ subscribedPlaylists: P }), (U = window.codaAPI) == null || U.patchStorage({ subscribedPlaylists: P }), s().toast(r ? `\u5DF2\u6536\u85CF\u6B4C\u5355\uFF1A${n.title}` : `\u5DF2\u53D6\u6D88\u6536\u85CF\u6B4C\u5355\uFF1A${n.title}`), r;
  }, exportDownloadedTracks: async (n) => {
    var l, r;
    const i = await ((r = (l = window.codaAPI) == null ? void 0 : l.exportTracks) == null ? void 0 : r.call(l, n));
    return i ? (s().toast(`\u5DF2\u5BFC\u51FA ${i.exported} \u9996\u97F3\u9891\u81F3\u76EE\u6807\u6587\u4EF6\u5939${i.skipped ? `\uFF08\u8DF3\u8FC7 ${i.skipped} \u9996\u7F3A\u5931\u6587\u4EF6\uFF09` : ""}`), i) : null;
  } };
});
function or(t, s) {
  const a = Math.max(-1, Math.min(1, t)), o = a * 0.62 + (t - a) * 0.25, u = Math.min(0.6, Math.abs(a) * 0.16 + Math.max(0, Math.abs(t) - 1) * 0.05);
  return { transform: `translateX(${o * 100}%) perspective(calc(var(--side,310px) / .24)) rotateY(${-a * 66}deg) scale(${1 - Math.abs(a) * 0.1})`, zIndex: Math.round(500 - 30 * Math.abs(t)), filter: "brightness(" + (1 - u) + ")", transition: s ? "none" : void 0 };
}
function rr(t, s, a) {
  const o = M.useRef(null), u = M.useRef(false), [f, y] = M.useState(0);
  return { events: { onPointerDown(x) {
    u.current = false, !(x.button !== 0 || t < 2 || x.target.closest("button")) && (o.current = x.clientX);
  }, onPointerMove(x) {
    var v;
    if (o.current == null || !x.buttons) return;
    const g = o.current - x.clientX;
    if (!u.current && Math.abs(g) < 5) return;
    u.current = true, x.currentTarget.setPointerCapture(x.pointerId);
    const p = ((v = x.currentTarget.querySelector(".ios-coverflow-track")) == null ? void 0 : v.offsetWidth) || 320;
    y(Math.min(4, Math.max(-4, g / (p * 0.42))));
  }, onPointerUp() {
    if (u.current && t) {
      const x = Math.round(f);
      s((g) => a ? ((g + x) % t + t) % t : Math.max(0, Math.min(t - 1, g + x)));
    }
    y(0), o.current = null;
  }, onPointerCancel() {
    y(0), o.current = null, u.current = false;
  }, onPointerLeave() {
    u.current || (o.current = null);
  }, onClickCapture(x) {
    u.current && x.detail && (x.preventDefault(), x.stopPropagation()), u.current = false;
  } }, shift: f };
}
function lr() {
  const t = d.getState();
  return t.nowPlayingOpen || t.drivingModeOpen || t.queueDrawerOpen || t.contextMenu || t.detailedEqOpen || t.moreTuningOpen;
}
const zh = { netease: { badge: "\u7F51\u6613\u4E91", gradient: "radial-gradient(circle at 28% 32%, #ff9385 0%, #e04646 46%, #8f1d28 100%)" }, qq: { badge: "QQ \u97F3\u4E50", gradient: "radial-gradient(circle at 72% 24%, #facc15 0%, #5ea832 48%, #156e4b 100%)" }, kugou: { badge: "\u9177\u72D7", gradient: "radial-gradient(circle at 65% 40%, #60a5fa 0%, #2563eb 50%, #1e3a8a 100%)" }, qishui: { badge: "\u6C7D\u6C34", gradient: "radial-gradient(circle at 30% 35%, #a3e635 0%, #22c55e 52%, #0f766e 100%)" }, bodian: { badge: "\u6CE2\u70B9", gradient: "radial-gradient(circle at 38% 30%, #f472b6 0%, #a855f7 52%, #4338ca 100%)" }, kuwo: { badge: "\u9177\u6211", gradient: "radial-gradient(circle at 60% 30%, #fbbf24 0%, #ea580c 55%, #9a3412 100%)" } };
function Qi(t, s) {
  const a = zh[t];
  return { badge: (a == null ? void 0 : a.badge) || s || t, gradient: (a == null ? void 0 : a.gradient) || "radial-gradient(circle at 32% 30%, var(--accent) 0%, color-mix(in srgb, var(--accent) 55%, #1e1b4b) 100%)" };
}
const cr = () => {
  const t = d((w) => w.activeSourceId), s = d((w) => w.activeSources), a = d((w) => w.likedTracks), o = d((w) => w.platformLikedTracks), u = d((w) => w.platformCreatedPlaylists), f = d((w) => w.platformSubscribedPlaylists), y = d((w) => w.localPlaylists), m = d((w) => w.downloadedTracks), x = d((w) => w.localTracks), g = d(fa), p = d((w) => w.openPlaylist), v = d((w) => w.playTrack), N = d((w) => w.setTab), c = d((w) => w.toast), [h, b] = M.useState(0), T = M.useRef(0), j = s.find((w) => w.id === t), L = M.useMemo(() => new Map(s.map((w) => [w.id, w.name])), [s]), D = M.useMemo(() => {
    var R, F, q, $, V, X, B;
    const w = [], S = /* @__PURE__ */ new Map();
    for (const U of o) S.set(`${U.source}:${U.id}`, U);
    for (const U of a) S.set(`${U.source}:${U.id}`, U);
    const P = Array.from(S.values()), k = g, A = Qi(t, j == null ? void 0 : j.shortName);
    w.push({ id: "__liked__", title: "\u6211\u559C\u6B22\u7684\u97F3\u4E50", subtitle: P.length + " \u9996\u6B4C", badge: A.badge, coverUrl: (R = P[0]) == null ? void 0 : R.coverUrl, gradient: A.gradient, kind: "liked", tracks: P }), k.length && w.push({ id: "__recent__", title: "\u6700\u8FD1\u64AD\u653E", subtitle: k.length + " \u9996\u6B4C", badge: "\u6700\u8FD1", coverUrl: (F = k[0]) == null ? void 0 : F.coverUrl, gradient: A.gradient, kind: "recent", tracks: k });
    for (const U of [...u, ...f]) {
      const ee = Qi(U.source, L.get(U.source));
      w.push({ id: `pl_${U.source}_${U.id}`, title: U.title, subtitle: `${L.get(U.source) || ee.badge}${U.trackCount ? ` \xB7 ${U.trackCount} \u9996\u6B4C` : ""}`, badge: ee.badge, coverUrl: U.coverUrl, gradient: ee.gradient, kind: "playlist", playlist: U });
    }
    for (const U of y) w.push({ id: `local_${U.id}`, title: U.title, subtitle: `\u672C\u5730\u6B4C\u5355 \xB7 ${((q = U.tracks) == null ? void 0 : q.length) || U.trackCount || 0} \u9996\u6B4C`, badge: "\u672C\u5730", coverUrl: U.coverUrl || ((V = ($ = U.tracks) == null ? void 0 : $[0]) == null ? void 0 : V.coverUrl), gradient: "linear-gradient(135deg, #ec4899, #8b5cf6)", kind: "playlist", playlist: U });
    return m.length > 0 && w.push({ id: "__downloaded__", title: "\u5DF2\u4E0B\u8F7D\u79BB\u7EBF\u97F3\u4E50", subtitle: `\u79BB\u7EBF\u7F13\u5B58 \xB7 ${m.length} \u9996\u6B4C`, badge: "\u79BB\u7EBF", coverUrl: (X = m[0]) == null ? void 0 : X.coverUrl, gradient: "linear-gradient(135deg, #0ea5e9, #2563eb)", kind: "downloaded", tracks: m }), x.length > 0 && w.push({ id: "__local_tracks__", title: "\u672C\u5730\u65E0\u635F\u97F3\u4E50", subtitle: `\u672C\u673A\u78C1\u76D8 \xB7 ${x.length} \u9996\u6B4C`, badge: "\u672C\u5730", coverUrl: (B = x[0]) == null ? void 0 : B.coverUrl, gradient: "linear-gradient(135deg, #10b981, #047857)", kind: "local", tracks: x }), w;
  }, [t, j, a, o, u, f, y, m, x, g, L]), E = Math.max(0, Math.min(D.length - 1, h)), I = D[E], n = rr(D.length, b, true);
  M.useEffect(() => {
    const w = (S) => {
      var k, A;
      const P = (A = (k = S.target) == null ? void 0 : k.tagName) == null ? void 0 : A.toLowerCase();
      lr() || P === "input" || P === "textarea" || P === "select" || (S.key === "ArrowRight" && !S.ctrlKey && !S.altKey ? b((R) => D.length ? (R + 1) % D.length : 0) : S.key === "ArrowLeft" && !S.ctrlKey && !S.altKey && b((R) => D.length ? (R - 1 + D.length) % D.length : 0));
    };
    return window.addEventListener("keydown", w), () => window.removeEventListener("keydown", w);
  }, [D.length]);
  const i = (w) => {
    const S = Date.now();
    if (S - T.current < 140) return;
    const P = Math.abs(w.deltaX) > Math.abs(w.deltaY) ? w.deltaX : w.deltaY;
    Math.abs(P) < 12 || (T.current = S, b((k) => D.length ? P > 0 ? (k + 1) % D.length : (k - 1 + D.length) % D.length : 0));
  }, l = (w) => {
    w.kind === "liked" || w.kind === "recent" ? N(w.kind) : w.kind === "downloaded" || w.kind === "local" ? N(w.kind === "local" ? "files" : "local") : w.playlist && p(w.playlist);
  }, r = async (w, S) => {
    var P;
    if (S.stopPropagation(), w.tracks && w.tracks.length > 0) {
      await v(w.tracks[0], w.tracks);
      return;
    }
    if (w.playlist) {
      if (w.playlist.isLocal && ((P = w.playlist.tracks) != null && P.length)) {
        await v(w.playlist.tracks[0], w.playlist.tracks);
        return;
      }
      try {
        const k = await window.codaAPI.invokePlugin(w.playlist.source, "catalog@1", "getPlaylistDetail", [{ id: w.playlist.id, title: w.playlist.title, coverUrl: w.playlist.coverUrl, data: w.playlist.data }]), A = ((k == null ? void 0 : k.songs) || []).map((R) => $e(R, w.playlist.source));
        if (A.length > 0) {
          await v(A[0], A);
          return;
        }
      } catch {
      }
      p(w.playlist);
    } else c("\u8BE5\u96C6\u5408\u6682\u65E0\u53EF\u64AD\u653E\u6B4C\u66F2");
  };
  return e.jsxs("div", { className: "ios-coverflow-page", onWheel: i, children: [e.jsx("div", { className: "ios-coverflow-header", children: "\u97F3\u4E50\u5E93" }), e.jsxs("div", { className: "ios-coverflow-stage", ...n.events, children: [D.length > 1 && e.jsx("button", { className: "ios-cf-arrow left", onClick: () => b((w) => (w - 1 + D.length) % D.length), title: "\u4E0A\u4E00\u4E2A", children: e.jsx(Rs, { size: 22 }) }), e.jsx("div", { className: "ios-coverflow-track", children: D.map((w, S) => {
    const P = D.length;
    let k = S - E;
    if (P >= 5) {
      const R = Math.floor(P / 2);
      k > R && (k -= P), k < -R && (k += P);
    }
    if (Math.abs(k) > 10) return null;
    const A = k === 0;
    return e.jsxs("div", { className: `ios-cf-item ${A ? "center" : ""}`, style: or(k - n.shift, n.shift !== 0), onClick: () => {
      A ? l(w) : b(S);
    }, children: [e.jsxs("div", { className: "ios-cf-card", style: { background: w.gradient }, children: [w.coverUrl && e.jsx("img", { src: w.coverUrl, alt: w.title, draggable: false }), A && e.jsx("button", { className: "ios-cf-play", onClick: (R) => void r(w, R), title: `\u64AD\u653E\u300C${w.title}\u300D`, children: e.jsx(Be, { size: 20, fill: "#fff", color: "#fff", style: { marginLeft: 2 } }) })] }), e.jsx("div", { className: "ios-cf-reflection", "aria-hidden": "true", style: { background: w.gradient }, children: w.coverUrl && e.jsx("img", { src: w.coverUrl, alt: "", draggable: false }) })] }, w.id);
  }) }), D.length > 1 && e.jsx("button", { className: "ios-cf-arrow right", onClick: () => b((w) => (w + 1) % D.length), title: "\u4E0B\u4E00\u4E2A", children: e.jsx(Oe, { size: 22 }) })] }), I && e.jsxs("div", { className: "ios-coverflow-caption", onClick: () => l(I), children: [e.jsx("div", { className: "ios-cf-title", children: I.title }), e.jsx("div", { className: "ios-cf-sub", children: I.subtitle })] })] });
}, fs = ({ title: t, tracks: s, loading: a = false, emptyText: o = "\u6682\u65E0\u66F2\u76EE", fallbackCover: u, showBack: f = true, onBack: y, rightActions: m, onSwitchToList: x, context: g }) => {
  var ee;
  const p = d((O) => O.goBack), v = d((O) => O.playTrack), N = d((O) => O.togglePlay), c = d((O) => O.currentTrack), h = d((O) => O.isPlaying), b = d((O) => O.openTrackContextMenu), T = d((O) => O.navigateToArtistByTrack), j = d((O) => O.motionCover), L = d((O) => O.powerSaveMode), D = d((O) => !!O.youtubeSession), [E, I] = M.useState(0), [n, i] = M.useState(null), [l, r] = M.useState(false), w = M.useRef(0), S = M.useRef(null), P = `${t}:${s.length}:${((ee = s[0]) == null ? void 0 : ee.id) || ""}`;
  M.useEffect(() => {
    if (s.length === 0) {
      I(0);
      return;
    }
    if (c) {
      const O = s.findIndex((W) => W.id === c.id && W.source === c.source);
      if (O >= 0) {
        I(O);
        return;
      }
    }
    I(0);
  }, [P]);
  const k = s.length, A = k >= 7, R = rr(k, I, A), F = k > 0 ? Math.max(0, Math.min(k - 1, E)) : 0, q = k > 0 ? s[F] : null, $ = !j.enabled || j.networkPolicy === "off" || j.pauseOnFastScroll && l || j.pauseInPowerSave && L || j.pauseDuringYouTube && D || j.pauseInBackground && typeof document < "u" && document.documentElement.hasAttribute("data-suspend-effects");
  M.useEffect(() => {
    var te;
    if (i(null), $ || !q || !((te = window.codaAPI) != null && te.resolveMotionCover)) return;
    let O = false;
    const W = window.setTimeout(() => {
      var se;
      window.codaAPI.resolveMotionCover({ title: q.title, artists: q.artists, album: q.album, explicitVideoUrl: (se = q.data) == null ? void 0 : se.motionCoverUrl }).then((J) => {
        !O && (J != null && J.url) && i(J.url);
      }).catch(() => {
      });
    }, 340);
    return () => {
      O = true, window.clearTimeout(W);
    };
  }, [$, q == null ? void 0 : q.source, q == null ? void 0 : q.id]);
  const V = (O) => {
    k <= 1 || (r(true), S.current && window.clearTimeout(S.current), S.current = window.setTimeout(() => r(false), 320), I((W) => A ? (W + O + k) % k : Math.max(0, Math.min(k - 1, W + O))));
  };
  M.useEffect(() => {
    const O = (W) => {
      var se, J;
      const te = (J = (se = W.target) == null ? void 0 : se.tagName) == null ? void 0 : J.toLowerCase();
      lr() || te === "input" || te === "textarea" || te === "select" || (W.key === "ArrowRight" && !W.ctrlKey && !W.altKey ? (W.preventDefault(), V(1)) : W.key === "ArrowLeft" && !W.ctrlKey && !W.altKey && (W.preventDefault(), V(-1)));
    };
    return window.addEventListener("keydown", O), () => window.removeEventListener("keydown", O);
  }, [k, A]);
  const X = (O) => {
    const W = Date.now();
    if (W - w.current < 110) return;
    const te = Math.abs(O.deltaX) > Math.abs(O.deltaY) ? O.deltaX : O.deltaY;
    Math.abs(te) < 10 || (w.current = W, V(te > 0 ? 1 : -1));
  }, B = async (O, W) => {
    W == null || W.stopPropagation(), (c == null ? void 0 : c.id) === O.id && (c == null ? void 0 : c.source) === O.source ? await N() : await v(O, s);
  }, U = M.useMemo(() => {
    if (k === 0) return [];
    const O = [], W = 10;
    if (A) {
      const te = /* @__PURE__ */ new Set();
      for (let se = -Math.min(Math.floor(k / 2), W); se <= W; se++) {
        const J = (F + se + k * 4) % k;
        te.has(J) || (te.add(J), O.push({ track: s[J], idx: J, offset: se }));
      }
    } else {
      const te = Math.max(0, F - W), se = Math.min(k - 1, F + W);
      for (let J = te; J <= se; J++) O.push({ track: s[J], idx: J, offset: J - F });
    }
    return O;
  }, [s, k, F, A]);
  return e.jsxs("div", { className: "ios-coverflow-page", onWheel: X, children: [f && e.jsx("button", { className: "ios-cf-back-btn", onClick: () => y ? y() : p(), title: "\u8FD4\u56DE", children: e.jsx(Rs, { size: 21, strokeWidth: 2.2 }) }), (m || x) && e.jsxs("div", { className: "ios-cf-top-actions", children: [m, x && e.jsxs("button", { className: "pill-chip", style: { height: 34, padding: "0 12px" }, onClick: x, title: "\u5207\u6362\u4E3A\u5217\u8868\u89C6\u56FE", children: [e.jsx(ui, { size: 14 }), " \u5217\u8868"] })] }), e.jsx("div", { className: "ios-coverflow-header", title: t, children: t }), a && k === 0 ? e.jsxs("div", { style: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, color: "var(--text-sec)" }, children: [e.jsx(Ze, { size: 26, className: "spin" }), e.jsx("span", { style: { fontSize: 13.5 }, children: "\u6B63\u5728\u52A0\u8F7D\u66F2\u76EE\u2026" })] }) : k === 0 ? e.jsxs("div", { style: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, color: "var(--text-sec)", textAlign: "center", maxWidth: 420 }, children: [e.jsx(ps, { size: 42, style: { opacity: 0.35 } }), e.jsx("div", { style: { fontSize: 14, lineHeight: 1.6 }, children: o })] }) : e.jsxs(e.Fragment, { children: [e.jsxs("div", { className: "ios-coverflow-stage", ...R.events, children: [k > 1 && (A || F > 0) && e.jsx("button", { className: "ios-cf-arrow left", onClick: () => V(-1), title: "\u4E0A\u4E00\u9996", children: e.jsx(Rs, { size: 22 }) }), e.jsx("div", { className: "ios-coverflow-track", children: U.map(({ track: O, idx: W, offset: te }) => {
    const se = te === 0, J = h && (c == null ? void 0 : c.id) === O.id && (c == null ? void 0 : c.source) === O.source, ne = O.coverUrl || u, _ = Qi(O.source);
    return e.jsxs("div", { className: `ios-cf-item ${se ? "center" : ""}`, style: or(te - R.shift, R.shift !== 0), onClick: () => {
      se ? B(O) : I(W);
    }, onContextMenu: (me) => {
      me.preventDefault(), b(me.clientX, me.clientY, O, g);
    }, children: [e.jsxs("div", { className: "ios-cf-card", style: { background: _.gradient }, children: [se && n && !$ ? e.jsx("video", { src: n, autoPlay: true, loop: true, muted: true, playsInline: true, style: { width: "100%", height: "100%", objectFit: "cover", display: "block" } }) : ne ? e.jsx("img", { src: ne, alt: O.title, draggable: false, decoding: "async" }) : e.jsx("div", { style: { width: "100%", height: "100%", display: "grid", placeItems: "center", color: "rgba(255,255,255,0.85)" }, children: e.jsx(ps, { size: 64 }) }), se && e.jsx("button", { className: `ios-cf-play ${J ? "playing" : ""}`, onClick: (me) => void B(O, me), title: J ? "\u6682\u505C" : `\u64AD\u653E\u300A${O.title}\u300B`, children: J ? e.jsx(Cs, { size: 20, fill: "#fff", color: "#fff" }) : e.jsx(Be, { size: 20, fill: "#fff", color: "#fff", style: { marginLeft: 2 } }) })] }), e.jsx("div", { className: "ios-cf-reflection", "aria-hidden": "true", style: { background: _.gradient }, children: ne && e.jsx("img", { src: ne, alt: "", draggable: false, decoding: "async" }) })] }, `${O.source}:${O.id}:${W}`);
  }) }), k > 1 && (A || F < k - 1) && e.jsx("button", { className: "ios-cf-arrow right", onClick: () => V(1), title: "\u4E0B\u4E00\u9996", children: e.jsx(Oe, { size: 22 }) })] }), q && e.jsxs("div", { className: "ios-coverflow-caption", children: [e.jsx("div", { className: "ios-cf-title", onClick: () => void B(q), children: q.title }), e.jsxs("div", { className: "ios-cf-sub", children: [e.jsx("span", { className: "clickable-meta", onClick: () => void T(q), title: `\u524D\u5F80\u6B4C\u624B\uFF1A${q.artists}`, children: q.artists }), e.jsxs("span", { style: { opacity: 0.55, marginLeft: 8, fontSize: 12 }, children: [F + 1, " / ", k] })] })] })] })] });
}, ya = ({ tracks: t, localPlaylistId: s }) => {
  const a = d((v) => v.playTrack), o = d((v) => v.addToQueue), u = d((v) => v.toggleLike), f = d((v) => v.isLiked);
  d((v) => v.likedTracks), d((v) => v.platformLikedTracks);
  const y = d((v) => v.currentTrack), m = d((v) => v.isPlaying), x = d((v) => v.navigateToArtistByTrack), g = d((v) => v.navigateToAlbumByTrack), p = d((v) => v.openTrackContextMenu);
  return e.jsx("div", { className: "song-list", children: e.jsx(Ms, { tracks: t, stride: 60, children: (v, N) => {
    const c = (y == null ? void 0 : y.id) === v.id && (y == null ? void 0 : y.source) === v.source, h = f(v);
    return e.jsxs("div", { className: `song-row ${c ? "playing" : ""}`, onClick: () => void a(v, t), onContextMenu: (b) => {
      b.preventDefault(), p(b.clientX, b.clientY, v, s ? { localPlaylistId: s } : void 0);
    }, children: [e.jsx("div", { style: { display: "grid", placeItems: "center" }, children: c && m ? e.jsxs("div", { className: "eq-bars", children: [e.jsx("span", {}), e.jsx("span", {}), e.jsx("span", {})] }) : e.jsx("span", { style: { fontSize: 12, color: "var(--text-dim)" }, children: N + 1 }) }), v.coverUrl ? e.jsx("img", { className: "song-cover", src: v.coverUrl, alt: "", loading: "lazy", decoding: "async" }) : e.jsx("div", { className: "song-cover", style: { display: "grid", placeItems: "center" }, children: "\u266A" }), e.jsxs("div", { style: { minWidth: 0 }, children: [e.jsx("div", { className: "song-title", children: v.title }), e.jsx("div", { className: "song-artist", children: e.jsx("span", { className: "clickable-meta", onClick: (b) => {
      b.stopPropagation(), x(v);
    }, title: `\u524D\u5F80\u6B4C\u624B\uFF1A${v.artists}`, children: v.artists }) })] }), e.jsx("div", { className: "song-album", children: v.album ? e.jsx("span", { className: "clickable-meta", onClick: (b) => {
      b.stopPropagation(), g(v);
    }, title: `\u524D\u5F80\u4E13\u8F91\uFF1A${v.album}`, children: v.album }) : "\u2014" }), e.jsx("div", { className: "song-dur", children: v.durationMs ? Xe(v.durationMs / 1e3) : "" }), e.jsxs("div", { className: "song-actions", children: [e.jsx("button", { className: `icon-btn ${h ? "active" : ""}`, onClick: (b) => {
      b.stopPropagation(), u(v);
    }, children: e.jsx(tt, { size: 15, fill: h ? "currentColor" : "none" }) }), e.jsx("button", { className: "icon-btn", onClick: (b) => {
      b.stopPropagation(), o(v);
    }, children: e.jsx(Bt, { size: 15 }) })] })] }, `${v.source}-${v.id}-${N}`);
  } }) });
}, Lh = () => {
  var j;
  const t = d((L) => L.detailPlaylist), s = d((L) => L.layoutMode), a = d((L) => L.goBack), o = d((L) => L.playTrack), u = d((L) => L.subscribedPlaylists), f = d((L) => L.toggleSubscribePlaylist), y = d((L) => L.openTransferModal), [m, x] = M.useState([]), [g, p] = M.useState(""), [v, N] = M.useState(""), [c, h] = M.useState(false), [b, T] = M.useState(false);
  return M.useEffect(() => {
    T(false);
  }, [t == null ? void 0 : t.id, t == null ? void 0 : t.source]), M.useEffect(() => {
    if (!t) return;
    if (N(t.coverUrl || ""), p(t.description || ""), t.isLocal && t.tracks) {
      x(t.tracks);
      return;
    }
    let L = false;
    return h(true), window.codaAPI.invokePlugin(t.source, "catalog@1", "getPlaylistDetail", [{ id: t.id, title: t.title, type: t.type, coverUrl: t.coverUrl, description: t.description, data: t.data }]).then((D) => {
      var I, n;
      if (L) return;
      const E = ((D == null ? void 0 : D.songs) || []).map((i) => $e(i, t.source));
      x(E), (I = D == null ? void 0 : D.playlist) != null && I.description && p(D.playlist.description), (n = D == null ? void 0 : D.playlist) != null && n.coverUrl && N(D.playlist.coverUrl);
    }).catch(() => {
      L || x([]);
    }).finally(() => {
      L || h(false);
    }), () => {
      L = true;
    };
  }, [t == null ? void 0 : t.id, t == null ? void 0 : t.source, t == null ? void 0 : t.type, (j = t == null ? void 0 : t.tracks) == null ? void 0 : j.length]), t ? s === "ios_landscape" && !b ? e.jsx(fs, { title: t.title, tracks: m, loading: c, fallbackCover: v || t.coverUrl, emptyText: "\u8BE5\u6B4C\u5355\u6682\u65E0\u53EF\u663E\u793A\u7684\u66F2\u76EE", context: t.isLocal ? { localPlaylistId: t.id } : void 0, onSwitchToList: () => T(true) }) : e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }, children: [e.jsxs("button", { className: "btn", onClick: () => a(), children: [e.jsx(Bs, { size: 15 }), " \u8FD4\u56DE"] }), s === "ios_landscape" && e.jsxs("button", { className: "pill-chip", onClick: () => T(false), children: [e.jsx(Ft, { size: 14 }), " \u5C01\u9762\u6D41"] })] }), e.jsxs("div", { style: { display: "flex", gap: 24, alignItems: "flex-end", marginBottom: 24 }, children: [e.jsx("div", { style: { width: 190, height: 190, borderRadius: 18, overflow: "hidden", background: "var(--surface)", flexShrink: 0, boxShadow: "var(--shadow)" }, children: v ? e.jsx("img", { src: v, alt: "", style: { width: "100%", height: "100%", objectFit: "cover" } }) : e.jsx("div", { style: { height: "100%", display: "grid", placeItems: "center", fontSize: 48 }, children: "\u266A" }) }), e.jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [e.jsxs("div", { style: { fontSize: 12, fontWeight: 700, color: "var(--accent)", marginBottom: 6 }, children: [t.type === "chart" ? "\u6392\u884C\u699C" : "\u6B4C\u5355", " \xB7 ", t.source] }), e.jsx("h1", { style: { margin: "0 0 8px", fontSize: 28, fontWeight: 800 }, children: t.title }), g && e.jsx("p", { style: { margin: "0 0 14px", fontSize: 13, color: "var(--text-sec)", lineHeight: 1.55, maxHeight: 62, overflow: "hidden" }, children: g }), e.jsxs("div", { style: { display: "flex", gap: 10, flexWrap: "wrap" }, children: [e.jsxs("button", { className: "btn btn-primary", disabled: m.length === 0, onClick: () => m[0] && void o(m[0], m), children: [e.jsx(Be, { size: 15, fill: "currentColor" }), " \u64AD\u653E\u5168\u90E8 (", m.length, ")"] }), !t.isLocal && e.jsxs("button", { "data-subscribe-playlist": true, className: `btn ${u[`${t.source}:${t.id}`] ? "btn-solid-active" : ""}`, onClick: () => void f(t), children: [e.jsx(tt, { size: 15, fill: u[`${t.source}:${t.id}`] ? "currentColor" : "none" }), u[`${t.source}:${t.id}`] ? "\u5DF2\u6536\u85CF\u6B4C\u5355" : "\u6536\u85CF\u6B4C\u5355"] }), m.length > 0 && e.jsx("button", { className: "btn", onClick: () => y({ sourceLabel: t.title, tracks: m }), children: "\u6B4C\u5355\u6D41\u8F6C" })] })] })] }), c ? e.jsx("div", { style: { color: "var(--text-sec)" }, children: "\u6B63\u5728\u52A0\u8F7D\u6B4C\u5355\u66F2\u76EE\u2026" }) : e.jsx(ya, { tracks: m, localPlaylistId: t.isLocal ? t.id : void 0 })] }) : null;
}, Ih = () => {
  const t = d((c) => c.detailAlbum), s = d((c) => c.layoutMode), a = d((c) => c.goBack), o = d((c) => c.playTrack), u = d((c) => c.navigateToArtistByTrack), f = d((c) => c.subscribedAlbums), y = d((c) => c.toggleSubscribeAlbum), [m, x] = M.useState([]), [g, p] = M.useState(false), [v, N] = M.useState(false);
  return M.useEffect(() => {
    N(false);
  }, [t == null ? void 0 : t.id, t == null ? void 0 : t.source]), M.useEffect(() => {
    if (!t) return;
    let c = false;
    return p(true), window.codaAPI.invokePlugin(t.source, "catalog@1", "getAlbumDetail", [{ id: t.id, title: t.title }]).then((h) => {
      c || x(((h == null ? void 0 : h.songs) || []).map((b) => $e(b, t.source)));
    }).catch(() => {
      c || x([]);
    }).finally(() => {
      c || p(false);
    }), () => {
      c = true;
    };
  }, [t == null ? void 0 : t.id, t == null ? void 0 : t.source]), t ? s === "ios_landscape" && !v ? e.jsx(fs, { title: t.title, tracks: m, loading: g, fallbackCover: t.coverUrl, emptyText: "\u8BE5\u4E13\u8F91\u6682\u65E0\u66F2\u76EE", onSwitchToList: () => N(true) }) : e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }, children: [e.jsxs("button", { className: "btn", onClick: () => a(), children: [e.jsx(Bs, { size: 15 }), " \u8FD4\u56DE"] }), s === "ios_landscape" && e.jsxs("button", { className: "pill-chip", onClick: () => N(false), children: [e.jsx(Ft, { size: 14 }), " \u5C01\u9762\u6D41"] })] }), e.jsxs("div", { style: { display: "flex", gap: 24, alignItems: "flex-end", marginBottom: 24 }, children: [e.jsx("div", { style: { width: 190, height: 190, borderRadius: 18, overflow: "hidden", background: "var(--surface)", flexShrink: 0, boxShadow: "var(--shadow)" }, children: t.coverUrl ? e.jsx("img", { src: t.coverUrl, alt: "", style: { width: "100%", height: "100%", objectFit: "cover" } }) : e.jsx("div", { style: { height: "100%", display: "grid", placeItems: "center", fontSize: 48 }, children: "\u266A" }) }), e.jsxs("div", { children: [e.jsx("div", { style: { fontSize: 12, fontWeight: 700, color: "var(--accent)", marginBottom: 6 }, children: "\u4E13\u8F91" }), e.jsx("h1", { style: { margin: "0 0 6px", fontSize: 28, fontWeight: 800 }, children: t.title }), e.jsx("div", { className: "clickable-meta", style: { color: "var(--text-sec)", marginBottom: 14, display: "inline-block" }, onClick: () => {
    t.artists && u({ id: t.id, source: t.source, title: t.title, artists: t.artists });
  }, children: t.artists }), e.jsxs("div", { style: { display: "flex", gap: 10, flexWrap: "wrap" }, children: [e.jsxs("button", { className: "btn btn-primary", disabled: m.length === 0, onClick: () => m[0] && void o(m[0], m), children: [e.jsx(Be, { size: 15, fill: "currentColor" }), " \u64AD\u653E\u4E13\u8F91 (", m.length, ")"] }), e.jsxs("button", { "data-subscribe-album": true, className: `btn ${f[`${t.source}:${t.id}`] ? "btn-solid-active" : ""}`, onClick: () => void y(t), children: [e.jsx(tt, { size: 15, fill: f[`${t.source}:${t.id}`] ? "currentColor" : "none" }), f[`${t.source}:${t.id}`] ? "\u5DF2\u6536\u85CF\u6574\u5F20\u4E13\u8F91" : "\u6536\u85CF\u4E13\u8F91"] })] })] })] }), g ? e.jsx("div", { style: { color: "var(--text-sec)" }, children: "\u6B63\u5728\u52A0\u8F7D\u4E13\u8F91\u66F2\u76EE\u2026" }) : e.jsx(ya, { tracks: m })] }) : null;
}, $h = () => {
  const t = d((p) => p.detailArtist), s = d((p) => p.layoutMode), a = d((p) => p.goBack), o = d((p) => p.playTrack), [u, f] = M.useState([]), [y, m] = M.useState(false), [x, g] = M.useState(false);
  return M.useEffect(() => {
    g(false);
  }, [t == null ? void 0 : t.id, t == null ? void 0 : t.source]), M.useEffect(() => {
    if (!t) return;
    let p = false;
    return m(true), window.codaAPI.invokePlugin(t.source, "catalog@1", "getArtistDetail", [{ id: t.id, name: t.name }]).then((v) => {
      p || f(((v == null ? void 0 : v.songs) || []).map((N) => $e(N, t.source)));
    }).catch(() => {
      p || f([]);
    }).finally(() => {
      p || m(false);
    }), () => {
      p = true;
    };
  }, [t == null ? void 0 : t.id, t == null ? void 0 : t.source]), t ? s === "ios_landscape" && !x ? e.jsx(fs, { title: t.name, tracks: u, loading: y, fallbackCover: t.coverUrl, emptyText: "\u8BE5\u6B4C\u624B\u6682\u65E0\u70ED\u95E8\u6B4C\u66F2", onSwitchToList: () => g(true) }) : e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }, children: [e.jsxs("button", { className: "btn", onClick: () => a(), children: [e.jsx(Bs, { size: 15 }), " \u8FD4\u56DE"] }), s === "ios_landscape" && e.jsxs("button", { className: "pill-chip", onClick: () => g(false), children: [e.jsx(Ft, { size: 14 }), " \u5C01\u9762\u6D41"] })] }), e.jsxs("div", { style: { display: "flex", gap: 24, alignItems: "center", marginBottom: 24 }, children: [e.jsx("div", { style: { width: 150, height: 150, borderRadius: "50%", overflow: "hidden", background: "var(--surface)", flexShrink: 0, boxShadow: "var(--shadow)" }, children: t.coverUrl ? e.jsx("img", { src: t.coverUrl, alt: "", style: { width: "100%", height: "100%", objectFit: "cover" } }) : e.jsx("div", { style: { height: "100%", display: "grid", placeItems: "center", fontSize: 48 }, children: t.name.slice(0, 1) }) }), e.jsxs("div", { children: [e.jsx("div", { style: { fontSize: 12, fontWeight: 700, color: "var(--accent)", marginBottom: 6 }, children: "\u6B4C\u624B" }), e.jsx("h1", { style: { margin: "0 0 12px", fontSize: 30, fontWeight: 800 }, children: t.name }), e.jsxs("button", { className: "btn btn-primary", disabled: u.length === 0, onClick: () => u[0] && void o(u[0], u), children: [e.jsx(Be, { size: 15, fill: "currentColor" }), " \u64AD\u653E\u70ED\u95E8\u5355\u66F2 (", u.length, ")"] })] })] }), y ? e.jsx("div", { style: { color: "var(--text-sec)" }, children: "\u6B63\u5728\u52A0\u8F7D\u6B4C\u624B\u70ED\u95E8\u6B4C\u66F2\u2026" }) : e.jsx(ya, { tracks: u })] }) : null;
}, Eh = () => {
  const t = d((D) => D.wallpaperUrl), s = d((D) => D.wallpaperKind), a = d((D) => D.wallpaperOpacity), o = d((D) => D.wallpaperBlur), u = d((D) => D.themeMode), f = d((D) => D.nowPlayingOpen), y = d((D) => D.drivingModeOpen), m = d((D) => D.nowPlayingBgOpacity), x = d((D) => D.powerSaveMode), g = M.useRef(null), p = M.useRef(""), [v, N] = M.useState(null), c = s !== "none" && !!t, h = Math.max(0, Math.min(30, o));
  if (M.useEffect(() => (document.documentElement.setAttribute("data-has-wallpaper", c ? "true" : "false"), () => {
    document.documentElement.removeAttribute("data-has-wallpaper");
  }), [c]), M.useEffect(() => () => {
    p.current && (URL.revokeObjectURL(p.current), p.current = "");
  }, []), M.useEffect(() => {
    if (s !== "image" || !t || h === 0) {
      if (v !== null) {
        const I = p.current;
        p.current = "", N(null), I && requestAnimationFrame(() => requestAnimationFrame(() => URL.revokeObjectURL(I)));
      }
      return;
    }
    if (v && v.sourceUrl === t && v.blurPx === h) return;
    let D = false;
    const E = window.setTimeout(() => {
      const I = new Image();
      I.crossOrigin = "anonymous", I.onload = () => {
        if (!D) try {
          const i = Math.min(1, 1600 / Math.max(I.naturalWidth || 1, I.naturalHeight || 1)), l = Math.max(64, Math.round((I.naturalWidth || 1280) * i)), r = Math.max(64, Math.round((I.naturalHeight || 720) * i)), w = document.createElement("canvas");
          w.width = l, w.height = r;
          const S = w.getContext("2d");
          if (!S) return;
          const P = h * i, k = Math.ceil(P * 2.2);
          S.filter = `blur(${P.toFixed(1)}px)`, S.drawImage(I, -k, -k, l + k * 2, r + k * 2), w.toBlob((A) => {
            if (D || !A) return;
            const R = URL.createObjectURL(A), F = new Image();
            F.src = R;
            const q = () => {
              if (D) {
                URL.revokeObjectURL(R);
                return;
              }
              const $ = p.current;
              p.current = R, N({ sourceUrl: t, blurPx: h, blobUrl: R }), $ && $ !== R && requestAnimationFrame(() => requestAnimationFrame(() => URL.revokeObjectURL($)));
            };
            typeof F.decode == "function" ? F.decode().then(q, q) : (F.onload = q, F.onerror = () => URL.revokeObjectURL(R));
          }, "image/jpeg", 0.92);
        } catch {
        }
      }, I.src = t;
    }, 220);
    return () => {
      D = true, window.clearTimeout(E);
    };
  }, [s, t, h]), M.useEffect(() => {
    const D = g.current;
    if (!D || s !== "video") return;
    const E = () => {
      !((f || y) && m >= 96) && !x && !document.hidden ? D.play().catch(() => {
      }) : D.pause();
    };
    return E(), document.addEventListener("visibilitychange", E), () => document.removeEventListener("visibilitychange", E);
  }, [s, t, f, y, m, x]), !c) return null;
  const b = Math.max(0.1, Math.min(1, a / 100)), T = u === "dark" ? Math.max(0.18, 0.88 - b * 0.68) : Math.max(0.22, 0.9 - b * 0.64), j = u === "dark" ? `rgba(10, 12, 18, ${T.toFixed(3)})` : `rgba(246, 247, 251, ${T.toFixed(3)})`, L = !!(s === "image" && h > 0 && v && v.sourceUrl === t && v.blurPx === h && v.blobUrl);
  return e.jsxs("div", { className: "app-wallpaper-layer", "aria-hidden": "true", children: [s === "video" ? e.jsx("video", { ref: g, src: t, autoPlay: true, loop: true, muted: true, playsInline: true, preload: "auto", className: "app-wallpaper-media", style: { filter: h > 0 ? `blur(${h}px)` : "none", transform: "translate3d(0, 0, 0) scale(1.08)" } }, t) : e.jsxs(e.Fragment, { children: [e.jsx("img", { src: t, alt: "", decoding: "sync", className: "app-wallpaper-media", style: { filter: !L && h > 0 ? `blur(${h}px)` : "none", transform: h > 0 ? "translate3d(0, 0, 0) scale(1.08)" : "translate3d(0, 0, 0)", opacity: L ? 0 : 1 } }), L && v && e.jsx("img", { src: v.blobUrl, alt: "", decoding: "sync", className: "app-wallpaper-media", style: { filter: "none", transform: "translate3d(0, 0, 0)" } })] }), e.jsx("div", { className: "app-wallpaper-scrim", style: { background: j } })] });
};
function xa({ children: t }) {
  const s = d((o) => o.currentTime), a = d((o) => o.duration);
  return t(s, Math.max(0, Math.min(100, s / Math.max(1, a) * 100)));
}
function dr() {
  const t = d((o) => o.sleepTimerEndAt), [, s] = M.useReducer((o) => o + 1, 0), a = t ? Math.max(1, Math.ceil((t - Date.now()) / 6e4)) : 0;
  return M.useEffect(() => {
    if (!t || a <= 1) return;
    const o = window.setTimeout(s, Math.max(1, t - (a - 1) * 6e4 - Date.now() + 1));
    return () => window.clearTimeout(o);
  }, [t, a]), a;
}
let cs = null, Li = null;
const Et = { registerMv(t) {
  cs = t;
}, isMvAudioActive() {
  return cs !== null;
}, togglePlay() {
  return cs ? (cs.togglePlay(), true) : false;
}, seekBy(t) {
  return cs ? (cs.seekBy(t), true) : false;
}, setPreviewAudio(t) {
  Li = t;
}, setLiveVolume(t) {
  const s = Math.max(0, Math.min(1, t));
  cs && cs.setVolume(s), Li && (Li.volume = Math.max(0.05, s));
} }, Cn = ({ className: t = "coda-slider", style: s, ariaLabel: a = "\u97F3\u91CF", trackBg: o }) => {
  const u = d((h) => h.volume), f = d((h) => h.setVolume), [y, m] = M.useState(u), x = M.useRef(false), g = M.useRef(0);
  M.useEffect(() => {
    x.current || m(u);
  }, [u]);
  const p = (h) => {
    var L, D;
    const b = Math.max(0, Math.min(1, h));
    ve.setVolume(b), Et.setLiveVolume(b);
    const T = d.getState().youtubeSession, j = performance.now();
    T && j - g.current >= 80 && (g.current = j, (D = (L = window.codaAPI) == null ? void 0 : L.controlYouTube) == null || D.call(L, T.token, "volume", b));
  }, v = (h) => {
    x.current = false, f(h);
  }, N = Math.round(y * 100), c = { minWidth: 0, ...s, ...o ? { background: o(N) } : {} };
  return e.jsx("input", { type: "range", "aria-label": a, className: t, min: 0, max: 1, step: 0.01, value: y, style: c, onPointerDown: () => {
    x.current = true;
  }, onChange: (h) => {
    const b = Number(h.target.value);
    m(b), p(b), x.current || f(b);
  }, onPointerUp: (h) => {
    v(Number(h.currentTarget.value));
  }, onBlur: (h) => {
    x.current && v(Number(h.currentTarget.value));
  } });
};
function Zt(t, s, a, o) {
  const u = o == null ? void 0 : o.ignoreSelector, f = (o == null ? void 0 : o.closeOnBlur) !== false;
  M.useEffect(() => {
    if (!t) return;
    const y = (g) => {
      const p = g.target;
      if (p) {
        for (const v of s) if (v.current && v.current.contains(p)) return;
        u && p.closest(u) || a();
      }
    }, m = (g) => {
      g.key === "Escape" && (g.stopPropagation(), g.stopImmediatePropagation(), a());
    }, x = () => {
      f && a();
    };
    return window.addEventListener("pointerdown", y, true), window.addEventListener("keydown", m, true), f && window.addEventListener("blur", x), () => {
      window.removeEventListener("pointerdown", y, true), window.removeEventListener("keydown", m, true), f && window.removeEventListener("blur", x);
    };
  }, [t, a, u, f]);
}
let ur = true;
const hn = /* @__PURE__ */ new Set();
let ws = 0;
function ga() {
  ur && hn.size && !ws && (ws = requestAnimationFrame(Dh));
}
function Dh(t) {
  ws = 0, ga(), hn.forEach((s) => s(t));
}
function pi(t) {
  return hn.add(t), ga(), () => {
    hn.delete(t), hn.size || (cancelAnimationFrame(ws), ws = 0);
  };
}
function Bh(t) {
  ur = t, document.documentElement.toggleAttribute("data-suspend-effects", !t), t ? ga() : (cancelAnimationFrame(ws), ws = 0);
}
const Rh = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`, Fh = `
precision highp float;
varying vec2 v_uv;

uniform sampler2D u_current;
uniform sampler2D u_previous;
uniform vec2 u_size;
uniform float u_time;
uniform float u_darkness;
uniform float u_blend;
uniform float u_energy;
uniform float u_pulse;
uniform vec4 u_bandsLow;
uniform vec2 u_bandsHigh;
uniform float u_melody;
uniform float u_detail;

vec2 rotatePoint(vec2 p, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return vec2(p.x * c - p.y * s, p.x * s + p.y * c);
}

float lowSwell() {
  return u_bandsLow.x * 0.55 + u_bandsLow.y * 0.45;
}

vec3 coverLayers(sampler2D tex, vec2 uv) {
  vec2 point = (uv - 0.5) * u_size;
  float side = max(u_size.x, u_size.y);
  float zoom = 1.48 - u_energy * 0.04 - lowSwell() * 0.08 - u_pulse * 0.03;
  float t = u_time;

  vec2 uv0 = rotatePoint(point / (side * zoom), t * 0.065) + 0.5;
  vec3 color = texture2D(tex, clamp(uv0, 0.002, 0.998)).rgb;

  // Layer 1
  float a1 = -t * 0.085 + 1.7;
  vec2 off1 = vec2(-0.36, -0.27) + vec2(sin(t * 0.09 + 1.0), cos(t * 0.07 + 1.0)) * (0.12 + u_melody * 0.045);
  vec2 suv1 = rotatePoint(point / (side * zoom) - off1, a1) + 0.5;
  float e1 = min(min(suv1.x, suv1.y), min(1.0 - suv1.x, 1.0 - suv1.y));
  float al1 = smoothstep(0.0, 0.24, e1) * 0.78;
  color = mix(color, texture2D(tex, clamp(suv1, 0.002, 0.998)).rgb, al1);

  // Layer 2
  float a2 = t * 0.055 + 3.8;
  vec2 off2 = vec2(0.32, 0.30) + vec2(sin(t * 0.09 + 2.0), cos(t * 0.07 + 2.0)) * (0.12 + u_melody * 0.045);
  vec2 suv2 = rotatePoint(point / (side * zoom) - off2, a2) + 0.5;
  float e2 = min(min(suv2.x, suv2.y), min(1.0 - suv2.x, 1.0 - suv2.y));
  float al2 = smoothstep(0.0, 0.24, e2) * 0.78;
  color = mix(color, texture2D(tex, clamp(suv2, 0.002, 0.998)).rgb, al2);

  return color;
}

vec2 spotLensUV(vec2 screenUV) {
  vec2 aspect = u_size / max(min(u_size.x, u_size.y), 1.0);
  vec2 shift = vec2(0.0);
  float pull = 0.0;

  vec2 homes[6];
  homes[0] = vec2(0.24, 0.82); homes[1] = vec2(0.78, 0.76); homes[2] = vec2(0.30, 0.48);
  homes[3] = vec2(0.72, 0.42); homes[4] = vec2(0.46, 0.20); homes[5] = vec2(0.82, 0.14);

  float radii[6];
  radii[0] = 0.60; radii[1] = 0.54; radii[2] = 0.46; radii[3] = 0.42; radii[4] = 0.37; radii[5] = 0.32;

  float lenses[6];
  lenses[0] = 0.41; lenses[1] = 0.38; lenses[2] = 0.33; lenses[3] = 0.32; lenses[4] = 0.30; lenses[5] = 0.30;

  float twists[6];
  twists[0] = 0.33; twists[1] = -0.30; twists[2] = 0.28; twists[3] = -0.28; twists[4] = 0.30; twists[5] = -0.32;

  float levels[6];
  levels[0] = u_bandsLow.x; levels[1] = u_bandsLow.y; levels[2] = u_bandsLow.z;
  levels[3] = u_bandsLow.w; levels[4] = u_bandsHigh.x; levels[5] = u_bandsHigh.y;

  for (int i = 0; i < 6; ++i) {
    float level = levels[i];
    if (level < 0.002) continue;
    float fi = float(i);
    float phase = fi * 1.7;
    vec2 outward = normalize(homes[i] - 0.5);
    vec2 center = homes[i] + vec2(sin(u_time * 0.07 + phase), cos(u_time * 0.06 + phase * 1.3)) * 0.07 + outward * level * 0.12;
    vec2 delta = (screenUV - center) * aspect;
    vec2 local = rotatePoint(delta, u_time * 0.05 + fi * 1.1);
    local *= vec2(1.0 / (1.0 + level * 0.60), 1.0 + level * 0.20);
    float radius = radii[i] * (0.9 + level * 0.15);
    float falloff = exp(-dot(local, local) / (radius * radius)) * level;
    vec2 twisted = rotatePoint(delta, twists[i] * falloff);
    float weight = falloff * lenses[i];
    shift += (twisted * (1.0 - weight) - delta) / aspect;
    pull += weight;
  }

  return screenUV + shift * min(1.0, 0.44 / max(pull, 0.001));
}

vec3 artworkComposition(sampler2D tex, vec2 lensUV, vec2 flowUV) {
  vec3 flow = coverLayers(tex, flowUV);
  float shortSide = min(u_size.x, u_size.y);
  vec2 motifSize = vec2(shortSide * 1.42);
  float wide = smoothstep(1.0, 1.6, u_size.x / max(u_size.y, 1.0));
  vec2 center = vec2(mix(0.5, 0.64, wide), 0.48);
  float t = u_time;
  vec2 drift = vec2(sin(t * 0.27) * 0.085, sin(t * 0.21) * 0.055) * shortSide;
  float tilt = sin(t * 0.19) * 0.11;
  float breathing = 1.0 + u_energy * 0.015 + lowSwell() * 0.06 + u_pulse * 0.028;
  vec2 point = (lensUV - center) * u_size - drift;
  vec2 motifUV = rotatePoint(point, tilt) / (motifSize * breathing) + 0.5;
  vec2 margin = min(motifUV, 1.0 - motifUV);
  vec2 feather = smoothstep(vec2(0.0), vec2(0.19), margin);
  vec3 motifCol = texture2D(tex, clamp(motifUV, 0.002, 0.998)).rgb;
  return mix(flow, motifCol, 0.54 * feather.x * feather.y);
}

void main() {
  vec2 lensUV = spotLensUV(v_uv);
  vec2 uv = lensUV;
  vec2 p = uv - 0.5;
  float t = u_time;

  float fold = 0.068 + u_energy * 0.022 + lowSwell() * 0.08 + u_pulse * 0.055 + u_melody * 0.04;
  uv += vec2(sin(p.y * 7.0 + t * 0.31), cos(p.x * 6.0 - t * 0.27)) * (u_detail * 0.008);
  uv += vec2(sin(p.y * 4.8 + t * 0.13), cos(p.x * 4.1 - t * 0.11)) * fold;
  uv = rotatePoint(uv - 0.5, sin(t * 0.10) * 0.13 + u_pulse * 0.04) * 0.84 + 0.5;

  vec3 color;
  if (u_blend >= 0.998) color = artworkComposition(u_current, lensUV, uv);
  else if (u_blend <= 0.002) color = artworkComposition(u_previous, lensUV, uv);
  else color = mix(artworkComposition(u_previous, lensUV, uv), artworkComposition(u_current, lensUV, uv), u_blend);

  // Vivid Apple Music / Coda color grading
  float lum = dot(color, vec3(0.299, 0.587, 0.114));
  color = clamp(lum + (color - lum) * 1.62, 0.0, 1.0);
  color *= mix(0.92, 0.72, u_darkness);

  // Highlight ceiling so white lyrics stay crystal clear even on bright album covers
  float peak = max(color.r, max(color.g, color.b));
  float brightness = dot(color, vec3(0.299, 0.587, 0.114));
  float colorAllowance = 0.55 * (1.0 - u_darkness);
  float highlight = mix(peak, brightness, colorAllowance);
  float ceiling = mix(0.76, 0.64, u_darkness);
  color *= min(1.0, ceiling / max(highlight, 0.001));

  // Subtle bottom & radial vignette
  float bottomShade = smoothstep(0.18, 1.0, v_uv.y) * mix(0.12, 0.22, u_darkness);
  float edgeShade = smoothstep(0.28, 0.78, length(v_uv - 0.5)) * 0.12;
  color *= 1.0 - bottomShade - edgeShade;

  // Screen-space dither prevents 8-bit gradient banding
  float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
  color = clamp(max(color, vec3(0.02)) + noise / 255.0, 0.0, 1.0);

  gl_FragColor = vec4(color, 1.0);
}
`;
function so(t, s, a) {
  const o = t.createShader(s);
  return o ? (t.shaderSource(o, a), t.compileShader(o), t.getShaderParameter(o, t.COMPILE_STATUS) ? o : (t.deleteShader(o), null)) : null;
}
function no(t) {
  const s = document.createElement("canvas");
  s.width = 256, s.height = 256;
  const a = s.getContext("2d"), o = a.createLinearGradient(0, 0, 256, 256);
  return o.addColorStop(0, t.primary), o.addColorStop(0.55, t.secondary), o.addColorStop(1, t.deep), a.fillStyle = o, a.fillRect(0, 0, 256, 256), s;
}
function _h(t) {
  const a = document.createElement("canvas");
  a.width = 320, a.height = 320;
  const o = a.getContext("2d");
  return o.filter = "blur(16px) saturate(1.18)", o.drawImage(t, -28, -28, 376, 376), o.filter = "none", a;
}
function Kn(t, s, a) {
  t.bindTexture(t.TEXTURE_2D, s), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_S, t.CLAMP_TO_EDGE), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_T, t.CLAMP_TO_EDGE), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MIN_FILTER, t.LINEAR), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MAG_FILTER, t.LINEAR), t.texImage2D(t.TEXTURE_2D, 0, t.RGBA, t.RGBA, t.UNSIGNED_BYTE, a);
}
const Oh = ({ coverUrl: t, palette: s, playing: a, powerSaveMode: o, dark: u = true }) => {
  const f = M.useRef(null), y = M.useRef(null), m = M.useRef({ time: 1.5, bands: [0, 0, 0, 0, 0, 0], env: [0, 0, 0, 0, 0, 0], energy: 0, pulse: 0, prevBass: 0, melody: 0, detail: 0 }), x = M.useRef(a), g = M.useRef(o), p = M.useRef(u);
  x.current = a, g.current = o, p.current = u;
  const [v, N] = M.useState(false);
  return M.useEffect(() => {
    const c = f.current;
    if (!c) return;
    const h = c.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!h) return;
    const b = so(h, h.VERTEX_SHADER, Rh), T = so(h, h.FRAGMENT_SHADER, Fh);
    if (!b || !T) return;
    const j = h.createProgram();
    if (!j || (h.attachShader(j, b), h.attachShader(j, T), h.linkProgram(j), !h.getProgramParameter(j, h.LINK_STATUS))) return;
    const L = h.createBuffer();
    h.bindBuffer(h.ARRAY_BUFFER, L), h.bufferData(h.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), h.STATIC_DRAW);
    const D = h.getAttribLocation(j, "a_pos");
    h.enableVertexAttribArray(D), h.vertexAttribPointer(D, 2, h.FLOAT, false, 0, 0);
    const E = h.createTexture(), I = h.createTexture(), n = no(s);
    Kn(h, E, n), Kn(h, I, n);
    const i = {};
    for (const U of ["u_current", "u_previous", "u_size", "u_time", "u_darkness", "u_blend", "u_energy", "u_pulse", "u_bandsLow", "u_bandsHigh", "u_melody", "u_detail"]) i[U] = h.getUniformLocation(j, U);
    y.current = { gl: h, prog: j, texA: E, texB: I, curIsA: true, blend: 1, loc: i }, N(true);
    let l = performance.now(), r = 0, w = false, S = p.current;
    const P = [0, 0, 0, 0, 0, 0], k = [[1, 4], [4, 9], [9, 20], [20, 42], [42, 74], [74, 118]], A = new Uint8Array(128), R = [0.06, 0.06, 0.07, 0.07, 0.05, 0.05], F = [0.32, 0.3, 0.34, 0.34, 0.26, 0.22], q = [0.07, 0.07, 0.08, 0.08, 0.06, 0.06], $ = () => {
      const U = f.current;
      if (!U) return;
      const ee = U.getBoundingClientRect(), O = Math.max(240, Math.min(960, Math.round(ee.width * 0.55))), W = Math.max(160, Math.min(540, Math.round(ee.height * 0.55)));
      (U.width !== O || U.height !== W) && (w = false, U.width = O, U.height = W);
    };
    $();
    const V = new ResizeObserver($);
    f.current && V.observe(f.current);
    const B = pi((U) => {
      if (document.hidden) {
        l = U;
        return;
      }
      const ee = y.current;
      if (!ee || !f.current) return;
      const O = m.current, W = x.current && !g.current, te = !W && ee.blend === 1 && Math.max(O.energy, O.pulse, O.detail, O.melody, ...O.bands) < 1e-4;
      if (te && w && S === p.current) {
        l = U;
        return;
      }
      if (U - r < 30) return;
      w = te, S = p.current, r = U;
      const se = Math.min(0.08, Math.max(1e-3, (U - l) / 1e3));
      if (l = U, ee.blend < 1 && (ee.blend = Math.min(1, ee.blend + se * 1.35)), W) {
        const oe = ve.getFrequencyData(A);
        if (P.fill(0), oe) for (let xe = 0; xe < 6; xe++) {
          let Se = 0;
          const [Ae, je] = k[xe];
          for (let pe = Ae; pe < je; pe++) Se += A[pe];
          P[xe] = Math.min(1, Se / ((je - Ae) * 235));
        }
        const ie = P[0] * 0.6 + P[1] * 0.4, re = Math.max(0, (ie - O.prevBass) * 2.8);
        O.prevBass = O.prevBass * 0.8 + ie * 0.2, O.pulse = Math.max(re, O.pulse * Math.exp(-se / 0.22));
        let le = 0;
        for (let xe = 0; xe < 6; xe++) {
          const Se = Math.max(0, P[xe] - 0.12) / 0.88, Ae = Se > O.env[xe] ? R[xe] : F[xe];
          O.env[xe] += (Se - O.env[xe]) * (1 - Math.exp(-se / Ae)), O.bands[xe] += (O.env[xe] - O.bands[xe]) * (1 - Math.exp(-se / q[xe])), le += O.bands[xe];
        }
        const Q = le / 6;
        O.energy += (Q - O.energy) * (1 - Math.exp(-se / 0.75));
        const ce = O.bands[2] * 0.35 + O.bands[3] * 0.65;
        O.melody += (ce - O.melody) * (1 - Math.exp(-se / 0.3));
        const ue = (O.bands[4] + O.bands[5]) * 0.5;
        O.detail += (ue - O.detail) * (1 - Math.exp(-se / 0.25)), O.time += se * 1.45 * (1 + O.energy * 0.55 + O.pulse * 0.16);
      } else {
        O.energy *= Math.exp(-se * 2.5), O.pulse *= Math.exp(-se * 4), O.melody *= Math.exp(-se * 2.5), O.detail *= Math.exp(-se * 2.5);
        for (let oe = 0; oe < 6; oe++) O.bands[oe] *= Math.exp(-se * 2.8), O.env[oe] *= Math.exp(-se * 2.8);
      }
      const { gl: J, prog: ne, loc: _, texA: me, texB: de, curIsA: ye, blend: K } = ee;
      J.viewport(0, 0, J.canvas.width, J.canvas.height), J.useProgram(ne), J.activeTexture(J.TEXTURE0), J.bindTexture(J.TEXTURE_2D, ye ? me : de), J.uniform1i(_.u_current, 0), J.activeTexture(J.TEXTURE1), J.bindTexture(J.TEXTURE_2D, ye ? de : me), J.uniform1i(_.u_previous, 1), J.uniform2f(_.u_size, J.canvas.width, J.canvas.height), J.uniform1f(_.u_time, O.time), J.uniform1f(_.u_darkness, p.current ? 0.78 : 0.32), J.uniform1f(_.u_blend, K), J.uniform1f(_.u_energy, O.energy), J.uniform1f(_.u_pulse, O.pulse), J.uniform4f(_.u_bandsLow, O.bands[0], O.bands[1], O.bands[2], O.bands[3]), J.uniform2f(_.u_bandsHigh, O.bands[4], O.bands[5]), J.uniform1f(_.u_melody, O.melody), J.uniform1f(_.u_detail, O.detail), J.drawArrays(J.TRIANGLE_STRIP, 0, 4);
    });
    return () => {
      B(), V.disconnect(), h.deleteTexture(E), h.deleteTexture(I), h.deleteProgram(j), y.current = null;
    };
  }, []), M.useEffect(() => {
    const c = y.current;
    if (!c || !v) return;
    let h = false;
    return (async () => {
      var L;
      if (!t) {
        const D = no(s);
        c.curIsA = !c.curIsA, Kn(c.gl, c.curIsA ? c.texA : c.texB, D), c.blend = 0;
        return;
      }
      let T = t;
      if (/^https?:\/\//i.test(t) && ((L = window.codaAPI) != null && L.proxyImageUrl)) try {
        T = await window.codaAPI.proxyImageUrl(t);
      } catch {
      }
      if (h) return;
      const j = new Image();
      j.crossOrigin = "anonymous", j.onload = () => {
        if (!(h || !y.current)) try {
          const D = _h(j), E = y.current;
          E.curIsA = !E.curIsA, Kn(E.gl, E.curIsA ? E.texA : E.texB, D), E.blend = 0;
        } catch {
        }
      }, j.src = T;
    })(), () => {
      h = true;
    };
  }, [t, v]), e.jsxs("div", { className: "fluid-bg", style: { background: s.deep }, children: [!v && t && e.jsx("div", { className: `fluid-cover-fallback ${a && !o ? "moving" : ""}`, style: { backgroundImage: `url(${t})` } }), e.jsx("canvas", { ref: f, style: { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", opacity: v ? 1 : 0, transition: "opacity 0.45s ease" } }), e.jsx("div", { style: { position: "absolute", inset: 0, background: "rgba(6, 9, 16, 0.24)", pointerEvents: "none" } })] });
}, hr = ({ coverUrl: t, palette: s, playing: a, powerSaveMode: o, bgStyle: u, bgOpacity: f, bgBlur: y, heartbeatIntensity: m }) => {
  const x = Math.max(0, Math.min(1, (f ?? 85) / 100)), g = Math.max(0, Math.min(1, (y ?? 50) / 100)), p = M.useRef(null), v = M.useRef(null), N = M.useRef(a), c = M.useRef(o), h = M.useRef(m), b = M.useRef(g * 38);
  N.current = a, c.current = o, h.current = Math.max(0, Math.min(100, m ?? 60)), b.current = g * 38, M.useEffect(() => {
    if (u !== "heartbeat") return;
    let E = performance.now();
    const I = new Uint8Array(128);
    let n = 0.22, i = 0, l = 0;
    const w = pi((S) => {
      if (document.hidden) {
        E = S;
        return;
      }
      const P = Math.min(0.06, Math.max(1e-3, (S - E) / 1e3));
      E = S;
      const k = p.current, A = v.current;
      if (!k) return;
      const R = h.current / 100, F = N.current && !c.current && R > 5e-3;
      if (!F && i < 1e-3) return;
      if (F) {
        const U = ve.getFrequencyData(I);
        let ee = 0;
        if (U) {
          let se = 0;
          for (let ne = 1; ne <= 10; ne++) se += I[ne];
          let J = 0;
          for (let ne = 11; ne <= 26; ne++) J += I[ne];
          ee = se / 2550 * 0.72 + J / 4080 * 0.28;
        }
        n += (ee - n) * (1 - Math.exp(-P / 0.62));
        const O = Math.max(0, (ee - n * 1.02) * 4.2) + Math.max(0, ee - 0.46) * 0.9, W = Math.min(1.3, O), te = W > i ? 1 - Math.exp(-P / 0.026) : 1 - Math.exp(-P / 0.18);
        i += (W - i) * te, l += P * 1.5;
      } else i *= Math.exp(-P * 5);
      const q = F ? Math.sin(l) * 0.014 * R : 0, $ = 0.24 * R, V = 1.06 + i * $ + q, X = 0.58 + i * 0.26 * R, B = b.current;
      if (k.style.transform = `translate3d(0, 0, 0) scale(${V.toFixed(4)})`, k.style.filter = `blur(${B.toFixed(1)}px) saturate(${(1.24 + i * 0.36 * R).toFixed(2)}) brightness(${X.toFixed(3)})`, A) {
        const U = Math.min(0.85, i * 0.65 * R);
        A.style.opacity = U.toFixed(3), A.style.transform = `translate3d(0, 0, 0) scale(${(0.92 + i * 0.28 * R).toFixed(4)})`;
      }
    });
    return () => w();
  }, [u, t]);
  const T = x <= 0.01 ? 0.06 : Math.min(1, 0.06 + x * 0.94), j = x < 0.98 ? Math.round((1 - x) * 14 + g * 14) : 0, L = u === "fluid" && t && g < 0.45 ? (0.45 - g) / 0.45 : 0, D = g > 0.45 ? (g - 0.45) * 44 : 0;
  return e.jsxs(e.Fragment, { children: [e.jsx("div", { style: { position: "absolute", inset: 0, zIndex: 0, background: `rgba(8, 10, 16, ${T.toFixed(3)})`, backdropFilter: j > 0 ? `blur(${j}px) saturate(1.5)` : "none", WebkitBackdropFilter: j > 0 ? `blur(${j}px) saturate(1.5)` : "none", pointerEvents: "none" } }), x > 5e-3 && e.jsxs("div", { style: { position: "absolute", inset: 0, zIndex: 0, opacity: x, pointerEvents: "none", overflow: "hidden", transition: "opacity 0.16s linear" }, children: [u === "fluid" && e.jsxs(e.Fragment, { children: [e.jsx("div", { style: { position: "absolute", inset: -36, filter: D > 0 ? `blur(${D.toFixed(1)}px)` : "none", transform: "translate3d(0,0,0) scale(1.06)", willChange: "filter" }, children: e.jsx(Oh, { coverUrl: t, palette: s, playing: a, powerSaveMode: o, dark: true }) }), L > 0.01 && t && e.jsx("div", { style: { position: "absolute", inset: -24, backgroundImage: `url(${t})`, backgroundSize: "cover", backgroundPosition: "center", opacity: L, filter: `blur(${(g * 26).toFixed(1)}px) saturate(1.18) brightness(0.62)`, transform: "translate3d(0,0,0) scale(1.05)" } })] }), u === "heartbeat" && e.jsxs("div", { style: { position: "absolute", inset: 0, background: s.deep, overflow: "hidden" }, children: [t ? e.jsx("div", { ref: p, style: { position: "absolute", inset: -36, backgroundImage: `url(${t})`, backgroundSize: "cover", backgroundPosition: "center", filter: `blur(${(g * 38).toFixed(1)}px) saturate(1.24) brightness(0.58)`, transform: "translate3d(0, 0, 0) scale(1.06)", willChange: "transform, filter" } }) : e.jsx("div", { ref: p, style: { position: "absolute", inset: -36, background: `radial-gradient(circle at 40% 40%, ${s.primary}, ${s.secondary} 55%, ${s.deep})`, transform: "translate3d(0, 0, 0) scale(1.06)", willChange: "transform" } }), e.jsx("div", { ref: v, style: { position: "absolute", inset: "-15%", background: `radial-gradient(circle at 38% 50%, ${s.primary} 0%, transparent 62%)`, mixBlendMode: "screen", opacity: 0, willChange: "transform, opacity" } }), e.jsx("div", { style: { position: "absolute", inset: 0, background: "radial-gradient(ellipse at 32% 45%, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.48) 100%)" } })] }), u === "minimal" && e.jsx("div", { style: { position: "absolute", inset: 0, background: `radial-gradient(circle at 24% 28%, ${s.secondary}55 0%, ${s.deep} 58%, #090b10 100%)`, overflow: "hidden" }, children: t && e.jsx("div", { style: { position: "absolute", inset: -36, backgroundImage: `url(${t})`, backgroundSize: "cover", backgroundPosition: "center", opacity: Math.max(0.08, 0.36 * (1 - g * 0.55)), filter: `blur(${(g * 44).toFixed(1)}px) saturate(1.1) brightness(0.55)`, transform: "translate3d(0,0,0) scale(1.06)" } }) })] })] });
}, qh = [0.8, 0.85, 0.9, 0.95, 1, 1.1, 1.2, 1.5];
function io(t) {
  return t === 0 ? "\u539F\u8C03" : t > 0 ? `\u5347 ${t} \u8C03` : `\u964D ${Math.abs(t)} \u8C03`;
}
const Wh = () => {
  var rt, ot;
  const t = d((Y) => Y.drivingModeOpen), s = d((Y) => Y.setDrivingModeOpen), a = d((Y) => Y.nowPlayingOpen), o = d((Y) => Y.setNowPlayingOpen), u = d((Y) => Y.setDetailedEqOpen), f = d((Y) => Y.setMoreTuningOpen), y = d((Y) => Y.setTab), m = d((Y) => Y.currentTrack), x = d((Y) => Y.coverPalette), g = d((Y) => Y.nowPlayingBgStyle), p = d((Y) => Y.nowPlayingBgOpacity), v = d((Y) => Y.nowPlayingBgBlur), N = d((Y) => Y.heartbeatIntensity), c = d((Y) => Y.powerSaveMode), h = d((Y) => Y.setPowerSaveMode), b = d((Y) => Y.isPlaying), T = d((Y) => Y.isLoadingTrack), j = d((Y) => !!Y.currentTrack && Y.isLiked(Y.currentTrack)), L = d((Y) => Y.duration), D = d((Y) => Y.volume), E = d((Y) => Y.showDrivingVolumeBar), I = d((Y) => Y.queue), n = d((Y) => Y.queueIndex), i = d((Y) => Y.playMode), l = dr(), r = d((Y) => Y.studio), w = d((Y) => Y.togglePlay), S = d((Y) => Y.prevTrack), P = d((Y) => Y.nextTrack), k = d((Y) => Y.seekTo), A = d((Y) => Y.setVolume), R = d((Y) => Y.toggleLike), F = d((Y) => Y.cyclePlayMode), q = d((Y) => Y.playSimilarTracks), $ = d((Y) => Y.setSleepTimer), V = d((Y) => Y.resyncMediaControls), X = d((Y) => Y.playTrack), B = d((Y) => Y.removeFromQueue), U = d((Y) => Y.toast), ee = d((Y) => Y.setFxEnabled), O = d((Y) => Y.applyPreset), W = d((Y) => Y.setCarAudioOptimization), te = d((Y) => Y.setTuning), se = d((Y) => Y.resetTuning), J = d((Y) => Y.setRememberPerTrackTuning), ne = d((Y) => Y.toggleMetronome), [_, me] = M.useState(true), [de, ye] = M.useState(true), [K, oe] = M.useState(false), [ie, re] = M.useState(false), le = M.useRef(null), Q = M.useRef(null), ce = M.useRef(null), ue = M.useRef(null), xe = M.useCallback(() => re(false), []);
  if (Zt(t && ie, [ce, ue], xe), M.useEffect(() => {
    if (!t || !K) return;
    const Y = requestAnimationFrame(() => {
      const qe = le.current, H = Q.current;
      qe && H && qe.scrollTo({ top: Math.max(0, H.offsetTop - qe.clientHeight * 0.35), behavior: "auto" });
    });
    return () => cancelAnimationFrame(Y);
  }, [t, K, n]), !t) return null;
  const Se = r.deviceProfile === "car_audio", Ae = !r.fxEnabled || c ? "\u539F\u58F0\u76F4\u901A" : ((rt = [...Us, ...(r.customEqPresets || [])].find((Y) => (Y == null ? void 0 : Y.id) === r.selectedPresetId)) == null ? void 0 : rt.name) || "\u81EA\u5B9A\u4E49 EQ", je = r.tuning.pitchSemitones, pe = r.tuning.playbackSpeed, Z = !!r.tuning.varispeedMode, he = r.tuning.speedCompensation !== false, Ne = io(je), Re = ((ot = r.currentTheory) == null ? void 0 : ot.bpm) || 112, Pe = Math.round(Re * pe), Fe = je + (Z ? Math.round(12 * Math.log2(pe)) : 0), Ce = r.currentTheory ? Nh(r.currentTheory.keyName, Fe) : "C \u5927\u8C03", nt = { sequence: "\u987A\u5E8F", loop: "\u5FAA\u73AF", single: "\u5355\u66F2", shuffle: "\u968F\u673A", roaming: "\u6F2B\u6E38" }[i] || "\u5FAA\u73AF";
  return e.jsxs("div", { className: "fluid-overlay driving-overlay np-overlay-enter", children: [e.jsx(hr, { coverUrl: m == null ? void 0 : m.coverUrl, palette: x, playing: b, powerSaveMode: c, bgStyle: g, bgOpacity: p, bgBlur: v, heartbeatIntensity: N }), e.jsx("div", { className: "driving-scroll", children: e.jsxs("div", { className: "driving-container", children: [e.jsxs("div", { className: "driving-topbar", style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [e.jsx("button", { className: "icon-btn", style: { width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,0.14)", color: "#fff" }, onClick: () => s(false), title: a ? "\u8FD4\u56DE\u64AD\u653E\u8BE6\u60C5\u9875" : "\u6536\u8D77\u97F3\u6548\u4E0E\u8C03\u8282", children: e.jsx(Dt, { size: 20 }) }), e.jsxs("div", { style: { display: "inline-flex", alignItems: "center", gap: 7, padding: "7px 14px", borderRadius: 99, background: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.18)", fontSize: 13, fontWeight: 700 }, children: [e.jsx(si, { size: 15 }), " \u97F3\u6548\u4E0E\u8C03\u8282"] })] }), e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [e.jsx("button", { className: "icon-btn", style: { width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,0.14)", color: "#fff" }, onClick: () => {
    s(false), o(false), y("recognize");
  }, title: "\u542C\u6B4C\u8BC6\u66F2", children: e.jsx(Jt, { size: 18 }) }), e.jsxs("button", { className: "btn", style: { borderRadius: 99, background: "rgba(255,255,255,0.14)", borderColor: "rgba(255,255,255,0.14)", color: "#fff", padding: "7px 14px" }, onClick: () => s(false), children: [e.jsx(Ho, { size: 14 }), " ", a ? "\u8FD4\u56DE\u64AD\u653E\u9875" : "\u8FD4\u56DE\u4E3B\u9875"] })] })] }), c && e.jsx("button", { onClick: () => h(false), style: { border: "1px solid rgba(34,197,94,0.4)", background: "rgba(34,197,94,0.18)", color: "#fff", borderRadius: 14, padding: "9px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer", textAlign: "center" }, children: "\u5F53\u524D\u5904\u4E8E\u8F7B\u91CF\u7701\u7535\u6A21\u5F0F\uFF0C\u5B9E\u65F6\u97F3\u9891 DSP \u5DF2\u65C1\u8DEF \xB7 \u70B9\u6B64\u6062\u590D" }), e.jsxs("div", { className: "glass-card", style: { display: "flex", alignItems: "center", gap: 14, padding: "12px 14px" }, children: [m != null && m.coverUrl ? e.jsx("img", { src: m.coverUrl, alt: "", style: { width: 58, height: 58, borderRadius: 12, objectFit: "cover", flexShrink: 0 } }) : e.jsx("div", { style: { width: 58, height: 58, borderRadius: 12, background: "rgba(255,255,255,0.12)", display: "grid", placeItems: "center", fontSize: 24, flexShrink: 0 }, children: "\u266A" }), e.jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [e.jsx("div", { style: { fontSize: 18, fontWeight: 800, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: m ? m.title : "\u672A\u5728\u64AD\u653E\u6B4C\u66F2" }), e.jsx("div", { style: { fontSize: 13.5, opacity: 0.72, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: m ? m.artists : "\u8BF7\u4ECE\u63A8\u8350\u6216\u63A2\u7D22\u9875\u9009\u62E9\u4E00\u9996\u97F3\u4E50" })] }), e.jsx("button", { className: "icon-btn", style: { width: 42, height: 42, borderRadius: "50%", background: "rgba(255,255,255,0.14)", color: "#fff", flexShrink: 0 }, onClick: () => {
    V(), U("\u5DF2\u91CD\u65B0\u540C\u6B65\u7CFB\u7EDF\u5A92\u4F53 / \u84DD\u7259\u6B4C\u540D\u4E0E\u5207\u6B4C\u63A7\u5236");
  }, title: "\u5237\u65B0\u7CFB\u7EDF\u5A92\u4F53\u4E0E\u84DD\u7259\u6B4C\u540D\u63A7\u5236", children: e.jsx(st, { size: 18 }) })] }), e.jsx(xa, { children: (Y, qe) => e.jsxs("div", { className: "glass-card", style: { padding: "14px 16px" }, children: [e.jsx("input", { type: "range", className: "coda-slider", min: 0, max: Math.max(1, L), step: 0.1, value: Math.min(Y, Math.max(1, L)), onChange: (H) => k(Number(H.target.value)), style: { width: "100%", background: `linear-gradient(90deg, rgba(255,255,255,0.92) ${qe}%, rgba(255,255,255,0.24) ${qe}%)` } }), e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 12.5, opacity: 0.78, fontVariantNumeric: "tabular-nums" }, children: [e.jsx("span", { children: Xe(Y) }), e.jsxs("span", { children: ["-", Xe(Math.max(0, L - Y))] })] })] }) }), e.jsxs("div", { className: "driving-transport", children: [e.jsx("button", { className: "driving-skip-btn", onClick: () => void S(), title: "\u4E0A\u4E00\u9996", children: e.jsx(kn, { size: 30, fill: "currentColor" }) }), e.jsx("button", { className: "driving-play-btn", onClick: () => void w(), title: "\u64AD\u653E / \u6682\u505C", children: T ? e.jsx(Ze, { size: 32, className: "spin" }) : b ? e.jsx(Cs, { size: 34, fill: "currentColor" }) : e.jsx(Be, { size: 34, fill: "currentColor", style: { marginLeft: 4 } }) }), e.jsx("button", { className: "driving-skip-btn", onClick: () => void P(), title: "\u4E0B\u4E00\u9996", children: e.jsx(wn, { size: 30, fill: "currentColor" }) })] }), E && e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, padding: "0 6px" }, children: [e.jsx("button", { className: "icon-btn", style: { width: 28, height: 28, background: "rgba(255,255,255,0.12)", color: "#fff", borderRadius: 8 }, onClick: () => A(D - 0.05), children: e.jsx(Os, { size: 14 }) }), e.jsx(Xt, { size: 15, opacity: 0.75 }), e.jsx(Cn, { style: { flex: 1, minWidth: 0 }, trackBg: (Y) => `linear-gradient(90deg, rgba(255,255,255,0.9) ${Y}%, rgba(255,255,255,0.24) ${Y}%)` }), e.jsx("button", { className: "icon-btn", style: { width: 28, height: 28, background: "rgba(255,255,255,0.12)", color: "#fff", borderRadius: 8 }, onClick: () => A(D + 0.05), children: e.jsx(Bt, { size: 14 }) })] }), e.jsxs("div", { className: "driving-quick-row", children: [e.jsxs("button", { className: `driving-quick-tile ${K ? "active" : ""}`, onClick: () => oe(!K), children: [e.jsx(Yt, { size: 20 }), e.jsxs("span", { children: ["\u5217\u8868 ", I.length] })] }), e.jsxs("button", { className: `driving-quick-tile ${j ? "active" : ""}`, onClick: () => m && void R(m), children: [e.jsx(tt, { size: 20, fill: j ? "#fff" : "none", color: "#fff" }), e.jsx("span", { children: "\u559C\u6B22" })] }), e.jsxs("button", { className: "driving-quick-tile", onClick: () => void q(), children: [e.jsx(Kt, { size: 20 }), e.jsx("span", { children: "\u76F8\u4F3C" })] }), e.jsxs("button", { ref: ue, className: `driving-quick-tile ${l > 0 ? "active" : ""}`, onClick: () => re(!ie), children: [e.jsx(Oi, { size: 20 }), e.jsx("span", { children: l > 0 ? `${l}\u5206` : "\u5B9A\u65F6" })] }), e.jsxs("button", { className: `driving-quick-tile ${i !== "sequence" ? "active" : ""}`, onClick: F, title: `\u64AD\u653E\u6A21\u5F0F\uFF1A${nt}\uFF08\u8F7B\u70B9\u76F4\u63A5\u5207\u6362\uFF09`, children: [i === "shuffle" ? e.jsx(Ts, { size: 20 }) : i === "single" ? e.jsx(hi, { size: 20 }) : i === "roaming" ? e.jsx(Kt, { size: 20 }) : i === "sequence" ? e.jsx(wn, { size: 20 }) : e.jsx(Ns, { size: 20 }), e.jsx("span", { children: nt })] })] }), ie && e.jsxs("div", { ref: ce, className: "glass-card", style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "10px 14px" }, children: [e.jsx("span", { style: { fontSize: 13, fontWeight: 600 }, children: "\u5B9A\u65F6\u5173\u95ED" }), e.jsx("div", { style: { display: "flex", gap: 6 }, children: [0, 15, 30, 45, 60].map((Y) => e.jsx("button", { className: `preset-pill ${l > 0 && Y > 0 && Math.abs(l - Y) <= 1 ? "active" : ""}`, style: { padding: "6px 10px", fontSize: 12 }, onClick: () => {
    $(Y), re(false);
  }, children: Y === 0 ? "\u5173\u95ED" : `${Y}\u5206\u949F` }, Y)) })] }), K && e.jsxs("div", { ref: le, className: "glass-card", style: { maxHeight: 230, overflowY: "auto", position: "relative" }, children: [e.jsxs("div", { style: { fontSize: 13.5, fontWeight: 700, marginBottom: 8 }, children: ["\u63A5\u4E0B\u6765\u64AD\u653E\uFF08", I.length, "\uFF09"] }), I.length === 0 ? e.jsx("div", { style: { fontSize: 12.5, opacity: 0.7 }, children: "\u64AD\u653E\u961F\u5217\u662F\u7A7A\u7684" }) : e.jsx(Ms, { tracks: I, stride: 46, pin: n, children: (Y, qe) => e.jsxs("div", { ref: qe === n ? Q : void 0, onClick: () => void X(Y, I), style: { display: "flex", alignItems: "center", gap: 10, padding: "7px 10px", borderRadius: 10, background: qe === n ? "var(--accent-mid)" : "transparent", cursor: "pointer" }, children: [e.jsx("span", { style: { fontSize: 12, opacity: 0.65, width: 20 }, children: qe + 1 }), e.jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [e.jsx("div", { style: { fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: Y.title }), e.jsx("div", { style: { fontSize: 11.5, opacity: 0.68 }, children: Y.artists })] }), e.jsx("button", { className: "icon-btn", style: { color: "rgba(255,255,255,0.65)", width: 26, height: 26 }, onClick: (H) => {
    H.stopPropagation(), B(qe);
  }, children: e.jsx(dt, { size: 13 }) })] }, `${Y.source}-${Y.id}-${qe}`) })] }), e.jsxs("div", { className: "glass-card", children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, cursor: "pointer", flex: 1 }, onClick: () => me(!_), children: [e.jsx(Ws, { size: 17 }), e.jsx("span", { style: { fontSize: 15.5, fontWeight: 700 }, children: "\u4E13\u4E1A\u97F3\u4E50\u97F3\u6548" }), e.jsx("span", { style: { fontSize: 11.5, padding: "3px 10px", borderRadius: 99, background: r.fxEnabled && !c ? "var(--accent-mid)" : "rgba(255,255,255,0.14)", fontWeight: 600 }, children: Ae })] }), e.jsx("button", { className: "icon-btn", style: { color: "#fff", width: 28, height: 28 }, onClick: () => me(!_), children: _ ? e.jsx(La, { size: 17 }) : e.jsx(Dt, { size: 17 }) }), e.jsx("button", { className: `ios-switch ${r.fxEnabled && !c ? "on" : ""}`, onClick: () => ee(!r.fxEnabled), title: "\u5F00\u542F / \u5173\u95ED\u4E13\u4E1A\u97F3\u4E50\u97F3\u6548" })] }), _ && e.jsxs("div", { style: { marginTop: 14, display: "flex", flexDirection: "column", gap: 12 }, children: [e.jsx("div", { className: "preset-grid-3", children: gh.map((Y) => {
    const qe = r.fxEnabled && !c && r.selectedPresetId === Y.id;
    return e.jsx("button", { className: `preset-pill ${qe ? "active" : ""}`, onClick: () => O(Y.id), title: Y.description, children: Y.name }, Y.id);
  }) }), e.jsxs("div", { style: { display: "flex", gap: 10 }, children: [e.jsxs("button", { onClick: () => W(!Se), style: { flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", borderRadius: 14, border: Se ? "1px solid var(--accent-border)" : "1px solid rgba(255,255,255,0.1)", background: Se ? "var(--accent-mid)" : "rgba(255,255,255,0.1)", color: "#fff", fontSize: 13.5, fontWeight: 600, cursor: "pointer" }, children: [e.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 8 }, children: [e.jsx(xu, { size: 16 }), " \u8F66\u8F7D\u97F3\u54CD\u4F18\u5316"] }), e.jsx("span", { style: { fontSize: 12.5, opacity: 0.85 }, children: Se ? "\u5DF2\u5F00\u542F" : "\u5F00\u542F" })] }), e.jsx("button", { onClick: () => u(true), style: { padding: "10px 16px", borderRadius: 14, border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.14)", color: "#fff", fontSize: 13.5, fontWeight: 700, cursor: "pointer" }, children: "\u8BE6\u7EC6 EQ" })] })] })] }), e.jsxs("div", { className: "glass-card", children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, cursor: "pointer" }, onClick: () => ye(!de), children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [e.jsx(xn, { size: 17 }), e.jsx("span", { style: { fontSize: 15.5, fontWeight: 700 }, children: "\u4E13\u4E1A\u97F3\u4E50\u8C03\u8282" }), e.jsxs("span", { style: { fontSize: 11.5, padding: "3px 10px", borderRadius: 99, background: je !== 0 || pe !== 1 ? "var(--accent-mid)" : "rgba(255,255,255,0.14)", fontWeight: 600 }, children: [Ne, " \xB7 ", pe, "x"] })] }), de ? e.jsx(La, { size: 17 }) : e.jsx(Dt, { size: 17 })] }), de && e.jsxs("div", { style: { marginTop: 14, display: "flex", flexDirection: "column", gap: 12 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 12, fontSize: 13.5, fontWeight: 700 }, children: [e.jsxs("button", { onClick: ne, title: "\u70B9\u51FB\u5F00\u542F / \u5173\u95ED\u540C\u6B65\u8282\u62CD\u5668", style: { border: "none", background: r.metronomeEnabled ? "var(--accent-mid)" : "transparent", color: "var(--accent)", padding: "3px 7px", borderRadius: 8, fontWeight: 800, fontSize: 13.5, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 5 }, children: ["\u25B2 ", r.isAnalyzingTheory ? "\u8BC6\u522B\u4E2D\u2026" : `${Pe} BPM`] }), e.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 4, color: "#fff" }, children: [e.jsx(Yo, { size: 14 }), " ", r.isAnalyzingTheory ? "\u5206\u6790\u8C03\u6027\u2026" : Ce] })] }), e.jsx("button", { onClick: se, style: { padding: "6px 12px", borderRadius: 99, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.14)", color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" }, children: "\u4E00\u952E\u6062\u590D\u9ED8\u8BA4" })] }), e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }, children: [e.jsx("button", { className: `preset-pill ${Z && Math.abs(pe - 0.9) < 0.01 && je === 0 ? "active" : ""}`, style: { padding: "9px 6px", fontSize: 12 }, onClick: () => te({ playbackSpeed: 0.9, pitchSemitones: 0, fineCents: 0, varispeedMode: true, speedCompensation: true }), children: "0.9x \u70ED\u95E8\u6162\u653E" }), e.jsx("button", { className: `preset-pill ${Z && Math.abs(pe - 0.85) < 0.01 && je === 0 ? "active" : ""}`, style: { padding: "9px 6px", fontSize: 12 }, onClick: () => te({ playbackSpeed: 0.85, pitchSemitones: 0, fineCents: 0, varispeedMode: true, speedCompensation: true }), children: "0.85x \u6175\u61D2\u964D\u8C03" }), e.jsx("button", { className: `preset-pill ${Z && Math.abs(pe - 1.15) < 0.01 && je === 0 ? "active" : ""}`, style: { padding: "9px 6px", fontSize: 12 }, onClick: () => te({ playbackSpeed: 1.15, pitchSemitones: 0, fineCents: 0, varispeedMode: true, speedCompensation: true }), children: "1.15x \u71C3\u5411\u52A0\u901F" })] }), e.jsxs("div", { className: "glass-inner", children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }, children: [e.jsxs("div", { children: [e.jsx("div", { style: { fontSize: 14.5, fontWeight: 700 }, children: "\u97F3\u8C03\u8C03\u8282" }), e.jsx("div", { style: { fontSize: 11.5, opacity: 0.68, marginTop: 2 }, children: "\u6309\u8C03\u5347\u964D\uFF0C\u53EF\u642D\u914D\u4E0B\u65B9\u53D8\u901F" })] }), e.jsx("span", { style: { fontSize: 13, fontWeight: 700 }, children: Ne })] }), e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }, children: [e.jsx("button", { onClick: () => te({ pitchSemitones: Math.max(-6, je - 1) }), style: { width: 38, height: 38, borderRadius: 11, border: "none", background: "rgba(255,255,255,0.14)", color: "#fff", display: "grid", placeItems: "center", cursor: "pointer" }, children: e.jsx(Os, { size: 18 }) }), e.jsx("input", { type: "range", className: "coda-slider", min: -6, max: 6, step: 1, value: Math.max(-6, Math.min(6, je)), onChange: (Y) => te({ pitchSemitones: Number(Y.target.value) }), style: { flex: 1, accentColor: "var(--accent)", background: `linear-gradient(90deg, var(--accent) ${(Math.max(-6, Math.min(6, je)) + 6) / 12 * 100}%, rgba(255,255,255,0.25) ${(Math.max(-6, Math.min(6, je)) + 6) / 12 * 100}%)` } }), e.jsx("button", { onClick: () => te({ pitchSemitones: Math.min(6, je + 1) }), style: { width: 38, height: 38, borderRadius: 11, border: "none", background: "rgba(255,255,255,0.14)", color: "#fff", display: "grid", placeItems: "center", cursor: "pointer" }, children: e.jsx(Bt, { size: 18 }) })] }), e.jsx("div", { style: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 7 }, children: [-2, -1, 0, 1, 2].map((Y) => e.jsx("button", { className: `preset-pill ${je === Y ? "active" : ""}`, style: { padding: "9px 4px", fontSize: 12 }, onClick: () => te({ pitchSemitones: Y, fineCents: Y === 0 ? 0 : r.tuning.fineCents }), children: io(Y) }, Y)) })] }), e.jsxs("div", { className: "glass-inner", children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 11 }, children: [e.jsx("span", { style: { fontSize: 14.5, fontWeight: 700 }, children: "\u64AD\u653E\u901F\u5EA6" }), e.jsxs("span", { style: { fontSize: 13, fontWeight: 700 }, children: [pe, "x \xB7 \u7EA6 ", Pe, " BPM"] })] }), e.jsx("div", { style: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 7, marginBottom: 12 }, children: qh.map((Y) => e.jsxs("button", { className: `preset-pill ${Math.abs(pe - Y) < 0.01 ? "active" : ""}`, style: { padding: "9px 4px", fontSize: 12.5 }, onClick: () => te({ playbackSpeed: Y }), children: [Y, "x"] }, Y)) }), e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 9, borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 10 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }, children: [e.jsx("div", { style: { fontSize: 13, fontWeight: 600 }, children: "\u81EA\u7136\u53D8\u901F\u8054\u52A8\uFF080.9x \u65E0\u7535\u5B50\u611F\uFF09" }), e.jsx("button", { className: `ios-switch ${Z ? "on" : ""}`, onClick: () => te({ varispeedMode: !Z }) })] }), e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }, children: [e.jsx("div", { style: { fontSize: 13, fontWeight: 600 }, children: "\u6162\u901F\u4EBA\u58F0\u8865\u507F" }), e.jsx("button", { className: `ios-switch ${he ? "on" : ""}`, onClick: () => te({ speedCompensation: !he }) })] })] })] }), e.jsxs("div", { className: "glass-inner", style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "11px 14px" }, children: [e.jsx("span", { style: { fontSize: 13.5, fontWeight: 600 }, children: "\u5355\u66F2\u8BB0\u5FC6\u5347\u964D\u8C03\u4E0E\u901F\u5EA6" }), e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [e.jsx("button", { className: `ios-switch ${r.rememberPerTrackTuning ? "on" : ""}`, onClick: () => J(!r.rememberPerTrackTuning) }), e.jsx("button", { onClick: () => f(true), style: { padding: "7px 13px", borderRadius: 11, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.16)", color: "#fff", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }, children: "\u66F4\u591A\u8C03\u97F3" })] })] })] })] })] }) })] });
}, Uh = ["\u5168\u90E8", "\u534E\u8BED", "\u6D41\u884C", "\u6447\u6EDA", "\u6C11\u8C23", "\u7535\u5B50", "\u8BF4\u5531", "\u8F7B\u97F3\u4E50", "\u6B27\u7F8E", "\u65E5\u8BED", "\u97E9\u8BED", "ACG", "\u6000\u65E7", "\u6CBB\u6108"], Hh = () => {
  const t = d((_) => _.activeSourceId), s = d((_) => _.activeSources), a = d((_) => _.playTrack), o = d((_) => _.addToQueue), u = d((_) => _.toggleLike), f = d((_) => _.isLiked);
  d((_) => _.likedTracks), d((_) => _.platformLikedTracks);
  const y = d((_) => _.currentTrack), m = d((_) => _.isPlaying), x = d((_) => _.navigateToArtistByTrack), g = d((_) => _.navigateToAlbumByTrack), p = d((_) => _.openTrackContextMenu), v = d((_) => _.exploreSearchQuery), N = d((_) => _.clearExploreSearchQuery), c = d((_) => _.openPlaylist), h = d((_) => _.openAlbum), b = d((_) => _.openArtist), [T, j] = M.useState(""), [L, D] = M.useState("current"), [E, I] = M.useState("songs"), [n, i] = M.useState(false), [l, r] = M.useState([]), [w, S] = M.useState([]), [P, k] = M.useState([]), [A, R] = M.useState([]), [F, q] = M.useState("\u5168\u90E8"), [$, V] = M.useState([]), [X, B] = M.useState([]), [U, ee] = M.useState([]), [O, W] = M.useState(false), te = s.find((_) => _.id === t), se = async (_ = T, me = E, de = L) => {
    const ye = _.trim();
    if (!ye || !window.codaAPI) return;
    i(true);
    const K = de === "all" ? s.map((oe) => oe.id) : te ? [te.id] : [];
    try {
      if (me === "songs") {
        const oe = [];
        await Promise.all(K.map(async (ie) => {
          try {
            const re = await window.codaAPI.invokePlugin(ie, "search@1", "searchSongs", [ye, de === "all" ? 12 : 30, 0]);
            for (const le of (re == null ? void 0 : re.items) || []) oe.push($e(le, ie));
          } catch {
          }
        })), r(oe);
      } else if (me === "playlists") {
        const oe = [];
        await Promise.all(K.map(async (ie) => {
          try {
            const re = await window.codaAPI.invokePlugin(ie, "search@1", "searchPlaylists", [ye, 18, 0]);
            for (const le of (re == null ? void 0 : re.items) || []) oe.push(ut(le, ie));
          } catch {
          }
        })), S(oe);
      } else if (me === "albums") {
        const oe = [];
        await Promise.all(K.map(async (ie) => {
          try {
            const re = await window.codaAPI.invokePlugin(ie, "search@1", "searchAlbums", [ye, 18, 0]);
            for (const le of (re == null ? void 0 : re.items) || []) oe.push({ id: String(le.id), source: ie, title: String(le.title || ""), artists: Array.isArray(le.artists) ? le.artists.map((Q) => Q.name).join(" / ") : String(le.artists || ""), coverUrl: le.coverUrl, trackCount: le.trackCount, releaseDate: le.releaseDate });
          } catch {
          }
        })), k(oe);
      } else if (me === "artists") {
        const oe = [];
        await Promise.all(K.map(async (ie) => {
          try {
            const re = await window.codaAPI.invokePlugin(ie, "search@1", "searchArtists", [ye, 18, 0]);
            for (const le of (re == null ? void 0 : re.items) || []) oe.push({ id: String(le.id), source: ie, name: String(le.name || ""), coverUrl: le.coverUrl, songCount: le.songCount, albumCount: le.albumCount });
          } catch {
          }
        })), R(oe);
      }
    } finally {
      i(false);
    }
  };
  M.useEffect(() => {
    v && (j(v), I("songs"), se(v, "songs", "all"), N());
  }, [v]), M.useEffect(() => {
    var K, oe, ie, re, le, Q;
    if (!te || !window.codaAPI) return;
    let _ = false;
    W(true);
    const me = te.id, de = te.capabilities || {}, ye = [];
    return (oe = (K = de["coda.charts@1"]) == null ? void 0 : K.members) != null && oe.includes("getToplists") ? ye.push(window.codaAPI.invokePlugin(me, "coda.charts@1", "getToplists", []).then((ce) => {
      _ || V((Array.isArray(ce) ? ce : []).slice(0, 12).map((ue) => ({ ...ut(ue, me), type: (ue == null ? void 0 : ue.type) || "chart" })));
    }).catch(() => {
      _ || V([]);
    })) : V([]), (re = (ie = de["coda.browse@1"]) == null ? void 0 : ie.members) != null && re.includes("getCategoryPlaylists") ? ye.push(window.codaAPI.invokePlugin(me, "coda.browse@1", "getCategoryPlaylists", [F, "hot", 18, 0]).then((ce) => {
      _ || B(((ce == null ? void 0 : ce.items) || []).map((ue) => ut(ue, me)));
    }).catch(() => {
      _ || B([]);
    })) : B([]), (Q = (le = de["coda.browse@1"]) == null ? void 0 : le.members) != null && Q.includes("getNewAlbums") ? ye.push(window.codaAPI.invokePlugin(me, "coda.browse@1", "getNewAlbums", [12, 0]).then((ce) => {
      _ || ee((Array.isArray(ce) ? ce : []).map((ue) => ({ id: String(ue.id), source: me, title: String(ue.title || ""), artists: Array.isArray(ue.artists) ? ue.artists.map((xe) => xe.name).join(" / ") : String(ue.artists || ""), coverUrl: ue.coverUrl, trackCount: ue.trackCount })));
    }).catch(() => {
      _ || ee([]);
    })) : ee([]), Promise.all(ye).finally(() => {
      _ || W(false);
    }), () => {
      _ = true;
    };
  }, [t, F, s.length]);
  const J = T.trim().length > 0, ne = new Map(s.map((_) => [_.id, _.shortName]));
  return e.jsxs("div", { children: [e.jsxs("form", { onSubmit: (_) => {
    _.preventDefault(), se();
  }, style: { display: "flex", gap: 10, alignItems: "center", marginBottom: 16 }, children: [e.jsxs("div", { style: { position: "relative", flex: 1 }, children: [e.jsx(ms, { size: 16, color: "var(--text-dim)", style: { position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" } }), e.jsx("input", { className: "coda-input", style: { paddingLeft: 40, paddingRight: 36, borderRadius: 14, height: 42 }, placeholder: "\u641C\u7D22\u6B4C\u66F2\u3001\u6B4C\u624B\u3001\u4E13\u8F91\u3001\u6B4C\u5355\uFF08\u56DE\u8F66\u8DE8\u5E73\u53F0\u6216\u5355\u5E73\u53F0\u641C\u7D22\uFF09\u2026", value: T, onChange: (_) => j(_.target.value) }), T && e.jsx("button", { type: "button", className: "icon-btn", style: { position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)", width: 28, height: 28 }, onClick: () => {
    j(""), r([]);
  }, children: e.jsx(He, { size: 14 }) })] }), e.jsxs("div", { style: { display: "flex", gap: 6 }, children: [e.jsx("button", { type: "button", className: `pill-chip ${L === "current" ? "active" : ""}`, onClick: () => {
    D("current"), J && se(T, E, "current");
  }, children: (te == null ? void 0 : te.shortName) || "\u5F53\u524D\u5E73\u53F0" }), e.jsx("button", { type: "button", className: `pill-chip ${L === "all" ? "active" : ""}`, onClick: () => {
    D("all"), J && se(T, E, "all");
  }, children: "\u5168\u5E73\u53F0\u805A\u5408" })] }), e.jsx("button", { type: "submit", className: "btn btn-primary", style: { height: 42, padding: "0 20px" }, disabled: n, children: n ? e.jsx(Ze, { size: 15, className: "spin" }) : "\u641C\u7D22" })] }), J ? e.jsxs("div", { children: [e.jsx("div", { style: { display: "flex", gap: 8, marginBottom: 16 }, children: [["songs", "\u5355\u66F2"], ["playlists", "\u6B4C\u5355"], ["albums", "\u4E13\u8F91"], ["artists", "\u6B4C\u624B"]].map(([_, me]) => e.jsx("button", { className: `pill-chip ${E === _ ? "active" : ""}`, onClick: () => {
    I(_), se(T, _, L);
  }, children: me }, _)) }), n && e.jsx("div", { style: { padding: 24, color: "var(--text-sec)" }, children: "\u6B63\u5728\u68C0\u7D22\u66F2\u5E93\u2026" }), !n && E === "songs" && e.jsx("div", { className: "song-list", children: l.length === 0 ? e.jsx("div", { style: { padding: 24, color: "var(--text-sec)" }, children: "\u672A\u627E\u5230\u5339\u914D\u6B4C\u66F2\uFF0C\u8BD5\u8BD5\u5207\u6362\u300C\u5168\u5E73\u53F0\u805A\u5408\u300D\u641C\u7D22" }) : e.jsx(Ms, { tracks: l, stride: 60, children: (_, me) => {
    const de = (y == null ? void 0 : y.id) === _.id && (y == null ? void 0 : y.source) === _.source, ye = f(_);
    return e.jsxs("div", { className: `song-row ${de ? "playing" : ""}`, onClick: () => void a(_, l), onContextMenu: (K) => {
      K.preventDefault(), p(K.clientX, K.clientY, _);
    }, children: [e.jsx("div", { style: { display: "grid", placeItems: "center" }, children: de && m ? e.jsxs("div", { className: "eq-bars", children: [e.jsx("span", {}), e.jsx("span", {}), e.jsx("span", {})] }) : e.jsx("span", { style: { fontSize: 12, color: "var(--text-dim)" }, children: me + 1 }) }), _.coverUrl ? e.jsx("img", { className: "song-cover", src: _.coverUrl, alt: "", loading: "lazy" }) : e.jsx("div", { className: "song-cover", style: { display: "grid", placeItems: "center" }, children: "\u266A" }), e.jsxs("div", { style: { minWidth: 0 }, children: [e.jsxs("div", { className: "song-title", style: { display: "flex", alignItems: "center", gap: 6 }, children: [e.jsx("span", { style: { overflow: "hidden", textOverflow: "ellipsis" }, children: _.title }), e.jsx("span", { style: { fontSize: 10, padding: "1px 6px", borderRadius: 5, background: "var(--surface-strong)", color: "var(--text-sec)", flexShrink: 0 }, children: ne.get(_.source) || _.source })] }), e.jsx("div", { className: "song-artist", children: e.jsx("span", { className: "clickable-meta", onClick: (K) => {
      K.stopPropagation(), x(_);
    }, title: `\u524D\u5F80\u6B4C\u624B\uFF1A${_.artists}`, children: _.artists }) })] }), e.jsx("div", { className: "song-album", children: _.album ? e.jsx("span", { className: "clickable-meta", onClick: (K) => {
      K.stopPropagation(), g(_);
    }, title: `\u524D\u5F80\u4E13\u8F91\uFF1A${_.album}`, children: _.album }) : "\u2014" }), e.jsx("div", { className: "song-dur", children: _.durationMs ? Xe(_.durationMs / 1e3) : "" }), e.jsxs("div", { className: "song-actions", children: [e.jsx("button", { className: `icon-btn ${ye ? "active" : ""}`, onClick: (K) => {
      K.stopPropagation(), u(_);
    }, title: "\u559C\u6B22", children: e.jsx(tt, { size: 15, fill: ye ? "currentColor" : "none" }) }), e.jsx("button", { className: "icon-btn", onClick: (K) => {
      K.stopPropagation(), o(_);
    }, title: "\u52A0\u5165\u64AD\u653E\u961F\u5217", children: e.jsx(Bt, { size: 15 }) })] })] }, `${_.source}-${_.id}-${me}`);
  } }) }), !n && E === "playlists" && e.jsx("div", { className: "card-grid", children: w.map((_) => e.jsxs("div", { className: "media-card", onClick: () => c(_), children: [e.jsxs("div", { className: "media-cover-wrap", children: [_.coverUrl ? e.jsx("img", { src: _.coverUrl, alt: "" }) : e.jsx("div", { style: { height: "100%", display: "grid", placeItems: "center" }, children: "\u266A" }), e.jsx("div", { className: "card-play-fab", children: e.jsx(Be, { size: 17, fill: "currentColor", style: { marginLeft: 2 } }) })] }), e.jsx("div", { className: "media-card-title", children: _.title }), e.jsxs("div", { className: "media-card-sub", children: [ne.get(_.source) || _.source, " \xB7 ", _.trackCount || 0, "\u9996"] })] }, `${_.source}-${_.id}`)) }), !n && E === "albums" && e.jsx("div", { className: "card-grid", children: P.map((_) => e.jsxs("div", { className: "media-card", onClick: () => h(_), children: [e.jsxs("div", { className: "media-cover-wrap", children: [_.coverUrl ? e.jsx("img", { src: _.coverUrl, alt: "" }) : e.jsx("div", { style: { height: "100%", display: "grid", placeItems: "center" }, children: "\u266A" }), e.jsx("div", { className: "card-play-fab", children: e.jsx(Be, { size: 17, fill: "currentColor", style: { marginLeft: 2 } }) })] }), e.jsx("div", { className: "media-card-title", children: _.title }), e.jsx("div", { className: "media-card-sub", children: _.artists })] }, `${_.source}-${_.id}`)) }), !n && E === "artists" && e.jsx("div", { className: "card-grid", children: A.map((_) => e.jsxs("div", { className: "media-card", onClick: () => b(_), children: [e.jsx("div", { className: "media-cover-wrap", style: { borderRadius: "50%" }, children: _.coverUrl ? e.jsx("img", { src: _.coverUrl, alt: "" }) : e.jsx("div", { style: { height: "100%", display: "grid", placeItems: "center", fontSize: 28 }, children: _.name.slice(0, 1) }) }), e.jsx("div", { className: "media-card-title", style: { textAlign: "center" }, children: _.name })] }, `${_.source}-${_.id}`)) })] }) : e.jsxs("div", { children: [e.jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 18 }, children: Uh.map((_) => e.jsx("button", { className: `pill-chip ${F === _ ? "active" : ""}`, onClick: () => q(_), children: _ }, _)) }), O && e.jsx("div", { style: { color: "var(--text-sec)", marginBottom: 14 }, children: "\u6B63\u5728\u52A0\u8F7D\u63A2\u7D22\u5185\u5BB9\u2026" }), X.length > 0 && e.jsxs(e.Fragment, { children: [e.jsxs("div", { className: "section-header", children: [F, "\u6B4C\u5355"] }), e.jsx("div", { className: "card-grid", children: X.map((_) => e.jsxs("div", { className: "media-card", onClick: () => c(_), children: [e.jsxs("div", { className: "media-cover-wrap", children: [_.coverUrl ? e.jsx("img", { src: _.coverUrl, alt: "", loading: "lazy" }) : e.jsx("div", { style: { height: "100%", display: "grid", placeItems: "center" }, children: "\u266A" }), _.playCount && e.jsxs("span", { className: "media-play-badge", children: ["\u25B6 ", ir(_.playCount)] }), e.jsx("div", { className: "card-play-fab", children: e.jsx(Be, { size: 17, fill: "currentColor", style: { marginLeft: 2 } }) })] }), e.jsx("div", { className: "media-card-title", children: _.title })] }, _.id)) })] }), $.length > 0 && e.jsxs(e.Fragment, { children: [e.jsx("div", { className: "section-header", children: "\u6392\u884C\u699C" }), e.jsx("div", { className: "card-grid", children: $.map((_) => e.jsxs("div", { className: "media-card", onClick: () => c(_), children: [e.jsxs("div", { className: "media-cover-wrap", children: [_.coverUrl ? e.jsx("img", { src: _.coverUrl, alt: "", loading: "lazy" }) : e.jsx("div", { style: { height: "100%", display: "grid", placeItems: "center" }, children: "\u266A" }), e.jsx("div", { className: "card-play-fab", children: e.jsx(Be, { size: 17, fill: "currentColor", style: { marginLeft: 2 } }) })] }), e.jsx("div", { className: "media-card-title", children: _.title })] }, _.id)) })] }), U.length > 0 && e.jsxs(e.Fragment, { children: [e.jsx("div", { className: "section-header", children: "\u65B0\u789F\u4E0A\u67B6" }), e.jsx("div", { className: "card-grid", children: U.map((_) => e.jsxs("div", { className: "media-card", onClick: () => h(_), children: [e.jsxs("div", { className: "media-cover-wrap", children: [_.coverUrl ? e.jsx("img", { src: _.coverUrl, alt: "", loading: "lazy" }) : e.jsx("div", { style: { height: "100%", display: "grid", placeItems: "center" }, children: "\u266A" }), e.jsx("div", { className: "card-play-fab", children: e.jsx(Be, { size: 17, fill: "currentColor", style: { marginLeft: 2 } }) })] }), e.jsx("div", { className: "media-card-title", children: _.title }), e.jsx("div", { className: "media-card-sub", children: _.artists })] }, _.id)) })] })] })] });
}, rn = /* @__PURE__ */ new Map();
function Vh(t, s) {
  const a = t + "x" + s, o = rn.get(a);
  if (o) return o;
  const u = document.createElement("canvas");
  u.width = t, u.height = s;
  const f = u.getContext("2d");
  if (!f) return;
  const y = f.createImageData(t, s), m = s / 2, x = m * 0.86;
  for (let p = 0; p < s; p++) {
    const v = p + 0.5 - m;
    for (let N = 0; N < t; N++) {
      const c = N + 0.5 - Math.max(m, Math.min(N + 0.5, t - m)), h = Math.sqrt(c * c + v * v), T = 127 * (1 - Math.max(0, Math.min(1, (m - h) / x))) ** 4 / Math.max(h, 1), j = (p * t + N) * 4;
      y.data[j] = 127.5 - c * T, y.data[j + 1] = 127.5 - v * T, y.data[j + 3] = 255;
    }
  }
  f.putImageData(y, 0, 0);
  const g = { width: t, height: s, url: u.toDataURL(), scale: m * 1.94 };
  return rn.size >= 12 && rn.delete(rn.keys().next().value), rn.set(a, g), g;
}
const bs = M.memo(function() {
  const s = M.useRef(null), a = "lens-" + M.useId().replace(/[^a-zA-Z0-9_-]/g, ""), o = d((m) => m.powerSaveMode), [u, f] = M.useState();
  M.useEffect(() => {
    const m = s.current;
    if (o || !m || !CSS.supports("backdrop-filter", "url(#lens)")) return;
    let x;
    const g = new ResizeObserver(([p]) => {
      const v = Math.round(p.contentRect.width), N = Math.round(p.contentRect.height);
      window.clearTimeout(x), f(void 0), x = window.setTimeout(() => {
        v >= N && N > 0 && f(Vh(v, N));
      }, 80);
    });
    return g.observe(m), () => {
      g.disconnect(), window.clearTimeout(x);
    };
  }, [o]), M.useEffect(() => {
    const m = s.current, x = m == null ? void 0 : m.parentElement;
    if (o || !m || !x || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let g = 0;
    const p = (N) => {
      cancelAnimationFrame(g), g = requestAnimationFrame(() => {
        const c = m.getBoundingClientRect();
        m.style.setProperty("--shine-at", N.clientX - c.left + "px " + (N.clientY - c.top) + "px");
      });
    }, v = () => {
      cancelAnimationFrame(g), m.style.removeProperty("--shine-at");
    };
    return x.addEventListener("pointermove", p), x.addEventListener("pointerleave", v), () => {
      v(), x.removeEventListener("pointermove", p), x.removeEventListener("pointerleave", v);
    };
  }, [o]);
  const y = !o && u;
  return e.jsx("span", { ref: s, className: o ? "player-glass economy" : "player-glass", "aria-hidden": "true", style: y ? { "--lens": "url(#" + a + ")" } : void 0, children: y && e.jsx("svg", { width: "0", height: "0", focusable: "false", children: e.jsx("defs", { children: e.jsxs("filter", { id: a, x: "0", y: "0", width: "100%", height: "100%", colorInterpolationFilters: "sRGB", children: [e.jsx("feImage", { href: y.url, x: "0", y: "0", width: y.width, height: y.height, preserveAspectRatio: "none", result: "normals" }), e.jsx("feDisplacementMap", { in: "SourceGraphic", in2: "normals", scale: y.scale, xChannelSelector: "R", yChannelSelector: "G" })] }) }) }) });
});
function ao({ back: t = false }) {
  return e.jsx("svg", { viewBox: "0 0 32 24", width: "30", height: "24", fill: "currentColor", "aria-hidden": "true", children: e.jsx("g", { transform: t ? "translate(32 0) scale(-1 1)" : void 0, children: [1, 15.5].map((s) => e.jsx("path", { transform: "translate(" + s + " 0)", d: "M0 4.35Q0 1.8 2.28 3.16L14.45 10.64Q16.48 12 14.45 13.36L2.28 20.84Q0 22.2 0 19.65Z" }, s)) }) });
}
const Yi = M.memo(function() {
  const s = d((y) => y.isPlaying), a = d((y) => y.isLoadingTrack), o = d((y) => y.togglePlay), u = d((y) => y.prevTrack), f = d((y) => y.nextTrack);
  return e.jsxs("div", { className: "player-transport", children: [e.jsx("button", { onClick: () => void u(), title: "\u4E0A\u4E00\u9996", children: e.jsx(ao, { back: true }) }), e.jsx("button", { onClick: () => void o(), title: s ? "\u6682\u505C" : "\u64AD\u653E", children: a ? e.jsx(Ze, { size: 22, className: "spin" }) : e.jsx("svg", { width: "26", height: "26", viewBox: "0 0 26 26", fill: "currentColor", "aria-hidden": "true", children: s ? e.jsxs(e.Fragment, { children: [e.jsx("rect", { x: "4", y: "3", width: "7", height: "20", rx: "2" }), e.jsx("rect", { x: "15", y: "3", width: "7", height: "20", rx: "2" })] }) : e.jsx("path", { d: "M5.5 4.55Q5.5 1.7 8.05 3.1L22.6 11.4Q25.1 13 22.6 14.6L8.05 22.9Q5.5 24.3 5.5 21.45Z" }) }) }), e.jsx("button", { onClick: () => void f(), title: "\u4E0B\u4E00\u9996", children: e.jsx(ao, {}) })] });
}), Gh = [{ id: "jymaster", label: "\u8D85\u6E05\u6BCD\u5E26" }, { id: "sky", label: "\u6C89\u6D78\u5168\u666F\u58F0" }, { id: "hires", label: "Hi-Res 24bit" }, { id: "lossless", label: "\u65E0\u635F FLAC" }, { id: "exhigh", label: "\u6781\u9AD8 320k" }, { id: "higher", label: "\u8F83\u9AD8 192k" }, { id: "standard", label: "\u6807\u51C6 128k" }], Kh = () => {
  const t = d((k) => k.currentTrack), s = d((k) => k.currentResolved), a = d((k) => k.desiredQuality), o = d((k) => !!k.youtubeSession), u = d((k) => !!k.currentTrack && k.isLiked(k.currentTrack)), f = d((k) => k.duration), y = d((k) => k.volume), m = d((k) => k.seekTo), x = d((k) => k.setVolume), g = d((k) => k.toggleLike), p = d((k) => k.setNowPlayingOpen), v = d((k) => k.setDrivingModeOpen), N = d((k) => k.setDetailedEqOpen), c = d((k) => k.setQueueDrawerOpen), h = d((k) => k.queueDrawerOpen), b = d((k) => k.desktopLyricsEnabled), T = d((k) => k.toggleDesktopLyrics), j = d((k) => k.switchCurrentQuality), L = d((k) => k.navigateToArtistByTrack), D = d((k) => k.studio), E = d((k) => k.powerSaveMode), I = d((k) => k.nowPlayingOpen), n = d((k) => k.drivingModeOpen), [i, l] = M.useState(false), r = M.useRef(null), w = M.useRef(null), S = M.useCallback(() => l(false), []);
  Zt(i, [r, w], S), M.useEffect(() => {
    (I || n) && l(false);
  }, [I, n]);
  const P = [];
  return D.tuning.pitchSemitones !== 0 && P.push(D.tuning.pitchSemitones > 0 ? `\u5347${D.tuning.pitchSemitones}\u8C03` : `\u964D${Math.abs(D.tuning.pitchSemitones)}\u8C03`), D.tuning.playbackSpeed !== 1 && P.push(`${D.tuning.playbackSpeed}x`), e.jsxs("div", { className: "floating-player", children: [e.jsx(bs, {}), e.jsxs("div", { className: "fp-track", onClick: () => t && p(true), title: "\u70B9\u51FB\u5C55\u5F00\u5168\u5C4F\u64AD\u653E\u4E0E\u9010\u5B57\u6B4C\u8BCD", children: [t != null && t.coverUrl ? e.jsx("img", { className: "player-art", src: t.coverUrl, alt: "" }) : e.jsx("div", { className: "player-art", children: "\u266A" }), e.jsxs("div", { className: "player-info", children: [e.jsx("div", { className: "player-title", title: t == null ? void 0 : t.title, children: t ? t.title : "\u672A\u5728\u64AD\u653E" }), e.jsxs("div", { className: "player-subtitle", children: [e.jsx("span", { className: t ? "clickable-meta" : void 0, style: { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, onClick: (k) => {
    t && (k.stopPropagation(), L(t));
  }, title: t ? `\u524D\u5F80\u6B4C\u624B\uFF1A${t.artists}` : void 0, children: t ? t.artists : "Coda Studio" }), t && !s && Vt(t.source) ? e.jsx("span", { className: "fp-quality", title: o ? "\u5728\u5B98\u65B9\u64AD\u653E\u5668\u4E2D\u9009\u62E9\u753B\u8D28" : "\u64AD\u653E\u5E73\u53F0", children: o ? "\u5B98\u65B9\u64AD\u653E\u5668" : "YouTube" }) : t && e.jsx("button", { ref: r, onClick: (k) => {
    k.stopPropagation(), l(!i);
  }, title: "\u70B9\u51FB\u5FEB\u901F\u5207\u6362\u64AD\u653E\u97F3\u8D28", className: "fp-quality", "aria-expanded": i, children: $s((s == null ? void 0 : s.quality) || a) })] })] }), i && t && !o && e.jsxs("div", { ref: w, className: "fp-quality-popover", onClick: (k) => k.stopPropagation(), children: [e.jsx("div", { style: { fontSize: 11, fontWeight: 700, color: "var(--text-dim)", padding: "4px 10px 6px" }, children: "\u5207\u6362\u64AD\u653E\u97F3\u8D28" }), Gh.map((k) => {
    const A = ((s == null ? void 0 : s.quality) || a) === k.id || a === k.id;
    return e.jsxs("button", { className: `nav-item ${A ? "active" : ""}`, style: { padding: "6px 10px", fontSize: 12.5 }, onClick: () => {
      l(false), j(k.id);
    }, children: [e.jsx("span", { style: { flex: 1 }, children: k.label }), A && e.jsx(it, { size: 13, color: "var(--accent)" })] }, k.id);
  })] })] }), e.jsx(xa, { children: (k, A) => e.jsxs("div", { className: "fp-progress-wrap", children: [e.jsx("input", { type: "range", className: "coda-slider", "aria-label": "\u64AD\u653E\u8FDB\u5EA6", min: 0, max: Math.max(1, f), step: 0.2, value: Math.min(k, Math.max(1, f)), onChange: (R) => m(Number(R.target.value)), style: { width: "100%", background: `linear-gradient(90deg, var(--accent) ${A}%, var(--slider-track) ${A}%)` } }), e.jsxs("div", { className: "fp-times", children: [e.jsx("span", { children: Xe(k) }), P.length > 0 && e.jsx("span", { className: "fp-tuning", title: P.join(" \xB7 "), children: P.join(" \xB7 ") }), e.jsxs("span", { children: ["-", Xe(Math.max(0, f - k))] })] })] }) }), e.jsxs("div", { className: "fp-controls", children: [e.jsx("button", { className: `icon-btn ${u ? "active" : ""}`, onClick: () => t && void g(t), title: "\u559C\u6B22", children: e.jsx(tt, { size: 19, fill: u ? "currentColor" : "none" }) }), e.jsx(Yi, {}), e.jsxs("div", { className: "fp-volume", children: [e.jsx("button", { className: "icon-btn", onClick: () => x(y > 0 ? 0 : 0.8), title: "\u9759\u97F3 / \u53D6\u6D88\u9759\u97F3", children: y === 0 ? e.jsx(Sn, { size: 16 }) : e.jsx(Xt, { size: 16 }) }), e.jsx(Cn, { ariaLabel: "\u97F3\u91CF", trackBg: (k) => `linear-gradient(90deg, var(--text-sec) ${k}%, var(--slider-track) ${k}%)` })] }), e.jsx("button", { className: `icon-btn ${D.fxEnabled && !E ? "active" : ""}`, onClick: () => N(true), title: "\u4E13\u4E1A\u97F3\u4E50\u97F3\u6548\u4E0E EQ", children: e.jsx(Ws, { size: 18 }) }), e.jsx("button", { className: "icon-btn", onClick: () => v(true), title: "\u97F3\u6548\u4E0E\u8C03\u8282", children: e.jsx(si, { size: 17 }) }), e.jsx("button", { className: `icon-btn ${b ? "active" : ""}`, onClick: () => void T(), title: "\u684C\u9762\u60AC\u6D6E\u6B4C\u8BCD", children: e.jsx(hs, { size: 17 }) }), e.jsx("button", { "data-queue-toggle": "true", className: `icon-btn ${h ? "active" : ""}`, onClick: () => c(!h), title: "\u64AD\u653E\u961F\u5217", children: e.jsx(Yt, { size: 19 }) }), e.jsx("button", { className: "icon-btn", onClick: () => t && p(true), title: "\u5C55\u5F00\u6B63\u5728\u64AD\u653E", children: e.jsx(bn, { size: 15 }) })] })] });
}, oo = [["#37c652", "#007044"], ["#04bd92", "#006356"], ["#6045d6", "#171165"], ["#ff9b13", "#dd3500"], ["#f34350", "#740122"], ["#337aff", "#142fbe"], ["#566bff", "#11237a"], ["#20c7c2", "#007889"], ["#ffa53b", "#ee4300"], ["#18b0a5", "#005a62"], ["#ff576f", "#b0054c"]];
function Qh(t) {
  const s = t.toLowerCase();
  return /^[a-z0-9_]+$/.test(s) ? "./icons/" + (["default", "familiar", "fresh"].includes(s) || s.startsWith("scene_mode_") ? s : "scene_mode_" + s) + ".png" : "./icons/default.png";
}
function pr({ refresh: t = 0, sourceId: s }) {
  var p, v, N;
  const a = d((c) => c.activeSources.find((h) => h.id === (s ?? c.activeSourceId))), o = d((c) => c.playTrack), u = d((c) => c.toast), [f, y] = M.useState([]), m = a == null ? void 0 : a.id, x = (N = (v = (p = a == null ? void 0 : a.capabilities) == null ? void 0 : p["coda.home@1"]) == null ? void 0 : v.members) == null ? void 0 : N.includes("getListeningScenes");
  if (M.useEffect(() => {
    let c = false;
    if (y([]), !(!m || !x || !window.codaAPI)) return window.codaAPI.invokePlugin(m, "coda.home@1", "getListeningScenes", []).then((h) => {
      c || !Array.isArray(h) || y(h.filter((b) => typeof (b == null ? void 0 : b.mode) == "string" && typeof b.title == "string").slice(0, s ? 80 : 18));
    }).catch(() => {
    }), () => {
      c = true;
    };
  }, [m, x, t]), !m || f.length === 0) return null;
  async function g(c) {
    if (m) try {
      const h = await window.codaAPI.invokePlugin(m, "coda.home@1", "getSceneFeed", [{ kind: "scene", scene: c, state: { startedAt: Date.now(), requestCount: 0, cursor: "", hasMore: true } }]);
      if (!s && m !== d.getState().activeSourceId) return;
      const b = ((h == null ? void 0 : h.songs) || []).map((T) => $e(T, m));
      if (b.length === 0) return u("\u8BE5\u573A\u666F\u6682\u65F6\u6CA1\u6709\u6B4C\u66F2");
      await o(b[0], b), u("\u6B63\u5728\u64AD\u653E\u300C" + c.title + "\u300D\u573A\u666F\u7535\u53F0");
    } catch (h) {
      u((h == null ? void 0 : h.message) || "\u573A\u666F\u7535\u53F0\u52A0\u8F7D\u5931\u8D25");
    }
  }
  return e.jsxs("section", { className: "listening-scenes", children: [e.jsxs("h2", { children: [e.jsx(Zo, { size: 21, strokeWidth: 2.6 }), "\u542C\u6B4C\u6A21\u5F0F"] }), e.jsx("div", { className: "scene-tiles", style: s ? { "--mode-columns": Math.ceil(f.length / 4) } : void 0, children: f.map((c, h) => {
    const [b, T] = oo[h % oo.length];
    return e.jsxs("button", { title: c.title, onClick: () => void g(c), style: { "--tile-light": b, "--tile-dark": T }, children: [e.jsx("img", { alt: "", src: Qh(c.mode), onError: (j) => {
      j.currentTarget.hidden = true;
    } }), e.jsx(ps, { size: 22 }), e.jsx("span", { children: c.title })] }, c.mode + h);
  }) })] });
}
const ro = () => {
  var w, S, P;
  const t = d((k) => k.activeSourceId), s = d((k) => k.activeSources), a = d((k) => k.playTrack), o = d((k) => k.currentTrack), u = d((k) => k.isPlaying), f = d((k) => k.navigateToArtistByTrack), y = d((k) => k.openTrackContextMenu), m = d((k) => k.openPlaylist), x = d((k) => k.setTab), g = d((k) => k.toast), [p, v] = M.useState(false), [N, c] = M.useState([]), [h, b] = M.useState([]), [T, j] = M.useState([]), [L, D] = M.useState([]), [E, I] = M.useState(0), n = s.find((k) => k.id === t), i = async () => {
    var R, F, q, $, V, X, B, U, ee, O, W, te;
    if (!n || !window.codaAPI) return;
    v(true);
    const k = n.id, A = n.capabilities || {};
    try {
      const se = [];
      (F = (R = A["recommendations@1"]) == null ? void 0 : R.members) != null && F.includes("getDailySongs") ? se.push(window.codaAPI.invokePlugin(k, "recommendations@1", "getDailySongs", []).then((J) => c((Array.isArray(J) ? J : []).map((ne) => $e(ne, k)))).catch(() => c([]))) : c([]), ($ = (q = A["recommendations@1"]) == null ? void 0 : q.members) != null && $.includes("getRecommendedSongs") ? se.push(window.codaAPI.invokePlugin(k, "recommendations@1", "getRecommendedSongs", []).then((J) => b((Array.isArray(J) ? J : []).map((ne) => $e(ne, k)))).catch(() => b([]))) : (X = (V = A["coda.home@1"]) == null ? void 0 : V.members) != null && X.includes("getHomeSongs") ? se.push(window.codaAPI.invokePlugin(k, "coda.home@1", "getHomeSongs", [0]).then((J) => b((Array.isArray(J) ? J : []).map((ne) => $e(ne, k)))).catch(() => b([]))) : b([]), (U = (B = A["recommendations@1"]) == null ? void 0 : B.members) != null && U.includes("getRecommendedCollections") ? se.push(window.codaAPI.invokePlugin(k, "recommendations@1", "getRecommendedCollections", [18]).then((J) => j((Array.isArray(J) ? J : []).map((ne) => ut(ne, k)))).catch(() => j([]))) : (O = (ee = A["coda.browse@1"]) == null ? void 0 : ee.members) != null && O.includes("getCategoryPlaylists") ? se.push(window.codaAPI.invokePlugin(k, "coda.browse@1", "getCategoryPlaylists", ["\u5168\u90E8", "hot", 18, 0]).then((J) => j(((J == null ? void 0 : J.items) || []).map((ne) => ut(ne, k)))).catch(() => j([]))) : j([]), (te = (W = A["coda.browse@1"]) == null ? void 0 : W.members) != null && te.includes("getRadarPlaylists") ? se.push(window.codaAPI.invokePlugin(k, "coda.browse@1", "getRadarPlaylists", []).then((J) => D((Array.isArray(J) ? J : []).map((ne) => ut(ne, k)))).catch(() => D([]))) : D([]), await Promise.all(se);
    } finally {
      v(false);
    }
  };
  M.useEffect(() => {
    i();
  }, [t, s.length]);
  const l = async () => {
    if (n) try {
      const k = await window.codaAPI.invokePlugin(n.id, "recommendations@1", "getPersonalFm", []), A = (Array.isArray(k) ? k : []).map((R) => $e(R, n.id));
      A.length > 0 ? (await a(A[0], A), g(`\u5DF2\u5F00\u542F${n.shortName}\u79C1\u4EBA\u6F2B\u6E38`)) : g("\u8BF7\u5148\u767B\u5F55\u8BE5\u5E73\u53F0\u8D26\u53F7\u4EE5\u5F00\u542F\u79C1\u4EBA\u6F2B\u6E38");
    } catch {
      g("\u5F53\u524D\u5E73\u53F0\u9700\u8981\u767B\u5F55\u6216\u6682\u4E0D\u652F\u6301\u79C1\u4EBA\u6F2B\u6E38");
    }
  };
  if (!n) return e.jsxs("div", { style: { maxWidth: 560, margin: "64px auto", textAlign: "center" }, children: [e.jsx("h2", { style: { fontSize: 24 }, children: "\u6B22\u8FCE\u4F7F\u7528 Coda Studio for Windows" }), e.jsx("p", { style: { color: "var(--text-sec)", lineHeight: 1.7 }, children: "\u5F53\u524D\u5C1A\u672A\u542F\u7528\u4EFB\u4F55\u97F3\u4E50\u5E73\u53F0\u63D2\u4EF6\u3002\u70B9\u51FB\u4E0B\u65B9\u6309\u94AE\u524D\u5F80\u300C\u63D2\u4EF6\u4E0E\u97F3\u6E90\u300D\uFF0C\u4E00\u952E\u5BFC\u5165\u5185\u7F6E\u7684 6 \u5927\u5E73\u53F0\u63D2\u4EF6\u4E0E 21 \u4E2A\u6D1B\u96EA\u81EA\u5B9A\u4E49\u97F3\u6E90\uFF0C\u6216\u76F4\u63A5\u626B\u63CF\u672C\u5730\u65E0\u635F\u97F3\u4E50\u3002" }), e.jsxs("div", { style: { display: "flex", justifyContent: "center", gap: 12, marginTop: 20 }, children: [e.jsx("button", { className: "btn btn-primary", onClick: () => x("plugins"), children: "\u524D\u5F80\u63D2\u4EF6\u4E0E\u97F3\u6E90" }), e.jsx("button", { className: "btn", onClick: () => x("local"), children: "\u672C\u5730\u97F3\u4E50\u5E93" })] })] });
  const r = h.length > 0 ? h : N;
  return e.jsxs("div", { children: [e.jsxs("div", { className: "page-title", children: [e.jsxs("span", { children: ["\u63A8\u8350 \xB7 ", n.name] }), e.jsxs("button", { className: "btn", onClick: () => {
    I((k) => k + 1), i();
  }, disabled: p, children: [e.jsx(st, { size: 14, className: p ? "spin" : "" }), " \u5237\u65B0\u63A8\u8350"] })] }), e.jsxs("div", { className: "hero-shelf", children: [e.jsxs("div", { className: "hero-card", style: { background: "linear-gradient(135deg, var(--accent), color-mix(in srgb, var(--accent) 56%, #000))" }, onClick: () => {
    var k;
    N.length > 0 ? m({ id: `daily_${n.id}`, source: n.id, title: `${n.shortName}\u6BCF\u65E5\u63A8\u8350`, description: "\u6839\u636E\u4F60\u7684\u542C\u6B4C\u53E3\u5473\u6BCF\u5929\u66F4\u65B0", coverUrl: (k = N[0]) == null ? void 0 : k.coverUrl, isLocal: true, tracks: N }) : (g("\u767B\u5F55\u540E\u53EF\u89E3\u9501\u6BCF\u65E5\u4E13\u5C5E\u63A8\u8350\uFF0C\u6B63\u5728\u4E3A\u4F60\u8DF3\u8F6C\u63A2\u7D22\u9875"), x("explore"));
  }, children: [((w = N[0]) == null ? void 0 : w.coverUrl) && e.jsx("div", { className: "hero-card-bg", style: { backgroundImage: `url(${N[0].coverUrl})` } }), e.jsx("div", { className: "hero-card-scrim" }), e.jsxs("div", { className: "hero-card-body", children: [e.jsx(Kt, { size: 22, style: { marginBottom: 8 } }), e.jsx("div", { className: "hero-card-title", children: "\u6BCF\u65E5\u63A8\u8350" }), e.jsx("div", { className: "hero-card-sub", children: N.length > 0 ? `\u4ECA\u65E5\u7CBE\u9009 ${N.length} \u9996` : "\u6839\u636E\u4F60\u7684\u53E3\u5473\u6BCF\u5929\u66F4\u65B0" })] })] }), e.jsxs("div", { className: "hero-card", style: { background: "linear-gradient(135deg, #2563eb, #4f46e5)" }, onClick: () => void l(), children: [((S = r[1]) == null ? void 0 : S.coverUrl) && e.jsx("div", { className: "hero-card-bg", style: { backgroundImage: `url(${r[1].coverUrl})` } }), e.jsx("div", { className: "hero-card-scrim" }), e.jsxs("div", { className: "hero-card-body", children: [e.jsx(Zo, { size: 22, style: { marginBottom: 8 } }), e.jsx("div", { className: "hero-card-title", children: "\u79C1\u4EBA\u6F2B\u6E38" }), e.jsx("div", { className: "hero-card-sub", children: "\u968F\u673A\u63A2\u7D22\u65E0\u9650\u597D\u6B4C" })] })] }), e.jsxs("div", { className: "hero-card", style: { background: "linear-gradient(135deg, #db2777, #9333ea)" }, onClick: () => x("liked"), children: [((P = r[2]) == null ? void 0 : P.coverUrl) && e.jsx("div", { className: "hero-card-bg", style: { backgroundImage: `url(${r[2].coverUrl})` } }), e.jsx("div", { className: "hero-card-scrim" }), e.jsxs("div", { className: "hero-card-body", children: [e.jsx(tt, { size: 22, style: { marginBottom: 8 } }), e.jsx("div", { className: "hero-card-title", children: "\u5FC3\u52A8\u6A21\u5F0F" }), e.jsx("div", { className: "hero-card-sub", children: "\u53EA\u542C\u559C\u6B22\u7684\u97F3\u4E50" })] })] }), L.slice(0, 5).map((k) => e.jsxs("div", { className: "hero-card", onClick: () => m(k), children: [k.coverUrl && e.jsx("div", { className: "hero-card-bg", style: { backgroundImage: `url(${k.coverUrl})` } }), e.jsx("div", { className: "hero-card-scrim" }), e.jsxs("div", { className: "hero-card-body", children: [e.jsx("div", { className: "hero-card-title", style: { fontSize: 16 }, children: k.title }), e.jsx("div", { className: "hero-card-sub", children: k.subtitle || "\u4E13\u5C5E\u96F7\u8FBE\u63A8\u8350" })] })] }, k.id))] }), e.jsx(pr, { refresh: E }), r.length > 0 && e.jsxs(e.Fragment, { children: [e.jsxs("div", { className: "section-header", children: [e.jsx("span", { children: "\u4E3A\u4F60\u63A8\u8350\u7684\u6B4C\u66F2" }), e.jsxs("button", { className: "btn", style: { padding: "5px 12px", fontSize: 12 }, onClick: () => void a(r[0], r), children: [e.jsx(Be, { size: 13, fill: "currentColor" }), " \u5168\u90E8\u64AD\u653E"] })] }), e.jsx("div", { className: "compact-song-grid", children: r.slice(0, 12).map((k) => {
    const A = (o == null ? void 0 : o.id) === k.id && (o == null ? void 0 : o.source) === k.source;
    return e.jsxs("div", { className: `compact-song-item ${A ? "playing" : ""}`, onClick: () => void a(k, r), onContextMenu: (R) => {
      R.preventDefault(), y(R.clientX, R.clientY, k);
    }, children: [e.jsxs("div", { style: { position: "relative", flexShrink: 0 }, children: [k.coverUrl ? e.jsx("img", { className: "song-cover", src: k.coverUrl, alt: "" }) : e.jsx("div", { className: "song-cover", style: { display: "grid", placeItems: "center" }, children: "\u266A" }), A && u && e.jsx("div", { className: "cover-eq-overlay", children: e.jsxs("div", { className: "eq-bars", children: [e.jsx("span", {}), e.jsx("span", {}), e.jsx("span", {})] }) })] }), e.jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [e.jsx("div", { className: "song-title", children: k.title }), e.jsx("div", { className: "song-artist", children: e.jsx("span", { className: "clickable-meta", onClick: (R) => {
      R.stopPropagation(), f(k);
    }, title: `\u524D\u5F80\u6B4C\u624B\uFF1A${k.artists}`, children: k.artists }) })] }), e.jsx("span", { className: "song-dur", children: k.durationMs ? Xe(k.durationMs / 1e3) : "" })] }, `${k.source}-${k.id}`);
  }) })] }), T.length > 0 && e.jsxs(e.Fragment, { children: [e.jsx("div", { className: "section-header", children: "\u63A8\u8350\u6B4C\u5355" }), e.jsx("div", { className: "card-grid", children: T.map((k) => e.jsxs("div", { className: "media-card", onClick: () => m(k), children: [e.jsxs("div", { className: "media-cover-wrap", children: [k.coverUrl ? e.jsx("img", { src: k.coverUrl, alt: k.title, loading: "lazy" }) : e.jsx("div", { style: { width: "100%", height: "100%", display: "grid", placeItems: "center", fontSize: 32 }, children: "\u266A" }), k.playCount && e.jsxs("span", { className: "media-play-badge", children: ["\u25B6 ", ir(k.playCount)] }), e.jsx("div", { className: "card-play-fab", children: e.jsx(Be, { size: 17, fill: "currentColor", style: { marginLeft: 2 } }) })] }), e.jsx("div", { className: "media-card-title", children: k.title }), k.creatorName && e.jsx("div", { className: "media-card-sub", children: k.creatorName })] }, k.id)) })] })] });
}, lo = (t) => Symbol.iterator in t, co = (t) => "entries" in t, uo = (t, s) => {
  const a = t instanceof Map ? t : new Map(t.entries()), o = s instanceof Map ? s : new Map(s.entries());
  if (a.size !== o.size) return false;
  for (const [u, f] of a) if (!o.has(u) || !Object.is(f, o.get(u))) return false;
  return true;
}, Yh = (t, s) => {
  const a = t[Symbol.iterator](), o = s[Symbol.iterator]();
  let u = a.next(), f = o.next();
  for (; !u.done && !f.done; ) {
    if (!Object.is(u.value, f.value)) return false;
    u = a.next(), f = o.next();
  }
  return !!u.done && !!f.done;
};
function Xh(t, s) {
  return Object.is(t, s) ? true : typeof t != "object" || t === null || typeof s != "object" || s === null || Object.getPrototypeOf(t) !== Object.getPrototypeOf(s) ? false : lo(t) && lo(s) ? co(t) && co(s) ? uo(t, s) : Yh(t, s) : uo({ entries: () => Object.entries(t) }, { entries: () => Object.entries(s) });
}
function At(t) {
  const s = ft.useRef(void 0);
  return (a) => {
    const o = t(a);
    return Xh(s.current, o) ? s.current : s.current = o;
  };
}
const Zh = ({ open: t, onClose: s }) => {
  const a = d((b) => b.activeSources), o = d((b) => b.accounts), u = d((b) => b.importedPlayHistory), f = d((b) => b.importPlatformHistory), y = d((b) => b.importExternalHistoryFile), m = d((b) => b.removeImportedHistorySnapshot), x = d((b) => b.toast), [g, p] = M.useState(false);
  if (!t) return null;
  const v = a.filter((b) => !!o[b.id]), N = Object.values(u || {}).sort((b, T) => T.importedAt - b.importedAt), c = async (b) => {
    p(true);
    try {
      await f(b);
    } catch (T) {
      x((T == null ? void 0 : T.message) || "\u540C\u6B65\u5E73\u53F0\u542C\u6B4C\u8BB0\u5F55\u5931\u8D25");
    } finally {
      p(false);
    }
  }, h = async () => {
    p(true);
    try {
      await y();
    } catch (b) {
      x((b == null ? void 0 : b.message) || "\u5BFC\u5165\u5916\u90E8\u542C\u6B4C\u6587\u4EF6\u5931\u8D25");
    } finally {
      p(false);
    }
  };
  return e.jsx("div", { className: "modal-backdrop", onClick: s, children: e.jsxs("div", { className: "modal-sheet", style: { maxWidth: 620 }, onClick: (b) => b.stopPropagation(), "data-listening-import-modal": true, children: [e.jsxs("div", { className: "modal-header", children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 9 }, children: [e.jsx(Fi, { size: 18, color: "var(--accent)" }), e.jsx("span", { style: { fontWeight: 800, fontSize: 16 }, children: "\u5BFC\u5165\u5168\u5E73\u53F0\u542C\u6B4C\u6570\u636E" })] }), e.jsx("button", { className: "icon-btn", onClick: s, children: e.jsx(He, { size: 18 }) })] }), e.jsxs("div", { className: "modal-body", style: { display: "flex", flexDirection: "column", gap: 16 }, children: [e.jsxs("div", { style: { padding: 12, borderRadius: 12, background: "var(--accent-soft)", fontSize: 12.5, lineHeight: 1.55, display: "flex", gap: 8, alignItems: "flex-start" }, children: [e.jsx(Kt, { size: 15, color: "var(--accent)", style: { flexShrink: 0, marginTop: 2 } }), e.jsxs("span", { children: ["\u5BFC\u5165\u7684\u542C\u6B4C\u8BB0\u5F55\u4EE5", e.jsx("strong", { children: "\u72EC\u7ACB\u5FEB\u7167" }), "\u5B58\u50A8\u5E76\u81EA\u52A8\u53BB\u91CD\uFF0C\u7EDD\u4E0D\u8986\u76D6\u672C\u673A\u542C\u6B4C\u8BB0\u5F55\uFF1B\u540C\u65F6\u4F1A\u81EA\u52A8\u878D\u5165", e.jsx("strong", { children: "\u300C\u8DE8\u5E73\u53F0\u805A\u5408\u6F2B\u6E38 2.0\u300D" }), " \u7684\u4E2A\u4EBA\u53E3\u5473\u753B\u50CF\uFF08\u6B4C\u624B\u504F\u597D\u4E0E\u5E38\u542C\u6743\u91CD\uFF09\uFF0C\u968F\u65F6\u53EF\u6309\u6765\u6E90\u4E00\u952E\u79FB\u9664\u3002"] })] }), e.jsxs("div", { style: { padding: 14, borderRadius: 14, background: "var(--surface)", border: "1px solid var(--border)" }, children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }, children: [e.jsxs("div", { children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 14 }, children: "\u4ECE\u5DF2\u767B\u5F55\u5E73\u53F0\u4E00\u952E\u540C\u6B65" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u62C9\u53D6\u7F51\u6613\u4E91\u3001\u9177\u72D7\u3001\u6C7D\u6C34\u7B49\u5DF2\u767B\u5F55\u5E73\u53F0\u7684\u6700\u8FD1\u64AD\u653E\u4E0E\u5386\u53F2\u5E38\u542C\u8BB0\u5F55" })] }), e.jsxs("button", { className: "btn btn-primary", disabled: g || v.length === 0, onClick: () => void c(), children: [g ? e.jsx(Ze, { size: 14, className: "spin" }) : e.jsx(Fi, { size: 14 }), " \u540C\u6B65\u5168\u90E8 (", v.length, ")"] })] }), v.length === 0 ? e.jsx("div", { style: { fontSize: 12.5, color: "var(--text-dim)" }, children: "\u5F53\u524D\u6682\u65E0\u5DF2\u767B\u5F55\u7684\u97F3\u4E50\u5E73\u53F0\uFF0C\u8BF7\u5148\u524D\u5F80\u300C\u8D26\u6237\u300D\u767B\u5F55\u3002" }) : e.jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 8 }, children: v.map((b) => e.jsxs("button", { className: "pill-chip", disabled: g, onClick: () => void c(b.id), children: ["\u540C\u6B65 ", b.shortName] }, b.id)) })] }), e.jsxs("div", { style: { padding: 14, borderRadius: 14, background: "var(--surface)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [e.jsx(tc, { size: 20, color: "var(--accent)" }), e.jsxs("div", { children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 14 }, children: "\u5BFC\u5165\u5916\u90E8\u5386\u53F2\u6587\u4EF6" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u81EA\u52A8\u8BC6\u522B Spotify StreamingHistory JSON\u3001\u901A\u7528 CSV\uFF08\u6B4C\u540D/\u6B4C\u624B/\u6B21\u6570\uFF09\u53CA Coda \u5907\u4EFD JSON" })] })] }), e.jsxs("button", { className: "btn", style: { flexShrink: 0, whiteSpace: "nowrap" }, disabled: g, onClick: () => void h(), children: [e.jsx(sr, { size: 14 }), " \u9009\u62E9\u6587\u4EF6\u2026"] })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { fontSize: 12.5, fontWeight: 700, color: "var(--text-sec)", marginBottom: 8 }, children: ["\u5DF2\u5BFC\u5165\u7684\u542C\u6B4C\u5FEB\u7167 (", N.length, ")"] }), N.length === 0 ? e.jsx("div", { style: { padding: 20, textAlign: "center", color: "var(--text-dim)", fontSize: 13 }, children: "\u5C1A\u672A\u5BFC\u5165\u4EFB\u4F55\u5916\u90E8\u6216\u5E73\u53F0\u5386\u53F2\u5FEB\u7167" }) : e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 8, maxHeight: 220, overflowY: "auto" }, children: N.map((b) => {
    const T = b.entries.reduce((j, L) => j + (L.playCount || 1), 0);
    return e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "10px 12px", borderRadius: 12, background: "var(--surface)", border: "1px solid var(--border)" }, children: [e.jsxs("div", { style: { minWidth: 0 }, children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 13.5 }, children: b.label }), e.jsxs("div", { style: { fontSize: 11.5, color: "var(--text-sec)", marginTop: 2 }, children: [b.entries.length, " \u9996\u66F2\u76EE \xB7 \u7D2F\u8BA1 ", T, " \u6B21\u64AD\u653E \xB7", " ", new Date(b.importedAt).toLocaleString()] })] }), e.jsx("button", { className: "icon-btn", title: "\u79FB\u9664\u6B64\u5FEB\u7167", onClick: () => void m(b.id), style: { color: "#f87171" }, children: e.jsx(dt, { size: 15 }) })] }, b.id);
  }) })] })] })] }) });
}, mi = ({ tracks: t, emptyText: s, isDownloaded: a, isLocal: o }) => {
  const u = d((c) => c.playTrack), f = d((c) => c.toggleLike), y = d((c) => c.isLiked);
  d((c) => c.likedTracks), d((c) => c.platformLikedTracks);
  const m = d((c) => c.currentTrack), x = d((c) => c.isPlaying), g = d((c) => c.navigateToArtistByTrack), p = d((c) => c.navigateToAlbumByTrack), v = d((c) => c.openTrackContextMenu), N = d((c) => c.deleteDownloadedTrack);
  return t.length === 0 ? e.jsx("div", { style: { padding: 48, textAlign: "center", color: "var(--text-sec)" }, children: s }) : e.jsx("div", { className: "song-list", children: e.jsx(Ms, { tracks: t, stride: 60, children: (c, h) => {
    const b = (m == null ? void 0 : m.id) === c.id && (m == null ? void 0 : m.source) === c.source, T = y(c);
    return e.jsxs("div", { className: `song-row ${b ? "playing" : ""}`, onClick: () => void u(c, t), onContextMenu: (j) => {
      j.preventDefault(), v(j.clientX, j.clientY, c, { isDownloaded: a, isLocal: o });
    }, children: [e.jsx("div", { style: { display: "grid", placeItems: "center" }, children: b && x ? e.jsxs("div", { className: "eq-bars", children: [e.jsx("span", {}), e.jsx("span", {}), e.jsx("span", {})] }) : e.jsx("span", { style: { fontSize: 12, color: "var(--text-dim)" }, children: h + 1 }) }), c.coverUrl ? e.jsx("img", { className: "song-cover", src: c.coverUrl, alt: "", loading: "lazy", decoding: "async" }) : e.jsx("div", { className: "song-cover", style: { display: "grid", placeItems: "center" }, children: "\u266A" }), e.jsxs("div", { style: { minWidth: 0 }, children: [e.jsx("div", { className: "song-title", children: c.title }), e.jsx("div", { className: "song-artist", children: e.jsx("span", { className: "clickable-meta", onClick: (j) => {
      j.stopPropagation(), g(c);
    }, title: `\u524D\u5F80\u6B4C\u624B\uFF1A${c.artists}`, children: c.artists }) })] }), e.jsx("div", { className: "song-album", children: c.album ? e.jsx("span", { className: "clickable-meta", onClick: (j) => {
      j.stopPropagation(), p(c);
    }, title: `\u524D\u5F80\u4E13\u8F91\uFF1A${c.album}`, children: c.album }) : c.source }), e.jsx("div", { className: "song-dur", children: c.durationMs ? Xe(c.durationMs / 1e3) : "" }), e.jsxs("div", { className: "song-actions", children: [a && c.downloadedPath && e.jsxs(e.Fragment, { children: [e.jsx("button", { className: "icon-btn", title: "\u6253\u5F00\u6587\u4EF6\u6240\u5728\u4F4D\u7F6E", onClick: (j) => {
      var L;
      j.stopPropagation(), (L = window.codaAPI) == null || L.revealInFolder(c.downloadedPath);
    }, children: e.jsx(aa, { size: 14 }) }), e.jsx("button", { className: "icon-btn", title: "\u4EC5\u4ECE\u5217\u8868\u79FB\u9664\uFF08\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09", onClick: (j) => {
      j.stopPropagation(), N(c, false);
    }, children: e.jsx(dt, { size: 14 }) })] }), e.jsx("button", { className: `icon-btn ${T ? "active" : ""}`, onClick: (j) => {
      j.stopPropagation(), f(c);
    }, children: e.jsx(tt, { size: 15, fill: T ? "currentColor" : "none" }) })] })] }, `${c.source}-${c.id}-${h}`);
  } }) });
}, Jh = () => {
  var I;
  const t = d((n) => n.layoutMode), s = d((n) => n.likedTracks), a = d((n) => n.platformLikedTracks), o = d((n) => n.platformLikedBySource), u = d((n) => n.syncingPlatformLibrary), f = d((n) => n.syncPlatformLibrary), y = d((n) => n.syncAllPlatformLikes), m = d((n) => n.openTransferModal), x = d((n) => n.activeSourceId), g = d((n) => n.activeSources), p = d((n) => n.accounts), v = d((n) => n.playTrack), [N, c] = M.useState("all"), [h, b] = M.useState(false), T = g.find((n) => n.id === x), j = M.useMemo(() => g.filter((n) => !!p[n.id]), [g, p]), L = j.length > 0, D = M.useMemo(() => {
    if (Object.keys(o).length > 0) return ma(s, o, g, p);
    const n = /* @__PURE__ */ new Map();
    for (const i of a) n.set(`${i.source}:${i.id}`, i);
    for (const i of s) n.has(`${i.source}:${i.id}`) || n.set(`${i.source}:${i.id}`, i);
    return Array.from(n.values());
  }, [o, a, s, g, p]), E = N === "local" ? s : N === "all" ? D : ((I = o[N]) == null ? void 0 : I.tracks) || (N === x ? a : []);
  return t === "ios_landscape" && !h ? e.jsx(fs, { title: "\u6211\u559C\u6B22\u7684\u97F3\u4E50", tracks: E, loading: u, emptyText: L ? "\u5F53\u524D\u8D26\u53F7\u559C\u6B22\u5217\u8868\u4E3A\u7A7A\uFF0C\u70B9\u51FB\u6B4C\u66F2\u65C1\u7684\u7231\u5FC3\u5373\u53EF\u6536\u85CF\u3002" : "\u8FD8\u6CA1\u6709\u6536\u85CF\u559C\u6B22\u7684\u97F3\u4E50\uFF0C\u767B\u5F55\u8D26\u53F7\u53EF\u81EA\u52A8\u540C\u6B65\u5E73\u53F0\u7EA2\u5FC3\u3002", onSwitchToList: () => b(true), rightActions: L ? e.jsxs("button", { className: "pill-chip", style: { height: 34, padding: "0 11px" }, onClick: () => {
    f(), y(true);
  }, disabled: u, title: "\u540C\u6B65\u8D26\u53F7\u559C\u6B22", children: [e.jsx(st, { size: 13, className: u ? "spin" : "" }), " \u540C\u6B65"] }) : void 0 }) : e.jsxs("div", { children: [e.jsxs("div", { className: "page-title", children: [e.jsxs("span", { children: ["\u6211\u559C\u6B22\u7684\u97F3\u4E50 (", E.length, ")"] }), e.jsxs("div", { style: { display: "flex", gap: 8 }, children: [t === "ios_landscape" && e.jsxs("button", { className: "pill-chip", onClick: () => b(false), children: [e.jsx(Ft, { size: 14 }), " \u5C01\u9762\u6D41"] }), E.length > 0 && e.jsxs("button", { className: "btn", onClick: () => m({ sourceLabel: "\u6211\u559C\u6B22\u7684\u97F3\u4E50", tracks: E }), children: [e.jsx(un, { size: 14 }), " \u6B4C\u5355\u6D41\u8F6C"] }), L && e.jsxs("button", { className: "btn", onClick: () => {
    f(), y(true);
  }, disabled: u, children: [e.jsx(st, { size: 14, className: u ? "spin" : "" }), " \u540C\u6B65\u5168\u90E8\u5E73\u53F0\u7EA2\u5FC3"] }), E.length > 0 && e.jsxs("button", { className: "btn btn-primary", onClick: () => void v(E[0], E), children: [e.jsx(Be, { size: 15, fill: "currentColor" }), " \u5168\u90E8\u64AD\u653E"] })] })] }), e.jsxs("div", { style: { display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }, children: [e.jsxs("button", { className: `pill-chip ${N === "all" ? "active" : ""}`, onClick: () => c("all"), children: ["\u5168\u90E8 (", D.length, ")"] }), e.jsxs("button", { className: `pill-chip ${N === "local" ? "active" : ""}`, onClick: () => c("local"), children: ["Coda \u672C\u673A\u6536\u85CF (", s.length, ")"] }), j.map((n) => {
    var i;
    return e.jsxs("button", { className: `pill-chip ${N === n.id ? "active" : ""}`, onClick: () => c(n.id), children: [n.shortName, " (", ((i = o[n.id]) == null ? void 0 : i.tracks.length) ?? (n.id === x ? a.length : 0), ")"] }, n.id);
  })] }), u && E.length === 0 ? e.jsxs("div", { style: { padding: 40, textAlign: "center", color: "var(--text-sec)" }, children: ["\u6B63\u5728\u4ECE ", (T == null ? void 0 : T.name) || x, " \u540C\u6B65\u4F60\u559C\u6B22\u7684\u6B4C\u66F2\u2026"] }) : e.jsx(mi, { tracks: E, emptyText: L ? "\u5F53\u524D\u8D26\u53F7\u559C\u6B22\u5217\u8868\u4E3A\u7A7A\u6216\u8BE5\u5E73\u53F0\u6682\u672A\u8FD4\u56DE\u7EA2\u5FC3\u66F2\u76EE\uFF0C\u70B9\u51FB\u6B4C\u66F2\u65C1\u7684\u7231\u5FC3\u5373\u53EF\u6536\u85CF\u3002" : "\u8FD8\u6CA1\u6709\u6536\u85CF\u559C\u6B22\u7684\u97F3\u4E50\u3002\u767B\u5F55\u8D26\u53F7\u53EF\u81EA\u52A8\u540C\u6B65\u5E73\u53F0\u7EA2\u5FC3\uFF0C\u6216\u70B9\u51FB\u6B4C\u66F2\u65C1\u7231\u5FC3\u672C\u5730\u6536\u85CF\u3002" })] });
};
function Qn(t) {
  return !t || t <= 0 ? "0 B" : t >= 1024 * 1024 ? `${(t / (1024 * 1024)).toFixed(2)} MB` : t >= 1024 ? `${(t / 1024).toFixed(0)} KB` : `${t} B`;
}
const ep = () => {
  const t = d((j) => j.layoutMode), s = d((j) => j.localTracks), a = d((j) => j.downloadedTracks), o = d((j) => j.activeDownloads), u = d((j) => j.scanProgress), f = d((j) => j.scanLocalFolder), y = d((j) => j.scanLocalFiles), m = d((j) => j.relinkMissingFiles), x = d((j) => j.pruneMissingFiles), g = d((j) => j.playTrack), [p, v] = M.useState("downloaded"), [N, c] = M.useState(false), [h, b] = M.useState(false), T = p === "downloaded" ? a : s;
  return t === "ios_landscape" && !h ? e.jsx(fs, { title: p === "downloaded" ? "\u5DF2\u4E0B\u8F7D\u79BB\u7EBF\u97F3\u4E50" : "\u672C\u5730\u65E0\u635F\u66F2\u5E93", tracks: T, context: { isDownloaded: p === "downloaded", isLocal: p === "local" }, emptyText: p === "downloaded" ? "\u5C1A\u672A\u4E0B\u8F7D\u6B4C\u66F2\u3002\u5728\u6B4C\u66F2\u53F3\u952E\u6216\u64AD\u653E\u9875\u70B9\u51FB\u4E0B\u8F7D\uFF0C\u5373\u53EF\u79BB\u7EBF\u7545\u542C\u3002" : "\u5C1A\u672A\u5BFC\u5165\u672C\u5730\u97F3\u9891\uFF0C\u70B9\u51FB\u53F3\u4E0A\u89D2\u300C\u626B\u63CF\u300D\u5BFC\u5165\u672C\u5730\u6587\u4EF6\u5939\u3002", onSwitchToList: () => b(true), rightActions: e.jsxs(e.Fragment, { children: [o.length > 0 && e.jsxs("button", { className: "pill-chip active", style: { height: 34, padding: "0 11px" }, onClick: () => b(true), children: [e.jsx(Ze, { size: 13, className: "spin" }), " \u4E0B\u8F7D\u4E2D (", o.length, ")"] }), e.jsxs("button", { className: `pill-chip ${p === "downloaded" ? "active" : ""}`, style: { height: 34, padding: "0 11px" }, onClick: () => v("downloaded"), children: ["\u5DF2\u4E0B\u8F7D (", a.length, ")"] }), e.jsxs("button", { className: `pill-chip ${p === "local" ? "active" : ""}`, style: { height: 34, padding: "0 11px" }, onClick: () => v("local"), children: ["\u672C\u5730 (", s.length, ")"] }), e.jsxs("button", { className: "pill-chip", style: { height: 34, padding: "0 11px" }, onClick: () => void f(), title: "\u626B\u63CF\u672C\u5730\u6587\u4EF6\u5939", children: [e.jsx(Pt, { size: 13 }), " \u626B\u63CF"] })] }) }) : e.jsxs("div", { children: [e.jsxs("div", { className: "page-title", children: [e.jsx("span", { children: "\u672C\u5730\u4E0E\u5DF2\u4E0B\u8F7D" }), e.jsxs("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [t === "ios_landscape" && e.jsxs("button", { className: "pill-chip", onClick: () => b(false), children: [e.jsx(Ft, { size: 14 }), " \u5C01\u9762\u6D41"] }), e.jsxs("button", { className: "btn", disabled: N, onClick: async () => {
    c(true);
    try {
      await m();
    } finally {
      c(false);
    }
  }, title: "\u81EA\u52A8\u91CD\u65B0\u5173\u8054\u6539\u540D\u6216\u79FB\u52A8\u7684\u672C\u5730/\u5DF2\u4E0B\u8F7D\u6587\u4EF6", children: [e.jsx(ni, { size: 14 }), " \u91CD\u65B0\u5173\u8054\u6587\u4EF6"] }), e.jsxs("button", { className: "btn", disabled: N, onClick: async () => {
    c(true);
    try {
      await x(false);
    } finally {
      c(false);
    }
  }, title: "\u68C0\u67E5\u5931\u6548\u7684\u66F2\u5E93\u8BB0\u5F55\uFF0C\u786E\u8BA4\u540E\u79FB\u9664", children: [e.jsx(st, { size: 14, className: N ? "spin" : "" }), " \u6821\u9A8C\u672C\u5730\u6587\u4EF6"] }), e.jsxs("button", { className: "btn", onClick: () => void y(), children: [e.jsx(mn, { size: 15 }), " \u5BFC\u5165\u97F3\u9891\u6587\u4EF6"] }), e.jsxs("button", { className: "btn btn-primary", onClick: () => void f(), children: [e.jsx(Pt, { size: 15 }), " \u626B\u63CF\u672C\u5730\u6587\u4EF6\u5939"] }), e.jsxs("button", { className: "btn", disabled: a.length === 0, onClick: () => void d.getState().exportDownloadedTracks(a), title: "\u5C06\u5DF2\u4E0B\u8F7D\u97F3\u9891\uFF08\u542B\u5B8C\u6574\u6807\u7B7E\uFF09\u4E00\u952E\u590D\u5236\u5230\u6307\u5B9A\u6587\u4EF6\u5939", children: [e.jsx(sr, { size: 14 }), " \u5BFC\u51FA\u5230\u6587\u4EF6\u5939"] }), e.jsxs("button", { className: "btn", onClick: () => {
    var j;
    return void ((j = window.codaAPI) == null ? void 0 : j.openDownloadsDir());
  }, children: [e.jsx(aa, { size: 15 }), " \u6253\u5F00\u4E0B\u8F7D\u76EE\u5F55"] })] })] }), u && e.jsxs("div", { className: "dl-progress-card", style: { marginBottom: 14 }, children: [e.jsx(Ze, { size: 16, className: "spin", color: "var(--accent)" }), e.jsxs("span", { style: { fontSize: 13 }, children: ["\u6B63\u5728\u540E\u53F0\u89E3\u6790\u672C\u5730\u97F3\u9891\u6807\u7B7E\u4E0E\u5C01\u9762 (", u.done, " / ", u.total, ")\uFF1A", u.current] })] }), o.length > 0 && e.jsxs("div", { style: { marginBottom: 20 }, children: [e.jsxs("div", { style: { fontSize: 13.5, fontWeight: 700, marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }, children: [e.jsx(Ze, { size: 14, className: "spin", color: "var(--accent)" }), e.jsxs("span", { children: ["\u6B63\u5728\u4E0B\u8F7D (", o.length, ")"] })] }), e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: o.map((j) => e.jsxs("div", { className: "dl-progress-card", children: [j.track.coverUrl ? e.jsx("img", { src: j.track.coverUrl, alt: "", style: { width: 42, height: 42, borderRadius: 9, objectFit: "cover", flexShrink: 0 } }) : e.jsx("div", { style: { width: 42, height: 42, borderRadius: 9, background: "var(--surface-strong)", display: "grid", placeItems: "center", flexShrink: 0 }, children: "\u266A" }), e.jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }, children: [e.jsxs("span", { style: { fontWeight: 700, fontSize: 13.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: [j.track.title, " ", e.jsxs("span", { style: { fontWeight: 500, color: "var(--text-sec)" }, children: ["\xB7 ", j.track.artists] })] }), e.jsx("span", { style: { fontSize: 12, fontWeight: 700, color: j.status === "error" ? "#f87171" : "var(--accent)", flexShrink: 0 }, children: j.status === "resolving" ? "\u89E3\u6790\u97F3\u6E90\u4E2D\u2026" : j.status === "error" ? `\u5931\u8D25\uFF1A${j.error || "\u672A\u77E5\u9519\u8BEF"}` : `${j.percent}%` })] }), e.jsx("div", { className: "dl-progress-track", children: e.jsx("div", { className: "dl-progress-fill", style: { width: `${j.status === "resolving" ? 12 : Math.max(4, j.percent)}%` } }) }), e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 11, color: "var(--text-sec)" }, children: [e.jsx("span", { children: j.totalBytes > 0 ? `${Qn(j.receivedBytes)} / ${Qn(j.totalBytes)}` : j.receivedBytes > 0 ? `\u5DF2\u4E0B\u8F7D ${Qn(j.receivedBytes)}` : "\u51C6\u5907\u5199\u5165\u672C\u5730\u7F13\u5B58\u2026" }), e.jsx("span", { children: j.speedBps > 0 ? `${Qn(j.speedBps)}/s` : "" })] })] })] }, j.downloadId)) })] }), e.jsxs("div", { style: { display: "flex", gap: 8, marginBottom: 16 }, children: [e.jsxs("button", { className: `pill-chip ${p === "downloaded" ? "active" : ""}`, onClick: () => v("downloaded"), children: ["\u5DF2\u4E0B\u8F7D\u79BB\u7EBF (", a.length, ")"] }), e.jsxs("button", { className: `pill-chip ${p === "local" ? "active" : ""}`, onClick: () => v("local"), children: ["\u672C\u5730\u97F3\u4E50\u6587\u4EF6 (", s.length, ")"] }), T.length > 0 && e.jsxs("button", { className: "btn", style: { marginLeft: "auto" }, onClick: () => void g(T[0], T), children: [e.jsx(Be, { size: 14, fill: "currentColor" }), " \u64AD\u653E\u5168\u90E8"] })] }), e.jsx(mi, { tracks: T, isDownloaded: p === "downloaded", isLocal: p === "local", emptyText: p === "downloaded" ? "\u5C1A\u672A\u4E0B\u8F7D\u6B4C\u66F2\u3002\u5728\u6B4C\u66F2\u53F3\u952E\u83DC\u5355\u6216\u64AD\u653E\u9875\u70B9\u51FB\u4E0B\u8F7D\uFF0C\u5373\u53EF\u5B9E\u65F6\u67E5\u770B\u4E0B\u8F7D\u8FDB\u5EA6\u5E76\u79BB\u7EBF\u7545\u542C\u3002" : "\u5C1A\u672A\u5BFC\u5165\u672C\u5730\u97F3\u9891\u3002\u70B9\u51FB\u53F3\u4E0A\u89D2\u300C\u626B\u63CF\u672C\u5730\u6587\u4EF6\u5939\u300D\u6279\u91CF\u5BFC\u5165 MP3 / FLAC / WAV / M4A / OGG\u3002" })] });
}, tp = () => {
  const t = d((p) => p.layoutMode), s = d(fa), a = d((p) => p.platformRecentTracks), [o, u] = M.useState("local"), [f, y] = M.useState(false), m = /* @__PURE__ */ new Set(), x = s.filter((p) => {
    const v = p.source + ":" + p.id;
    return m.has(v) ? false : (m.add(v), true);
  }), g = o === "platform" && a.length > 0 ? a : x;
  return t === "ios_landscape" && !f ? e.jsx(fs, { title: "\u6700\u8FD1\u64AD\u653E", tracks: g, emptyText: "\u6700\u8FD1\u6682\u65E0\u64AD\u653E\u8BB0\u5F55", onSwitchToList: () => y(true), rightActions: a.length > 0 ? e.jsxs(e.Fragment, { children: [e.jsxs("button", { className: `pill-chip ${o === "local" ? "active" : ""}`, style: { height: 34, padding: "0 11px" }, onClick: () => u("local"), children: ["\u672C\u673A (", x.length, ")"] }), e.jsxs("button", { className: `pill-chip ${o === "platform" ? "active" : ""}`, style: { height: 34, padding: "0 11px" }, onClick: () => u("platform"), children: ["\u4E91\u7AEF (", a.length, ")"] })] }) : void 0 }) : e.jsxs("div", { children: [e.jsxs("div", { className: "page-title", children: [e.jsxs("span", { children: ["\u6700\u8FD1\u64AD\u653E (", g.length, ")"] }), t === "ios_landscape" && e.jsxs("button", { className: "pill-chip", onClick: () => y(false), children: [e.jsx(Ft, { size: 14 }), " \u5C01\u9762\u6D41"] })] }), a.length > 0 && e.jsxs("div", { style: { display: "flex", gap: 8, marginBottom: 16 }, children: [e.jsxs("button", { className: `pill-chip ${o === "local" ? "active" : ""}`, onClick: () => u("local"), children: ["\u672C\u673A\u8BB0\u5F55 (", x.length, ")"] }), e.jsxs("button", { className: `pill-chip ${o === "platform" ? "active" : ""}`, onClick: () => u("platform"), children: ["\u8D26\u53F7\u540C\u6B65\u8BB0\u5F55 (", a.length, ")"] })] }), e.jsx(mi, { tracks: g, emptyText: "\u6700\u8FD1\u6682\u65E0\u64AD\u653E\u8BB0\u5F55\u3002" })] });
}, mr = () => {
  var N;
  const t = d((c) => c.playHistory), s = d((c) => c.importedPlayHistory), [a, o] = M.useState("all"), [codaScope, setCodaScope] = M.useState("all"), [u, f] = M.useState(false);
  const rpt = M.useMemo(() => codaComputeReport({ playHistory: t, importedPlayHistory: s, windowKey: a, scope: codaScope }), [t, s, a, codaScope]);
  const v = rpt.topArtists;
  return e.jsxs("div", { children: [
    e.jsxs("div", { className: "page-title", children: [
      e.jsx("span", { children: "听歌报告" }),
      e.jsxs("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }, children: [
        [["week", "最近一周"], ["month", "最近一月"], ["all", "全部时间"]].map(([c, h]) => e.jsx("button", { className: `pill-chip ${a === c ? "active" : ""}`, onClick: () => o(c), children: h }, c)),
        e.jsxs("button", { "data-open-listening-import": true, className: "btn btn-primary", onClick: () => f(true), title: "从已登录平台同步历史或导入 Spotify JSON / CSV / Coda 备份，并自动喂养聚合漫游 2.0", children: [e.jsx(Fi, { size: 14 }), " 导入听歌数据", rpt.snapshotCount > 0 ? ` (${rpt.snapshotCount})` : ""] })
      ] })
    ] }),
    e.jsxs("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }, children: [
      [["all", "全部"], ["local", "本机"], ["cloud", "云端"]].map(([sc, lb]) => e.jsx("button", { className: `pill-chip ${codaScope === sc ? "active" : ""}`, onClick: () => setCodaScope(sc), children: lb }, sc))
    ] }),
    e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, marginBottom: 16 }, children: [
      e.jsxs("div", { className: "stat-card", style: { cursor: "pointer", borderColor: codaScope === "all" ? "var(--accent)" : undefined }, onClick: () => setCodaScope("all"), children: [
        e.jsx("div", { style: { fontSize: 12.5, color: "var(--text-sec)" }, children: "全部累计时长" }),
        e.jsxs("div", { style: { fontSize: 28, fontWeight: 800, marginTop: 6 }, children: [rpt.totalMinutes, " 分钟"] }),
        e.jsxs("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: [rpt.totalPlays, " 次播放"] })
      ] }),
      e.jsxs("div", { className: "stat-card", style: { cursor: "pointer", borderColor: codaScope === "local" ? "var(--accent)" : undefined }, onClick: () => setCodaScope("local"), children: [
        e.jsx("div", { style: { fontSize: 12.5, color: "var(--text-sec)" }, children: "本机听歌时长" }),
        e.jsxs("div", { style: { fontSize: 28, fontWeight: 800, marginTop: 6, color: "#38bdf8" }, children: [rpt.localMinutes, " 分钟"] }),
        e.jsxs("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: [rpt.localPlays, " 次本机记录"] })
      ] }),
      e.jsxs("div", { className: "stat-card", style: { cursor: "pointer", borderColor: codaScope === "cloud" ? "var(--accent)" : undefined }, onClick: () => setCodaScope("cloud"), children: [
        e.jsx("div", { style: { fontSize: 12.5, color: "var(--text-sec)" }, children: "云端历史时长" }),
        e.jsxs("div", { style: { fontSize: 28, fontWeight: 800, marginTop: 6, color: "#ec4899" }, children: [rpt.cloudMinutes, " 分钟"] }),
        e.jsxs("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: [rpt.cloudPlays, " 次云端 · ", rpt.snapshotCount, " 份快照"] })
      ] })
    ] }),
    e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 24 }, children: [
      e.jsxs("div", { className: "stat-card", children: [e.jsx(Qt, { size: 20, color: "var(--accent)" }), e.jsxs("div", { style: { fontSize: 32, fontWeight: 800, marginTop: 8 }, children: [rpt.scopedMinutes, " 分钟"] }), e.jsx("div", { style: { fontSize: 13, color: "var(--text-sec)" }, children: codaScope === "local" ? "当前筛选：本机时长" : codaScope === "cloud" ? "当前筛选：云端时长" : "当前筛选：全部时长" })] }),
      e.jsxs("div", { className: "stat-card", children: [e.jsx(sa, { size: 20, color: "#38bdf8" }), e.jsxs("div", { style: { fontSize: 32, fontWeight: 800, marginTop: 8 }, children: [rpt.scopedPlays, " 次"] }), e.jsx("div", { style: { fontSize: 13, color: "var(--text-sec)" }, children: "当前筛选播放次数" })] }),
      e.jsxs("div", { className: "stat-card", children: [e.jsx(tt, { size: 20, color: "#ec4899" }), e.jsx("div", { style: { fontSize: 22, fontWeight: 800, marginTop: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: ((N = v[0]) == null ? void 0 : N[0]) || "—" }), e.jsx("div", { style: { fontSize: 13, color: "var(--text-sec)" }, children: "最常听的歌手" })] })
    ] }),
    e.jsx("div", { className: "section-header", children: "常听歌手 Top 8" }),
    v.length === 0 ? e.jsx("div", { style: { color: "var(--text-sec)" }, children: "播放几首歌曲或点击右上角「导入听歌数据」，即可生成你的跨平台听歌画像并赋能聚合漫游 2.0。" }) : e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: v.map(([c, h], b) => {
      var T;
      return e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 12 }, children: [e.jsxs("span", { style: { width: 24, fontWeight: 800, color: b < 3 ? "var(--accent)" : "var(--text-dim)" }, children: ["#", b + 1] }), e.jsx("span", { style: { width: 160, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: c }), e.jsx("div", { style: { flex: 1, height: 10, borderRadius: 99, background: "var(--surface)", overflow: "hidden" }, children: e.jsx("div", { style: { width: `${Math.max(8, h / (((T = v[0]) == null ? void 0 : T[1]) || 1) * 100)}%`, height: "100%", borderRadius: 99, background: "var(--accent)" } }) }), e.jsxs("span", { style: { width: 54, textAlign: "right", fontSize: 12.5, color: "var(--text-sec)" }, children: [h, " 次"] })] }, c);
    }) }),
    e.jsx(Zh, { open: u, onClose: () => f(false) })
  ] });
}, sp = () => {
  const t = d((N) => N.layoutMode), s = d((N) => N.activeSourceId), a = d((N) => N.activeSources), o = d((N) => N.accounts), [u, f] = M.useState([]), [y, m] = M.useState(false), [x, g] = M.useState(false), p = M.useMemo(() => {
    var h, b, T;
    const N = a.find((j) => j.id === s);
    if ((T = (b = (h = N == null ? void 0 : N.capabilities) == null ? void 0 : h["coda.cloud@1"]) == null ? void 0 : b.members) != null && T.includes("getCloudTracks") && o[s]) return s;
    const c = a.find((j) => {
      var L, D, E;
      return ((E = (D = (L = j.capabilities) == null ? void 0 : L["coda.cloud@1"]) == null ? void 0 : D.members) == null ? void 0 : E.includes("getCloudTracks")) && o[j.id];
    });
    return (c == null ? void 0 : c.id) || s;
  }, [s, a, o]), v = async () => {
    m(true);
    try {
      const N = await window.codaAPI.invokePlugin(p, "coda.cloud@1", "getCloudTracks", []), c = ((N == null ? void 0 : N.items) || []).filter((h) => h == null ? void 0 : h.song).map((h) => {
        var T;
        const b = $e(h.song, p);
        return { ...b, kind: "cloud", cloudMeta: { cloudId: h.cloudId, fileId: h.fileId, fileName: h.fileName, fileSize: h.fileSize, accountKey: ((T = o[p]) == null ? void 0 : T.userId) || "" }, data: { ...b.data || {}, isCloud: true, cloudId: h.cloudId, fileId: h.fileId, fileName: h.fileName } };
      });
      f(c);
    } catch {
      f([]);
    } finally {
      m(false);
    }
  };
  return M.useEffect(() => {
    o[p] ? v() : f([]);
  }, [p, o]), t === "ios_landscape" && !x ? e.jsx(fs, { title: "\u97F3\u4E50\u4E91\u76D8", tracks: u, loading: y, emptyText: o[p] ? "\u5F53\u524D\u5E73\u53F0\u4E91\u76D8\u4E3A\u7A7A\u6216\u6682\u4E0D\u652F\u6301\u4E91\u76D8\u63A5\u53E3" : "\u8BF7\u5148\u767B\u5F55\u652F\u6301\u4E91\u76D8\u7684\u5E73\u53F0\u8D26\u53F7\uFF08\u5982\u7F51\u6613\u4E91\u97F3\u4E50\uFF09\u4EE5\u6D4F\u89C8\u4E91\u76D8\u66F2\u5E93", onSwitchToList: () => g(true), rightActions: e.jsxs("button", { className: "pill-chip", style: { height: 34, padding: "0 11px" }, onClick: () => void v(), disabled: y, children: [e.jsx(st, { size: 13, className: y ? "spin" : "" }), " \u5237\u65B0"] }) }) : e.jsxs("div", { children: [e.jsxs("div", { className: "page-title", children: [e.jsxs("span", { children: ["\u97F3\u4E50\u4E91\u76D8 (", p, ")"] }), e.jsxs("div", { style: { display: "flex", gap: 8 }, children: [t === "ios_landscape" && e.jsxs("button", { className: "pill-chip", onClick: () => g(false), children: [e.jsx(Ft, { size: 14 }), " \u5C01\u9762\u6D41"] }), e.jsxs("button", { className: "btn", onClick: () => void v(), disabled: y, children: [e.jsx(st, { size: 14, className: y ? "spin" : "" }), " \u5237\u65B0\u4E91\u76D8"] })] })] }), o[p] ? y ? e.jsx("div", { style: { color: "var(--text-sec)" }, children: "\u6B63\u5728\u540C\u6B65\u4E91\u76D8\u66F2\u76EE\u2026" }) : e.jsx(mi, { tracks: u, emptyText: "\u5F53\u524D\u5E73\u53F0\u4E91\u76D8\u4E3A\u7A7A\u6216\u6682\u4E0D\u652F\u6301\u4E91\u76D8\u63A5\u53E3\u3002" }) : e.jsxs("div", { style: { padding: 36, textAlign: "center", color: "var(--text-sec)" }, children: [e.jsx(ci, { size: 36, style: { marginBottom: 10, opacity: 0.6 } }), e.jsx("div", { children: "\u8BF7\u5148\u5728\u300C\u8D26\u6237\u300D\u9875\u767B\u5F55\u652F\u6301\u4E91\u76D8\u7684\u5E73\u53F0\u8D26\u53F7\uFF08\u5982\u7F51\u6613\u4E91\u97F3\u4E50\uFF09\uFF0C\u5373\u53EF\u6D4F\u89C8\u4E0E\u64AD\u653E\u4F60\u7684\u4E91\u76D8\u66F2\u5E93\u3002" })] })] });
}, fr = ({ landscape: t = false }) => {
  var k, A, R, F, q;
  const s = d(($) => $.activeSources), a = d(($) => $.activeSourceId), o = d(($) => $.setActiveSourceId), u = d(($) => $.accounts), f = d(($) => $.saveAccount), y = d(($) => $.logoutAccount), m = d(($) => $.reloadAccounts), x = d(($) => $.openPlaylist), g = d(($) => $.toast), [p, v] = M.useState(null), [N, c] = M.useState(""), [h, b] = M.useState(""), [T, j] = M.useState(""), [L, D] = M.useState([]), E = s.find(($) => $.id === a), I = ((A = (k = E == null ? void 0 : E.capabilities) == null ? void 0 : k["auth@1"]) == null ? void 0 : A.members) || [], n = ((q = (F = (R = E == null ? void 0 : E.capabilities) == null ? void 0 : R["auth@1"]) == null ? void 0 : F.values) == null ? void 0 : q.qrChannels) || [], i = E ? u[E.id] : null;
  M.useEffect(() => {
    var $, V, X;
    if (v(null), c(""), !E || !i) {
      D([]);
      return;
    }
    (X = (V = ($ = E.capabilities) == null ? void 0 : $["library@1"]) == null ? void 0 : V.members) != null && X.includes("getUserPlaylists") && window.codaAPI.invokePlugin(E.id, "library@1", "getUserPlaylists", []).then((B) => D((Array.isArray(B) ? B : []).map((U) => ut(U, E.id)))).catch(() => D([]));
  }, [a, i == null ? void 0 : i.savedAt]);
  const l = async ($, V, X) => {
    let B = X || "\u5DF2\u767B\u5F55\u7528\u6237", U = "", ee = "";
    try {
      await window.codaAPI.invokePlugin($, "auth@1", "restoreSession", [V]);
      const O = await window.codaAPI.invokePlugin($, "auth@1", "getProfile", [V]);
      O != null && O.nickname && (B = O.nickname), O != null && O.avatarUrl && (U = O.avatarUrl);
      const W = await window.codaAPI.invokePlugin($, "auth@1", "getMembership", [V]).catch(() => null);
      W != null && W.name && (ee = W.name);
    } catch {
    }
    await f($, { credentials: V, nickname: B, avatarUrl: U, vipName: ee }), g(`${$} \u767B\u5F55\u6210\u529F\uFF1A${B}\uFF08\u5DF2\u81EA\u52A8\u540C\u6B65\u6B4C\u5355\u4E0E\u7EA2\u5FC3\uFF09`);
  }, r = async ($) => {
    if (E) {
      c("\u6B63\u5728\u751F\u6210\u4E8C\u7EF4\u7801\u2026");
      try {
        const V = await window.codaAPI.invokePlugin(E.id, "auth@1", "createQr", $ ? [$] : []), X = V.imageBase64 ? V.imageBase64.startsWith("data:") ? V.imageBase64 : `data:image/png;base64,${V.imageBase64}` : V.url ? await window.codaAPI.qrDataUrl(V.url) : null;
        v(X), c(V.prompt || "\u8BF7\u4F7F\u7528\u5BF9\u5E94 App \u626B\u7801\u767B\u5F55");
        const B = E.id, U = V.key;
        (async () => {
          for (let O = 0; O < 60; O++) {
            await new Promise((W) => setTimeout(W, 2e3));
            try {
              const W = await window.codaAPI.invokePlugin(B, "auth@1", "checkLogin", [U]);
              if (W.status === "scanned") c("\u5DF2\u626B\u7801\uFF0C\u8BF7\u5728\u624B\u673A\u4E0A\u786E\u8BA4\u2026");
              else if (W.status === "confirmed" && W.credentials) {
                v(null), c(""), await l(B, W.credentials, W.nickname);
                return;
              } else if (W.status === "expired" || W.status === "error") {
                c(W.message || "\u4E8C\u7EF4\u7801\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u8BD5");
                return;
              }
            } catch (W) {
              c((W == null ? void 0 : W.message) || "\u8F6E\u8BE2\u5931\u8D25");
              return;
            }
          }
        })();
      } catch (V) {
        c((V == null ? void 0 : V.message) || "\u751F\u6210\u4E8C\u7EF4\u7801\u5931\u8D25");
      }
    }
  }, w = async () => {
    if (E) try {
      const $ = await window.codaAPI.invokePlugin(E.id, "auth@1", "webLogin", []);
      $ != null && $.credentials && await l(E.id, $.credentials, $.nickname);
    } catch ($) {
      g(($ == null ? void 0 : $.message) || "\u7F51\u9875\u767B\u5F55\u5DF2\u53D6\u6D88\u6216\u5931\u8D25");
    }
  }, S = async () => {
    if (!(!E || !h.trim())) try {
      await window.codaAPI.invokePlugin(E.id, "auth@1", "sendSmsCode", [{ phone: h.trim(), countryCode: "86" }]), g("\u9A8C\u8BC1\u7801\u5DF2\u53D1\u9001\uFF0C\u8BF7\u67E5\u6536\u77ED\u4FE1");
    } catch ($) {
      g(($ == null ? void 0 : $.message) || "\u53D1\u9001\u9A8C\u8BC1\u7801\u5931\u8D25");
    }
  }, P = async () => {
    if (!(!E || !h.trim() || !T.trim())) try {
      const $ = await window.codaAPI.invokePlugin(E.id, "auth@1", "smsLogin", [{ phone: h.trim(), countryCode: "86", code: T.trim() }]);
      $ != null && $.credentials && await l(E.id, $.credentials, $.nickname);
    } catch ($) {
      g(($ == null ? void 0 : $.message) || "\u77ED\u4FE1\u767B\u5F55\u5931\u8D25");
    }
  };
  return e.jsxs("div", { children: [e.jsxs("div", { className: "page-title", children: [e.jsx("span", { children: t ? "\u97F3\u4E50\u8D26\u53F7" : "\u591A\u5E73\u53F0\u8D26\u6237\u4E2D\u5FC3" }), e.jsxs("div", { style: { display: "flex", gap: 8 }, children: [e.jsxs("button", { className: "btn", onClick: async () => {
    try {
      const $ = await window.codaAPI.exportAccountsClipboard();
      g("\u5DF2\u52A0\u5BC6\u5BFC\u51FA " + $ + " \u4E2A\u8D26\u53F7\uFF0C\u4EC5\u672C\u673A\u5F53\u524D Windows \u7528\u6237\u53EF\u5BFC\u5165");
    } catch ($) {
      g($.message || "\u5BFC\u51FA\u5931\u8D25");
    }
  }, children: [e.jsx(Fo, { size: 14 }), " \u52A0\u5BC6\u5907\u4EFD\u5230\u526A\u8D34\u677F\uFF08\u4EC5\u672C\u673A\uFF09"] }), e.jsxs("button", { className: "btn", onClick: async () => {
    try {
      const $ = await window.codaAPI.importAccountsClipboard();
      m($.accounts), g(`\u5DF2\u5BFC\u5165 ${$.total} \u4E2A\u5E73\u53F0\u767B\u5F55\u6570\u636E\uFF08\u6062\u590D\u4F1A\u8BDD ${$.restored} \u4E2A\uFF09`);
    } catch ($) {
      g(($ == null ? void 0 : $.message) || "\u5BFC\u5165\u5931\u8D25");
    }
  }, children: [e.jsx(_o, { size: 14 }), " \u4ECE\u526A\u8D34\u677F\u6062\u590D\u672C\u673A\u5907\u4EFD"] })] })] }), e.jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }, children: s.map(($) => {
    var V;
    return e.jsxs("button", { className: `pill-chip ${$.id === a ? "active" : ""}`, onClick: () => o($.id), children: [t && ((V = u[$.id]) == null ? void 0 : V.avatarUrl) && e.jsx("img", { src: u[$.id].avatarUrl, width: "24", height: "24", alt: "" }), $.name, " ", u[$.id] ? "\u2713" : ""] }, $.id);
  }) }), E && e.jsxs("div", { style: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 20, padding: 22 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }, children: [t && (i == null ? void 0 : i.avatarUrl) && e.jsx("img", { className: "mac-profile-photo", src: i.avatarUrl, alt: "" }), e.jsxs("div", { children: [e.jsx("h3", { style: { margin: 0, fontSize: 19 }, children: E.name }), e.jsx("div", { style: { fontSize: 13, color: "var(--text-sec)", marginTop: 4 }, children: i ? `\u5F53\u524D\u767B\u5F55\uFF1A${i.nickname} ${i.vipName ? `(${i.vipName})` : ""}` : "\u672A\u767B\u5F55\uFF08\u652F\u6301\u626B\u7801\u3001\u7F51\u9875\u6216\u77ED\u4FE1\u767B\u5F55\u540C\u6B65\u559C\u6B22\u6B4C\u66F2\u4E0E\u6B4C\u5355\uFF09" })] }), i && e.jsxs("button", { className: "btn", onClick: () => void y(E.id), children: [e.jsx(Ho, { size: 15 }), " \u9000\u51FA\u767B\u5F55"] })] }), !i && e.jsxs("div", { style: { display: "flex", flexWrap: "wrap", gap: 10 }, children: [I.includes("createQr") && (n.length > 0 ? n.map(($) => e.jsxs("button", { className: "btn btn-primary", onClick: () => void r($.id), children: [e.jsx(qi, { size: 15 }), " ", $.name, "\u626B\u7801\u767B\u5F55"] }, $.id)) : e.jsxs("button", { className: "btn btn-primary", onClick: () => void r(), children: [e.jsx(qi, { size: 15 }), " \u626B\u7801\u767B\u5F55"] })), I.includes("webLogin") && e.jsxs("button", { className: "btn", onClick: () => void w(), children: [e.jsx(oa, { size: 15 }), " \u7F51\u9875\u7A97\u53E3\u767B\u5F55"] })] }), p && e.jsxs("div", { style: { marginTop: 18, display: "flex", alignItems: "center", gap: 18 }, children: [e.jsx("img", { src: p, alt: "QR", style: { width: 170, height: 170, borderRadius: 14, background: "#fff", padding: 8 } }), e.jsxs("div", { children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 15 }, children: N }), e.jsx("div", { style: { fontSize: 12.5, color: "var(--text-sec)", marginTop: 6 }, children: "\u4F7F\u7528\u624B\u673A\u5BA2\u6237\u7AEF\u626B\u63CF\u5DE6\u4FA7\u4E8C\u7EF4\u7801\u5E76\u5728\u624B\u673A\u786E\u8BA4\u5373\u53EF\u5B8C\u6210\u767B\u5F55\u3002" })] })] }), !i && I.includes("sendSmsCode") && I.includes("smsLogin") && e.jsxs("div", { style: { marginTop: 18, paddingTop: 16, borderTop: "1px solid var(--border)", maxWidth: 420 }, children: [e.jsxs("div", { style: { fontSize: 13, fontWeight: 700, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }, children: [e.jsx(mu, { size: 14 }), " \u624B\u673A\u77ED\u4FE1\u9A8C\u8BC1\u7801\u767B\u5F55"] }), e.jsxs("div", { style: { display: "flex", gap: 8, marginBottom: 8 }, children: [e.jsx("input", { className: "coda-input", placeholder: "\u624B\u673A\u53F7 (+86)", value: h, onChange: ($) => b($.target.value) }), e.jsx("button", { className: "btn", style: { flexShrink: 0 }, onClick: () => void S(), children: "\u83B7\u53D6\u9A8C\u8BC1\u7801" })] }), e.jsxs("div", { style: { display: "flex", gap: 8 }, children: [e.jsx("input", { className: "coda-input", placeholder: "\u8F93\u5165\u77ED\u4FE1\u9A8C\u8BC1\u7801", value: T, onChange: ($) => j($.target.value) }), e.jsx("button", { className: "btn btn-primary", style: { flexShrink: 0 }, onClick: () => void P(), children: "\u767B\u5F55" })] })] })] }), L.length > 0 && e.jsxs(e.Fragment, { children: [e.jsxs("div", { className: "section-header", children: ["\u8D26\u53F7\u540C\u6B65\u6B4C\u5355 (", L.length, ")"] }), e.jsx("div", { className: "card-grid", children: L.map(($) => e.jsxs("div", { className: "media-card", onClick: () => x($), children: [e.jsxs("div", { className: "media-cover-wrap", children: [$.coverUrl ? e.jsx("img", { src: $.coverUrl, alt: "" }) : e.jsx("div", { style: { height: "100%", display: "grid", placeItems: "center" }, children: "\u266A" }), e.jsx("div", { className: "card-play-fab", children: e.jsx(Be, { size: 18, fill: "#fff", style: { marginLeft: 2 } }) })] }), e.jsx("div", { className: "media-card-title", children: $.title }), e.jsxs("div", { className: "media-card-sub", children: [$.trackCount || 0, " \u9996"] })] }, $.id)) })] })] });
}, vs = { togglePlay: "\u64AD\u653E / \u6682\u505C", prev: "\u4E0A\u4E00\u9996", next: "\u4E0B\u4E00\u9996", rewind: "\u5FEB\u9000 5 \u79D2", forward: "\u5FEB\u8FDB 5 \u79D2", cycleMode: "\u5207\u6362\u64AD\u653E\u6A21\u5F0F", like: "\u559C\u6B22 / \u53D6\u6D88\u559C\u6B22", likeLocal: "\u4EC5\u6536\u85CF\u5230 Coda \u672C\u673A", volumeUp: "\u97F3\u91CF\u589E\u52A0 5%", volumeDown: "\u97F3\u91CF\u964D\u4F4E 5%", mute: "\u9759\u97F3 / \u6062\u590D\u97F3\u91CF", lyrics: "\u663E\u793A / \u9690\u85CF\u684C\u9762\u6B4C\u8BCD", lockLyrics: "\u9501\u5B9A / \u89E3\u9501\u684C\u9762\u6B4C\u8BCD", window: "\u663E\u793A / \u9690\u85CF\u4E3B\u7A97\u53E3", player: "\u5C55\u5F00 / \u6536\u8D77\u64AD\u653E\u9875", queue: "\u663E\u793A / \u9690\u85CF\u64AD\u653E\u5217\u8868" }, us = Object.keys(vs);
function va() {
  const t = Object.fromEntries(us.map((s) => [s, ""]));
  return { enabled: true, media: false, global: { ...t, togglePlay: "Ctrl+Alt+P", prev: "Ctrl+Alt+Left", next: "Ctrl+Alt+Right" }, local: { ...t, togglePlay: "Space", prev: "Ctrl+Left", next: "Ctrl+Right", rewind: "Left", forward: "Right" } };
}
const yr = { Left: "\u2190", Right: "\u2192", Up: "\u2191", Down: "\u2193", Space: "\u7A7A\u683C", Enter: "Enter", Home: "Home", End: "End", PageUp: "Page Up", PageDown: "Page Down", Insert: "Insert", "-": "\u2212", "=": "=", ",": ",", ".": ".", "/": "/", "[": "[", "]": "]", MediaPlayPause: "\u5A92\u4F53\u64AD\u653E\u952E", MediaPreviousTrack: "\u5A92\u4F53\u4E0A\u4E00\u9996\u952E", MediaNextTrack: "\u5A92\u4F53\u4E0B\u4E00\u9996\u952E" }, xr = Array.from({ length: 24 }, (t, s) => "F" + (s + 1)), gr = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", ...xr, ...Object.keys(yr).filter((t) => !t.startsWith("Media")), ...Array.from({ length: 10 }, (t, s) => "num" + s)];
function ba(t) {
  return yr[t] ?? (t.startsWith("num") ? "\u5C0F\u952E\u76D8 " + t.slice(3) : t);
}
function ti(t) {
  return t.split("+").map(ba).join(" + ");
}
function vr(t, s) {
  if (!t) return "";
  const a = t.split("+"), o = a.pop(), u = ["Ctrl", "Alt", "Shift"].filter((f) => a.includes(f));
  return !gr.includes(o) || [...u, o].join("+") !== t ? "\u4E0D\u652F\u6301\u8FD9\u4E2A\u6309\u952E\uFF0C\u8BF7\u6362\u4E00\u4E2A\u7EC4\u5408" : s === "global" && !u.includes("Ctrl") && !u.includes("Alt") && !xr.includes(o) ? "\u5168\u5C40\u5FEB\u6377\u952E\u9700\u5305\u542B Ctrl \u6216 Alt\uFF0C\u4E5F\u53EF\u4EE5\u5355\u72EC\u4F7F\u7528 F1 \u81F3 F24" : ["Alt+F4", "Alt+Space", "Ctrl+F", "Alt+Left", "Ctrl+R", "Ctrl+Shift+R", "Ctrl+W", "Ctrl+Q", "Ctrl+Shift+I", "Ctrl+F4"].includes(t) ? "\u8BE5\u7EC4\u5408\u7528\u4E8E\u7CFB\u7EDF\u6216\u7A97\u53E3\u64CD\u4F5C\uFF0C\u8BF7\u6362\u4E00\u4E2A\u7EC4\u5408" : "";
}
function np(t) {
  const s = t;
  if (!s || typeof s.enabled != "boolean" || typeof s.media != "boolean") throw new Error("\u5FEB\u6377\u952E\u8BBE\u7F6E\u683C\u5F0F\u4E0D\u6B63\u786E");
  const a = va();
  a.enabled = s.enabled, a.media = s.media;
  const o = /* @__PURE__ */ new Map();
  for (const u of ["global", "local"]) {
    const f = s[u];
    if (!f || typeof f != "object" || Array.isArray(f)) throw new Error("\u7F3A\u5C11\u5FEB\u6377\u952E\u8BBE\u7F6E");
    for (const y of us) {
      const m = f[y] === void 0 ? a[u][y] : f[y];
      if (typeof m != "string" || m.length > 40) throw new Error("\u65E0\u6548\u7684\u6309\u952E\u7EC4\u5408");
      const x = vr(m, u);
      if (x) throw new Error(x);
      if (m) {
        const g = o.get(m);
        if (g) throw new Error(ti(m) + " \u5DF2\u5206\u914D\u7ED9" + g + "\u3002\u8BF7\u5148\u6E05\u9664\u539F\u7ED1\u5B9A");
        o.set(m, (u === "global" ? "\u5168\u5C40" : "\u5E94\u7528\u5185") + "\u300C" + vs[y] + "\u300D");
      }
      a[u][y] = m;
    }
  }
  return a;
}
const ks = nr((t, s) => ({ config: va(), unavailable: [], loading: true, saving: false, async save(a) {
  if (s().saving || s().loading) return false;
  t({ saving: true, error: void 0 });
  try {
    const o = np(a), u = await window.codaAPI.saveShortcuts(o);
    if (!u) throw new Error("\u5FEB\u6377\u952E\u670D\u52A1\u672A\u54CD\u5E94");
    return t({ ...u, saving: false, error: u.error }), !u.error;
  } catch (o) {
    return t({ saving: false, error: o instanceof Error ? o.message : "\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5" }), false;
  }
} })), ip = { ArrowLeft: "Left", ArrowRight: "Right", ArrowUp: "Up", ArrowDown: "Down", Minus: "-", Equal: "=", Comma: ",", Period: ".", Slash: "/", BracketLeft: "[", BracketRight: "]", NumpadEnter: "Enter" };
function br(t) {
  if (t.metaKey || t.isComposing || !t.code || /^(?:Control|Shift|Alt|Meta)(?:Left|Right)$/.test(t.code)) return "";
  const s = ip[t.code] || t.code.replace(/^(?:Key|Digit)/, "").replace(/^Numpad/, "num");
  return [t.ctrlKey ? "Ctrl" : "", t.altKey ? "Alt" : "", t.shiftKey ? "Shift" : "", s].filter(Boolean).join("+");
}
let ho = 0.7;
function jr(t) {
  const s = d.getState();
  switch (t) {
    case "togglePlay":
      if (s.mvOpen && s.mvAudioMode === "mv" && Et.togglePlay()) break;
      s.togglePlay();
      break;
    case "prev":
      s.prevTrack();
      break;
    case "next":
      s.nextTrack();
      break;
    case "rewind":
    case "forward":
      if (s.mvOpen && s.mvAudioMode === "mv" && Et.seekBy(t === "forward" ? 5 : -5)) break;
      s.currentTrack && s.duration > 0 && s.seekTo(Math.max(0, Math.min(s.duration, s.currentTime + (t === "forward" ? 5 : -5))));
      break;
    case "cycleMode":
      s.cyclePlayMode();
      break;
    case "volumeDown":
    case "volumeUp":
      s.setVolume(Math.max(0, Math.min(100, Math.round(s.volume * 100) + (t === "volumeUp" ? 5 : -5))) / 100);
      break;
    case "mute":
      s.volume > 0 ? (ho = s.volume, s.setVolume(0)) : s.setVolume(ho);
      break;
    case "like":
      s.currentTrack && s.toggleLike(s.currentTrack);
      break;
    case "likeLocal":
      s.currentTrack && s.toggleLocalLike(s.currentTrack);
      break;
    case "lyrics":
      s.toggleDesktopLyrics();
      break;
    case "lockLyrics":
      s.setDesktopLyricsLocked(!s.desktopLyricsLocked);
      break;
    case "window":
      window.codaAPI.toggleMainWindow();
      break;
    case "queue":
      if (s.nowPlayingOpen && s.currentTrack && Vt(s.currentTrack.source)) {
        s.toggleVideoQueue();
        break;
      }
      s.drivingModeOpen && s.setDrivingModeOpen(false), s.nowPlayingOpen && s.setNowPlayingOpen(false), s.setQueueDrawerOpen(!s.queueDrawerOpen);
      break;
    case "player":
      if (!s.currentTrack) break;
      s.drivingModeOpen && s.setDrivingModeOpen(false), s.setNowPlayingOpen(!s.nowPlayingOpen);
      break;
  }
}
function ap(t) {
  const s = br(t);
  if (!s || t.defaultPrevented) return;
  const { local: a } = ks.getState().config, o = us.find((u) => a[u] === s);
  o && (t.preventDefault(), (!t.repeat || ["volumeUp", "volumeDown", "rewind", "forward"].includes(o)) && jr(o));
}
function op() {
  var a, o;
  let t = true;
  const s = (o = (a = window.codaAPI) == null ? void 0 : a.onShortcut) == null ? void 0 : o.call(a, (u, f) => {
    const y = document.activeElement;
    if (y != null && y.matches('[data-recording="true"]') && document.hasFocus()) {
      y.dispatchEvent(new CustomEvent("coda-record-key", { detail: f }));
      return;
    }
    jr(u);
  });
  return (async () => {
    var u, f;
    try {
      const y = await ((f = (u = window.codaAPI) == null ? void 0 : u.readShortcuts) == null ? void 0 : f.call(u));
      t && y ? ks.setState({ ...y, loading: false, error: y.error }) : t && ks.setState({ loading: false, error: "\u5FEB\u6377\u952E\u670D\u52A1\u6682\u4E0D\u53EF\u7528" });
    } catch {
      t && ks.setState({ loading: false, error: "\u65E0\u6CD5\u8BFB\u53D6\u5FEB\u6377\u952E\u8BBE\u7F6E\uFF0C\u8BF7\u91CD\u65B0\u542F\u52A8 Coda" });
    }
  })(), () => {
    t = false, typeof s == "function" && s();
  };
}
const rp = { togglePlay: Cs, prev: kn, next: wn, rewind: Rt, forward: ca, cycleMode: Ns, like: tt, likeLocal: tt, volumeUp: Xt, volumeDown: Bu, mute: Sn, lyrics: hs, lockLyrics: Uc, window: $o, player: bn, queue: Yt }, lp = [["\u64AD\u653E\u63A7\u5236", us.slice(0, 8)], ["\u97F3\u91CF", us.slice(8, 11)], ["\u6B4C\u8BCD\u4E0E\u7A97\u53E3", us.slice(11)]], Ii = va(), po = ["Ctrl", "Alt", "Shift"];
function cp({ combo: t }) {
  return t ? e.jsx(e.Fragment, { children: t.split("+").map((s) => e.jsx("kbd", { children: ba(s) }, s)) }) : e.jsx("span", { className: "sc-none", children: "\u672A\u8BBE\u7F6E" });
}
function dp({ combo: t, disabled: s, apply: a, cancel: o }) {
  const u = (t || "Ctrl+Alt+P").split("+"), [f, y] = M.useState(u.pop()), [m, x] = M.useState(u);
  return e.jsxs("div", { className: "sc-manual", onKeyDown: (g) => {
    g.key === "Escape" && (g.stopPropagation(), o());
  }, children: [po.map((g) => e.jsx("button", { "aria-pressed": m.includes(g), onClick: () => x((p) => p.includes(g) ? p.filter((v) => v !== g) : [...p, g]), children: g }, g)), e.jsx("select", { value: f, "aria-label": "\u4E3B\u952E", onChange: (g) => y(g.target.value), children: gr.map((g) => e.jsx("option", { value: g, children: ba(g) }, g)) }), e.jsx("button", { className: "sc-primary", disabled: s, onClick: () => a([...po.filter((g) => m.includes(g)), f].join("+")), children: "\u5E94\u7528" }), e.jsx("button", { onClick: o, children: "\u53D6\u6D88" })] });
}
function kr() {
  const { config: t, unavailable: s, loading: a, saving: o, save: u, error: f } = ks(), [y, m] = M.useState("global"), [x, g] = M.useState(null), [p, v] = M.useState(null), [N, c] = M.useState(false), [h, b] = M.useState(null), T = M.useRef(null), j = y === "global", L = j ? "\u5168\u5C40" : "\u5E94\u7528\u5185", D = t[y], E = us.filter((S) => D[S] && !s.includes(D[S])).length;
  function I() {
    g(null), v(null), c(false), b(null), ks.setState({ error: void 0 });
  }
  async function n(S, P, k) {
    g(null), b(null), c(false), await u(S) ? (v(null), b({ action: k, message: P })) : b({ action: k, warning: true, message: ks.getState().error || "\u672A\u80FD\u66F4\u6539\u8BBE\u7F6E" });
  }
  function i(S, P) {
    const k = vr(P, y);
    if (k) {
      b({ action: S, warning: true, message: k });
      return;
    }
    if (P) for (const R of ["global", "local"]) {
      const F = us.find((q) => (R !== y || q !== S) && t[R][q] === P);
      if (F) {
        g(null), b({ action: S, warning: true, message: ti(P) + " \u5DF2\u5206\u914D\u7ED9" + (R === "global" ? "\u5168\u5C40" : "\u5E94\u7528\u5185") + "\u300C" + vs[F] + "\u300D\u3002\u8BF7\u5148\u6E05\u9664\u539F\u7ED1\u5B9A" });
        return;
      }
    }
    const A = { ...D, [S]: P };
    n({ ...t, [y]: A }, P ? j && !t.enabled ? "\u5DF2\u4FDD\u5B58\uFF0C\u5F00\u542F\u5168\u5C40\u5FEB\u6377\u952E\u540E\u751F\u6548" : "\u5DF2\u4FDD\u5B58" : "\u5DF2\u6E05\u9664", S);
  }
  function l(S, P) {
    if (x !== P) return;
    if (S.stopPropagation(), S.key === "Tab") {
      g(null);
      return;
    }
    if (S.preventDefault(), S.repeat) return;
    if (S.code === "Escape") {
      I();
      return;
    }
    if ((S.code === "Delete" || S.code === "Backspace") && !S.ctrlKey && !S.altKey && !S.shiftKey) {
      i(P, "");
      return;
    }
    if (S.metaKey) {
      b({ action: P, warning: true, message: "\u8BF7\u7528 Ctrl\u3001Alt \u6216 Shift \u4EE3\u66FF Windows \u952E" });
      return;
    }
    const k = br(S.nativeEvent);
    k && i(P, k);
  }
  M.useEffect(() => {
    if (!x || !T.current) return;
    const S = T.current, P = (A) => i(x, A.detail), k = () => g(null);
    return S.focus(), S.addEventListener("coda-record-key", P), window.addEventListener("blur", k), () => {
      S.removeEventListener("coda-record-key", P), window.removeEventListener("blur", k);
    };
  }, [x, y, t]), M.useEffect(() => {
    if (!h || h.warning) return;
    const S = window.setTimeout(() => b(null), 2100);
    return () => window.clearTimeout(S);
  }, [h]);
  function r() {
    n(t, "\u5DF2\u91CD\u65B0\u68C0\u67E5\u5FEB\u6377\u952E");
  }
  function w(S, P, k) {
    return e.jsxs("div", { className: "sc-option", children: [S === "enabled" ? e.jsx(Ul, { size: 19 }) : e.jsx(ra, { size: 19 }), e.jsxs("div", { children: [e.jsx("b", { children: P }), e.jsx("small", { children: k })] }), e.jsx("button", { "aria-label": P, role: "switch", className: "ios-switch " + (t[S] ? "on" : ""), disabled: o || a || S === "media" && !t.enabled, "aria-checked": t[S], onClick: () => {
      I(), n({ ...t, [S]: !t[S] }, P + (t[S] ? "\u5DF2\u5173\u95ED" : "\u5DF2\u5F00\u542F"));
    } })] });
  }
  return e.jsxs("div", { className: "shortcut-editor", "aria-busy": o || a, children: [e.jsxs("div", { className: "sc-top", children: [e.jsx("div", { className: "sc-scopes", role: "group", "aria-label": "\u5FEB\u6377\u952E\u4F5C\u7528\u8303\u56F4", children: ["global", "local"].map((S) => e.jsx("button", { "aria-pressed": y === S, disabled: o, onClick: () => {
    I(), m(S);
  }, children: S === "global" ? "\u5168\u5C40" : "\u5E94\u7528\u5185" }, S)) }), e.jsxs("button", { className: "sc-reset", disabled: o || a, onClick: () => {
    I(), c(true);
  }, children: [e.jsx(Rt, { size: 15 }), "\u6062\u590D\u9ED8\u8BA4"] })] }), N && e.jsxs("div", { className: "sc-notice", children: ["\u6062\u590D", L, "\u9ED8\u8BA4\u952E\u4F4D\uFF1F\u8FD9\u4F1A\u66FF\u6362\u672C\u9875\u81EA\u5B9A\u4E49\u7EC4\u5408\u3002", e.jsx("button", { onClick: () => c(false), children: "\u53D6\u6D88" }), e.jsx("button", { className: "sc-primary", onClick: () => void n({ ...t, [y]: Ii[y] }, L + "\u952E\u4F4D\u5DF2\u6062\u590D\u9ED8\u8BA4"), children: "\u786E\u8BA4\u6062\u590D" })] }), j ? e.jsxs("div", { className: "sc-box sc-options", children: [w("enabled", "\u5168\u5C40\u5FEB\u6377\u952E", "Coda \u5728\u540E\u53F0\u3001\u6700\u5C0F\u5316\u6216\u9690\u85CF\u5230\u6258\u76D8\u65F6\u4E5F\u80FD\u4F7F\u7528"), w("media", "\u952E\u76D8\u5A92\u4F53\u952E", "\u4F7F\u7528\u952E\u76D8\u4E0A\u7684\u64AD\u653E / \u6682\u505C\u3001\u4E0A\u4E00\u9996\u548C\u4E0B\u4E00\u9996")] }) : e.jsxs("div", { className: "sc-local", children: [e.jsx($o, { size: 18 }), "\u4EC5\u5728 Coda \u7A97\u53E3\u5185\u751F\u6548\uFF0C\u8F93\u5165\u6587\u5B57\u65F6\u6682\u505C\u4F7F\u7528\u3002"] }), j && s.length > 0 && e.jsxs("div", { className: "sc-notice sc-warning", role: "alert", children: [e.jsxs("span", { children: [s.map(ti).join("\u3001"), " \u672A\u80FD\u6CE8\u518C\u3002\u8BF7\u66F4\u6362\u7EC4\u5408\u6216\u5173\u95ED\u5360\u7528\u5B83\u7684\u7A0B\u5E8F\u3002"] }), e.jsx("button", { disabled: o, onClick: r, children: "\u91CD\u8BD5" })] }), !(h != null && h.action) && (f || h) && e.jsx("div", { role: "status", className: "sc-result " + (f ? "sc-warning" : ""), children: f || (h == null ? void 0 : h.message) }), e.jsxs("div", { className: "sc-guide", children: [e.jsx("span", { children: x && j ? "\u8BF7\u6309 Ctrl \u6216 Alt \u52A0\u4E00\u4E2A\u952E\uFF0C\u4E5F\u53EF\u4EE5\u76F4\u63A5\u6309 F1 \u81F3 F24\u3002Esc \u53D6\u6D88\uFF0CDelete \u6E05\u9664\u3002" : "\u70B9\u51FB\u6309\u952E\u6846\u5F55\u5236\uFF0C\u6309 Esc \u53D6\u6D88\uFF0C\u6309 Delete \u6E05\u9664\u3002\u4E5F\u53EF\u4EE5\u7528\u4E0B\u62C9\u83DC\u5355\u9009\u952E\u3002" }), e.jsx("span", { children: a ? "\u6B63\u5728\u8BFB\u53D6\u2026" : j && !t.enabled ? "\u5DF2\u6682\u505C" : E + " \u4E2A\u952E\u4F4D\u53EF\u7528" })] }), lp.map(([S, P]) => e.jsxs("div", { className: "sc-group", children: [e.jsx("h3", { children: S }), e.jsx("div", { className: "sc-box", children: P.map((k) => {
    const A = rp[k], R = D[k], F = x === k, q = j && s.includes(R), $ = (h == null ? void 0 : h.action) === k ? h : null;
    return e.jsxs("div", { className: "sc-item", "data-action": k, children: [e.jsxs("div", { className: "sc-row", children: [e.jsx(A, { size: 17 }), e.jsx("span", { className: "sc-name", children: vs[k] }), q && e.jsx("span", { className: "sc-warning", children: "\u672A\u751F\u6548" }), $ && !$.warning && e.jsxs("span", { className: "sc-ok", role: "status", children: [e.jsx(it, { size: 14 }), $.message] }), e.jsxs("div", { className: "sc-combo" + (F ? " listening" : ""), children: [e.jsx("button", { className: "sc-key", disabled: o || a, "data-recording": F, "aria-label": vs[k] + "\uFF0C" + (R ? ti(R) : "\u672A\u8BBE\u7F6E"), ref: F ? T : null, title: "\u5F55\u5236\u5FEB\u6377\u952E", onClick: () => {
      I(), F || g(k);
    }, onKeyDown: (V) => l(V, k), onBlur: () => {
      F && g(null);
    }, children: F ? "\u8BF7\u6309\u4E0B\u7EC4\u5408\u952E\u2026" : e.jsx(cp, { combo: R }) }), e.jsx("button", { className: "sc-choose", title: "\u624B\u52A8\u9009\u62E9\u7EC4\u5408\u952E", "aria-expanded": p === k, disabled: o || a, onClick: () => {
      I(), p !== k && v(k);
    }, children: e.jsx(Dt, { size: 15 }) })] }), e.jsx("button", { className: "sc-action", title: "\u6E05\u9664\u5FEB\u6377\u952E", "aria-label": "\u6E05\u9664" + vs[k], disabled: o || a || !R, onClick: () => {
      I(), i(k, "");
    }, children: e.jsx(He, { size: 16 }) }), e.jsx("button", { className: "sc-action", title: "\u6062\u590D\u6B64\u9879\u9ED8\u8BA4\u952E\u4F4D", "aria-label": "\u6062\u590D" + vs[k], disabled: o || a || R === Ii[y][k], onClick: () => {
      I(), i(k, Ii[y][k]);
    }, children: e.jsx(Rt, { size: 15 }) })] }), p === k && e.jsx(dp, { combo: R, disabled: o, apply: (V) => i(k, V), cancel: I }, y + k), ($ == null ? void 0 : $.warning) && e.jsx("div", { className: "sc-error sc-warning", role: "alert", children: $.message })] }, k);
  }) })] }, S)), e.jsx("div", { className: "sc-note", children: j ? "\u53EF\u4F7F\u7528 Ctrl \u6216 Alt \u642D\u914D\u5B57\u6BCD\u3001\u6570\u5B57\u3001\u65B9\u5411\u952E\u7B49\uFF0C\u4E5F\u652F\u6301 F1 \u81F3 F24\u3002\u5168\u5C40\u7EC4\u5408\u4F1A\u4F18\u5148\u4E8E\u5176\u4ED6\u5E94\u7528\u7684\u540C\u540D\u64CD\u4F5C\u3002" : "\u56FA\u5B9A\u64CD\u4F5C\u5305\u62EC Esc \u5173\u95ED\u9762\u677F\u3001Alt + \u2190 \u8FD4\u56DE\uFF0C\u6A2A\u5C4F\u4E0B Ctrl + F \u53EF\u641C\u7D22\u3002" })] });
}
const up = "https://awaw.cc/post/lx-music-source", $i = (t) => String(t instanceof Error ? t.message : t).replace(/^Error invoking remote method .*?: (Error: )?/, "").slice(0, 180);
function hp() {
  const [t, s] = M.useState(), [a, o] = M.useState(""), [u, f] = M.useState([]), [y, m] = M.useState(false), [x, g] = M.useState(""), p = d((j) => j.refreshPluginsAndLX), v = u.filter((j) => j.pick && !j.done), N = (j) => {
    o(j), f([]), g("");
  }, c = (j, L) => f((D) => D.map((E) => E.url === j.url ? { ...E, ...L } : E)), h = (j) => {
    y || (t !== j && N(j === "repository" ? up : ""), s(t === j ? void 0 : j));
  };
  async function b() {
    if (!(!a.trim() || y)) {
      m(true), f([]), g("\u6B63\u5728\u89E3\u6790\u94FE\u63A5\u2026");
      try {
        const j = await window.codaAPI.discoverLX(a.trim());
        f(j.map((L) => ({ ...L, link: L.url, pick: j.length === 1 }))), g("\u627E\u5230 " + j.length + " \u4E2A\u97F3\u6E90");
      } catch (j) {
        g($i(j));
      } finally {
        m(false);
      }
    }
  }
  async function T() {
    if (y || !v.length) return;
    m(true);
    let j = 0, L = 0, D = 0;
    try {
      for (const [E, I] of v.entries()) {
        g("\u6B63\u5728\u5BFC\u5165 " + (E + 1) + " / " + v.length + " \xB7 " + I.name);
        try {
          const n = await window.codaAPI.importLXUrl(I.link);
          n != null && n.unchanged ? L++ : j++, c(I, { result: n != null && n.unchanged ? "\u5DF2\u5B58\u5728" : "\u5DF2\u5BFC\u5165", done: true, pick: false });
        } catch (n) {
          D++, c(I, { result: $i(n), done: false });
        }
      }
      await p(), g("\u6210\u529F " + j + " \xB7 \u5DF2\u5B58\u5728 " + L + " \xB7 \u5931\u8D25 " + D + (D ? "\uFF0C\u53EF\u5207\u6362\u94FE\u63A5\u540E\u91CD\u8BD5" : ""));
    } catch (E) {
      g($i(E));
    } finally {
      m(false);
    }
  }
  return e.jsxs(e.Fragment, { children: [["link", "repository"].map((j) => e.jsxs("button", { "data-lx-open": j, disabled: y, className: "action-sheet-row lx-open", "aria-expanded": t === j, onClick: () => h(j), children: [j === "link" ? e.jsx(ni, { size: 17 }) : e.jsx(Ic, { size: 17 }), e.jsx("span", { className: "action-sheet-title", children: j === "link" ? "\u4ECE\u94FE\u63A5\u5BFC\u5165" : "\u4ECE\u97F3\u6E90\u4ED3\u5E93\u5BFC\u5165" })] }, j)), t && e.jsxs("section", { className: "lx-import", "aria-label": "\u89E3\u6790\u97F3\u6E90", children: [e.jsxs("form", { onSubmit: (j) => {
    j.preventDefault(), b();
  }, children: [e.jsx("input", { className: "coda-input", "aria-label": "\u4ED3\u5E93\u6216\u811A\u672C\u94FE\u63A5", placeholder: "\u7F51\u9875\u3001GitHub \u4ED3\u5E93\u3001JSON \u6216 .js \u76F4\u94FE", value: a, disabled: y, onChange: (j) => N(j.target.value) }), e.jsx("button", { className: "btn btn-primary", type: "submit", disabled: y || !a.trim(), children: y ? e.jsx(Ze, { size: 16, className: "spin" }) : "\u89E3\u6790" })] }), e.jsx("small", { children: "\u89E3\u6790\u53EA\u8BFB\u53D6\u94FE\u63A5\u3002\u5BFC\u5165\u4F1A\u8FD0\u884C\u7B2C\u4E09\u65B9\u811A\u672C\uFF0C\u8BF7\u5148\u786E\u8BA4\u6765\u6E90\u53EF\u4FE1\u3002\u540C\u4E00\u97F3\u6E90\u7684\u539F\u59CB\u94FE\u63A5\u548C\u52A0\u901F\u94FE\u63A5\u4F1A\u5408\u5E76\u3002" }), x && e.jsx("div", { role: "status", children: x }), u.length > 0 && e.jsxs(e.Fragment, { children: [e.jsxs("div", { className: "lx-controls", children: [e.jsxs("label", { children: [e.jsx("input", { type: "checkbox", disabled: y || u.every((j) => j.done), checked: u.every((j) => j.done || j.pick), onChange: (j) => f(u.map((L) => ({ ...L, pick: !L.done && j.target.checked }))) }), "\u5168\u9009"] }), e.jsxs("button", { className: "btn btn-primary", "data-lx-import": true, disabled: y || !v.length, onClick: () => void T(), children: ["\u5BFC\u5165\u6240\u9009 (", v.length, ")"] })] }), e.jsx("div", { className: "lx-choices", children: u.map((j) => e.jsxs("div", { className: "lx-entry", children: [e.jsxs("label", { children: [e.jsx("input", { type: "checkbox", checked: j.pick, disabled: y || j.done, onChange: (L) => c(j, { pick: L.target.checked }) }), e.jsxs("span", { children: [e.jsx("strong", { children: j.name }), e.jsx("small", { title: j.link, children: j.link })] })] }), j.done ? e.jsx("span", { children: j.result }) : Array.isArray(j.mirrors) && j.mirrors.length > 0 && e.jsx("select", { className: "coda-input", "aria-label": j.name + " \u4E0B\u8F7D\u5730\u5740", disabled: y, value: j.link, onChange: (L) => c(j, { link: L.target.value, result: void 0 }), children: [j.url, ...j.mirrors].map((L, D) => e.jsxs("option", { value: L, children: [D ? "\u52A0\u901F " + D : "\u539F\u59CB", " \xB7 ", new URL(L).hostname] }, L)) }), !j.done && j.result && e.jsx("small", { role: "alert", children: j.result })] }, j.url)) })] })] })] });
}
const mt = 156, jt = mt / 2, pp = ({ value: t, onChange: s }) => {
  const a = M.useRef(null), o = M.useRef(false), u = Vi(t), f = Ha(u.r, u.g, u.b), [y, m] = M.useState(() => Math.max(0.36, Math.min(0.68, f.l || 0.54)));
  M.useEffect(() => {
    const c = a.current;
    if (!c) return;
    const h = c.getContext("2d");
    if (!h) return;
    const b = h.createImageData(mt, mt), T = b.data, j = jt, L = jt;
    for (let D = 0; D < mt; D++) for (let E = 0; E < mt; E++) {
      const I = E - j, n = D - L, i = Math.hypot(I, n), l = (D * mt + E) * 4;
      if (i > jt - 1) {
        const r = Math.max(0, Math.min(1, jt - i)) * 255;
        if (r <= 0) {
          T[l + 3] = 0;
          continue;
        }
        const w = (Math.atan2(n, I) * 180 / Math.PI + 360) % 360, S = qn(w, 1, y);
        T[l] = S.r, T[l + 1] = S.g, T[l + 2] = S.b, T[l + 3] = Math.round(r);
      } else {
        const r = Math.min(1, i / (jt - 1)), w = (Math.atan2(n, I) * 180 / Math.PI + 360) % 360, S = qn(w, r, y);
        T[l] = S.r, T[l + 1] = S.g, T[l + 2] = S.b, T[l + 3] = 255;
      }
    }
    h.putImageData(b, 0, 0);
  }, [y]);
  const x = (c, h) => {
    const b = a.current;
    if (!b) return;
    const T = b.getBoundingClientRect(), j = (c - T.left) / T.width * mt, L = (h - T.top) / T.height * mt, D = j - jt, E = L - jt, I = Math.min(jt - 2, Math.hypot(D, E)), n = Math.max(0.18, Math.min(1, I / (jt - 2))), i = (Math.atan2(E, D) * 180 / Math.PI + 360) % 360, l = qn(i, n, y);
    s(Gi(l.r, l.g, l.b));
  };
  M.useEffect(() => {
    const c = (b) => {
      o.current && x(b.clientX, b.clientY);
    }, h = () => {
      o.current = false;
    };
    return window.addEventListener("pointermove", c), window.addEventListener("pointerup", h), () => {
      window.removeEventListener("pointermove", c), window.removeEventListener("pointerup", h);
    };
  }, [y]);
  const g = f.h * Math.PI / 180, p = Math.min(jt - 7, f.s * (jt - 4)), v = jt + Math.cos(g) * p, N = jt + Math.sin(g) * p;
  return e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 22, flexWrap: "wrap" }, children: [e.jsxs("div", { style: { position: "relative", width: mt, height: mt, borderRadius: "50%", boxShadow: "0 10px 28px rgba(0,0,0,0.28), inset 0 0 0 1px rgba(255,255,255,0.25)", cursor: "crosshair", flexShrink: 0, touchAction: "none" }, onPointerDown: (c) => {
    o.current = true, x(c.clientX, c.clientY);
  }, children: [e.jsx("canvas", { ref: a, width: mt, height: mt, style: { width: mt, height: mt, borderRadius: "50%", display: "block" } }), e.jsx("div", { style: { position: "absolute", left: v - 9, top: N - 9, width: 18, height: 18, borderRadius: "50%", background: t, border: "2.5px solid #fff", boxShadow: "0 2px 8px rgba(0,0,0,0.45)", pointerEvents: "none" } })] }), e.jsxs("div", { style: { flex: 1, minWidth: 220, display: "flex", flexDirection: "column", gap: 12 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [e.jsx("span", { style: { width: 24, height: 24, borderRadius: "50%", background: t, boxShadow: "0 2px 10px var(--accent-glow)", border: "2px solid rgba(255,255,255,0.55)", flexShrink: 0 } }), e.jsx("span", { style: { fontFamily: "Consolas, ui-monospace, monospace", fontSize: 13.5, fontWeight: 700, textTransform: "uppercase" }, children: t }), t.toLowerCase() !== "#fa243c" && e.jsxs("button", { className: "btn", style: { marginLeft: "auto", padding: "4px 10px", fontSize: 12 }, onClick: () => {
    m(0.56), s("#fa243c");
  }, children: [e.jsx(Rt, { size: 12 }), " \u9ED8\u8BA4\u7EEF\u7EA2"] })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text-sec)", marginBottom: 4 }, children: [e.jsx("span", { children: "\u660E\u5EA6" }), e.jsxs("span", { children: [Math.round(y * 100), "%"] })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 0.34, max: 0.68, step: 0.01, value: y, onChange: (c) => {
    const h = Number(c.target.value);
    m(h);
    const b = qn(f.h, Math.max(0.25, f.s), h);
    s(Gi(b.r, b.g, b.b));
  }, style: { width: "100%" } })] }), e.jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 8 }, children: Th.map((c) => {
    const h = c.hex.toLowerCase() === t.toLowerCase();
    return e.jsx("button", { title: c.name, onClick: () => {
      const b = Vi(c.hex), T = Ha(b.r, b.g, b.b);
      m(Math.max(0.36, Math.min(0.68, T.l))), s(c.hex);
    }, style: { width: 26, height: 26, borderRadius: "50%", background: c.hex, border: h ? "2.5px solid var(--text)" : "1.5px solid rgba(255,255,255,0.28)", boxShadow: h ? `0 0 0 2px var(--bg), 0 4px 12px ${c.hex}66` : "none", cursor: "pointer", transition: "transform 0.14s ease" } }, c.hex);
  }) })] })] });
}, mo = [{ id: "mv-cinema", category: "\u64AD\u653E\u4E0E\u89C6\u542C", title: "\u591A\u5E73\u53F0\u9AD8\u6E05 MV \u5168\u5E45\u5F71\u9662\uFF08\u9ED8\u8BA4\u5173\u95ED\u7701\u7535\uFF09", summary: "\u5728\u64AD\u653E\u9875\u8FB9\u5230\u8FB9\u5168\u5E45\u64AD\u653E\u7F51\u6613\u4E91 / QQ / \u9177\u72D7\u9AD8\u6E05 MV\uFF0C\u652F\u6301\u9AD8\u97F3\u8D28\u97F3\u8F68\u540C\u6B65\u4E0E\u97F3\u753B\u5FAE\u8C03\u3002", keywords: ["MV", "\u89C6\u9891", "\u5F71\u9662", "\u5168\u5C4F", "480p", "720p", "1080p", "\u97F3\u753B\u540C\u6B65", "\u539F\u58F0"], entry: "\u8BBE\u7F6E \u2192 \u64AD\u653E\u4E0E\u901A\u7528 \u2192 \u5F00\u542F\u591A\u5E73\u53F0\u9AD8\u6E05 MV \u5F71\u9662 \u2192 \u64AD\u653E\u9875\u5E95\u90E8\u70B9\u51FB MV \u6309\u94AE", steps: ["\u5148\u5728\u8BBE\u7F6E\u4E2D\u6253\u5F00\u300C\u591A\u5E73\u53F0\u9AD8\u6E05 MV \u5F71\u9662\u300D\uFF08\u9ED8\u8BA4\u5173\u95ED\uFF0C\u672A\u5F00\u542F\u96F6\u7F51\u7EDC\u8BF7\u6C42\uFF09\u3002", "\u64AD\u653E\u4EFB\u610F\u6B4C\u66F2\u65F6\uFF0C\u70B9\u51FB\u64AD\u653E\u8BE6\u60C5\u9875\u5E95\u90E8\u529F\u80FD\u680F\u7684\u300CMV\u300D\u56FE\u6807\u8FDB\u5165\u5168\u5E45\u7EAF\u9ED1\u5F71\u9662\u3002", "\u9876\u680F\u652F\u6301\u5207\u6362\u300C\u94FA\u6EE1 / \u539F\u6BD4\u4F8B\u300D\u3001\u8DE8\u5E73\u53F0\u5207\u6362 MV \u7248\u672C\u3001\u6E05\u6670\u5EA6\uFF081080P / 720P / 480P\uFF09\u3001\u8FDE\u64AD\u5F00\u5173\u3001\u5168\u5C4F\u4E0E\u540C\u6B65\u6B4C\u8BCD\u53E0\u52A0\u3002", "\u652F\u6301\u5728\u300C\u8DDF\u968F\u6B4C\u66F2\u9AD8\u97F3\u8D28\u97F3\u6E90\u300D\u4E0E\u300CMV \u539F\u58F0\u97F3\u8F68\u300D\u95F4\u5207\u6362\uFF0C\u5E76\u63D0\u4F9B \xB10.5s / \xB12.0s \u753B\u97F3\u504F\u79FB\u5FAE\u8C03\uFF1B\u53CC\u51FB\u753B\u9762\u53EF\u4E00\u952E\u5207\u6362\u5168\u5C4F\u3002"], tips: "\u5173\u95ED MV \u65F6\u4F1A\u7ACB\u5373\u9500\u6BC1\u5E95\u5C42\u89C6\u9891\u5B9E\u4F8B\uFF0C\u786E\u4FDD\u96F6\u540E\u53F0\u663E\u5B58/\u5185\u5B58\u6B8B\u7559\uFF1BMV \u64AD\u5B8C\u9ED8\u8BA4\u81EA\u52A8\u8854\u63A5\u4E0B\u4E00\u9996 MV\uFF08\u65E0 MV \u65F6\u65E0\u7F1D\u5207\u56DE\u6B4C\u8BCD\u7EED\u64AD\uFF09\u3002", jumpTab: "prefs" }, { id: "windows-fullscreen", category: "\u5E03\u5C40\u4E0E\u4EA4\u4E92", title: "\u6C89\u6D78\u5F0F\u5168\u5C4F\u6A21\u5F0F\uFF08F11 / \u64AD\u653E\u9875\u4E0E MV \u4E00\u952E\u5168\u5C4F\uFF09", summary: "\u5728 Windows \u4E0B\u5168\u5C4F\u94FA\u6EE1\u6574\u4E2A\u663E\u793A\u5668\u5E76\u9690\u85CF\u7CFB\u7EDF\u4EFB\u52A1\u680F\uFF0C\u6C89\u6D78\u4EAB\u53D7\u6B4C\u8BCD\u4E0E\u9AD8\u6E05 MV\u3002", keywords: ["\u5168\u5C4F", "fullscreen", "F11", "\u6C89\u6D78", "Esc", "\u9000\u51FA\u5168\u5C4F"], entry: "\u64AD\u653E\u8BE6\u60C5\u9875\u53F3\u4E0A\u89D2\u300C\u5168\u5C4F\u300D\u6309\u94AE / MV \u5F71\u9662\u9876\u680F\u53F3\u4E0A\u89D2\u300C\u5168\u5C4F\u300D / \u4EFB\u610F\u754C\u9762\u6309 F11", steps: ["\u70B9\u51FB\u64AD\u653E\u8BE6\u60C5\u9875\u53F3\u4E0A\u89D2\u6216 MV \u5F71\u9662\u9876\u680F\u7684\u300C\u5168\u5C4F\u300D\u6309\u94AE\uFF0C\u6216\u5728\u4EFB\u610F\u9875\u9762\u6309\u4E0B\u952E\u76D8 F11\uFF0C\u5373\u53EF\u8FDB\u5165\u65E0\u8FB9\u6846\u6C89\u6D78\u5168\u5C4F\u3002", "\u5728 MV \u5F71\u9662\u7A7A\u767D\u753B\u9762\u5904\u53CC\u51FB\u9F20\u6807\u5DE6\u952E\u4E5F\u53EF\u5FEB\u6377\u5207\u6362\u5168\u5C4F\u3002", "\u6309 Esc\u3001\u518D\u6309 F11 \u6216\u70B9\u51FB\u53F3\u4E0A\u89D2\u300C\u9000\u51FA\u5168\u5C4F\u300D\u5373\u53EF\u5E73\u6ED1\u6062\u590D\u539F\u7A97\u53E3\u4F4D\u7F6E\u4E0E\u5927\u5C0F\u3002"] }, { id: "chorus-4layer", category: "\u64AD\u653E\u4E0E\u89C6\u542C", title: "4 \u5C42\u9AD8\u7CBE\u5EA6\u9AD8\u6F6E\u5B9A\u4F4D & \u9AD8\u6F6E\u901F\u542C\u8FDE\u64AD \u{1F525}", summary: "\u4E00\u952E\u76F4\u8FBE\u6B4C\u66F2\u526F\u6B4C\u9AD8\u6F6E\uFF0C\u652F\u6301\u8FDB\u5EA6\u6761 4 \u6863\u9AD8\u4EAE\u6837\u5F0F\u4E0E\u81EA\u5B9A\u4E49\u65F6\u957F\u9AD8\u6F6E\u8FDE\u64AD\u3002", keywords: ["\u9AD8\u6F6E", "\u526F\u6B4C", "\u706B\u82D7", "\u901F\u542C", "\u8FDE\u64AD", "\u8DF3\u9AD8\u6F6E", "chorus", "\u53F3\u952E", "\u8FDB\u5EA6\u6761"], entry: "\u64AD\u653E\u9875\u5E95\u90E8\u300C\u{1F525}\u300D\u6309\u94AE / \u63A8\u8350\u9875\u53F3\u4E0A\u89D2\u300C\u9AD8\u6F6E\u901F\u542C\u300D", steps: ["\u81EA\u52A8\u6309\u300C\u7F51\u6613\u4E91\u5B98\u65B9\u526F\u6B4C\u63A5\u53E3 \u2192 \u6B4C\u8BCD\u8FDC\u8DDD\u91CD\u590D\u7ED3\u6784 \u2192 1 \u79D2\u97F3\u9891 RMS \u80FD\u91CF\u5CF0\u503C \u2192 \u9EC4\u91D1\u6BD4\u4F8B\u300D4 \u5C42\u5B9A\u4F4D\u526F\u6B4C\u533A\u95F4\u3002", "\u5728\u64AD\u653E\u9875\u5DE6\u952E\u70B9\u51FB\u300C\u{1F525}\u300D\u4E00\u952E\u8DF3\u5230\u9AD8\u6F6E\u5F00\u5934\uFF1B\u53F3\u952E\u70B9\u51FB\u300C\u{1F525}\u300D\u5F39\u51FA\u5FEB\u6377\u83DC\u5355\u3002", "\u5FEB\u6377\u83DC\u5355\u652F\u6301\u5F00\u542F\u9AD8\u6F6E\u901F\u542C\u8FDE\u64AD\u3001\u81EA\u7531\u5207\u6362\u6BCF\u9996\u65F6\u957F\uFF0815s/30s/45s/60s/90s \u6216\u81EA\u5B9A\u4E49 10\u2013180s\uFF09\u3001\u9009\u62E9\u300C\u5168\u90E8\u751F\u6548 / \u4EC5\u63A8\u8350\u63A2\u7D22\u751F\u6548\u300D\u4EE5\u53CA\u300C\u672C\u9996\u542C\u5B8C\u6574\u7248\u300D\u3002"], tips: "\u8FDB\u5EA6\u6761\u9AD8\u6F6E\u9AD8\u4EAE\u53EF\u5728\u8BBE\u7F6E\u4E2D\u5207\u6362\u300C\u7ECF\u5178\u7EA2 / \u4F4E\u8C03\u7070\u767D / \u4EC5\u8D77\u8DF3\u70B9 / \u9690\u85CF\u300D4 \u79CD\u98CE\u683C\u3002", jumpTab: "prefs" }, { id: "roaming-v2", category: "\u64AD\u653E\u4E0E\u89C6\u542C", title: "\u8DE8\u5E73\u53F0\u805A\u5408\u6F2B\u6E38 2.0\uFF08\u591A\u9891\u9053\u6743\u91CD + \u53E3\u5473\u753B\u50CF\uFF09", summary: "\u81EA\u7531\u52FE\u9009\u5404\u5E73\u53F0\u591A\u4E2A\u63A8\u8350\u9891\u9053\u5E76\u8BBE\u7F6E 1\xD7 / 2\xD7 / 3\xD7 \u6743\u91CD\uFF0C\u7ED3\u5408\u542C\u6B4C\u753B\u50CF\u667A\u80FD\u6392\u5E8F\u4E0E\u5C3E\u90E8\u6362\u4E00\u6279\u3002", keywords: ["\u6F2B\u6E38", "\u805A\u5408\u6F2B\u6E38", "\u63A8\u8350", "\u6743\u91CD", "\u53E3\u5473", "\u6362\u4E00\u6279", "\u79C1\u4EBA\u6F2B\u6E38", "\u5FC3\u52A8", "\u6C7D\u6C34"], entry: "\u63A8\u8350\u9875 \u2192 \u300C\u8DE8\u5E73\u53F0\u805A\u5408\u6F2B\u6E38\u300D\u5361\u7247\u53F3\u4FA7\u9F7F\u8F6E\u6309\u94AE", steps: ["\u70B9\u51FB\u805A\u5408\u6F2B\u6E38\u5361\u7247\u53F3\u4FA7\u914D\u7F6E\u6309\u94AE\uFF0C\u4E3A\u6BCF\u4E2A\u5DF2\u767B\u5F55\u5E73\u53F0\u52FE\u9009\u60F3\u8981\u7684\u9891\u9053\uFF08\u5982\u79C1\u4EBA\u6F2B\u6E38\u3001\u6BCF\u65E5\u63A8\u8350\u3001\u4E2A\u6027\u63A8\u8350\u3001\u6C7D\u6C34\u573A\u666F\u7B49\uFF09\u3002", "\u4E3A\u6BCF\u6761\u9891\u9053\u72EC\u7ACB\u8BBE\u7F6E\u6743\u91CD\uFF1A\u666E\u901A\uFF081\xD7\uFF09/ \u8F83\u591A\uFF082\xD7\uFF09/ \u66F4\u591A\uFF083\xD7\uFF09\uFF0C\u8DE8\u5E73\u53F0\u53BB\u91CD\u8DF3\u8FC7\u4E0D\u4F1A\u6D6A\u8D39\u8BE5\u9891\u9053\u914D\u989D\u3002", "\u7ED3\u5408\u5168\u5E73\u53F0\u7EA2\u5FC3\u3001\u5B8C\u64AD\u7387\u300118 \u79D2\u5185\u79D2\u5207\u8D1F\u53CD\u9988\u30014 \u5C0F\u65F6\u9632\u817B\u51B7\u5374\u53CA\u5BFC\u5165\u5386\u53F2\u52A8\u6001\u6392\u5E8F\uFF0C\u907F\u514D\u540C\u6B4C\u624B\u8FDE\u7EED\u624E\u5806\u3002", "\u542C\u6B4C\u8FC7\u7A0B\u4E2D\u8C03\u6574\u9891\u9053\u6216\u70B9\u51FB\u300C\u5C3E\u90E8\u6362\u4E00\u6279\u300D\uFF0C\u53EA\u66FF\u6362\u672A\u64AD\u5C3E\u90E8\u961F\u5217\uFF0C\u7EDD\u4E0D\u6253\u65AD\u5F53\u524D\u64AD\u653E\u3002"], jumpTab: "home" }, { id: "listening-import", category: "\u97F3\u4E50\u5E93\u4E0E\u6D41\u8F6C", title: "\u5168\u5E73\u53F0\u542C\u6B4C\u6570\u636E\u5BFC\u5165\uFF08\u5582\u517B\u62A5\u544A\u4E0E\u6F2B\u6E38\uFF09", summary: "\u4E00\u952E\u540C\u6B65\u5DF2\u767B\u5F55\u5E73\u53F0\u6700\u8FD1\u64AD\u653E\u4E0E\u5386\u53F2\u5E38\u542C\uFF0C\u5E76\u652F\u6301\u5BFC\u5165 Spotify JSON / CSV / Coda \u5907\u4EFD\u3002", keywords: ["\u542C\u6B4C\u62A5\u544A", "\u5BFC\u5165", "\u5386\u53F2", "Spotify", "CSV", "JSON", "\u7EDF\u8BA1", "\u6570\u636E"], entry: "\u542C\u6B4C\u62A5\u544A\u9875 \u2192 \u53F3\u4E0A\u89D2\u300C\u5BFC\u5165\u542C\u6B4C\u6570\u636E\u300D\u6309\u94AE", steps: ["\u70B9\u51FB\u300C\u5BFC\u5165\u542C\u6B4C\u6570\u636E\u300D\uFF0C\u53EF\u4E00\u952E\u540C\u6B65\u5DF2\u767B\u5F55\u5E73\u53F0\u7684\u6700\u8FD1\u64AD\u653E\u8BB0\u5F55\uFF08\u72EC\u7ACB\u5FEB\u7167\u5B58\u50A8\uFF0C\u7EDD\u4E0D\u8986\u76D6\u672C\u673A\u8BB0\u5F55\uFF09\u3002", "\u6216\u9009\u62E9\u5916\u90E8 Spotify StreamingHistory JSON\u3001\u901A\u7528 CSV \u6216 Coda \u5907\u4EFD JSON \u6587\u4EF6\u5BFC\u5165\u3002", "\u5BFC\u5165\u6570\u636E\u4F1A\u81EA\u52A8\u6C47\u603B\u5230\u542C\u6B4C\u62A5\u544A\u7EDF\u8BA1\uFF0C\u5E76\u540C\u6B65\u8D4B\u80FD\u300C\u805A\u5408\u6F2B\u6E38 2.0\u300D\u7684\u4E2A\u4EBA\u54C1\u5473\u5F15\u64CE\uFF0C\u968F\u65F6\u53EF\u6309\u5E73\u53F0\u4E00\u952E\u79FB\u9664\u5FEB\u7167\u3002"], jumpTab: "stats" }, { id: "similar-audition", category: "\u64AD\u653E\u4E0E\u89C6\u542C", title: "\u76F8\u4F3C\u6B4C\u66F2\u539F\u5730\u8BD5\u542C\uFF08\u4E0D\u8DF3\u51FA\u64AD\u653E\u9875\uFF09", summary: "\u5728\u64AD\u653E\u8BE6\u60C5\u9875\u5185\u76F4\u63A5\u6D4F\u89C8\u5E76\u8BD5\u542C\u76F8\u4F3C\u6B4C\u66F2\uFF0C\u6EE1\u610F\u540E\u518D\u63D2\u961F\u4E0B\u4E00\u9996\u6216\u5168\u90E8\u52A0\u5165\u5F85\u64AD\u3002", keywords: ["\u76F8\u4F3C", "\u8BD5\u542C", "\u539F\u5730\u8BD5\u542C", "\u63A8\u6B4C", "\u63D2\u961F", "\u64AD\u653E\u9875"], entry: "\u64AD\u653E\u9875\u5E95\u90E8\u300C\u76F8\u4F3C\u8BD5\u542C\u300D\u6309\u94AE\uFF08\u6216\u66F4\u591A\u64CD\u4F5C \u2192 \u76F8\u4F3C\u6B4C\u66F2\uFF09", steps: ["\u6253\u5F00\u76F8\u4F3C\u6B4C\u66F2\u4FA7\u680F\uFF0C\u81EA\u52A8\u62C9\u53D6\u5F53\u524D\u6B4C\u66F2\u6240\u5C5E\u5E73\u53F0\u7684\u76F8\u4F3C\u63A8\u8350\u5217\u8868\u3002", "\u70B9\u51FB\u5355\u66F2\u7684\u300C\u8BD5\u542C\u300D\u6309\u94AE\u4F1A\u4E34\u65F6\u538B\u4F4E/\u6682\u505C\u4E3B\u64AD\u653E\u5E76\u539F\u5730\u9884\u89C8\uFF0C\u505C\u6B62\u8BD5\u542C\u540E\u81EA\u52A8\u6062\u590D\u4E3B\u6B4C\u8FDB\u5EA6\u3002", "\u652F\u6301\u76F4\u63A5\u300C\u64AD\u653E\u6574\u9996\u300D\u3001\u300C\u8BBE\u4E3A\u4E0B\u4E00\u9996\u300D\u6216\u300C\u5168\u90E8\u52A0\u5165\u5F85\u64AD\u961F\u5217\u300D\u3002"] }, { id: "lyric-share-card", category: "\u64AD\u653E\u4E0E\u89C6\u542C", title: "\u6B4C\u8BCD\u591A\u9009\u9AD8\u6E05\u5206\u4EAB\u5361\u7247\uFF08Canvas 2D \u6D77\u62A5\uFF09", summary: "\u52FE\u9009 1\uFF5E8 \u53E5\u5FC3\u4EEA\u6B4C\u8BCD\uFF0C\u4E00\u952E\u751F\u6210\u9AD8\u5206\u6D77\u62A5\u5E76\u590D\u5236\u5230\u526A\u8D34\u677F\u6216\u4FDD\u5B58\u4E3A PNG\u3002", keywords: ["\u6B4C\u8BCD\u5361\u7247", "\u5206\u4EAB", "\u6D77\u62A5", "PNG", "\u622A\u56FE", "\u7B7E\u540D", "\u591A\u9009\u6B4C\u8BCD"], entry: "\u64AD\u653E\u9875\u5E95\u90E8\u300C\u6B4C\u8BCD\u5361\u7247\u300D\u56FE\u6807 / \u6B4C\u8BCD\u533A\u53F3\u4E0A\u89D2\u300C\u5206\u4EAB\u5361\u7247\u300D", steps: ["\u6253\u5F00\u6B4C\u8BCD\u5206\u4EAB\u5361\u7247\u5F39\u7A97\uFF0C\u52FE\u9009\u60F3\u5C55\u793A\u7684\u6B4C\u8BCD\u884C\uFF08\u53EF\u9009\u62E9\u662F\u5426\u9644\u5E26\u7FFB\u8BD1\uFF09\u3002", "\u6311\u9009\u6A21\u677F\uFF08\u6D41\u52A8\u6E10\u53D8 / \u9ED1\u80F6\u5361\u7247 / \u6781\u7B80\u6742\u5FD7 / \u78E8\u7802\u73BB\u7483\uFF09\u3001\u753B\u5E45\uFF083:4 \u7AD6\u7248 / 1:1 \u65B9\u5F62\uFF09\u5E76\u81EA\u5B9A\u4E49\u5E95\u90E8\u7F72\u540D\u3002", "\u70B9\u51FB\u300C\u590D\u5236\u56FE\u7247\u300D\u76F4\u63A5\u7C98\u8D34\u5230\u804A\u5929\u8F6F\u4EF6\uFF0C\u6216\u300C\u4FDD\u5B58 PNG\u300D\u5BFC\u51FA\u9AD8\u6E05\u539F\u56FE\u3002"] }, { id: "custom-lyric-font", category: "\u5E03\u5C40\u4E0E\u4EA4\u4E92", title: "\u6B4C\u8BCD\u81EA\u5B9A\u4E49\u5B57\u4F53\uFF08\u7CFB\u7EDF\u5B57\u4F53 + \u672C\u5730 .ttf / .otf\uFF09", summary: "\u4E3A\u64AD\u653E\u8BE6\u60C5\u9875\u9010\u5B57\u6B4C\u8BCD\u548C Windows \u684C\u9762\u6B4C\u8BCD\u66F4\u6362\u4E13\u5C5E\u5B57\u4F53\uFF0C\u91CD\u542F\u6301\u4E45\u751F\u6548\u3002", keywords: ["\u5B57\u4F53", "ttf", "otf", "ttc", "\u6B4C\u8BCD\u5B57\u4F53", "\u684C\u9762\u6B4C\u8BCD", "\u5916\u89C2"], entry: "\u8BBE\u7F6E \u2192 \u5916\u89C2\u4E0E\u4E3B\u9898 / \u64AD\u653E\u4E0E\u901A\u7528 \u2192 \u6B4C\u8BCD\u5B57\u4F53\u8BBE\u7F6E", steps: ["\u53EF\u76F4\u63A5\u4ECE\u5185\u7F6E\u63A8\u8350\u5B57\u4F53\uFF08\u9ED8\u8BA4\u65E0\u886C\u7EBF\u3001\u971E\u9E5C\u6587\u6977\u98CE\u683C/\u6977\u4F53\u3001\u5B8B\u4F53\u3001\u7B49\u5BBD\u7B49\uFF09\u4E00\u952E\u5207\u6362\u3002", "\u4E5F\u53EF\u70B9\u51FB\u300C\u5BFC\u5165\u672C\u5730\u5B57\u4F53\u300D\u9009\u62E9\u7535\u8111\u4E0A\u7684 .ttf / .otf / .ttc \u5B57\u4F53\u6587\u4EF6\uFF0C\u5B9E\u65F6\u751F\u6548\u5E76\u81EA\u52A8\u540C\u6B65\u5230\u684C\u9762\u6B4C\u8BCD\u7A97\u53E3\u3002", "\u968F\u65F6\u53EF\u70B9\u51FB\u300C\u6062\u590D\u9ED8\u8BA4\u5B57\u4F53\u300D\u8FD8\u539F\u3002"], jumpTab: "appearance" }, { id: "action-bar-customize", category: "\u5E03\u5C40\u4E0E\u4EA4\u4E92", title: "\u64AD\u653E\u9875\u5E95\u90E8\u529F\u80FD\u680F\u81EA\u7531\u81EA\u5B9A\u4E49", summary: "\u81EA\u7531\u589E\u5220\u3001\u6392\u5E8F\u64AD\u653E\u9875\u5E95\u90E8\u5C0F\u5DE5\u5177\uFF0C\u5185\u7F6E 3 \u5957\u63A8\u8350\u9884\u8BBE\uFF0C\u6253\u9020\u6700\u987A\u624B\u7684\u684C\u9762\u64AD\u63A7\u53F0\u3002", keywords: ["\u529F\u80FD\u680F", "\u81EA\u5B9A\u4E49", "\u6309\u94AE", "\u6392\u5E8F", "\u9884\u8BBE", "\u6781\u7B80", "\u53D1\u70E7", "\u64AD\u653E\u9875"], entry: "\u8BBE\u7F6E \u2192 \u5916\u89C2\u4E0E\u4E3B\u9898 \u2192 \u64AD\u653E\u9875\u529F\u80FD\u680F\u81EA\u5B9A\u4E49\uFF08\u6216\u64AD\u653E\u9875\u300C\u66F4\u591A\u64CD\u4F5C \u2192 \u81EA\u5B9A\u4E49\u529F\u80FD\u680F\u300D\uFF09", steps: ["\u6253\u5F00\u81EA\u5B9A\u4E49\u9762\u677F\u5373\u53EF\u5728\u9876\u90E8\u5B9E\u65F6\u9884\u89C8\u64AD\u653E\u9875\u529F\u80FD\u680F\u6392\u5E03\u3002", "\u4ECE 13 \u9879\u5B9E\u7528\u5C0F\u5DE5\u5177\uFF08\u9AD8\u6F6E\u76F4\u8FBE\u3001\u9AD8\u6E05 MV\u3001\u4E13\u4E1A\u97F3\u6548\u3001\u5347\u964D\u8C03\u3001\u76F8\u4F3C\u8BD5\u542C\u3001\u6B4C\u8BCD\u5361\u7247\u3001\u7761\u7720\u5B9A\u65F6\u3001A-B \u5FAA\u73AF\u3001\u4E00\u952E\u4E0B\u8F7D\u3001\u52A0\u5165\u6B4C\u5355\u3001\u8BC4\u8BBA\u3001\u961F\u5217\u3001\u6B4C\u8BCD\uFF09\u4E2D\u81EA\u7531\u589E\u5220\u4E0E\u8C03\u6574\u987A\u5E8F\u3002", "\u652F\u6301\u4E00\u952E\u5207\u6362\u300C\u7ECF\u5178\u5B8C\u6574 / \u6781\u7B80\u7EAF\u51C0 / \u53D1\u70E7\u8C03\u97F3\u300D3 \u5957\u9884\u8BBE\u6216\u6062\u590D\u9ED8\u8BA4\u3002"], jumpTab: "appearance" }, { id: "cover-ripple", category: "\u5E03\u5C40\u4E0E\u4EA4\u4E92", title: "\u64AD\u653E\u9875\u5207\u6B4C\u6C34\u6CE2\u7EB9\u8FC7\u6E21\u52A8\u6548\uFF08\u53EF\u9009\uFF09", summary: "\u5207\u6362\u6B4C\u66F2\u65F6\u5C01\u9762\u4E2D\u5FC3\u6CDB\u8D77\u67D4\u548C\u6DB2\u4F53\u6C34\u6CE2\u7EB9\u8FC7\u6E21\uFF0C\u9ED8\u8BA4\u5173\u95ED\u3001\u7701\u7535\u6A21\u5F0F\u81EA\u52A8\u8DF3\u8FC7\u3002", keywords: ["\u6C34\u6CE2\u7EB9", "\u52A8\u6548", "\u5207\u6B4C", "\u8FC7\u6E21", "ripple", "\u5C01\u9762", "\u52A8\u753B"], entry: "\u8BBE\u7F6E \u2192 \u5916\u89C2\u4E0E\u4E3B\u9898 \u2192 \u64AD\u653E\u8BE6\u60C5\u9875\u80CC\u666F \u2192 \u5207\u6B4C\u5C01\u9762\u8FC7\u6E21", steps: ["\u652F\u6301\u5728\u300C\u9ED8\u8BA4 / \u6C34\u6CE2\u7EB9 / \u6C34\u6CE2\u7EB9 2.0\u300D\u4E4B\u95F4\u5207\u6362\uFF0C\u6C34\u6CE2\u7EB9 2.0 \u53EF\u7EC6\u8C03\u65F6\u957F\u3001\u632F\u5E45\u4E0E\u9891\u7387\u3002", "\u52A8\u6548\u4EC5\u5728\u5207\u6B4C\u77AC\u95F4\u6302\u8F7D\u7EA6 0.9 \u79D2\uFF0C\u64AD\u5B8C\u5373\u523B\u5378\u8F7D\uFF0C\u5E38\u6001\u64AD\u653E\u96F6 GPU \u8D1F\u62C5\u3002"], jumpTab: "appearance" }, { id: "headphone-guard", category: "\u97F3\u8D28\u4E0E\u7CFB\u7EDF", title: "\u62D4\u8033\u673A\u81EA\u52A8\u6682\u505C & 15 \u5206\u949F\u5185\u56DE\u8FDE\u81EA\u52A8\u7EED\u64AD", summary: "\u76D1\u6D4B Windows \u84DD\u7259/\u6709\u7EBF\u8033\u673A\u65AD\u5F00\u65F6\u81EA\u52A8\u6682\u505C\u64AD\u653E\uFF0C15 \u5206\u949F\u5185\u91CD\u65B0\u63A5\u56DE\u81EA\u52A8\u6062\u590D\u3002", keywords: ["\u8033\u673A", "\u84DD\u7259", "\u65AD\u5F00", "\u6682\u505C", "\u7EED\u64AD", "\u8BBE\u5907", "devicechange"], entry: "\u8BBE\u7F6E \u2192 \u64AD\u653E\u4E0E\u901A\u7528 \u2192 \u62D4\u8033\u673A\u81EA\u52A8\u6682\u505C", steps: ["\u9ED8\u8BA4\u5173\u95ED\uFF08\u907F\u514D\u53F0\u5F0F\u673A\u663E\u793A\u5668\u4F11\u7720\u8BEF\u89E6\u53D1\uFF09\uFF0C\u7B14\u8BB0\u672C\u6216\u8033\u673A\u7528\u6237\u53EF\u4E00\u952E\u5F00\u542F\u3002", "\u5F00\u542F\u540E\u65AD\u5F00\u8033\u673A\u7ACB\u5373\u6682\u505C\u5E76\u63D0\u793A\uFF1B15 \u5206\u949F\u5185\u63D2\u56DE/\u91CD\u8FDE\u4E14\u671F\u95F4\u672A\u624B\u52A8\u5207\u505C\u65F6\u81EA\u52A8\u7EED\u64AD\u3002"], jumpTab: "prefs" }, { id: "hq-race-and-token", category: "\u97F3\u8D28\u4E0E\u7CFB\u7EDF", title: "\u9AD8\u97F3\u8D28\u9632\u4F4E\u7801\u7387\u62A2\u8DD1 & GitHub Token \u9632 403", summary: "\u9009\u65E0\u635F/Hi-Res \u65F6\u4F18\u5148\u7B49\u5F85\u9AD8\u7801\u7387\u6E90\u8FD4\u56DE\uFF1B\u53EF\u52A0\u5BC6\u914D\u7F6E GitHub Token \u89E3\u9664\u4ED3\u5E93 403 \u9650\u6D41\u3002", keywords: ["403", "GitHub", "Token", "\u9650\u6D41", "\u65E0\u635F", "\u97F3\u8D28", "\u62A2\u8DD1", "\u6700\u9AD8\u97F3\u8D28", "\u81EA\u5B9A\u4E49\u97F3\u6E90"], entry: "\u8BBE\u7F6E \u2192 \u64AD\u653E\u4E0E\u901A\u7528\uFF08\u97F3\u8D28\u7B56\u7565\uFF09/ \u8BBE\u7F6E \u2192 \u81EA\u5B9A\u4E49\u97F3\u6E90\uFF08GitHub Token\uFF09", steps: ["\u300C\u4F18\u5148\u7B49\u5F85\u9AD8\u97F3\u8D28\u6E90\u300D\u5F00\u542F\u540E\uFF0C\u9009\u65E0\u635F\u53CA\u4EE5\u4E0A\u97F3\u8D28\u65F6\u82E5 128k \u6E90\u5148\u8FD4\u56DE\u4F1A\u77ED\u6682\u7B49\u5F85\u65E0\u635F\u6E90\uFF08\u6700\u591A 1.6s\uFF09\uFF0C\u9632\u6B62\u4F4E\u7801\u7387\u62A2\u8DD1\u3002", "\u5728\u300C\u81EA\u5B9A\u4E49\u97F3\u6E90\u300D\u6216\u300C\u63D2\u4EF6\u6E90\u300D\u9876\u90E8\u914D\u7F6E\u4E2A\u4EBA GitHub Token\uFF08\u901A\u8FC7 Windows safeStorage \u52A0\u5BC6\u4FDD\u5B58\uFF0C\u7EDD\u4E0D\u660E\u6587\u843D\u76D8\u6216\u5BFC\u51FA\uFF09\uFF0C\u5F7B\u5E95\u89E3\u51B3\u62C9\u53D6\u4ED3\u5E93 HTTP 403 \u9650\u6D41\u3002"], jumpTab: "lx" }, { id: "export-and-autoresume", category: "\u97F3\u8D28\u4E0E\u7CFB\u7EDF", title: "\u79BB\u7EBF\u4E0B\u8F7D / \u7F13\u5B58\u4E00\u952E\u5BFC\u51FA & \u542F\u52A8\u81EA\u52A8\u7EED\u64AD", summary: "\u5C06\u5DF2\u4E0B\u8F7D\u6B4C\u66F2\u8FDE\u540C\u5B8C\u6574\u6807\u7B7E\u4E00\u952E\u5BFC\u51FA\u5230\u4EFB\u610F\u6587\u4EF6\u5939\uFF1B\u6309\u9700\u5F00\u542F\u51B7\u542F\u52A8\u81EA\u52A8\u7EE7\u7EED\u64AD\u653E\u3002", keywords: ["\u5BFC\u51FA", "\u4E0B\u8F7D", "\u7F13\u5B58", "\u6807\u7B7E", "\u81EA\u52A8\u7EED\u64AD", "\u542F\u52A8", "\u5F00\u673A"], entry: "\u672C\u5730\u4E0E\u5DF2\u4E0B\u8F7D\u9875 \u2192 \u300C\u5BFC\u51FA\u5230\u6587\u4EF6\u5939\u300D / \u8BBE\u7F6E \u2192 \u64AD\u653E\u4E0E\u901A\u7528 \u2192 \u6253\u5F00\u5E94\u7528\u81EA\u52A8\u7EE7\u7EED\u64AD\u653E", steps: ["\u5728\u300C\u5DF2\u4E0B\u8F7D\u79BB\u7EBF\u300D\u9875\u9762\u70B9\u51FB\u300C\u5BFC\u51FA\u5230\u6587\u4EF6\u5939\u300D\uFF0C\u53EF\u5C06\u79BB\u7EBF\u6B4C\u66F2\uFF08\u542B\u5DF2\u5199\u5165\u7684\u5C01\u9762/\u6B4C\u8BCD/ID3/FLAC \u6807\u7B7E\uFF09\u6279\u91CF\u53E6\u5B58\u5230\u6307\u5B9A\u76EE\u5F55\u3002", "\u300C\u6253\u5F00\u5E94\u7528\u81EA\u52A8\u7EE7\u7EED\u64AD\u653E\u300D\u9ED8\u8BA4\u5173\u95ED\uFF0C\u5F00\u542F\u540E\u51B7\u542F\u52A8\u8F6F\u4EF6\u4F1A\u81EA\u52A8\u7EED\u64AD\u4E0A\u6B21\u9000\u51FA\u65F6\u7684\u66F2\u76EE\u4E0E\u8FDB\u5EA6\u3002"], jumpTab: "prefs" }, { id: "album-playlist-subscribe", category: "\u97F3\u4E50\u5E93\u4E0E\u6D41\u8F6C", title: "\u4E13\u8F91\u4E0E\u6B4C\u5355\u8BE6\u60C5\u4E00\u952E\u6574\u5F20\u6536\u85CF", summary: "\u5728\u4E13\u8F91\u6216\u6B4C\u5355\u8BE6\u60C5\u9875\u76F4\u63A5\u4E00\u952E\u6536\u85CF\u6574\u5F20\u4E13\u8F91 / \u8BA2\u9605\u6574\u4E2A\u6B4C\u5355\u3002", keywords: ["\u6536\u85CF\u4E13\u8F91", "\u6536\u85CF\u6B4C\u5355", "\u8BA2\u9605", "\u6574\u5F20\u6536\u85CF", "\u8BE6\u60C5\u9875"], entry: "\u4EFB\u610F\u4E13\u8F91\u6216\u6B4C\u5355\u8BE6\u60C5\u9875\u9876\u90E8\u64CD\u4F5C\u533A", steps: ["\u8FDB\u5165\u4EFB\u610F\u5728\u7EBF\u4E13\u8F91\u6216\u6B4C\u5355\u8BE6\u60C5\u9875\uFF0C\u70B9\u51FB\u300C\u6536\u85CF\u4E13\u8F91 / \u6536\u85CF\u6B4C\u5355\u300D\u6309\u94AE\u5373\u53EF\u540C\u6B65\u6536\u85CF\u5230\u5BF9\u5E94\u5E73\u53F0\u6216 Coda \u6536\u85CF\u5939\u3002", "\u518D\u6B21\u70B9\u51FB\u53EF\u53D6\u6D88\u6536\u85CF\uFF0C\u72B6\u6001\u5373\u65F6\u53CD\u9988\u3002"] }, { id: "mac-wide-v2", category: "\u5E03\u5C40\u4E0E\u4EA4\u4E92", title: "\u4E09\u5957\u754C\u9762\u6392\u7248\u81EA\u7531\u5207\u6362\uFF08\u542B Mac \u6A2A\u5C4F\u65B0\u7248\uFF09", summary: "\u684C\u9762\u7ECF\u5178\u7248\u3001Mac \u6A2A\u5C4F\u7ECF\u5178\u7248\u3001Mac \u6A2A\u5C4F\u65B0\u7248\u4E09\u5957\u5E03\u5C40\u5171\u7528\u540C\u4E00\u5957\u66F2\u5E93\u3001\u64AD\u653E\u4E0E\u8BBE\u7F6E\u3002", keywords: ["\u5E03\u5C40", "\u6A2A\u5C4F", "\u7ECF\u5178\u7248", "\u65B0\u7248", "\u9876\u680F", "\u5C01\u9762\u6D41", "\u6392\u7248"], entry: "\u8BBE\u7F6E \u2192 \u5916\u89C2\u4E0E\u4E3B\u9898 \u2192 \u754C\u9762\u6392\u7248\u98CE\u683C", steps: ["\u684C\u9762\u7ECF\u5178\u7248\uFF1A\u4FDD\u7559\u7ECF\u5178\u5DE6\u4FA7\u680F + \u5E95\u90E8\u6DB2\u6001\u73BB\u7483\u64AD\u653E\u6761\u3002", "Mac \u6A2A\u5C4F\u7ECF\u5178\u7248\uFF1A\u5E95\u90E8\u4E09\u7EC4\u6DB2\u6001\u80F6\u56CA + \u97F3\u4E50\u5E93 3D \u5C01\u9762\u6D41\u3002", "Mac \u6A2A\u5C4F\u65B0\u7248\uFF1A\u9876\u90E8\u5BFC\u822A + \u5FEB\u6377\u5165\u53E3 + \u5E38\u9A7B\u8054\u60F3\u641C\u7D22 + \u5E95\u90E8\u5C45\u4E2D\u72EC\u7ACB\u64AD\u653E\u680F\uFF0C\u5B8C\u6574\u9002\u914D Windows \u7A97\u53E3\u62D6\u52A8\u4E0E 150% DPI\u3002"], jumpTab: "appearance" }, { id: "unified-library", category: "\u97F3\u4E50\u5E93\u4E0E\u6D41\u8F6C", title: "Coda \u7EDF\u4E00\u97F3\u4E50\u5E93\u3001\u591A\u9009\u4E0E\u672C\u673A\u7EA2\u5FC3\u6536\u85CF", summary: "\u81EA\u52A8\u5408\u5E76\u6240\u6709\u5DF2\u767B\u5F55\u5E73\u53F0\u7EA2\u5FC3\uFF08\u5E26\u591A\u6765\u6E90\u6807\u8BC6\u3001\u4FDD\u7559\u4E0D\u540C\u7248\u672C\uFF09\uFF0C\u652F\u6301 Ctrl / Shift / Ctrl+A \u591A\u9009\u6279\u91CF\u64CD\u4F5C\u3002", keywords: ["\u97F3\u4E50\u5E93", "\u7EA2\u5FC3", "\u559C\u6B22", "\u591A\u9009", "\u6279\u91CF", "Coda\u6B4C\u5355", "\u672C\u673A\u6536\u85CF", "Ctrl", "Shift"], entry: "\u97F3\u4E50\u5E93 \u2192 \u6211\u559C\u6B22\u7684\u97F3\u4E50 / Coda \u6B4C\u5355", steps: ["\u65E0\u9700\u767B\u5F55\u4EFB\u4F55\u5E73\u53F0\u4E5F\u53EF\u76F4\u63A5\u5C06\u4EFB\u610F\u6B4C\u66F2\u6536\u85CF\u5230\u300CCoda \u672C\u673A\u6536\u85CF\u300D\u6216\u81EA\u5EFA\u300CCoda \u6B4C\u5355\u300D\u3002", "\u52FE\u9009\u300C\u6211\u559C\u6B22\u7684\u97F3\u4E50\u300D\u9876\u90E8\u5206\u7C7B\u53EF\u6309\u5168\u90E8 / \u672C\u673A / \u5404\u5E73\u53F0\u81EA\u7531\u5207\u6362\uFF0C\u53D6\u6D88\u672C\u673A\u6536\u85CF\u4E0D\u4F1A\u8BEF\u5220\u5E73\u53F0\u7EA2\u5FC3\u3002", "\u5217\u8868\u5185\u652F\u6301 Ctrl \u70B9\u9009\u3001Shift \u8FDE\u9009\u3001Ctrl+A \u5168\u9009\uFF0C\u5E95\u90E8/\u9876\u90E8\u5F39\u51FA\u6279\u91CF\u52A0\u5165\u6B4C\u5355\u3001\u6279\u91CF\u6536\u85CF\u4E0E\u6279\u91CF\u6D41\u8F6C\u5DE5\u5177\u680F\u3002"] }, { id: "playlist-transfer", category: "\u97F3\u4E50\u5E93\u4E0E\u6D41\u8F6C", title: "\u8DE8\u5E73\u53F0\u6B4C\u5355\u6D41\u8F6C\u9884\u89C8\u4E0E\u65AD\u70B9\u7EED\u4F20", summary: "\u652F\u6301\u6309 ISRC / \u6B4C\u540D / \u6B4C\u624B / \u7248\u672C / \u65F6\u957F\u4E25\u683C\u5339\u914D\uFF0C\u9884\u89C8\u591A\u7248\u672C\u4E0E\u91CD\u590D\u540E\u518D\u5199\u5165\u76EE\u6807\u5E73\u53F0\u6216 Coda \u6B4C\u5355\u3002", keywords: ["\u6D41\u8F6C", "\u8FC1\u79FB", "\u5BFC\u5165\u6B4C\u5355", "\u8DE8\u5E73\u53F0", "\u672A\u6D41\u8F6C", "\u591A\u7248\u672C", "\u53BB\u91CD"], entry: "\u4EFB\u610F\u6B4C\u5355\u9876\u90E8\u300C\u6B4C\u5355\u6D41\u8F6C\u300D\u6309\u94AE / \u6B4C\u66F2\u53F3\u952E\u6216\u6279\u91CF\u680F\u300C\u6D41\u8F6C\u5230\u5E73\u53F0/\u6B4C\u5355\u300D", steps: ["\u9009\u62E9\u76EE\u6807\uFF08\u65B0\u5EFA Coda \u6B4C\u5355 / \u5DF2\u6709 Coda \u6B4C\u5355 / \u5176\u4ED6\u5DF2\u767B\u5F55\u5E73\u53F0\u81EA\u5EFA\u6B4C\u5355\uFF09\uFF0C\u5148\u70B9\u51FB\u300C\u751F\u6210\u6D41\u8F6C\u9884\u89C8\u300D\u3002", "\u67E5\u770B\u603B\u8BA1\u3001\u5339\u914D\u6210\u529F\u3001\u76EE\u6807\u5DF2\u5B58\u5728\u3001\u591A\u7248\u672C\uFF08\u53EF\u9010\u9996\u624B\u52A8\u6311\u7248\u672C\uFF09\u4E0E\u672A\u627E\u5230\u7EDF\u8BA1\u540E\uFF0C\u70B9\u51FB\u300C\u786E\u8BA4\u5BFC\u5165\u300D\u3002", "\u9ED8\u8BA4\u590D\u5236\u4FDD\u7559\u539F\u6B4C\u5355\u4E0D\u53D8\uFF1B\u672A\u5339\u914D\u66F2\u76EE\u81EA\u52A8\u5F52\u5165\u300C\u672A\u6D41\u8F6C\u6B4C\u66F2\u300D\uFF0C\u5386\u53F2\u8BB0\u5F55\u652F\u6301\u4EC5\u91CD\u8BD5\u672A\u5B8C\u6210\u9879\u3002"] }, { id: "duet-and-interlude", category: "\u64AD\u653E\u4E0E\u89C6\u542C", title: "\u5BF9\u5531\u6B4C\u8BCD\u5DE6\u53F3\u5206\u680F\u3001\u95F4\u594F\u4E09\u70B9\u4E0E\u4F59\u5149\u52A8\u6548", summary: "\u7CBE\u51C6\u8BC6\u522B TTML \u5BF9\u5531\u89D2\u8272\uFF0C\u53CC\u4EBA\u91CD\u53E0\u6F14\u5531\u65F6\u540C\u65F6\u9AD8\u4EAE\uFF0C\u95F4\u594F\u6BB5\u81EA\u52A8\u5C55\u793A\u547C\u5438\u4E09\u5706\u70B9\u3002", keywords: ["\u6B4C\u8BCD", "\u5BF9\u5531", "\u5206\u680F", "\u95F4\u594F", "\u5706\u70B9", "\u5149\u6655", "\u4F59\u5149", "\u9010\u5B57\u6B4C\u8BCD", "TTML"], entry: "\u64AD\u653E\u8BE6\u60C5\u9875\u53F3\u4FA7\u6B4C\u8BCD\u533A / \u8BBE\u7F6E \u2192 \u64AD\u653E\u4E0E\u901A\u7528", steps: ["\u652F\u6301\u89E3\u6790 TTML \u4E3B\u5531 / \u548C\u58F0 / \u5408\u5531\u89D2\u8272\uFF0C\u5728\u5BBD\u5C4F\u4E0B\u81EA\u52A8\u5DE6\u53F3\u5206\u680F\u5E76\u652F\u6301\u540C\u4E00\u65F6\u523B\u4E24\u884C\u540C\u65F6\u9010\u5B57\u9AD8\u4EAE\u3002", "\u524D\u594F\u6216\u5927\u4E8E 6 \u79D2\u7684\u95F4\u594F\u4F1A\u81EA\u52A8\u51FA\u73B0\u4E09\u4E2A\u547C\u5438\u5F15\u5BFC\u5706\u70B9\u3002", "\u53EF\u5728\u8BBE\u7F6E\u4E2D\u5F00\u5173\u300C\u9010\u5B57\u6B4C\u8BCD\u589E\u5F3A\u5149\u6655\u4E0E\u4F59\u5149\u300D\uFF08\u7701\u7535\u6A21\u5F0F\u81EA\u52A8\u7B80\u5316\uFF09\u3002"], jumpTab: "prefs" }, { id: "confirm-search", category: "\u5E03\u5C40\u4E0E\u4EA4\u4E92", title: "\u786E\u8BA4\u5F0F\u641C\u7D22\u4E0E\u5355\u6E90\u8F93\u5165\u8054\u60F3", summary: "\u8F93\u5165\u6587\u5B57\u4EC5\u8F7B\u91CF\u8BF7\u6C42\u5355\u6E90\u8054\u60F3\u8BCD\uFF0C\u56DE\u8F66\u6216\u70B9\u9009\u540E\u518D\u53D1\u8D77\u591A\u5E73\u53F0\u6B63\u5F0F\u641C\u7D22\uFF0C\u5927\u5E45\u51CF\u5C11\u5361\u987F\u4E0E\u7F51\u7EDC\u8BF7\u6C42\u3002", keywords: ["\u641C\u7D22", "\u8054\u60F3", "\u56DE\u8F66", "\u8F93\u5165\u6CD5", "\u4E2D\u6587", "\u5361\u987F"], entry: "\u9876\u680F\u5E38\u9A7B\u641C\u7D22\u6846 / \u63A2\u7D22\u9875\u641C\u7D22\u6846", steps: ["\u8F93\u5165\u5173\u952E\u8BCD\u65F6\u5F39\u51FA\u5355\u6E90\u8054\u60F3\u5217\u8868\uFF0C\u652F\u6301\u4E0A\u4E0B\u65B9\u5411\u952E\u4E0E\u56DE\u8F66\u9009\u62E9\uFF0C\u4E25\u683C\u517C\u5BB9\u4E2D\u6587\u8F93\u5165\u6CD5\u7EC4\u5B57\u4E0D\u8BEF\u89E6\u53D1\u3002", "\u786E\u8BA4\u63D0\u4EA4\u540E\u624D\u53D1\u8D77\u8DE8\u5E73\u53F0\u6B4C\u66F2/\u6B4C\u624B/\u4E13\u8F91/\u6B4C\u5355\u5B8C\u6574\u68C0\u7D22\u3002"] }, { id: "queue-drag", category: "\u5E03\u5C40\u4E0E\u4EA4\u4E92", title: "\u64AD\u653E\u961F\u5217\u62D6\u62FD\u6392\u5E8F\u4E0E\u952E\u76D8\u5FAE\u8C03", summary: "\u5F85\u64AD\u961F\u5217\u6BCF\u884C\u652F\u6301\u62D6\u62FD\u91CD\u6392\u4E0E Alt + \u2191/\u2193 \u8C03\u6574\u987A\u5E8F\uFF0C\u91CD\u590D\u66F2\u76EE\u5220\u9664\u6216\u62D6\u52A8\u7EDD\u4E0D\u8DF3\u9519\u6307\u9488\u3002", keywords: ["\u961F\u5217", "\u62D6\u52A8", "\u62D6\u62FD", "\u6392\u5E8F", "Alt", "\u91CD\u590D\u6B4C\u66F2"], entry: "\u5E95\u90E8\u64AD\u653E\u6761\u300C\u64AD\u653E\u961F\u5217\u300D\u6309\u94AE / \u64AD\u653E\u9875\u961F\u5217\u6807\u7B7E", steps: ["\u6309\u4F4F\u961F\u5217\u6761\u76EE\u5DE6\u4FA7\u624B\u67C4\u4E0A\u4E0B\u62D6\u62FD\u5373\u53EF\u91CD\u6392\u64AD\u653E\u987A\u5E8F\uFF1B\u7126\u70B9\u5728\u6761\u76EE\u4E0A\u65F6\u4E5F\u53EF\u7528 Alt+\u2191 / Alt+\u2193 \u7CBE\u7EC6\u79FB\u52A8\u3002", "\u70B9\u51FB\u9876\u90E8\u51C6\u661F\u56FE\u6807\u4E00\u952E\u6EDA\u52A8\u5B9A\u4F4D\u5230\u5F53\u524D\u6B63\u5728\u64AD\u653E\u7684\u6B4C\u66F2\u3002"] }, { id: "audio-studio-dsp", category: "\u97F3\u8D28\u4E0E\u7CFB\u7EDF", title: "30 \u5957\u4E13\u4E1A\u97F3\u6548\u300110 \u6BB5 EQ \u4E0E\u5347\u964D\u8C03/\u53D8\u901F", summary: "\u672C\u5730\u5B9E\u65F6 WebAudio DSP \u8C03\u97F3\uFF0C\u652F\u6301\u5347/\u964D\u8C03\u81EA\u7136\u53D8\u901F\u8054\u52A8\u3001A-B \u7247\u6BB5\u5FAA\u73AF\u3001\u8282\u62CD\u5668\u4E0E\u5355\u66F2\u8BB0\u5FC6\u3002", keywords: ["\u97F3\u6548", "EQ", "\u5747\u8861\u5668", "\u5347\u964D\u8C03", "\u53D8\u901F", "0.9x", "AB\u5FAA\u73AF", "\u8282\u62CD\u5668", "\u7A7A\u95F4\u97F3\u9891"], entry: "\u64AD\u653E\u9875\u300C\u97F3\u6548\u4E0E\u8C03\u8282\u300D/ \u5E95\u90E8\u97F3\u6548\u56FE\u6807", steps: ["\u63D0\u4F9B 30 \u5957\u9884\u8BBE\u97F3\u6548\u4E0E\u81EA\u5B9A\u4E49 10 \u6BB5\u5747\u8861\u5668\uFF0C\u5173\u95ED\u65F6\u539F\u58F0\u76F4\u901A\u96F6\u635F\u8017\u3002", "\u652F\u6301\u5347/\u964D 1\uFF5E12 \u534A\u97F3\u4E0E 0.5x\uFF5E2.0x \u53D8\u901F\uFF0C\u53EF\u5F00\u542F\u5355\u66F2\u8C03\u97F3\u8BB0\u5FC6\u81EA\u52A8\u8BB0\u4F4F\u6BCF\u9996\u6B4C\u7684\u4E13\u5C5E\u8C03\u6821\u3002"] }, { id: "download-tags-h1", category: "\u97F3\u8D28\u4E0E\u7CFB\u7EDF", title: "\u4E0B\u8F7D\u81EA\u52A8\u5199\u5165\u5B8C\u6574\u97F3\u4E50\u6807\u7B7E & \u5386\u53F2\u8865\u5199\uFF08H1\uFF09", summary: "\u65B0\u4E0B\u8F7D\u81EA\u52A8\u5199\u5165\u5C01\u9762\u3001\u6B4C\u8BCD\u3001\u5E74\u4EFD\u3001\u66F2\u76EE\u53F7\u3001\u4F5C\u8BCD\u4F5C\u66F2\u3001ISRC\uFF0C\u5E76\u4FDD\u62A4\u5916\u90E8\u4FEE\u6539\u6587\u4EF6\u3002", keywords: ["\u6807\u7B7E", "ID3", "FLAC", "M4A", "ISRC", "\u5C01\u9762", "\u8865\u5199", "\u5907\u4EFD", "H1"], entry: "\u8BBE\u7F6E \u2192 \u64AD\u653E\u4E0E\u901A\u7528 \u2192 \u4E0B\u8F7D\u97F3\u4E50\u6807\u7B7E\uFF08H1\uFF09", steps: ["\u65B0\u4E0B\u8F7D\u7684 MP3 / FLAC / M4A \u4F1A\u81EA\u52A8\u8FDB\u884C\u539F\u5B50\u6821\u9A8C\u6807\u7B7E\u5199\u5165\uFF0C\u88F8 AAC \u81EA\u52A8\u5199\u540C\u540D .lrc \u4F34\u968F\u6B4C\u8BCD\u3002", "\u5386\u53F2\u5DF2\u4E0B\u8F7D\u6587\u4EF6\u53EF\u70B9\u51FB\u300C\u626B\u63CF\u5E76\u8865\u5199\u5386\u53F2\u6807\u7B7E\u2026\u300D\u9884\u89C8\u5DEE\u5F02\u5E76\u52FE\u9009 .bak \u5907\u4EFD\u540E\u518D\u5199\u5165\uFF0C\u7EDD\u4E0D\u8986\u76D6\u5DF2\u88AB\u5916\u90E8\u4FEE\u6539\u7684\u6587\u4EF6\u3002"], jumpTab: "prefs" }, { id: "motion-cover-h2", category: "\u5E03\u5C40\u4E0E\u4EA4\u4E92", title: "Cover Flow \u52A8\u6001\u5C01\u9762\u4E0E\u8BA1\u8D39\u7F51\u7EDC\u4FDD\u62A4\uFF08H2\uFF09", summary: "\u9ED8\u8BA4\u5173\u95ED\u7701\u6D41\u7701\u7535\uFF1B\u5F00\u542F\u540E\u4EC5\u5C45\u4E2D\u5C01\u9762\u64AD\u653E\u3001\u5FEB\u901F\u6EDA\u52A8/\u540E\u53F0/\u7701\u7535/YouTube \u64AD\u653E\u65F6\u81EA\u52A8\u6682\u505C\u3002", keywords: ["\u52A8\u6001\u5C01\u9762", "Cover Flow", "\u6D41\u91CF", "\u8BA1\u8D39\u7F51\u7EDC", "\u7F13\u5B58", "H2"], entry: "\u8BBE\u7F6E \u2192 \u64AD\u653E\u4E0E\u901A\u7528 \u2192 Cover Flow \u52A8\u6001\u5C01\u9762\uFF08H2\uFF09", steps: ["\u9ED8\u8BA4\u5173\u95ED\uFF1B\u5F00\u542F\u540E\u53EF\u914D\u7F6E\u4EC5\u4E0D\u9650\u6D41\u91CF\u7F51\u7EDC\uFF08\u81EA\u52A8\u8C03\u7528 Windows \u8BA1\u8D39\u7F51\u7EDC\u68C0\u6D4B\uFF09\u4E0E\u6700\u5927\u78C1\u76D8\u7F13\u5B58\u4E0A\u9650\uFF08\u9ED8\u8BA4 500 MB\uFF09\u3002"], jumpTab: "prefs" }, { id: "sqlite-and-cache", category: "\u97F3\u8D28\u4E0E\u7CFB\u7EDF", title: "SQLite \u66F2\u5E93\u7D22\u5F15\u4E0E HTTP \u533A\u95F4\u64AD\u653E\u7F13\u5B58\uFF08H3 / H4\uFF09", summary: "\u5185\u7F6E WAL \u6A21\u5F0F SQLite \u7D22\u5F15\u63D0\u5347\u5927\u66F2\u5E93\u8BFB\u5199\uFF0C\u91CD\u64AD\u6216\u62D6\u52A8\u5DF2\u542C\u533A\u95F4\u76F4\u63A5\u672C\u5730\u78C1\u76D8\u547D\u4E2D\u3002", keywords: ["SQLite", "\u6570\u636E\u5E93", "\u7F13\u5B58", "Range", "\u91CD\u64AD", "\u6D41\u91CF", "\u6E05\u7406\u7F13\u5B58", "H3", "H4"], entry: "\u8BBE\u7F6E \u2192 \u64AD\u653E\u4E0E\u901A\u7528 \u2192 \u66F2\u5E93\u7D22\u5F15\u4E0E\u64AD\u653E\u7F13\u5B58", steps: ["\u81EA\u52A8\u7F13\u5B58\u975E\u8BD5\u542C\u5728\u7EBF\u97F3\u9891\u7684\u5DF2\u64AD\u533A\u95F4\uFF0C\u65AD\u7F51/\u62D6\u52A8/\u91CD\u64AD\u76F4\u63A5\u96F6\u7B49\u5F85\u672C\u5730\u547D\u4E2D\uFF0C\u652F\u6301\u8C03\u8282\u4E0A\u9650\u4E0E\u4E00\u952E\u6E05\u7A7A\u3002"], jumpTab: "prefs" }, { id: "shortcuts-and-lyrics", category: "\u5E03\u5C40\u4E0E\u4EA4\u4E92", title: "Windows \u5168\u5C40\u5FEB\u6377\u952E & \u65E0\u8FB9\u6846\u900F\u660E\u684C\u9762\u6B4C\u8BCD", summary: "16 \u9879\u53EF\u81EA\u5B9A\u4E49\u5168\u5C40\u5FEB\u6377\u952E\uFF08\u542B\u4EC5\u6536\u85CF\u5230\u672C\u673A\uFF09\uFF0C\u900F\u660E\u53CC\u884C\u684C\u9762\u6B4C\u8BCD\u652F\u6301\u9501\u7A7F\u900F\u4E0E\u5B57\u53F7\u8C03\u8282\u3002", keywords: ["\u5FEB\u6377\u952E", "\u5168\u5C40\u5FEB\u6377\u952E", "\u684C\u9762\u6B4C\u8BCD", "\u7A7F\u900F", "\u9501\u5B9A", "\u70ED\u952E"], entry: "\u8BBE\u7F6E \u2192 \u5FEB\u6377\u952E / \u64AD\u653E\u4E0E\u901A\u7528 \u2192 \u684C\u9762\u6B4C\u8BCD", steps: ["\u652F\u6301\u5168\u90E8 16 \u9879\u64AD\u63A7\u4E0E\u6536\u85CF\u52A8\u4F5C\u81EA\u7531\u5F55\u5236\u5FEB\u6377\u952E\uFF0C\u81EA\u52A8\u51B2\u7A81\u68C0\u6D4B\u4E0E\u56DE\u6EDA\u3002", "\u684C\u9762\u6B4C\u8BCD\u9ED8\u8BA4\u900F\u660E\u65E0\u906E\u7F69\uFF0C\u53EF\u62D6\u62FD\u8C03\u6574\u5927\u5C0F\u4F4D\u7F6E\u5E76\u4E00\u952E\u5F00\u542F\u9F20\u6807\u7A7F\u900F\u9501\u5B9A\u3002"], jumpTab: "keys" }, { id: "lan-sync", category: "\u97F3\u4E50\u5E93\u4E0E\u6D41\u8F6C", title: "\u5C40\u57DF\u7F51\u5B89\u5168\u914D\u5BF9\u540C\u6B65\uFF08\u542B\u5220\u9664\u5893\u7891\u4FDD\u62A4\uFF09", summary: "\u540C\u5C40\u57DF\u7F51\u8BBE\u5907\u626B\u7801/\u8F93\u5165\u914D\u5BF9\u7801\u540C\u6B65\u6B4C\u5355\u3001\u6536\u85CF\u4E0E\u5386\u53F2\uFF0C\u5220\u9664\u5893\u7891\u9632\u6B62\u65E7\u8BBE\u5907\u9759\u9ED8\u590D\u6D3B\u5DF2\u5220\u6B4C\u66F2\u3002", keywords: ["\u540C\u6B65", "\u5C40\u57DF\u7F51", "LAN", "\u914D\u5BF9", "\u5907\u4EFD", "\u5893\u7891", "\u591A\u7AEF"], entry: "\u8BBE\u7F6E \u2192 \u5C40\u57DF\u7F51\u540C\u6B65", steps: ["\u5728\u4E00\u53F0\u8BBE\u5907\u5F00\u542F\u540C\u6B65\u670D\u52A1\uFF0C\u53E6\u4E00\u53F0\u8F93\u5165\u5730\u5740\u4E0E\u914D\u5BF9\u7801\u5373\u53EF\u52A0\u5BC6\u53CC\u5411\u540C\u6B65\u4FBF\u643A\u66F2\u5E93\uFF08\u4E0D\u542B\u660E\u6587\u767B\u5F55\u51ED\u636E\u4E0E\u672C\u673A\u8DEF\u5F84\uFF09\u3002"], jumpTab: "sync" }, { id: "youtube-official", category: "\u64AD\u653E\u4E0E\u89C6\u542C", title: "YouTube \u5B98\u65B9\u64AD\u653E\u5668\u3001\u753B\u4E2D\u753B\u4E0E\u65E0\u7F1D\u97F3\u9891\u7EED\u542C", summary: "\u5185\u7F6E\u5B89\u5168\u9694\u79BB YouTube \u5B98\u65B9\u64AD\u653E\u5668\uFF0C\u6700\u5C0F\u5316/\u6258\u76D8\u81EA\u52A8\u5207 16:9 \u7F6E\u9876\u753B\u4E2D\u753B\uFF0C\u8FD4\u56DE\u4E3B\u9875\u667A\u80FD\u7EED\u542C\u97F3\u9891\u3002", keywords: ["YouTube", "\u753B\u4E2D\u753B", "PiP", "\u89C6\u9891", "\u7EED\u542C", "\u5B98\u65B9\u64AD\u653E\u5668"], entry: "\u8BBE\u7F6E \u2192 YouTube \u64AD\u653E", steps: ["\u652F\u6301\u667A\u80FD\u76F4\u8FDE/\u5B98\u65B9\u64AD\u653E\u5668\u6A21\u5F0F\u3001\u6700\u5C0F\u5316\u6216\u85CF\u5230\u6258\u76D8\u81EA\u52A8\u5F39\u7F6E\u9876\u753B\u4E2D\u753B\u3001\u8BB0\u5FC6\u753B\u4E2D\u753B\u4F4D\u7F6E\u5927\u5C0F\uFF0C\u4EE5\u53CA\u8FD4\u56DE\u4E3B\u754C\u9762\u667A\u80FD\u63A5\u529B\u7EAF\u97F3\u9891\u64AD\u653E\u3002"], jumpTab: "youtube" }], mp = ["\u5168\u90E8", "\u64AD\u653E\u4E0E\u89C6\u542C", "\u97F3\u4E50\u5E93\u4E0E\u6D41\u8F6C", "\u5E03\u5C40\u4E0E\u4EA4\u4E92", "\u97F3\u8D28\u4E0E\u7CFB\u7EDF"], fp = ["MV", "\u9AD8\u6F6E", "\u6F2B\u6E38", "\u6D41\u8F6C", "\u5B57\u4F53", "403", "\u8033\u673A", "\u6C34\u6CE2\u7EB9", "\u5FEB\u6377\u952E", "\u5BF9\u5531"], yp = ({ onJumpSetting: t }) => {
  const s = d((p) => p.setTab), [a, o] = M.useState(""), [u, f] = M.useState("\u5168\u90E8"), [y, m] = M.useState({}), x = M.useMemo(() => {
    const p = a.trim().toLowerCase();
    return mo.filter((v) => u !== "\u5168\u90E8" && v.category !== u ? false : p ? `${v.title} ${v.summary} ${v.entry} ${v.keywords.join(" ")} ${v.steps.join(" ")} ${v.tips || ""}`.toLowerCase().includes(p) : true);
  }, [a, u]), g = (p) => {
    if (p.jumpTab) {
      if (p.jumpTab === "stats" || p.jumpTab === "home") {
        s(p.jumpTab);
        return;
      }
      t && t(p.jumpTab);
    }
  };
  return e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 14, maxWidth: 780 }, "data-feature-guide": true, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, color: "var(--text-sec)", fontSize: 13 }, children: [e.jsx(ta, { size: 16, color: "var(--accent)" }), e.jsxs("span", { children: ["\u5171\u6536\u5F55 ", e.jsx("strong", { style: { color: "var(--text)" }, children: mo.length }), " \u9879\u529F\u80FD\u4E0E\u9690\u85CF\u64CD\u4F5C\uFF0C\u652F\u6301\u5173\u952E\u8BCD\u5B9E\u65F6\u68C0\u7D22"] })] }), e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 9, padding: "0 14px", height: 42, borderRadius: 14, background: "var(--surface)", border: "1px solid var(--border)" }, children: [e.jsx(ms, { size: 16, color: "var(--text-sec)" }), e.jsx("input", { style: { flex: 1, border: "none", outline: "none", background: "transparent", color: "var(--text)", fontSize: 13.5 }, placeholder: "\u8F93\u5165\u5173\u952E\u8BCD\u79D2\u67E5\u5165\u53E3\u4E0E\u9690\u85CF\u6280\u5DE7\uFF08\u5982 MV\u3001\u9AD8\u6F6E\u3001\u6F2B\u6E38\u3001403\u3001\u5B57\u4F53\u3001\u6C34\u6CE2\u7EB9\u3001\u8033\u673A\u2026\uFF09", value: a, onChange: (p) => o(p.target.value), "data-guide-search": true }), a && e.jsx("button", { className: "icon-btn", onClick: () => o(""), title: "\u6E05\u7A7A", children: e.jsx(He, { size: 14 }) })] }), e.jsxs("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }, children: [e.jsx("span", { style: { fontSize: 11.5, color: "var(--text-dim)" }, children: "\u70ED\u641C\uFF1A" }), fp.map((p) => e.jsx("button", { className: `pill-chip ${a === p ? "active" : ""}`, style: { fontSize: 11.5, padding: "3px 9px" }, onClick: () => o(a === p ? "" : p), children: p }, p))] }), e.jsx("div", { style: { display: "flex", gap: 7, flexWrap: "wrap" }, children: mp.map((p) => e.jsx("button", { className: `pill-chip ${u === p ? "active" : ""}`, onClick: () => f(p), children: p }, p)) }), x.length === 0 ? e.jsxs("div", { style: { padding: 32, textAlign: "center", color: "var(--text-sec)", fontSize: 13.5 }, children: ["\u672A\u627E\u5230\u4E0E\u300C", a, "\u300D\u76F8\u5173\u7684\u529F\u80FD\u6761\u76EE\uFF0C\u6362\u4E2A\u5173\u952E\u8BCD\u8BD5\u8BD5"] }) : e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: x.map((p) => {
    const v = !!y[p.id] || a.trim().length > 0 && x.length <= 3;
    return e.jsxs("div", { style: { borderRadius: 14, background: "var(--surface)", border: "1px solid var(--border)", overflow: "hidden" }, children: [e.jsxs("button", { onClick: () => m((N) => ({ ...N, [p.id]: !v })), style: { width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", background: "transparent", border: "none", color: "var(--text)", textAlign: "left", cursor: "pointer" }, children: [v ? e.jsx(Dt, { size: 15, color: "var(--accent)" }) : e.jsx(Oe, { size: 15, color: "var(--text-sec)" }), e.jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 13.5 }, children: p.title }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: p.summary })] }), e.jsx("span", { style: { fontSize: 11, padding: "2px 8px", borderRadius: 99, background: "var(--accent-soft)", color: "var(--accent)", flexShrink: 0 }, children: p.category })] }), v && e.jsxs("div", { style: { padding: "0 16px 14px 39px", display: "flex", flexDirection: "column", gap: 8, fontSize: 12.5 }, children: [e.jsxs("div", { style: { color: "var(--accent)", fontWeight: 600 }, children: ["\u5165\u53E3\uFF1A", p.entry] }), e.jsx("ol", { style: { margin: 0, paddingLeft: 18, lineHeight: 1.65, color: "var(--text-sec)" }, children: p.steps.map((N, c) => e.jsx("li", { children: N }, c)) }), p.tips && e.jsxs("div", { style: { padding: "7px 10px", borderRadius: 9, background: "var(--accent-soft)", fontSize: 12 }, children: ["\u63D0\u793A\uFF1A", p.tips] }), p.jumpTab && e.jsx("div", { children: e.jsxs("button", { className: "btn", style: { padding: "5px 11px", fontSize: 12 }, onClick: () => g(p), children: [e.jsx(Gl, { size: 12 }), " \u524D\u5F80\u5BF9\u5E94\u9875\u9762"] }) })] })] }, p.id);
  }) })] });
}, xp = [["smart", Vd, "\u667A\u80FD\u5207\u6362", "\u5148\u5C1D\u8BD5\u97F3\u9891\u76F4\u8FDE\uFF0C\u5931\u8D25\u540E\u6253\u5F00\u89C6\u9891\u8BE6\u60C5\u9875\u3002"], ["official", id, "\u5B98\u65B9\u5185\u5D4C\u64AD\u653E\u5668", "\u76F4\u63A5\u8FDB\u5165\u89C6\u9891\u8BE6\u60C5\u9875\uFF0C\u4E24\u4E2A\u5E73\u53F0\u5171\u7528\u540C\u4E00\u4E2A\u64AD\u653E\u5668\u3002"], ["direct", Jt, "\u4EC5\u97F3\u9891\u76F4\u8FDE", "\u4E0D\u52A0\u8F7D\u89C6\u9891\u3002\u9700\u8981\u5B98\u65B9\u64AD\u653E\u5668\u7684\u6B4C\u66F2\u53EF\u80FD\u65E0\u6CD5\u64AD\u653E\u3002"]], fo = [["smart", "\u667A\u80FD\u6A21\u5F0F", "\u6709\u539F\u66F2\u97F3\u9891\u5C31\u4ECE\u5F53\u524D\u8FDB\u5EA6\u7EED\u542C\uFF0C\u5426\u5219\u4FDD\u7559\u8FF7\u4F60\u89C6\u9891\u3002\u4E0D\u4F1A\u8DE8\u5E73\u53F0\u627E\u6B4C\u3002"], ["original", "\u59CB\u7EC8\u4FDD\u7559\u539F\u97F3\u6E90", "\u6CBF\u7528\u5F53\u524D\u5B98\u65B9\u64AD\u653E\u5668\uFF0C\u8FD4\u56DE\u4E3B\u9875\u548C\u5C55\u5F00\u8BE6\u60C5\u65F6\u90FD\u4E0D\u6362\u6E90\u3001\u4E0D\u91CD\u65B0\u52A0\u8F7D\u3002"], ["audio", "\u4F18\u5148\u7EAF\u97F3\u9891", "\u5173\u95ED\u89C6\u9891\uFF0C\u4ECE\u5F53\u524D\u8FDB\u5EA6\u7EED\u542C\u5339\u914D\u7684\u97F3\u9891\u3002\u6CA1\u6709\u53EF\u7528\u97F3\u9891\u65F6\u6682\u505C\u5E76\u4FDD\u7559\u8FDB\u5EA6\u3002"], ["pause", "\u8FD4\u56DE\u65F6\u6682\u505C", "\u5173\u95ED\u64AD\u653E\u5668\u5E76\u8BB0\u4F4F\u64AD\u653E\u8FDB\u5EA6\u3002"]], gp = [["pipMinimize", zd, "\u6700\u5C0F\u5316\u65F6\u5F00\u542F\u753B\u4E2D\u753B", "\u5C06\u5F53\u524D\u89C6\u9891\u79FB\u5230\u684C\u9762\u5C0F\u7A97\uFF0C\u6062\u590D\u4E3B\u7A97\u53E3\u65F6\u81EA\u52A8\u6536\u56DE\u3002"], ["pipTray", Td, "\u6536\u8D77\u5230\u6258\u76D8\u65F6\u5F00\u542F\u753B\u4E2D\u753B", "\u4E3B\u7A97\u53E3\u9690\u85CF\u540E\uFF0C\u7EE7\u7EED\u5728\u684C\u9762\u64AD\u653E\u540C\u4E00\u89C6\u9891\u3002"], ["pipTop", Id, "\u9ED8\u8BA4\u7F6E\u9876", "\u8BA9\u65B0\u6253\u5F00\u7684\u5C0F\u7A97\u663E\u793A\u5728\u5176\u4ED6\u7A97\u53E3\u4E0A\u65B9\u3002"], ["pipRemember", pd, "\u8BB0\u4F4F\u4F4D\u7F6E\u548C\u5927\u5C0F", "\u62D6\u52A8\u6807\u9898\u680F\u79FB\u52A8\u5C0F\u7A97\uFF0C\u62D6\u52A8\u8FB9\u7F18\u6216\u56DB\u89D2\u7F29\u653E\u3002"]], vp = [["matchOthers", Jt, "\u8FD4\u56DE\u65F6\u8DE8\u5E73\u53F0\u7EED\u542C", "\u672C\u5730\u4E0E\u76F4\u8FDE\u4E0D\u53EF\u7528\u65F6\uFF0C\u5728\u5DF2\u542F\u7528\u7684\u5E73\u53F0\u67E5\u627E\u6B4C\u540D\u3001\u6B4C\u624B\u548C\u65F6\u957F\u5339\u914D\u7684\u97F3\u9891\u3002"], ["reuse", Ft, "\u8FDE\u7EED\u64AD\u653E\u65F6\u590D\u7528\u64AD\u653E\u5668", "\u5728\u4E24\u4E2A\u5E73\u53F0\u4E4B\u95F4\u5207\u6B4C\u65F6\u6CBF\u7528\u540C\u4E00\u4E2A\u64AD\u653E\u5668\u3002"], ["remember", er, "\u4FDD\u7559\u767B\u5F55\u72B6\u6001", "YouTube \u548C YouTube Music \u5171\u7528\u7F51\u9875\u767B\u5F55\u3002\u5173\u95ED\u540E\u4F7F\u7528\u4E34\u65F6\u4F1A\u8BDD\uFF0C\u91CD\u542F\u540E\u5931\u6548\u3002"], ["savePower", ml, "\u7701\u7535\u65F6\u7981\u6B62\u81EA\u52A8\u52A0\u8F7D", "\u4EC5\u9650\u667A\u80FD\u5207\u6362\u6A21\u5F0F\u3002\u5F00\u542F Coda \u7701\u7535\u6A21\u5F0F\u540E\uFF0C\u76F4\u8FDE\u5931\u8D25\u5C31\u505C\u6B62\u3002"]], bp = { playing: "\u64AD\u653E\u4E2D", paused: "\u5DF2\u6682\u505C", blocked: "\u7B49\u5F85\u70B9\u51FB", loading: "\u6B63\u5728\u52A0\u8F7D", error: "\u52A0\u8F7D\u5931\u8D25", ended: "\u5DF2\u7ED3\u675F", closed: "\u672A\u52A0\u8F7D", back: "\u8FD4\u56DE\u4E2D", pip: "\u753B\u4E2D\u753B" };
function jp() {
  var o;
  const t = d((u) => u.youtube), s = d((u) => u.setYoutube), a = d((u) => u.youtubeSession);
  return e.jsxs("div", { className: "yt-options", children: [e.jsxs("div", { className: "yt-heading", children: [e.jsx("span", { className: "yt-mark", children: e.jsx(pa, { size: 24 }) }), e.jsxs("div", { children: [e.jsx("strong", { children: "YouTube \u4E0E YouTube Music" }), e.jsx("small", { children: "\u5207\u6362\u5230\u5176\u4ED6\u5E73\u53F0\u64AD\u653E\u65F6\uFF0C\u81EA\u52A8\u5173\u95ED\u5B98\u65B9\u64AD\u653E\u5668\u3002" })] }), e.jsx("span", { className: "yt-badge" + (a ? " live" : ""), role: "status", children: a ? bp[a.state] : "\u672A\u52A0\u8F7D" })] }), e.jsx("div", { className: "yt-legend", children: "\u64AD\u653E\u65B9\u5F0F" }), e.jsx("div", { className: "yt-box", role: "group", "aria-label": "\u64AD\u653E\u65B9\u5F0F", children: xp.map(([u, f, y, m]) => e.jsxs("button", { className: "yt-choice", "aria-pressed": t.mode === u, "data-yt-mode": u, onClick: () => s({ mode: u }), children: [e.jsx(f, { size: 19 }), e.jsxs("span", { children: [e.jsx("strong", { children: y }), e.jsx("small", { children: m })] }), e.jsx("i", { children: t.mode === u && e.jsx(it, { size: 13, strokeWidth: 3.5 }) })] }, u)) }), e.jsx("div", { className: "yt-legend", children: "\u8FD4\u56DE\u4E3B\u9875\u65F6" }), e.jsx("div", { className: "yt-return", role: "group", "aria-label": "\u8FD4\u56DE\u4E3B\u9875\u65F6", children: fo.map(([u, f]) => e.jsx("button", { "data-yt-back": u, "aria-pressed": t.onBack === u, disabled: t.mode === "direct", onClick: () => s({ onBack: u }), children: f }, u)) }), e.jsx("p", { "aria-live": "polite", children: t.mode === "direct" ? "\u4EC5\u97F3\u9891\u76F4\u8FDE\u65F6\uFF0C\u8FD4\u56DE\u4E3B\u9875\u4F1A\u7EE7\u7EED\u64AD\u653E\u3002" : (o = fo.find(([u]) => u === t.onBack)) == null ? void 0 : o[2] }), e.jsx("div", { className: "yt-legend", "data-yt-pip": true, children: "\u684C\u9762\u753B\u4E2D\u753B" }), e.jsx("div", { className: "yt-box", children: gp.map(([u, f, y, m]) => e.jsxs("button", { className: "yt-flag", role: "switch", "aria-label": y, "aria-checked": t[u], "data-yt-setting": u, disabled: t.mode === "direct" || (u === "pipTop" || u === "pipRemember") && !t.pipTray && !t.pipMinimize, onClick: () => s({ [u]: !t[u] }), children: [e.jsx(f, { size: 19 }), e.jsxs("span", { children: [e.jsx("strong", { children: y }), e.jsx("small", { children: m })] }), e.jsx("i", {})] }, u)) }), e.jsx("p", { children: "\u4EC5\u5BF9\u5B98\u65B9\u89C6\u9891\u751F\u6548\u3002\u5173\u95ED\u5BF9\u5E94\u5F00\u5173\u540E\uFF0C\u6700\u5C0F\u5316\u6216\u6536\u8D77\u5230\u6258\u76D8\u65F6\u5C06\u505C\u6B62\u89C6\u9891\u5E76\u4FDD\u7559\u8FDB\u5EA6\u3002" }), e.jsx("div", { className: "yt-legend", children: "\u64AD\u653E\u5668\u9009\u9879" }), e.jsx("div", { className: "yt-box", children: vp.filter(([u]) => u !== "matchOthers" || t.onBack === "audio").map(([u, f, y, m]) => e.jsxs("button", { className: "yt-flag", role: "switch", "aria-label": y, "aria-checked": t[u], "data-yt-setting": u, disabled: t.mode === "direct" || u === "savePower" && t.mode !== "smart", onClick: () => s({ [u]: !t[u] }), children: [e.jsx(f, { size: 19 }), e.jsxs("span", { children: [e.jsx("strong", { children: y }), e.jsx("small", { children: m })] }), e.jsx("i", {})] }, u)) }), e.jsx("button", { className: "btn", onClick: () => window.codaAPI.loginYouTube(), children: "\u767B\u5F55\u6216\u9A8C\u8BC1 YouTube" }), e.jsx("p", { children: "\u5728\u5B98\u65B9\u9875\u9762\u5B8C\u6210\u540E\u5173\u95ED\u7A97\u53E3\u3002\u767B\u5F55\u4EC5\u7528\u4E8E\u5B98\u65B9\u64AD\u653E\u5668\u548C\u7F51\u9875\u767B\u5F55\uFF0C\u66F2\u5E93\u8D26\u53F7\u53EF\u5728\u8D26\u53F7\u9875\u7ED1\u5B9A\u3002\u9000\u51FA\u4EFB\u4E00 YouTube \u8D26\u53F7\u4F1A\u6E05\u9664\u5171\u7528\u7F51\u9875\u4F1A\u8BDD\u3002\u5E7F\u544A\u3001\u5730\u533A\u548C\u5D4C\u5165\u9650\u5236\u7531 YouTube \u63A7\u5236\u3002" })] });
}
const ja = ({ embedded: t = false }) => {
  const s = d((w) => w.toast), a = d((w) => w.reloadFromStorage), [o, u] = M.useState({ running: false, url: "", host: "", port: 0, pairingCode: "", deviceName: "", lastSyncAt: null, lastSyncSummary: "" }), [f, y] = M.useState(""), [m, x] = M.useState(false), [g, p] = M.useState(false), [v, N] = M.useState(false), [c, h] = M.useState([]), [b, T] = M.useState(""), [j, L] = M.useState(""), [D, E] = M.useState(false), I = async () => {
    if (!window.codaAPI) return;
    const w = await window.codaAPI.lanSyncStatus();
    if (u(w), w.running && w.url) try {
      y(await window.codaAPI.qrDataUrl(w.url));
    } catch {
    }
    else y("");
  };
  M.useEffect(() => {
    I();
  }, []), M.useEffect(() => {
    if (!o.running) return;
    const w = window.setInterval(async () => u(await window.codaAPI.lanSyncStatus()), 2500);
    return () => window.clearInterval(w);
  }, [o.running]);
  const n = async () => {
    if (window.codaAPI) {
      p(true);
      try {
        const w = o.running ? await window.codaAPI.lanSyncStop() : await window.codaAPI.lanSyncStart();
        u(w), w.running && w.url ? (y(await window.codaAPI.qrDataUrl(w.url)), s("\u5C40\u57DF\u7F51\u540C\u6B65\u670D\u52A1\u5DF2\u5F00\u542F\uFF0C\u5176\u4ED6\u8BBE\u5907\u53EF\u81EA\u52A8\u53D1\u73B0\u6216\u626B\u7801\u540C\u6B65")) : (y(""), x(false), s("\u5DF2\u505C\u6B62\u5C40\u57DF\u7F51\u540C\u6B65\u670D\u52A1"));
      } catch (w) {
        s((w == null ? void 0 : w.message) || "\u5207\u6362\u540C\u6B65\u670D\u52A1\u5931\u8D25");
      } finally {
        p(false);
      }
    }
  }, i = async () => {
    if (!(!window.codaAPI || v)) {
      N(true);
      try {
        const w = await window.codaAPI.lanSyncDiscover(2600);
        h(w || []), s(w != null && w.length ? `\u53D1\u73B0 ${w.length} \u53F0\u5C40\u57DF\u7F51 Coda \u8BBE\u5907` : "\u6682\u672A\u53D1\u73B0\u5176\u4ED6\u5DF2\u5F00\u542F\u5C40\u57DF\u7F51\u540C\u6B65\u7684\u8BBE\u5907");
      } catch {
        s("\u626B\u63CF\u5C40\u57DF\u7F51\u5931\u8D25");
      } finally {
        N(false);
      }
    }
  }, l = async (w) => {
    if (!b.trim() || j.trim().length !== 6) {
      s("\u8BF7\u5148\u586B\u5199\u5BF9\u65B9\u8BBE\u5907\u5C40\u57DF\u7F51\u5730\u5740\u4E0E 6 \u4F4D\u4E00\u6B21\u6027\u914D\u5BF9\u7801");
      return;
    }
    E(true);
    try {
      const S = await window.codaAPI.lanSyncWithPeer({ url: b.trim(), code: j.trim(), direction: w });
      await a(), await I(), s(`\u540C\u6B65\u6210\u529F \xB7 ${S.summary}`);
    } catch (S) {
      s((S == null ? void 0 : S.message) || "\u540C\u6B65\u5931\u8D25\uFF0C\u8BF7\u786E\u8BA4\u53CC\u65B9\u5728\u540C\u4E00 Wi-Fi \u4E14\u914D\u5BF9\u7801\u6B63\u786E");
    } finally {
      E(false);
    }
  }, r = o.pairingCode ? o.pairingCode.split("").join(" ") : "\u2014 \u2014 \u2014 \u2014";
  return e.jsxs("div", { style: { maxWidth: 680 }, children: [!t && e.jsx("div", { className: "page-title", children: e.jsx("span", { children: "\u5C40\u57DF\u7F51\u4E00\u952E\u540C\u6B65" }) }), e.jsxs("div", { style: { background: "var(--surface)", backgroundImage: "var(--glass-sheen)", border: "1px solid var(--border)", boxShadow: "var(--glass-rim), var(--shadow)", borderRadius: 24, padding: 22, marginBottom: 20 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }, children: [e.jsx("div", { style: { width: 44, height: 44, borderRadius: "50%", background: o.running ? "rgba(34, 197, 94, 0.18)" : "var(--surface-strong)", color: o.running ? "#22c55e" : "var(--text-sec)", display: "grid", placeItems: "center", flexShrink: 0 }, children: o.running ? e.jsx(ha, { size: 22 }) : e.jsx(Uu, { size: 22 }) }), e.jsxs("div", { style: { flex: 1 }, children: [e.jsx("div", { style: { fontSize: 17, fontWeight: 800 }, children: o.running ? "\u5C40\u57DF\u7F51\u540C\u6B65\u5DF2\u5F00\u542F" : "\u672C\u673A\u540C\u6B65\u670D\u52A1\u672A\u5F00\u542F" }), e.jsx("div", { style: { fontSize: 12.5, color: "var(--text-sec)", marginTop: 2 }, children: o.running ? "HTTP \u660E\u6587\u4F20\u8F93\uFF0C\u4EC5\u540C\u6B65\u6B4C\u66F2\u3001\u6B4C\u5355\u3001\u5386\u53F2\u4E0E\u9884\u8BBE" : "\u4EC5\u5728\u53EF\u4FE1\u5C40\u57DF\u7F51\u5F00\u542F\uFF0CHTTP \u660E\u6587\u4F20\u8F93" })] })] }), o.running && e.jsxs("div", { style: { background: "var(--bg-elev)", border: "1px solid var(--border)", borderRadius: 18, padding: 16, marginBottom: 16 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, paddingBottom: 14, borderBottom: "1px solid var(--border)" }, children: [e.jsxs("div", { style: { minWidth: 0 }, children: [e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginBottom: 4 }, children: "\u5728\u5176\u4ED6\u8BBE\u5907\u6D4F\u89C8\u5668\u6216\u5BA2\u6237\u7AEF\u6253\u5F00" }), e.jsx("div", { style: { fontSize: 18, fontWeight: 700, fontFamily: "Consolas, ui-monospace, monospace", letterSpacing: 0.4 }, children: o.url })] }), e.jsxs("div", { style: { display: "flex", gap: 8, flexShrink: 0 }, children: [e.jsx("button", { className: "icon-btn", style: { width: 42, height: 42, borderRadius: "50%", background: "rgba(59, 130, 246, 0.18)", color: "#3b82f6" }, onClick: () => {
    var w;
    (w = window.codaAPI) == null || w.copyText(o.url), s("\u5DF2\u590D\u5236\u5C40\u57DF\u7F51\u540C\u6B65\u5730\u5740");
  }, title: "\u590D\u5236\u5730\u5740", children: e.jsx(di, { size: 18 }) }), e.jsx("button", { className: "icon-btn", style: { width: 42, height: 42, borderRadius: "50%", background: "var(--surface-strong)", color: "var(--text)" }, onClick: () => x(!m), title: "\u663E\u793A\u624B\u673A\u626B\u7801\u4E8C\u7EF4\u7801", children: e.jsx(qi, { size: 18 }) })] })] }), e.jsxs("div", { style: { paddingTop: 14, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }, children: [e.jsxs("div", { children: [e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginBottom: 4 }, children: "\u4E00\u6B21\u6027\u914D\u5BF9\u7801 \xB7 2 \u5206\u949F\u6709\u6548" }), e.jsx("div", { style: { fontSize: 34, fontWeight: 900, color: "#3b82f6", fontFamily: "Consolas, ui-monospace, monospace", letterSpacing: 6, lineHeight: 1.1 }, children: r })] }), m && f && e.jsx("img", { src: f, alt: "LAN Sync QR", style: { width: 106, height: 106, borderRadius: 12, background: "#fff", padding: 5 } })] })] }), e.jsxs("button", { className: "btn btn-primary", style: { width: "100%", padding: "12px 18px", borderRadius: 99, fontSize: 15, fontWeight: 700 }, disabled: g, onClick: () => void n(), children: [g ? e.jsx(Ze, { size: 16, className: "spin" }) : null, o.running ? "\u505C\u6B62\u540C\u6B65\u670D\u52A1" : "\u5F00\u542F\u5C40\u57DF\u7F51\u540C\u6B65\u670D\u52A1"] }), o.lastSyncSummary && e.jsxs("div", { style: { marginTop: 12, fontSize: 12, color: "var(--green)", textAlign: "center", fontWeight: 600 }, children: ["\u6700\u8FD1\u540C\u6B65\uFF1A", o.lastSyncSummary] })] }), e.jsx("p", { style: { fontSize: 12, color: "var(--text-dim)", margin: "0 6px 20px" }, children: "\u9700\u4FDD\u6301\u8BBE\u5907\u5728\u540C\u4E00\u5C40\u57DF\u7F51\uFF0C\u505C\u6B62\u540E\u4E0D\u5360\u7528\u540E\u53F0\u7AEF\u53E3\u3002" }), e.jsxs("div", { style: { background: "var(--surface)", backgroundImage: "var(--glass-sheen)", backdropFilter: "var(--glass-filter)", WebkitBackdropFilter: "var(--glass-filter)", border: "1px solid var(--glass-border)", boxShadow: "var(--glass-rim)", borderRadius: 22, padding: 20 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }, children: [e.jsxs("div", { children: [e.jsx("div", { style: { fontSize: 15.5, fontWeight: 800 }, children: "\u8FDE\u63A5\u5176\u4ED6\u8BBE\u5907" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u626B\u63CF\u6216\u8F93\u5165\u5BF9\u65B9\u5730\u5740\u4E0E 6 \u4F4D\u914D\u5BF9\u7801" })] }), e.jsxs("button", { className: "btn", onClick: () => void i(), disabled: v, children: [v ? e.jsx(Ze, { size: 14, className: "spin" }) : e.jsx(Od, { size: 14 }), " \u626B\u63CF\u8BBE\u5907"] })] }), c.length > 0 && e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }, children: c.map((w) => e.jsxs("button", { className: "action-sheet-row", style: { borderRadius: 12, border: "1px solid var(--border)", background: "var(--bg-elev)" }, onClick: () => T(w.url), children: [e.jsx(la, { size: 16, color: "var(--accent)" }), e.jsxs("span", { className: "action-sheet-title", style: { fontWeight: 700 }, children: [w.deviceName, " (", w.platform, ")"] }), e.jsx("span", { className: "action-sheet-value", children: w.url })] }, w.url)) }), e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 130px", gap: 10, marginBottom: 12 }, children: [e.jsx("input", { className: "coda-input", placeholder: "\u5BF9\u65B9\u5730\u5740\uFF0C\u4F8B\u5982 http://192.168.1.10:62573", value: b, onChange: (w) => T(w.target.value) }), e.jsx("input", { className: "coda-input", maxLength: 6, placeholder: "6\u4F4D\u914D\u5BF9\u7801", style: { textAlign: "center", fontWeight: 700, letterSpacing: 4 }, value: j, onChange: (w) => L(w.target.value.replace(/\D/g, "").slice(0, 6)) })] }), e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }, children: [e.jsxs("button", { className: "btn btn-primary", disabled: D, onClick: () => void l("both"), children: [e.jsx(sl, { size: 14 }), " \u53CC\u5411\u5408\u5E76"] }), e.jsxs("button", { className: "btn", disabled: D, onClick: () => void l("pull"), children: [e.jsx(Zr, { size: 14 }), " \u62C9\u53D6\u5230\u672C\u673A"] }), e.jsxs("button", { className: "btn", disabled: D, onClick: () => void l("push"), children: [e.jsx(rl, { size: 14 }), " \u63A8\u9001\u5230\u5BF9\u65B9"] })] })] })] });
}, kp = ({ open: t, onClose: s }) => {
  const a = d((b) => b.toast), [o, u] = M.useState(null), [f, y] = M.useState(false), [m, x] = M.useState(false), [g, p] = M.useState(true), [v, N] = M.useState(null);
  if (M.useEffect(() => {
    var b, T;
    t && (N(null), y(true), (T = (b = window.codaAPI) == null ? void 0 : b.previewTagBackfill) == null || T.call(b).then((j) => u(j)).finally(() => y(false)));
  }, [t]), !t) return null;
  const c = (b) => `${(Math.max(0, b) / (1024 * 1024)).toFixed(1)} MB`, h = async () => {
    var b, T;
    x(true);
    try {
      const j = await ((T = (b = window.codaAPI) == null ? void 0 : b.runTagBackfill) == null ? void 0 : T.call(b, { createBackup: g, limit: 100 }));
      N(j), a(`\u6807\u7B7E\u8865\u5199\u5B8C\u6210\uFF1A\u6210\u529F ${(j == null ? void 0 : j.updated) || 0} \u9996\uFF0C\u8DF3\u8FC7 ${(j == null ? void 0 : j.skipped) || 0} \u9996`);
    } catch (j) {
      a((j == null ? void 0 : j.message) || "\u8865\u5199\u5931\u8D25");
    } finally {
      x(false);
    }
  };
  return e.jsx("div", { className: "modal-backdrop", onClick: () => !m && s(), children: e.jsxs("div", { className: "modal-sheet", style: { maxWidth: 540 }, onClick: (b) => b.stopPropagation(), children: [e.jsxs("div", { className: "modal-header", children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [e.jsx(ia, { size: 18, color: "var(--accent)" }), e.jsx("span", { style: { fontWeight: 800, fontSize: 15.5 }, children: "\u5386\u53F2\u5DF2\u4E0B\u8F7D\u6587\u4EF6\u8865\u5199\u97F3\u4E50\u6807\u7B7E" })] }), e.jsx("button", { className: "icon-btn", disabled: m, onClick: s, children: e.jsx(He, { size: 18 }) })] }), e.jsxs("div", { className: "modal-body", style: { display: "flex", flexDirection: "column", gap: 14 }, children: [e.jsxs("div", { style: { fontSize: 12.5, color: "var(--text-sec)", lineHeight: 1.6, display: "flex", gap: 8 }, children: [e.jsx(er, { size: 18, color: "#22c55e", style: { flexShrink: 0, marginTop: 2 } }), e.jsx("span", { children: "\u4F7F\u7528\u540C\u5377\u4E34\u65F6\u6587\u4EF6\u539F\u5B50\u5199\u5165\u5E76\u56DE\u8BFB\u6821\u9A8C\uFF0C\u4EC5\u5904\u7406\u7531 Coda \u4E0B\u8F7D\u4E14\u672A\u88AB\u5916\u90E8\u4FEE\u6539\u7684 MP3 / FLAC / M4A \u6587\u4EF6\uFF0C\u81EA\u52A8\u8DF3\u8FC7\u7528\u6237\u624B\u52A8\u4FEE\u6539\u6216\u5BFC\u5165\u7684\u6587\u4EF6\u3002" })] }), f ? e.jsxs("div", { style: { padding: 24, textAlign: "center", color: "var(--text-sec)" }, children: [e.jsx(Ze, { size: 18, className: "spin" }), " \u6B63\u5728\u626B\u63CF\u5386\u53F2\u4E0B\u8F7D\u8BB0\u5F55\u2026"] }) : o ? e.jsxs("div", { style: { padding: 14, borderRadius: 12, background: "var(--surface)", border: "1px solid var(--border)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, fontSize: 13 }, children: [e.jsxs("div", { children: ["\u53EF\u5B89\u5168\u8865\u5199\uFF1A", e.jsxs("strong", { children: [o.eligible, " \u9996"] })] }), e.jsxs("div", { children: ["\u9884\u8BA1\u4E34\u65F6\u7A7A\u95F4\uFF1A", e.jsx("strong", { children: c(o.estimatedBytes) })] }), e.jsxs("div", { children: ["\u5916\u90E8\u4FEE\u6539/\u5BFC\u5165\uFF08\u5DF2\u4FDD\u62A4\u8DF3\u8FC7\uFF09\uFF1A", e.jsxs("strong", { children: [o.skippedUserEdited, " \u9996"] })] }), e.jsxs("div", { children: ["\u7F3A\u5931\u6216\u4E0D\u652F\u6301\u5185\u5D4C\u683C\u5F0F\uFF1A", e.jsxs("strong", { children: [(o.skippedMissing || 0) + (o.skippedUnsupported || 0), " \u9996"] })] })] }) : null, e.jsxs("label", { style: { display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }, children: [e.jsx("input", { type: "checkbox", checked: g, onChange: (b) => p(b.target.checked) }), "\u5199\u5165\u524D\u5728\u540C\u76EE\u5F55\u4FDD\u7559 `.bak` \u539F\u6587\u4EF6\u5907\u4EFD\uFF08\u63A8\u8350\uFF09"] }), v && e.jsxs("div", { style: { padding: 12, borderRadius: 12, background: "rgba(34,197,94,0.12)", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }, children: [e.jsx(Ro, { size: 16, color: "#22c55e" }), e.jsxs("span", { children: ["\u5DF2\u5B8C\u6210\uFF1A\u6210\u529F\u8865\u5199 ", v.updated, " \u9996\uFF0C\u8DF3\u8FC7 ", v.skipped, " \u9996\uFF0C\u5931\u8D25 ", v.failed, " \u9996\u3002"] })] }), e.jsxs("div", { style: { display: "flex", justifyContent: "flex-end", gap: 10 }, children: [e.jsx("button", { className: "btn", disabled: m, onClick: s, children: "\u5173\u95ED" }), e.jsxs("button", { className: "btn btn-primary", disabled: m || !(o != null && o.eligible) || !!v, onClick: () => void h(), children: [m ? e.jsx(Ze, { size: 14, className: "spin" }) : null, " \u5F00\u59CB\u5B89\u5168\u8865\u5199 (", (o == null ? void 0 : o.eligible) || 0, ")"] })] })] })] }) });
}, wp = [{ id: "standard", label: "\u6807\u51C6 128k" }, { id: "higher", label: "\u8F83\u9AD8 192k" }, { id: "exhigh", label: "\u6781\u9AD8 320k" }, { id: "lossless", label: "\u65E0\u635F FLAC" }, { id: "hires", label: "Hi-Res" }, { id: "jyeffect", label: "\u9AD8\u6E05\u81FB\u97F3" }, { id: "sky", label: "\u6C89\u6D78\u5168\u666F\u58F0" }, { id: "jymaster", label: "\u8D85\u6E05\u6BCD\u5E26" }], wr = ({ initial: t, onSwitchPage: s }) => {
  var Ma, Ca, Na, Ta, Pa, Aa;
  const codaAsm = d((C) => C.audioSourceMode), codaSetAsm = d((C) => C.setAudioSourceMode), codaApMode = d((C) => C.autoPlayMode), codaSetApMode = d((C) => C.setAutoPlayMode), codaWpUrl = d((C) => C.wallpaperUrl), [codaSetQuery, setCodaSetQuery] = M.useState(""), [codaCrashOff, setCodaCrashOff] = M.useState(() => codaIsCrashDisabled()), a = d((C) => C.plugins), o = d((C) => C.lxSources), u = d((C) => C.bundledAvailable), f = d((C) => C.pluginRepos), y = d((C) => C.desiredQuality), m = d((C) => C.setDesiredQuality), x = d((C) => C.perTrackSource), g = d((C) => C.clearPerTrackSources), p = d((C) => C.themeMode), v = d((C) => C.setThemeMode), N = d((C) => C.layoutMode), c = d((C) => C.setLayoutMode), h = d((C) => C.accentColor), b = d((C) => C.setAccentColor), T = d((C) => C.wallpaperPath), j = d((C) => C.wallpaperKind), L = d((C) => C.wallpaperOpacity), D = d((C) => C.wallpaperBlur), E = d((C) => C.pickWallpaper), I = d((C) => C.clearWallpaper), n = d((C) => C.setWallpaperOpacity), i = d((C) => C.setWallpaperBlur), l = d((C) => C.autoResumeOnLaunch), r = d((C) => C.setAutoResumeOnLaunch), w = d((C) => C.preferHighQualityWait), S = d((C) => C.setPreferHighQualityWait), P = d((C) => C.mvEnabled), k = d((C) => C.setMvEnabled), A = d((C) => C.mvAutoFollowNext), R = d((C) => C.setMvAutoFollowNext), F = d((C) => C.mvPreferredQuality), q = d((C) => C.setMvPreferredQuality), $ = d((C) => C.chorusHighlightStyle), V = d((C) => C.setChorusHighlightStyle), X = d((C) => C.chorusSurfDurationSec), B = d((C) => C.setChorusSurfDurationSec), U = d((C) => C.chorusSurfScope), ee = d((C) => C.setChorusSurfScope), O = d((C) => C.customLyricFontFamily), W = d((C) => C.customLyricFontName), te = d((C) => C.setCustomLyricFont), se = d((C) => C.importCustomLyricFont), J = d((C) => C.resetCustomLyricFont), ne = d((C) => C.playerActionBarItems), _ = d((C) => C.setPlayerActionBarModalOpen), me = d((C) => C.headphoneAutoPause), de = d((C) => C.setHeadphoneAutoPause), ye = d((C) => C.headphoneAutoResume), K = d((C) => C.setHeadphoneAutoResume), oe = d((C) => C.coverTransitionStyle), ie = d((C) => C.setCoverTransitionStyle), re = d((C) => C.rippleDurationMs), le = d((C) => C.rippleAmplitude), Q = d((C) => C.rippleFrequency), ce = d((C) => C.setRippleParams), [ue, xe] = M.useState({ hasToken: false, masked: "" }), [Se, Ae] = M.useState("");
  M.useEffect(() => {
    var C, ke;
    (ke = (C = window.codaAPI) == null ? void 0 : C.getGithubTokenStatus) == null || ke.call(C).then((_e) => _e && xe(_e)).catch(() => {
    });
  }, []);
  const je = d((C) => C.nowPlayingBgStyle), pe = d((C) => C.nowPlayingBgOpacity), Z = d((C) => C.nowPlayingBgBlur), he = d((C) => C.heartbeatIntensity), Ne = d((C) => C.setNowPlayingBgStyle), Re = d((C) => C.setNowPlayingBgOpacity), Pe = d((C) => C.setNowPlayingBgBlur), Fe = d((C) => C.setHeartbeatIntensity), Ce = d((C) => C.automixEnabled), nt = d((C) => C.automixAutoTransition), rt = d((C) => C.automixSmartOrder), ot = d((C) => C.automixLoudnessNorm), Y = d((C) => C.automixCrossfadeSec), qe = d((C) => C.automixFadeCurve), H = d((C) => C.setAutomixEnabled), ae = d((C) => C.setAutomixAutoTransition), ge = d((C) => C.setAutomixSmartOrder), ze = d((C) => C.setAutomixLoudnessNorm), Ue = d((C) => C.setAutomixCrossfadeSec), Qe = d((C) => C.setAutomixFadeCurve), Ie = d((C) => C.desktopLyricsEnabled), Je = d((C) => C.desktopLyricsLocked), yt = d((C) => C.desktopLyricsLines), Ks = d((C) => C.desktopLyricsFontSize), Nn = d((C) => C.desktopLyricsColor), Tn = d((C) => C.desktopLyricsFollowAccent), Pn = d((C) => C.desktopLyricsShowTranslation), An = d((C) => C.desktopLyricsOpacity), zn = d((C) => C.toggleDesktopLyrics), lt = d((C) => C.setDesktopLyricsLocked), es = d((C) => C.setDesktopLyricsLines), fi = d((C) => C.setDesktopLyricsFontSize), ts = d((C) => C.setDesktopLyricsColor), Qs = d((C) => C.setDesktopLyricsFollowAccent), yi = d((C) => C.setDesktopLyricsShowTranslation), Ps = d((C) => C.setDesktopLyricsOpacity), Ys = d((C) => C.resetDesktopLyricsBounds), ss = d((C) => C.powerSaveMode), Ln = d((C) => C.setPowerSaveMode), Xs = d((C) => C.smoothStartFade), In = d((C) => C.setSmoothStartFade), Zs = d((C) => C.enhancedLyricGlow), xi = d((C) => C.setEnhancedLyricGlow), Js = d((C) => C.cloudOriginalOnly), ys = d((C) => C.setCloudOriginalOnly), _t = d((C) => C.autoWriteDownloadTags), $n = d((C) => C.setAutoWriteDownloadTags), xs = d((C) => C.playbackCacheEnabled), en = d((C) => C.playbackCacheMaxMB), tn = d((C) => C.setPlaybackCacheConfig), ht = d((C) => C.motionCover), Ee = d((C) => C.setMotionCover), Ve = d((C) => C.refreshPluginsAndLX), Le = d((C) => C.toast), _wLyricsMode = d((C) => C.lyricsVisualMode), _wSetLyricsMode = d((C) => C.setLyricsVisualMode), _wFoliaMode = d((C) => C.foliaStageMode), _wSetFoliaMode = d((C) => C.setFoliaStageMode), _wFoliaBg = d((C) => C.foliaBackgroundMode), _wSetFoliaBg = d((C) => C.setFoliaBackgroundMode), _wFoliaHide = d((C) => C.foliaImmersiveAutoHideSec), _wSetFoliaHide = d((C) => C.setFoliaImmersiveAutoHideSec), _wLyricScale = d((C) => C.lyricsFontScale), _wSetLyricScale = d((C) => C.setLyricsFontScale), _wShowTrans = d((C) => C.showTranslation), _wSetShowTrans = d((C) => C.setShowTranslation), _wShowRomaji = d((C) => C.showRomaji), _wSetShowRomaji = d((C) => C.setShowRomaji), _wStudio = d((C) => C.studio), _wSetEqOpen = d((C) => C.setDetailedEqOpen), _wSetTuneOpen = d((C) => C.setMoreTuningOpen), _wPlat = codaDetectPlatform(), [We, xt] = M.useState(t ?? "appearance"), [ns, wt] = M.useState(false), [is, As] = M.useState(false), [En, Ot] = M.useState(f[0] || ""), [gi, Dn] = M.useState([]), [vi, Bn] = M.useState(false), [et, Rn] = M.useState(null), [z, we] = M.useState(null), Me = async () => {
    var C, ke, _e, qt;
    try {
      const [Mt, as] = await Promise.all([(ke = (C = window.codaAPI) == null ? void 0 : C.getStorageStats) == null ? void 0 : ke.call(C), (qt = (_e = window.codaAPI) == null ? void 0 : _e.getMotionCoverStats) == null ? void 0 : qt.call(_e)]);
      Mt && Rn(Mt), as && we(as);
    } catch {
    }
  };
  M.useEffect(() => {
    (We === "prefs" || We === "storage" || We === "appearance") && Me();
  }, [We]);
  M.useEffect(() => {
    const _onOpenSec = (ev) => { const target = ev?.detail?.section; if (target && typeof target === "string") xt(target); };
    window.addEventListener("coda:open-settings-section", _onOpenSec);
    return () => window.removeEventListener("coda:open-settings-section", _onOpenSec);
  }, []);
  const Ge = async () => {
    wt(true);
    try {
      if (!window.confirm("\u8FD9\u5C06\u52A0\u8F7D\u9644\u5E26\u7684\u7B2C\u4E09\u65B9\u63D2\u4EF6\u4E0E\u97F3\u6E90\u811A\u672C\u3002\u4EC5\u5728\u4FE1\u4EFB\u5176\u6765\u6E90\u65F6\u7EE7\u7EED\u3002")) return;
      const C = await window.codaAPI.importBundledPlugins();
      await Ve(), Le(`\u5DF2\u5BFC\u5165 ${C.plugins} \u4E2A\u63D2\u4EF6\u4E0E ${C.lxSources} \u4E2A\u97F3\u6E90`);
    } catch (C) {
      Le((C == null ? void 0 : C.message) || "\u5BFC\u5165\u5931\u8D25");
    } finally {
      wt(false);
    }
  }, St = async () => {
    try {
      const C = await window.codaAPI.installPluginFile();
      C && (await Ve(), Le(`\u5DF2\u5B89\u88C5 ${C.length} \u4E2A\u63D2\u4EF6`));
    } catch (C) {
      Le((C == null ? void 0 : C.message) || "\u5B89\u88C5\u5931\u8D25");
    }
  }, Fn = async (C = En) => {
    wt(true);
    try {
      const ke = await window.codaAPI.fetchPluginRepo(C), _e = Array.isArray(ke) ? ke : Array.isArray(ke == null ? void 0 : ke.plugins) ? ke.plugins : [];
      Dn(_e), Le(`\u5DF2\u83B7\u53D6 ${_e.length} \u4E2A\u63D2\u4EF6`);
    } catch (ke) {
      Le(`\u62C9\u53D6\u5931\u8D25\uFF1A${(ke == null ? void 0 : ke.message) || ke}`);
    } finally {
      wt(false);
    }
  }, bi = async (C, ke) => {
    wt(true);
    try {
      await window.codaAPI.installPluginUrl(C), await Ve(), Le(`\u5DF2\u5B89\u88C5\u300C${ke}\u300D`);
    } catch (_e) {
      Le(`\u5B89\u88C5\u5931\u8D25\uFF1A${(_e == null ? void 0 : _e.message) || _e}`);
    } finally {
      wt(false);
    }
  }, Dr = async () => {
    if (!is) {
      As(true);
      try {
        await window.codaAPI.benchmarkLXSources(), await Ve(), Le("\u5EF6\u8FDF\u68C0\u6D4B\u5B8C\u6210");
      } catch (C) {
        Le(`\u68C0\u6D4B\u5931\u8D25\uFF1A${(C == null ? void 0 : C.message) || C}`);
      } finally {
        As(false);
      }
    }
  }, Br = async () => {
    try {
      const C = await window.codaAPI.exportLXClipboard();
      Le(`\u5DF2\u5BFC\u51FA ${C} \u4E2A\u97F3\u6E90\u5230\u526A\u8D34\u677F`);
    } catch (C) {
      Le((C == null ? void 0 : C.message) || "\u5BFC\u51FA\u5931\u8D25");
    }
  }, Rr = async () => {
    wt(true);
    try {
      const C = await window.codaAPI.importLXClipboard();
      await Ve(), Le(`\u5DF2\u5BFC\u5165 ${(C == null ? void 0 : C.length) || 0} \u4E2A\u97F3\u6E90`);
    } catch (C) {
      Le((C == null ? void 0 : C.message) || "\u526A\u8D34\u677F\u5185\u5BB9\u65E0\u6548");
    } finally {
      wt(false);
    }
  }, wa = T ? T.split(/[\\/]/).pop() || T : "", Sa = Object.keys(x || {}).length, gt = { background: "var(--bg-elev)", backdropFilter: "var(--glass-filter)", WebkitBackdropFilter: "var(--glass-filter)", border: "1px solid var(--glass-border)", boxShadow: "var(--glass-rim), 0 6px 20px rgba(0, 0, 0, 0.10)", borderRadius: 20, padding: 18 };
  return e.jsxs("div", { children: [e.jsxs("div", { className: "page-title", children: [e.jsx("span", { children: "\u63D2\u4EF6\u4E0E\u8BBE\u7F6E" }), u && (!t || We === "plugins" || We === "lx") && e.jsxs("button", { className: "btn btn-primary", onClick: () => void Ge(), disabled: ns, children: [e.jsx(xd, { size: 15 }), " \u5BFC\u5165\u5185\u7F6E\u63D2\u4EF6\u5305"] })] }), e.jsxs("div", { style: { display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }, children: [
      e.jsx("input", { className: "coda-input", style: { flex: "1 1 220px", maxWidth: 360 }, placeholder: "搜索设置项（如：壁纸、自动播放、一起听、音效、音源…）", value: codaSetQuery, onChange: (C) => setCodaSetQuery(C.target.value) }),
      e.jsx("button", { className: "btn btn-primary", onClick: () => window.__openListenTogether && window.__openListenTogether(), children: "一起听" }),
      e.jsx("button", { className: "btn", onClick: () => { v("dark"); c("desktop"); b("#fa243c"); I(); codaSetApMode("off"); S(true); k(false); codaSetAsm("auto"); codaSetCrashDisabled(false); setCodaCrashOff(false); Le("已恢复默认界面与播放偏好（账号、插件与歌单已保留）"); }, children: "恢复默认设置" }),
      e.jsx("button", { className: "btn", onClick: () => { const u2 = "https://github.com/91vrvd/Coda-CrossPlatform/issues/new"; window.codaAPI && window.codaAPI.openExternal ? window.codaAPI.openExternal(u2) : window.open(u2, "_blank"); }, children: "反馈问题" })
    ] }),
    codaSetQuery.trim() && e.jsx("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }, children: ALL_SETTINGS_ITEMS.filter((it) => (it.label + " " + it.keywords).toLowerCase().includes(codaSetQuery.trim().toLowerCase())).map((it) => e.jsx("button", { type: "button", className: "pill-chip active", onClick: () => { xt(it.id); setCodaSetQuery(""); }, children: it.icon + " 跳转到：" + it.label }, it.id)) }),
    e.jsxs("div", { className: "coda-settings-layout", children: [
      e.jsx(AppleSettingsSidebar, { activeTab: We, onSelect: xt, pluginCount: a.length, lxCount: o.length, isElectron: _wPlat.isElectron, isTv: _wPlat.isTv }),
      e.jsxs("div", { className: "coda-settings-pane", children: [
        We === "lyrics" && e.jsx(LyricsFoliaSettingsPane, { cardStyle: gt, lyricsVisualMode: _wLyricsMode, setLyricsVisualMode: _wSetLyricsMode, foliaStageMode: _wFoliaMode, setFoliaStageMode: _wSetFoliaMode, foliaBackgroundMode: _wFoliaBg, setFoliaBackgroundMode: _wSetFoliaBg, foliaImmersiveAutoHideSec: _wFoliaHide, setFoliaImmersiveAutoHideSec: _wSetFoliaHide, lyricsFontScale: _wLyricScale, setLyricsFontScale: _wSetLyricScale, enhancedLyricGlow: Zs, setEnhancedLyricGlow: xi, showTranslation: _wShowTrans, setShowTranslation: _wSetShowTrans, showRomaji: _wShowRomaji, setShowRomaji: _wSetShowRomaji, customLyricFontFamily: O, customLyricFontName: W, setCustomLyricFont: te, importCustomLyricFont: se, resetCustomLyricFont: J, onToast: Le, desktopLyricsNode: _wPlat.isElectron ? e.jsxs("div", { style: { ...gt, display: "flex", flexDirection: "column", gap: 12 }, children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 14.5 }, children: "Windows 桌面悬浮歌词" }), e.jsxs("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }, children: [e.jsx("button", { type: "button", className: `pill-chip ${Ie ? "active" : ""}`, onClick: () => void zn(), children: Ie ? "关闭桌面歌词" : "开启桌面歌词" }), e.jsx("button", { type: "button", className: `pill-chip ${Je ? "active" : ""}`, onClick: () => void lt(!Je), children: Je ? "解除锁定" : "锁定穿透" }), e.jsx("button", { type: "button", className: "btn", onClick: () => void Ys(), children: "重置位置" })] })] }) : null }),
        We === "actionBar" && e.jsxs("div", { style: { ...gt, display: "flex", flexDirection: "column", gap: 14, maxWidth: 680 }, children: [e.jsx("div", { style: { fontWeight: 800, fontSize: 16 }, children: "播放页底部功能栏自定义" }), e.jsxs("div", { style: { fontSize: 12.5, color: "var(--text-sec)", lineHeight: 1.55 }, children: ["当前已启用 ", ne.length, " 项小工具（高潮、MV、音效、相似试听、歌词卡片、A-B 循环、睡眠定时、下载、歌单等）。"] }), e.jsx("button", { type: "button", className: "btn btn-primary", style: { alignSelf: "flex-start" }, onClick: () => _(true), children: "打开功能栏排列编辑器" })] }),
        We === "audio" && e.jsx(AudioStudioSettingsPane, { cardStyle: gt, studio: _wStudio, onOpenEq: () => _wSetEqOpen(true), onOpenTuning: () => _wSetTuneOpen(true) }),
        We === "accounts" && e.jsx(fr, { landscape: false }),
        We === "storage" && e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 16, maxWidth: 740 }, children: [e.jsx(StorageDirsCard, { onToast: Le }), e.jsxs("div", { style: { ...gt, display: "flex", flexDirection: "column", gap: 12 }, children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }, children: [e.jsxs("div", { children: [e.jsxs("div", { style: { fontWeight: 700, fontSize: 14.5 }, children: ["在线音频区间缓存：", ((et == null ? void 0 : et.playbackCache) == null ? void 0 : et.entries) || 0, " 首 · ", ((((et == null ? void 0 : et.playbackCache) == null ? void 0 : et.bytes) || 0) / (1024 * 1024)).toFixed(1), " MB / ", en, " MB"] }), e.jsxs("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: ["曲库索引引擎：", ((et == null ? void 0 : et.db) == null ? void 0 : et.engine) === "sqlite" ? "SQLite WAL" : (et?.platform === "android" ? "Android IndexedDB / MediaStore" : "JSON 索引"), " · 已索引 ", ((et == null ? void 0 : et.db) == null ? void 0 : et.mediaCount) || 0, " 首"] })] }), e.jsx("button", { type: "button", className: "btn", onClick: async () => { await window.codaAPI?.clearPlaybackCache?.(); Le("已清空缓存"); Me(); }, children: "清理缓存" })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 128, max: 2048, step: 64, value: en, onChange: (C) => void tn(xs, Number(C.target.value)), style: { width: "100%" } })] }), e.jsxs("div", { style: { ...gt, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }, children: [e.jsxs("div", { children: [e.jsxs("div", { style: { fontWeight: 700, fontSize: 14.5 }, children: ["单曲指定音源记录（", Sa, " 首）"] }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "单曲手动换源后自动记忆" })] }), e.jsx("button", { type: "button", className: "btn", disabled: Sa === 0, onClick: g, children: "清空记录" })] })] }),
        We === "tv" && e.jsx(TvSettingsPane, { cardStyle: gt, onToast: Le }),
        We === "cinema" && e.jsx(CinemaSettingsPane, { cardStyle: gt, onToast: Le }),
        We === "keys" && e.jsx(kr, {}), We === "youtube" && e.jsx(jp, {}), We === "guide" && e.jsx(yp, { onJumpSetting: (C) => {
    const ke = C;
    s ? s(ke) : xt(ke);
  } }), We === "plugins" && e.jsxs("div", { children: [e.jsx("div", { style: { display: "flex", gap: 10, marginBottom: 16 }, children: e.jsxs("button", { className: "btn", onClick: () => void St(), children: [e.jsx(mn, { size: 15 }), " \u5BFC\u5165 .codaplugin"] }) }), e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [t && !a.length && e.jsxs("div", { className: "mac-plugin-empty", children: [e.jsx(ii, { size: 30 }), "\u6682\u65E0\u5E73\u53F0\u63D2\u4EF6"] }), a.map((C) => {
    var qt, Mt, as, sn;
    const _m = (C == null ? void 0 : C.manifest) || {}, ke = typeof _m.name == "string" ? _m.name : ((qt = _m.name) == null ? void 0 : qt["zh-Hans"]) || ((Mt = _m.name) == null ? void 0 : Mt.en) || C.id, _e = typeof _m.description == "string" ? _m.description : ((as = _m.description) == null ? void 0 : as["zh-Hans"]) || ((sn = _m.description) == null ? void 0 : sn.en) || "";
    return e.jsxs("div", { style: { ...gt, padding: "14px 18px", display: "flex", alignItems: "center", gap: 14 }, children: [e.jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [e.jsx("span", { style: { fontWeight: 700, fontSize: 15 }, children: ke }), e.jsxs("span", { style: { fontSize: 11.5, color: "var(--text-dim)" }, children: ["v", _m.version || C.version || ""] }), e.jsx("span", { style: { fontSize: 11, padding: "1px 7px", borderRadius: 99, background: C.loaded ? "rgba(34,197,94,0.16)" : "rgba(239,68,68,0.16)", color: C.loaded ? "#22c55e" : "#f87171", fontWeight: 600 }, children: C.loaded ? "\u8FD0\u884C\u4E2D" : C.enabled ? "\u5F02\u5E38" : "\u5DF2\u505C\u7528" })] }), _e && e.jsx("div", { style: { fontSize: 12.5, color: "var(--text-sec)", marginTop: 4 }, children: _e }), C.error && e.jsx("div", { style: { fontSize: 12, color: "#f87171", marginTop: 4 }, children: C.error })] }), e.jsx("button", { className: `ios-switch ${C.enabled ? "on" : ""}`, onClick: async () => {
      await window.codaAPI.setPluginEnabled(C.id, !C.enabled), await Ve();
    } }), e.jsx("button", { className: "icon-btn", onClick: async () => {
      await window.codaAPI.removePlugin(C.id), await Ve(), Le(`\u5DF2\u5378\u8F7D\u300C${ke}\u300D`);
    }, title: "\u5378\u8F7D", children: e.jsx(dt, { size: 16 }) })] }, C.id);
  })] })] }), We === "lx" && e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 18, maxWidth: 820 }, children: [e.jsx("div", { className: "action-sheet-group", children: o.length === 0 ? e.jsx("div", { style: { padding: 28, textAlign: "center", color: "var(--text-sec)", fontSize: 13.5 }, children: "\u6682\u65E0\u81EA\u5B9A\u4E49\u97F3\u6E90" }) : o.map((C) => {
    const _st = (C == null ? void 0 : C.stats) || {}, _sc = _st.successCount ?? _st.ok ?? 0, _fc = _st.failCount ?? _st.fail ?? 0, _avg = _st.avgLatencyMs ?? _st.avgMs ?? 0, _plats = (C == null ? void 0 : C.platforms) || (C == null ? void 0 : C.supportedSources) || {}, ke = _sc > 0 && !_st.lastFailureReason ? "#22c55e" : _fc > 0 || C.error ? "#f87171" : "#94a3b8";
    return e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default", padding: "12px 16px" }, children: [e.jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [e.jsx("span", { style: { width: 8, height: 8, borderRadius: "50%", background: ke, flexShrink: 0 } }), e.jsx("span", { style: { fontWeight: 700, fontSize: 14 }, children: C.name }), _avg > 0 && e.jsxs("span", { style: { fontSize: 11, padding: "1px 7px", borderRadius: 99, background: _avg < 1500 ? "rgba(34,197,94,0.16)" : "rgba(245,158,11,0.18)", color: _avg < 1500 ? "#22c55e" : "#f59e0b", fontWeight: 700 }, children: [_avg, "ms"] }), Object.keys(_plats).map((_e) => e.jsx("span", { style: { fontSize: 10, padding: "1px 5px", borderRadius: 4, background: "var(--surface-strong)", color: "var(--text-sec)", fontWeight: 600 }, children: _e.toUpperCase() }, _e))] }), e.jsxs("div", { style: { fontSize: 11.5, color: "var(--text-sec)", marginTop: 4 }, children: [C.version, C.author ? ` \xB7 ${C.author}` : "", (_sc > 0 || _fc > 0) && ` \xB7 \u6210\u529F ${_sc} / \u5931\u8D25 ${_fc}`, C.error ? ` \xB7 ${C.error}` : ""] })] }), e.jsx("button", { className: `ios-switch ${C.enabled ? "on" : ""}`, onClick: async () => {
      await window.codaAPI.setLXEnabled(C.id, !C.enabled), await Ve();
    } }), e.jsx("button", { className: "icon-btn", onClick: async () => {
      await window.codaAPI.removeLXSource(C.id), await Ve(), Le(`\u5DF2\u79FB\u9664\u300C${C.name}\u300D`);
    }, title: "\u5220\u9664", children: e.jsx(dt, { size: 15 }) })] }, C.id);
  }) }), e.jsxs("div", { className: "action-sheet-group", children: [e.jsxs("button", { className: "action-sheet-row", onClick: () => void Dr(), disabled: is, style: { color: is ? "var(--text-sec)" : "var(--accent)", fontWeight: 600 }, children: [is ? e.jsx(Ze, { size: 17, className: "spin" }) : e.jsx(lc, { size: 17 }), e.jsx("span", { className: "action-sheet-title", children: is ? "\u6B63\u5728\u68C0\u6D4B\u5EF6\u8FDF\u2026" : "\u68C0\u6D4B\u5EF6\u8FDF" })] }), e.jsxs("button", { className: "action-sheet-row", style: { color: "var(--accent)", fontWeight: 600 }, onClick: async () => {
    await window.codaAPI.smartSortLXSources(), await Ve(), Le("\u5DF2\u6309\u6210\u529F\u7387\u4E0E\u901F\u5EA6\u6392\u5E8F");
  }, children: [e.jsx(Eo, { size: 17 }), e.jsx("span", { className: "action-sheet-title", children: "\u6309\u6210\u529F\u7387\u4E0E\u901F\u5EA6\u667A\u80FD\u6392\u5E8F" })] }), e.jsxs("button", { className: "action-sheet-row", style: { color: "var(--accent)", fontWeight: 600 }, onClick: async () => {
    await window.codaAPI.clearLXStats(), await Ve(), Le("\u5DF2\u6E05\u7A7A\u7EDF\u8BA1");
  }, children: [e.jsx(gl, { size: 17 }), e.jsx("span", { className: "action-sheet-title", children: "\u6E05\u7A7A\u97F3\u6E90\u6210\u529F\u7387\u7EDF\u8BA1" })] }), e.jsxs("button", { className: "action-sheet-row", style: { color: "var(--accent)", fontWeight: 600 }, onClick: async () => {
    const C = await window.codaAPI.importLXFile();
    C && (await Ve(), Le(`\u5DF2\u5BFC\u5165 ${C.length} \u4E2A\u97F3\u6E90`));
  }, children: [e.jsx(mn, { size: 17 }), e.jsx("span", { className: "action-sheet-title", children: "\u4ECE\u6587\u4EF6\u5BFC\u5165" })] }), e.jsx(hp, {}), e.jsxs("div", { style: { padding: "12px 16px", borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 8 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }, children: [e.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 13.5 }, children: [e.jsx(wc, { size: 15, color: "var(--accent)" }), " GitHub \u4E2A\u4EBA\u8BBF\u95EE\u4EE4\u724C\uFF08\u9632 HTTP 403 \u9650\u6D41\uFF09"] }), e.jsx("span", { style: { fontSize: 11.5, color: ue.hasToken ? "#22c55e" : "var(--text-dim)" }, children: ue.hasToken ? `\u5DF2\u5B89\u5168\u52A0\u5BC6\u4FDD\u5B58\uFF1A${ue.masked}` : "\u672A\u914D\u7F6E\uFF08\u53EF\u9009\uFF09" })] }), e.jsx("div", { style: { fontSize: 11.5, color: "var(--text-sec)" }, children: "\u4F7F\u7528 Windows \u5B89\u5168\u5B58\u50A8\uFF08DPAPI\uFF09\u52A0\u5BC6\u4FDD\u5B58\uFF0C\u4EC5\u53D1\u5F80 GitHub \u4ED3\u5E93\u57DF\u540D\uFF0C\u7EDD\u4E0D\u660E\u6587\u843D\u76D8\u6216\u540C\u6B65\u5BFC\u51FA\u3002" }), e.jsxs("div", { style: { display: "flex", gap: 8 }, children: [e.jsx("input", { type: "password", className: "coda-input", style: { flex: 1 }, placeholder: "\u7C98\u8D34 ghp_... \u6216 github_pat_... \u4EE4\u724C", value: Se, onChange: (C) => Ae(C.target.value) }), e.jsx("button", { className: "btn btn-primary", disabled: !Se.trim(), onClick: async () => {
    try {
      const C = await window.codaAPI.setGithubToken(Se.trim());
      xe(C), Ae(""), Le("GitHub Token \u5DF2\u52A0\u5BC6\u4FDD\u5B58");
    } catch (C) {
      Le((C == null ? void 0 : C.message) || "\u4FDD\u5B58\u5931\u8D25");
    }
  }, children: "\u52A0\u5BC6\u4FDD\u5B58" }), ue.hasToken && e.jsx("button", { className: "btn", onClick: async () => {
    const C = await window.codaAPI.setGithubToken("");
    xe(C), Le("\u5DF2\u6E05\u9664 GitHub Token");
  }, children: "\u6E05\u9664" })] })] }), e.jsxs("button", { className: "action-sheet-row", style: { color: "var(--accent)", fontWeight: 600 }, onClick: () => void Br(), children: [e.jsx(Fo, { size: 17 }), e.jsx("span", { className: "action-sheet-title", children: "\u5BFC\u51FA\u97F3\u6E90\u5230\u526A\u8D34\u677F" })] }), e.jsxs("button", { className: "action-sheet-row", style: { color: "var(--accent)", fontWeight: 600 }, onClick: () => void Rr(), disabled: ns, children: [e.jsx(_o, { size: 17 }), e.jsx("span", { className: "action-sheet-title", children: "\u4ECE\u526A\u8D34\u677F\u5BFC\u5165\u97F3\u6E90" })] })] })] }), We === "store" && e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", gap: 8, marginBottom: 12 }, children: [e.jsx("input", { className: "coda-input", value: En, onChange: (C) => Ot(C.target.value) }), e.jsxs("button", { className: "btn btn-primary", onClick: () => void Fn(), disabled: ns, children: [e.jsx(st, { size: 14 }), " \u62C9\u53D6"] })] }), e.jsx("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 18 }, children: f.map((C) => e.jsx("button", { className: "pill-chip", onClick: () => {
    Ot(C), Fn(C);
  }, children: C.includes("GJY1026") ? "GJY1026 \u6E90" : C.includes("jsdelivr") ? "jsDelivr \u6E90" : "GitHub \u6E90" }, C)) }), e.jsx("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }, children: gi.map((C, ke) => {
    var as, sn;
    const _e = typeof C.name == "string" ? C.name : ((as = C.name) == null ? void 0 : as["zh-Hans"]) || C.id, qt = typeof C.description == "string" ? C.description : ((sn = C.description) == null ? void 0 : sn["zh-Hans"]) || "", Mt = C.url || C.downloadUrl || C.archive;
    return e.jsxs("div", { style: gt, children: [e.jsxs("div", { style: { fontWeight: 700, fontSize: 15 }, children: [_e, " ", e.jsxs("span", { style: { fontSize: 12, color: "var(--text-dim)" }, children: ["v", C.version] })] }), e.jsx("div", { style: { fontSize: 12.5, color: "var(--text-sec)", margin: "8px 0 12px", lineHeight: 1.5 }, children: qt }), Mt && e.jsxs("button", { className: "btn btn-primary", disabled: ns, onClick: () => void bi(Mt, _e), children: [e.jsx(Tt, { size: 14 }), " \u5B89\u88C5"] })] }, C.id || ke);
  }) })] }), We === "appearance" && e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 22, maxWidth: 720 }, children: [e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", style: { fontSize: 13, marginBottom: 10 }, children: "\u4E3B\u9898\u6A21\u5F0F\u3001\u754C\u9762\u6392\u7248\u4E0E\u914D\u8272" }), e.jsxs("div", { style: { ...gt, display: "flex", flexDirection: "column", gap: 18 }, children: [e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }, children: [e.jsxs("button", { className: `btn ${p === "dark" ? "btn-solid-active" : ""}`, style: { padding: "13px 16px", borderRadius: 14, justifyContent: "flex-start" }, onClick: () => v("dark"), children: [e.jsx(Oi, { size: 18 }), e.jsx("span", { style: { fontWeight: 700, fontSize: 14 }, children: "\u6DF1\u8272\u6A21\u5F0F" })] }), e.jsxs("button", { className: `btn ${p === "light" ? "btn-solid-active" : ""}`, style: { padding: "13px 16px", borderRadius: 14, justifyContent: "flex-start" }, onClick: () => v("light"), children: [e.jsx(ku, { size: 18 }), e.jsx("span", { style: { fontWeight: 700, fontSize: 14 }, children: "\u6D45\u8272\u6A21\u5F0F" })] })] }), e.jsxs("div", { style: { borderTop: "1px solid var(--border)", paddingTop: 16 }, children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 14, marginBottom: 10 }, children: "\u754C\u9762\u6392\u7248\u98CE\u683C\uFF08\u4E09\u5957\u5E03\u5C40\u5171\u7528\u97F3\u4E50\u5E93\u4E0E\u8BBE\u7F6E\uFF09" }), e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }, children: [e.jsxs("button", { className: `btn ${N === "desktop" ? "btn-solid-active" : ""}`, style: { flexDirection: "column", alignItems: "flex-start", textAlign: "left", gap: 4, padding: "13px 14px", borderRadius: 14 }, onClick: () => c("desktop"), children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 7, fontWeight: 700, fontSize: 13.5 }, children: [e.jsx(Pc, { size: 16 }), e.jsx("span", { children: "\u684C\u9762\u7ECF\u5178\u7248" })] }), e.jsx("span", { style: { fontSize: 11.5, opacity: N === "desktop" ? 0.88 : 0.68, fontWeight: 500, lineHeight: 1.4 }, children: "\u684C\u9762\u7ECF\u5178\u6392\u7248 \xB7 \u5DE6\u4FA7\u5BFC\u822A\u680F + \u5E95\u90E8\u6DB2\u6001\u73BB\u7483\u64AD\u653E\u6761" })] }), e.jsxs("button", { className: `btn ${N === "ios_landscape" ? "btn-solid-active" : ""}`, style: { flexDirection: "column", alignItems: "flex-start", textAlign: "left", gap: 4, padding: "13px 14px", borderRadius: 14 }, onClick: () => c("ios_landscape"), children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 7, fontWeight: 700, fontSize: 13.5 }, children: [e.jsx(ld, { size: 16 }), e.jsx("span", { children: "Mac \u6A2A\u5C4F\u7ECF\u5178\u7248" })] }), e.jsx("span", { style: { fontSize: 11.5, opacity: N === "ios_landscape" ? 0.88 : 0.68, fontWeight: 500, lineHeight: 1.4 }, children: "iOS \u6A2A\u5C4F\u6392\u7248 \xB7 0.1.17 \u5E95\u90E8\u4E09\u7EC4\u80F6\u56CA + 3D \u5C01\u9762\u6D41" })] }), e.jsxs("button", { "data-layout-v2": true, className: `btn ${N === "mac_wide_v2" ? "btn-solid-active" : ""}`, style: { flexDirection: "column", alignItems: "flex-start", textAlign: "left", gap: 4, padding: "13px 14px", borderRadius: 14 }, onClick: () => c("mac_wide_v2"), children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 7, fontWeight: 700, fontSize: 13.5 }, children: [e.jsx(Kt, { size: 16 }), e.jsx("span", { children: "Mac \u6A2A\u5C4F\u65B0\u7248" })] }), e.jsx("span", { style: { fontSize: 11.5, opacity: N === "mac_wide_v2" ? 0.88 : 0.68, fontWeight: 500, lineHeight: 1.4 }, children: "\u9876\u680F\u4E3B\u5BFC\u822A\u4E0E\u5E38\u9A7B\u641C\u7D22 + \u72EC\u7ACB\u5E95\u90E8\u64AD\u653E\u680F" })] })] })] }), e.jsxs("div", { style: { borderTop: "1px solid var(--border)", paddingTop: 16 }, children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 14, marginBottom: 12 }, children: "\u4E3B\u9898\u8272" }), e.jsx(pp, { value: h, onChange: b })] })] })] }), e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", style: { fontSize: 13, marginBottom: 10 }, children: "\u4E3B\u754C\u9762\u58C1\u7EB8" }), e.jsxs("div", { style: { ...gt, display: "flex", flexDirection: "column", gap: 14 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }, children: [e.jsxs("div", { children: [e.jsxs("div", { style: { fontWeight: 700, fontSize: 14.5, display: "flex", alignItems: "center", gap: 8 }, children: [j === "video" ? e.jsx(fn, { size: 16, color: "var(--accent)" }) : e.jsx(Ds, { size: 16, color: "var(--accent)" }), e.jsx("span", { children: "\u81EA\u5B9A\u4E49\u56FE\u7247 / \u89C6\u9891\u58C1\u7EB8" }), j !== "none" && e.jsx("span", { style: { fontSize: 11, padding: "1px 7px", borderRadius: 99, background: "var(--accent-soft)", color: "var(--accent)" }, children: j === "video" ? "\u89C6\u9891 \xB7 GPU \u52A0\u901F" : "\u56FE\u7247" })] }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 3 }, children: wa ? `\u5F53\u524D\uFF1A${wa}` : "\u652F\u6301 JPG / PNG / WebP / MP4 / WebM\uFF0C\u4EC5\u4F5C\u7528\u4E8E\u8F6F\u4EF6\u4E3B\u754C\u9762" })] }), e.jsxs("div", { style: { display: "flex", gap: 8 }, children: [e.jsx("button", { className: "btn btn-primary", onClick: () => void E(), children: "\u9009\u62E9\u58C1\u7EB8" }), j !== "none" && e.jsx("button", { className: "btn", onClick: I, children: "\u6E05\u9664" })] })] }), j !== "none" && codaWpUrl && e.jsxs("div", { style: { borderRadius: 14, overflow: "hidden", border: "1px solid var(--border)", height: 110, position: "relative", background: "#0d0d12" }, children: [
      j === "video" ? e.jsx("video", { src: codaWpUrl, muted: true, loop: true, autoPlay: true, style: { width: "100%", height: "100%", objectFit: "cover", opacity: L / 100, filter: `blur(${D * 0.4}px)` } }) : e.jsx("img", { src: codaWpUrl, alt: "壁纸预览", style: { width: "100%", height: "100%", objectFit: "cover", opacity: L / 100, filter: `blur(${D * 0.4}px)` } }),
      e.jsx("div", { style: { position: "absolute", left: 10, bottom: 8, fontSize: 11.5, color: "#fff", textShadow: "0 1px 4px rgba(0,0,0,0.8)" }, children: "实时预览（如文字看不清，可降低显现度或提高模糊）" })
    ] }),
    j !== "none" && e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, borderTop: "1px solid var(--border)", paddingTop: 14 }, children: [e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 6 }, children: [e.jsx("span", { children: "\u58C1\u7EB8\u663E\u73B0\u5EA6" }), e.jsxs("span", { style: { color: "var(--text-sec)" }, children: [L, "%"] })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 10, max: 100, step: 1, value: L, onChange: (C) => n(Number(C.target.value)), style: { width: "100%" } })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 6 }, children: [e.jsx("span", { children: "\u67D4\u5316\u6A21\u7CCA" }), e.jsxs("span", { style: { color: "var(--text-sec)" }, children: [D, " px"] })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 0, max: 30, step: 1, value: D, onChange: (C) => i(Number(C.target.value)), style: { width: "100%" } })] })] })] })] }), e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", style: { fontSize: 13, marginBottom: 10 }, children: "\u64AD\u653E\u8BE6\u60C5\u9875\u80CC\u666F" }), e.jsxs("div", { style: { ...gt, display: "flex", flexDirection: "column", gap: 16 }, children: [e.jsxs("div", { children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 14, marginBottom: 10 }, children: "\u80CC\u666F\u4E3B\u9898" }), e.jsx("div", { style: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }, children: [["fluid", "\u6D41\u52A8\u5C01\u9762", "\u5C01\u9762\u5149\u5F71\u6D41\u52A8", Kt], ["heartbeat", "\u5C01\u9762\u5FC3\u8DF3\u5F8B\u52A8", "\u968F\u8282\u594F\u8109\u51B2\u8DF3\u52A8", Qr], ["minimal", "\u7B80\u7EA6\u6697\u5E55", "\u67D4\u548C\u7EAF\u8272\u6E10\u53D8", Oi]].map(([C, ke, _e, qt]) => {
    const Mt = je === C;
    return e.jsxs("button", { className: `btn ${Mt ? "btn-solid-active" : ""}`, style: { flexDirection: "column", alignItems: "flex-start", gap: 4, padding: "12px 14px", borderRadius: 14 }, onClick: () => Ne(C), children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6, fontWeight: 700, fontSize: 13.5 }, children: [e.jsx(qt, { size: 15 }), e.jsx("span", { children: ke })] }), e.jsx("span", { style: { fontSize: 11.5, opacity: Mt ? 0.88 : 0.68, fontWeight: 500 }, children: _e })] }, C);
  }) })] }), e.jsxs("div", { style: { borderTop: "1px solid var(--border)", paddingTop: 14, display: "flex", flexDirection: "column", gap: 14 }, children: [e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }, children: [e.jsx("span", { style: { fontWeight: 600 }, children: "\u4E13\u8F91\u80CC\u666F\u900F\u660E\u5EA6" }), e.jsx("span", { style: { color: "var(--text-sec)" }, children: pe === 0 ? "0% \u5168\u900F" : pe === 100 ? "100% \u5168\u4E0D\u900F" : `${pe}%` })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 0, max: 100, step: 1, value: pe, onChange: (C) => Re(Number(C.target.value)), style: { width: "100%" } })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }, children: [e.jsx("span", { style: { fontWeight: 600 }, children: "\u4E13\u8F91\u80CC\u666F\u6A21\u7CCA\u5EA6" }), e.jsx("span", { style: { color: "var(--text-sec)" }, children: Z === 0 ? "0% \u6E05\u6670" : `${Z}%` })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 0, max: 100, step: 1, value: Z, onChange: (C) => Pe(Number(C.target.value)), style: { width: "100%" } })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }, children: [e.jsx("span", { style: { fontWeight: 600 }, children: "\u5FC3\u8DF3\u8DF3\u52A8\u5E45\u5EA6" }), e.jsxs("span", { style: { color: "var(--text-sec)" }, children: [he, "%"] })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 0, max: 100, step: 1, value: he, onChange: (C) => Fe(Number(C.target.value)), style: { width: "100%" } })] }), e.jsxs("div", { style: { borderTop: "1px solid var(--border)", paddingTop: 14 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 13.5, marginBottom: 10 }, children: [e.jsx(qu, { size: 15, color: "var(--accent)" }), " \u5207\u6B4C\u5C01\u9762\u8FC7\u6E21\u52A8\u6548\uFF08\u7701\u7535\u6A21\u5F0F\u81EA\u52A8\u8DF3\u8FC7\uFF09"] }), e.jsx("div", { style: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }, children: [["default", "\u9ED8\u8BA4\u5207\u6362", "\u6700\u7701\u7535\u96F6\u989D\u5916\u6E32\u67D3"], ["ripple", "\u6C34\u6CE2\u7EB9", "\u67D4\u548C\u5C01\u9762\u6269\u6563\u6CE2\u7EB9"], ["ripple2", "\u6C34\u6CE2\u7EB9 2.0", "\u53EF\u8C03\u65F6\u957F\u632F\u5E45\u9891\u7387"]].map(([C, ke, _e]) => e.jsxs("button", { className: `btn ${oe === C ? "btn-solid-active" : ""}`, style: { flexDirection: "column", alignItems: "flex-start", textAlign: "left", gap: 3, padding: "10px 12px", borderRadius: 12 }, onClick: () => ie(C), children: [e.jsx("span", { style: { fontWeight: 700, fontSize: 13 }, children: ke }), e.jsx("span", { style: { fontSize: 11, opacity: 0.72 }, children: _e })] }, C)) }), oe === "ripple2" && e.jsxs("div", { style: { marginTop: 12, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }, children: [e.jsxs("div", { children: [e.jsxs("div", { style: { fontSize: 11.5, color: "var(--text-sec)", marginBottom: 4 }, children: ["\u65F6\u957F ", re, "ms"] }), e.jsx("input", { type: "range", className: "coda-slider", min: 500, max: 1800, step: 50, value: re, onChange: (C) => ce({ durationMs: Number(C.target.value) }), style: { width: "100%" } })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { fontSize: 11.5, color: "var(--text-sec)", marginBottom: 4 }, children: ["\u632F\u5E45 ", le] }), e.jsx("input", { type: "range", className: "coda-slider", min: 6, max: 40, step: 1, value: le, onChange: (C) => ce({ amplitude: Number(C.target.value) }), style: { width: "100%" } })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { fontSize: 11.5, color: "var(--text-sec)", marginBottom: 4 }, children: ["\u9891\u7387 ", Q] }), e.jsx("input", { type: "range", className: "coda-slider", min: 6, max: 36, step: 1, value: Q, onChange: (C) => ce({ frequency: Number(C.target.value) }), style: { width: "100%" } })] })] })] })] })] })] }), e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", style: { fontSize: 13, marginBottom: 10 }, children: "\u6B4C\u8BCD\u5B57\u4F53\u4E0E\u64AD\u653E\u9875\u529F\u80FD\u680F" }), e.jsxs("div", { style: { ...gt, display: "flex", flexDirection: "column", gap: 16 }, children: [e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 14 }, children: [e.jsx(Pu, { size: 16, color: "var(--accent)" }), " \u6B4C\u8BCD\u81EA\u5B9A\u4E49\u5B57\u4F53\uFF08\u540C\u6B65\u751F\u6548\u4E8E\u684C\u9762\u6B4C\u8BCD\uFF09"] }), e.jsxs("span", { style: { fontSize: 12, color: "var(--text-sec)" }, children: ["\u5F53\u524D\uFF1A", W || "\u7CFB\u7EDF\u9ED8\u8BA4"] })] }), e.jsxs("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [[["", "\u7CFB\u7EDF\u9ED8\u8BA4"], ["KaiTi", "\u6977\u4F53"], ["FangSong", "\u4EFF\u5B8B"], ["SimSun", "\u5B8B\u4F53"], ["Microsoft YaHei UI", "\u5FAE\u8F6F\u96C5\u9ED1"]].map(([C, ke]) => e.jsx("button", { className: `pill-chip ${O === C ? "active" : ""}`, onClick: () => void te(C, ke), children: ke }, ke)), e.jsx("button", { className: "btn", style: { padding: "6px 12px", fontSize: 12 }, onClick: () => void se(), children: "\u5BFC\u5165\u672C\u5730 .ttf / .otf\u2026" }), O && e.jsx("button", { className: "btn", style: { padding: "6px 10px", fontSize: 12 }, onClick: J, children: "\u6062\u590D\u9ED8\u8BA4" })] })] }), e.jsxs("div", { style: { borderTop: "1px solid var(--border)", paddingTop: 14, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }, children: [e.jsxs("div", { children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 14 }, children: "\u64AD\u653E\u9875\u5E95\u90E8\u529F\u80FD\u680F\u81EA\u5B9A\u4E49" }), e.jsxs("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: ["\u5F53\u524D\u5DF2\u542F\u7528 ", ne.length, " \u9879\u5C0F\u5DE5\u5177\uFF08\u9AD8\u6F6E\u3001MV\u3001\u97F3\u6548\u3001\u76F8\u4F3C\u8BD5\u542C\u3001\u6B4C\u8BCD\u5361\u7247\u3001A-B \u5FAA\u73AF\u7B49\uFF09"] })] }), e.jsxs("button", { className: "btn", onClick: () => _(true), "data-open-action-bar-customizer": true, children: [e.jsx(qs, { size: 14 }), " \u81EA\u5B9A\u4E49\u6392\u5E03\u2026"] })] })] })] })] }), We === "prefs" && e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 16, maxWidth: 680 }, children: [e.jsxs("div", { style: gt, children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 15, marginBottom: 10 }, children: "\u9ED8\u8BA4\u64AD\u653E\u97F3\u8D28" }), e.jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 8 }, children: wp.map((C) => e.jsx("button", { className: `pill-chip ${y === C.id ? "active" : ""}`, onClick: () => m(C.id), children: C.label }, C.id)) }), e.jsx("div", { style: { fontWeight: 700, fontSize: 14, margin: "14px 0 8px" }, children: "\u5168\u5C40\u64AD\u653E\u6E90\u6A21\u5F0F" }), e.jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 8 }, children: [["auto", "\u81EA\u52A8\u4F18\u9009"], ["official", "\u4EC5\u5B98\u65B9\u63D2\u4EF6"], ["custom", "\u4F18\u5148\u81EA\u5B9A\u4E49\u97F3\u6E90"]].map(([codaId, codaLabel]) => e.jsx("button", { className: `pill-chip ${codaAsm === codaId ? "active" : ""}`, onClick: () => codaSetAsm(codaId), children: codaLabel }, codaId)) })] }), e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", style: { fontSize: 13, marginBottom: 8 }, children: "AutoMix" }), e.jsxs("div", { className: "action-sheet-group", children: [e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default", padding: "14px 16px" }, children: [e.jsx(jc, { size: 20, color: "var(--accent)", style: { flexShrink: 0 } }), e.jsxs("div", { className: "action-sheet-title", children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 14.5 }, children: "AutoMix" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u8BA9\u6B4C\u66F2\u4E1D\u6ED1\u8854\u63A5\uFF0C\u8BA9\u542C\u611F\u66F4\u6D41\u7545" })] }), e.jsx("button", { className: `ios-switch ${Ce ? "on" : ""}`, onClick: () => H(!Ce) })] }), e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default", padding: "13px 16px", opacity: Ce ? 1 : 0.55 }, children: [e.jsx(qs, { size: 18, color: "var(--accent)", style: { flexShrink: 0 } }), e.jsxs("div", { className: "action-sheet-title", children: [e.jsx("div", { style: { fontWeight: 600, fontSize: 14 }, children: "\u81EA\u52A8\u8FC7\u6E21" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u53CC\u5361\u5EA7\u4EA4\u53C9\u6DE1\u5316\uFF0C\u81EA\u52A8\u8DF3\u8FC7\u5B89\u9759\u5C3E\u594F\u5E73\u6ED1\u8854\u63A5\u4E0B\u4E00\u9996" })] }), e.jsx("button", { className: `ios-switch ${nt ? "on" : ""}`, disabled: !Ce, onClick: () => ae(!nt) })] }), Ce && nt && e.jsxs("div", { style: { padding: "12px 16px 14px 46px", borderBottom: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 10 }, children: [e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 6 }, children: [e.jsx("span", { style: { fontWeight: 600 }, children: "\u8FC7\u6E21\u4EA4\u53C9\u65F6\u957F" }), e.jsxs("span", { style: { color: "var(--text-sec)" }, children: [Y, " \u79D2"] })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 3, max: 12, step: 1, value: Y, onChange: (C) => Ue(Number(C.target.value)), style: { width: "100%" } })] }), e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }, children: [e.jsx("span", { style: { fontSize: 12.5, fontWeight: 600 }, children: "\u8FC7\u6E21\u66F2\u7EBF" }), e.jsx("div", { style: { display: "flex", gap: 6 }, children: [["equalPower", "\u7B49\u529F\u7387"], ["smooth", "\u5E73\u6ED1"], ["linear", "\u7EBF\u6027"]].map(([C, ke]) => e.jsx("button", { className: `pill-chip ${qe === C ? "active" : ""}`, style: { padding: "4px 11px", fontSize: 12 }, onClick: () => Qe(C), children: ke }, C)) })] })] }), e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default", padding: "13px 16px", opacity: Ce ? 1 : 0.55 }, children: [e.jsx(Ts, { size: 18, color: "var(--accent)", style: { flexShrink: 0 } }), e.jsxs("div", { className: "action-sheet-title", children: [e.jsx("div", { style: { fontWeight: 600, fontSize: 14 }, children: "\u667A\u80FD\u987A\u5E8F" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u6309\u6B4C\u624B\u5206\u5E03\u4E0E\u66F2\u76EE\u8282\u594F\u672C\u5730\u667A\u80FD\u6392\u5E03\u540E\u7EED\u987A\u5E8F\uFF0C\u96F6\u989D\u5916\u6D41\u91CF\u6D88\u8017" })] }), e.jsx("button", { className: `ios-switch ${rt ? "on" : ""}`, disabled: !Ce, onClick: () => ge(!rt) })] }), e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default", padding: "13px 16px", opacity: Ce ? 1 : 0.55 }, children: [e.jsx(Xt, { size: 18, color: "var(--accent)", style: { flexShrink: 0 } }), e.jsxs("div", { className: "action-sheet-title", children: [e.jsx("div", { style: { fontWeight: 600, fontSize: 14 }, children: "\u54CD\u5EA6\u5747\u8861" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u81EA\u52A8\u5E73\u8861\u4E0D\u540C\u6B4C\u66F2\u4E0E\u97F3\u6E90\u4E4B\u95F4\u7684\u97F3\u91CF\u843D\u5DEE\uFF0C\u542C\u611F\u66F4\u67D4\u548C\u7A33\u5B9A" })] }), e.jsx("button", { className: `ios-switch ${ot ? "on" : ""}`, disabled: !Ce, onClick: () => ze(!ot) })] })] })] }), e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", style: { fontSize: 13, marginBottom: 8 }, children: "\u684C\u9762\u60AC\u6D6E\u6B4C\u8BCD\u8BBE\u7F6E" }), e.jsxs("div", { style: { ...gt, display: "flex", flexDirection: "column", gap: 15 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 12 }, children: [e.jsx(hs, { size: 19, color: "var(--accent)" }), e.jsxs("div", { children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 14.5 }, children: "\u5F00\u542F\u684C\u9762\u60AC\u6D6E\u6B4C\u8BCD" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u4E0E\u64AD\u653E\u9875\u540C\u6B3E\u9010\u5B57\u6837\u5F0F \xB7 \u62D6\u52A8\u8FB9\u7F18\u53EF\u81EA\u7531\u62C9\u957F\u5BBD\u8C03\u6574\u6574\u4F53\u5927\u5C0F" })] })] }), e.jsx("button", { className: `ios-switch ${Ie ? "on" : ""}`, onClick: () => void zn() })] }), e.jsxs("div", { style: { borderTop: "1px solid var(--border)", paddingTop: 14, display: "flex", flexDirection: "column", gap: 14 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }, children: [e.jsx("span", { style: { fontSize: 13, fontWeight: 600 }, children: "\u663E\u793A\u884C\u6570" }), e.jsxs("div", { style: { display: "flex", gap: 8 }, children: [e.jsx("button", { className: `pill-chip ${yt === 2 ? "active" : ""}`, onClick: () => es(2), children: "\u53CC\u884C\u663E\u793A\uFF08\u9ED8\u8BA4\uFF09" }), e.jsx("button", { className: `pill-chip ${yt === 1 ? "active" : ""}`, onClick: () => es(1), children: "\u5355\u884C\u663E\u793A" })] })] }), e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }, children: [e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 6 }, children: [e.jsx("span", { style: { fontWeight: 600 }, children: "\u57FA\u7840\u5B57\u53F7" }), e.jsxs("span", { style: { color: "var(--text-sec)" }, children: [Ks, " px"] })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 18, max: 54, step: 1, value: Ks, onChange: (C) => fi(Number(C.target.value)), style: { width: "100%" } })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 6 }, children: [e.jsx("span", { style: { fontWeight: 600 }, children: "\u6574\u4F53\u4E0D\u900F\u660E\u5EA6" }), e.jsxs("span", { style: { color: "var(--text-sec)" }, children: [An, "%"] })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 40, max: 100, step: 1, value: An, onChange: (C) => Ps(Number(C.target.value)), style: { width: "100%" } })] })] }), e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }, children: [e.jsx("span", { style: { fontSize: 13, fontWeight: 600 }, children: "\u9010\u5B57\u9AD8\u4EAE\u914D\u8272" }), e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [e.jsx("button", { className: `pill-chip ${Tn ? "active" : ""}`, style: { padding: "4px 11px", fontSize: 12 }, onClick: () => Qs(true), children: "\u8DDF\u968F\u4E3B\u9898\u8272" }), ["#ffffff", "#fa243c", "#38bdf8", "#fbbf24", "#34d399", "#c084fc"].map((C) => {
    const ke = !Tn && Nn.toLowerCase() === C;
    return e.jsx("button", { onClick: () => ts(C), title: C, style: { width: 24, height: 24, borderRadius: "50%", background: C, border: ke ? "2.5px solid var(--accent)" : "1.5px solid rgba(150,160,180,0.45)", boxShadow: ke ? "0 0 0 2px var(--bg-solid)" : "none", cursor: "pointer" } }, C);
  })] })] }), e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }, children: [e.jsx("span", { style: { fontSize: 13, fontWeight: 600 }, children: "\u53CC\u884C\u6A21\u5F0F\u4F18\u5148\u663E\u793A\u7FFB\u8BD1\u6B4C\u8BCD" }), e.jsx("button", { className: `ios-switch ${Pn ? "on" : ""}`, onClick: () => yi(!Pn) })] }), e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [e.jsx(Vc, { size: 15, color: "var(--text-sec)" }), e.jsx("span", { style: { fontSize: 13, fontWeight: 600 }, children: "\u9501\u5B9A\u684C\u9762\u6B4C\u8BCD\uFF08\u9F20\u6807\u7A7F\u900F\uFF09" })] }), e.jsx("button", { className: `ios-switch ${Je ? "on" : ""}`, onClick: () => void lt(!Je) })] }), e.jsx("div", { style: { display: "flex", justifyContent: "flex-end", paddingTop: 4 }, children: e.jsxs("button", { className: "btn", style: { padding: "6px 13px", fontSize: 12.5 }, onClick: () => void Ys(), children: [e.jsx(Rt, { size: 13 }), " \u91CD\u7F6E\u7A97\u53E3\u5927\u5C0F\u4E0E\u4F4D\u7F6E"] }) })] })] })] }), e.jsxs("div", { style: { ...gt, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }, children: [e.jsxs("div", { children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 14.5 }, children: "\u8F7B\u91CF\u7701\u7535\u6A21\u5F0F" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u5173\u95ED\u52A8\u6548\u4E0E\u5B9E\u65F6\u97F3\u6548\u4EE5\u964D\u4F4E\u529F\u8017" })] }), e.jsx("button", { className: `ios-switch ${ss ? "on" : ""}`, onClick: () => Ln(!ss) })] }), e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", style: { fontSize: 13, marginBottom: 8 }, children: "\u9AD8\u6E05 MV \u5F71\u9662\u3001\u9AD8\u6F6E\u5B9A\u4F4D\u4E0E\u8BBE\u5907\u4FDD\u62A4" }), e.jsxs("div", { className: "action-sheet-group", children: [e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default", padding: "13px 16px" }, children: [e.jsx(fn, { size: 18, color: "var(--accent)", style: { flexShrink: 0 } }), e.jsxs("div", { className: "action-sheet-title", children: [e.jsx("div", { style: { fontWeight: 600, fontSize: 14 }, children: "\u591A\u5E73\u53F0\u9AD8\u6E05 MV \u5168\u5E45\u5F71\u9662\uFF08\u9ED8\u8BA4\u5173\u95ED\u7701\u7535\uFF09" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u5F00\u542F\u540E\u53EF\u5728\u64AD\u653E\u9875\u6309\u9700\u52A0\u8F7D\u7F51\u6613\u4E91 / QQ / \u9177\u72D7\u9AD8\u6E05 MV\uFF1B\u5173\u95ED\u6216\u5207\u6B4C\u7ACB\u5373\u9500\u6BC1\u89C6\u9891\u96F6\u540E\u53F0\u5360\u7528" })] }), e.jsx("button", { className: `ios-switch ${P ? "on" : ""}`, onClick: () => k(!P), "data-mv-toggle": true })] }), P && e.jsxs(e.Fragment, { children: [e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default", padding: "11px 16px" }, children: [e.jsxs("div", { className: "action-sheet-title", children: [e.jsx("div", { style: { fontWeight: 600, fontSize: 13.5 }, children: "\u5207\u6B4C\u65F6\u81EA\u52A8\u8DDF\u968F\u64AD\u653E\u4E0B\u4E00\u9996 MV" }), e.jsx("div", { style: { fontSize: 11.5, color: "var(--text-sec)", marginTop: 2 }, children: "\u5F00\u542F\u540E MV \u64AD\u5B8C\u81EA\u52A8\u65E0\u7F1D\u8854\u63A5\u4E0B\u4E00\u9996 MV\uFF08\u65E0 MV \u65F6\u81EA\u52A8\u56DE\u5207\u6B4C\u8BCD\u7EED\u64AD\uFF09" })] }), e.jsx("button", { className: `ios-switch ${A ? "on" : ""}`, onClick: () => R(!A) })] }), e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default", padding: "11px 16px" }, children: [e.jsx("div", { className: "action-sheet-title", style: { fontWeight: 600, fontSize: 13.5 }, children: "\u9ED8\u8BA4 MV \u6E05\u6670\u5EA6" }), e.jsx("div", { style: { display: "flex", gap: 6 }, children: ["1080", "720", "480"].map((C) => e.jsxs("button", { className: `pill-chip ${F === C ? "active" : ""}`, style: { padding: "4px 10px", fontSize: 12 }, onClick: () => q(C), children: [C, "P"] }, C)) })] })] }), e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default", padding: "13px 16px" }, children: [e.jsx(ji, { size: 18, color: "var(--accent)", style: { flexShrink: 0 } }), e.jsxs("div", { className: "action-sheet-title", children: [e.jsx("div", { style: { fontWeight: 600, fontSize: 14 }, children: "\u4F18\u5148\u7B49\u5F85\u9AD8\u97F3\u8D28\u6E90\uFF08\u9632\u6B62\u4F4E\u7801\u7387\u62A2\u8DD1\uFF09" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u9009\u62E9\u65E0\u635F / Hi-Res \u65F6\u77ED\u6682\u7B49\u5F85\u9AD8\u7801\u7387\u6E90\u8FD4\u56DE\uFF0C\u907F\u514D 128k \u6162\u8D28\u6E90\u5148\u8FD4\u56DE\u62A2\u5360\u64AD\u653E" })] }), e.jsx("button", { className: `ios-switch ${w ? "on" : ""}`, onClick: () => S(!w) })] }), e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default", padding: "13px 16px", flexDirection: "column", alignItems: "stretch", gap: 10 }, children: [
      e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [
        e.jsx(Be, { size: 18, color: "var(--accent)", style: { flexShrink: 0 } }),
        e.jsxs("div", { children: [
          e.jsx("div", { style: { fontWeight: 600, fontSize: 14 }, children: "打开应用自动播放（三档可选）" }),
          e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: (codaAutoPlayOptions.find((x2) => x2.id === codaApMode) || codaAutoPlayOptions[0]).desc })
        ] })
      ] }),
      e.jsx("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, children: codaAutoPlayOptions.map((opt) => e.jsx("button", { className: `pill-chip ${codaApMode === opt.id ? "active" : ""}`, onClick: () => codaSetApMode(opt.id), children: opt.label }, opt.id)) })
    ] }),
    e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default", padding: "13px 16px" }, children: [
      e.jsx(jn, { size: 18, color: "var(--accent)", style: { flexShrink: 0 } }),
      e.jsxs("div", { className: "action-sheet-title", children: [
        e.jsx("div", { style: { fontWeight: 600, fontSize: 14 }, children: "崩溃 / 异常自动上报提醒" }),
        e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "检测到上次异常退出时提醒一键复制日志并提交 GitHub Issue（24 小时去重）" })
      ] }),
      e.jsx("button", { className: `ios-switch ${!codaCrashOff ? "on" : ""}`, onClick: () => { const nextOff = !codaCrashOff; codaSetCrashDisabled(nextOff); setCodaCrashOff(nextOff); Le(nextOff ? "已关闭崩溃自动上报提醒" : "已开启崩溃自动上报提醒"); } })
    ] }), e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default", padding: "13px 16px" }, children: [e.jsx(_s, { size: 18, color: "var(--accent)", style: { flexShrink: 0 } }), e.jsxs("div", { className: "action-sheet-title", children: [e.jsx("div", { style: { fontWeight: 600, fontSize: 14 }, children: "\u62D4\u8033\u673A / \u65AD\u5F00\u84DD\u7259\u81EA\u52A8\u6682\u505C\uFF08\u9ED8\u8BA4\u5173\u95ED\uFF09" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u76D1\u6D4B\u97F3\u9891\u8F93\u51FA\u8BBE\u5907\u65AD\u5F00\u65F6\u81EA\u52A8\u6682\u505C\uFF1B\u652F\u6301 15 \u5206\u949F\u5185\u63D2\u56DE\u81EA\u52A8\u7EED\u64AD\uFF08\u5C0A\u91CD\u624B\u52A8\u6682\u505C\uFF09" })] }), e.jsx("button", { className: `ios-switch ${me ? "on" : ""}`, onClick: () => de(!me) })] }), me && e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default", padding: "11px 16px" }, children: [e.jsx("div", { className: "action-sheet-title", children: e.jsx("div", { style: { fontWeight: 600, fontSize: 13.5 }, children: "15 \u5206\u949F\u5185\u91CD\u8FDE\u8033\u673A\u81EA\u52A8\u7EED\u64AD" }) }), e.jsx("button", { className: `ios-switch ${ye ? "on" : ""}`, onClick: () => K(!ye) })] }), e.jsxs("div", { style: { padding: "13px 16px", borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 10 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }, children: [e.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 600, fontSize: 14 }, children: [e.jsx(yn, { size: 16, color: "var(--accent)" }), " 4 \u5C42\u9AD8\u6F6E\u5B9A\u4F4D \xB7 \u8FDB\u5EA6\u6761\u9AD8\u4EAE\u4E0E\u901F\u542C\u65F6\u957F"] }), e.jsxs("span", { style: { fontSize: 12, color: "var(--text-sec)" }, children: ["\u9ED8\u8BA4 ", X, " \u79D2"] })] }), e.jsxs("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, children: [[["red", "\u7ECF\u5178\u7EA2"], ["subtle", "\u4F4E\u8C03\u7070\u767D"], ["dot", "\u4EC5\u8D77\u8DF3\u70B9"], ["hidden", "\u9690\u85CF"]].map(([C, ke]) => e.jsx("button", { className: `pill-chip ${$ === C ? "active" : ""}`, style: { fontSize: 12, padding: "4px 10px" }, onClick: () => V(C), children: ke }, C)), e.jsxs("button", { className: `pill-chip ${U === "all" ? "active" : ""}`, style: { fontSize: 12, padding: "4px 10px", marginLeft: "auto" }, onClick: () => ee(U === "all" ? "discover" : "all"), children: ["\u8303\u56F4\uFF1A", U === "all" ? "\u5168\u90E8\u751F\u6548" : "\u4EC5\u63A8\u8350\u63A2\u7D22"] })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 10, max: 180, step: 5, value: X, onChange: (C) => B(Number(C.target.value)), style: { width: "100%" } })] })] })] }), e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", style: { fontSize: 13, marginBottom: 8 }, children: "\u64AD\u653E\u8FC7\u6E21\u3001\u4E91\u76D8\u4E0E\u9010\u5B57\u6B4C\u8BCD" }), e.jsxs("div", { className: "action-sheet-group", children: [e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default", padding: "13px 16px" }, children: [e.jsx(ji, { size: 18, color: "var(--accent)", style: { flexShrink: 0 } }), e.jsxs("div", { className: "action-sheet-title", children: [e.jsx("div", { style: { fontWeight: 600, fontSize: 14 }, children: "\u8D77\u64AD\u4E0E\u5207\u6B4C\u77ED\u6DE1\u5165" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u666E\u901A\u8D77\u64AD\u4E0E\u5207\u6B4C\u5E94\u7528\u7EA6 24ms \u5E73\u6ED1\u6DE1\u5165\uFF0C\u51CF\u5C11\u5207\u6B4C\u7206\u97F3\uFF08\u4E0D\u4E0E AutoMix \u53E0\u52A0\uFF09" })] }), e.jsx("button", { className: `ios-switch ${Xs ? "on" : ""}`, onClick: () => In(!Xs) })] }), e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default", padding: "13px 16px" }, children: [e.jsx(ci, { size: 18, color: "var(--accent)", style: { flexShrink: 0 } }), e.jsxs("div", { className: "action-sheet-title", children: [e.jsx("div", { style: { fontWeight: 600, fontSize: 14 }, children: "\u4E91\u76D8\u4EC5\u64AD\u4E0A\u4F20\u539F\u6587\u4EF6" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u9ED8\u8BA4\u4E91\u76D8\u4F18\u5148\u64AD\u653E\u539F\u6587\u4EF6\uFF1B\u5F00\u542F\u540E\u82E5\u539F\u6587\u4EF6\u6682\u4E0D\u53EF\u7528\uFF0C\u4E0D\u81EA\u52A8\u56DE\u843D\u5230\u5E73\u53F0\u66F2\u5E93\u7248\u672C" })] }), e.jsx("button", { className: `ios-switch ${Js ? "on" : ""}`, onClick: () => ys(!Js) })] }), e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default", padding: "13px 16px" }, children: [e.jsx(Kt, { size: 18, color: "var(--accent)", style: { flexShrink: 0 } }), e.jsxs("div", { className: "action-sheet-title", children: [e.jsx("div", { style: { fontWeight: 600, fontSize: 14 }, children: "\u9010\u5B57\u6B4C\u8BCD\u589E\u5F3A\u5149\u6655\u4E0E\u4F59\u5149" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u5149\u6655\u534A\u5F84\u968F\u5B57\u53F7\u81EA\u9002\u5E94\u7F29\u653E\uFF0C\u5531\u5B8C\u97F3\u8282\u67D4\u548C\u4F59\u5149\u9000\u573A\uFF08\u7701\u7535\u6A21\u5F0F\u81EA\u52A8\u7B80\u5316\uFF09" })] }), e.jsx("button", { className: `ios-switch ${Zs ? "on" : ""}`, onClick: () => xi(!Zs) })] })] })] }), e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", style: { fontSize: 13, marginBottom: 8 }, children: "\u4E0B\u8F7D\u97F3\u4E50\u6807\u7B7E\uFF08H1\uFF09" }), e.jsxs("div", { style: { ...gt, display: "flex", flexDirection: "column", gap: 14 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [e.jsx(ia, { size: 18, color: "var(--accent)" }), e.jsxs("div", { children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 14 }, children: "\u65B0\u4E0B\u8F7D\u81EA\u52A8\u5199\u5165\u5B8C\u6574\u6807\u7B7E" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u81EA\u52A8\u5199\u5165\u5C01\u9762\u3001\u6B4C\u8BCD\u3001\u5E74\u4EFD\u3001\u66F2\u76EE\u53F7\u3001\u4F5C\u8BCD\u4F5C\u66F2\u3001ISRC\uFF08MP3 / FLAC / M4A \u539F\u5B50\u6821\u9A8C\uFF0C\u88F8 AAC \u5199\u5165 .lrc\uFF09" })] })] }), e.jsx("button", { className: `ios-switch ${_t ? "on" : ""}`, onClick: () => $n(!_t) })] }), e.jsxs("div", { style: { borderTop: "1px solid var(--border)", paddingTop: 12, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }, children: [e.jsx("div", { style: { fontSize: 12.5, color: "var(--text-sec)" }, children: "\u5386\u53F2\u4E0B\u8F7D\u6587\u4EF6\u6309\u9700\u624B\u52A8\u626B\u63CF\u8865\u5199\uFF0C\u81EA\u52A8\u4FDD\u62A4\u5916\u90E8\u4FEE\u6539\u8FC7\u7684\u6587\u4EF6\u5E76\u652F\u6301 .bak \u5907\u4EFD" }), e.jsx("button", { className: "btn", onClick: () => Bn(true), children: "\u626B\u63CF\u5E76\u8865\u5199\u5386\u53F2\u6807\u7B7E\u2026" })] })] })] }), e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", style: { fontSize: 13, marginBottom: 8 }, children: "Cover Flow \u52A8\u6001\u5C01\u9762\uFF08H2 \xB7 \u9ED8\u8BA4\u5173\u95ED\uFF09" }), e.jsxs("div", { style: { ...gt, display: "flex", flexDirection: "column", gap: 12 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }, children: [e.jsxs("div", { children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 14 }, children: "\u542F\u7528\u52A8\u6001\u5C01\u9762" }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u6BCF\u4E2A\u52A8\u6001\u5C01\u9762\u7EA6 10 MB \u6D41\u91CF\uFF0C\u4EC5\u4E0B\u8F7D\u4E00\u6B21\uFF1B\u5339\u914D\u4E0D\u5230\u65F6\u81EA\u52A8\u663E\u793A\u9759\u6001\u5C01\u9762" })] }), e.jsx("button", { className: `ios-switch ${ht.enabled ? "on" : ""}`, onClick: () => Ee({ enabled: !ht.enabled }) })] }), ht.enabled && e.jsxs("div", { style: { borderTop: "1px solid var(--border)", paddingTop: 12, display: "flex", flexDirection: "column", gap: 10 }, children: [[["centerOnly", "\u4EC5\u64AD\u653E\u5C45\u4E2D\u5C01\u9762"], ["pauseOnFastScroll", "\u5FEB\u901F\u6EDA\u52A8\u65F6\u6682\u505C"], ["pauseInBackground", "\u540E\u53F0\u6682\u505C"], ["pauseInPowerSave", "\u7701\u7535\u6A21\u5F0F\u6682\u505C"], ["pauseDuringYouTube", "YouTube \u89C6\u9891\u64AD\u653E\u65F6\u6682\u505C"]].map(([C, ke]) => e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [e.jsx("span", { style: { fontSize: 13 }, children: ke }), e.jsx("button", { className: `ios-switch ${ht[C] ? "on" : ""}`, onClick: () => Ee({ [C]: !ht[C] }) })] }, C)), e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, paddingTop: 4 }, children: [e.jsx("span", { style: { fontSize: 13, fontWeight: 600 }, children: "\u7F51\u7EDC\u4F7F\u7528\u7B56\u7565" }), e.jsxs("select", { className: "coda-input", style: { width: 220, padding: "6px 10px", fontSize: 12.5 }, value: ht.networkPolicy, onChange: (C) => Ee({ networkPolicy: C.target.value }), children: [e.jsx("option", { value: "off", children: "\u5173\u95ED\u8054\u7F51" }), e.jsx("option", { value: "cache_only", children: "\u4EC5\u4F7F\u7528\u672C\u5730\u7F13\u5B58" }), e.jsx("option", { value: "unrestricted_only", children: "\u4EC5\u4E0D\u9650\u6D41\u91CF\u7F51\u7EDC\uFF08\u63A8\u8350\uFF09" }), e.jsx("option", { value: "always", children: "\u5141\u8BB8\u8054\u7F51\uFF08\u542B\u8BA1\u8D39\u7F51\u7EDC\uFF09" })] })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 4 }, children: [e.jsx("span", { children: "\u78C1\u76D8\u7F13\u5B58\u4E0A\u9650" }), e.jsxs("span", { style: { color: "var(--text-sec)" }, children: [ht.maxCacheMB, " MB"] })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 100, max: 2048, step: 50, value: ht.maxCacheMB, onChange: (C) => Ee({ maxCacheMB: Number(C.target.value) }), style: { width: "100%" } })] }), e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12, color: "var(--text-sec)" }, children: [e.jsxs("span", { children: ["\u5F53\u524D\u7F51\u7EDC\uFF1A", (z == null ? void 0 : z.networkCost) === "unrestricted" ? "\u4E0D\u9650\u6D41\u91CF" : (z == null ? void 0 : z.networkCost) === "metered" ? "\u6309\u6D41\u91CF\u8BA1\u8D39" : (z == null ? void 0 : z.networkCost) === "roaming" ? "\u6F2B\u6E38\u7F51\u7EDC" : "\u672A\u77E5\uFF08\u4FDD\u5B88\u4EC5\u8BFB\u7F13\u5B58\uFF09", " \xB7 ", "\u5DF2\u7F13\u5B58 ", (z == null ? void 0 : z.count) || 0, " \u4E2A\uFF08", (((z == null ? void 0 : z.bytes) || 0) / (1024 * 1024)).toFixed(1), " MB\uFF09"] }), e.jsx("button", { className: "btn", onClick: async () => {
    var C, ke;
    await ((ke = (C = window.codaAPI) == null ? void 0 : C.clearMotionCoverCache) == null ? void 0 : ke.call(C)), Le("\u5DF2\u6E05\u7A7A\u52A8\u6001\u5C01\u9762\u7F13\u5B58"), Me();
  }, children: "\u6E05\u7406\u7F13\u5B58" })] })] })] })] }), e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", style: { fontSize: 13, marginBottom: 8 }, children: "\u66F2\u5E93\u6570\u636E\u5E93\u7D22\u5F15\u4E0E\u64AD\u653E\u533A\u95F4\u7F13\u5B58\uFF08H3 / H4\uFF09" }), e.jsxs("div", { style: { ...gt, display: "flex", flexDirection: "column", gap: 14 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [e.jsx(_l, { size: 18, color: "var(--accent)" }), e.jsxs("div", { children: [e.jsxs("div", { style: { fontWeight: 700, fontSize: 14 }, children: ["\u66F2\u5E93\u7D22\u5F15\u5F15\u64CE\uFF1A", ((Ma = et == null ? void 0 : et.db) == null ? void 0 : Ma.engine) === "sqlite" ? "SQLite WAL\uFF08\u517C\u5BB9 0.1.17 JSON \u56DE\u9000\uFF09" : "JSON \u7D22\u5F15"] }), e.jsxs("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: ["\u5DF2\u7D22\u5F15\u6587\u4EF6 ", ((Ca = et == null ? void 0 : et.db) == null ? void 0 : Ca.mediaCount) || 0, " \u6761 \xB7 \u6D41\u8F6C\u8BB0\u5F55 ", ((Na = et == null ? void 0 : et.db) == null ? void 0 : Na.transferCount) || 0, " \u6761 \xB7 \u7D22\u5F15\u5927\u5C0F ", ((((Ta = et == null ? void 0 : et.db) == null ? void 0 : Ta.dbBytes) || 0) / 1024).toFixed(1), " KB"] })] })] }), e.jsxs("button", { className: "btn", onClick: () => void Me(), children: [e.jsx(st, { size: 13 }), " \u5237\u65B0"] })] }), e.jsxs("div", { style: { borderTop: "1px solid var(--border)", paddingTop: 12, display: "flex", flexDirection: "column", gap: 10 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [e.jsx(hc, { size: 18, color: "var(--accent)" }), e.jsxs("div", { children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 14 }, children: "\u5728\u7EBF\u97F3\u9891\u533A\u95F4\u7F13\u5B58\uFF08\u62D6\u52A8\u4E0E\u91CD\u64AD\u514D\u91CD\u590D\u62C9\u53D6\uFF09" }), e.jsxs("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: ["\u5DF2\u7F13\u5B58 ", ((Pa = et == null ? void 0 : et.playbackCache) == null ? void 0 : Pa.entries) || 0, " \u9996 \xB7 \u5360\u7528 ", ((((Aa = et == null ? void 0 : et.playbackCache) == null ? void 0 : Aa.bytes) || 0) / (1024 * 1024)).toFixed(1), " MB / ", en, " MB\uFF08\u4E0D\u542B YouTube \u5B98\u65B9\u64AD\u653E\u5668\uFF09"] })] })] }), e.jsx("button", { className: `ios-switch ${xs ? "on" : ""}`, onClick: () => void tn(!xs, en) })] }), e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 12 }, children: [e.jsx("input", { type: "range", className: "coda-slider", min: 128, max: 2048, step: 64, value: en, onChange: (C) => void tn(xs, Number(C.target.value)), style: { flex: 1 } }), e.jsx("button", { className: "btn", onClick: async () => {
    var C, ke;
    await ((ke = (C = window.codaAPI) == null ? void 0 : C.clearPlaybackCache) == null ? void 0 : ke.call(C)), Le("\u5DF2\u6E05\u7A7A\u64AD\u653E\u533A\u95F4\u7F13\u5B58"), Me();
  }, children: "\u6E05\u7A7A\u7F13\u5B58" })] })] })] })] }), e.jsx(StorageDirsCard, { onToast: Le }), e.jsxs("div", { style: { ...gt, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }, children: [e.jsxs("div", { children: [e.jsxs("div", { style: { fontWeight: 700, fontSize: 14.5 }, children: ["\u5355\u66F2\u6307\u5B9A\u97F3\u6E90\u8BB0\u5F55\uFF08", Sa, " \u9996\uFF09"] }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: "\u5355\u66F2\u624B\u52A8\u6362\u6E90\u540E\u81EA\u52A8\u8BB0\u5FC6" })] }), e.jsx("button", { className: "btn", disabled: Sa === 0, onClick: g, children: "\u6E05\u7A7A\u8BB0\u5F55" })] })] }), We === "sync" && e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: [
    e.jsxs("div", { style: { ...gt, display: "flex", flexDirection: "column", gap: 12 }, children: [
      e.jsxs("div", { children: [
        e.jsx("div", { style: { fontWeight: 800, fontSize: 15.5 }, children: "本地同步与一键备份（免重登账号）" }),
        e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 4, lineHeight: 1.55 }, children: "如果不想换机或重装后重新登录账号，可直接把本机数据导出为本地备份文件，再在新装的 App 里点击「导入本地数据」即可一键恢复全部账号登录、设置、歌单、听歌记录与自定义壁纸，无需重登账号（也兼容导入 Apple 端 .codabackup 中的账号）。" })
      ] }),
      e.jsxs("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
        e.jsx("button", { className: "btn btn-primary", onClick: () => {
          try {
            const st = d.getState();
            const arch = codaBuildBackup(st, { appVersion: APP_VERSION });
            const blob = new Blob([JSON.stringify(arch, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a2 = document.createElement("a");
            a2.href = url;
            a2.download = "Coda-LocalBackup-" + new Date().toISOString().slice(0, 10) + ".codabackup";
            document.body.appendChild(a2);
            a2.click();
            a2.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            Le("已导出本地备份：" + codaSummarizeBackup(arch));
          } catch (err) { Le("导出失败：" + ((err && err.message) || err)); }
        }, children: "导出本地备份（.codabackup）" }),
        e.jsx("button", { className: "btn", onClick: () => {
          const inp = document.createElement("input");
          inp.type = "file";
          inp.accept = ".codabackup,.json,application/json";
          inp.onchange = async () => {
            const file = inp.files && inp.files[0];
            if (!file) return;
            try {
              const text = await file.text();
              const parsed = codaParseBackup(text);
              const st = d.getState();
              const mergedAccounts = { ...(st.accounts || {}), ...(parsed.accounts || {}) };
              const nextPatch = { accounts: mergedAccounts };
              if (parsed.localPlaylists.length) nextPatch.localPlaylists = parsed.localPlaylists;
              if (parsed.likedTracks.length) nextPatch.likedTracks = parsed.likedTracks;
              if (parsed.playHistory.length) nextPatch.playHistory = parsed.playHistory;
              if (Object.keys(parsed.importedPlayHistory).length) nextPatch.importedPlayHistory = { ...(st.importedPlayHistory || {}), ...parsed.importedPlayHistory };
              if (parsed.pluginRepos.length) nextPatch.pluginRepos = Array.from(new Set([...(st.pluginRepos || []), ...parsed.pluginRepos]));
              const setObj = parsed.settings || {};
              const allowedKeys = ["activeSourceId","desiredQuality","audioSourceMode","preferSpatialAudio","powerSaveMode","layoutMode","themeMode","accentColor","wallpaperPath","wallpaperKind","wallpaperUrl","wallpaperOpacity","wallpaperBlur","nowPlayingBgStyle","nowPlayingBgOpacity","nowPlayingBgBlur","autoPlayMode","autoResumeOnLaunch","preferHighQualityWait","mvEnabled","mvAutoFollowNext","mvPreferredQuality","automixEnabled","automixAutoTransition","automixSmartOrder","automixLoudnessNorm","automixCrossfadeSec","automixFadeCurve","chorusHighlightStyle","chorusSurfDurationSec","chorusSurfScope","roamingConfig","customLyricFontFamily","customLyricFontName","lyricsFontScale","playerActionBarItems","headphoneAutoPause","headphoneAutoResume"];
              const appliedSet = {};
              for (const k of allowedKeys) { if (setObj[k] !== undefined) appliedSet[k] = setObj[k]; }
              d.setState({ ...nextPatch, ...appliedSet });
              if (window.codaAPI && window.codaAPI.patchStorage) {
                window.codaAPI.patchStorage({ ...nextPatch, settings: { ...(setObj || {}) } });
              }
              Le("已恢复：" + codaSummarizeBackup(parsed));
            } catch (err) { Le("导入失败：" + ((err && err.message) || err)); }
          };
          inp.click();
        }, children: "导入本地数据（.codabackup / .json）" })
      ] })
    ] }),
    e.jsx(ja, { embedded: true })
  ] })] })] }), e.jsx(kp, { open: vi, onClose: () => {
    Bn(false), Me();
  } })] });
}, It = 12;
function Ei(t, s) {
  const a = s / 8e3, o = Math.floor(t.length / a), u = new Float32Array(o);
  for (let f = 0; f < o; f++) {
    const y = f * a, m = Math.trunc(y);
    if (m < 0 || m >= t.length) break;
    const x = Math.fround(y - m);
    x === 0 || m + 1 >= t.length ? u[f] = Math.fround(t[m]) : u[f] = Math.fround(Math.fround(t[m] * Math.fround(1 - x)) + Math.fround(t[m + 1] * x));
  }
  return u;
}
function yo(t, s) {
  const a = new Float32Array(s);
  let o = 0;
  for (const u of t) a.set(u, o), o += u.length;
  return a;
}
const Sr = () => {
  const t = d((A) => A.playTrack), s = d((A) => A.activeSources), a = d((A) => A.recognitionHistory), o = d((A) => A.addRecognitionHistory), u = d((A) => A.toast), [f, y] = M.useState("system"), [m, x] = M.useState("\u70B9\u51FB\u4E0A\u65B9\u6309\u94AE\u5F00\u59CB\u542C\u6B4C\u8BC6\u66F2\uFF08\u652F\u6301 12 \u79D2\u7CFB\u7EDF\u5185\u5F55\u4E0E\u9EA6\u514B\u98CE\u8BC6\u66F2\uFF09"), [g, p] = M.useState(false), [v, N] = M.useState(0), [c, h] = M.useState(0), [b, T] = M.useState(0), [j, L] = M.useState([]), [D, E] = M.useState(""), [I, n] = M.useState([]), i = M.useRef(null), l = M.useRef(0);
  M.useEffect(() => () => {
    var A;
    l.current += 1, (A = i.current) == null || A.call(i);
  }, []);
  const r = (A) => {
    const R = A.map((F) => ({ id: String(F.id), source: F.source || "netease", title: F.title, artists: F.artists, album: F.album, coverUrl: F.coverUrl, durationMs: F.durationMs }));
    return L(R), x(`\u8BC6\u522B\u6210\u529F\uFF01\u627E\u5230 ${R.length} \u9996\u5339\u914D\u6B4C\u66F2`), o({ id: `rec_${Date.now()}`, title: R[0].title, artists: R[0].artists, album: R[0].album || "", coverUrl: R[0].coverUrl, source: R[0].source, songId: R[0].id, recognizedAt: Date.now() }), R;
  }, w = async (A, R, F) => {
    var q;
    x("\u6B63\u5728\u63D0\u53D6\u58F0\u7EB9\u5E76\u68C0\u7D22\u66F2\u5E93\u2026");
    try {
      const $ = await window.codaAPI.recognizePCM8k(Array.from(A), R);
      return F !== l.current ? false : ((q = $ == null ? void 0 : $.hits) == null ? void 0 : q.length) > 0 ? (r($.hits), true) : (L([]), x(($ == null ? void 0 : $.message) || "\u6682\u672A\u5339\u914D\u5230\u6B64\u7247\u6BB5\uFF0C\u53EF\u8C03\u5927\u97F3\u91CF\u91CD\u8BD5\u6216\u5728\u4E0B\u65B9\u8F93\u5165\u6B4C\u8BCD\u641C\u7D22"), false);
    } catch ($) {
      return F !== l.current || x(`\u8BC6\u66F2\u8BF7\u6C42\u5931\u8D25\uFF1A${($ == null ? void 0 : $.message) || $}`), false;
    }
  }, S = async (A) => {
    const R = ++l.current;
    y(A), L([]), p(true), N(0), h(0), T(0), x(A === "system" ? `\u6B63\u5728\u91C7\u96C6 Windows \u7CFB\u7EDF\u58F0\u97F3\uFF080 / ${It} \u79D2\uFF09\u2026` : `\u6B63\u5728\u901A\u8FC7\u9EA6\u514B\u98CE\u6536\u97F3\uFF080 / ${It} \u79D2\uFF09\u2026`);
    let F, q;
    try {
      let $;
      if (A === "system" ? $ = await navigator.mediaDevices.getDisplayMedia({ audio: true, video: true }) : $ = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }), F = $, R !== l.current) {
        $.getTracks().forEach((oe) => oe.stop());
        return;
      }
      const V = $.getAudioTracks();
      if (V.length === 0) throw $.getTracks().forEach((oe) => oe.stop()), new Error("\u672A\u91C7\u96C6\u5230\u97F3\u9891\u8F68\u9053\uFF0C\u8BF7\u786E\u8BA4\u7535\u8111\u6B63\u5728\u64AD\u653E\u58F0\u97F3\u6216\u9EA6\u514B\u98CE\u5DF2\u8FDE\u63A5");
      const X = q = new AudioContext();
      if (X.state === "suspended" && await X.resume().catch(() => {
      }), R !== l.current) {
        $.getTracks().forEach((oe) => oe.stop()), await X.close().catch(() => {
        });
        return;
      }
      const B = X.sampleRate, U = X.createMediaStreamSource(new MediaStream(V)), ee = X.createScriptProcessor(4096, 2, 1), O = X.createGain();
      O.gain.value = 0;
      const W = [];
      let te = 0;
      const se = Math.round(B * It);
      let J = false, ne = false, _ = false, me = false;
      const de = () => {
        ee.onaudioprocess = null;
        try {
          U.disconnect();
        } catch {
        }
        try {
          ee.disconnect();
        } catch {
        }
        try {
          O.disconnect();
        } catch {
        }
        $.getTracks().forEach((oe) => oe.stop()), X.close().catch(() => {
        }), i.current = null, p(false), T(0);
      }, ye = async (oe = false) => {
        if (J || (J = true, de(), oe || R !== l.current)) return;
        const ie = yo(W, te);
        let re = 0;
        for (let Q = 0; Q < ie.length; Q += 16) re = Math.max(re, Math.abs(ie[Q]));
        if (re < 15e-4) {
          x("\u672A\u68C0\u6D4B\u5230\u6709\u6548\u58F0\u97F3\u4FE1\u53F7\uFF08\u97F3\u91CF\u8FC7\u4F4E\u6216\u9759\u97F3\uFF09\uFF0C\u8BF7\u786E\u8BA4\u6B63\u5728\u64AD\u653E\u97F3\u4E50\u540E\u91CD\u8BD5");
          return;
        }
        const le = Ei(ie, B);
        await w(le, te / B, R);
      }, K = (oe) => {
        if (J || ne) return;
        const ie = yo(W, te);
        let re = 0;
        for (let Q = 0; Q < ie.length; Q += 32) re = Math.max(re, Math.abs(ie[Q]));
        if (re < 2e-3) return;
        ne = true;
        const le = Ei(ie, B);
        window.codaAPI.recognizePCM8k(Array.from(le), oe).then((Q) => {
          var ce;
          ne = false, !(J || R !== l.current) && ((ce = Q == null ? void 0 : Q.hits) == null ? void 0 : ce.length) > 0 && (r(Q.hits), ye(true));
        }).catch(() => {
          ne = false;
        });
      };
      i.current = () => {
        J || (te >= B * 3 ? ye(false) : (J = true, de(), x("\u5DF2\u53D6\u6D88\u8BC6\u66F2")));
      }, ee.onaudioprocess = (oe) => {
        if (J) return;
        const ie = oe.inputBuffer.getChannelData(0), re = oe.inputBuffer.numberOfChannels > 1 ? oe.inputBuffer.getChannelData(1) : null, le = new Float32Array(ie.length);
        let Q = 0;
        if (re) for (let xe = 0; xe < ie.length; xe++) {
          const Se = (ie[xe] + re[xe]) * 0.5;
          le[xe] = Se, Q += Se * Se;
        }
        else for (let xe = 0; xe < ie.length; xe++) {
          const Se = ie[xe];
          le[xe] = Se, Q += Se * Se;
        }
        W.push(le), te += le.length;
        const ce = Math.sqrt(Q / le.length);
        T(Math.min(100, Math.round(Math.pow(ce * 5.2, 0.72) * 100)));
        const ue = te / B;
        h(Math.min(It, ue)), N(Math.min(100, Math.round(te / se * 100))), x(A === "system" ? `\u6B63\u5728\u91C7\u96C6 Windows \u7CFB\u7EDF\u58F0\u97F3\uFF08${Math.min(It, Math.floor(ue))} / ${It} \u79D2\uFF09\u2026` : `\u6B63\u5728\u901A\u8FC7\u9EA6\u514B\u98CE\u6536\u97F3\uFF08${Math.min(It, Math.floor(ue))} / ${It} \u79D2\uFF09\u2026`), !_ && ue >= 6 ? (_ = true, K(6)) : !me && ue >= 9 && (me = true, K(9)), te >= se && ye(false);
      }, U.connect(ee), ee.connect(O), O.connect(X.destination);
    } catch ($) {
      if (F == null || F.getTracks().forEach((V) => V.stop()), q == null || q.close().catch(() => {
      }), R !== l.current) return;
      i.current = null, p(false), T(0), x(`\u91C7\u96C6\u5931\u8D25\uFF1A${($ == null ? void 0 : $.message) || $}`);
    }
  }, P = async () => {
    var F;
    const A = await ((F = window.codaAPI) == null ? void 0 : F.pickAudioFile());
    if (!A) return;
    const R = ++l.current;
    L([]), x(`\u6B63\u5728\u89E3\u7801\u300C${A.name}\u300D\u63D0\u53D6\u58F0\u7EB9\u2026`);
    try {
      const $ = await (await fetch(A.proxyUrl)).arrayBuffer(), V = new AudioContext(), X = await V.decodeAudioData($).finally(() => V.close().catch(() => {
      }));
      if (R !== l.current) return;
      const B = X.sampleRate, U = X.getChannelData(0), ee = X.numberOfChannels > 1 ? X.getChannelData(1) : null, O = U.length / B, W = [];
      O > 20 ? (W.push(8), W.push(Math.min(Math.max(20, Math.floor(O * 0.38)), Math.max(0, O - 12)))) : W.push(0);
      for (let te = 0; te < W.length; te++) {
        const se = Math.floor(W[te] * B), J = Math.min(U.length, se + Math.floor(B * It)), ne = U.slice(se, J);
        if (ee) for (let de = 0; de < ne.length; de++) ne[de] = (ne[de] + ee[se + de]) * 0.5;
        const _ = Ei(ne, B);
        if (await w(_, ne.length / B, R) || R !== l.current) return;
        te + 1 < W.length && x("\u9996\u6BB5\u672A\u547D\u4E2D\uFF0C\u6B63\u5728\u68C0\u7D22\u526F\u6B4C\u7247\u6BB5\u2026");
      }
    } catch (q) {
      x(`\u6587\u4EF6\u89E3\u7801\u5931\u8D25\uFF1A${(q == null ? void 0 : q.message) || q}`);
    }
  }, k = async () => {
    const A = D.trim();
    if (!A) return;
    const R = [];
    for (const F of s.slice(0, 4)) try {
      const q = await window.codaAPI.invokePlugin(F.id, "search@1", "searchSongs", [A, 5, 0]);
      for (const $ of (q == null ? void 0 : q.items) || []) R.push($e($, F.id));
    } catch {
    }
    n(R), R.length === 0 && u("\u672A\u641C\u5230\u5339\u914D\u6B4C\u8BCD\u7684\u6B4C\u66F2");
  };
  return e.jsxs("div", { style: { maxWidth: 840, margin: "0 auto" }, children: [e.jsx("div", { className: "page-title", children: e.jsx("span", { children: "\u542C\u6B4C\u8BC6\u66F2 \xB7 Studio" }) }), e.jsxs("div", { style: { background: "var(--surface)", backgroundImage: "var(--glass-sheen)", backdropFilter: "var(--glass-filter)", WebkitBackdropFilter: "var(--glass-filter)", border: "1px solid var(--glass-border)", boxShadow: "var(--glass-rim), var(--shadow)", borderRadius: 26, padding: 28, textAlign: "center", marginBottom: 22 }, children: [e.jsx("div", { onClick: () => {
    var A;
    return g ? (A = i.current) == null ? void 0 : A.call(i) : void S(f);
  }, style: { width: 112, height: 112, borderRadius: "50%", margin: "0 auto 18px", background: g ? "#ef4444" : "linear-gradient(135deg, var(--accent), color-mix(in srgb, var(--accent) 72%, #fff))", display: "grid", placeItems: "center", cursor: "pointer", color: "#fff", boxShadow: g ? `0 0 0 ${Math.round(12 + b * 0.22)}px rgba(239,68,68,0.22)` : "0 14px 40px var(--accent-glow)", transition: "box-shadow 0.12s ease, background 0.2s ease" }, title: g ? "\u70B9\u51FB\u505C\u6B62\u5E76\u7ACB\u5373\u8BC6\u522B" : "\u70B9\u51FB\u5F00\u59CB 12 \u79D2\u542C\u6B4C\u8BC6\u66F2", children: g ? e.jsx(Gs, { size: 36, fill: "#fff" }) : e.jsx(Jt, { size: 46 }) }), e.jsx("div", { style: { fontSize: 16, fontWeight: 700, marginBottom: 6 }, children: m }), g && e.jsxs("div", { style: { maxWidth: 360, margin: "10px auto 4px" }, children: [e.jsx("div", { style: { height: 6, borderRadius: 99, background: "var(--slider-track)", overflow: "hidden" }, children: e.jsx("div", { style: { width: `${v}%`, height: "100%", background: "var(--accent)", transition: "width 0.15s" } }) }), e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8, fontSize: 12, color: "var(--text-sec)" }, children: [e.jsxs("span", { children: ["\u8F93\u5165\u7535\u5E73\uFF1A", e.jsx("strong", { style: { color: b > 5 ? "var(--green)" : "var(--text-dim)" }, children: b > 5 ? "\u68C0\u6D4B\u5230\u97F3\u9891\u4FE1\u53F7" : "\u7B49\u5F85\u58F0\u97F3\u8F93\u5165\u2026" })] }), e.jsxs("span", { children: [c.toFixed(1), "s / ", It, "s"] })] })] }), e.jsxs("div", { style: { display: "flex", justifyContent: "center", gap: 10, marginTop: 18, flexWrap: "wrap" }, children: [e.jsxs("button", { className: `btn ${f === "system" ? "btn-primary" : ""}`, disabled: g, onClick: () => void S("system"), children: [e.jsx(od, { size: 16 }), " \u8BC6\u522B\u7535\u8111\u7CFB\u7EDF\u58F0\u97F3\uFF0812 \u79D2\uFF09"] }), e.jsxs("button", { className: `btn ${f === "mic" ? "btn-primary" : ""}`, disabled: g, onClick: () => void S("mic"), children: [e.jsx(Jc, { size: 16 }), " \u9EA6\u514B\u98CE\u542C\u6B4C\u8BC6\u66F2\uFF0812 \u79D2\uFF09"] }), e.jsxs("button", { className: "btn", disabled: g, onClick: () => void P(), children: [e.jsx(ia, { size: 16 }), " \u672C\u5730\u97F3\u9891 / \u5F55\u5C4F\u6587\u4EF6\u8BC6\u66F2"] })] })] }), j.length > 0 && e.jsxs("div", { style: { marginBottom: 22 }, children: [e.jsx("div", { className: "section-header", children: "\u8BC6\u522B\u7ED3\u679C" }), e.jsx("div", { className: "song-list", children: j.map((A) => e.jsxs("div", { className: "song-row", onClick: () => void t(A, j), children: [e.jsx(Be, { size: 15, color: "var(--accent)" }), A.coverUrl ? e.jsx("img", { className: "song-cover", src: A.coverUrl, alt: "" }) : e.jsx("div", { className: "song-cover" }), e.jsxs("div", { children: [e.jsx("div", { className: "song-title", children: A.title }), e.jsx("div", { className: "song-artist", children: A.artists })] }), e.jsx("div", { className: "song-album", children: A.album }), e.jsx("div", {}), e.jsx("button", { className: "btn btn-primary", style: { padding: "5px 12px", fontSize: 12 }, children: "\u7ACB\u5373\u64AD\u653E" })] }, A.id)) })] }), e.jsxs("div", { style: { background: "var(--surface)", backgroundImage: "var(--glass-sheen)", backdropFilter: "var(--glass-filter)", WebkitBackdropFilter: "var(--glass-filter)", border: "1px solid var(--glass-border)", boxShadow: "var(--glass-rim)", borderRadius: 20, padding: 18, marginBottom: 22 }, children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 14.5, marginBottom: 10 }, children: "\u6B4C\u8BCD\u7247\u6BB5\u8DE8\u5E73\u53F0\u515C\u5E95\u641C\u6B4C" }), e.jsxs("form", { style: { display: "flex", gap: 8 }, onSubmit: (A) => {
    A.preventDefault(), k();
  }, children: [e.jsx("input", { className: "coda-input", placeholder: "\u8F93\u5165 1 \u53E5\u542C\u5230\u7684\u6B4C\u8BCD\uFF0C\u8DE8\u6240\u6709\u5DF2\u542F\u7528\u5E73\u53F0\u68C0\u7D22\u2026", value: D, onChange: (A) => E(A.target.value) }), e.jsxs("button", { type: "submit", className: "btn btn-primary", style: { flexShrink: 0 }, children: [e.jsx(ms, { size: 14 }), " \u8DE8\u5E73\u53F0\u641C\u6B4C"] })] }), I.length > 0 && e.jsx("div", { className: "song-list", style: { marginTop: 12 }, children: I.map((A, R) => e.jsxs("div", { className: "song-row", onClick: () => void t(A, I), children: [e.jsx("span", { style: { fontSize: 12, color: "var(--text-dim)", textAlign: "center" }, children: R + 1 }), A.coverUrl ? e.jsx("img", { className: "song-cover", src: A.coverUrl, alt: "" }) : e.jsx("div", { className: "song-cover" }), e.jsxs("div", { children: [e.jsx("div", { className: "song-title", children: A.title }), e.jsxs("div", { className: "song-artist", children: [A.artists, " \xB7 ", A.source] })] }), e.jsx("div", { className: "song-album", children: A.album }), e.jsx("div", {}), e.jsx("button", { className: "btn", style: { padding: "4px 10px", fontSize: 12 }, children: "\u64AD\u653E" })] }, `${A.source}-${A.id}-${R}`)) })] }), a.length > 0 && e.jsxs("div", { children: [e.jsxs("div", { className: "section-header", children: ["\u6700\u8FD1\u8BC6\u66F2\u8BB0\u5F55 (", a.length, ")"] }), e.jsx("div", { className: "compact-song-grid", children: a.slice(0, 12).map((A) => e.jsxs("div", { className: "compact-song-item", onClick: () => void t({ id: A.songId, source: A.source || "netease", title: A.title, artists: A.artists, album: A.album, coverUrl: A.coverUrl }), children: [A.coverUrl ? e.jsx("img", { className: "song-cover", src: A.coverUrl, alt: "" }) : e.jsx("div", { className: "song-cover" }), e.jsxs("div", { style: { minWidth: 0 }, children: [e.jsx("div", { className: "song-title", children: A.title }), e.jsx("div", { className: "song-artist", children: A.artists })] })] }, A.id)) })] })] });
}, xo = 450, Mr = ({ lyrics: t, trackKey: s, isPlaying: a, lyricOffsetMs: o, showTranslation: u, showRomaji: f, powerSaveMode: y, onSeek: m }) => {
  const x = d((R) => R.enhancedLyricGlow), g = d((R) => R.customLyricFontFamily), p = M.useRef(null), v = M.useRef([]), N = M.useRef(/* @__PURE__ */ new Map()), c = M.useRef([null, null, null]), [h, b] = M.useState([]), [glowLines, setGlowLines] = M.useState([]), [T, j] = M.useState(null), [L, D] = M.useState(true), [manualPaused, setManualPaused] = M.useState(false), E = M.useRef([]), I = M.useRef(-1), afterglowExpRef = M.useRef(/* @__PURE__ */ new Map()), fontSizeRef = M.useRef(27), manualPauseUntilRef = M.useRef(0), springRef = M.useRef({ pos: 0, vel: 0, target: 0 }), n = M.useRef(t), i = M.useRef(o), l = M.useRef(a), r = M.useRef(y), w = M.useRef(x);
  n.current = t, i.current = o, l.current = a, r.current = y, w.current = x, M.useEffect(() => {
    const R = p.current;
    if (!R) return;
    const F = () => {
      D(R.clientWidth >= 340);
      const sample = R.querySelector(".lyric-main");
      const sz = sample ? parseFloat(getComputedStyle(sample).fontSize) : 27;
      fontSizeRef.current = Number.isFinite(sz) && sz > 10 ? sz : 27;
    };
    F();
    const q = new ResizeObserver(F);
    return q.observe(R), () => q.disconnect();
  }, [g, t]), M.useEffect(() => {
    const R = p.current;
    if (!R) return;
    let pauseTimer = null;
    const onBrowse = () => {
      manualPauseUntilRef.current = performance.now() + 3500;
      springRef.current.pos = R.scrollTop;
      springRef.current.vel = 0;
      setManualPaused(true);
      pauseTimer && clearTimeout(pauseTimer);
      pauseTimer = setTimeout(() => {
        performance.now() >= manualPauseUntilRef.current - 20 && setManualPaused(false);
      }, 3540);
    };
    return R.addEventListener("wheel", onBrowse, { passive: true }), R.addEventListener("touchmove", onBrowse, { passive: true }), () => {
      pauseTimer && clearTimeout(pauseTimer), R.removeEventListener("wheel", onBrowse), R.removeEventListener("touchmove", onBrowse);
    };
  }, []), M.useEffect(() => {
    E.current = [], I.current = -1, N.current.clear(), afterglowExpRef.current.clear(), b([]), setGlowLines([]), j(null), springRef.current = { pos: 0, vel: 0, target: 0 }, p.current && (p.current.scrollTop = 0);
  }, [s]);
  const S = h.length > 0 ? h[h.length - 1] : T ? T.beforeIndex : -1;
  M.useEffect(() => {
    const R = p.current, F = S >= 0 ? v.current[S] : null;
    if (!R || !F) return;
    const q = F.offsetTop - R.clientHeight * 0.42 + F.clientHeight * 0.5;
    springRef.current.target = Math.max(0, q);
  }, [S, t]), M.useEffect(() => {
    var se;
    const R = /* @__PURE__ */ new WeakMap(), F = typeof window < "u" && ((se = window.matchMedia) == null ? void 0 : se.call(window, "(prefers-reduced-motion: reduce)").matches);
    let q = ve.getAudioElement(), $ = q.currentTime || 0, V = performance.now(), X = $ * 1e3, lastNow = V;
    const B = () => {
      $ = q.currentTime || 0, V = performance.now();
    }, U = (J) => {
      J.addEventListener("timeupdate", B), J.addEventListener("seeked", B), J.addEventListener("play", B), J.addEventListener("ratechange", B);
    }, ee = (J) => {
      J.removeEventListener("timeupdate", B), J.removeEventListener("seeked", B), J.removeEventListener("play", B), J.removeEventListener("ratechange", B);
    };
    U(q);
    const O = ve.onActiveElementChange((J) => {
      ee(q), q = J, U(q), B(), X = (q.currentTime || 0) * 1e3;
    }), te = pi((J) => {
      const dt = Math.min(0.05, Math.max(0.001, (J - lastNow) / 1e3));
      lastNow = J;
      const ne = n.current, Se = r.current || F;
      const container = p.current;
      if (container && J >= manualPauseUntilRef.current) {
        const sp = springRef.current, delta = sp.target - sp.pos;
        if (Math.abs(delta) > 0.35 || Math.abs(sp.vel) > 1.2) {
          if (Se) sp.pos = sp.target, sp.vel = 0;
          else {
            const omega = 8.4, acc = omega * omega * delta - 2 * omega * sp.vel;
            sp.vel += acc * dt, sp.pos += sp.vel * dt;
          }
          container.scrollTop = Math.max(0, sp.pos);
        }
      }
      if (!ne || !ne.lines.length) return;
      const _ = q.paused ? 0 : q.playbackRate || 1, me = Math.max(0, (J - V) / 1e3), de = $ + Math.min(me, 0.35) * _, ye = q.currentTime || 0, ie = (Math.abs(de - ye) > 0.22 ? ye : de) * 1e3 + i.current, re = !q.paused && ie < X && X - ie < 90 ? X : ie;
      X = re;
      const le = ne.lines, Q = ah(le, re), ce = E.current;
      const activeChanged = Q.length !== ce.length || Q.some((je, pe) => je !== ce[pe]);
      if (activeChanged) {
        const qSet = new Set(Q);
        for (const prevIdx of ce) qSet.has(prevIdx) || afterglowExpRef.current.set(prevIdx, J + xo);
        E.current = Q, b(Q);
      }
      let glowChanged = activeChanged;
      const keepGlow = [];
      for (const [gIdx, exp] of afterglowExpRef.current.entries()) {
        exp > J && !Q.includes(gIdx) ? keepGlow.push(gIdx) : (afterglowExpRef.current.delete(gIdx), glowChanged = true);
      }
      glowChanged && setGlowLines(keepGlow);
      const ue = oh(le, re), xe = ue ? ue.beforeIndex : -1;
      if (xe !== I.current && (I.current = xe, j(ue)), ue) {
        for (let pe = 0; pe < 3; pe++) {
          const Z = c.current[pe];
          if (!Z) continue;
          const he = pe / 3, Ne = Math.max(0, Math.min(1, (ue.progress - he) * 3)), Re = (0.28 + Ne * 0.72).toFixed(2), Pe = Se ? "1" : (0.86 + Ne * 0.34).toFixed(2);
          Z.style.opacity = Re, Z.style.transform = `scale(${Pe})`;
        }
      }
      const Ae = w.current && !Se, Re = fontSizeRef.current, Pe = Math.min(18, Math.max(7, Math.round(Re * 0.42)));
      const renderTargets = keepGlow.length > 0 ? [...Q, ...keepGlow] : Q;
      for (const je of renderTargets) {
        const pe = le[je], Z = pe == null ? void 0 : pe.words;
        if (!Z || Z.length === 0) continue;
        const he = N.current.get(je);
        if (!he) continue;
        for (let Fe = 0; Fe < Z.length; Fe++) {
          const Ce = he[Fe];
          if (!Ce) continue;
          const nt = Z[Fe], rt = Math.max(40, nt.durationMs), ot = (re - nt.startMs) / rt, Y = ot <= 0 ? 0 : ot >= 1 ? 1 : ot, qe = nt.startMs + rt, H = re > qe ? re - qe : -1, ae = Ae && H >= 0 && H < xo ? Math.max(0, 1 - H / xo) : 0, ge = `${Se ? 0 : Ae ? 2 : 1}:${Y.toFixed(3)}:${ae.toFixed(2)}`;
          if (R.get(Ce) === ge) continue;
          R.set(Ce, ge);
          const ze = (-11 + Y * 122).toFixed(2);
          if (Ce.style.setProperty("--p", `${ze}%`), Se) Ce.style.removeProperty("transform"), Ce.style.removeProperty("text-shadow");
          else if (Y > 0 && Y < 1) {
            const arc = Math.sin(Y * Math.PI), Ue = (-2.1 * arc).toFixed(2), sc = (1 + 0.05 * arc).toFixed(3);
            Ce.style.transform = `translate3d(0, ${Ue}px, 0) scale(${sc})`;
            const Qe = Ae ? (0.4 + 0.2 * arc).toFixed(2) : "0.28";
            Ce.style.textShadow = `0 0 ${Pe}px rgba(255,255,255,${Qe})`;
          } else if (ae > 0.02) {
            const Ue = (-0.55 * ae - 0.25).toFixed(2), Qe = (0.34 * ae).toFixed(2), Ie = Math.max(5, Math.round(Pe * (0.5 + 0.5 * ae)));
            Ce.style.transform = `translate3d(0, ${Ue}px, 0)`, Ce.style.textShadow = `0 0 ${Ie}px rgba(255,255,255,${Qe})`;
          } else Y >= 1 ? (Ce.style.transform = "translate3d(0, -0.3px, 0)", Ce.style.textShadow = "none") : (Ce.style.transform = "translate3d(0, 0, 0)", Ce.style.textShadow = "none");
        }
      }
    });
    return () => {
      te(), O(), ee(q);
    };
  }, [s]);
  const P = new Set(h), glowSet = new Set(glowLines), k = h.length > 0 ? h[h.length - 1] : -1, A = !!(t != null && t.hasDuet && L);
  return e.jsxs("div", { style: { position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }, children: [e.jsx("div", { className: `lyrics-scroll ${A ? "duet-mode" : ""}`, ref: p, style: g ? { fontFamily: `"${g}", inherit` } : void 0, children: !t || t.lines.length === 0 ? e.jsx("div", { className: "lyrics-empty", children: "\u6682\u65E0\u540C\u6B65\u6B4C\u8BCD\uFF0C\u5C3D\u60C5\u4EAB\u53D7\u97F3\u4E50\u2026" }) : t.lines.map((R, F) => {
    const q = P.has(F), keepW = q || glowSet.has(F), $ = !q && k >= 0 && F < h[0], V = q ? "active" : $ ? "past" : "future", X = k >= 0 ? Math.abs(F - k) : F, B = !q && !y ? Math.min(2.6, 0.65 + X * 0.35) : 0, U = A && R.voiceRole === "secondary" ? "voice-right" : R.voiceRole === "chorus" ? "voice-chorus" : R.voiceRole === "background" ? "voice-bg" : "voice-left", ee = T && T.beforeIndex === F;
    return e.jsxs(ft.Fragment, { children: [ee && e.jsx("div", { className: "lyric-interlude-dots", "aria-label": "\u95F4\u594F\u63D0\u793A", children: [0, 1, 2].map((O) => e.jsx("span", { ref: (W) => {
      c.current[O] = W;
    }, className: "lyric-interlude-dot" }, O)) }), e.jsxs("div", { ref: (O) => {
      v.current[F] = O;
    }, "data-voice": R.voiceRole || "primary", className: `lyric-line ${V} ${U}`, style: !q && B > 0 ? { filter: `blur(${B.toFixed(2)}px)` } : { filter: "none" }, onClick: () => m(Math.max(0, (R.startMs - o) / 1e3)), children: [e.jsx("div", { className: "lyric-main", children: R.words && R.words.length > 0 && keepW ? R.words.map((O, W) => e.jsx("span", { ref: (te) => {
      let se = N.current.get(F);
      se || (se = [], N.current.set(F, se)), se[W] = te;
    }, className: "lyric-word-smooth", children: O.text }, W)) : R.text }), u && R.translation && e.jsx("div", { className: "lyric-sub", children: R.translation }), f && R.romanization && e.jsx("div", { className: "lyric-sub", style: { fontSize: 13, opacity: 0.65 }, children: R.romanization })] })] }, `${R.startMs}-${F}`);
  }) }), manualPaused && e.jsx("button", { type: "button", className: "folia-browse-hint", onClick: () => { manualPauseUntilRef.current = 0, setManualPaused(false); }, children: "\u21A9 \u56DE\u5230\u5F53\u524D\u6B4C\u8BCD" })] });
}, fe = d.getState, De = (t) => t.source + ":" + t.id, Cr = (t) => Array.from(new Map(t.map((s) => [De(s), s])).values()), ct = (t, s, a) => {
  var o, u, f;
  return !!((f = (u = (o = t.capabilities) == null ? void 0 : o[s]) == null ? void 0 : u.members) != null && f.includes(a));
};
function kt(t) {
  return (Array.isArray(t) ? t : Array.isArray(t == null ? void 0 : t.items) ? t.items : []).filter((s) => s && typeof s == "object");
}
function Gt(t, s) {
  try {
    return JSON.parse(localStorage.getItem("mac." + t) ?? "null") ?? s;
  } catch {
    return s;
  }
}
function oi(t, s) {
  try {
    localStorage.setItem("mac." + t, JSON.stringify(s));
  } catch {
  }
}
async function Nr(t) {
  var x, g;
  if (t.tracks) return { songs: t.tracks, coverUrl: t.coverUrl, description: t.description, isOwned: t.isOwned };
  const { id: s, title: a, type: o, coverUrl: u, description: f, data: y } = t, m = await window.codaAPI.invokePlugin(t.source, "catalog@1", "getPlaylistDetail", [{ id: s, title: a, type: o, coverUrl: u, description: f, data: y }]);
  return { songs: kt(m == null ? void 0 : m.songs).map((p) => $e(p, t.source)), coverUrl: ((x = m == null ? void 0 : m.playlist) == null ? void 0 : x.coverUrl) || u, description: ((g = m == null ? void 0 : m.playlist) == null ? void 0 : g.description) || f, isOwned: typeof (m == null ? void 0 : m.isOwned) == "boolean" ? m.isOwned : t.isOwned };
}
async function Xi(t) {
  try {
    const { songs: s } = await Nr(t);
    if (!s.length) return fe().toast("\u5F53\u524D\u6B4C\u5355\u6682\u65E0\u53EF\u64AD\u653E\u7684\u6B4C\u66F2");
    await fe().playTrack(s[0], s);
  } catch {
    fe().toast("\u6B4C\u5355\u6682\u65F6\u65E0\u6CD5\u64AD\u653E\uFF0C\u8BF7\u68C0\u67E5\u5E73\u53F0\u767B\u5F55\u72B6\u6001");
  }
}
function vn({ url: t, title: s, round: a = false }) {
  const [o, u] = M.useState(""), f = Array.from(s).reduce((y, m) => (y * 31 + m.charCodeAt(0)) % 360, 203);
  return e.jsx("span", { className: "mac-art" + (a ? " round" : ""), style: { "--tone": f }, children: t && o !== t ? e.jsx("img", { src: t, loading: "lazy", decoding: "async", draggable: "false", alt: "", onError: () => u(t) }) : e.jsx(ps, {}) });
}
function Ss({ loading: t = false, children: s, action: a, label: o = "\u91CD\u8BD5" }) {
  return e.jsxs("div", { className: "mac-empty", children: [t ? e.jsx(Ze, { className: "spin" }) : e.jsx(ps, {}), t ? "\u6B63\u5728\u52A0\u8F7D\u2026" : s, !t && a && e.jsx("button", { className: "mac-button", onClick: a, children: o })] });
}
function Tr({ value: t, change: s, submit: a, placeholder: o, focus: u = false }) {
  return e.jsxs("form", { className: "mac-field", onSubmit: (f) => {
    f.preventDefault(), a == null || a();
  }, children: [e.jsx(ms, { size: 18 }), e.jsx("input", { autoFocus: u, "aria-label": o, placeholder: o, value: t, onChange: (f) => s(f.target.value), onKeyDown: (f) => {
    f.key === "Escape" && (s(""), f.currentTarget.blur());
  } }), t && e.jsx("button", { type: "button", title: "\u6E05\u9664\u641C\u7D22", onClick: () => s(""), children: e.jsx(He, { size: 15 }) })] });
}
function Pr({ value: t, onChange: s, onSubmit: a, placeholder: o = "\u641C\u7D22\u6B4C\u66F2\u3001\u6B4C\u624B\u3001\u4E13\u8F91\u3001\u6B4C\u5355\uFF08\u56DE\u8F66\u641C\u7D22\uFF09", focus: u = false, compact: f = false }) {
  const y = d((E) => E.activeSources), m = d((E) => E.activeSourceId), [x, g] = M.useState(false), [p, v] = M.useState([]), [N, c] = M.useState(-1), h = M.useRef(false), b = M.useRef(0), T = M.useRef(null), j = M.useMemo(() => y.find((I) => I.id === m && ct(I, "search@1", "suggestions")) || y.find((I) => ct(I, "search@1", "suggestions")) || null, [y, m]);
  M.useEffect(() => {
    const E = (I) => {
      T.current && !T.current.contains(I.target) && g(false);
    };
    return window.addEventListener("pointerdown", E, true), () => window.removeEventListener("pointerdown", E, true);
  }, []);
  const L = M.useCallback((E) => {
    var i;
    const I = E.trim(), n = ++b.current;
    if (c(-1), !I) {
      const l = Gt("search", []).slice(0, 6);
      v(l);
      return;
    }
    if (!j || !((i = window.codaAPI) != null && i.invokePlugin)) {
      const l = Gt("search", []).filter((r) => r.toLowerCase().includes(I.toLowerCase())).slice(0, 6);
      v(l);
      return;
    }
    window.codaAPI.invokePlugin(j.id, "search@1", "suggestions", [I, 8]).then((l) => {
      if (n !== b.current) return;
      const r = (Array.isArray(l) ? l : []).filter((w) => typeof w == "string" && w.trim().length > 0).slice(0, 8);
      if (r.length > 0) v(r);
      else {
        const w = Gt("search", []).filter((S) => S.toLowerCase().includes(I.toLowerCase())).slice(0, 6);
        v(w);
      }
    }).catch(() => {
      if (n !== b.current) return;
      const l = Gt("search", []).filter((r) => r.toLowerCase().includes(I.toLowerCase())).slice(0, 6);
      v(l);
    });
  }, [j]);
  M.useEffect(() => {
    if (!x || h.current) return;
    const E = window.setTimeout(() => L(t), 160);
    return () => window.clearTimeout(E);
  }, [t, x, L]);
  const D = (E) => {
    const I = E.trim();
    I && (g(false), c(-1), s(I), a(I));
  };
  return e.jsxs("div", { ref: T, className: `mac-suggest-wrap ${f ? "compact" : ""}`, children: [e.jsxs("form", { className: "mac-field", onSubmit: (E) => {
    E.preventDefault(), !h.current && (N >= 0 && p[N] ? D(p[N]) : D(t));
  }, children: [e.jsx(ms, { size: f ? 15 : 18 }), e.jsx("input", { autoFocus: u, "aria-label": o, placeholder: o, value: t, onFocus: () => {
    g(true), L(t);
  }, onCompositionStart: () => {
    h.current = true;
  }, onCompositionEnd: (E) => {
    h.current = false;
    const I = E.currentTarget.value;
    s(I), x && L(I);
  }, onChange: (E) => {
    s(E.target.value), x || g(true);
  }, onKeyDown: (E) => {
    E.nativeEvent.isComposing || h.current || (E.key === "ArrowDown" && p.length > 0 ? (E.preventDefault(), g(true), c((I) => (I + 1) % p.length)) : E.key === "ArrowUp" && p.length > 0 ? (E.preventDefault(), g(true), c((I) => I <= 0 ? p.length - 1 : I - 1)) : E.key === "Escape" && (x ? g(false) : (s(""), E.currentTarget.blur())));
  } }), t && e.jsx("button", { type: "button", title: "\u6E05\u9664\u641C\u7D22", onClick: () => {
    s(""), v(Gt("search", []).slice(0, 6));
  }, children: e.jsx(He, { size: 15 }) })] }), x && p.length > 0 && e.jsx("div", { className: "dropdown-popover mac-suggest-pop", role: "listbox", "aria-label": "\u641C\u7D22\u8054\u60F3", children: p.map((E, I) => e.jsxs("button", { type: "button", role: "option", "aria-selected": N === I, className: `context-menu-item ${N === I ? "highlighted" : ""}`, onMouseDown: (n) => n.preventDefault(), onClick: () => D(E), children: [t.trim() ? e.jsx(ms, { size: 13 }) : e.jsx(Qt, { size: 13 }), e.jsx("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: E })] }, E + ":" + I)) })] });
}
const go = /* @__PURE__ */ new Map();
function Nt({ children: t, title: s, action: a, tools: o, kind: u = "" }) {
  const f = M.useRef(null), y = ft.Children.toArray(t), m = y.length > 20 && !u.includes("mac-double-row"), [x, g] = M.useState(14);
  ft.useLayoutEffect(() => {
    const c = f.current;
    if (!c) return;
    const h = go.get(s);
    h && h > 0 && (c.scrollLeft = h);
  }, [s]), ft.useEffect(() => {
    const c = f.current;
    let h = 0;
    const b = () => {
      cancelAnimationFrame(h), h = requestAnimationFrame(() => {
        go.set(s, c.scrollLeft), m && c.scrollLeft + c.clientWidth >= c.scrollWidth - 420 && g((j) => Math.min(y.length, j + 10));
      });
    };
    function T(j) {
      if (!j.shiftKey || Math.abs(j.deltaX) > Math.abs(j.deltaY) || j.ctrlKey || c.scrollWidth <= c.clientWidth) return;
      const L = j.deltaY * (j.deltaMode === 1 ? 16 : 1), D = c.scrollLeft <= 0 && L < 0, E = c.scrollLeft + c.clientWidth >= c.scrollWidth - 1 && L > 0;
      D || E || (c.scrollLeft += L, j.preventDefault());
    }
    return c.addEventListener("scroll", b, { passive: true }), c.addEventListener("wheel", T, { passive: false }), () => {
      cancelAnimationFrame(h), c.removeEventListener("scroll", b), c.removeEventListener("wheel", T);
    };
  }, [s, m, y.length]);
  const [p, v] = M.useState(false);
  ft.useLayoutEffect(() => {
    const c = f.current, h = () => v(c.scrollWidth > c.clientWidth + 1), b = new ResizeObserver(h);
    return b.observe(c), c.firstElementChild && b.observe(c.firstElementChild), h(), () => b.disconnect();
  }, [t, x]);
  function N(c) {
    var T;
    const h = f.current;
    if (!h) return;
    m && c > 0 && g((j) => Math.min(y.length, j + 10));
    const b = (((T = h.firstElementChild) == null ? void 0 : T.getBoundingClientRect().width) || 178) + 12;
    h.scrollBy({ left: c * b * Math.max(1, Math.floor(h.clientWidth / b)), behavior: "smooth" });
  }
  return e.jsxs("section", { className: "mac-section " + u, children: [e.jsxs("header", { children: [e.jsxs("h2", { children: [s, a && e.jsx("button", { title: "\u67E5\u770B\u5168\u90E8" + s, onClick: a, children: e.jsx(Oe, { size: 21 }) })] }), o, p && e.jsxs("div", { className: "mac-arrows", children: [e.jsx("button", { title: "\u4E0A\u4E00\u9875", onClick: () => N(-1), children: e.jsx(Rs, {}) }), e.jsx("button", { title: "\u4E0B\u4E00\u9875", onClick: () => N(1), children: e.jsx(Oe, {}) })] })] }), e.jsx("div", { ref: f, className: "mac-shelf", children: m ? y.slice(0, x) : t })] });
}
function Hs({ title: t, sub: s, url: a, open: o, play: u, round: f }) {
  return e.jsxs("div", { className: "mac-tile", children: [e.jsxs("button", { title: t, onClick: o, children: [e.jsx(vn, { url: a, title: t, round: f }), e.jsx("b", { children: t }), e.jsx("small", { children: s })] }), u && e.jsx("button", { className: "mac-play-hover", title: "\u64AD\u653E " + t, onClick: u, children: e.jsx(Be, { size: 16, fill: "currentColor" }) })] });
}
function Vs({ pl: t }) {
  var s, a;
  return e.jsx(Hs, { title: t.title, sub: t.subtitle || t.creatorName || (t.trackCount ? t.trackCount + " \u9996\u6B4C\u66F2" : ""), url: t.coverUrl || ((a = (s = t.tracks) == null ? void 0 : s[0]) == null ? void 0 : a.coverUrl), open: () => fe().openPlaylist(t), play: () => void Xi(t) });
}
function ri({ tracks: t, context: s, rows: a = false, selectable: o = false, sourceLabel: u, onPlatformBatchRemove: f }) {
  const y = d((L) => L.currentTrack ? De(L.currentTrack) : ""), m = d((L) => L.isPlaying), x = d((L) => L.localPlaylists), g = ft.useMemo(() => y && t.length >= 120 ? t.findIndex((L) => De(L) === y) : -1, [t, y]), [p, v] = M.useState(/* @__PURE__ */ new Set()), [N, c] = M.useState(false), h = M.useRef(-1), b = M.useRef(null);
  M.useEffect(() => {
    if (p.size === 0) return;
    const L = new Set(t.map(De)), D = new Set([...p].filter((E) => L.has(E)));
    D.size !== p.size && v(D);
  }, [t]), M.useEffect(() => {
    if (!o) return;
    const L = (D) => {
      var I, n;
      const E = (n = (I = D.target) == null ? void 0 : I.tagName) == null ? void 0 : n.toLowerCase();
      if (!(E === "input" || E === "textarea" || E === "select")) if (D.ctrlKey && !D.altKey && !D.shiftKey && D.key.toLowerCase() === "a") {
        if (!b.current || b.current.offsetParent === null) return;
        D.preventDefault(), v(new Set(t.map(De)));
      } else D.key === "Escape" && p.size > 0 && (v(/* @__PURE__ */ new Set()), c(false));
    };
    return window.addEventListener("keydown", L), () => window.removeEventListener("keydown", L);
  }, [o, t, p.size]);
  const T = (L, D) => {
    const E = De(t[L]);
    v((I) => {
      const n = new Set(I);
      if (D.shiftKey && h.current >= 0) {
        const [i, l] = [Math.min(h.current, L), Math.max(h.current, L)];
        for (let r = i; r <= l; r++) n.add(De(t[r]));
      } else n.has(E) ? n.delete(E) : n.add(E);
      return n;
    }), h.current = L;
  }, j = M.useMemo(() => p.size > 0 ? t.filter((L) => p.has(De(L))) : [], [t, p]);
  return e.jsxs("div", { ref: b, className: "mac-tracks" + (a ? " mac-song-grid" : ""), children: [o && j.length > 0 && e.jsxs("div", { className: "mac-batch-bar", role: "toolbar", "aria-label": "\u6279\u91CF\u64CD\u4F5C", children: [e.jsxs("strong", { children: ["\u5DF2\u9009 ", j.length, " \u9996"] }), e.jsxs("button", { onClick: () => v(new Set(t.map(De))), children: ["\u5168\u9009 (", t.length, ")"] }), e.jsxs("button", { onClick: () => {
    fe().batchLocalLike(j, true), v(/* @__PURE__ */ new Set());
  }, children: [e.jsx(tt, { size: 13 }), " \u6536\u85CF\u5230 Coda"] }), e.jsxs("div", { style: { position: "relative" }, children: [e.jsxs("button", { onClick: () => c(!N), children: [e.jsx(Pt, { size: 13 }), " \u52A0\u5165 Coda \u6B4C\u5355"] }), N && e.jsx("div", { className: "dropdown-popover mac-pop", style: { top: "110%", left: 0, bottom: "auto" }, children: x.length === 0 ? e.jsxs("button", { className: "context-menu-item", onClick: () => {
    fe().importPlaylistToCoda(u || "\u65B0\u5EFA\u6B4C\u5355", j), c(false), v(/* @__PURE__ */ new Set());
  }, children: ["\u65B0\u5EFA\u5E76\u5BFC\u5165 (", j.length, ")"] }) : x.map((L) => e.jsx("button", { className: "context-menu-item", onClick: () => {
    fe().batchAddTracksToLocalPlaylist(L.id, j), c(false), v(/* @__PURE__ */ new Set());
  }, children: L.title }, L.id)) })] }), e.jsxs("button", { onClick: () => {
    fe().openTransferModal({ sourceLabel: `${u || "\u6240\u9009\u6B4C\u66F2"} (${j.length} \u9996)`, tracks: j }), v(/* @__PURE__ */ new Set());
  }, children: [e.jsx(un, { size: 13 }), " \u6D41\u8F6C\u5230\u5E73\u53F0 / \u6B4C\u5355"] }), (s == null ? void 0 : s.localPlaylistId) && e.jsxs("button", { className: "danger", onClick: () => {
    fe().batchRemoveTracksFromLocalPlaylist(s.localPlaylistId, Array.from(p)), v(/* @__PURE__ */ new Set());
  }, children: [e.jsx(dt, { size: 13 }), " \u6279\u91CF\u79FB\u9664"] }), f && e.jsxs("button", { className: "danger", onClick: async () => {
    await f(j), v(/* @__PURE__ */ new Set());
  }, children: [e.jsx(dt, { size: 13 }), " \u4ECE\u5E73\u53F0\u6B4C\u5355\u79FB\u9664"] }), e.jsx("button", { onClick: () => {
    v(/* @__PURE__ */ new Set()), c(false);
  }, title: "\u53D6\u6D88\u9009\u62E9", children: e.jsx(He, { size: 14 }) })] }), e.jsx(Ms, { tracks: t, stride: 64, grid: true, disabled: a, pin: g, children: (L, D) => {
    const E = De(L), I = E === y, n = p.has(E), i = (l) => {
      l.preventDefault(), fe().openTrackContextMenu(l.clientX, l.clientY, L, s);
    };
    return e.jsxs("div", { className: "mac-row" + (n ? " selected" : ""), "data-playing": I || void 0, onContextMenu: i, children: [o && e.jsx("button", { type: "button", className: "mac-check-btn", "aria-label": n ? "\u53D6\u6D88\u9009\u62E9" : "\u9009\u62E9\u6B4C\u66F2", onClick: (l) => {
      l.stopPropagation(), T(D, l);
    }, children: n ? e.jsx(tr, { size: 16, color: "var(--accent)" }) : e.jsx(Gs, { size: 16 }) }), e.jsxs("button", { className: "mac-row-main", onClick: (l) => {
      if (o && (l.ctrlKey || l.shiftKey || p.size > 0)) {
        l.preventDefault(), T(D, l);
        return;
      }
      I ? fe().togglePlay() : fe().playTrack(L, t);
    }, title: L.title + " \xB7 " + L.artists, children: [e.jsx(vn, { title: L.title, url: L.coverUrl }), e.jsxs("span", { children: [e.jsxs("b", { children: [I && m ? "\u25AE\u25AE  " : "", L.title, L.extraSources && L.extraSources.length > 1 && e.jsx("i", { className: "source-multi-badge", children: L.extraSources.join(" \xB7 ") }), L.qualityDisplay && L.source === "local" && e.jsx("i", { className: "source-multi-badge", children: L.qualityDisplay })] }), e.jsx("small", { children: [L.artists, L.album].filter(Boolean).join(" \u2013 ") })] })] }), e.jsx("time", { children: L.durationMs ? Xe(L.durationMs / 1e3) : "" }), e.jsx("button", { title: "\u6B4C\u66F2\u64CD\u4F5C", onClick: i, children: e.jsx(pn, { size: 17 }) })] }, E + ":" + D);
  } })] });
}
const Zi = { home: e.jsxs(e.Fragment, { children: [e.jsx("path", { d: "M2 13.2 14 3l12 10.2M21.5 9V5", fill: "none", stroke: "currentColor", strokeWidth: "2.7", strokeLinecap: "round", strokeLinejoin: "round" }), e.jsx("path", { d: "M4.7 14.5 14 6.7l9.3 7.8v9.2q0 1.8-1.9 1.8h-4.1v-7.8h-6.6v7.8H6.6q-1.9 0-1.9-1.8Z" })] }), explore: e.jsx("path", { fillRule: "evenodd", d: "M14 1.8a12.2 12.2 0 1 0 0 24.4 12.2 12.2 0 0 0 0-24.4Zm6.5 5.7-4 9-9 4 4-9Zm-6.5 5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z" }), library: e.jsxs(e.Fragment, { children: [e.jsx("path", { d: "M7.5 5.1h13M10 2h8", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round" }), e.jsx("path", { fillRule: "evenodd", d: "M7 7.5h14Q24 7.5 24 11v12Q24 26 21 26H7Q4 26 4 23V11q0-3.5 3-3.5Zm12.3 3.2-9 1.9v7q-3.6.3-3.1 2.6c.5 2 4.6 1.4 4.6-1v-6.4l6-1.25v4.55q-3.6.4-3.1 2.6c.5 2 4.6 1.4 4.6-1Z" })] }), cloud: e.jsx("path", { d: "M6.1 23a5.8 5.8 0 0 1-2.2-11.1 5.1 5.1 0 0 1 5.3-5A8.1 8.1 0 0 1 24 11.6 5.9 5.9 0 0 1 21.9 23Z" }), recent: e.jsx("path", { fillRule: "evenodd", d: "M14 2a12 12 0 1 0 0 24 12 12 0 0 0 0-24Zm1.2 4.5a1.2 1.2 0 1 0-2.4 0v6.4H7.6a1.2 1.2 0 1 0 0 2.4H14a1.2 1.2 0 0 0 1.2-1.2Z" }), local: e.jsx("path", { d: "M14 3v21M5 15l9 9 9-9", fill: "none", stroke: "currentColor", strokeWidth: "3.1", strokeLinecap: "round", strokeLinejoin: "round" }), collections: e.jsx(da, { x: "0", y: "0", size: 28, strokeWidth: 1.4, fill: "currentColor" }) }, vo = { netease: "M17.5 2.95C16.85 2.3 16.4 1.98 15.55 1.98C13.9 1.98 12.95 3.3 13.43 5.07L15 10.65C15.2 11.45 15.3 11.95 15.3 12.57C15.3 14.45 13.83 16 11.95 16C9.97 16 8.46 14.5 8.46 12.57C8.46 9.5 10.85 7.2 14.1 7.2C17.9 7.2 20.7 10.05 20.7 13.7C20.7 18.4 16.75 22.02 11.9 22.02C6.7 22.02 2.5 17.9 2.5 12.73C2.5 8.7 4.9 5.15 8.38 3.93", qq: "M15.94 4.77C15.41 6.85 13.86 8.52 11.77 9.56L14.84 14.74C15.13 15.23 15.26 15.74 15.26 16.32C15.26 18.12 13.58 19.5 11.49 19.5C9.49 19.5 8.02 18.21 8.02 16.42C8.02 14.62 9.59 13.24 11.59 13.24C11.89 13.24 12.11 13.3 12.48 13.38L8.77 7.23C8.41 6.81 8.58 6.3 9.21 6.3C11.93 6.3 14.06 5.79 15.64 4.56C15.78 4.44 15.99 4.58 15.94 4.77Z", kugou: "M10 10.73L13.45 7.27L15.94 7.27L11.72 11.59L15.29 15.99L15.19 16.13L12.91 16.13L9.89 12.46L9.46 16.13L7.4 16.13L8.27 7.27L10.43 7.27Z", qishui: "M18.91 2.66L20.14 7.11L15.97 7.11L17.9 14.34L21.3 14.34L13.78 16.82L17.86 16.82C17.4 19.45 14.95 21.34 11.95 21.34C8.78 21.34 6.04 18.82 6.04 15.94L2.7 15.94L10.56 13.46L6.3 13.46C7.2 11.06 9.44 9.52 11.88 9.52L10.06 2.66Z" };
function Ar({ id: t, name: s, size: a = 19 }) {
  const o = Object.keys(vo).find((f) => t.toLowerCase().includes(f)) || "", u = o === "netease";
  return e.jsxs("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", width: a, height: a, fill: "currentColor", children: [(!o || o === "qq" || o === "kugou") && e.jsx("circle", { cx: "12", cy: "12", r: "10", fill: "none", stroke: "currentColor", strokeWidth: "2" }), o ? e.jsx("path", { d: vo[o], ...u ? { transform: "translate(.2 -.25)", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" } : {} }) : e.jsx("text", { x: "12", y: "16", textAnchor: "middle", fontSize: "11", children: s[0] })] });
}
const Ke = d.getState, ka = [["home", "\u63A8\u8350"], ["explore", "\u63A2\u7D22"], ["library", "\u97F3\u4E50\u5E93"]], Ji = [["cloud", "\u4E91\u76D8"], ["recent", "\u6700\u8FD1"], ["local", "\u4E0B\u8F7D"], ["collections", "\u6211\u7684\u6536\u85CF"]];
function Sp() {
  return e.jsxs("div", { className: "mac-window", children: [e.jsx("button", { title: "\u6700\u5C0F\u5316\u5230\u6258\u76D8", onClick: () => window.codaAPI.close(), children: e.jsx(He, {}) }), e.jsx("button", { title: "\u6700\u5C0F\u5316", onClick: () => window.codaAPI.minimize(), children: e.jsx(Os, {}) }), e.jsx("button", { title: "\u6700\u5927\u5316 / \u8FD8\u539F", onClick: () => window.codaAPI.maximize(), children: e.jsx(Bt, {}) })] });
}
function Mp({ canBack: t, back: s, flow: a, flip: o, grid: u }) {
  const [f, y] = M.useState(false), m = M.useRef(null);
  Zt(f, [m], M.useCallback(() => y(false), []));
  const { activeTab: x, activeSources: g, activeSourceId: p, accounts: v } = d(At((h) => ({ activeTab: h.activeTab, activeSources: h.activeSources, activeSourceId: h.activeSourceId, accounts: h.accounts }))), N = g.find((h) => h.id === p), c = v[p];
  return M.useEffect(() => y(false), [x]), e.jsxs("div", { className: "mac-top", children: [t ? e.jsxs("button", { className: "mac-orb", title: "\u8FD4\u56DE", onClick: s, children: [e.jsx(bs, {}), e.jsx(Rs, {})] }) : e.jsxs("div", { ref: m, className: "mac-account", children: [e.jsxs("button", { className: "mac-orb", title: "\u5207\u6362\u8D26\u53F7", "aria-expanded": f, onClick: () => y(!f), children: [e.jsx(bs, {}), c != null && c.avatarUrl ? e.jsx("img", { src: c.avatarUrl, alt: "" }) : e.jsx(Fs, { size: 23 }), e.jsx("span", { children: (c == null ? void 0 : c.nickname) || (N == null ? void 0 : N.shortName) || "\u767B\u5F55\u8D26\u53F7" }), e.jsx(Dt, { size: 13 })] }), f && e.jsxs("div", { className: "dropdown-popover mac-pop", children: [g.map((h) => {
    var b, T;
    return e.jsxs("button", { className: "context-menu-item", onClick: () => {
      p !== h.id && Ke().setActiveSourceId(h.id), y(false);
    }, children: [e.jsx("i", { style: { background: ((b = h.palette) == null ? void 0 : b[0]) || "var(--accent)" } }), h.shortName, e.jsx("small", { children: ((T = v[h.id]) == null ? void 0 : T.nickname) || "\u672A\u767B\u5F55" }), (N == null ? void 0 : N.id) === h.id && e.jsx(it, { size: 15 })] }, h.id);
  }), e.jsxs("button", { className: "context-menu-item", onClick: () => Ke().setTab("account"), children: [e.jsx(Fs, { size: 16 }), "\u8D26\u53F7\u4E0E\u767B\u5F55\u7BA1\u7406"] })] })] }), e.jsxs("div", { className: "mac-top-actions", children: [o && e.jsxs("button", { className: "mac-orb", title: a ? "\u5207\u6362\u5230\u4E00\u822C\u6837\u5F0F" : "\u5207\u6362\u5230\u5C01\u9762\u6D41", onClick: o, children: [e.jsx(bs, {}), a ? u ? e.jsx(_i, {}) : e.jsx(ui, {}) : e.jsx(Ft, {})] }), x !== "plugins" && e.jsxs("button", { className: "mac-orb", title: "\u8BBE\u7F6E", onClick: () => Ke().setTab("plugins"), children: [e.jsx(bs, {}), e.jsx(jn, {})] })] })] });
}
function Cp({ current: t, select: s, canBack: a, back: o, flow: u, flip: f, grid: y }) {
  const [m, x] = M.useState(false), [g, p] = M.useState(false), [v, N] = M.useState(""), [c, h] = M.useState(() => window.innerWidth < 1180), [_codaCin, _setCodaCin] = M.useState(() => codaIsCinemaEnabled()), b = M.useRef(null), T = M.useRef(null);
  Zt(m, [b], M.useCallback(() => x(false), [])), Zt(g, [T], M.useCallback(() => p(false), [])), M.useEffect(() => {
    const i = () => h(window.innerWidth < 1180);
    const cinSync = () => _setCodaCin(codaIsCinemaEnabled());
    return window.addEventListener("resize", i), window.addEventListener(CODA_CINEMA_PREF_EVENT, cinSync), () => {
      window.removeEventListener("resize", i), window.removeEventListener(CODA_CINEMA_PREF_EVENT, cinSync);
    };
  }, []);
  const { activeTab: j, activeSources: L, activeSourceId: D, accounts: E } = d(At((i) => ({ activeTab: i.activeTab, activeSources: i.activeSources, activeSourceId: i.activeSourceId, accounts: i.accounts }))), I = L.find((i) => i.id === D), n = E[D];
  return M.useEffect(() => {
    x(false), p(false);
  }, [j]), e.jsxs("header", { className: "mac-v2-topbar", onDoubleClick: (i) => {
    var l, r;
    i.target.closest("button, input, form, .dropdown-popover") || (r = (l = window.codaAPI) == null ? void 0 : l.maximize) == null || r.call(l);
  }, children: [e.jsxs("div", { className: "mac-v2-left", children: [a && e.jsx("button", { className: "mac-v2-icon-btn", title: "\u8FD4\u56DE (Alt+\u2190)", onClick: o, children: e.jsx(Rs, { size: 18 }) }), e.jsx("nav", { className: "mac-v2-nav", "aria-label": "\u4E3B\u5BFC\u822A", children: ka.map(([i, l]) => e.jsxs("button", { className: t === i ? "active" : "", "aria-current": t === i ? "page" : void 0, onClick: () => s(i), children: [e.jsx("svg", { viewBox: "0 0 28 28", width: "17", height: "17", fill: "currentColor", "aria-hidden": "true", children: Zi[i] }), e.jsx("span", { children: l })] }, i)) }), c ? e.jsxs("div", { ref: T, style: { position: "relative" }, children: [e.jsx("button", { className: "mac-v2-icon-btn", title: "\u5FEB\u6377\u5165\u53E3\uFF08\u4E91\u76D8 / \u6700\u8FD1 / \u4E0B\u8F7D / \u6536\u85CF\uFF09", onClick: () => p(!g), children: e.jsx(_i, { size: 16 }) }), g && e.jsx("div", { className: "dropdown-popover mac-pop", style: { top: "115%", left: 0, bottom: "auto" }, children: Ji.map(([i, l]) => e.jsx("button", { className: "context-menu-item", onClick: () => {
    s(i), p(false);
  }, children: l }, i)) })] }) : e.jsx("nav", { className: "mac-v2-quick", "aria-label": "\u5FEB\u6377\u5165\u53E3", children: Ji.map(([i, l]) => e.jsxs("button", { title: l, className: t === i ? "active" : "", onClick: () => s(i), children: [e.jsx("svg", { viewBox: "0 0 28 28", width: "16", height: "16", fill: "currentColor", "aria-hidden": "true", children: Zi[i] }), e.jsx("span", { children: l })] }, i)) })] }), e.jsxs("div", { className: "mac-v2-search", children: [e.jsx(Pr, { compact: true, value: v, onChange: N, onSubmit: (i) => {
    Ke().searchInExplore(i);
  }, placeholder: "\u641C\u7D22\u6B4C\u66F2\u3001\u6B4C\u624B\u3001\u4E13\u8F91\u3001\u6B4C\u5355\u2026" }), e.jsx("button", { className: "mac-v2-icon-btn", title: "\u542C\u6B4C\u8BC6\u66F2", onClick: () => Ke().setTab("recognize"), children: e.jsx(Jt, { size: 16 }) }), _codaCin && e.jsxs("button", { className: "mac-v2-icon-btn", style: { width: "auto", padding: "0 10px", gap: 5, fontSize: 12.5, fontWeight: 600 }, title: "7obo 影视（在线版）", onClick: () => void codaOpenCinema(), children: [e.jsx(fn, { size: 15 }), e.jsx("span", { children: "影视" })] })] }), e.jsxs("div", { className: "mac-v2-right", children: [f && e.jsx("button", { className: "mac-v2-icon-btn", title: u ? "\u5207\u6362\u5230\u5217\u8868\u6837\u5F0F" : "\u5207\u6362\u5230\u5C01\u9762\u6D41", onClick: f, children: u ? y ? e.jsx(_i, { size: 16 }) : e.jsx(ui, { size: 16 }) : e.jsx(Ft, { size: 16 }) }), e.jsxs("div", { ref: b, style: { position: "relative" }, children: [e.jsxs("button", { className: "mac-v2-acct-btn", title: "\u5207\u6362\u8D26\u53F7", "aria-expanded": m, onClick: () => x(!m), children: [n != null && n.avatarUrl ? e.jsx("img", { src: n.avatarUrl, alt: "" }) : e.jsx(Fs, { size: 18 }), e.jsx("span", { children: (n == null ? void 0 : n.nickname) || (I == null ? void 0 : I.shortName) || "\u767B\u5F55" }), e.jsx(Dt, { size: 12 })] }), m && e.jsxs("div", { className: "dropdown-popover mac-pop", style: { top: "115%", right: 0, left: "auto", bottom: "auto" }, children: [L.map((i) => {
    var l, r;
    return e.jsxs("button", { className: "context-menu-item", onClick: () => {
      D !== i.id && Ke().setActiveSourceId(i.id), x(false);
    }, children: [e.jsx("i", { style: { background: ((l = i.palette) == null ? void 0 : l[0]) || "var(--accent)" } }), i.shortName, e.jsx("small", { children: ((r = E[i.id]) == null ? void 0 : r.nickname) || "\u672A\u767B\u5F55" }), (I == null ? void 0 : I.id) === i.id && e.jsx(it, { size: 15 })] }, i.id);
  }), e.jsxs("button", { className: "context-menu-item", onClick: () => Ke().setTab("account"), children: [e.jsx(Fs, { size: 16 }), "\u8D26\u53F7\u4E0E\u767B\u5F55\u7BA1\u7406"] })] })] }), e.jsx("button", { className: "mac-v2-icon-btn" + (j === "plugins" ? " active" : ""), title: "\u8BBE\u7F6E", onClick: () => Ke().setTab("plugins"), children: e.jsx(jn, { size: 16 }) }), e.jsxs("div", { className: "mac-v2-win-controls", "aria-label": "\u7A97\u53E3\u63A7\u5236", children: [e.jsx("button", { title: "\u6700\u5C0F\u5316", onClick: () => window.codaAPI.minimize(), children: e.jsx(Os, { size: 14 }) }), e.jsx("button", { title: "\u6700\u5927\u5316 / \u8FD8\u539F", onClick: () => window.codaAPI.maximize(), children: e.jsx(Gs, { size: 12 }) }), e.jsx("button", { className: "close", title: "\u6700\u5C0F\u5316\u5230\u6258\u76D8", onClick: () => window.codaAPI.close(), children: e.jsx(He, { size: 15 }) })] })] })] });
}
function Np() {
  const t = d((s) => s.isFullscreen);
  return e.jsxs("div", { className: "mac-v2-full-win-controls", "aria-label": "\u7A97\u53E3\u63A7\u5236", children: [e.jsx("button", { title: "\u6700\u5C0F\u5316", onClick: () => window.codaAPI.minimize(), children: e.jsx(Os, { size: 14 }) }), e.jsx("button", { title: t ? "\u9000\u51FA\u5168\u5C4F" : "\u6700\u5927\u5316 / \u8FD8\u539F", onClick: () => window.codaAPI.maximize(), children: e.jsx(Gs, { size: 12 }) }), e.jsx("button", { className: "close", title: "\u6700\u5C0F\u5316\u5230\u6258\u76D8", onClick: () => window.codaAPI.close(), children: e.jsx(He, { size: 15 }) })] });
}
function bo({ items: t, current: s, select: a }) {
  const o = t.findIndex(([u]) => u === s);
  return e.jsxs("nav", { className: "mac-group", "aria-label": t === ka ? "\u53D1\u73B0\u97F3\u4E50" : "\u4E2A\u4EBA\u97F3\u4E50", children: [e.jsx(bs, {}), e.jsx("span", { className: "mac-selection", style: { opacity: o < 0 ? 0 : 1, transform: "translateX(" + Math.max(o, 0) * 100 + "%)" } }), t.map(([u, f]) => e.jsx("button", { title: f, "aria-current": s === u ? "page" : void 0, onClick: () => a(u), children: e.jsx("svg", { viewBox: "0 0 28 28", width: u === "library" ? 24 : 22, height: u === "library" ? 24 : 22, fill: "currentColor", "aria-hidden": "true", children: Zi[u] }) }, u))] });
}
function Tp() {
  const t = d((o) => o.currentTrack ? o.currentTime : 0), s = d((o) => o.currentTrack ? o.duration : 0), a = Math.min(t / Math.max(1, s), 1) * 100;
  return e.jsx("input", { className: "mac-seek", "aria-label": "\u64AD\u653E\u8FDB\u5EA6", type: "range", min: 0, max: s || 1, step: 0.1, value: Math.min(t, s || 1), disabled: !s, title: Xe(t) + " / " + Xe(s), onChange: (o) => Ke().seekTo(Number(o.target.value)), style: { "--position": a + "%" } });
}
function Pp() {
  const t = d(At((s) => {
    var a, o;
    return { lyrics: s.lyrics, trackKey: ((a = s.currentTrack) == null ? void 0 : a.source) + ":" + ((o = s.currentTrack) == null ? void 0 : o.id), isPlaying: s.isPlaying, lyricOffsetMs: s.lyricOffsetMs, showTranslation: s.showTranslation, showRomaji: s.showRomaji, powerSaveMode: s.powerSaveMode, onSeek: s.seekTo };
  }));
  return e.jsx("div", { className: "mac-lyric-panel", children: e.jsx(Mr, { ...t }) });
}
function Ap({ close: t }) {
  const [s, a] = M.useState([]);
  M.useEffect(() => {
    var u;
    (u = navigator.mediaDevices) == null || u.enumerateDevices().then((f) => a(f.filter((y) => y.kind === "audiooutput" && y.deviceId && y.deviceId !== "default"))).catch(() => {
    });
  }, []);
  async function o(u) {
    try {
      await ve.selectAudioOutput(u), t();
    } catch {
      Ke().toast("\u65E0\u6CD5\u5207\u6362\u5230\u8FD9\u4E2A\u8BBE\u5907\uFF0C\u8BF7\u5728 Windows \u58F0\u97F3\u8BBE\u7F6E\u4E2D\u68C0\u67E5\u8F93\u51FA\u8BBE\u5907");
    }
  }
  return e.jsxs(e.Fragment, { children: [e.jsx("strong", { children: "\u64AD\u653E\u8BBE\u5907" }), e.jsxs("button", { className: "context-menu-item", onClick: () => void o(""), children: [e.jsx(la, { size: 16 }), "\u7CFB\u7EDF\u9ED8\u8BA4\u8F93\u51FA"] }), s.map((u, f) => e.jsxs("button", { className: "context-menu-item", onClick: () => void o(u.deviceId), children: [e.jsx(Xt, { size: 16 }), u.label || "\u97F3\u9891\u8F93\u51FA " + (f + 1)] }, u.deviceId))] });
}
function zr({ standalone: t = false }) {
  const [s, a] = M.useState(null), o = M.useRef(null), [u, f] = M.useState(t ? 840 : 620), y = M.useCallback(() => a(null), []);
  Zt(!!s, [o], y);
  const { track: m, mode: x, desktop: g, queue: p, volume: v, full: N, liked: c, locallyLiked: h } = d(At((w) => ({ track: w.currentTrack, mode: w.playMode, desktop: w.desktopLyricsEnabled, queue: w.queueDrawerOpen, volume: w.volume, full: w.nowPlayingOpen || w.drivingModeOpen, liked: !!w.currentTrack && w.isLiked(w.currentTrack), locallyLiked: !!w.currentTrack && w.isLocallyLiked(w.currentTrack) })));
  M.useEffect(() => {
    (N || p) && y();
  }, [N, p, y]), M.useEffect(() => {
    const w = new ResizeObserver(() => {
      var S;
      return f(((S = o.current) == null ? void 0 : S.clientWidth) || 0);
    });
    return w.observe(o.current), () => w.disconnect();
  }, []);
  const b = (w) => a((S) => S === w ? null : w), T = () => {
    m && Ke().setNowPlayingOpen(true);
  }, j = M.useRef(null), L = () => Ke().setPlayMode(x === "shuffle" ? "sequence" : "shuffle"), D = () => Ke().setPlayMode(x === "loop" ? "single" : x === "single" ? "sequence" : "loop"), E = e.jsx("button", { title: "\u968F\u673A\u64AD\u653E", disabled: !m, "aria-pressed": x === "shuffle", onClick: L, children: e.jsx(Ts, { size: 15 }) }), I = e.jsx("button", { title: "\u5FAA\u73AF\u6A21\u5F0F", disabled: !m, "aria-pressed": x === "loop" || x === "single", onClick: D, children: x === "single" ? e.jsx(hi, { size: 15 }) : e.jsx(Ns, { size: 15 }) }), n = e.jsx("button", { title: "\u684C\u9762\u6B4C\u8BCD", disabled: !m, "aria-pressed": g, onClick: () => void Ke().toggleDesktopLyrics(), children: e.jsx(kd, { size: 17 }) }), i = e.jsxs(e.Fragment, { children: [e.jsx("button", { title: "\u6B4C\u8BCD", disabled: !m, "aria-pressed": s === "lyrics", onClick: () => b("lyrics"), children: e.jsx(hs, { size: 17 }) }), e.jsx("button", { title: "\u64AD\u653E\u5217\u8868", "data-queue-toggle": "true", "aria-pressed": p, onClick: () => {
    y(), Ke().setQueueDrawerOpen(!p);
  }, children: e.jsx(ui, { size: 19 }) })] }), l = e.jsx("button", { title: "\u66F4\u591A\u64CD\u4F5C", "aria-expanded": s === "more", onClick: () => b("more"), children: e.jsx(pn, { size: 18 }) }), r = u >= 420;
  return e.jsxs("div", { className: "mac-capsule" + (t ? " standalone" : ""), ref: o, onPointerDown: (w) => {
    w.button !== 0 || !(w.target instanceof Element) || w.target.closest("input,.mac-pop") || w.target.closest("button") && !w.target.closest(".mac-cover,.mac-track-text") || ((w.target.closest("button") || w.currentTarget).setPointerCapture(w.pointerId), j.current = w.clientY);
  }, onPointerCancel: () => {
    j.current = null;
  }, onPointerUp: (w) => {
    j.current != null && j.current - w.clientY > 24 && T(), j.current = null;
  }, children: [e.jsx(bs, {}), r && e.jsxs("div", { className: "mac-transport", children: [u >= 520 && E, e.jsx(Yi, {}), u >= 520 && I] }), e.jsxs("div", { className: "mac-current", children: [e.jsx("button", { title: "\u5C55\u5F00\u6B63\u5728\u64AD\u653E", className: "mac-cover", onClick: T, children: m != null && m.coverUrl ? e.jsx("img", { draggable: false, src: m.coverUrl, alt: "" }) : e.jsx(ps, { size: 18 }) }), e.jsxs("div", { className: "mac-track-text", children: [e.jsxs("div", { children: [e.jsx("button", { onClick: T, title: m == null ? void 0 : m.title, children: (m == null ? void 0 : m.title) || "\u672A\u5728\u64AD\u653E" }), m && e.jsx("button", { className: "mac-star", title: h ? "\u5DF2\u6536\u85CF\u5230 Coda \u672C\u673A\uFF08\u70B9\u51FB\u53D6\u6D88\uFF09" : "\u4EC5\u6536\u85CF\u5230 Coda \u672C\u673A", "aria-pressed": h, onClick: () => Ke().toggleLocalLike(m), children: e.jsx(tt, { fill: h ? "currentColor" : "none", size: 14 }) }), m && e.jsx("button", { className: "mac-star", title: "\u559C\u6B22\uFF08\u542B\u5E73\u53F0\u540C\u6B65\uFF09", "aria-pressed": c, onClick: () => void Ke().toggleLike(m), children: e.jsx(da, { fill: c ? "currentColor" : "none", size: 14 }) })] }), e.jsx("button", { onClick: T, title: m == null ? void 0 : m.artists, children: m ? [m.artists, m.album].filter(Boolean).join(" \u2014 ") : "Coda" })] }), u >= 600 && n, r && l, e.jsx(Tp, {})] }), r ? e.jsxs("div", { className: "mac-utility", children: [u >= 480 && i, e.jsx("button", { title: "\u64AD\u653E\u8BBE\u5907", onClick: () => b("device"), children: e.jsx(la, { size: 18 }) }), e.jsx("button", { title: "\u97F3\u91CF", onClick: () => b("volume"), onWheel: (w) => Ke().setVolume(v - Math.sign(w.deltaY) * 0.04), children: v ? e.jsx(Xt, { size: 18, fill: "currentColor" }) : e.jsx(Sn, { size: 17 }) })] }) : e.jsxs(e.Fragment, { children: [e.jsx(Yi, {}), u >= 310 && l] }), s && e.jsxs("div", { className: "dropdown-popover mac-pop mac-" + s, role: "group", children: [s === "volume" && e.jsxs("label", { children: [e.jsx(Xt, { size: 17 }), e.jsx(Cn, { className: "mac-vol-slider", ariaLabel: "\u97F3\u91CF" }), Math.round(100 * v), "%"] }), s === "device" && e.jsx(Ap, { close: y }), s === "lyrics" && e.jsxs(e.Fragment, { children: [e.jsxs("header", { children: ["\u6B4C\u8BCD", e.jsx("button", { title: "\u5173\u95ED\u6B4C\u8BCD", onClick: y, children: e.jsx(He, { size: 16 }) })] }), e.jsx(Pp, {})] }), s === "more" && e.jsxs(e.Fragment, { children: [u < 600 && e.jsxs("div", { className: "mac-utility", children: [u < 520 && e.jsxs(e.Fragment, { children: [E, I] }), n, u < 480 && i] }), e.jsxs("button", { className: "context-menu-item", disabled: !m, onClick: T, children: [e.jsx(ps, { size: 16 }), "\u6B63\u5728\u64AD\u653E"] }), e.jsxs("button", { className: "context-menu-item", disabled: !m, onClick: () => {
    y(), Ke().toggleLocalLike(m);
  }, children: [e.jsx(tt, { size: 16, fill: h ? "currentColor" : "none" }), h ? "\u4ECE Coda \u672C\u673A\u53D6\u6D88\u6536\u85CF" : "\u4EC5\u6536\u85CF\u5230 Coda \u672C\u673A"] }), e.jsxs("button", { className: "context-menu-item", disabled: !m, onClick: () => {
    y(), Ke().downloadCurrentTrack();
  }, children: [e.jsx(Tt, { size: 16 }), "\u4E0B\u8F7D\u6B4C\u66F2"] }), e.jsxs("button", { className: "context-menu-item", disabled: !m, onClick: () => {
    y(), Ke().setDrivingModeOpen(true);
  }, children: [e.jsx(qs, { size: 16 }), "\u97F3\u6548\u4E0E\u8C03\u8282"] }), e.jsxs("button", { className: "context-menu-item", disabled: !m, onClick: () => {
    y(), navigator.clipboard.writeText(m.title + " - " + m.artists).then(() => Ke().toast("\u5DF2\u590D\u5236\u6B4C\u540D\u4E0E\u6B4C\u624B"), () => Ke().toast("\u590D\u5236\u5931\u8D25"));
  }, children: [e.jsx(di, { size: 16 }), "\u590D\u5236\u6B4C\u540D\u4E0E\u6B4C\u624B"] }), e.jsxs("button", { className: "context-menu-item", disabled: !m, onClick: (w) => {
    y(), Ke().openTrackContextMenu(w.clientX, w.clientY, m);
  }, children: [e.jsx(pn, { size: 16 }), "\u6B4C\u66F2\u64CD\u4F5C"] })] })] })] });
}
function zp(t) {
  return e.jsxs("div", { className: "mac-dock", children: [e.jsx(bo, { items: ka, ...t }), e.jsx(zr, {}), e.jsx(bo, { items: Ji, ...t })] });
}
function Lp() {
  return e.jsx("div", { className: "mac-dock mac-v2-dock", children: e.jsx(zr, { standalone: true }) });
}
function Ip(t, s, a, o) {
  const u = a.order[s] || [], f = [...t].sort((x, g) => {
    const p = De(x), v = De(g), N = u.indexOf(p), c = u.indexOf(v);
    return N < 0 && c < 0 ? 0 : N < 0 ? 1 : c < 0 ? -1 : N - c;
  }), y = f.filter((x) => a.hidden[`${s}::${De(x)}`]).length;
  return { visible: o ? f : f.filter((x) => !a.hidden[`${s}::${De(x)}`]), hiddenCount: y, sorted: f };
}
function Di({ title: t, scopeKey: s, list: a, showHidden: o, action: u, extraTools: f, prefixSlot: y }) {
  const m = d((h) => h.playlistPrefs), [x, g] = M.useState(false), { visible: p, hiddenCount: v, sorted: N } = M.useMemo(() => Ip(a, s, m, o || x), [a, s, m, o, x]);
  if (!y && p.length === 0 && !o && !x) return null;
  const c = (h, b) => {
    const T = N.map(De), j = h + b;
    j < 0 || j >= T.length || ([T[h], T[j]] = [T[j], T[h]], fe().setPlaylistOrder(s, T));
  };
  return e.jsxs(Nt, { title: t, action: u, tools: e.jsxs(e.Fragment, { children: [f, a.length > 0 && e.jsx("button", { className: "mac-link", title: "\u81EA\u5B9A\u4E49\u6B4C\u5355\u987A\u5E8F\u4E0E\u9690\u85CF", onClick: () => g(!x), children: x ? "\u5B8C\u6210\u6574\u7406" : v > 0 ? `\u6574\u7406 (${v} \u9690\u85CF)` : "\u6574\u7406" })] }), children: [y, p.map((h) => {
    const b = De(h), T = !!m.hidden[`${s}::${b}`], j = N.findIndex((L) => De(L) === b);
    return e.jsxs("div", { className: "mac-managed-tile" + (T ? " is-hidden" : ""), children: [e.jsx(Vs, { pl: h }), x && e.jsxs("div", { className: "mac-tile-manage-bar", children: [e.jsx("button", { title: "\u5DE6\u79FB", disabled: j <= 0, onClick: () => c(j, -1), children: e.jsx(Bs, { size: 12 }) }), e.jsx("button", { title: "\u53F3\u79FB", disabled: j >= N.length - 1, onClick: () => c(j, 1), children: e.jsx(ea, { size: 12 }) }), e.jsx("button", { title: T ? "\u53D6\u6D88\u9690\u85CF" : "\u9690\u85CF\u6B64\u6B4C\u5355\uFF08\u4E0D\u5F71\u54CD\u8BA2\u9605\uFF09", onClick: () => fe().togglePlaylistHidden(s, b), children: T ? e.jsx(Wo, { size: 12 }) : e.jsx(qo, { size: 12 }) })] })] }, b);
  })] });
}
function $p() {
  var i, l;
  const { platformCreatedPlaylists: t, platformSubscribedPlaylists: s, localPlaylists: a, unmatchedTransferTracks: o, localTracks: u, accounts: f, activeSourceId: y, activeSources: m, playlistPrefs: x, scanProgress: g } = d(At((r) => ({ platformCreatedPlaylists: r.platformCreatedPlaylists, platformSubscribedPlaylists: r.platformSubscribedPlaylists, localPlaylists: r.localPlaylists, unmatchedTransferTracks: r.unmatchedTransferTracks, localTracks: r.localTracks, accounts: r.accounts, activeSourceId: r.activeSourceId, activeSources: r.activeSources, playlistPrefs: r.playlistPrefs, scanProgress: r.scanProgress }))), [p, v] = M.useState(false), [N, c] = M.useState(""), [h, b] = M.useState(false), T = f[y], j = m.find((r) => r.id === y), L = (T == null ? void 0 : T.userId) || (T == null ? void 0 : T.nickname) || "anon", D = Object.keys(x.hidden || {}).length, E = [["liked", "\u559C\u6B22", tt], ["unmatched", `\u672A\u6D41\u8F6C\u6B4C\u66F2${o.length ? ` (${o.length})` : ""}`, Nl], ["cloud", "\u4E91\u76D8", ci], ["recent", "\u6700\u8FD1", Qt], ["local", "\u4E0B\u8F7D", Do], ["collections", "\u6536\u85CF", da], ["stats", "\u542C\u6B4C\u62A5\u544A", bl]], I = m.filter((r) => f[r.id]).sort((r, w) => +(w.id === y) - +(r.id === y)), n = T || f[(i = I[0]) == null ? void 0 : i.id];
  return e.jsxs("div", { className: "mac-discovery", children: [e.jsxs("div", { className: "mac-profile", children: [e.jsx("button", { className: "mac-avatars", title: "\u97F3\u4E50\u8D26\u53F7", onClick: () => fe().setTab("account"), children: I.length ? I.map((r) => { var _ac; return ((_ac = f[r.id]) == null ? void 0 : _ac.avatarUrl) ? e.jsx("img", { alt: r.shortName, src: _ac.avatarUrl }, r.id) : e.jsx(Fs, {}, r.id); }) : e.jsx(Fs, {}) }), e.jsxs("div", { className: "mac-profile-info", children: [e.jsxs("div", { children: [I.length ? I.map((r) => e.jsx(Ar, { id: r.id, name: r.shortName, size: 16 }, r.id)) : e.jsx("img", { src: "./icon.png", width: "16", alt: "" }), I.length < 2 && (((l = I[0]) == null ? void 0 : l.name) || (j == null ? void 0 : j.name) || "Coda")] }), e.jsx("button", { className: "mac-profile-name", onClick: () => fe().setTab("account"), children: (n == null ? void 0 : n.nickname) || "\u767B\u5F55 Coda" }), e.jsx("div", { className: "mac-library-head", children: E.filter(([r]) => (r !== "cloud" || m.some((w) => ct(w, "coda.cloud@1", "getCloudTracks"))) && (r !== "unmatched" || o.length > 0)).map(([r, w, S]) => e.jsxs("button", { title: w, onClick: () => fe().setTab(r), children: [e.jsx(S, { size: 18 }), w] }, r)) })] })] }), e.jsxs("div", { className: "mac-library-head", children: [e.jsxs("button", { onClick: () => fe().setTab("files"), children: [e.jsx(Yo, {}), "\u672C\u5730\u97F3\u4E50 \xB7 ", u.length, " \u9996"] }), e.jsxs("button", { onClick: () => void fe().scanLocalFolder(), children: [e.jsx(Pt, {}), "\u5BFC\u5165\u6587\u4EF6\u5939"] }), e.jsxs("button", { onClick: () => void fe().scanLocalFiles(), children: [e.jsx(mn, {}), "\u5BFC\u5165\u97F3\u9891\u6587\u4EF6"] }), e.jsxs("button", { onClick: () => {
    fe().syncPlatformLibrary(), fe().syncAllPlatformLikes(true);
  }, children: [e.jsx(st, {}), "\u540C\u6B65\u591A\u5E73\u53F0\u8D44\u6599\u5E93"] }), D > 0 && e.jsxs("button", { onClick: () => b(!h), children: [h ? e.jsx(qo, { size: 16 }) : e.jsx(Wo, { size: 16 }), h ? "\u6062\u590D\u9690\u85CF\u72B6\u6001" : `\u663E\u793A\u5168\u90E8 (${D} \u9690\u85CF)`] })] }), g && e.jsxs("div", { className: "mac-scan-banner", role: "status", children: ["\u6B63\u5728\u540E\u53F0\u626B\u63CF\u672C\u5730\u97F3\u4E50\uFF08", g.done, " / ", g.total, "\uFF09\xB7 ", g.current] }), e.jsx(Di, { title: "Coda \u6B4C\u5355", scopeKey: "coda", list: a, showHidden: h, extraTools: e.jsx("button", { title: "\u65B0\u5EFA Coda \u6B4C\u5355", onClick: () => v(!p), children: e.jsx(Bt, {}) }), prefixSlot: p ? e.jsxs("form", { className: "mac-create", onSubmit: (r) => {
    r.preventDefault(), N.trim() && (fe().createLocalPlaylist(N.trim()), c(""), v(false));
  }, children: [e.jsx("input", { autoFocus: true, placeholder: "Coda \u6B4C\u5355\u540D\u79F0", value: N, onChange: (r) => c(r.target.value), maxLength: 70 }), e.jsx("button", { type: "submit", children: "\u521B\u5EFA" }), e.jsx("button", { type: "button", onClick: () => v(false), children: "\u53D6\u6D88" })] }) : a.length ? null : e.jsxs("button", { className: "mac-create", onClick: () => v(true), children: [e.jsx(Bt, {}), "\u65B0\u5EFA Coda \u6B4C\u5355"] }) }), e.jsx(Di, { title: "\u521B\u5EFA\u7684\u5E73\u53F0\u6B4C\u5355", scopeKey: `created:${y}:${L}`, list: t, showHidden: h }), e.jsx(Di, { title: "\u6536\u85CF\u7684\u5E73\u53F0\u6B4C\u5355", scopeKey: `saved:${y}:${L}`, list: s, showHidden: h, action: () => fe().setTab("collections") })] });
}
function Ep() {
  const [t, s] = M.useState("\u4E13\u8F91"), [a, o] = M.useState(""), [u, f] = M.useState({ albums: [], artists: [] }), [y, m] = M.useState(false), x = d((c) => c.activeSources), g = d((c) => c.accounts), p = d((c) => c.platformSubscribedPlaylists);
  M.useEffect(() => {
    let c = true;
    return m(true), Promise.all(x.filter((h) => g[h.id]).map(async (h) => {
      const b = async (L) => {
        if (!ct(h, "library@1", L)) return [];
        try {
          return kt(await window.codaAPI.invokePlugin(h.id, "library@1", L, []));
        } catch {
          return [];
        }
      }, [T, j] = await Promise.all([b("getUserAlbums"), b("getFollowedArtists")]);
      return { albums: T.map((L) => ({ ...L, id: String(L.id), source: h.id, title: String(L.title || L.name || "\u4E13\u8F91") })), artists: j.map((L) => ({ ...L, id: String(L.id), source: h.id, name: String(L.name || L.title || "\u6B4C\u624B") })) };
    })).then((h) => {
      c && (f({ albums: h.flatMap((b) => b.albums), artists: h.flatMap((b) => b.artists) }), m(false));
    }), () => {
      c = false;
    };
  }, [x, g]);
  const v = (c) => c.toLowerCase().includes(a.trim().toLowerCase()), N = t === "\u4E13\u8F91" ? u.albums.filter((c) => v(c.title)).map((c) => e.jsx(Hs, { title: c.title, url: c.coverUrl, open: () => fe().openAlbum(c) }, De(c))) : t === "\u6B4C\u624B" ? u.artists.filter((c) => v(c.name)).map((c) => e.jsx(Hs, { round: true, title: c.name, url: c.coverUrl, open: () => fe().openArtist(c) }, De(c))) : p.filter((c) => v(c.title)).map((c) => e.jsx(Vs, { pl: c }, De(c)));
  return e.jsxs("div", { className: "mac-discovery", children: [e.jsxs("div", { className: "mac-heading", children: [e.jsx("h1", { children: "\u6211\u7684\u6536\u85CF" }), e.jsx("div", { className: "mac-segments", children: ["\u4E13\u8F91", "\u6B4C\u624B", "\u6B4C\u5355"].map((c) => e.jsx("button", { "aria-pressed": t === c, onClick: () => s(c), children: c }, c)) }), e.jsx(Tr, { value: a, change: o, placeholder: "\u5728\u6536\u85CF\u4E2D\u641C\u7D22" })] }), N.length ? e.jsx("div", { className: "mac-tile-grid", children: N }) : e.jsx(Ss, { loading: y, action: () => fe().setTab("liked"), label: "\u6211\u559C\u6B22\u7684\u97F3\u4E50", children: a ? "\u6CA1\u6709\u5339\u914D\u7ED3\u679C" : "\u6682\u672A\u627E\u5230\u6536\u85CF\u7684" + t })] });
}
const Dp = { liked: "\u6211\u559C\u6B22\u7684\u97F3\u4E50", local: "\u5DF2\u4E0B\u8F7D", files: "\u672C\u5730\u97F3\u4E50", recent: "\u6700\u8FD1\u64AD\u653E", cloud: "\u97F3\u4E50\u4E91\u76D8", unmatched: "\u672A\u6D41\u8F6C\u6B4C\u66F2" }, Bp = /* @__PURE__ */ new Set(["apple-music", "bodian"]);
function Rp({ flow: t }) {
  var re, le;
  const { tab: s, pl: a, alb: o, art: u, id: f, srcs: y, accounts: m, liked: x, platformLikedBySource: g, recent: p, history: v, downloads: N, local: c, unmatched: h, activeDownloads: b, scanProgress: T, now: j, layoutMode: L } = d(At((Q) => ({ tab: Q.activeTab, pl: Q.detailPlaylist, alb: Q.detailAlbum, art: Q.detailArtist, id: Q.activeSourceId, srcs: Q.activeSources, accounts: Q.accounts, liked: Q.likedTracks, platformLikedBySource: Q.platformLikedBySource, recent: Q.platformRecentTracks, history: Q.activeTab === "recent" ? fa(Q) : void 0, downloads: Q.downloadedTracks, local: Q.localTracks, unmatched: Q.unmatchedTransferTracks, activeDownloads: Q.activeDownloads, scanProgress: Q.scanProgress, now: Q.currentTrack, layoutMode: Q.layoutMode }))), [D, E] = M.useState({ songs: [] }), [I, n] = M.useState(false), [i, l] = M.useState(""), [r, w] = M.useState(""), [S, P] = M.useState(false), [k, A] = M.useState(false), [R, F] = M.useState("\u9ED8\u8BA4\u6392\u5E8F"), [q, $] = M.useState(0), [V, X] = M.useState("all"), B = Dp[s] || (s === "album" ? o == null ? void 0 : o.title : s === "artist" ? u == null ? void 0 : u.name : a == null ? void 0 : a.title) || "\u6B4C\u66F2", U = M.useRef(null);
  M.useEffect(() => {
    X(s === "recent" ? "local" : "all"), A(false), P(false), w("");
  }, [s, a == null ? void 0 : a.id, o == null ? void 0 : o.id, u == null ? void 0 : u.id]), M.useEffect(() => {
    s === "liked" && fe().syncAllPlatformLikes();
  }, [s]), M.useEffect(() => {
    let Q = true;
    async function ce() {
      var ue, xe, Se, Ae;
      if (s === "playlist" && a) return Nr(a);
      if (s === "album" && o || s === "artist" && u) {
        const je = s === "album" ? o : u, pe = await window.codaAPI.invokePlugin(je.source, "catalog@1", s === "album" ? "getAlbumDetail" : "getArtistDetail", [s === "album" ? { id: je.id, title: B } : { id: je.id, name: B }]);
        return { songs: kt((pe == null ? void 0 : pe.songs) || (pe == null ? void 0 : pe.tracks)).map((Z) => $e(Z, je.source)), coverUrl: je.coverUrl || ((ue = pe == null ? void 0 : pe.album) == null ? void 0 : ue.coverUrl) || ((xe = pe == null ? void 0 : pe.artist) == null ? void 0 : xe.coverUrl), description: je.description || ((Se = pe == null ? void 0 : pe.artist) == null ? void 0 : Se.description) || ((Ae = pe == null ? void 0 : pe.album) == null ? void 0 : Ae.description), albums: kt(pe == null ? void 0 : pe.albums).map((Z) => ({ ...Z, id: String(Z.id), title: Z.title || Z.name, source: je.source })) };
      }
      if (s === "cloud") {
        const je = y.filter((he) => m[he.id] && ct(he, "coda.cloud@1", "getCloudTracks")), pe = je.find((he) => he.id === f) || je[0];
        if (!pe) throw Error("\u8BF7\u5148\u767B\u5F55\u652F\u6301\u97F3\u4E50\u4E91\u76D8\u7684\u5E73\u53F0");
        const Z = await window.codaAPI.invokePlugin(pe.id, "coda.cloud@1", "getCloudTracks", []);
        return { songs: kt(Z).filter((he) => he.song).map((he) => {
          var Re;
          const Ne = $e(he.song, pe.id);
          return { ...Ne, kind: "cloud", cloudMeta: { cloudId: he.cloudId, fileId: he.fileId, fileName: he.fileName, fileSize: he.fileSize, accountKey: ((Re = m[pe.id]) == null ? void 0 : Re.userId) || "" }, data: { ...Ne.data || {}, isCloud: true, cloudId: he.cloudId, fileId: he.fileId, fileName: he.fileName } };
        }) };
      }
      return { songs: [] };
    }
    return n(true), l(""), ce().then((ue) => {
      Q && E(ue);
    }).catch((ue) => {
      Q && (l(ue.message || "\u8F7D\u5165\u5931\u8D25"), E({ songs: [] }));
    }).finally(() => {
      Q && n(false);
    }), () => {
      Q = false;
    };
  }, [s, f, y, m, q, a, o, u, B]);
  const ee = M.useMemo(() => y.filter((Q) => !!m[Q.id]), [y, m]), O = M.useMemo(() => {
    var Q;
    switch (s) {
      case "liked":
        return V === "local" ? x : V !== "all" ? ((Q = g[V]) == null ? void 0 : Q.tracks) || [] : ma(x, g, y, m);
      case "files":
        return c;
      case "local":
        return N;
      case "unmatched":
        return h;
      case "recent":
        return V === "platform" ? p : Cr(v ?? []);
      default:
        return D.songs;
    }
  }, [s, V, x, g, y, m, c, N, h, p, v, D]), W = M.useMemo(() => {
    const Q = r.trim().toLowerCase(), ce = O.filter((ue) => !Q || [ue.title, ue.artists, ue.album].join(" ").toLowerCase().includes(Q));
    return R === "\u5012\u5E8F" && ce.reverse(), R === "\u6B4C\u540D" && ce.sort((ue, xe) => ue.title.localeCompare(xe.title, "zh-CN")), R === "\u6B4C\u624B" && ce.sort((ue, xe) => ue.artists.localeCompare(xe.artists, "zh-CN")), ce;
  }, [O, r, R]), te = D.coverUrl || ((re = O[0]) == null ? void 0 : re.coverUrl), J = s === "playlist" && a && !a.isLocal && (D.isOwned === true || a.isOwned === true) && !a.isLiked && !Bp.has(a.source) && !!m[a.source] && y.some((Q) => Q.id === a.source && ct(Q, "mutations@1", "updatePlaylistTracks")) ? async (Q) => {
    if (!(!a || !Q.length) && window.confirm(`\u786E\u8BA4\u4ECE\u5E73\u53F0\u81EA\u5EFA\u6B4C\u5355\u300C${a.title}\u300D\u79FB\u9664\u8FD9 ${Q.length} \u9996\u6B4C\u66F2\uFF1F`)) try {
      await window.codaAPI.invokePlugin(a.source, "mutations@1", "updatePlaylistTracks", [{ id: a.id, title: a.title, data: a.data }, Q.map((ce) => ({ id: ce.id, title: ce.title, artists: ce.artists, data: ce.data })), false]), fe().toast(`\u5DF2\u4ECE\u300C${a.title}\u300D\u79FB\u9664 ${Q.length} \u9996\u6B4C\u66F2`), $((ce) => ce + 1);
    } catch (ce) {
      fe().toast((ce == null ? void 0 : ce.message) || "\u5E73\u53F0\u6279\u91CF\u79FB\u9664\u5931\u8D25");
    }
  } : void 0, ne = { localPlaylistId: s === "playlist" && (a == null ? void 0 : a.source) === "local" ? a.id : void 0, isLocal: s === "files", isDownloaded: s === "local" }, _ = d((Q) => Q.subscribedAlbums), me = d((Q) => Q.subscribedPlaylists), de = s === "album" && o ? !!_[`${o.source}:${o.id}`] : false, ye = s === "playlist" && a && !a.isLocal ? !!me[`${a.source}:${a.id}`] : false, K = e.jsxs("div", { className: "mac-actions", children: [s === "album" && o && e.jsxs("button", { "data-subscribe-album": true, className: de ? "active" : "", title: de ? "\u5DF2\u6536\u85CF\u6574\u5F20\u4E13\u8F91" : "\u6536\u85CF\u6574\u5F20\u4E13\u8F91", onClick: () => void fe().toggleSubscribeAlbum(o), children: [e.jsx(tt, { size: 15, fill: de ? "currentColor" : "none" }), de ? "\u5DF2\u6536\u85CF\u4E13\u8F91" : "\u6536\u85CF\u4E13\u8F91"] }), s === "playlist" && a && !a.isLocal && e.jsxs("button", { "data-subscribe-playlist": true, className: ye ? "active" : "", title: ye ? "\u5DF2\u6536\u85CF\u6B4C\u5355" : "\u4E00\u952E\u6536\u85CF\u6574\u4E2A\u6B4C\u5355", onClick: () => void fe().toggleSubscribePlaylist(a), children: [e.jsx(tt, { size: 15, fill: ye ? "currentColor" : "none" }), ye ? "\u5DF2\u6536\u85CF\u6B4C\u5355" : "\u6536\u85CF\u6B4C\u5355"] }), s === "files" && e.jsxs(e.Fragment, { children: [e.jsx("button", { title: "\u5BFC\u5165\u672C\u5730\u6587\u4EF6\u5939", onClick: () => void fe().scanLocalFolder(), children: e.jsx(Pt, {}) }), e.jsx("button", { title: "\u5BFC\u5165\u97F3\u9891\u6587\u4EF6", onClick: () => void fe().scanLocalFiles(), children: e.jsx(mn, {}) }), e.jsx("button", { title: "\u626B\u63CF\u4E0B\u8F7D\u76EE\u5F55", onClick: () => void fe().scanDownloadsFolder(), children: e.jsx(Ia, {}) }), e.jsx("button", { title: "\u91CD\u65B0\u5173\u8054\u6539\u540D\u6216\u79FB\u52A8\u6587\u4EF6", onClick: () => void fe().relinkMissingFiles(), children: e.jsx(ni, {}) })] }), s === "local" && e.jsxs(e.Fragment, { children: [e.jsx("button", { title: "\u4E00\u952E\u5BFC\u51FA\u5DF2\u4E0B\u8F7D\u6B4C\u66F2\u5230\u6587\u4EF6\u5939", onClick: () => void fe().exportDownloadedTracks(N), children: "\u5BFC\u51FA" }), e.jsx("button", { title: "\u6253\u5F00\u4E0B\u8F7D\u76EE\u5F55", onClick: () => void window.codaAPI.openDownloadsDir(), children: e.jsx(Ia, {}) }), e.jsx("button", { title: "\u91CD\u65B0\u5173\u8054\u4E22\u5931\u6587\u4EF6", onClick: () => void fe().relinkMissingFiles(), children: e.jsx(ni, {}) }), e.jsx("button", { onClick: () => fe().setTab("files"), children: "\u672C\u5730\u97F3\u4E50" })] }), s === "unmatched" && h.length > 0 && e.jsxs(e.Fragment, { children: [e.jsxs("button", { onClick: () => fe().openTransferModal({ sourceLabel: "\u672A\u6D41\u8F6C\u6B4C\u66F2", tracks: h }), children: [e.jsx(un, { size: 15 }), " \u91CD\u65B0\u6D41\u8F6C (", h.length, ")"] }), e.jsx("button", { onClick: () => fe().clearUnmatchedTransferTracks(), children: "\u6E05\u7A7A" })] }), s === "liked" && e.jsxs(e.Fragment, { children: [e.jsxs("select", { "aria-label": "\u559C\u6B22\u6765\u6E90\u7B5B\u9009", value: V, onChange: (Q) => X(Q.target.value), children: [e.jsx("option", { value: "all", children: "\u5168\u90E8\u559C\u6B22" }), e.jsxs("option", { value: "local", children: ["Coda \u672C\u673A\u6536\u85CF (", x.length, ")"] }), ee.map((Q) => {
    var ce;
    return e.jsxs("option", { value: Q.id, children: [Q.shortName, " (", ((ce = g[Q.id]) == null ? void 0 : ce.tracks.length) || 0, ")"] }, Q.id);
  })] }), e.jsx("button", { title: "\u5237\u65B0\u5168\u90E8\u5E73\u53F0\u7EA2\u5FC3", onClick: () => void fe().syncAllPlatformLikes(true), children: e.jsx(st, {}) })] }), s === "recent" && e.jsxs(e.Fragment, { children: [e.jsxs("select", { "aria-label": "\u97F3\u4E50\u6765\u6E90", value: V, onChange: (Q) => X(Q.target.value), children: [e.jsx("option", { value: "local", children: "\u672C\u673A" }), e.jsx("option", { value: "platform", children: "\u5E73\u53F0" })] }), e.jsx("button", { title: "\u540C\u6B65\u8D44\u6599\u5E93", onClick: () => void fe().syncPlatformLibrary(), children: e.jsx(st, {}) })] }), s === "cloud" && e.jsx("button", { onClick: () => $((Q) => Q + 1), children: "\u5237\u65B0\u4E91\u76D8" }), s === "local" && b.map((Q) => e.jsxs("small", { children: [Q.track.title, " \xB7 ", Math.round(Q.percent), "%"] }, Q.downloadId))] });
  if (t && !i && W.length) return e.jsxs(e.Fragment, { children: [e.jsx(fs, { title: B, tracks: W, showBack: false, fallbackCover: te, context: ne }), e.jsx("div", { className: "mac-flow-tools", children: K })] });
  const oe = () => {
    var Q, ce;
    return (ce = (Q = U.current) == null ? void 0 : Q.querySelector("[data-playing]")) == null ? void 0 : ce.scrollIntoView({ behavior: "smooth", block: "center" });
  }, ie = L === "mac_wide_v2";
  return e.jsxs("div", { className: "mac-split" + (ie ? " mac-split-v2" : ""), children: [e.jsx("aside", { children: e.jsxs("div", { className: "mac-hero", children: [e.jsxs("div", { className: "mac-hero-art-wrap", children: [e.jsx(vn, { title: B, url: te, round: s === "artist" }), e.jsxs("div", { className: "mac-hero-corner-tools", children: [e.jsx("button", { type: "button", className: "mac-corner-btn" + (S || r ? " active" : ""), title: "\u5728\u5217\u8868\u5185\u641C\u7D22", onClick: () => P(!S), children: e.jsx(ms, { size: 14 }) }), e.jsx("button", { type: "button", className: "mac-corner-btn" + (k ? " active" : ""), title: "\u591A\u9009\u6279\u91CF\u7BA1\u7406 (Ctrl / Shift / Ctrl+A)", onClick: () => A(!k), children: e.jsx(tr, { size: 14 }) }), W.length > 0 && e.jsx("button", { type: "button", className: "mac-corner-btn", title: "\u6B4C\u5355\u6D41\u8F6C / \u590D\u5236\u5230 Coda \u6216\u5176\u4ED6\u5E73\u53F0", onClick: () => fe().openTransferModal({ sourceLabel: B, tracks: W }), children: e.jsx(un, { size: 14 }) })] })] }), (S || !ie) && e.jsx(Tr, { value: r, change: w, placeholder: "\u5728" + (s === "playlist" ? "\u6B4C\u5355" : s === "album" ? "\u4E13\u8F91" : B) + "\u4E2D\u641C\u7D22" }), e.jsx("h1", { children: B }), s === "album" && (o == null ? void 0 : o.artists) && e.jsx("b", { children: o.artists }), e.jsxs("small", { children: [O.length, " \u9996\u6B4C\u66F2", O.length ? " \xB7 " + Math.ceil(O.reduce((Q, ce) => Q + (ce.durationMs || 0), 0) / 6e4) + " \u5206\u949F" : ""] }), s === "liked" && V !== "all" && V !== "local" && g[V] && e.jsx("small", { style: { opacity: 0.7 }, children: g[V].error ? g[V].error : `\u4E0A\u6B21\u540C\u6B65\uFF1A${new Date(g[V].syncedAt).toLocaleTimeString()}` }), D.description && e.jsx("p", { title: D.description, children: D.description }), e.jsxs("div", { className: "mac-actions mac-play-row", children: [e.jsx("button", { title: "\u968F\u673A\u64AD\u653E", disabled: !W.length, onClick: () => {
    fe().setPlayMode("shuffle"), fe().playTrack(W[Math.floor(Math.random() * W.length)], W);
  }, children: e.jsx(Ts, {}) }), e.jsxs("button", { disabled: !W.length, onClick: () => void fe().playTrack(W[0], W), children: [e.jsx(Be, { fill: "currentColor" }), "\u64AD\u653E"] }), e.jsxs("label", { title: "\u6392\u5E8F", children: [e.jsx(Eo, {}), e.jsx("select", { "aria-label": "\u6392\u5E8F", value: R, onChange: (Q) => F(Q.target.value), children: ["\u9ED8\u8BA4\u6392\u5E8F", "\u5012\u5E8F", "\u6B4C\u540D", "\u6B4C\u624B"].map((Q) => e.jsx("option", { children: Q }, Q)) })] })] }), s === "playlist" && a && !a.isLocal && W.length > 0 && e.jsxs("div", { className: "mac-actions", children: [e.jsxs("button", { onClick: () => fe().importPlaylistToCoda(a.title, W), children: [e.jsx(Pt, { size: 14 }), " \u5BFC\u5165\u4E3A Coda \u6B4C\u5355"] }), e.jsxs("button", { onClick: () => fe().openTransferModal({ sourceLabel: B, tracks: W }), children: [e.jsx(un, { size: 14 }), " \u6B4C\u5355\u6D41\u8F6C"] })] }), K] }) }), e.jsxs("div", { className: "mac-list", ref: U, children: [T && (s === "files" || s === "local") && e.jsxs("div", { className: "mac-scan-banner", role: "status", children: ["\u540E\u53F0\u626B\u63CF\u4E2D (", T.done, "/", T.total, ")\uFF1A", T.current] }), W.length ? e.jsx(ri, { tracks: W, context: ne, selectable: k || s === "liked" || s === "playlist" || s === "unmatched", sourceLabel: B, onPlatformBatchRemove: J }) : e.jsx(Ss, { loading: I, action: i ? () => s === "cloud" ? fe().setTab("account") : $((Q) => Q + 1) : void 0, label: s === "cloud" ? "\u8D26\u53F7\u7BA1\u7406" : "\u91CD\u8BD5", children: i || (r ? "\u6CA1\u6709\u5339\u914D\u7684\u6B4C\u66F2" : "\u6682\u65E0\u6B4C\u66F2") }), !!((le = D.albums) != null && le.length) && e.jsx(Nt, { title: "\u4E13\u8F91", children: D.albums.map((Q) => e.jsx(Hs, { title: Q.title, url: Q.coverUrl, open: () => fe().openAlbum(Q) }, De(Q))) })] }), j && W.some((Q) => De(Q) === De(j)) && e.jsx("button", { className: "mac-orb mac-locate", title: "\u5B9A\u4F4D\u5F53\u524D\u64AD\u653E", onClick: oe, children: e.jsx(na, {}) })] });
}
function Fp(t) {
  return Array.from({ length: Math.max(0, ...t.map((s) => s.length)) }, (s, a) => t.flatMap((o) => a < o.length ? [o[a]] : [])).flat();
}
async function _p(t) {
  var E;
  const s = t.id;
  async function a(I, n, i = []) {
    if (!ct(t, I, n)) return [];
    try {
      return kt(await window.codaAPI.invokePlugin(s, I, n, i));
    } catch {
      return [];
    }
  }
  const o = "recommendations@1", u = "coda.browse@1", f = "coda.home@1", [y, m, x, g] = await Promise.all([a(o, "getDailySongs"), ct(t, o, "getRecommendedSongs") ? a(o, "getRecommendedSongs") : a(f, "getHomeSongs", [0]), ct(t, o, "getRecommendedCollections") ? a(o, "getRecommendedCollections", [18]) : a(u, "getCategoryPlaylists", ["\u5168\u90E8", "hot", 18, 0]), a(u, "getRadarPlaylists")]), p = y.map((I) => $e(I, s)), v = m.map((I) => $e(I, s)), N = x.map((I) => ut(I, s)), c = g.map((I) => ut(I, s)), h = Array.from(new Set([...p, ...v, ...N, ...c].map((I) => I.coverUrl).filter(Boolean))), b = [];
  if (p.length) {
    const I = s === "qq" ? "\u6BCF\u65E5 30 \u9996" : "\u6BCF\u65E5\u63A8\u8350", n = { source: s, id: "daily-" + s, title: I, tracks: p, isLocal: true, coverUrl: h[0] };
    b.push({ id: "daily:" + s, label: "\u4E13\u5C5E\u63A8\u8350", src: t, title: I, detail: [...new Set(p.map((i) => i.artists))].slice(0, 6).join("\u3001"), art: h[0], open: () => fe().openPlaylist(n), play: () => void Xi(n) });
  }
  const T = ct(t, o, "getPersonalFm"), j = s === "qishui" && ct(t, f, "getSceneFeed");
  async function L() {
    try {
      const I = j ? await window.codaAPI.invokePlugin(s, f, "getSceneFeed", [{ kind: "scene", scene: { mode: "default", title: "\u9ED8\u8BA4\u63A8\u8350", sceneId: null }, state: { startedAt: Date.now(), requestCount: 0, cursor: "", hasMore: true } }]) : null, n = (j ? kt(I == null ? void 0 : I.songs) : await a(o, "getPersonalFm")).map((l) => $e(l, s)), i = n.length ? n : v;
      if (i.length) return await fe().playTrack(i[0], i);
    } catch {
    }
    fe().toast(t.shortName + " \u6682\u65E0\u53EF\u64AD\u653E\u7684\u63A8\u8350\uFF0C\u8BF7\u68C0\u67E5\u767B\u5F55\u72B6\u6001");
  }
  (T || j || v.length) && b.push({ src: t, id: "fm:" + s, label: "\u8FDE\u7EED\u63A8\u8350", title: j ? "\u6C7D\u6C34\u63A8\u8350" : s === "qq" || !T ? "\u731C\u4F60\u559C\u6B22" : "\u79C1\u4EBA\u6F2B\u6E38", detail: "\u6839\u636E\u4F60\u7684\u53E3\u5473\uFF0C\u4E00\u9996\u63A5\u4E00\u9996", art: h[1] || h[0] || ((E = fe().platformCreatedPlaylists.find((I) => I.source === s)) == null ? void 0 : E.coverUrl), open: L, play: L });
  const D = /* @__PURE__ */ new Set();
  for (const I of [...c, ...N]) {
    if (D.size >= 4) break;
    D.has(I.id) || (D.add(I.id), b.push({ src: t, id: "list:" + De(I), label: c.includes(I) ? "\u4E13\u5C5E\u96F7\u8FBE" : "\u63A8\u8350\u6B4C\u5355", title: I.title, detail: I.subtitle || I.creatorName || t.name, art: I.coverUrl, open: () => fe().openPlaylist(I), play: () => void Xi(I) }));
  }
  return { src: t, cards: b, daily: p, suggested: v, playlists: N.filter((I) => !D.has(I.id)), radio: L };
}
function Op({ cards: t, refresh: s, compact: a }) {
  const [o, u] = M.useState(() => Gt("featured-order", [])), [f, y] = M.useState(""), m = d((c) => c.chorusSurfEnabled), x = d((c) => c.chorusSurfDurationSec), g = M.useRef(""), p = M.useMemo(() => [...t].sort((c, h) => {
    const b = (T) => o.includes(T.id) ? o.indexOf(T.id) : o.length;
    return b(c) - b(h);
  }), [t, o]);
  function v(c) {
    oi("featured-order", c), u(c), y("");
  }
  function N(c, h) {
    const b = p.map((L) => L.id), T = b.indexOf(c), j = b.indexOf(h);
    T < 0 || j < 0 || T === j || (b.splice(T, 1), b.splice(j, 0, c), v(b));
  }
  return e.jsx(Nt, { title: "\u4E13\u5C5E\u7CBE\u9009\u63A8\u8350", kind: a ? "mac-features compact" : "mac-features", tools: e.jsxs(e.Fragment, { children: [e.jsx("button", { title: "\u5237\u65B0\u63A8\u8350", onClick: s, children: e.jsx(st, { size: 15 }) }), o.length > 0 && e.jsx("button", { className: "mac-link", onClick: () => v([]), children: "\u6062\u590D\u6392\u5E8F" }), e.jsxs("button", { className: "mac-fire", "aria-pressed": m, title: "\u5F00\u542F\u6216\u5173\u95ED 4 \u5C42\u9AD8\u6F6E\u901F\u542C\u8FDE\u64AD\uFF0C\u53F3\u952E\u5207\u6362\u65F6\u957F\uFF0815s / 30s / 45s / 60s / 90s\uFF09", onContextMenu: (c) => {
    c.preventDefault();
    const h = [15, 30, 45, 60, 90], b = h[(h.indexOf(x) + 1) % h.length];
    fe().setChorusSurfDurationSec(b);
  }, onClick: () => fe().toggleChorusSurf(), children: [e.jsx(yn, { size: 13, fill: "currentColor" }), m ? "\u9AD8\u6F6E\u8FDE\u64AD" : "\u9AD8\u6F6E\u901F\u542C", " ", x, "s"] })] }), children: p.map((c, h) => e.jsxs("article", { className: "mac-feature", draggable: true, onDragStart: (b) => {
    g.current = c.id, b.dataTransfer.setData("text/plain", c.id), b.dataTransfer.effectAllowed = "move";
  }, onDragOver: (b) => b.preventDefault(), onDrop: (b) => {
    b.preventDefault(), N(g.current, c.id);
  }, onDragEnd: () => {
    g.current = "";
  }, onContextMenu: (b) => {
    b.preventDefault(), y(c.id);
  }, children: [e.jsxs("button", { className: "mac-feature-open", title: c.title, onClick: c.open, children: [e.jsx(vn, { title: c.title + c.src.name, url: c.art }), e.jsx("div", { className: "mac-reflection", children: e.jsx(vn, { title: c.title + c.src.name, url: c.art }) }), e.jsxs("span", { className: "mac-label", children: [e.jsx("small", { children: c.label }), e.jsx("b", { children: c.title }), e.jsx("span", { children: c.detail })] }), e.jsxs("span", { className: "mac-provider", children: [e.jsx(Ar, { id: c.src.id, name: c.src.shortName }), c.src.shortName] })] }), e.jsx("button", { className: "mac-play-hover", title: "\u64AD\u653E " + c.title, onClick: c.play, children: e.jsx(Be, { fill: "currentColor", size: 17 }) }), f === c.id && e.jsxs("div", { className: "mac-sort-pop", onKeyDown: (b) => {
    b.key === "Escape" && y("");
  }, onMouseLeave: () => y(""), children: [e.jsx("button", { autoFocus: true, onClick: () => N(c.id, p[0].id), disabled: !h, children: "\u7F6E\u9876" }), e.jsx("button", { disabled: !h, onClick: () => N(c.id, p[h - 1].id), children: "\u5DE6\u79FB" }), e.jsx("button", { disabled: h === p.length - 1, onClick: () => N(c.id, p[h + 1].id), children: "\u53F3\u79FB" }), e.jsx("button", { onClick: () => y(""), children: "\u53D6\u6D88" })] })] }, c.id)) });
}
function qp({ feeds: t }) {
  const s = d((T) => T.roamingConfig), a = d((T) => T.setRoamingConfig), o = d((T) => T.isRoamingSession), [u, f] = M.useState(false), [y, m] = M.useState(false), x = M.useMemo(() => yh(t.map((T) => T.src)), [t]), g = (T) => {
    var D;
    const j = (D = s == null ? void 0 : s.channels) == null ? void 0 : D[T.id];
    return j || { enabled: T.kind !== "similar" && T.kind !== "qishui_familiar" && T.kind !== "qishui_fresh", weight: 1 };
  }, p = x.filter((T) => g(T).enabled), v = Array.from(new Set(p.map((T) => T.sourceName))), N = async (T, j) => {
    var E, I, n;
    const L = T.sourceId, D = (i) => Promise.race([i, new Promise((l) => setTimeout(() => l(null), 12e3))]);
    try {
      if (T.kind === "daily") return (j == null ? void 0 : j.daily) || [];
      if (T.kind === "recommended") return (j == null ? void 0 : j.suggested) || [];
      if (T.kind === "personalFm") {
        const i = await D(window.codaAPI.invokePlugin(L, "recommendations@1", "getPersonalFm", [])), l = kt(i).map((r) => $e(r, L));
        return l.length ? l : (j == null ? void 0 : j.suggested) || [];
      }
      if (T.kind.startsWith("qishui_")) {
        const i = T.kind === "qishui_familiar" ? "familiar" : T.kind === "qishui_fresh" ? "fresh" : "default", l = await D(window.codaAPI.invokePlugin(L, "coda.home@1", "getSceneFeed", [{ kind: "scene", scene: { mode: i, title: T.label, sceneId: null }, state: { startedAt: Date.now(), requestCount: 0, cursor: "", hasMore: true } }]));
        return kt(l == null ? void 0 : l.songs).map((r) => $e(r, L));
      }
      if (T.kind === "similar") {
        const i = fe(), l = ((E = i.currentTrack) == null ? void 0 : E.source) === L ? i.currentTrack : ((I = j == null ? void 0 : j.daily) == null ? void 0 : I[0]) || ((n = j == null ? void 0 : j.suggested) == null ? void 0 : n[0]);
        if (!l) return [];
        const r = await D(window.codaAPI.invokePlugin(L, "catalog@1", "getSimilarSongs", [{ id: l.id, title: l.title, artists: l.artists, data: l.data }, 15]));
        return kt(r).map((w) => $e(w, L));
      }
    } catch {
    }
    return [];
  }, c = async (T = false) => {
    if (p.length === 0) {
      fe().toast("\u8BF7\u81F3\u5C11\u52FE\u9009 1 \u6761\u805A\u5408\u6F2B\u6E38\u9891\u9053");
      return;
    }
    m(true);
    try {
      const j = new Map(t.map((i) => [i.src.id, i])), L = fe(), D = ma(L.likedTracks, L.platformLikedBySource, L.activeSources, L.accounts), E = ph({ likedTracks: D, playHistory: L.playHistory, importedHistory: L.importedPlayHistory, feedback: L.roamingFeedback }), I = await Promise.all(p.map(async (i) => ({ channelId: i.id, weight: g(i).weight, tracks: Cr(await N(i, j.get(i.sourceId))) }))), n = mh(I, E);
      if (n.length === 0) {
        fe().toast("\u6240\u9009\u9891\u9053\u6682\u672A\u8FD4\u56DE\u63A8\u8350\u6B4C\u66F2\uFF0C\u8BF7\u68C0\u67E5\u8D26\u53F7\u767B\u5F55\u72B6\u6001");
        return;
      }
      T && L.currentTrack ? L.replaceRoamingTail(n) : await L.startRoamingQueue(n);
    } finally {
      m(false);
    }
  }, h = (T) => {
    const j = g(T);
    a({ channels: { ...(s == null ? void 0 : s.channels) || {}, [T.id]: { enabled: !j.enabled, weight: j.weight } } });
  }, b = (T) => {
    const j = g(T), L = j.weight === 1 ? 2 : j.weight === 2 ? 3 : 1;
    a({ channels: { ...(s == null ? void 0 : s.channels) || {}, [T.id]: { enabled: true, weight: L } } });
  };
  return e.jsxs("div", { className: "mac-roam", "data-roaming-v2": true, children: [e.jsxs("button", { disabled: !p.length || y, onClick: () => void c(false), children: [e.jsx("i", { children: e.jsx(Ts, { size: 21 }) }), e.jsxs("span", { children: [e.jsx("b", { children: "\u8DE8\u5E73\u53F0\u805A\u5408\u6F2B\u6E38 2.0" }), e.jsx("small", { children: p.length ? `${v.join("\u3001")} \xB7 ${p.length} \u6761\u6743\u91CD\u9891\u9053 \xB7 \u53E3\u5473\u753B\u50CF\u667A\u80FD\u6392\u5E8F` : "\u70B9\u51FB\u53F3\u4FA7\u9F7F\u8F6E\u52FE\u9009\u53C2\u4E0E\u6F2B\u6E38\u7684\u5E73\u53F0\u9891\u9053" })] })] }), o && e.jsxs("button", { title: "\u6362\u4E00\u6279\uFF08\u4EC5\u66FF\u6362\u672A\u64AD\u5C3E\u90E8\uFF0C\u4E0D\u6253\u65AD\u5F53\u524D\u64AD\u653E\uFF09", disabled: y, onClick: () => void c(true), style: { width: "auto", padding: "0 12px", gap: 5, fontSize: 12, fontWeight: 600 }, children: [e.jsx(st, { size: 14, className: y ? "spin" : "" }), " \u6362\u4E00\u6279"] }), e.jsx("button", { title: "\u914D\u7F6E\u805A\u5408\u6F2B\u6E38 2.0 \u9891\u9053\u4E0E\u6743\u91CD", onClick: () => f(!u), "data-roaming-config-btn": true, children: e.jsx(nu, { size: 17 }) }), u && e.jsxs("div", { className: "dropdown-popover mac-pop mac-roam-v2-pop", "data-roaming-v2-pop": true, children: [e.jsxs("header", { children: ["\u805A\u5408\u6F2B\u6E38 2.0 \u9891\u9053\u4E0E\u6743\u91CD", e.jsx("button", { title: "\u5173\u95ED", onClick: () => f(false), children: e.jsx(He, { size: 16 }) })] }), e.jsx("div", { style: { fontSize: 11.5, color: "var(--quiet)", padding: "2px 10px 8px" }, children: "\u70B9\u51FB\u9891\u9053\u5F00\u5173\uFF0C\u53F3\u4FA7\u5207\u6362 1\xD7 / 2\xD7 / 3\xD7 \u6743\u91CD\uFF1B\u7EFC\u5408\u7EA2\u5FC3\u3001\u542C\u6B4C\u5BFC\u5165\u3001\u5B8C\u64AD\u4E0E 18s \u79D2\u5207\u53CD\u9988\u6392\u5E8F" }), e.jsx("div", { style: { maxHeight: 300, overflowY: "auto", display: "flex", flexDirection: "column", gap: 2 }, children: x.map((T) => {
    const j = g(T);
    return e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6, padding: "2px 4px" }, children: [e.jsxs("button", { className: "context-menu-item", style: { flex: 1, padding: "6px 8px" }, onClick: () => h(T), children: [e.jsxs("span", { style: { flex: 1, textAlign: "left" }, children: [e.jsx("strong", { children: T.sourceName }), " \xB7 ", T.label] }), j.enabled && e.jsx(it, { size: 15, color: "var(--accent)" })] }), e.jsxs("button", { className: "pill-chip", style: { minWidth: 44, padding: "3px 8px", fontSize: 11.5, opacity: j.enabled ? 1 : 0.45, background: j.enabled && j.weight > 1 ? "var(--accent-soft)" : void 0, color: j.enabled && j.weight > 1 ? "var(--accent)" : void 0 }, title: "\u5207\u6362\u9891\u9053\u6743\u91CD\uFF081\xD7 \u666E\u901A / 2\xD7 \u8F83\u591A / 3\xD7 \u66F4\u591A\uFF09", onClick: () => b(T), children: [j.weight, "\xD7"] })] }, T.id);
  }) }), e.jsx("div", { style: { borderTop: "1px solid var(--hair)", marginTop: 8, paddingTop: 8, display: "flex", gap: 6 }, children: e.jsx("button", { className: "btn btn-primary", style: { flex: 1, padding: "7px 10px", fontSize: 12 }, disabled: y, onClick: () => {
    f(false), c(o);
  }, children: o ? "\u6309\u65B0\u6743\u91CD\u5237\u65B0\u5C3E\u90E8\u961F\u5217" : "\u7ACB\u5373\u5F00\u542F\u805A\u5408\u6F2B\u6E38" }) })] })] });
}
function Wp({ compact: t }) {
  const s = d((h) => h.activeSources), a = d((h) => h.activeSourceId), o = d((h) => h.accounts), u = d((h) => h.layoutMode), f = t || u === "mac_wide_v2", [y, m] = M.useState([]), [x, g] = M.useState(false), [p, v] = M.useState(0), N = () => v((h) => h + 1);
  M.useEffect(() => {
    let h = true;
    g(true), m([]);
    const b = /* @__PURE__ */ new Map();
    return Promise.all(s.map(async (T) => {
      try {
        const j = await _p(T);
        if (!h) return;
        b.set(T.id, j), m(s.flatMap((L) => b.get(L.id) ?? []));
      } catch {
      }
    })).finally(() => {
      h && g(false);
    }), () => {
      h = false;
    };
  }, [s, a, p, o]);
  const c = M.useMemo(() => Fp(y.map((h) => h.cards)), [y]);
  return s.length ? e.jsxs("div", { className: "mac-discovery", children: [c.length ? e.jsx(Op, { cards: c, refresh: N, compact: f }) : e.jsx(Ss, { loading: x, action: N, children: "\u6682\u65E0\u7CBE\u9009\u63A8\u8350\uFF0C\u8BF7\u68C0\u67E5\u97F3\u4E50\u5E73\u53F0\u7684\u767B\u5F55\u72B6\u6001" }), !!y.length && e.jsx(qp, { feeds: y }), s.filter((h) => ct(h, "coda.home@1", "getListeningScenes")).map((h) => e.jsx(pr, { sourceId: h.id, refresh: p }, h.id)), y.map((h) => !!h.suggested.length && e.jsx(Nt, { title: h.src.shortName + " \xB7 \u4E3A\u4F60\u63A8\u8350", action: () => fe().openPlaylist({ id: "rec-" + h.src.id, source: h.src.id, title: "\u4E3A\u4F60\u63A8\u8350", tracks: h.suggested, isLocal: true }), children: e.jsx(ri, { rows: true, tracks: h.suggested.slice(0, 15) }) }, h.src.id)), y.map((h) => !!h.playlists.length && e.jsx(Nt, { title: h.src.shortName + " \xB7 \u63A8\u8350\u6B4C\u5355", children: h.playlists.map((b) => e.jsx(Vs, { pl: b }, De(b))) }, h.src.id))] }) : e.jsx(Ss, { action: () => fe().setTab("plugins"), label: "\u524D\u5F80\u8BBE\u7F6E", children: "\u542F\u7528\u97F3\u4E50\u5E73\u53F0\u540E\u67E5\u770B\u63A8\u8350" });
}
const jo = ["\u7EFC\u5408", "\u5355\u66F2", "\u6B4C\u624B", "\u4E13\u8F91", "\u6B4C\u5355"], ko = { songs: [], artists: [], albums: [], playlists: [] };
function Yn(t, s) {
  const a = /* @__PURE__ */ new Set();
  return t.filter((o) => {
    const u = s(o).normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
    return a.has(u) ? false : (a.add(u), true);
  });
}
function Lr(t) {
  const s = [], a = Math.max(0, ...t.map((o) => o.length));
  for (let o = 0; o < a; o++) for (const u of t) u[o] && s.push(u[o]);
  return s;
}
const Up = ["\u534E\u8BED", "\u6D41\u884C", "\u6447\u6EDA", "\u6C11\u8C23", "\u7535\u5B50", "\u8BF4\u5531", "\u8F7B\u97F3\u4E50", "\u6B27\u7F8E", "\u65E5\u8BED", "\u97E9\u8BED", "ACG", "\u6000\u65E7", "\u6CBB\u6108"];
function Hp({ name: t, sources: s }) {
  const a = ft.useRef(null), [o, u] = M.useState(false), [f, y] = M.useState(null), [m, x] = M.useState(0);
  return M.useEffect(() => {
    const g = new IntersectionObserver(([p]) => {
      p.isIntersecting && (u(true), g.disconnect());
    }, { rootMargin: "240px" });
    return g.observe(a.current), () => g.disconnect();
  }, []), M.useEffect(() => {
    if (!o) return;
    let g = true;
    return y(null), Promise.all(s.map(async (p) => {
      try {
        const v = await window.codaAPI.invokePlugin(p.id, "coda.browse@1", "getCategoryPlaylists", [t, "hot", 18, 0]);
        return kt(v).map((N) => ({ ...ut(N, p.id), subtitle: p.shortName }));
      } catch {
        return [];
      }
    })).then((p) => {
      g && y(Lr(p));
    }), () => {
      g = false;
    };
  }, [s, o, m, t]), e.jsx("div", { ref: a, className: "mac-category", children: e.jsx(Nt, { title: t, kind: "mac-double-row", children: f != null && f.length ? f.map((g) => e.jsx(Vs, { pl: g }, De(g))) : e.jsx(Ss, { loading: !f, action: () => x((g) => g + 1), children: "\u6682\u65E0\u6B4C\u5355" }) }) });
}
function Vp() {
  const t = d((r) => r.activeSources), s = d((r) => r.layoutMode), a = ft.useMemo(() => t.filter((r) => ct(r, "coda.browse@1", "getCategoryPlaylists")), [t]), o = d((r) => r.exploreSearchQuery), [u, f] = M.useState(o), [y, m] = M.useState(o), [x, g] = M.useState("\u7EFC\u5408"), [p, v] = M.useState(""), [N, c] = M.useState(ko), [h, b] = M.useState([]), [T, j] = M.useState(false), [L, D] = M.useState(() => Gt("search", []));
  function E(r) {
    oi("search", r), D(r);
  }
  function I(r) {
    const w = r.trim();
    if (f(w), !w) {
      m(""), g("\u7EFC\u5408");
      return;
    }
    m(w), E([w, ...L.filter((S) => S !== w)].slice(0, 20));
  }
  M.useEffect(() => {
    o && (I(o), fe().clearExploreSearchQuery());
  }, [o]), M.useEffect(() => {
    let r = true;
    return t.some((w) => w.id === p) || v(""), Promise.all(t.filter((w) => ct(w, "coda.charts@1", "getToplists")).map(async (w) => {
      let S = [];
      try {
        const P = await window.codaAPI.invokePlugin(w.id, "coda.charts@1", "getToplists", []);
        S = kt(P).map((k) => ({ ...ut(k, w.id), type: "chart" }));
      } catch {
      }
      return { name: w.shortName, lists: S };
    })).then((w) => {
      r && b(w.filter((S) => S.lists.length));
    }), () => {
      r = false;
    };
  }, [t]);
  const n = y.trim();
  M.useEffect(() => {
    if (!n) {
      c(ko), j(false);
      return;
    }
    let r = true;
    return j(true), (async () => {
      const w = await Promise.all(t.filter((S) => !p || p === S.id).map(async (S) => {
        async function P($, V) {
          if (x !== jo[$] && x !== "\u7EFC\u5408" || !ct(S, "search@1", V)) return [];
          try {
            return kt(await window.codaAPI.invokePlugin(S.id, "search@1", V, [n, x === "\u7EFC\u5408" ? 9 : 40, 0]));
          } catch {
            return [];
          }
        }
        const [k, A, R, F] = await Promise.all([P(1, "searchSongs"), P(2, "searchArtists"), P(3, "searchAlbums"), P(4, "searchPlaylists")]), q = ($) => ({ source: S.id, id: String($.id), coverUrl: $.coverUrl });
        return { songs: k.map(($) => $e($, S.id)), artists: A.map(($) => ({ ...q($), name: String($.name || $.title) })), albums: R.map(($) => ({ ...q($), title: String($.title || $.name), artists: $e($, S.id).artists })), playlists: F.map(($) => ut($, S.id)) };
      }));
      r && (c({ songs: w.flatMap((S) => S.songs), artists: w.flatMap((S) => S.artists), albums: w.flatMap((S) => S.albums), playlists: w.flatMap((S) => S.playlists) }), j(false));
    })(), () => {
      r = false;
    };
  }, [n, x, t, p]);
  const i = x === "\u7EFC\u5408", l = i && !p ? { songs: Yn(N.songs, (r) => [r.title, r.artists, Math.round((r.durationMs || 0) / 1e3)].join("|")), artists: Yn(N.artists, (r) => r.name), albums: Yn(N.albums, (r) => r.title + "|" + r.artists), playlists: Yn(N.playlists, (r) => r.title + "|" + (r.creatorName || r.source)) } : N;
  return e.jsxs("div", { className: "mac-discovery mac-search", children: [s !== "mac_wide_v2" && e.jsxs("div", { className: "mac-search-box", children: [e.jsx(Pr, { focus: true, value: u, onChange: (r) => {
    f(r), r.trim() || (m(""), g("\u7EFC\u5408"));
  }, onSubmit: I, placeholder: "\u641C\u7D22\u6B4C\u66F2\u3001\u6B4C\u624B\u3001\u4E13\u8F91\u3001\u6B4C\u5355\uFF08\u56DE\u8F66\u641C\u7D22\uFF09" }), e.jsxs("button", { title: "\u542C\u6B4C\u8BC6\u66F2", onClick: () => fe().setTab("recognize"), children: [e.jsx(Jt, { size: 17 }), !n && "\u542C\u6B4C\u8BC6\u66F2"] })] }), n ? e.jsxs(e.Fragment, { children: [e.jsxs("div", { className: "mac-heading", children: [e.jsx("div", { className: "mac-segments", children: jo.map((r) => e.jsx("button", { "aria-pressed": x === r, onClick: () => g(r), children: r }, r)) }), e.jsxs("select", { "aria-label": "\u641C\u7D22\u5E73\u53F0", value: p, onChange: (r) => v(r.target.value), children: [e.jsx("option", { value: "", children: "\u5168\u90E8\u5E73\u53F0" }), t.map((r) => e.jsx("option", { value: r.id, children: r.name }, r.id))] })] }), T || !Object.values(l).some((r) => r.length) ? e.jsx(Ss, { loading: T, children: "\u6CA1\u6709\u627E\u5230\u76F8\u5173\u7ED3\u679C" }) : e.jsxs(e.Fragment, { children: [l.songs.length > 0 && (i ? e.jsx(Nt, { title: "\u5355\u66F2", action: () => g("\u5355\u66F2"), children: e.jsx(ri, { rows: true, tracks: l.songs.slice(0, 12) }) }) : e.jsx(ri, { selectable: true, sourceLabel: `\u641C\u7D22 \xB7 ${n}`, tracks: l.songs })), !!l.artists.length && e.jsx(Nt, { title: "\u6B4C\u624B", action: i ? () => g("\u6B4C\u624B") : void 0, children: l.artists.map((r) => e.jsx(Hs, { round: true, url: r.coverUrl, title: r.name, open: () => fe().openArtist(r) }, De(r))) }), !!l.albums.length && e.jsx(Nt, { title: "\u4E13\u8F91", action: i ? () => g("\u4E13\u8F91") : void 0, children: l.albums.map((r) => e.jsx(Hs, { url: r.coverUrl, title: r.title, sub: r.artists, open: () => fe().openAlbum(r) }, De(r))) }), !!l.playlists.length && e.jsx(Nt, { title: "\u6B4C\u5355", action: i ? () => g("\u6B4C\u5355") : void 0, children: l.playlists.map((r) => e.jsx(Vs, { pl: r }, De(r))) })] })] }) : e.jsxs(e.Fragment, { children: [L.length > 0 && e.jsxs("section", { className: "mac-section", children: [e.jsxs("header", { children: [e.jsxs("h2", { children: [e.jsx(Qt, { size: 20 }), "\u641C\u7D22\u5386\u53F2"] }), e.jsx("button", { title: "\u6E05\u7A7A\u5386\u53F2", onClick: () => E([]), children: e.jsx(dt, { size: 16 }) })] }), e.jsx("div", { className: "mac-history", children: L.map((r) => e.jsxs("span", { children: [e.jsx("button", { onClick: () => I(r), children: r }), e.jsx("button", { title: "\u5220\u9664\u5386\u53F2 " + r, onClick: () => E(L.filter((w) => w !== r)), children: e.jsx(He, { size: 13 }) })] }, r)) })] }), h.length > 0 && e.jsx(Nt, { title: "\u6392\u884C\u699C", kind: "mac-double-row", children: Lr(h.map((r) => r.lists.map((w) => ({ ...w, subtitle: r.name })))).map((r) => e.jsx(Vs, { pl: r }, De(r))) }), a.length > 0 && Up.map((r) => e.jsx(Hp, { name: r, sources: a }, r)), !h.length && !a.length && e.jsx(Ss, { children: t.length ? "\u641C\u7D22\u6B4C\u66F2\u3001\u6B4C\u624B\u3001\u4E13\u8F91\u6216\u6B4C\u5355" : "\u8BF7\u5148\u5728\u8BBE\u7F6E\u4E2D\u542F\u7528\u97F3\u4E50\u5E73\u53F0" })] })] });
}
function Gp({ page: t, open: s, compact: a, toggle: o }) {
  var m;
  const u = [["account", "\u97F3\u4E50\u8D26\u53F7", Eu], ["appearance", "\u5916\u89C2\u3001\u5E03\u5C40\u4E0E\u4EA4\u4E92", vd], ["keys", "\u5FEB\u6377\u952E", ra], ["prefs", "\u64AD\u653E\u3001\u6B4C\u8BCD\u4E0E\u5B58\u50A8\u7F13\u5B58", dd], ["studio", "\u4E13\u4E1A\u97F3\u6548\u4E0E\u8C03\u8282", jn], ["youtube", "YouTube \u64AD\u653E", pa], ["plugins", "\u5E73\u53F0\u63D2\u4EF6", Dd], ["lx", "\u81EA\u5B9A\u4E49\u6E90\u7BA1\u7406", Jt], ["store", "\u63D2\u4EF6\u6E90", oa], ["sync", "\u5C40\u57DF\u7F51\u540C\u6B65", ha], ["guide", "\u4F7F\u7528\u8BF4\u660E\u4E0E\u529F\u80FD\u767E\u79D1", ta]], f = ["\u8D26\u53F7", "\u754C\u9762\u4E0E\u4F53\u9A8C", "\u64AD\u653E\u4E0E\u97F3\u6548", "\u97F3\u6E90\u3001\u5B58\u50A8\u4E0E\u7CFB\u7EDF"], y = [0, 1, 3, 6];
  return t ? e.jsxs("div", { className: "mac-preferences mac-subpage", children: [e.jsx("h1", { children: (m = u.find(([x]) => x === t)) == null ? void 0 : m[1] }), t === "keys" ? e.jsx(kr, {}) : e.jsxs("div", { className: "mac-pref-body", children: [t === "appearance" && e.jsxs("div", { className: "mac-pref-row", children: ["\u7D27\u51D1\u578B\u63A8\u8350\u5361\u7247", e.jsx("button", { role: "switch", "aria-checked": a, title: "\u7D27\u51D1\u578B\u63A8\u8350\u5361\u7247", className: "ios-switch " + (a ? "on" : ""), onClick: o })] }), e.jsx(wr, { initial: t, onSwitchPage: (x) => s(x) }, t)] })] }) : e.jsxs("div", { className: "mac-preferences", children: [e.jsx("h1", { children: "\u8BBE\u7F6E" }), f.map((x, g) => e.jsxs("section", { children: [e.jsx("h3", { children: x }), u.slice(y[g], y[g + 1]).map(([p, v, N]) => e.jsxs("button", { className: "mac-pref-row", onClick: () => {
    p === "account" ? fe().setTab("account") : p === "studio" ? fe().setDetailedEqOpen(true) : s(p);
  }, children: [e.jsx(N, { size: 19 }), v, e.jsx(Oe, { size: 16 })] }, p))] }, x))] });
}
const wo = ["playlist", "album", "artist", "local", "files", "recent", "cloud", "liked", "unmatched"], li = ["home", "explore", "library"], So = ["cloud", "recent", "local", "collections"];
function Mo(t) {
  return { tab: t, detailAlbum: null, detailArtist: null, detailPlaylist: null };
}
function Co(t) {
  var s;
  return li.includes(t.activeTab) ? t.activeTab : ((s = t.navHistory.find((a) => li.includes(a.tab))) == null ? void 0 : s.tab) || "library";
}
function Kp() {
  const { tab: t, history: s, ready: a, full: o, key: u, layoutMode: f } = d(At((i) => {
    var l, r, w;
    return { tab: i.activeTab, history: i.navHistory, ready: i.ready, full: i.nowPlayingOpen || i.drivingModeOpen, layoutMode: i.layoutMode, key: i.activeTab === "album" ? (l = i.detailAlbum) == null ? void 0 : l.id : i.activeTab === "playlist" ? (r = i.detailPlaylist) == null ? void 0 : r.id : i.activeTab === "artist" ? (w = i.detailArtist) == null ? void 0 : w.id : "" };
  })), y = f === "mac_wide_v2", [m, x] = M.useState(""), [g, p] = M.useState(() => Gt("coverflow", true)), [v, N] = M.useState(() => Gt("compact", false)), c = M.useRef(/* @__PURE__ */ new Map()), h = M.useRef(/* @__PURE__ */ new Set()), b = Co({ activeTab: t, navHistory: s }), T = li.includes(t), j = t === "library" || wo.includes(t), L = So.includes(t) ? t : b;
  li.includes(t) && h.current.add(t);
  const D = M.useCallback((i) => {
    var k;
    const l = fe(), r = Co(l);
    c.current.set(r, { page: { tab: l.activeTab, detailPlaylist: l.detailPlaylist, detailAlbum: l.detailAlbum, detailArtist: l.detailArtist }, history: l.navHistory });
    const w = So.includes(i);
    let S = { page: Mo(i), history: w ? [Mo("library")] : [] };
    !w && i !== r && i !== "library" && (S = c.current.get(i) || S);
    const { page: P } = S;
    d.setState({ activeTab: P.tab, detailPlaylist: P.detailPlaylist, detailAlbum: P.detailAlbum, detailArtist: P.detailArtist, navHistory: S.history, contextMenu: null, queueDrawerOpen: false }), l.activeTab === i && ((k = document.querySelector(".mac-page:not([hidden])")) == null || k.scrollTo({ top: 0, behavior: "smooth" })), i === "explore" && requestAnimationFrame(() => {
      var A;
      return (A = document.querySelector(".mac-v2-search input, .mac-search input")) == null ? void 0 : A.focus();
    });
  }, []), E = M.useCallback(() => {
    t === "plugins" && m ? x("") : s.length ? fe().goBack() : D("library");
  }, [t, m, s, D]);
  M.useEffect(() => {
    t !== "plugins" && x("");
  }, [t]), M.useEffect(() => {
    function i(l) {
      var w;
      const r = fe();
      r.contextMenu || r.transferModal || r.detailedEqOpen || r.moreTuningOpen || r.queueDrawerOpen || o || (l.ctrlKey && !l.altKey && !l.shiftKey && l.key.toLowerCase() === "f" ? (l.preventDefault(), y ? (w = document.querySelector(".mac-v2-search input")) == null || w.focus() : D("explore")) : (l.altKey && !l.ctrlKey && !l.shiftKey && l.key === "ArrowLeft" || l.key === "Escape" && !T && !(l.target instanceof HTMLInputElement)) && (l.preventDefault(), l.stopPropagation(), E()));
    }
    return document.addEventListener("keydown", i), () => document.removeEventListener("keydown", i);
  }, [E, o, T, y, D]);
  function I() {
    if (wo.includes(t)) return e.jsx(Rp, { flow: g });
    switch (t) {
      case "collections":
        return e.jsx(Ep, {});
      case "account":
        return e.jsx("div", { className: "mac-form", children: e.jsx(fr, { landscape: true }) });
      case "stats":
        return e.jsx("div", { className: "mac-form", children: e.jsx(mr, {}) });
      case "recognize":
        return e.jsx("div", { className: "mac-form mac-recognition", children: e.jsx(Sr, {}) });
      case "sync":
        return e.jsx("div", { className: "mac-form", children: e.jsx(ja, {}) });
      case "plugins":
        return e.jsx(Gp, { page: m, open: x, compact: v, toggle: () => {
          N(!v), oi("compact", !v);
        } });
    }
  }
  const n = j ? () => {
    oi("coverflow", !g), p(!g);
  } : void 0;
  return e.jsxs(e.Fragment, { children: [y ? o ? e.jsx(Np, {}) : e.jsx(Cp, { current: L, select: D, canBack: !T, back: E, grid: t === "library", flow: g, flip: n }) : e.jsxs(e.Fragment, { children: [e.jsx(Sp, {}), !o && e.jsx(Mp, { canBack: !T, back: E, grid: t === "library", flow: g, flip: n })] }), e.jsx("div", { className: "mac-stage" + (y ? " mac-v2-stage" : ""), "aria-hidden": o, inert: o, children: a ? e.jsxs(e.Fragment, { children: [h.current.has("home") && e.jsx("main", { className: "mac-page", hidden: t !== "home", children: e.jsx(Wp, { compact: v }) }), h.current.has("explore") && e.jsx("main", { className: "mac-page", hidden: t !== "explore", children: e.jsx(Vp, {}) }), t === "library" && e.jsx("main", { className: "mac-page", children: g ? e.jsx(cr, {}) : e.jsx($p, {}) }), !T && e.jsx("main", { className: "mac-page", children: I() }, t + ":" + (u || "") + ":" + m)] }) : e.jsx("div", { className: "mac-empty", children: "\u6B63\u5728\u521D\u59CB\u5316 Coda Studio\u2026" }) }), !o && (y ? e.jsx(Lp, {}) : e.jsx(zp, { current: L, select: D }))] });
}
const at = d.getState;
function Ir({ expanded: t, mini: s = false }) {
  const a = d((y) => y.layoutMode), o = M.useRef(null), u = d((y) => {
    var m;
    return (m = y.youtubeSession) == null ? void 0 : m.request;
  }), f = M.useRef(null);
  return M.useLayoutEffect(() => {
    const y = o.current;
    if (!u || !y) return;
    const m = u.token, x = () => {
      var T;
      const p = at();
      if (!y.isConnected || ((T = p.youtubeSession) == null ? void 0 : T.token) !== m || p.nowPlayingOpen === s) return;
      const { x: v, y: N, width: c, height: h } = y.getBoundingClientRect(), b = { x: v, y: N, width: c, height: h };
      f.current !== m ? (f.current = m, window.codaAPI.openYouTube(u, b).catch((j) => {
        p.failVideo(m, String((j == null ? void 0 : j.message) || "\u65E0\u6CD5\u52A0\u8F7D\u89C6\u9891").replace(/^Error invoking remote method .*?: Error: /, ""));
      })) : window.codaAPI.placeYouTube(m, b);
    };
    x();
    const g = new ResizeObserver(x);
    return g.observe(y), window.addEventListener("resize", x), () => {
      g.disconnect(), window.removeEventListener("resize", x);
    };
  }, [u, t, s, a]), e.jsx("div", { className: "watch-screen", ref: o, "data-video-slot": true, children: u ? e.jsx("span", { children: "\u6B63\u5728\u8F7D\u5165\u89C6\u9891\u2026" }) : e.jsx(Qp, {}) });
}
function Qp() {
  const { track: t, playing: s, loading: a, position: o, duration: u, audio: f, mode: y } = d(At((x) => ({ track: x.currentTrack, playing: x.isPlaying, loading: x.isLoadingTrack, position: x.currentTime, duration: x.duration, audio: !!x.currentStreamUrl, mode: x.youtube.mode })));
  if (!t) return null;
  const m = !f && y !== "direct" && !!Wi(t);
  return e.jsxs("div", { className: "watch-still", children: [t.coverUrl && e.jsx("img", { src: t.coverUrl, alt: "" }), e.jsx("button", { title: s ? "\u6682\u505C" : "\u64AD\u653E", disabled: a, onClick: () => {
    m ? at().playTrack(t, at().queue, { youtubeView: "video", startAtSec: o }) : at().togglePlay();
  }, children: s ? e.jsx(Cs, { fill: "currentColor" }) : e.jsx(Be, { fill: "currentColor" }) }), !m && e.jsxs("label", { children: [Xe(o), e.jsx("input", { "aria-label": "\u64AD\u653E\u8FDB\u5EA6", type: "range", min: "0", max: u || 1, step: ".1", value: o, onChange: (x) => at().seekTo(+x.target.value) }), Xe(u)] })] });
}
const Yp = { sequence: [Fc, "\u987A\u5E8F\u64AD\u653E"], loop: [Ns, "\u5217\u8868\u5FAA\u73AF"], single: [hi, "\u5355\u66F2\u5FAA\u73AF"], shuffle: [Ts, "\u968F\u673A\u64AD\u653E"] };
function $r() {
  const { queue: t, index: s, mode: a, playing: o, duration: u } = d(At((x) => ({ queue: x.queue, index: x.queueIndex, mode: x.playMode, playing: x.isPlaying, duration: x.duration }))), f = M.useRef(null);
  M.useLayoutEffect(() => {
    var x;
    (x = f.current) == null || x.scrollIntoView({ block: "nearest" });
  }, [s]);
  const [y, m] = Yp[a];
  return e.jsxs("aside", { className: "watch-queue", "aria-label": "\u64AD\u653E\u961F\u5217", children: [e.jsxs("header", { children: [e.jsx(Yt, { size: 19 }), e.jsx("strong", { children: "\u64AD\u653E\u961F\u5217" }), e.jsxs("span", { children: [s + 1, " / ", t.length] }), e.jsx("button", { title: m, onClick: () => at().cyclePlayMode(), children: e.jsx(y, { size: 18 }) })] }), e.jsx("div", { className: "watch-items", children: e.jsx(Ms, { tracks: t, stride: 71, pin: s, children: (x, g) => {
    const p = g === s, v = p ? u : (x.durationMs || 0) / 1e3;
    return e.jsxs("button", { "aria-current": p, ref: p ? f : null, onClick: () => p ? void at().togglePlay() : void at().playTrack(x, t), children: [e.jsxs("span", { className: "watch-art", children: [x.coverUrl ? e.jsx("img", { alt: "", src: x.coverUrl }) : e.jsx(ps, { size: 18 }), p && e.jsx("i", { children: o ? e.jsx(Jt, { size: 20 }) : e.jsx(Cs, { size: 16, fill: "currentColor" }) })] }), e.jsxs("span", { className: "watch-text", children: [e.jsx("strong", { children: x.title }), e.jsx("small", { children: x.artists })] }), e.jsx("time", { children: v > 0 ? Xe(v) : "" })] }, x.source + ":" + x.id + ":" + g);
  } }) })] });
}
function Xp({ children: t }) {
  const { track: s, session: a, drawer: o, palette: u } = d(At((y) => ({ track: y.currentTrack, session: y.youtubeSession, drawer: y.queueDrawerOpen, palette: y.coverPalette })));
  if (!s || !a) return null;
  const f = () => at().setNowPlayingOpen(true);
  return e.jsxs("aside", { className: "watch-mini", "aria-label": "YouTube \u8FF7\u4F60\u64AD\u653E\u5668", style: { "--mini-tint": u.primary }, children: [e.jsxs("header", { className: "mini-toolbar", children: [e.jsxs("div", { className: "watch-brand", children: [e.jsx("span", { children: e.jsx(Be, { size: 12, fill: "white", strokeWidth: 0 }) }), s.source === "youtube-music" ? "YouTube Music" : "YouTube"] }), e.jsx("button", { "data-mini-expand": true, title: "\u5C55\u5F00\u64AD\u653E\u8BE6\u60C5", onClick: f, children: e.jsx(bn, { size: 16 }) }), e.jsx("button", { "data-mini-close": true, title: "\u505C\u6B62\u5E76\u5173\u95ED\u89C6\u9891", onClick: () => at().stopVideo(), children: e.jsx(He, { size: 19 }) })] }), e.jsx(Ir, { expanded: false, mini: true }), e.jsxs("div", { className: "mini-info", children: [e.jsxs("button", { className: "watch-text", title: "\u5C55\u5F00\u64AD\u653E\u8BE6\u60C5", onClick: f, children: [e.jsx("strong", { children: s.title }), e.jsx("small", { children: s.artists })] }), e.jsx("button", { title: "\u767B\u5F55\u6216\u9A8C\u8BC1 YouTube", onClick: () => window.codaAPI.loginYouTube(s.source === "youtube-music"), children: e.jsx(ua, { size: 17 }) }), a.state === "error" && e.jsx("button", { title: "\u91CD\u8BD5", onClick: () => void at().togglePlay(), children: e.jsx(ca, { size: 17 }) }), e.jsx("button", { title: "\u6253\u5F00\u539F\u9875", onClick: () => window.codaAPI.controlYouTube(a.token, "browser"), children: e.jsx(Bo, { size: 18 }) })] }), a.message && e.jsx("div", { role: "status", className: "mini-status", children: a.message }), e.jsx("div", { className: "mini-list", children: o ? t : e.jsx($r, {}) })] });
}
function Zp({ track: t }) {
  const { palette: s, session: a, count: o, layout: u } = d(At((b) => ({ palette: b.coverPalette, session: b.youtubeSession, count: b.queue.length, layout: b.layoutMode }))), f = d((b) => b.youtube.detailScale), [y, m] = M.useState(f), x = (b) => at().setYoutube({ detailScale: b }), g = M.useRef(null), p = () => {
    m(100), x(100);
  }, N = !d((b) => b.videoQueueVisible) || o < 2, c = t.source === "youtube-music" ? "YouTube Music" : "YouTube", h = N ? Cd : Sd;
  return e.jsxs("section", { role: "dialog", "aria-label": c + " \u64AD\u653E\u8BE6\u60C5", className: "watch-page " + (u === "desktop" ? "watch-desktop" : "watch-landscape"), style: { "--watch-a": s.primary, "--watch-b": s.secondary }, children: [e.jsxs("header", { className: "watch-top", children: [e.jsxs("div", { className: "watch-start", children: [e.jsxs("button", { "data-watch-back": true, title: "\u8FD4\u56DE\u6D4F\u89C8\u9875\u9762", onClick: () => at().setNowPlayingOpen(false), children: [e.jsx(Dt, { size: 19 }), "\u8FD4\u56DE"] }), e.jsxs("div", { className: "watch-scale", title: "\u8C03\u6574\u89C6\u9891\u5927\u5C0F", children: [e.jsx(Ko, { size: 14 }), e.jsx("input", { type: "range", "aria-label": "\u89C6\u9891\u5927\u5C0F", "data-watch-scale": true, min: 0, max: 100, value: y, onChange: (b) => {
    const T = b.currentTarget.valueAsNumber;
    m(T), x(T);
  } }), e.jsx("button", { title: "\u6062\u590D\u6700\u5927\u5C3A\u5BF8", "aria-label": "\u6062\u590D\u6700\u5927\u5C3A\u5BF8", onClick: p, children: e.jsx(bn, { size: 15 }) })] })] }), e.jsxs("div", { className: "watch-brand", children: [e.jsx("span", { children: e.jsx(Be, { size: 13, fill: "white", strokeWidth: 0 }) }), c] }), o > 1 && e.jsxs("button", { "data-watch-queue": true, title: N ? "\u663E\u793A\u961F\u5217" : "\u6536\u8D77\u961F\u5217", "aria-expanded": !N, onClick: () => at().toggleVideoQueue(), children: [e.jsx(h, { size: 18 }), N ? "\u663E\u793A\u961F\u5217" : "\u6536\u8D77\u961F\u5217"] })] }), e.jsxs("div", { className: "watch-layout" + (N ? " expanded" : ""), style: { "--detail-scale": y / 100 }, children: [e.jsxs("div", { className: "watch-stage", children: [e.jsxs("div", { className: "watch-frame", children: [e.jsx(Ir, { expanded: N }), e.jsxs("button", { type: "button", "data-watch-grip": true, title: "\u62D6\u52A8\u7F29\u653E\uFF0C\u53CC\u51FB\u590D\u4F4D", "aria-label": "\u62D6\u52A8\u7F29\u653E\u89C6\u9891\uFF0C\u53CC\u51FB\u590D\u4F4D", onDoubleClick: p, onPointerDown: (b) => {
    if (b.button !== 0) return;
    const T = b.currentTarget, j = T.querySelector("i").getBoundingClientRect().width;
    g.current = { x: b.clientX, y: b.clientY, scale: y, span: Math.max(1, j - 360) }, T.setPointerCapture(b.pointerId);
  }, onPointerMove: (b) => {
    const T = g.current;
    if (!T || !b.currentTarget.hasPointerCapture(b.pointerId)) return;
    const j = b.clientX - T.x, L = b.clientY - T.y, D = Math.abs(j) >= Math.abs(L) ? j : L * 16 / 9;
    m(Math.min(100, Math.max(0, Math.round(T.scale + 200 * D / T.span))));
  }, onLostPointerCapture: () => {
    g.current && x(y), g.current = null;
  }, onKeyDown: (b) => {
    (b.key === "Enter" || b.key === " ") && p();
  }, children: [e.jsx("i", {}), e.jsx(eu, { size: 16 })] })] }), e.jsxs("div", { className: "watch-info", children: [e.jsxs("div", { className: "watch-text", children: [e.jsx("h1", { title: t.title, children: t.title }), e.jsxs("div", { className: "watch-byline", children: [e.jsx("span", { children: t.artists }), e.jsx("button", { title: "\u767B\u5F55\u6216\u9A8C\u8BC1 YouTube", onClick: () => window.codaAPI.loginYouTube(t.source === "youtube-music"), children: "\u767B\u5F55 / \u9A8C\u8BC1" }), a && e.jsxs("button", { title: "\u5728 " + c + " \u4E2D\u6253\u5F00", onClick: () => window.codaAPI.controlYouTube(a.token, "browser"), children: ["\u6253\u5F00\u539F\u9875", e.jsx(Bo, { size: 14 })] })] })] }), o > 1 && e.jsxs("div", { className: "watch-skip", children: [e.jsx("button", { title: "\u4E0A\u4E00\u9996", onClick: () => {
    const b = at();
    b.playTrack(b.queue[(b.queueIndex + o - 1) % o], b.queue);
  }, children: e.jsx(kn, { fill: "currentColor", size: 19 }) }), e.jsx("button", { title: "\u4E0B\u4E00\u9996", onClick: () => void at().nextTrack(), children: e.jsx(wn, { fill: "currentColor", size: 19 }) })] })] }), (a == null ? void 0 : a.message) && e.jsxs("div", { className: "watch-message", role: "status", children: [a.message, a.state === "error" && e.jsxs("button", { onClick: () => void at().togglePlay(), children: [e.jsx(ca, { size: 14 }), "\u91CD\u8BD5"] })] })] }), !N && e.jsx($r, {})] })] });
}
const Er = ({ scrollContainerRef: t, activeRowRef: s, darkSurface: a = false }) => {
  const o = d((c) => c.queue), u = d((c) => c.queueIndex), f = d((c) => c.isPlaying), y = d((c) => c.playTrack), m = d((c) => c.removeFromQueue), x = d((c) => c.reorderQueue), g = d((c) => c.openTrackContextMenu), [p, v] = M.useState(null), N = M.useRef(p);
  return N.current = p, M.useEffect(() => {
    if (!p) return;
    let c = 0;
    const h = () => {
      const E = t.current, I = N.current;
      if (!E || !I) return;
      const n = E.getBoundingClientRect(), i = 48;
      I.clientY < n.top + i ? E.scrollTop -= Math.max(4, Math.round((n.top + i - I.clientY) / i * 14)) : I.clientY > n.bottom - i && (E.scrollTop += Math.max(4, Math.round((I.clientY - (n.bottom - i)) / i * 14))), c = requestAnimationFrame(h);
    };
    c = requestAnimationFrame(h);
    const b = (E) => {
      var i, l, r;
      const I = (i = document.elementFromPoint(E.clientX, E.clientY)) == null ? void 0 : i.closest("[data-queue-idx]"), n = I ? Number(I.dataset.queueIdx) : ((l = N.current) == null ? void 0 : l.overIdx) ?? ((r = N.current) == null ? void 0 : r.fromIdx) ?? 0;
      v((w) => w ? { ...w, overIdx: Number.isFinite(n) ? n : w.overIdx, clientY: E.clientY, clientX: E.clientX } : null);
    }, T = (E) => {
      const I = N.current;
      v(null), E && I && I.fromIdx !== I.overIdx && x(I.fromIdx, I.overIdx);
    }, j = () => T(true), L = () => T(false), D = (E) => {
      E.key === "Escape" && (E.preventDefault(), T(false));
    };
    return window.addEventListener("pointermove", b), window.addEventListener("pointerup", j), window.addEventListener("pointercancel", L), window.addEventListener("blur", L), window.addEventListener("keydown", D, true), () => {
      cancelAnimationFrame(c), window.removeEventListener("pointermove", b), window.removeEventListener("pointerup", j), window.removeEventListener("pointercancel", L), window.removeEventListener("blur", L), window.removeEventListener("keydown", D, true);
    };
  }, [!!p, x, t]), o.length === 0 ? e.jsx("div", { style: { padding: 24, textAlign: "center", color: a ? "rgba(255,255,255,0.65)" : "var(--text-sec)" }, children: "\u5F53\u524D\u64AD\u653E\u961F\u5217\u4E3A\u7A7A" }) : e.jsxs(e.Fragment, { children: [e.jsx(Ms, { tracks: o, stride: 50, pin: u, children: (c, h) => {
    const b = h === u, T = (p == null ? void 0 : p.fromIdx) === h, j = p && p.fromIdx !== h && p.overIdx === h, L = j && p.fromIdx > h, D = j && p.fromIdx < h, E = c.queueItemId || `${c.source}-${c.id}-${h}`;
    return e.jsxs("div", { "data-queue-idx": h, ref: b ? s : void 0, tabIndex: 0, onKeyDown: (I) => {
      I.altKey && I.key === "ArrowUp" && h > 0 ? (I.preventDefault(), x(h, h - 1)) : I.altKey && I.key === "ArrowDown" && h < o.length - 1 && (I.preventDefault(), x(h, h + 1));
    }, onClick: () => void y(c, o), onContextMenu: (I) => {
      I.preventDefault(), g(I.clientX, I.clientY, c, { queueIndex: h });
    }, className: "queue-drag-row", style: { display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 11, background: b ? a ? "rgba(255,255,255,0.16)" : "var(--accent-soft)" : "transparent", opacity: T ? 0.36 : 1, borderTop: L ? "2px solid var(--accent)" : "2px solid transparent", borderBottom: D ? "2px solid var(--accent)" : "2px solid transparent", cursor: "pointer", userSelect: "none", transition: "background 140ms ease" }, children: [e.jsx("button", { type: "button", className: "queue-grip-btn", title: "\u62D6\u52A8\u6392\u5E8F\uFF08\u6216\u805A\u7126\u540E\u6309 Alt+\u2191/\u2193\uFF09", "aria-label": `\u62D6\u52A8\u6392\u5E8F ${c.title}`, onClick: (I) => I.stopPropagation(), onPointerDown: (I) => {
      I.button === 0 && (I.preventDefault(), I.stopPropagation(), v({ fromIdx: h, overIdx: h, clientY: I.clientY, clientX: I.clientX, track: c }));
    }, style: { border: "none", background: "transparent", padding: "2px 2px", cursor: "grab", color: a ? "rgba(255,255,255,0.48)" : "var(--text-dim)", display: "grid", placeItems: "center", flexShrink: 0 }, children: e.jsx($a, { size: 14 }) }), e.jsx("div", { style: { width: 18, display: "grid", placeItems: "center", flexShrink: 0 }, children: b && f ? e.jsxs("div", { className: "eq-bars", children: [e.jsx("span", {}), e.jsx("span", {}), e.jsx("span", {})] }) : e.jsx(Be, { size: 13, color: b ? "var(--accent)" : a ? "rgba(255,255,255,0.5)" : "var(--text-dim)" }) }), e.jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [e.jsx("div", { style: { fontSize: 13, fontWeight: b ? 700 : 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: b ? a ? "#fff" : "var(--accent)" : a ? "#fff" : void 0 }, children: c.title }), e.jsx("div", { style: { fontSize: 11.5, color: a ? "rgba(255,255,255,0.68)" : "var(--text-sec)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: c.artists })] }), e.jsx("button", { type: "button", className: "icon-btn", title: "\u4ECE\u64AD\u653E\u961F\u5217\u79FB\u9664", style: { width: 26, height: 26, color: a ? "rgba(255,255,255,0.7)" : void 0 }, onClick: (I) => {
      I.stopPropagation(), m(h);
    }, children: e.jsx(dt, { size: 13 }) })] }, E);
  } }), p && e.jsxs("div", { className: "queue-drag-ghost", style: { position: "fixed", left: Math.min(window.innerWidth - 260, Math.max(12, p.clientX - 24)), top: Math.min(window.innerHeight - 54, Math.max(12, p.clientY - 22)), width: 244, padding: "8px 12px", borderRadius: 12, background: "var(--bg-elevated, #1c1e26)", color: "var(--text-primary, #fff)", border: "1px solid var(--accent)", boxShadow: "0 14px 36px rgba(0,0,0,0.45)", pointerEvents: "none", zIndex: 9999, display: "flex", alignItems: "center", gap: 8 }, children: [e.jsx($a, { size: 14, color: "var(--accent)" }), e.jsxs("div", { style: { minWidth: 0, flex: 1 }, children: [e.jsx("div", { style: { fontSize: 12.5, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: p.track.title }), e.jsx("div", { style: { fontSize: 11, opacity: 0.72, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: p.track.artists })] })] })] });
}, Jp = () => {
  const t = d((H) => H.mvOpen), s = d((H) => H.mvEnabled), a = d((H) => H.setMvOpen), o = d((H) => H.mvAutoFollowNext), u = d((H) => H.setMvAutoFollowNext), f = d((H) => H.mvPreferredQuality), y = d((H) => H.setMvPreferredQuality), m = d((H) => H.mvAudioMode), x = d((H) => H.setMvAudioMode), g = d((H) => H.mvAspectMode), p = d((H) => H.setMvAspectMode), v = d((H) => H.mvShowLyrics), N = d((H) => H.setMvShowLyrics), c = d((H) => H.layoutMode), h = d((H) => H.isFullscreen), b = d((H) => H.toggleFullscreen), T = d((H) => H.currentTrack), j = d((H) => H.isPlaying), L = d((H) => H.currentTime), D = d((H) => H.duration), E = d((H) => H.volume), I = d((H) => H.lyrics), n = d((H) => H.lyricOffsetMs), i = d((H) => H.customLyricFontFamily), l = d((H) => H.togglePlay), r = d((H) => H.nextTrack), w = d((H) => H.prevTrack), S = d((H) => H.seekTo), P = d((H) => H.setVolume), k = d((H) => H.toast), [A, R] = M.useState(false), [F, q] = M.useState(""), [$, V] = M.useState([]), [X, B] = M.useState(0), [U, ee] = M.useState(0), [O, W] = M.useState(""), [te, se] = M.useState(0), [J, ne] = M.useState(true), [_, me] = M.useState(false), [de, ye] = M.useState(0), [K, oe] = M.useState(0), ie = M.useRef(null), re = M.useRef(null), le = M.useRef(false), Q = M.useRef(false), ce = M.useRef(""), ue = M.useRef(false), xe = M.useRef(0);
  xe.current = de;
  const Se = M.useCallback(() => {
    ne(true), re.current != null && window.clearTimeout(re.current), re.current = window.setTimeout(() => ne(false), 2600);
  }, []);
  M.useEffect(() => () => {
    re.current != null && window.clearTimeout(re.current), Et.registerMv(null);
  }, []);
  const Ae = M.useCallback(() => {
    const H = ie.current;
    if (H) try {
      H.pause(), H.removeAttribute("src"), H.load();
    } catch {
    }
    W(""), me(false), ye(0), oe(0);
  }, []), je = M.useCallback((H) => {
    if (!le.current) return;
    le.current = false;
    const ae = d.getState();
    if (!(!ae.currentTrack || ae.isPlaying || ae.isLoadingTrack)) if (ae.currentStreamUrl && ve.isHealthyForResume()) typeof H == "number" && H > 0.5 && ae.duration > 3 && H < ae.duration - 1.5 && ve.seek(H), ve.play().then(() => d.setState({ isPlaying: true })).catch(() => {
    });
    else {
      const ge = typeof H == "number" && H > 0.5 ? H : 0;
      ae.playTrack(ae.currentTrack, ae.queue, { desiredQuality: ae.desiredQuality, preferredMode: ae.preferredSourceMode, startAtSec: ge });
    }
  }, []);
  M.useEffect(() => {
    var Ue, Qe;
    const H = T ? `${T.source}:${T.id}` : "", ae = Q.current, ge = ae && t && ce.current !== "" && ce.current !== H;
    if (Q.current = t, ce.current = H, ue.current = ge, !t || !s || !T) {
      Et.registerMv(null), Ae(), V([]), q(""), ae && !t && je(xe.current);
      return;
    }
    ge && m === "mv" && (le.current = true);
    let ze = true;
    return R(true), q(""), B(0), ee(0), se(0), Se(), (Qe = (Ue = window.codaAPI) == null ? void 0 : Ue.resolveTrackMvs) == null || Qe.call(Ue, { id: T.id, source: T.source, title: T.title, artists: T.artists, data: T.data }).then((Ie) => {
      if (!ze) return;
      const Je = Array.isArray(Ie) ? Ie : [];
      V(Je), Je.length === 0 && (ge ? (k(`\u300A${T.title}\u300B\u6682\u65E0\u53EF\u7528 MV\uFF0C\u5DF2\u81EA\u52A8\u5207\u56DE\u6B4C\u8BCD\u7EE7\u7EED\u64AD\u653E`), a(false)) : q("\u6682\u672A\u5339\u914D\u5230\u7F51\u6613\u4E91 / QQ / \u9177\u72D7\u9AD8\u6E05 MV \u7248\u672C"));
    }).catch((Ie) => {
      ze && (ge ? (k(`\u300A${T.title}\u300BMV \u89E3\u6790\u5931\u8D25\uFF0C\u5DF2\u81EA\u52A8\u5207\u56DE\u6B4C\u8BCD\u64AD\u653E`), a(false)) : q((Ie == null ? void 0 : Ie.message) || "MV \u89E3\u6790\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"));
    }).finally(() => {
      ze && R(false);
    }), () => {
      ze = false, Ae();
    };
  }, [t, s, T == null ? void 0 : T.source, T == null ? void 0 : T.id]);
  const pe = $[X] || null, Z = M.useMemo(() => {
    var H;
    return (H = pe == null ? void 0 : pe.qualities) != null && H.length ? pe.qualities.find((ae) => ae.quality === f) || pe.qualities[0] : null;
  }, [pe, f]), he = M.useMemo(() => Z != null && Z.url ? [Z.url, ...Z.backupUrls || []] : [], [Z]);
  M.useEffect(() => {
    ee(0);
  }, [X, Z == null ? void 0 : Z.quality]);
  const Ne = he[U] || "";
  M.useEffect(() => {
    var ae, ge;
    if (!t || !Ne) {
      W("");
      return;
    }
    let H = true;
    return (ge = (ae = window.codaAPI) == null ? void 0 : ae.proxyMvUrl) == null || ge.call(ae, Ne, Z == null ? void 0 : Z.referer).then((ze) => {
      H && W(ze);
    }).catch(() => {
      H && W(Ne);
    }), () => {
      H = false;
    };
  }, [t, Ne, Z == null ? void 0 : Z.referer]), M.useEffect(() => {
    if (!t || m !== "mv") {
      Et.registerMv(null);
      return;
    }
    return Et.registerMv({ togglePlay: () => {
      const H = ie.current;
      H && (H.paused ? H.play().catch(() => {
      }) : H.pause());
    }, seekBy: (H) => {
      const ae = ie.current;
      if (!ae) return;
      const ge = Number.isFinite(ae.duration) && ae.duration > 0 ? ae.duration : 1 / 0, ze = Math.max(0, Math.min(ge, (ae.currentTime || 0) + H));
      ae.currentTime = ze, ye(ze);
    }, setVolume: (H) => {
      ie.current && (ie.current.volume = Math.max(0, Math.min(1, H)));
    }, isPlaying: () => !!(ie.current && !ie.current.paused) }), () => Et.registerMv(null);
  }, [t, m]), M.useEffect(() => {
    if (!t) return;
    const H = ie.current;
    m === "mv" ? (j && (le.current = true, ve.pause(), d.setState({ isPlaying: false })), H && (H.muted = false, H.volume = Math.max(0, Math.min(1, d.getState().volume)), O && H.play().catch(() => {
    }))) : (H && (H.muted = true), je(xe.current));
  }, [t, m, O, j, je]), M.useEffect(() => {
    ie.current && m === "mv" && (ie.current.volume = Math.max(0, Math.min(1, E)));
  }, [E, m]), M.useEffect(() => {
    if (!t || !O || m !== "song") return;
    const H = window.setInterval(() => {
      const ae = ie.current;
      if (!ae || ae.readyState < 1) return;
      const ge = ve.getAudioElement(), ze = ge != null && ge.src ? ge.currentTime || 0 : d.getState().currentTime, Ue = d.getState().isPlaying, Qe = Math.max(0, ze + te), Ie = (ge == null ? void 0 : ge.playbackRate) || 1;
      if (Math.abs(ae.playbackRate - Ie) > 0.02 && (ae.playbackRate = Ie), Number.isFinite(ae.duration) && ae.duration > 0) {
        if (Qe >= ae.duration - 0.15) {
          ae.paused || ae.pause();
          return;
        }
        if (Math.abs(ae.currentTime - Qe) > 0.35) try {
          ae.currentTime = Qe;
        } catch {
        }
      }
      Ue && ae.paused ? ae.play().catch(() => {
      }) : !Ue && !ae.paused && ae.pause();
    }, 240);
    return () => window.clearInterval(H);
  }, [t, O, m, te]);
  const Re = m === "mv" ? de : L, Pe = m === "mv" && K || D, Fe = m === "mv" ? _ : j, Ce = Pe > 0 ? Math.max(0, Math.min(100, Re / Pe * 100)) : 0, nt = M.useMemo(() => {
    var ae;
    if (!t || !v || !((ae = I == null ? void 0 : I.lines) != null && ae.length)) return null;
    const H = Mn(I.lines, Re * 1e3 + n);
    return H >= 0 ? I.lines[H] : null;
  }, [t, v, I, Re, n]);
  if (!t || !s || !T) return null;
  const rt = () => {
    Se(), m === "mv" && ie.current ? ie.current.paused ? ie.current.play().catch(() => {
    }) : ie.current.pause() : l();
  }, ot = (H) => {
    Se(), m === "mv" && ie.current ? (ie.current.currentTime = H, ye(H)) : S(H);
  }, Y = () => {
    if (m !== "mv") return;
    const H = d.getState();
    if (H.playMode === "single") {
      const ge = ie.current;
      ge && (ge.currentTime = 0, ge.play().catch(() => {
      }));
      return;
    }
    if (window.__codaPendingPlaylistSwitch) { const _p = window.__codaPendingPlaylistSwitch; window.__codaPendingPlaylistSwitch = null; _p.tracks && _p.tracks.length > 0 && H.playTrack && H.playTrack(_p.tracks[0], _p.tracks); return; } if (H.playMode === "stopAfterCurrent") { me(false); k("\u5F53\u524D\u6B4C\u66F2\u5DF2\u64AD\u5B8C\uFF0C\u5DF2\u81EA\u52A8\u505C\u6B62"); return; } H.queue.length > 0 && (H.playMode !== "sequence" || H.queueIndex + 1 < H.queue.length) ? (le.current = true, H.nextTrack(true)) : (me(false), k("\u64AD\u653E\u961F\u5217\u5DF2\u5168\u90E8\u64AD\u5B8C"));
  }, qe = () => {
    if (U + 1 < he.length) {
      ee((H) => H + 1);
      return;
    }
    if (X + 1 < $.length) {
      B((H) => H + 1), ee(0), k("\u5F53\u524D MV \u6E90\u52A0\u8F7D\u5931\u8D25\uFF0C\u5DF2\u81EA\u52A8\u5207\u6362\u4E0B\u4E00\u7248\u672C");
      return;
    }
    ue.current ? (k(`\u300A${T.title}\u300BMV \u89C6\u9891\u6D41\u52A0\u8F7D\u5931\u8D25\uFF0C\u5DF2\u81EA\u52A8\u5207\u56DE\u6B4C\u8BCD\u7EE7\u7EED\u64AD\u653E`), a(false)) : q("MV \u89C6\u9891\u6D41\u64AD\u653E\u5931\u8D25\uFF0C\u53EF\u5C1D\u8BD5\u5207\u6362\u6E05\u6670\u5EA6\u6216\u5207\u56DE\u6B4C\u8BCD");
  };
  return e.jsxs("div", { className: "mv-cinema-overlay", onMouseMove: Se, onClick: () => ne((H) => !H), onDoubleClick: (H) => {
    H.target.closest("button, select, input, .mv-cinema-top, .mv-cinema-bottom") || b();
  }, "data-mv-cinema": true, children: [O ? e.jsx("video", { ref: ie, src: O, className: "mv-cinema-video", style: { objectFit: g }, muted: m === "song", playsInline: true, autoPlay: true, onPlay: () => me(true), onPause: () => me(false), onEnded: Y, onTimeUpdate: (H) => ye(H.currentTarget.currentTime || 0), onLoadedMetadata: (H) => {
    if (oe(H.currentTarget.duration || 0), m === "song") {
      const ae = Math.max(0, L + te);
      ae > 0 && ae < (H.currentTarget.duration || 1 / 0) && (H.currentTarget.currentTime = ae);
    }
  }, onError: qe }) : e.jsx("div", { className: "mv-cinema-placeholder", onClick: (H) => H.stopPropagation(), children: A ? e.jsxs(e.Fragment, { children: [e.jsx(Ze, { size: 32, className: "spin", color: "#fff" }), e.jsx("div", { children: "\u6B63\u5728\u8DE8\u5E73\u53F0\u68C0\u7D22\u9AD8\u6E05 MV\uFF08\u7F51\u6613\u4E91 / QQ / \u9177\u72D7\uFF09\u2026" })] }) : e.jsxs(e.Fragment, { children: [e.jsx(fn, { size: 36, opacity: 0.7 }), e.jsx("div", { children: F || "\u6682\u65E0\u53EF\u7528 MV" }), e.jsx("button", { className: "btn np-glass-btn", onClick: () => a(false), children: "\u8FD4\u56DE\u6B4C\u8BCD\u64AD\u653E\u9875" })] }) }), v && nt && e.jsxs("div", { className: `mv-cinema-lyrics ${J ? "lifted" : ""}`, style: i ? { fontFamily: `"${i}", inherit` } : void 0, children: [e.jsx("div", { className: "mv-cinema-lyric-main", children: nt.text }), nt.translation && e.jsx("div", { className: "mv-cinema-lyric-sub", children: nt.translation })] }), e.jsxs("div", { className: `mv-cinema-top ${J ? "visible" : "hidden"} ${c === "ios_landscape" ? "is-mac-classic" : ""} ${h ? "is-fullscreen" : ""}`, onClick: (H) => H.stopPropagation(), children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [e.jsxs("button", { className: "mv-hud-pill", onClick: () => a(false), title: "\u9000\u51FA MV \u8FD4\u56DE\u6B4C\u8BCD", children: [e.jsx(He, { size: 15 }), " \u9000\u51FA MV"] }), e.jsxs("button", { className: "mv-hud-pill", onClick: () => p(g === "cover" ? "contain" : "cover"), title: "\u5207\u6362\u94FA\u6EE1 / \u539F\u6BD4\u4F8B", children: [g === "cover" ? e.jsx(Ko, { size: 14 }) : e.jsx(bn, { size: 14 }), g === "cover" ? "\u94FA\u6EE1\u753B\u9762" : "\u539F\u59CB\u6BD4\u4F8B"] }), $.length > 0 && e.jsx("select", { className: "mv-hud-select", style: { maxWidth: 240 }, value: X, onChange: (H) => {
    B(Number(H.target.value)), ee(0);
  }, title: "\u5207\u6362 MV \u5E73\u53F0\u4E0E\u7248\u672C", children: $.map((H, ae) => e.jsxs("option", { value: ae, children: [H.platformLabel, " \xB7 ", H.title] }, H.id)) }), pe && pe.qualities.length > 0 && e.jsx("select", { className: "mv-hud-select", value: (Z == null ? void 0 : Z.quality) || "1080", onChange: (H) => y(H.target.value), title: "\u5207\u6362\u6E05\u6670\u5EA6", children: pe.qualities.map((H) => e.jsx("option", { value: H.quality, children: H.label }, H.quality)) })] }), e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }, children: [e.jsx("button", { className: `mv-hud-pill ${m === "song" ? "active" : ""}`, onClick: () => {
    const H = m === "song" ? "mv" : "song";
    x(H), k(H === "song" ? "\u5DF2\u5207\u6362\uFF1A\u8DDF\u968F\u6B4C\u66F2\u9AD8\u97F3\u8D28\u97F3\u6E90" : "\u5DF2\u5207\u6362\uFF1A\u4F7F\u7528 MV \u539F\u58F0\u97F3\u8F68");
  }, title: "\u5207\u6362\u9AD8\u97F3\u8D28\u97F3\u8F68 / MV \u539F\u58F0", children: m === "song" ? "\u9AD8\u97F3\u8D28\u97F3\u6E90" : "MV \u539F\u58F0" }), m === "song" && e.jsxs("div", { className: "mv-hud-sync-group", title: "MV \u753B\u9762\u65F6\u95F4\u5FAE\u8C03", children: [e.jsx("button", { onClick: () => se((H) => Math.round((H - 2) * 10) / 10), children: "-2s" }), e.jsx("button", { onClick: () => se((H) => Math.round((H - 0.5) * 10) / 10), children: "-0.5s" }), e.jsx("button", { onClick: () => se(0), children: te === 0 ? "\u540C\u6B65" : `${te > 0 ? "+" : ""}${te}s` }), e.jsx("button", { onClick: () => se((H) => Math.round((H + 0.5) * 10) / 10), children: "+0.5s" }), e.jsx("button", { onClick: () => se((H) => Math.round((H + 2) * 10) / 10), children: "+2s" })] }), e.jsxs("button", { className: `mv-hud-pill ${o ? "active" : ""}`, onClick: () => {
    const H = !o;
    u(H), k(H ? "\u5DF2\u5F00\u542F\uFF1A\u64AD\u5B8C\u81EA\u52A8\u8854\u63A5\u4E0B\u4E00\u9996 MV" : "\u5DF2\u5173\u95ED\uFF1A\u64AD\u5B8C\u81EA\u52A8\u5207\u56DE\u6B4C\u8BCD\u64AD\u653E\u4E0B\u4E00\u9996");
  }, title: "\u64AD\u5B8C\u540E\u662F\u5426\u7EE7\u7EED\u4EE5 MV \u5F71\u9662\u8854\u63A5\u4E0B\u4E00\u9996", children: [e.jsx(Ns, { size: 13 }), " \u8FDE\u64AD"] }), e.jsxs("button", { className: `mv-hud-pill ${v ? "active" : ""}`, onClick: () => N(!v), title: "\u663E\u793A / \u9690\u85CF\u6B4C\u8BCD\u5B57\u5E55", children: [e.jsx(hs, { size: 14 }), " \u8BCD"] }), $.length > 1 && e.jsxs("button", { className: "mv-hud-pill", onClick: () => {
    B((H) => (H + 1) % $.length), ee(0);
  }, title: "\u5207\u6362\u4E0B\u4E00\u5E73\u53F0 MV \u6E90", children: [e.jsx(st, { size: 14 }), " \u6362\u6E90"] }), e.jsxs("button", { "data-mv-fullscreen-btn": true, className: `mv-hud-pill ${h ? "active" : ""}`, onClick: () => void b(), title: h ? "\u9000\u51FA\u5168\u5C4F (F11 / Esc)" : "\u8FDB\u5165\u5168\u5C4F (F11)", children: [h ? e.jsx(Qo, { size: 14 }) : e.jsx(Vo, { size: 14 }), h ? "\u9000\u51FA\u5168\u5C4F" : "\u5168\u5C4F"] })] })] }), e.jsx("div", { className: `mv-cinema-bottom ${J ? "visible" : "hidden"}`, onClick: (H) => H.stopPropagation(), children: e.jsxs("div", { className: "mv-cinema-dock", "data-mv-dock": true, children: [e.jsxs("div", { className: "mv-dock-meta", children: [T.coverUrl ? e.jsx("img", { src: T.coverUrl, alt: "", className: "mv-dock-cover" }) : e.jsx("div", { className: "mv-dock-cover mv-dock-cover-empty", children: "\u266A" }), e.jsxs("div", { style: { minWidth: 0 }, children: [e.jsx("div", { className: "mv-dock-title", children: T.title }), e.jsxs("div", { className: "mv-dock-sub", children: [T.artists, pe ? ` \xB7 ${pe.platformLabel}` : ""] })] })] }), e.jsxs("div", { className: "mv-dock-transport", children: [e.jsx("button", { className: "icon-btn mv-dock-nav-btn", onClick: () => void w({ keepMvOpen: true }), title: "\u4E0A\u4E00\u9996", children: e.jsx(kn, { size: 15, fill: "currentColor" }) }), e.jsx("button", { className: "icon-btn mv-dock-play-btn", onClick: rt, title: "\u64AD\u653E / \u6682\u505C (Space)", children: Fe ? e.jsx(Cs, { size: 16, fill: "currentColor" }) : e.jsx(Be, { size: 16, fill: "currentColor", style: { marginLeft: 1.5 } }) }), e.jsx("button", { className: "icon-btn mv-dock-nav-btn", onClick: () => void r(false, { keepMvOpen: true }), title: "\u4E0B\u4E00\u9996", children: e.jsx(wn, { size: 15, fill: "currentColor" }) })] }), e.jsxs("div", { className: "mv-dock-progress", children: [e.jsx("span", { className: "mv-dock-time", children: Xe(Re) }), e.jsx("input", { type: "range", "aria-label": "MV \u64AD\u653E\u8FDB\u5EA6", className: "coda-slider mv-progress-slider", min: 0, max: Pe || 1, step: 0.2, value: Math.min(Re, Pe || 1), onChange: (H) => ot(Number(H.target.value)), style: { flex: 1, minWidth: 0, background: `linear-gradient(90deg, rgba(255,255,255,0.96) ${Ce}%, rgba(255,255,255,0.28) ${Ce}%)` } }), e.jsx("span", { className: "mv-dock-time", children: Xe(Pe) })] }), e.jsxs("div", { className: "mv-dock-volume", "data-mv-volume-box": true, children: [e.jsx("button", { className: "icon-btn", style: { color: "#fff", width: 26, height: 26, flexShrink: 0 }, onClick: () => P(E > 0 ? 0 : 0.8), title: "\u9759\u97F3", children: E === 0 ? e.jsx(Sn, { size: 15 }) : e.jsx(Xt, { size: 15 }) }), e.jsx(Cn, { className: "coda-slider mv-volume-slider", style: { flex: 1, minWidth: 0 }, trackBg: (H) => `linear-gradient(90deg, rgba(255,255,255,0.94) ${H}%, rgba(255,255,255,0.28) ${H}%)` })] })] }) })] });
}, em = ({ track: t }) => {
  const s = d((E) => E.playTrack), a = d((E) => E.playNextInQueue), o = d((E) => E.addToQueue), u = d((E) => E.volume), f = d((E) => E.toast), [y, m] = M.useState(false), [x, g] = M.useState([]), [p, v] = M.useState(""), [N, c] = M.useState(""), h = M.useRef(null), b = M.useRef(false), T = (E = true) => {
    const I = h.current;
    I && (I.pause(), I.removeAttribute("src"), I.load()), Et.setPreviewAudio(null), v(""), c("");
    const n = d.getState();
    E && b.current && n.nowPlayingOpen && !n.mvOpen && !n.isPlaying ? (b.current = false, ve.play().then(() => d.setState({ isPlaying: true })).catch(() => {
    })) : (!E || !n.nowPlayingOpen || n.mvOpen) && (b.current = false);
  };
  M.useEffect(() => {
    h.current && (h.current.volume = Math.max(0.05, Math.min(1, u)));
  }, [u]), M.useEffect(() => () => {
    T(true);
  }, []);
  const j = async () => {
    var E, I;
    m(true);
    try {
      const n = await ((I = (E = window.codaAPI) == null ? void 0 : E.invokePlugin) == null ? void 0 : I.call(E, t.source, "catalog@1", "getSimilarSongs", [{ id: t.id, title: t.title, artists: t.artists, album: t.album, data: t.data }, 20])), i = (Array.isArray(n) ? n : []).map((l) => $e(l, t.source));
      g(i);
    } catch {
      g([]);
    } finally {
      m(false);
    }
  };
  M.useEffect(() => {
    T(false), j();
  }, [t.source, t.id]);
  const L = async (E) => {
    var n, i;
    const I = `${E.source}:${E.id}`;
    if (p === I) {
      T(true);
      return;
    }
    T(false), c(I);
    try {
      const l = await ((i = (n = window.codaAPI) == null ? void 0 : n.resolveAudio) == null ? void 0 : i.call(n, E, "higher", { preferredMode: "auto" }));
      if (!(l != null && l.proxyUrl)) {
        f("\u8BE5\u76F8\u4F3C\u6B4C\u66F2\u6682\u65F6\u65E0\u6CD5\u8BD5\u542C"), c("");
        return;
      }
      d.getState().isPlaying && (b.current = true, ve.pause(), d.setState({ isPlaying: false })), h.current || (h.current = new Audio());
      const r = h.current;
      Et.setPreviewAudio(r), r.volume = Math.max(0.05, Math.min(1, u)), r.src = l.proxyUrl, r.onended = () => T(true), r.onerror = () => {
        f("\u8BD5\u542C\u6D41\u52A0\u8F7D\u5931\u8D25"), T(true);
      }, await r.play(), v(I);
    } catch {
      f("\u539F\u5730\u8BD5\u542C\u5931\u8D25"), T(true);
    } finally {
      c("");
    }
  }, D = () => {
    if (x.length) {
      for (let E = x.length - 1; E >= 0; E--) a(x[E]);
      f(`\u5DF2\u5C06 ${x.length} \u9996\u76F8\u4F3C\u6B4C\u66F2\u5168\u90E8\u52A0\u5165\u4E0B\u4E00\u9996\u5F85\u64AD`);
    }
  };
  return e.jsxs("div", { style: { display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }, "data-similar-audition": true, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, gap: 8 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [e.jsx(_s, { size: 16 }), e.jsxs("span", { style: { fontWeight: 700, fontSize: 15 }, children: ["\u76F8\u4F3C\u6B4C\u66F2 \xB7 \u539F\u5730\u8BD5\u542C (", x.length, ")"] })] }), e.jsxs("div", { style: { display: "flex", gap: 6 }, children: [x.length > 0 && e.jsxs("button", { className: "btn np-glass-btn", style: { padding: "5px 11px", fontSize: 12 }, onClick: D, children: [e.jsx(Uo, { size: 13 }), " \u5168\u90E8\u52A0\u5165\u5F85\u64AD"] }), e.jsx("button", { className: "btn np-glass-btn", style: { padding: "5px 9px" }, onClick: () => void j(), title: "\u5237\u65B0", children: e.jsx(st, { size: 13, className: y ? "spin" : "" }) })] })] }), y ? e.jsxs("div", { style: { padding: 36, textAlign: "center", opacity: 0.72 }, children: [e.jsx(Ze, { size: 20, className: "spin", style: { marginBottom: 8 } }), e.jsxs("div", { children: ["\u6B63\u5728\u5339\u914D\u4E0E\u300A", t.title, "\u300B\u98CE\u683C\u76F8\u8FD1\u7684\u6B4C\u66F2\u2026"] })] }) : x.length === 0 ? e.jsx("div", { style: { padding: 36, textAlign: "center", opacity: 0.68 }, children: "\u5F53\u524D\u5E73\u53F0\u6682\u672A\u8FD4\u56DE\u76F8\u4F3C\u6B4C\u66F2\u63A8\u8350" }) : e.jsx("div", { style: { flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 6, paddingRight: 4 }, children: x.map((E) => {
    const I = `${E.source}:${E.id}`, n = p === I, i = N === I;
    return e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 12, background: n ? "rgba(250, 36, 60, 0.22)" : "rgba(255, 255, 255, 0.07)", border: n ? "1px solid rgba(250, 36, 60, 0.5)" : "1px solid rgba(255, 255, 255, 0.08)" }, children: [E.coverUrl ? e.jsx("img", { src: E.coverUrl, alt: "", style: { width: 40, height: 40, borderRadius: 8, objectFit: "cover", flexShrink: 0 } }) : e.jsx("div", { style: { width: 40, height: 40, borderRadius: 8, background: "rgba(255,255,255,0.12)", display: "grid", placeItems: "center", flexShrink: 0 }, children: "\u266A" }), e.jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 13.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: E.title }), e.jsxs("div", { style: { fontSize: 11.5, opacity: 0.74, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: [E.artists, " ", E.album ? `\xB7 ${E.album}` : ""] })] }), e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }, children: [e.jsxs("button", { className: "btn np-glass-btn", style: { padding: "5px 10px", fontSize: 11.5 }, onClick: () => void L(E), title: n ? "\u505C\u6B62\u539F\u5730\u8BD5\u542C\u5E76\u6062\u590D\u4E3B\u64AD\u653E" : "\u539F\u5730\u8BD5\u542C\uFF08\u4E0D\u5207\u6362\u4E3B\u64AD\u653E\u9875\uFF09", children: [i ? e.jsx(Ze, { size: 12, className: "spin" }) : n ? e.jsx(Gs, { size: 11, fill: "currentColor" }) : e.jsx(_s, { size: 12 }), n ? "\u505C\u6B62" : "\u8BD5\u542C"] }), e.jsx("button", { className: "icon-btn", style: { color: "#fff", width: 28, height: 28 }, onClick: () => {
      T(false), b.current = false, s(E, [E, ...x.filter((l) => l.id !== E.id)]);
    }, title: "\u76F4\u63A5\u64AD\u653E\u6574\u9996", children: e.jsx(Be, { size: 14, fill: "currentColor" }) }), e.jsx("button", { className: "icon-btn", style: { color: "#fff", width: 28, height: 28 }, onClick: () => o(E), title: "\u52A0\u5165\u5F85\u64AD\u961F\u5217", children: e.jsx(Bt, { size: 15 }) })] })] }, I);
  }) })] });
}, Bi = [{ quality: "jymaster", title: "\u8D85\u6E05\u6BCD\u5E26", subtitle: "\u6700\u9AD8\u89E3\u6790\u6BCD\u5E26\u7EA7\u97F3\u9891" }, { quality: "sky", title: "\u6C89\u6D78\u5168\u666F\u58F0", subtitle: "\u7A7A\u95F4\u7ACB\u4F53\u58F0\u573A\u6BCD\u5E26" }, { quality: "jyeffect", title: "\u9AD8\u6E05\u81FB\u97F3", subtitle: "\u9AD8\u89E3\u6790\u58F0\u573A\u589E\u5F3A" }, { quality: "hires", title: "Hi-Res 24bit", subtitle: "\u9AD8\u89E3\u6790\u65E0\u635F\u97F3\u9891" }, { quality: "lossless", title: "\u65E0\u635F FLAC", subtitle: "CD \u7EA7 16bit \u65E0\u635F\u97F3\u8D28" }, { quality: "exhigh", title: "\u6781\u9AD8 320k", subtitle: "\u9AD8\u7801\u7387 MP3 / AAC" }, { quality: "higher", title: "\u8F83\u9AD8 192k", subtitle: "\u6D41\u7545\u5747\u8861\u97F3\u8D28" }, { quality: "standard", title: "\u6807\u51C6 128k", subtitle: "\u7701\u6D41\u91CF\u5FEB\u901F\u52A0\u8F7D" }], tm = () => {
  var Rn;
  const t = d((z) => z.nowPlayingOpen), s = d((z) => z.drivingModeOpen), a = d((z) => z.setNowPlayingOpen), o = d((z) => z.setDrivingModeOpen), u = d((z) => z.setDetailedEqOpen), f = d((z) => z.setMoreTuningOpen), y = d((z) => z.setTab), m = d((z) => z.currentTrack), x = d((z) => z.currentResolved), g = d((z) => !!z.youtubeSession), p = d((z) => z.desiredQuality), v = d((z) => z.preferredSourceMode), N = d((z) => z.activeSources), c = d((z) => z.lxSources), h = d((z) => z.localPlaylists), b = d((z) => z.coverPalette), T = d((z) => z.nowPlayingBgStyle), j = d((z) => z.nowPlayingBgOpacity), L = d((z) => z.nowPlayingBgBlur), D = d((z) => z.heartbeatIntensity), E = d((z) => z.setNowPlayingBgStyle), I = d((z) => z.setNowPlayingBgOpacity), n = d((z) => z.setNowPlayingBgBlur), i = d((z) => z.setHeartbeatIntensity), l = d((z) => z.powerSaveMode), r = d((z) => z.setPowerSaveMode), w = d((z) => z.isPlaying), S = d((z) => z.isLoadingTrack), P = d((z) => !!z.currentTrack && z.isLiked(z.currentTrack)), k = d((z) => z.duration), A = d((z) => z.volume), R = ft.useRef(null), F = { onPointerDown(z) {
    z.button === 0 && (R.current = z.clientY, z.currentTarget.setPointerCapture(z.pointerId));
  }, onPointerUp(z) {
    R.current != null && z.clientY - R.current > 48 && a(false), R.current = null;
  }, onPointerCancel() {
    R.current = null;
  }, draggable: false }, q = d((z) => z.layoutMode === "ios_landscape" || z.layoutMode === "mac_wide_v2"), $ = d((z) => z.playMode), V = dr(), X = d((z) => z.queue), B = d((z) => z.queueIndex), U = d((z) => z.lyrics), ee = d((z) => z.lyricsPreferredSource), O = d((z) => z.lyricOffsetMs), W = d((z) => z.showTranslation), te = d((z) => z.setShowTranslation), se = d((z) => z.showRomaji), J = d((z) => z.setShowRomaji), ne = d((z) => z.studio), _ = d((z) => z.currentChorus), me = d((z) => z.chorusHighlightStyle), de = d((z) => z.chorusSurfEnabled), ye = d((z) => z.chorusSurfDurationSec), K = d((z) => z.chorusSurfScope), oe = d((z) => z.mvEnabled), ie = d((z) => z.mvOpen), re = d((z) => z.setMvOpen), le = d((z) => z.isFullscreen), Q = d((z) => z.toggleFullscreen), ce = d((z) => z.playerActionBarItems), ue = d((z) => z.setPlayerActionBarModalOpen), xe = d((z) => z.setLyricShareModalOpen), Se = d((z) => z.downloadedTracks), Ae = d((z) => z.coverTransitionStyle), je = d((z) => z.rippleDurationMs), pe = d((z) => z.rippleAmplitude), Z = d((z) => z.rippleFrequency), he = d((z) => z.jumpToChorus), Ne = d((z) => z.toggleChorusSurf), Re = d((z) => z.setChorusSurfDurationSec), Pe = d((z) => z.setChorusSurfScope), Fe = d((z) => z.setChorusHighlightStyle), Ce = d((z) => z.skipChorusSurfForCurrentTrack), nt = d((z) => z.setAbLoop), rt = d((z) => z.togglePlay), ot = d((z) => z.prevTrack), Y = d((z) => z.nextTrack), qe = d((z) => z.seekTo), H = d((z) => z.setVolume), ae = d((z) => z.cyclePlayMode), ge = d((z) => z.toggleLike);
  d((z) => z.playTrack), d((z) => z.removeFromQueue);
  const ze = d((z) => z.downloadCurrentTrack), Ue = d((z) => z.playSimilarTracks), Qe = d((z) => z.switchCurrentQuality), Ie = d((z) => z.switchCurrentSourceMode), Je = d((z) => z.switchLyricsSource), yt = d((z) => z.adjustLyricOffset), Ks = d((z) => z.navigateToArtistByTrack), Nn = d((z) => z.navigateToAlbumByTrack), Tn = d((z) => z.setSleepTimer), Pn = d((z) => z.createLocalPlaylist), An = d((z) => z.addTrackToLocalPlaylist);
  d((z) => z.openTrackContextMenu);
  const zn = d((z) => z.toast), npLyricsMode = d((z) => z.lyricsVisualMode), npSetLyricsMode = d((z) => z.setLyricsVisualMode), npFoliaMode = d((z) => z.foliaStageMode), npSetFoliaMode = d((z) => z.setFoliaStageMode), npFoliaBg = d((z) => z.foliaBackgroundMode), npSetFoliaBg = d((z) => z.setFoliaBackgroundMode), npFoliaHide = d((z) => z.foliaImmersiveAutoHideSec), npLyricScale = d((z) => z.lyricsFontScale), npCustomFont = d((z) => z.customLyricFontFamily), npCustomFontPath = d((z) => z.customLyricFontPath), [npFontUrl, setNpFontUrl] = M.useState(null), npLiveTime = d((z) => z.currentTime), npPlat = codaDetectPlatform(), [lt, es] = M.useState("lyrics"), [fi, ts] = M.useState(false), [Qs, yi] = M.useState(0), [Ps, Ys] = M.useState(false), ss = M.useRef(""), [Ln, Xs] = M.useState([]), [In, Zs] = M.useState([]), [xi, Js] = M.useState(false), [ys, _t] = M.useState(false), [$n, xs] = M.useState(Bi), [en, tn] = M.useState(false), [ht, Ee] = M.useState(false), [Ve, Le] = M.useState("main"), [We, xt] = M.useState(""), ns = M.useRef(null), wt = M.useRef(null), is = (z = true) => {
    const we = ns.current, Me = wt.current;
    if (!we || !Me) return;
    const Ge = Math.max(0, Me.offsetTop - we.clientHeight * 0.36 + Me.clientHeight * 0.5);
    we.scrollTo({ top: Ge, behavior: z ? "smooth" : "auto" });
  };
  M.useEffect(() => {
    t || (_t(false), Ee(false), ts(false));
  }, [t]), M.useEffect(() => {
    const z = m ? `${m.source}:${m.id}` : "";
    if (!t || !z) {
      ss.current = z, Ys(false);
      return;
    }
    if (ss.current && ss.current !== z && Ae !== "default" && !l) {
      yi((Me) => Me + 1), Ys(true);
      const we = window.setTimeout(() => Ys(false), Math.max(450, Math.min(2e3, je)));
      return ss.current = z, () => window.clearTimeout(we);
    }
    ss.current = z;
  }, [t, m == null ? void 0 : m.source, m == null ? void 0 : m.id, Ae, l, je]), M.useEffect(() => {
    if (!t || !ys && !ht) return;
    const z = (we) => {
      we.key === "Escape" && (we.stopPropagation(), we.stopImmediatePropagation(), ys ? _t(false) : ht && (Ve !== "main" ? Le("main") : Ee(false)));
    };
    return window.addEventListener("keydown", z, true), () => window.removeEventListener("keydown", z, true);
  }, [t, ys, ht, Ve]), M.useEffect(() => {
    if (!t || lt !== "queue") return;
    const z = requestAnimationFrame(() => is(false));
    return () => cancelAnimationFrame(z);
  }, [t, lt, B]), M.useEffect(() => {
    if (!t || lt !== "comments" || !m) return;
    let z = false;
    return Js(true), window.codaAPI.invokePlugin(m.source, "coda.comments@1", "getComments", [{ id: m.id, title: m.title, artists: m.artists, data: m.data }, "hot", 0, 30]).then((we) => {
      z || (Zs(Array.isArray(we == null ? void 0 : we.hotComments) ? we.hotComments : []), Xs(Array.isArray(we == null ? void 0 : we.comments) ? we.comments : []));
    }).catch(() => {
      z || (Zs([]), Xs([]));
    }).finally(() => {
      z || Js(false);
    }), () => {
      z = true;
    };
  }, [t, lt, m == null ? void 0 : m.id, m == null ? void 0 : m.source]);
  const As = async () => {
    if (m) {
      tn(true);
      try {
        const z = await window.codaAPI.getQualityOptions(m);
        Array.isArray(z) && z.length > 0 ? xs(z) : xs(Bi);
      } catch {
        xs(Bi);
      } finally {
        tn(false);
      }
    }
  }, En = () => {
    _t(true), As();
  }, Ot = (z = "main") => {
    Le(z), Ee(true), z === "download" && As();
  }, gi = async () => {
    if (!m) return;
    const z = `\u6B63\u5728 Coda Studio \u6536\u542C\u300A${m.title}\u300B- ${m.artists}${m.album ? `\uFF08\u4E13\u8F91\uFF1A${m.album}\uFF09` : ""}`;
    try {
      await window.codaAPI.copyText(z), zn("\u5DF2\u590D\u5236\u6B4C\u66F2\u5206\u4EAB\u4FE1\u606F\u5230\u526A\u8D34\u677F");
    } catch {
      zn("\u590D\u5236\u5931\u8D25");
    }
    Ee(false);
  };
  M.useEffect(() => {
    let active = true;
    if (!t || !npCustomFontPath || !window.codaAPI?.readFontDataUrl) { setNpFontUrl(null); return () => { active = false; }; }
    window.codaAPI.readFontDataUrl(npCustomFontPath).then((u2) => { if (active) setNpFontUrl(u2 || null); }).catch(() => { if (active) setNpFontUrl(null); });
    return () => { active = false; };
  }, [t, npCustomFontPath]);
  if (!t || !m) return null;
  const Dn = ne.fxEnabled && !l ? ((Rn = [...Us, ...(ne.customEqPresets || [])].find((z) => (z == null ? void 0 : z.id) === ne.selectedPresetId)) == null ? void 0 : Rn.name) || "\u81EA\u5B9A\u4E49\u97F3\u6548" : "\u539F\u58F0\u76F4\u901A", vi = (() => {
    var z, we;
    if (v.startsWith("platform:")) {
      const Me = v.slice(9);
      return ((z = N.find((Ge) => (Ge == null ? void 0 : Ge.id) === Me)) == null ? void 0 : z.name) || Me;
    }
    return ((we = N.find((Me) => (Me == null ? void 0 : Me.id) === m.source)) == null ? void 0 : we.name) || m.source;
  })(), Bn = (() => {
    var z, we;
    if (v === "auto") return "\u81EA\u52A8\u4F18\u9009";
    if (v === "plugin") return "\u5E73\u53F0\u76F4\u8FDE";
    if (v.startsWith("lx:")) {
      const Me = v.slice(3);
      return ((z = c.find((Ge) => (Ge == null ? void 0 : Ge.id) === Me)) == null ? void 0 : z.name) || "\u6307\u5B9A\u97F3\u6E90";
    }
    if (v.startsWith("platform:")) {
      const Me = v.slice(9);
      return ((we = N.find((Ge) => (Ge == null ? void 0 : Ge.id) === Me)) == null ? void 0 : we.shortName) || Me;
    }
    return "\u81EA\u52A8\u4F18\u9009";
  })(), et = O === 0 ? "0.0s" : `${O > 0 ? "+" : ""}${(O / 1e3).toFixed(1)}s`;
  return e.jsxs("div", { className: `fluid-overlay np-overlay-enter${npLyricsMode === "folia" ? " is-folia-seamless" : ""}`, children: [npLyricsMode === "folia" ? e.jsx(FoliaLyricsStage, { variant: "seamless", lyrics: U, track: m, trackKey: `${m.source}:${m.id}`, coverPalette: b, isPlaying: w, duration: k, currentTime: npLiveTime, playbackRate: Number(ne?.tuning?.playbackSpeed) || 1, lyricOffsetMs: O, showTranslation: W, showRomaji: se, powerSaveMode: l, isTv: npPlat.isTv, isMobile: npPlat.isMobile, stageMode: npFoliaMode, backgroundMode: npFoliaBg, immersiveAutoHideSec: npFoliaHide, lyricsFontScale: npLyricScale, customFontUrl: npFontUrl, customFontFamily: npCustomFont, isLiked: P, currentChorus: _, isVisible: t && !ys && !ht, onStageModeChange: npSetFoliaMode, onBackgroundModeChange: npSetFoliaBg, onSeek: qe, onTogglePlay: () => void rt(), onPrev: () => void ot(), onNext: () => void Y(), onToggleLike: () => void ge(m), onJumpChorus: k > 10 ? () => he() : null, onOpenShare: () => xe(true), onOpenDrivingMode: () => o(true), onOpenAudioStudio: () => u(true), onClose: () => a(false), onSwitchClassic: () => npSetLyricsMode("native"), onToast: zn, getAudioElement: () => ve.getAudioElement(), getFrequencyData: (buf) => ve.getFrequencyData(buf) }) : e.jsxs(e.Fragment, { children: [e.jsx(hr, { coverUrl: m.coverUrl, palette: b, playing: w, powerSaveMode: l, bgStyle: T, bgOpacity: j, bgBlur: L, heartbeatIntensity: D }), e.jsxs("div", { className: "np-topbar", children: [e.jsxs("button", { className: "btn np-glass-btn", title: q ? "\u8FD4\u56DE" : void 0, onClick: () => a(false), children: [e.jsx(Dt, { size: 16 }), " \u8FD4\u56DE\u4E3B\u9875"] }), e.jsx("div", { className: s || ht || ys ? "np-drag-spacer disabled" : "np-drag-spacer" }), e.jsxs("div", { style: { display: "flex", gap: 8 }, children: [e.jsxs("button", { className: "btn np-glass-btn", title: q ? "\u97F3\u6548\u4E0E\u8C03\u8282" : void 0, onClick: () => {
    o(true);
  }, children: [e.jsx(si, { size: 15 }), " \u97F3\u6548\u4E0E\u8C03\u8282"] }), e.jsxs("button", { className: "btn np-glass-btn", onClick: () => Ot("main"), title: "\u66F4\u591A\u64CD\u4F5C\uFF08\u5207\u6362\u5E73\u53F0 / \u97F3\u6E90\u4F18\u9009 / \u5206\u4EAB / \u4E0B\u8F7D / \u524D\u5F80\u6B4C\u624B\u4E13\u8F91\uFF09", children: [e.jsx(pn, { size: 16 }), " \u66F4\u591A\u64CD\u4F5C"] }), e.jsxs("button", { "data-fullscreen-btn": true, className: "btn np-glass-btn", onClick: () => void Q(), title: le ? "\u9000\u51FA\u5168\u5C4F (F11 / Esc)" : "\u8FDB\u5165\u6C89\u6D78\u5168\u5C4F (F11)", children: [le ? e.jsx(Qo, { size: 15 }) : e.jsx(Vo, { size: 15 }), le ? "\u9000\u51FA\u5168\u5C4F" : "\u5168\u5C4F"] })] })] }), e.jsxs("div", { className: "np-content", children: [e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 16, alignItems: "center", minHeight: 0 }, children: [e.jsxs("div", { className: `np-art-wrap ${Ps ? `np-ripple-${Ae}` : ""}`, style: { position: "relative" }, children: [Ps && e.jsx("svg", { width: "0", height: "0", style: { position: "absolute" }, "aria-hidden": "true", children: e.jsx("defs", { children: e.jsxs("filter", { id: `np-water-ripple-${Qs}`, children: [e.jsx("feTurbulence", { type: "fractalNoise", baseFrequency: (Z / 1e3).toFixed(4), numOctaves: "2", result: "noise" }), e.jsx("feDisplacementMap", { in: "SourceGraphic", in2: "noise", scale: Ae === "ripple2" ? pe : 14, xChannelSelector: "R", yChannelSelector: "G" })] }) }) }), m.coverUrl ? e.jsx("img", { ...q ? F : {}, className: `np-art ${w ? "" : "paused"}`, src: m.coverUrl, alt: m.title, style: Ps ? { filter: `url(#np-water-ripple-${Qs})`, animation: `npRippleScale ${je}ms cubic-bezier(0.22, 1, 0.36, 1)` } : void 0 }) : e.jsx("div", { ...q ? F : {}, className: `np-art ${w ? "" : "paused"}`, style: { background: "rgba(255,255,255,0.1)", display: "grid", placeItems: "center", fontSize: 72 }, children: "\u266A" }), Ps && e.jsx("span", { className: "np-ripple-ring", style: { animationDuration: `${je}ms` } }, Qs)] }), e.jsxs("div", { style: { width: "100%", maxWidth: 380 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }, children: [e.jsxs("div", { style: { minWidth: 0, flex: 1 }, children: [e.jsx("div", { style: { fontSize: 20, fontWeight: 800, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: m.title }), e.jsxs("div", { style: { fontSize: 13.5, opacity: 0.8, marginTop: 3, display: "flex", alignItems: "center", gap: 5, overflow: "hidden" }, children: [e.jsx("span", { className: "clickable-meta", style: { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, onClick: () => {
    a(false), Ks(m);
  }, title: `\u524D\u5F80\u6B4C\u624B\uFF1A${m.artists}`, children: m.artists }), m.album && e.jsxs(e.Fragment, { children: [e.jsx("span", { style: { opacity: 0.45, flexShrink: 0 }, children: "\xB7" }), e.jsx("span", { className: "clickable-meta", style: { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", opacity: 0.85 }, onClick: () => {
    a(false), Nn(m);
  }, title: `\u524D\u5F80\u4E13\u8F91\uFF1A${m.album}`, children: m.album })] })] })] }), e.jsxs("div", { style: { display: "flex", gap: 3, flexShrink: 0 }, children: [e.jsx("button", { className: "icon-btn", style: { color: P ? "var(--accent)" : "#fff" }, onClick: () => void ge(m), title: "\u559C\u6B22", children: e.jsx(tt, { size: 20, fill: P ? "currentColor" : "none" }) }), e.jsx("button", { className: "icon-btn", style: { color: "#fff" }, onClick: () => Ot("download"), title: "\u4E0B\u8F7D\u6B4C\u66F2\uFF08\u53EF\u9009\u97F3\u8D28\uFF09", children: e.jsx(Tt, { size: 18 }) }), e.jsx("button", { "data-testid": "np-more-btn", className: "icon-btn", style: { color: "#fff", background: "rgba(255,255,255,0.12)", borderRadius: "50%" }, onClick: () => Ot("main"), title: "\u66F4\u591A\u64CD\u4F5C", children: e.jsx(pn, { size: 18 }) })] })] }), e.jsx(xa, { children: (z, we) => {
    const Me = Math.max(1, k), Ge = !!(_ && k > 15 && me !== "hidden"), St = Ge ? Math.max(0, Math.min(98, _.startSec / Me * 100)) : 0, Fn = Ge ? Math.max(1.5, Math.min(100 - St, (_.endSec - _.startSec) / Me * 100)) : 0;
    return e.jsxs("div", { style: { marginTop: 15 }, children: [e.jsxs("div", { style: { position: "relative", display: "flex", alignItems: "center" }, children: [Ge && e.jsx("span", { "data-chorus-highlight": true, "data-chorus-layer": _.layer, className: `np-chorus-mark style-${me}`, style: me === "dot" ? { left: `${St}%` } : { left: `${St}%`, width: `${Fn}%` }, title: `${_.label}\uFF1A${Xe(_.startSec)} - ${Xe(_.endSec)}` }), e.jsx("input", { type: "range", className: "coda-slider", min: 0, max: Me, step: 0.1, value: Math.min(z, Me), onChange: (bi) => qe(Number(bi.target.value)), style: { width: "100%", position: "relative", zIndex: 2, background: `linear-gradient(90deg, rgba(255,255,255,0.92) ${we}%, rgba(255,255,255,0.22) ${we}%)` } })] }), e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 7, fontSize: 11.5, opacity: 0.85, fontVariantNumeric: "tabular-nums" }, children: [e.jsx("span", { style: { opacity: 0.78 }, children: Xe(z) }), e.jsxs("button", { "data-testid": "np-quality-btn", onClick: En, className: "np-quality-pill", disabled: g, title: g ? "\u5728\u5B98\u65B9\u64AD\u653E\u5668\u4E2D\u9009\u62E9\u753B\u8D28" : "\u70B9\u51FB\u9009\u62E9\u64AD\u653E\u97F3\u8D28", children: [e.jsxs("span", { children: [g ? "YouTube \u5B98\u65B9\u64AD\u653E\u5668" : x != null && x.isCloudOriginal ? `\u4E91\u76D8\u539F\u6587\u4EF6 \xB7 ${x.qualityDisplay || $s(x.quality)}` : (x == null ? void 0 : x.qualityDisplay) || $s((x == null ? void 0 : x.quality) || p), ne.currentTheory ? ` \xB7 ${ne.currentTheory.bpm} BPM \xB7 ${ne.currentTheory.keyName}` : ""] }), !g && e.jsx(Dt, { size: 11 })] }), e.jsxs("span", { style: { opacity: 0.78 }, children: ["-", Xe(Math.max(0, k - z))] })] })] });
  } }), e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 13 }, children: [e.jsxs("button", { className: "icon-btn", style: { color: "rgba(255,255,255,0.92)", display: "flex", flexDirection: "column", alignItems: "center", gap: 1, minWidth: 42, transition: "all 0.2s cubic-bezier(0.22,1,0.36,1)" }, onClick: () => window.dispatchEvent(new CustomEvent("coda:open-playlist-switcher")), title: "\u5207\u6362\u6B4C\u5355", children: [e.jsx(Yt, { size: 17 }), e.jsx("span", { style: { fontSize: 9.5, fontWeight: 600, opacity: 0.85 }, children: "\u6B4C\u5355" })] }), e.jsx("button", { className: "icon-btn", style: { color: "#fff", width: 44, height: 44 }, onClick: () => void ot(), title: "\u4E0A\u4E00\u9996", children: q ? e.jsx(Qd, { size: 26, fill: "currentColor" }) : e.jsx(kn, { size: 26, fill: "currentColor" }) }), e.jsx("button", { className: "icon-btn np-play-circle", onClick: () => void rt(), title: "\u64AD\u653E / \u6682\u505C", children: S ? e.jsx(Ze, { size: 26, className: "spin" }) : w ? e.jsx(Cs, { size: 28, fill: "currentColor" }) : e.jsx(Be, { size: 28, fill: "currentColor", style: { marginLeft: 3 } }) }), e.jsx("button", { className: "icon-btn", style: { color: "#fff", width: 44, height: 44 }, onClick: () => void Y(), title: "\u4E0B\u4E00\u9996", children: q ? e.jsx(Xl, { size: 26, fill: "currentColor" }) : e.jsx(wn, { size: 26, fill: "currentColor" }) }), (() => { const _pm = getPlaybackModeMeta($); return e.jsxs("button", { className: "icon-btn", style: { color: $ === "sequence" ? "rgba(255,255,255,0.82)" : "var(--accent)", display: "flex", flexDirection: "column", alignItems: "center", gap: 1, minWidth: 44, transition: "all 0.22s cubic-bezier(0.22,1,0.36,1)" }, onClick: () => window.dispatchEvent(new CustomEvent("coda:open-playback-mode-sheet")), title: `\u64AD\u653E\u6A21\u5F0F\uFF1A${_pm.label}`, children: [e.jsx("span", { style: { fontSize: 14, lineHeight: 1.1, fontWeight: 700 }, children: _pm.icon }), e.jsx("span", { style: { fontSize: 9.5, fontWeight: 600, opacity: 0.9 }, children: _pm.shortTitle })] }); })()] }), e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, marginTop: 13 }, children: [e.jsx("button", { className: "icon-btn", style: { color: "rgba(255,255,255,0.75)", width: 26, height: 26 }, onClick: () => H(A > 0 ? 0 : 0.8), title: "\u9759\u97F3 / \u53D6\u6D88\u9759\u97F3", children: A === 0 ? e.jsx(Sn, { size: 15 }) : e.jsx(Xt, { size: 15 }) }), e.jsx(Cn, { style: { flex: 1 }, trackBg: (z) => `linear-gradient(90deg, rgba(255,255,255,0.88) ${z}%, rgba(255,255,255,0.22) ${z}%)` })] }), e.jsxs("div", { style: { position: "relative", marginTop: 14 }, children: [e.jsx("div", { "data-np-action-bar": true, style: { display: "flex", alignItems: "center", flexWrap: "wrap", gap: 5 }, children: (() => {
    const z = [...ce];
    oe && !z.includes("mv") && z.splice(1, 0, "mv");
    const we = Se.some((Me) => Me && Me.id != null && Me.id === m.id && Me.source === m.source);
    return z.map((Me) => {
      if (Me === "mv" && !oe) return null;
      if (Me === "chorus") return e.jsxs("button", { "data-np-chorus-btn": true, className: "btn", style: { padding: "6px 10px", fontSize: 11.5, flexShrink: 0, borderRadius: 99, background: de ? "var(--accent)" : "rgba(255,255,255,0.12)", borderColor: de ? "var(--accent)" : "rgba(255,255,255,0.15)", color: "#fff" }, title: "\u5DE6\u952E\u76F4\u8FBE\u9AD8\u6F6E\uFF0C\u53F3\u952E\u6253\u5F00\u9AD8\u6F6E\u901F\u542C\u4E0E\u9AD8\u4EAE\u8BBE\u7F6E\u83DC\u5355", onClick: () => he(), onContextMenu: (Ge) => {
        Ge.preventDefault(), ts((St) => !St);
      }, children: [e.jsx(yn, { size: 13, fill: de ? "currentColor" : "none" }), de ? `\u8FDE\u64AD ${ye}s` : "\u9AD8\u6F6E"] }, "chorus");
      if (Me === "mv") return e.jsxs("button", { "data-np-mv-btn": true, className: "btn", style: { padding: "6px 10px", fontSize: 11.5, flexShrink: 0, borderRadius: 99, background: ie ? "var(--accent)" : "rgba(255,255,255,0.12)", borderColor: "rgba(255,255,255,0.15)", color: "#fff" }, title: "\u5F00\u542F\u591A\u5E73\u53F0\u9AD8\u6E05 MV \u5168\u5E45\u5F71\u9662", onClick: () => re(true), children: [e.jsx(fn, { size: 13 }), " MV"] }, "mv");
      if (Me === "eq") return e.jsxs("button", { className: "btn", style: { padding: "6px 10px", fontSize: 11.5, flexShrink: 0, background: ne.fxEnabled && !l ? "var(--accent-mid)" : "rgba(255,255,255,0.12)", borderColor: ne.fxEnabled && !l ? "var(--accent-border)" : "rgba(255,255,255,0.15)", color: "#fff", borderRadius: 99 }, onClick: () => u(true), title: "\u4E13\u4E1A\u97F3\u6548\u4E0E 10 \u6BB5 EQ", children: [e.jsx(Ws, { size: 13 }), " ", Dn] }, "eq");
      if (Me === "tuning") return e.jsxs("button", { className: "btn", style: { padding: "6px 10px", fontSize: 11.5, flexShrink: 0, background: ne.tuning.pitchSemitones !== 0 || ne.tuning.playbackSpeed !== 1 ? "var(--accent-mid)" : "rgba(255,255,255,0.12)", borderColor: ne.tuning.pitchSemitones !== 0 || ne.tuning.playbackSpeed !== 1 ? "var(--accent-border)" : "rgba(255,255,255,0.15)", color: "#fff", borderRadius: 99 }, onClick: () => f(true), title: "\u5347\u964D\u8C03\u4E0E\u53D8\u901F\u8C03\u8282", children: [e.jsx(xn, { size: 13 }), " ", ne.tuning.pitchSemitones === 0 ? "\u539F\u8C03" : ne.tuning.pitchSemitones > 0 ? `\u5347${ne.tuning.pitchSemitones}\u8C03` : `\u964D${Math.abs(ne.tuning.pitchSemitones)}\u8C03`, " ", "\xB7 ", ne.tuning.playbackSpeed, "x"] }, "tuning");
      if (Me === "similar") return e.jsx("button", { "data-np-similar-btn": true, className: "icon-btn", style: { color: "#fff", flexShrink: 0, background: lt === "similar" ? "rgba(255,255,255,0.24)" : "transparent" }, onClick: () => es(lt === "similar" ? "lyrics" : "similar"), title: "\u76F8\u4F3C\u6B4C\u66F2\u539F\u5730\u8BD5\u542C", children: e.jsx(_s, { size: 17 }) }, "similar");
      if (Me === "lyricCard") return e.jsx("button", { "data-np-lyric-card-btn": true, className: "icon-btn", style: { color: "#fff", flexShrink: 0 }, onClick: () => xe(true), title: "\u751F\u6210\u6B4C\u8BCD\u9AD8\u6E05\u5206\u4EAB\u5361\u7247", children: e.jsx(Ds, { size: 17 }) }, "lyricCard");
      if (Me === "sleep") return e.jsx("button", { className: "icon-btn", style: { color: V ? "var(--accent)" : "#fff", flexShrink: 0 }, onClick: () => Ot("sleep"), title: V ? `\u7761\u7720\u5B9A\u65F6\uFF1A\u5269\u4F59 ${V} \u5206\u949F` : "\u7761\u7720\u5B9A\u65F6", children: e.jsx(Qt, { size: 17 }) }, "sleep");
      if (Me === "abLoop") {
        const Ge = ne.abLoopStart != null, St = ne.abLoopEnd != null;
        return e.jsx("button", { className: "btn", style: { padding: "5px 8px", fontSize: 11, flexShrink: 0, borderRadius: 99, background: Ge || St ? "var(--accent-mid)" : "rgba(255,255,255,0.12)", borderColor: "rgba(255,255,255,0.15)", color: "#fff" }, onClick: () => nt(Ge ? St ? "clear" : "B" : "A"), title: "A-B \u7247\u6BB5\u5FAA\u73AF\uFF08\u4F9D\u6B21\u70B9\u51FB\u8BBE A\u3001\u8BBE B\u3001\u6E05\u9664\uFF09", children: Ge ? St ? "\u6E05\u9664 A-B" : "\u8BBE B \u70B9" : "A-B" }, "abLoop");
      }
      return Me === "download" ? e.jsx("button", { className: "icon-btn", style: { color: we ? "#22c55e" : "#fff", flexShrink: 0 }, onClick: () => void ze(), title: we ? "\u5DF2\u79BB\u7EBF\u4E0B\u8F7D" : "\u4E00\u952E\u4E0B\u8F7D", children: e.jsx(Tt, { size: 17 }) }, "download") : Me === "addToPlaylist" ? e.jsx("button", { className: "icon-btn", style: { color: "#fff", flexShrink: 0 }, onClick: () => Ot("playlist"), title: "\u6536\u85CF\u5230\u6B4C\u5355", children: e.jsx(Pt, { size: 17 }) }, "addToPlaylist") : Me === "comments" ? e.jsx("button", { className: "icon-btn", style: { color: "#fff", flexShrink: 0, background: lt === "comments" ? "rgba(255,255,255,0.22)" : "transparent" }, onClick: () => es("comments"), title: "\u6B4C\u66F2\u8BC4\u8BBA", children: e.jsx(Go, { size: 18 }) }, "comments") : Me === "queue" ? e.jsx("button", { className: "icon-btn", style: { color: "#fff", flexShrink: 0, background: lt === "queue" ? "rgba(255,255,255,0.22)" : "transparent" }, onClick: () => es("queue"), title: "\u64AD\u653E\u961F\u5217", children: e.jsx(Yt, { size: 18 }) }, "queue") : e.jsx("button", { className: "icon-btn", style: { color: "#fff", flexShrink: 0, background: lt === "lyrics" ? "rgba(255,255,255,0.22)" : "transparent" }, onClick: () => es("lyrics"), title: "\u540C\u6B65\u6B4C\u8BCD", children: e.jsx(hs, { size: 18 }) }, "lyrics");
    });
  })() }), fi && e.jsxs("div", { className: "dropdown-popover np-chorus-popover", "data-chorus-menu": true, onMouseLeave: () => ts(false), children: [e.jsx("div", { style: { fontSize: 11.5, fontWeight: 700, padding: "4px 8px", opacity: 0.72 }, children: _ ? `${_.label} \xB7 ${Xe(_.startSec)} - ${Xe(_.endSec)}` : "4 \u5C42\u9AD8\u7CBE\u5EA6\u9AD8\u6F6E\u5B9A\u4F4D" }), e.jsxs("button", { className: "context-menu-item", onClick: () => {
    he(), ts(false);
  }, children: [e.jsx(yn, { size: 14, color: "var(--accent)" }), " \u7ACB\u5373\u8DF3\u5230\u9AD8\u6F6E"] }), e.jsxs("button", { className: "context-menu-item", onClick: () => {
    Ne(), ts(false);
  }, children: [e.jsx(Kt, { size: 14 }), " ", de ? "\u5173\u95ED\u9AD8\u6F6E\u901F\u542C\u8FDE\u64AD" : "\u5F00\u542F\u9AD8\u6F6E\u901F\u542C\u8FDE\u64AD"] }), de && e.jsxs("button", { className: "context-menu-item", onClick: () => {
    Ce(), ts(false);
  }, children: [e.jsx(Be, { size: 14 }), " \u672C\u9996\u542C\u5B8C\u6574\u7248"] }), e.jsx("div", { className: "context-menu-sep" }), e.jsx("div", { style: { padding: "4px 8px", fontSize: 11, opacity: 0.65 }, children: "\u9AD8\u6F6E\u8FDE\u64AD\u65F6\u957F" }), e.jsx("div", { style: { display: "flex", gap: 4, flexWrap: "wrap", padding: "2px 6px 6px" }, children: [15, 30, 45, 60, 90].map((z) => e.jsxs("button", { className: `pill-chip ${ye === z ? "active" : ""}`, style: { padding: "3px 8px", fontSize: 11 }, onClick: () => Re(z), children: [z, "s"] }, z)) }), e.jsxs("div", { style: { display: "flex", gap: 4, padding: "2px 6px 6px" }, children: [e.jsx("button", { className: `pill-chip ${K === "all" ? "active" : ""}`, style: { flex: 1, fontSize: 11, padding: "4px 6px" }, onClick: () => Pe("all"), children: "\u5168\u90E8\u751F\u6548" }), e.jsx("button", { className: `pill-chip ${K === "discover" ? "active" : ""}`, style: { flex: 1, fontSize: 11, padding: "4px 6px" }, onClick: () => Pe("discover"), children: "\u4EC5\u63A8\u8350\u63A2\u7D22" })] }), e.jsx("div", { className: "context-menu-sep" }), e.jsx("div", { style: { padding: "4px 8px", fontSize: 11, opacity: 0.65 }, children: "\u8FDB\u5EA6\u6761\u9AD8\u6F6E\u9AD8\u4EAE\u6837\u5F0F" }), e.jsx("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, padding: "2px 6px 4px" }, children: [["red", "\u7ECF\u5178\u7EA2"], ["subtle", "\u4F4E\u8C03\u7070\u767D"], ["dot", "\u4EC5\u8D77\u8DF3\u70B9"], ["hidden", "\u9690\u85CF"]].map(([z, we]) => e.jsx("button", { className: `pill-chip ${me === z ? "active" : ""}`, style: { fontSize: 11, padding: "3px 6px" }, onClick: () => Fe(z), children: we }, z)) })] })] })] })] }), e.jsxs("div", { style: { height: "100%", minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }, children: [lt === "lyrics" && e.jsxs(e.Fragment, { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 8, marginBottom: 6, flexShrink: 0 }, children: [(U == null ? void 0 : U.source) && e.jsxs("button", { onClick: () => Ot("lyrics"), style: { fontSize: 11.5, opacity: 0.7, marginRight: "auto", background: "transparent", border: "none", color: "#fff", cursor: "pointer", padding: "2px 4px" }, title: "\u70B9\u51FB\u5207\u6362\u6B4C\u8BCD\u6765\u6E90", children: ["\u6B4C\u8BCD\u6765\u6E90\uFF1A", U.source, " ", U.isWordTimed ? "\xB7 \u9010\u5B57\u540C\u6B65" : ""] }), O !== 0 && e.jsxs("button", { className: "btn", style: { padding: "3px 9px", fontSize: 11, background: "var(--accent-mid)", borderColor: "transparent", color: "#fff", borderRadius: 99 }, onClick: () => yt("reset"), title: "\u70B9\u51FB\u8FD8\u539F\u6B4C\u8BCD\u504F\u79FB", children: ["\u504F\u79FB ", et] }), e.jsxs("div", { className: "lyrics-mode-switcher", role: "group", "aria-label": "\u6B4C\u8BCD\u89C6\u89C9\u6A21\u5F0F", children: [e.jsx("button", { type: "button", className: `lyrics-mode-btn ${npLyricsMode !== "folia" ? "active" : ""}`, onClick: () => npSetLyricsMode("native"), children: "\u539F\u751F" }), e.jsx("button", { type: "button", className: `lyrics-mode-btn ${npLyricsMode === "folia" ? "active" : ""}`, onClick: () => npSetLyricsMode("folia"), title: "进入与 Mac/iOS 同源的 19 套原版 Folia 动态歌词舞台", children: "Folia 19 舞台" })] }), e.jsxs("button", { className: "btn", style: { padding: "4px 10px", fontSize: 11.5, background: "rgba(255,255,255,0.10)", borderColor: "transparent", color: "#fff" }, onClick: () => xe(true), title: "\u751F\u6210\u9AD8\u6E05\u6B4C\u8BCD\u5206\u4EAB\u5361\u7247", children: [e.jsx(Ds, { size: 12 }), " \u5361\u7247"] }), e.jsx("button", { className: "btn", style: { padding: "4px 10px", fontSize: 11.5, background: W ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.08)", borderColor: "transparent", color: "#fff" }, onClick: () => te(!W), children: "\u8BD1" }), e.jsx("button", { className: "btn", style: { padding: "4px 10px", fontSize: 11.5, background: se ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.08)", borderColor: "transparent", color: "#fff" }, onClick: () => J(!se), children: "\u97F3" })] }), e.jsx(Mr, { lyrics: U, trackKey: `${m.source}:${m.id}`, isPlaying: w, lyricOffsetMs: O, showTranslation: W, showRomaji: se, powerSaveMode: l, onSeek: qe })] }), lt === "comments" && e.jsxs("div", { style: { flex: 1, overflowY: "auto", paddingRight: 8 }, children: [e.jsx("h3", { style: { margin: "0 0 14px", fontSize: 18 }, children: "\u70ED\u95E8\u8BC4\u8BBA" }), xi ? e.jsx("div", { style: { opacity: 0.6 }, children: "\u6B63\u5728\u52A0\u8F7D\u8BC4\u8BBA\u2026" }) : In.length === 0 && Ln.length === 0 ? e.jsx("div", { style: { opacity: 0.6 }, children: "\u5F53\u524D\u6B4C\u66F2\u6682\u65E0\u8BC4\u8BBA\u6216\u5F53\u524D\u5E73\u53F0\u6682\u672A\u8FD4\u56DE\u8BC4\u8BBA" }) : [...In, ...Ln].filter((z) => z && typeof z === "object").map((z, _cIdx) => { var _u, _u2; return e.jsxs("div", { style: { padding: "12px 14px", borderRadius: 14, background: "rgba(255,255,255,0.08)", marginBottom: 10 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }, children: [((_u = z.user) == null ? void 0 : _u.avatarUrl) && e.jsx("img", { src: _u.avatarUrl, alt: "", style: { width: 28, height: 28, borderRadius: "50%", objectFit: "cover" } }), e.jsx("span", { style: { fontWeight: 700, fontSize: 13 }, children: ((_u2 = z.user) == null ? void 0 : _u2.nickname) || "\u533F\u540D\u7528\u6237" }), e.jsxs("span", { style: { marginLeft: "auto", fontSize: 11.5, opacity: 0.65, display: "inline-flex", alignItems: "center", gap: 4 }, children: [e.jsx(Su, { size: 12 }), " ", z.likedCount || 0] })] }), e.jsx("div", { style: { fontSize: 13.5, lineHeight: 1.55, opacity: 0.92 }, children: z.content })] }, z.id ?? _cIdx); })] }), lt === "similar" && e.jsx(em, { track: m }), lt === "queue" && e.jsxs("div", { style: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, flexShrink: 0 }, children: [e.jsxs("h3", { style: { margin: 0, fontSize: 18 }, children: ["\u63A5\u4E0B\u6765\u64AD\u653E\uFF08", X.length, "\uFF09", B >= 0 && e.jsxs("span", { style: { fontSize: 12.5, fontWeight: 500, opacity: 0.65, marginLeft: 8 }, children: ["\u5F53\u524D\u7B2C ", B + 1, " \u9996"] })] }), B >= 0 && e.jsxs("button", { className: "btn np-glass-btn", style: { padding: "4px 11px", fontSize: 12 }, onClick: () => is(true), children: [e.jsx(na, { size: 13 }), " \u5B9A\u4F4D\u5F53\u524D"] })] }), e.jsx("div", { ref: ns, style: { flex: 1, overflowY: "auto", paddingRight: 8, position: "relative" }, children: e.jsx(Er, { scrollContainerRef: ns, activeRowRef: wt, darkSurface: true }) })] })] })] })] }), ys && e.jsx("div", { className: "modal-backdrop", onClick: () => _t(false), children: e.jsxs("div", { className: "modal-sheet sheet-animate", style: { maxWidth: 440 }, onClick: (z) => z.stopPropagation(), children: [e.jsxs("div", { className: "modal-header", children: [e.jsxs("div", { children: [e.jsx("div", { style: { fontWeight: 800, fontSize: 16 }, children: "\u9009\u62E9\u64AD\u653E\u97F3\u8D28" }), e.jsxs("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: ["\u5F53\u524D\u5B9E\u9645\uFF1A", $s(x == null ? void 0 : x.quality), x != null && x.provider ? ` \xB7 ${x.provider}` : ""] })] }), e.jsx("button", { className: "icon-btn", onClick: () => _t(false), children: e.jsx(He, { size: 18 }) })] }), e.jsxs("div", { className: "modal-body", style: { display: "flex", flexDirection: "column", gap: 6 }, children: [en && e.jsx("div", { style: { fontSize: 12.5, color: "var(--text-sec)", padding: "6px 4px" }, children: "\u6B63\u5728\u68C0\u6D4B\u5F53\u524D\u6B4C\u66F2\u53EF\u7528\u97F3\u8D28\u2026" }), $n.map((z) => {
    const we = p === z.quality || (x == null ? void 0 : x.quality) === z.quality, Me = (x == null ? void 0 : x.quality) === z.quality;
    return e.jsxs("button", { className: `action-sheet-row ${we ? "selected" : ""}`, style: { borderRadius: 12, border: we ? "1px solid var(--accent)" : "1px solid var(--border)", background: we ? "var(--accent-soft)" : "var(--surface)" }, onClick: () => {
      _t(false), Qe(z.quality);
    }, children: [e.jsxs("div", { style: { textAlign: "left", flex: 1 }, children: [e.jsxs("div", { style: { fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }, children: [e.jsx("span", { children: z.title || $s(z.quality) }), Me && e.jsx("span", { style: { fontSize: 10.5, padding: "1px 6px", borderRadius: 99, background: "var(--accent)", color: "#fff" }, children: "\u5F53\u524D\u64AD\u653E" })] }), e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 2 }, children: z.subtitle || (z.bitrate ? `${Math.round(z.bitrate / 1e3)} kbps` : "\u81EA\u52A8\u6309\u5F53\u524D\u97F3\u6E90\u6700\u9AD8\u6743\u9650\u5339\u914D") })] }), we && e.jsx(it, { size: 17, color: "var(--accent)" })] }, z.quality);
  })] })] }) }), ht && e.jsx("div", { className: "modal-backdrop", onClick: () => Ee(false), children: e.jsxs("div", { className: "modal-sheet sheet-animate", style: { maxWidth: 460 }, onClick: (z) => z.stopPropagation(), children: [e.jsxs("div", { className: "modal-header", children: [Ve === "main" ? e.jsx("span", { style: { fontWeight: 800, fontSize: 16.5 }, children: "\u66F4\u591A\u64CD\u4F5C" }) : e.jsxs("button", { className: "btn", style: { padding: "5px 10px", fontSize: 12.5 }, onClick: () => Le("main"), children: [e.jsx(Bs, { size: 14 }), " \u8FD4\u56DE"] }), e.jsx("button", { className: "btn", style: { borderRadius: 99, padding: "6px 14px", fontSize: 13 }, onClick: () => Ee(false), children: "\u5B8C\u6210" })] }), e.jsxs("div", { className: "modal-body", style: { display: "flex", flexDirection: "column", gap: 16 }, children: [Ve === "main" && e.jsxs(e.Fragment, { children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 12, padding: 12, borderRadius: 16, background: "var(--surface)", border: "1px solid var(--border)" }, children: [m.coverUrl ? e.jsx("img", { src: m.coverUrl, alt: "", style: { width: 48, height: 48, borderRadius: 10, objectFit: "cover" } }) : e.jsx("div", { style: { width: 48, height: 48, borderRadius: 10, background: "var(--surface-strong)", display: "grid", placeItems: "center" }, children: "\u266A" }), e.jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 14.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: m.title }), e.jsx("div", { style: { fontSize: 12.5, color: "var(--text-sec)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: m.artists })] })] }), e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", children: "\u97F3\u6E90\u4E0E\u6B4C\u8BCD" }), e.jsxs("div", { className: "action-sheet-group", children: [e.jsxs("button", { className: "action-sheet-row", onClick: () => Le("platform"), children: [e.jsx(st, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u64AD\u653E\u5E73\u53F0" }), e.jsx("span", { className: "action-sheet-value", children: vi }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] }), e.jsxs("button", { className: "action-sheet-row", onClick: () => Le("source"), children: [e.jsx(qs, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u97F3\u6E90\u4F18\u9009" }), e.jsx("span", { className: "action-sheet-value", children: Bn }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] }), e.jsxs("button", { className: "action-sheet-row", onClick: () => Le("lyrics"), children: [e.jsx(hs, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u6B4C\u8BCD\u6765\u6E90" }), e.jsx("span", { className: "action-sheet-value", children: (U == null ? void 0 : U.source) || (ee === "auto" ? "\u81EA\u52A8\u4F18\u9009" : ee) }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] }), e.jsxs("div", { style: { padding: "12px 14px", display: "flex", flexDirection: "column", gap: 10 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 13.5 }, children: [e.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 10, fontWeight: 500 }, children: [e.jsx(yc, { size: 17, color: "var(--text-sec)" }), " \u6B4C\u8BCD\u65F6\u95F4\u8C03\u8282"] }), e.jsx("span", { style: { fontSize: 12, color: O !== 0 ? "var(--accent)" : "var(--text-sec)", fontWeight: 700 }, children: et })] }), e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }, children: [e.jsxs("button", { className: "btn", style: { padding: "8px 6px", fontSize: 12.5 }, onClick: () => yt(-200), children: [e.jsx(Bs, { size: 13 }), " -0.2s"] }), e.jsxs("button", { className: "btn", style: { padding: "8px 6px", fontSize: 12.5 }, onClick: () => yt("reset"), children: [e.jsx(Rt, { size: 13 }), " \u8FD8\u539F"] }), e.jsxs("button", { className: "btn", style: { padding: "8px 6px", fontSize: 12.5 }, onClick: () => yt(200), children: [e.jsx(ea, { size: 13 }), " +0.2s"] })] })] })] })] }), e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", children: "\u4E13\u4E1A\u529F\u80FD\u4E0E\u5DE5\u5177" }), e.jsxs("div", { className: "action-sheet-group", children: [e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Ee(false), es("similar");
  }, children: [e.jsx(_s, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u76F8\u4F3C\u6B4C\u66F2\u539F\u5730\u8BD5\u542C" }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] }), e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Ee(false), xe(true);
  }, children: [e.jsx(Ds, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u751F\u6210\u6B4C\u8BCD\u9AD8\u6E05\u5206\u4EAB\u5361\u7247" }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] }), e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Ee(false), ue(true);
  }, children: [e.jsx(qs, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u81EA\u5B9A\u4E49\u64AD\u653E\u9875\u529F\u80FD\u680F" }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] }), e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Ee(false), Ue();
  }, children: [e.jsx(Kt, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u6DFB\u52A0\u76F8\u4F3C\u6B4C\u66F2\u5230\u961F\u5217" }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] }), e.jsxs("button", { className: "action-sheet-row", onClick: () => Le("backdrop"), children: [e.jsx(Xo, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u64AD\u653E\u9875\u80CC\u666F\u4E0E\u900F\u660E\u5EA6" }), e.jsxs("span", { className: "action-sheet-value", children: [T === "heartbeat" ? "\u5C01\u9762\u5FC3\u8DF3" : T === "minimal" ? "\u7B80\u7EA6\u6697\u5E55" : "\u6D41\u52A8\u5C01\u9762", " \xB7 ", j, "%"] }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] }), e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Ee(false), o(true);
  }, children: [e.jsx(si, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u97F3\u6548\u4E0E\u8C03\u8282" }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] }), e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Ee(false), u(true);
  }, children: [e.jsx(Ws, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u4E13\u4E1A\u97F3\u6548\u4E0E\u5747\u8861\u5668" }), e.jsx("span", { className: "action-sheet-value", children: Dn }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] }), e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Ee(false), f(true);
  }, children: [e.jsx(xn, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u4E13\u4E1A\u97F3\u4E50\u8C03\u8282\uFF08\u5347\u964D\u8C03 / \u53D8\u901F\uFF09" }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] }), e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Ee(false), a(false), y("stats");
  }, children: [e.jsx(sa, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u542C\u6B4C\u65F6\u957F\u7EDF\u8BA1" }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] }), e.jsxs("button", { className: "action-sheet-row", onClick: () => Le("sleep"), children: [e.jsx(Qt, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u7761\u7720\u5B9A\u65F6" }), e.jsx("span", { className: "action-sheet-value", children: V > 0 ? `${V} \u5206\u949F\u540E` : "\u672A\u5F00\u542F" }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] }), e.jsxs("div", { className: "action-sheet-row", style: { cursor: "default" }, children: [e.jsx(zc, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u8F7B\u91CF\u7701\u7535\u6A21\u5F0F" }), e.jsx("button", { className: `ios-switch ${l ? "on" : ""}`, onClick: () => r(!l) })] })] })] }), e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", children: "\u6B4C\u66F2\u4FE1\u606F" }), e.jsxs("div", { className: "action-sheet-group", children: [m.album && e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Ee(false), a(false), Nn(m);
  }, children: [e.jsx(Oo, { size: 17, color: "var(--text-sec)" }), e.jsxs("span", { className: "action-sheet-title", style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: ["\u524D\u5F80\u4E13\u8F91\uFF1A", m.album] }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] }), e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Ee(false), a(false), Ks(m);
  }, children: [e.jsx(ua, { size: 17, color: "var(--text-sec)" }), e.jsxs("span", { className: "action-sheet-title", style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: ["\u524D\u5F80\u6B4C\u624B\uFF1A", m.artists] }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] }), e.jsxs("button", { className: "action-sheet-row", onClick: () => Le("playlist"), children: [e.jsx(Pt, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u6536\u85CF\u5230\u6B4C\u5355" }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] })] })] }), e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", children: "\u5206\u4EAB\u4E0E\u4E0B\u8F7D" }), e.jsxs("div", { className: "action-sheet-group", children: [e.jsxs("button", { className: "action-sheet-row", onClick: () => void gi(), children: [e.jsx(ou, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u5206\u4EAB" }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] }), e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Le("download"), As();
  }, children: [e.jsx(Tt, { size: 17, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: "\u4E0B\u8F7D\u2026" }), e.jsx(Oe, { size: 15, color: "var(--text-dim)" })] })] })] })] }), Ve === "platform" && e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", children: "\u9009\u62E9\u8DE8\u5E73\u53F0\u64AD\u653E\u6E90" }), e.jsxs("div", { className: "action-sheet-group", children: [e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Ee(false), Ie("auto");
  }, children: [e.jsx("span", { className: "action-sheet-title", children: "\u81EA\u52A8\u667A\u80FD\u5339\u914D\uFF08\u9ED8\u8BA4\uFF09" }), v === "auto" && e.jsx(it, { size: 16, color: "var(--accent)" })] }), N.filter((z) => z && z.id != null).map((z) => {
    var Ge;
    const we = `platform:${z.id}`, Me = v === we || v === "auto" && m.source === z.id;
    return e.jsxs("button", { className: "action-sheet-row", onClick: () => {
      Ee(false), Ie(we);
    }, children: [e.jsx("span", { style: { width: 10, height: 10, borderRadius: "50%", background: ((Ge = z.palette) == null ? void 0 : Ge[0]) || "#fa243c", flexShrink: 0 } }), e.jsx("span", { className: "action-sheet-title", children: z.name }), Me && e.jsx(it, { size: 16, color: "var(--accent)" })] }, z.id);
  })] })] }), Ve === "source" && e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", children: "\u4E3A\u6B64\u9996\u6B4C\u66F2\u6307\u5B9A\u97F3\u6E90\uFF08\u81EA\u52A8\u8BB0\u5FC6\uFF09" }), e.jsxs("div", { className: "action-sheet-group", children: [e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Ee(false), Ie("auto");
  }, children: [e.jsx("span", { className: "action-sheet-title", children: "\u81EA\u52A8\u667A\u80FD\u4F18\u9009\uFF08\u5E73\u53F0\u76F4\u8FDE + \u97F3\u6E90\u56DE\u9000\uFF09" }), v === "auto" && e.jsx(it, { size: 16, color: "var(--accent)" })] }), e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Ee(false), Ie("plugin");
  }, children: [e.jsx("span", { className: "action-sheet-title", children: "\u4EC5\u5F53\u524D\u5E73\u53F0\u5B98\u65B9\u76F4\u8FDE" }), v === "plugin" && e.jsx(it, { size: 16, color: "var(--accent)" })] }), c.filter((z) => z && z.id != null && z.enabled && z.loaded).map((z) => {
    const _st = (z == null ? void 0 : z.stats) || {}, _sc = _st.successCount ?? _st.ok ?? 0, _fc = _st.failCount ?? _st.fail ?? 0, _avg = _st.avgLatencyMs ?? _st.avgMs ?? 0, we = `lx:${z.id}`, Me = v === we, Ge = _sc > 0 ? "#22c55e" : _fc > 0 ? "#f87171" : "#94a3b8";
    return e.jsxs("button", { className: "action-sheet-row", onClick: () => {
      Ee(false), Ie(we);
    }, children: [e.jsx("span", { style: { width: 8, height: 8, borderRadius: "50%", background: Ge, flexShrink: 0 } }), e.jsx("span", { className: "action-sheet-title", children: z.name }), _avg > 0 && e.jsxs("span", { className: "action-sheet-value", children: [_avg, "ms"] }), Me && e.jsx(it, { size: 16, color: "var(--accent)" })] }, z.id);
  })] })] }), Ve === "backdrop" && e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 14 }, children: [e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", children: "\u80CC\u666F\u4E3B\u9898" }), e.jsx("div", { className: "action-sheet-group", children: [["fluid", "\u6D41\u52A8\u5C01\u9762"], ["heartbeat", "\u5C01\u9762\u5FC3\u8DF3\u5F8B\u52A8"], ["minimal", "\u7B80\u7EA6\u6697\u5E55"]].map(([z, we]) => e.jsxs("button", { className: "action-sheet-row", onClick: () => E(z), children: [e.jsx("span", { className: "action-sheet-title", children: we }), T === z && e.jsx(it, { size: 16, color: "var(--accent)" })] }, z)) })] }), e.jsxs("div", { className: "action-sheet-group", style: { padding: "14px 16px", gap: 14 }, children: [e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }, children: [e.jsx("span", { children: "\u4E13\u8F91\u80CC\u666F\u900F\u660E\u5EA6" }), e.jsx("strong", { children: j === 0 ? "0% \u5168\u900F" : j === 100 ? "100% \u5168\u4E0D\u900F" : `${j}%` })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 0, max: 100, step: 1, value: j, onChange: (z) => I(Number(z.target.value)), style: { width: "100%" } })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }, children: [e.jsx("span", { children: "\u4E13\u8F91\u80CC\u666F\u6A21\u7CCA\u5EA6" }), e.jsx("strong", { children: L === 0 ? "0% \u6E05\u6670" : `${L}%` })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 0, max: 100, step: 1, value: L, onChange: (z) => n(Number(z.target.value)), style: { width: "100%" } })] }), T === "heartbeat" && e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }, children: [e.jsx("span", { children: "\u5FC3\u8DF3\u8DF3\u52A8\u5E45\u5EA6" }), e.jsxs("strong", { children: [D, "%"] })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 0, max: 100, step: 1, value: D, onChange: (z) => i(Number(z.target.value)), style: { width: "100%" } })] })] })] }), Ve === "lyrics" && e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", children: "\u9009\u62E9\u6B4C\u8BCD\u63D0\u4F9B\u65B9" }), e.jsx("div", { className: "action-sheet-group", children: [{ id: "auto", name: "\u81EA\u52A8\u4F18\u9009\uFF08AMLL \u9010\u5B57\u4F18\u5148\uFF09" }, { id: "amll", name: "AMLL TTML \u9010\u5B57\u6B4C\u8BCD\u5E93" }, ...N.map((z) => ({ id: z.id, name: `${z.name} \u5B98\u65B9\u6B4C\u8BCD` })), { id: "lrclib", name: "LRCLIB \u56FD\u9645\u5F00\u653E\u8BCD\u5E93" }].map((z) => e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Ee(false), Je(z.id);
  }, children: [e.jsx("span", { className: "action-sheet-title", children: z.name }), ee === z.id && e.jsx(it, { size: 16, color: "var(--accent)" })] }, z.id)) })] }), Ve === "sleep" && e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", children: "\u5B9A\u65F6\u505C\u6B62\u64AD\u653E" }), e.jsx("div", { className: "action-sheet-group", children: [{ m: 0, label: "\u5173\u95ED\u5B9A\u65F6" }, { m: 15, label: "15 \u5206\u949F\u540E\u505C\u6B62" }, { m: 30, label: "30 \u5206\u949F\u540E\u505C\u6B62" }, { m: 45, label: "45 \u5206\u949F\u540E\u505C\u6B62" }, { m: 60, label: "60 \u5206\u949F\u540E\u505C\u6B62" }, { m: 90, label: "90 \u5206\u949F\u540E\u505C\u6B62" }].map((z) => e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Tn(z.m), Ee(false);
  }, children: [e.jsx("span", { className: "action-sheet-title", children: z.label }), z.m > 0 && V > 0 && Math.abs(V - z.m) <= 2 && e.jsx(it, { size: 16, color: "var(--accent)" })] }, z.m)) })] }), Ve === "playlist" && e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 12 }, children: [e.jsxs("form", { style: { display: "flex", gap: 8 }, onSubmit: (z) => {
    z.preventDefault(), We.trim() && (Pn(We.trim()), xt(""));
  }, children: [e.jsx("input", { className: "coda-input", style: { padding: "8px 12px", fontSize: 13 }, placeholder: "\u65B0\u5EFA\u672C\u5730\u6B4C\u5355\u540D\u79F0\u2026", value: We, onChange: (z) => xt(z.target.value) }), e.jsx("button", { type: "submit", className: "btn btn-primary", style: { flexShrink: 0 }, children: "\u65B0\u5EFA" })] }), e.jsx("div", { className: "action-sheet-group", children: h.length === 0 ? e.jsx("div", { style: { padding: 16, fontSize: 13, color: "var(--text-sec)", textAlign: "center" }, children: "\u8FD8\u6CA1\u6709\u672C\u5730\u6B4C\u5355\uFF0C\u5728\u4E0A\u65B9\u8F93\u5165\u540D\u79F0\u5373\u53EF\u521B\u5EFA" }) : h.filter((z) => z && z.id != null).map((z) => {
    var we;
    return e.jsxs("button", { className: "action-sheet-row", onClick: () => {
      An(z.id, m), Ee(false);
    }, children: [e.jsx(Yt, { size: 16, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: z.title }), e.jsxs("span", { className: "action-sheet-value", children: [((we = z.tracks) == null ? void 0 : we.length) || 0, " \u9996"] })] }, z.id);
  }) })] }), Ve === "download" && e.jsxs("div", { children: [e.jsx("div", { className: "sheet-group-label", children: "\u9009\u62E9\u4E0B\u8F7D\u97F3\u8D28" }), e.jsx("div", { className: "action-sheet-group", children: $n.map((z) => e.jsxs("button", { className: "action-sheet-row", onClick: () => {
    Ee(false), ze(z.quality);
  }, children: [e.jsx(Tt, { size: 16, color: "var(--text-sec)" }), e.jsx("span", { className: "action-sheet-title", children: z.title || $s(z.quality) }), e.jsx("span", { className: "action-sheet-value", children: z.subtitle || "" })] }, z.quality)) })] })] })] }) }), e.jsx(Jp, {})] });
}, sm = () => {
  const t = d((B) => B.activeTab), s = d((B) => B.detailPlaylist), a = d((B) => B.setTab), o = d((B) => B.activeSources), u = d((B) => B.activeSourceId), f = d((B) => B.setActiveSourceId), y = d((B) => B.accounts), m = d((B) => B.likedTracks), x = d((B) => B.platformLikedTracks), g = d((B) => B.platformCreatedPlaylists), p = d((B) => B.platformSubscribedPlaylists), v = d((B) => B.localTracks), N = d((B) => B.downloadedTracks), c = d((B) => B.activeDownloads), h = d((B) => B.localPlaylists), b = d((B) => B.createLocalPlaylist), T = d((B) => B.openPlaylist), j = d((B) => B.plugins), L = d((B) => B.lxSources), D = d((B) => B.nowPlayingOpen), E = d((B) => B.drivingModeOpen), [I, n] = M.useState(false), [i, l] = M.useState(false), [r, w] = M.useState(""), [_codaCinNav, _setCodaCinNav] = M.useState(() => codaIsCinemaEnabled()), S = M.useRef(null), P = M.useRef(null), k = M.useRef(null), A = M.useCallback(() => n(false), []), R = M.useCallback(() => l(false), []);
  Zt(I, [S], A), Zt(i, [P, k], R), M.useEffect(() => {
    n(false);
  }, [t, D, E]), M.useEffect(() => {
    const syncCin = () => _setCodaCinNav(codaIsCinemaEnabled());
    return window.addEventListener(CODA_CINEMA_PREF_EVENT, syncCin), () => window.removeEventListener(CODA_CINEMA_PREF_EVENT, syncCin);
  }, []);
  const F = o.find((B) => B.id === u), q = F ? y[F.id] : null, $ = (F == null ? void 0 : F.palette) || ["#fa243c", "#ff6a7a"], V = (() => {
    const B = /* @__PURE__ */ new Set();
    for (const U of x) if (U && U.id != null) B.add(`${U.source}:${U.id}`);
    for (const U of m) if (U && U.id != null) B.add(`${U.source}:${U.id}`);
    return B.size;
  })(), X = [...g, ...h];
  return e.jsxs("aside", { className: "sidebar", children: [e.jsxs("div", { className: `sidebar-brand ${D || E ? "no-drag" : ""}`, children: [e.jsx("img", { className: "titlebar-logo", src: "./icon.png", alt: "Coda" }), e.jsx("span", { children: "Coda Studio" })] }), e.jsxs("div", { ref: S, style: { position: "relative" }, children: [e.jsxs("div", { className: "platform-card", onClick: () => n(!I), children: [e.jsx("div", { className: "platform-avatar", style: { background: `linear-gradient(135deg, ${$[0]}, ${$[1] || $[0]})` }, children: q != null && q.avatarUrl ? e.jsx("img", { src: q.avatarUrl, alt: "" }) : ((F == null ? void 0 : F.shortName) || "C").slice(0, 1) }), e.jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 5, fontSize: 13.5, fontWeight: 700 }, children: [e.jsx("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: (F == null ? void 0 : F.name) || "\u672A\u542F\u7528\u63D2\u4EF6" }), F && e.jsx("span", { style: { width: 7, height: 7, borderRadius: "50%", background: "#22c55e", flexShrink: 0 } }), e.jsx(Oe, { size: 13, color: "var(--text-dim)" })] }), e.jsx("div", { style: { fontSize: 11.5, color: "var(--text-sec)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: q != null && q.nickname ? e.jsxs(e.Fragment, { children: [q.nickname, q.vipName && e.jsx("span", { style: { color: "var(--accent)", marginLeft: 5 }, children: q.vipName })] }) : "\u70B9\u51FB\u5207\u6362\u5E73\u53F0\u6216\u767B\u5F55" })] }), e.jsx("button", { className: "icon-btn", style: { width: 28, height: 28 }, onClick: (B) => {
    B.stopPropagation(), a("plugins");
  }, title: "\u63D2\u4EF6\u4E0E\u8BBE\u7F6E", children: e.jsx(jn, { size: 15 }) })] }), I && e.jsxs("div", { className: "dropdown-popover", children: [e.jsxs("div", { style: { fontSize: 11, fontWeight: 700, color: "var(--text-dim)", padding: "4px 8px 6px" }, children: ["\u5207\u6362\u6D3B\u52A8\u97F3\u4E50\u5E73\u53F0 (", o.length, ")"] }), o.length === 0 ? e.jsx("div", { style: { fontSize: 12, color: "var(--text-sec)", padding: 10 }, children: "\u5C1A\u672A\u542F\u7528\u5E73\u53F0\u63D2\u4EF6\uFF0C\u8BF7\u524D\u5F80\u300C\u63D2\u4EF6\u4E0E\u97F3\u6E90\u300D\u5BFC\u5165\u3002" }) : o.map((B) => {
    var O;
    const U = B.id === u, ee = y[B.id];
    return e.jsxs("button", { className: `nav-item ${U ? "active" : ""}`, style: { padding: "7px 9px" }, onClick: () => {
      f(B.id), n(false);
    }, children: [e.jsx("span", { style: { width: 10, height: 10, borderRadius: "50%", background: ((O = B.palette) == null ? void 0 : O[0]) || "#fa243c", flexShrink: 0 } }), e.jsx("span", { style: { flex: 1 }, children: B.name }), (ee == null ? void 0 : ee.nickname) && e.jsx("span", { style: { fontSize: 11, color: "var(--green)" }, children: "\u5DF2\u767B\u5F55" })] }, B.id);
  }), e.jsx("div", { style: { borderTop: "1px solid var(--border)", marginTop: 4, paddingTop: 4 }, children: e.jsxs("button", { className: "nav-item", style: { fontSize: 12.5, color: "var(--accent)" }, onClick: () => {
    n(false), a("plugins");
  }, children: [e.jsx(ii, { size: 14 }), " \u7BA1\u7406\u63D2\u4EF6\u4E0E\u81EA\u5B9A\u4E49\u97F3\u6E90\u2026"] }) })] })] }), e.jsx("div", { className: "nav-section-title", children: "\u97F3\u4E50" }), e.jsxs("button", { className: `nav-item ${t === "home" ? "active" : ""}`, onClick: () => a("home"), children: [e.jsx(gc, { size: 17, className: "nav-icon" }), " \u63A8\u8350"] }), e.jsxs("button", { className: `nav-item ${t === "explore" ? "active" : ""}`, onClick: () => a("explore"), children: [e.jsx(Dl, { size: 17, className: "nav-icon" }), " \u63A2\u7D22\u4E0E\u641C\u7D22"] }), e.jsxs("button", { className: `nav-item ${t === "recognize" ? "active" : ""}`, onClick: () => a("recognize"), children: [e.jsx(Jt, { size: 17, className: "nav-icon" }), " \u542C\u6B4C\u8BC6\u66F2"] }), _codaCinNav && e.jsxs("button", { className: "nav-item", onClick: () => void codaOpenCinema(), children: [e.jsx(fn, { size: 17, className: "nav-icon" }), " 7obo 影视", e.jsx("span", { className: "nav-count", children: "在线" })] }), e.jsxs("button", { className: `nav-item ${t === "account" ? "active" : ""}`, onClick: () => a("account"), children: [e.jsx(Iu, { size: 17, className: "nav-icon" }), " \u8D26\u6237"] }), e.jsx("div", { className: "nav-section-title", children: "\u6211\u7684" }), e.jsxs("button", { className: `nav-item ${t === "liked" ? "active" : ""}`, onClick: () => a("liked"), children: [e.jsx(tt, { size: 17, className: "nav-icon" }), " \u6211\u559C\u6B22\u7684\u97F3\u4E50", V > 0 && e.jsx("span", { className: "nav-count", children: V })] }), e.jsxs("button", { className: `nav-item ${t === "local" ? "active" : ""}`, onClick: () => a("local"), children: [e.jsx(Tt, { size: 17, className: "nav-icon" }), " \u672C\u5730\u4E0E\u5DF2\u4E0B\u8F7D", c.length > 0 ? e.jsxs("span", { className: "nav-badge", children: [c.length, " \u4E0B\u8F7D\u4E2D"] }) : v.length + N.length > 0 ? e.jsx("span", { className: "nav-count", children: v.length + N.length }) : null] }), e.jsxs("button", { className: `nav-item ${t === "recent" ? "active" : ""}`, onClick: () => a("recent"), children: [e.jsx(Qt, { size: 17, className: "nav-icon" }), " \u6700\u8FD1\u64AD\u653E"] }), e.jsxs("button", { className: `nav-item ${t === "stats" ? "active" : ""}`, onClick: () => a("stats"), children: [e.jsx(sa, { size: 17, className: "nav-icon" }), " \u542C\u6B4C\u62A5\u544A"] }), e.jsxs("button", { className: `nav-item ${t === "cloud" ? "active" : ""}`, onClick: () => a("cloud"), children: [e.jsx(ci, { size: 17, className: "nav-icon" }), " \u97F3\u4E50\u4E91\u76D8"] }), e.jsxs("button", { className: `nav-item ${t === "plugins" ? "active" : ""}`, onClick: () => a("plugins"), children: [e.jsx(ii, { size: 17, className: "nav-icon" }), " \u63D2\u4EF6\u4E0E\u8BBE\u7F6E", e.jsxs("span", { className: "nav-count", children: [j.filter((B) => B.loaded).length, "+", L.filter((B) => B.loaded && B.enabled).length] })] }), e.jsxs("div", { ref: P, className: "nav-section-title", children: [e.jsx("span", { children: "\u521B\u5EFA\u7684\u6B4C\u5355" }), e.jsx("button", { className: "icon-btn", style: { width: 22, height: 22 }, onClick: () => l(!i), title: "\u65B0\u5EFA\u672C\u5730\u6B4C\u5355", children: e.jsx(Bt, { size: 14 }) })] }), i && e.jsxs("form", { ref: k, style: { padding: "4px 6px 8px", display: "flex", gap: 6 }, onSubmit: (B) => {
    B.preventDefault(), r.trim() && (b(r.trim()), w(""), l(false));
  }, children: [e.jsx("input", { className: "coda-input", style: { padding: "6px 9px", fontSize: 12.5 }, placeholder: "\u8F93\u5165\u6B4C\u5355\u540D\u2026", value: r, onChange: (B) => w(B.target.value), autoFocus: true }), e.jsx("button", { type: "submit", className: "btn btn-primary", style: { padding: "5px 10px", fontSize: 12 }, children: "\u521B\u5EFA" })] }), X.map((B) => {
    const U = t === "playlist" && (s == null ? void 0 : s.id) === B.id;
    return e.jsxs("button", { className: `nav-item ${U ? "active" : ""}`, onClick: () => T(B), children: [B.coverUrl ? e.jsx("img", { src: B.coverUrl, alt: "", style: { width: 22, height: 22, borderRadius: 5, objectFit: "cover", flexShrink: 0 } }) : e.jsx(Yt, { size: 16, color: "var(--text-sec)", style: { flexShrink: 0 } }), e.jsx("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }, children: B.title })] }, `${B.source}-${B.id}`);
  }), p.length > 0 && e.jsxs(e.Fragment, { children: [e.jsx("div", { className: "nav-section-title", children: "\u6536\u85CF\u7684\u6B4C\u5355" }), p.map((B) => {
    const U = t === "playlist" && (s == null ? void 0 : s.id) === B.id;
    return e.jsxs("button", { className: `nav-item ${U ? "active" : ""}`, onClick: () => T(B), children: [B.coverUrl ? e.jsx("img", { src: B.coverUrl, alt: "", style: { width: 22, height: 22, borderRadius: 5, objectFit: "cover", flexShrink: 0 } }) : e.jsx(Yt, { size: 16, color: "var(--text-sec)", style: { flexShrink: 0 } }), e.jsx("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }, children: B.title })] }, `sub-${B.source}-${B.id}`);
  })] })] });
}, nm = () => {
  const t = M.useRef(null);
  return M.useEffect(() => {
    const s = new Uint8Array(128), o = pi(() => {
      const u = t.current;
      if (u) {
        const f = u.getContext("2d");
        if (f) {
          f.clearRect(0, 0, u.width, u.height);
          const y = ve.getFrequencyData(s), m = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#fa243c", x = 32, g = 4, p = (u.width - g * (x - 1)) / x;
          for (let v = 0; v < x; v++) {
            const N = y ? s[v * 2] / 255 : 0.06, c = Math.max(4, N * (u.height - 6)), h = f.createLinearGradient(0, u.height - c, 0, u.height);
            h.addColorStop(0, m), h.addColorStop(1, m + "99"), f.fillStyle = h, f.beginPath(), f.roundRect(v * (p + g), u.height - c, p, c, 3), f.fill();
          }
        }
      }
    });
    return () => o();
  }, []), e.jsx("canvas", { ref: t, width: 720, height: 58, style: { width: "100%", height: 58, borderRadius: 12, background: "var(--surface)", display: "block" } });
}, im = () => {
  const t = d((h) => h.detailedEqOpen), s = d((h) => h.setDetailedEqOpen), a = d((h) => h.studio), o = d((h) => h.setFxEnabled), u = d((h) => h.applyPreset), f = d((h) => h.setEqBand), y = d((h) => h.setStudioField), m = d((h) => h.saveCustomEqPreset), x = d((h) => h.deleteCustomEqPreset), [g, p] = M.useState("apple"), [v, N] = M.useState("");
  if (!t) return null;
  const c = g === "custom" ? a.customEqPresets : Us.filter((h) => h.category === g);
  return e.jsx("div", { className: "modal-backdrop", onClick: () => s(false), children: e.jsxs("div", { className: "modal-sheet", onClick: (h) => h.stopPropagation(), children: [e.jsxs("div", { className: "modal-header", children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [e.jsx(Ws, { size: 18, color: "var(--accent)" }), e.jsx("span", { style: { fontWeight: 800, fontSize: 16.5 }, children: "\u4E13\u4E1A\u97F3\u6548\u5F15\u64CE\u4E0E 10 \u6BB5\u5747\u8861\u5668" })] }), e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 12 }, children: [e.jsx("span", { style: { fontSize: 12.5, color: "var(--text-sec)" }, children: a.fxEnabled ? "\u5B9E\u65F6 DSP \u5DF2\u5F00\u542F" : "\u539F\u58F0\u76F4\u901A" }), e.jsx("button", { className: `ios-switch ${a.fxEnabled ? "on" : ""}`, onClick: () => o(!a.fxEnabled) }), e.jsx("button", { className: "icon-btn", onClick: () => s(false), children: e.jsx(He, { size: 18 }) })] })] }), e.jsxs("div", { className: "modal-body", style: { display: "flex", flexDirection: "column", gap: 18 }, children: [e.jsx(nm, {}), e.jsxs("div", { children: [e.jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }, children: Object.keys(Wa).map((h) => e.jsx("button", { className: `pill-chip ${g === h ? "active" : ""}`, onClick: () => p(h), children: Wa[h] }, h)) }), c.length === 0 ? e.jsx("div", { style: { fontSize: 13, color: "var(--text-sec)", padding: 12 }, children: "\u6682\u65E0\u81EA\u5B9A\u4E49\u9884\u8BBE\uFF0C\u8C03\u8282\u4E0B\u65B9\u5747\u8861\u5668\u540E\u70B9\u51FB\u300C\u4FDD\u5B58\u4E3A\u9884\u8BBE\u300D\u5373\u53EF\u6DFB\u52A0\u3002" }) : e.jsx("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(215px, 1fr))", gap: 8 }, children: c.map((h) => {
    const b = a.fxEnabled && a.selectedPresetId === h.id;
    return e.jsxs("div", { onClick: () => u(h.id), style: { padding: "10px 12px", borderRadius: 12, border: b ? "1px solid var(--accent)" : "1px solid var(--border)", background: b ? "var(--accent-soft)" : "var(--surface)", cursor: "pointer", position: "relative" }, children: [e.jsxs("div", { style: { fontWeight: 700, fontSize: 13.5, display: "flex", justifyContent: "space-between" }, children: [e.jsx("span", { children: h.name }), h.isCustom && e.jsx("button", { className: "icon-btn", style: { width: 22, height: 22 }, onClick: (T) => {
      T.stopPropagation(), x(h.id);
    }, children: e.jsx(dt, { size: 13 }) })] }), e.jsx("div", { style: { fontSize: 11.5, color: "var(--text-sec)", marginTop: 4, lineHeight: 1.4 }, children: h.description })] }, h.id);
  }) })] }), e.jsxs("div", { style: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 16 }, children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }, children: [e.jsx("span", { style: { fontWeight: 700, fontSize: 14 }, children: "10 \u6BB5\u53C2\u6570\u5747\u8861\u5668\uFF08-12 dB ~ +12 dB\uFF09" }), e.jsxs("div", { style: { display: "flex", gap: 8, alignItems: "center" }, children: [e.jsxs("span", { style: { fontSize: 12, color: "var(--text-sec)" }, children: ["\u524D\u7F6E\u589E\u76CA ", a.preampDB.toFixed(1), " dB"] }), e.jsx("input", { type: "range", className: "coda-slider", min: -8, max: 6, step: 0.5, value: a.preampDB, onChange: (h) => y("preampDB", Number(h.target.value)), style: { width: 90 } }), e.jsxs("button", { className: "btn", style: { padding: "4px 10px", fontSize: 12 }, onClick: () => {
    y("eqGains", [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]), y("preampDB", 0);
  }, children: [e.jsx(Rt, { size: 12 }), " \u5F52\u96F6"] })] })] }), e.jsx("div", { style: { display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 6, alignItems: "center", textAlign: "center" }, children: xh.map((h, b) => e.jsxs("div", { style: { display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }, children: [e.jsxs("span", { style: { fontSize: 11, color: "var(--accent)", fontWeight: 700, fontVariantNumeric: "tabular-nums" }, children: [a.eqGains[b] > 0 ? "+" : "", (a.eqGains[b] || 0).toFixed(1)] }), e.jsx("input", { type: "range", min: -12, max: 12, step: 0.5, value: a.eqGains[b] || 0, onChange: (T) => f(b, Number(T.target.value)), style: { writingMode: "vertical-lr", direction: "rtl", height: 118, width: 24, accentColor: "var(--accent)", cursor: "pointer" } }), e.jsx("span", { style: { fontSize: 11, color: "var(--text-sec)", fontWeight: 600 }, children: h })] }, h)) }), e.jsxs("div", { style: { display: "flex", gap: 8, marginTop: 14 }, children: [e.jsx("input", { className: "coda-input", style: { padding: "7px 12px", fontSize: 13 }, placeholder: "\u8F93\u5165\u81EA\u5B9A\u4E49\u97F3\u6548\u540D\u79F0\u5E76\u4FDD\u5B58\u2026", value: v, onChange: (h) => N(h.target.value) }), e.jsxs("button", { className: "btn btn-primary", style: { flexShrink: 0 }, onClick: () => {
    m(v), N(""), p("custom");
  }, children: [e.jsx(Jo, { size: 14 }), " \u4FDD\u5B58\u4E3A\u9884\u8BBE"] })] })] }), e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }, children: [e.jsxs("div", { style: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 14, display: "flex", flexDirection: "column", gap: 10 }, children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 13.5 }, children: "\u6BCD\u5E26\u8C10\u6CE2\u4E0E\u89E3\u6790\u5EA6\u5F15\u64CE" }), [["bassPunch", "\u8C10\u6CE2\u91CD\u4F4E\u97F3\u6FC0\u52B1", 0, 1, 0.02], ["tubeWarmth", "\u5076\u6B21\u7535\u5B50\u7BA1\u80C6\u673A\u9971\u548C", 0, 1, 0.02], ["detailExciter", "\u9AD8\u9891\u7A7A\u6C14\u611F\u6FC0\u52B1", 0, 1, 0.02], ["transientClarity", "\u6BCD\u5E26\u77AC\u6001\u6E05\u6670\u5EA6", 0, 1, 0.02], ["stereoWidth", "M/S \u7ACB\u4F53\u58F0\u573A\u5BBD\u5EA6", 0.6, 2, 0.02]].map(([h, b, T, j, L]) => e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }, children: [e.jsx("span", { children: b }), e.jsx("span", { style: { color: "var(--text-sec)" }, children: h === "stereoWidth" ? `${Math.round(a[h] * 100)}%` : `${Math.round(a[h] * 100)}%` })] }), e.jsx("input", { type: "range", className: "coda-slider", min: T, max: j, step: L, value: a[h], onChange: (D) => {
    y("fxEnabled", true), y(h, Number(D.target.value));
  }, style: { width: "100%" } })] }, h))] }), e.jsxs("div", { style: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 14, display: "flex", flexDirection: "column", gap: 10 }, children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 13.5 }, children: "\u7A7A\u95F4\u58F0\u573A\u3001\u5377\u79EF\u6DF7\u54CD\u4E0E\u9650\u5E45" }), e.jsxs("div", { children: [e.jsx("div", { style: { fontSize: 12, marginBottom: 4 }, children: "\u7A7A\u95F4\u73AF\u7ED5\u6A21\u5F0F" }), e.jsxs("select", { className: "coda-input", style: { padding: "6px 10px", fontSize: 12.5 }, value: a.spatialMode, onChange: (h) => y("spatialMode", h.target.value), children: [e.jsx("option", { value: "off", children: "\u5173\u95ED" }), e.jsx("option", { value: "wide", children: "M/S \u8D85\u5BBD\u58F0\u573A" }), e.jsx("option", { value: "bs2b", children: "Bauer bs2b \u8131\u5934\u58F0\u573A\uFF08\u8033\u673A\u62A4\u8033\uFF09" }), e.jsx("option", { value: "surround3d", children: "3D \u53CC\u8033\u65F6\u5DEE\u7A7A\u95F4\u73AF\u7ED5" }), e.jsx("option", { value: "orbital8d", children: "8D \u73AF\u7ED5\u5E73\u6ED1\u65CB\u8F6C" }), e.jsx("option", { value: "cinema", children: "\u5F71\u9662\u5BBD\u94F6\u5E55\u5168\u666F\u58F0" })] })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }, children: [e.jsx("span", { children: "\u7A7A\u95F4\u6DF1\u5EA6" }), e.jsxs("span", { children: [Math.round(a.spatialDepth * 100), "%"] })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 0, max: 1, step: 0.02, value: a.spatialDepth, onChange: (h) => y("spatialDepth", Number(h.target.value)), style: { width: "100%" } })] }), e.jsxs("div", { children: [e.jsx("div", { style: { fontSize: 12, marginBottom: 4 }, children: "\u58F0\u5B66\u73AF\u5883\u6DF7\u54CD" }), e.jsxs("select", { className: "coda-input", style: { padding: "6px 10px", fontSize: 12.5 }, value: a.reverbKind, onChange: (h) => {
    const b = h.target.value;
    y("reverbKind", b), b !== "none" && a.reverbWetMix === 0 && y("reverbWetMix", 0.2);
  }, children: [e.jsx("option", { value: "none", children: "\u5173\u95ED\u6DF7\u54CD" }), e.jsx("option", { value: "studio", children: "\u5F55\u97F3\u68DA\u76D1\u542C" }), e.jsx("option", { value: "hall", children: "\u7EF4\u4E5F\u7EB3\u97F3\u4E50\u5385" }), e.jsx("option", { value: "live", children: "Live \u6F14\u5531\u4F1A\u4F53\u80B2\u9986" }), e.jsx("option", { value: "livehouse", children: "LiveHouse \u73B0\u573A" }), e.jsx("option", { value: "jazz_club", children: "\u7235\u58EB\u9152\u5427" }), e.jsx("option", { value: "cathedral", children: "\u5927\u6559\u5802\u957F\u6DF7\u54CD" })] })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }, children: [e.jsx("span", { children: "\u6DF7\u54CD\u5E72\u6E7F\u6BD4" }), e.jsxs("span", { children: [Math.round(a.reverbWetMix * 100), "%"] })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 0, max: 0.6, step: 0.02, value: a.reverbWetMix, onChange: (h) => y("reverbWetMix", Number(h.target.value)), style: { width: "100%" } })] }), e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }, children: [e.jsx("span", { style: { fontSize: 12.5, fontWeight: 600 }, children: "\u9632\u7206\u97F3\u6BCD\u5E26\u9650\u5E45" }), e.jsx("button", { className: `ios-switch ${a.antiClipping ? "on" : ""}`, onClick: () => y("antiClipping", !a.antiClipping) })] })] })] }), e.jsxs("div", { style: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 14 }, children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 13.5, marginBottom: 8 }, children: "\u8F93\u51FA\u8BBE\u5907\u9891\u54CD\u8865\u507F & \u52A8\u6001\u54CD\u5EA6" }), e.jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 12 }, children: Hi.map((h) => e.jsx("button", { className: `pill-chip ${a.deviceProfile === h.id ? "active" : ""}`, onClick: () => {
    y("deviceProfile", h.id), h.id !== "none" && y("fxEnabled", true);
  }, title: h.description, children: h.name }, h.id)) }), e.jsxs("div", { style: { display: "flex", gap: 8, alignItems: "center" }, children: [e.jsx("span", { style: { fontSize: 12.5, color: "var(--text-sec)" }, children: "\u54CD\u5EA6\u52A8\u6001\uFF1A" }), [["off", "\u5173\u95ED"], ["smart_loudness", "\u667A\u80FD\u97F3\u91CF\u5747\u8861"], ["night_loudness", "\u6DF1\u591C\u7B49\u54CD\u5EA6\u7EC6\u8282\u589E\u5F3A"]].map(([h, b]) => e.jsx("button", { className: `pill-chip ${a.dynamicsMode === h ? "active" : ""}`, onClick: () => y("dynamicsMode", h), children: b }, h))] })] })] })] }) });
}, am = () => {
  const t = d((c) => c.moreTuningOpen), s = d((c) => c.setMoreTuningOpen), a = d((c) => c.studio), o = d((c) => c.setTuning), u = d((c) => c.resetTuning), f = d((c) => c.toggleMetronome), y = d((c) => c.setMetronomeSignature), m = d((c) => c.setAbLoop), x = d((c) => c.saveCustomTuningPreset), g = d((c) => c.deleteCustomTuningPreset), [p, v] = M.useState("");
  if (!t) return null;
  const N = a.tuning;
  return e.jsx("div", { className: "modal-backdrop", onClick: () => s(false), children: e.jsxs("div", { className: "modal-sheet", style: { maxWidth: 640 }, onClick: (c) => c.stopPropagation(), children: [e.jsxs("div", { className: "modal-header", children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [e.jsx(xn, { size: 18, color: "var(--accent)" }), e.jsx("span", { style: { fontWeight: 800, fontSize: 16.5 }, children: "\u66F4\u591A\u4E13\u4E1A\u8C03\u97F3 & \u7EC3\u7434\u5DE5\u5177" })] }), e.jsxs("div", { style: { display: "flex", gap: 8 }, children: [e.jsxs("button", { className: "btn", style: { padding: "5px 11px", fontSize: 12 }, onClick: u, children: [e.jsx(Rt, { size: 13 }), " \u5168\u90E8\u6062\u590D\u9ED8\u8BA4"] }), e.jsx("button", { className: "icon-btn", onClick: () => s(false), children: e.jsx(He, { size: 18 }) })] })] }), e.jsxs("div", { className: "modal-body", style: { display: "flex", flexDirection: "column", gap: 16 }, children: [e.jsxs("div", { style: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 16, display: "flex", flexDirection: "column", gap: 12 }, children: [e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13 }, children: [e.jsx("span", { children: "\u97F3\u8C03\u5347\u964D\uFF08\u964D 6 \u8C03 ~ \u5347 6 \u8C03\uFF09" }), e.jsx("strong", { children: N.pitchSemitones === 0 ? "\u539F\u8C03" : N.pitchSemitones > 0 ? `\u5347 ${N.pitchSemitones} \u8C03` : `\u964D ${Math.abs(N.pitchSemitones)} \u8C03` })] }), e.jsx("input", { type: "range", className: "coda-slider", min: -6, max: 6, step: 1, value: Math.max(-6, Math.min(6, N.pitchSemitones)), onChange: (c) => o({ pitchSemitones: Number(c.target.value) }), style: { width: "100%", marginTop: 6 } }), e.jsx("div", { style: { display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }, children: [-2, -1, 0, 1, 2].map((c) => e.jsx("button", { className: `pill-chip ${N.pitchSemitones === c ? "active" : ""}`, style: { padding: "4px 10px", fontSize: 12 }, onClick: () => o({ pitchSemitones: c }), children: c === 0 ? "\u539F\u8C03" : c > 0 ? `\u5347 ${c} \u8C03` : `\u964D ${Math.abs(c)} \u8C03` }, c)) })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13 }, children: [e.jsx("span", { children: "\u7CBE\u7EC6\u97F3\u5206\u5FAE\u8C03\uFF08432Hz \u8C03\u97F3 / \u4F34\u594F\u6821\u97F3\uFF09" }), e.jsxs("strong", { children: [N.fineCents > 0 ? `+${N.fineCents}` : N.fineCents, " cents"] })] }), e.jsx("input", { type: "range", className: "coda-slider", min: -50, max: 50, step: 1, value: N.fineCents, onChange: (c) => o({ fineCents: Number(c.target.value) }), style: { width: "100%", marginTop: 6 } })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13 }, children: [e.jsx("span", { children: "\u65E0\u7EA7\u53D8\u901F\uFF080.50x ~ 2.00x \xB7 \u63A8\u8350 0.90x \u70ED\u95E8\u6162\u653E\uFF09" }), e.jsxs("strong", { children: [N.playbackSpeed.toFixed(2), "x", N.varispeedMode && (N.pitchSemitones !== 0 || N.fineCents !== 0) && e.jsxs("span", { style: { fontSize: 11.5, color: "var(--accent)", marginLeft: 6 }, children: ["\u8054\u52A8\u5B9E\u901F ", Math.max(0.5, Math.min(2, N.playbackSpeed * Math.pow(2, (N.pitchSemitones + N.fineCents / 100) / 12))).toFixed(2), "x"] })] })] }), e.jsx("input", { type: "range", className: "coda-slider", min: 0.5, max: 2, step: 0.01, value: N.playbackSpeed, onChange: (c) => o({ playbackSpeed: Number(c.target.value) }), style: { width: "100%", marginTop: 6 } }), e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }, children: [e.jsx("span", { style: { fontSize: 12.5, color: "var(--text-sec)" }, children: "\u81EA\u7136\u53D8\u901F\u8054\u52A8\uFF080.9x \u6162\u653E\u65E0\u7535\u5B50\u602A\u97F3\uFF09" }), e.jsx("button", { className: `ios-switch ${N.varispeedMode ? "on" : ""}`, onClick: () => o({ varispeedMode: !N.varispeedMode }) })] }), e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }, children: [e.jsx("span", { style: { fontSize: 12.5, color: "var(--text-sec)" }, children: "\u6162\u901F\u58F0\u5B66\u8865\u507F\uFF08\u81EA\u52A8\u53BB\u95F7\u63D0\u4EAE\u4EBA\u58F0\uFF09" }), e.jsx("button", { className: `ios-switch ${N.speedCompensation !== false ? "on" : ""}`, onClick: () => o({ speedCompensation: N.speedCompensation === false }) })] })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13 }, children: [e.jsx("span", { children: "\u4EBA\u58F0\u97F3\u8272 / \u5171\u632F\u5CF0\u660E\u6697\u5EA6" }), e.jsxs("strong", { children: [N.formantTilt > 0 ? `+${N.formantTilt}` : N.formantTilt, " dB"] })] }), e.jsx("input", { type: "range", className: "coda-slider", min: -6, max: 6, step: 0.5, value: N.formantTilt, onChange: (c) => o({ formantTilt: Number(c.target.value) }), style: { width: "100%", marginTop: 6 } })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13 }, children: [e.jsx("span", { children: "\u5DE6\u53F3\u58F0\u9053\u5E73\u8861" }), e.jsx("strong", { children: N.balance === 0 ? "\u5C45\u4E2D" : N.balance < 0 ? `\u504F\u5DE6 ${Math.round(-N.balance * 100)}%` : `\u504F\u53F3 ${Math.round(N.balance * 100)}%` })] }), e.jsx("input", { type: "range", className: "coda-slider", min: -1, max: 1, step: 0.05, value: N.balance, onChange: (c) => o({ balance: Number(c.target.value) }), style: { width: "100%", marginTop: 6 } })] })] }), e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }, children: [e.jsxs("div", { style: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 14 }, children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }, children: [e.jsx("span", { style: { fontWeight: 700, fontSize: 13.5 }, children: "\u540C\u6B65\u8282\u62CD\u5668" }), e.jsx("button", { className: `ios-switch ${a.metronomeEnabled ? "on" : ""}`, onClick: f })] }), e.jsx("div", { style: { display: "flex", gap: 6 }, children: ["4/4", "3/4", "6/8", "2/4"].map((c) => e.jsx("button", { className: `pill-chip ${a.metronomeSignature === c ? "active" : ""}`, style: { padding: "4px 10px", fontSize: 12 }, onClick: () => y(c), children: c }, c)) })] }), e.jsxs("div", { style: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 14 }, children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 13.5, marginBottom: 10 }, children: "A-B \u7247\u6BB5\u5FAA\u73AF\u590D\u8BFB" }), e.jsxs("div", { style: { display: "flex", gap: 6 }, children: [e.jsxs("button", { className: "btn", style: { padding: "6px 10px", fontSize: 12 }, onClick: () => m("A"), children: ["\u8BBE A \u70B9 ", a.abLoopStart != null ? `(${a.abLoopStart.toFixed(0)}s)` : ""] }), e.jsxs("button", { className: "btn", style: { padding: "6px 10px", fontSize: 12 }, onClick: () => m("B"), children: ["\u8BBE B \u70B9 ", a.abLoopEnd != null ? `(${a.abLoopEnd.toFixed(0)}s)` : ""] }), e.jsx("button", { className: "btn", style: { padding: "6px 10px", fontSize: 12 }, onClick: () => m("clear"), children: "\u6E05\u9664" })] })] })] }), e.jsxs("div", { style: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 14 }, children: [e.jsx("div", { style: { fontWeight: 700, fontSize: 13.5, marginBottom: 8 }, children: "\u81EA\u5B9A\u4E49\u8C03\u97F3\u9884\u8BBE" }), e.jsxs("div", { style: { display: "flex", gap: 8, marginBottom: 10 }, children: [e.jsx("input", { className: "coda-input", style: { padding: "7px 10px", fontSize: 13 }, placeholder: "\u4F8B\u5982\uFF1A\u7537\u58F0\u964D2\u952E\u7EC3\u5531 / 432Hz\u8212\u7F13\u2026", value: p, onChange: (c) => v(c.target.value) }), e.jsxs("button", { className: "btn btn-primary", style: { flexShrink: 0 }, onClick: () => {
    x(p), v("");
  }, children: [e.jsx(Jo, { size: 14 }), " \u4FDD\u5B58\u8C03\u97F3"] })] }), e.jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 8 }, children: a.customTuningPresets.map((c) => e.jsxs("div", { className: "pill-chip", style: { gap: 8 }, children: [e.jsx("span", { onClick: () => o(c.settings), children: c.name }), e.jsx(dt, { size: 12, onClick: () => g(c.id) })] }, c.id)) })] })] })] }) });
}, No = () => {
  const t = d((g) => g.queueDrawerOpen), s = d((g) => g.setQueueDrawerOpen), a = d((g) => g.queue), o = d((g) => g.queueIndex), u = M.useRef(null), f = M.useRef(null), y = M.useRef(null), m = M.useCallback(() => s(false), [s]);
  Zt(t, [u], m, { ignoreSelector: '[data-queue-toggle="true"], .context-menu', closeOnBlur: false });
  const x = (g = true) => {
    const p = f.current, v = y.current;
    !p || !v || p.scrollTo({ top: Math.max(0, v.offsetTop - p.clientHeight * 0.36), behavior: g ? "smooth" : "auto" });
  };
  return M.useEffect(() => {
    if (!t) return;
    const g = requestAnimationFrame(() => x(false));
    return () => cancelAnimationFrame(g);
  }, [t, o]), t ? e.jsxs("div", { ref: u, className: "queue-drawer", children: [e.jsxs("div", { className: "modal-header", children: [e.jsxs("span", { style: { fontWeight: 800 }, children: ["\u64AD\u653E\u961F\u5217 (", a.length, ")"] }), e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 4 }, children: [o >= 0 && e.jsx("button", { className: "icon-btn", onClick: () => x(true), title: "\u5B9A\u4F4D\u5F53\u524D\u64AD\u653E", children: e.jsx(na, { size: 15 }) }), e.jsx("button", { className: "icon-btn", onClick: () => s(false), children: e.jsx(He, { size: 17 }) })] })] }), e.jsx("div", { ref: f, style: { flex: 1, overflowY: "auto", padding: 12, paddingBottom: 96, position: "relative" }, children: e.jsx(Er, { scrollContainerRef: f, activeRowRef: y }) })] }) : null;
}, om = { netease: { batchSize: 40, supportsRemove: true, note: "\u652F\u6301\u6DFB\u52A0\u4E0E\u79FB\u9664\u81EA\u5EFA\u6B4C\u5355\u66F2\u76EE" }, qq: { batchSize: 30, supportsRemove: true, note: "\u81EA\u5EFA\u6B4C\u5355\u652F\u6301\u6279\u91CF\u4FEE\u6539\uFF0C\u7EA2\u5FC3\u6B4C\u5355\u5355\u72EC\u5904\u7406" }, kugou: { batchSize: 30, supportsRemove: true, note: "\u652F\u6301\u81EA\u5EFA\u6B4C\u5355\u6DFB\u52A0\u4E0E\u79FB\u9664" }, qishui: { batchSize: 30, supportsRemove: true, note: "\u4EC5\u652F\u6301\u5DF2\u786E\u8BA4\u5F52\u5C5E\u7684\u81EA\u5EFA\u6B4C\u5355" }, bodian: { batchSize: 30, supportsRemove: false, note: "\u4EC5\u53EF\u5199\u81EA\u5EFA\u6B4C\u5355\uFF0C\u699C\u5355/\u667A\u80FD\u6B4C\u5355\u53EA\u8BFB" }, "apple-music": { batchSize: 25, supportsRemove: false, note: "\u652F\u6301\u6DFB\u52A0\uFF0C\u5F53\u524D\u63D2\u4EF6\u4E0D\u652F\u6301\u79FB\u9664" }, spotify: { batchSize: 50, supportsRemove: true, note: "\u4E25\u683C\u53BB\u91CD\u540E\u5206\u6279\u5199\u5165" }, bilibili: { batchSize: 20, supportsRemove: true, note: "\u76EE\u6807\u4E3A\u54D4\u54E9\u54D4\u54E9\u6536\u85CF\u5939\uFF0C\u6309\u89C6\u9891\u6761\u76EE\u5339\u914D" }, youtube: { batchSize: 50, supportsRemove: true, note: "\u6BCF\u6279\u6700\u591A 50 \u9879\uFF0C\u81EA\u52A8\u8DF3\u8FC7\u91CD\u590D\u9879" }, "youtube-music": { batchSize: 50, supportsRemove: true, note: "\u6BCF\u6279\u6700\u591A 50 \u9879\uFF0C\u4E0E YouTube \u6743\u9650\u72EC\u7ACB" } };
function To(t) {
  return om[t] || { batchSize: 30, supportsRemove: true, note: "\u6309\u76EE\u6807\u5E73\u53F0\u80FD\u529B\u5206\u6279\u5199\u5165" };
}
function js(t) {
  return t.normalize("NFKC").toLowerCase().replace(/[\p{P}\p{Z}\s]/gu, "");
}
function Po(t) {
  return t.split(/[/、,&，;；]|\s+feat\.?\s+/i).map(js).filter((s) => s && s !== "\u672A\u77E5\u6B4C\u624B" && s !== "\u672C\u5730\u97F3\u4E50");
}
function rm(t, s) {
  if (!s.length) return { exact: null, multiple: [] };
  if (t.isrc) {
    const f = s.find((y) => y.isrc && y.isrc.toUpperCase() === t.isrc.toUpperCase());
    if (f) return { exact: f, multiple: [] };
  }
  const a = js(t.title), o = Po(t.artists), u = [];
  for (const f of s) {
    const y = js(f.title);
    if (!y || y !== a) continue;
    const m = Po(f.artists), x = o.filter((N) => m.includes(N)).length;
    if (o.length > 0 && x === 0) continue;
    const g = Number(t.durationMs) > 0 && Number(f.durationMs) > 0, p = g ? Math.abs(Number(t.durationMs) - Number(f.durationMs)) : 0;
    if (g && p > 5500) continue;
    const v = x * 10 + (g ? Math.max(0, 10 - p / 600) : 4);
    u.push({ track: f, score: v });
  }
  return u.sort((f, y) => y.score - f.score), u.length === 0 ? { exact: null, multiple: [] } : u.length === 1 || u[0].score - u[1].score >= 3 ? { exact: u[0].track, multiple: [] } : { exact: null, multiple: u.slice(0, 4).map((f) => f.track) };
}
const lm = () => {
  const t = d((K) => K.transferModal), s = d((K) => K.closeTransferModal), a = d((K) => K.localPlaylists), o = d((K) => K.activeSources), u = d((K) => K.accounts), f = d((K) => K.importPlaylistToCoda), y = d((K) => K.addUnmatchedTransferTracks), m = d((K) => K.toast), [x, g] = M.useState("wizard"), [p, v] = M.useState("coda_new"), [N, c] = M.useState(""), [h, b] = M.useState(""), [T, j] = M.useState(""), [L, D] = M.useState([]), [E, I] = M.useState(""), [n, i] = M.useState(false), [l, r] = M.useState(true), [w, S] = M.useState(true), [P, k] = M.useState(true), [A, R] = M.useState(false), [F, q] = M.useState({ done: 0, total: 0 }), [$, V] = M.useState(null), [X, B] = M.useState(false), [U, ee] = M.useState({ added: 0, skipped: 0, failed: 0, total: 0 }), [O, W] = M.useState(null), [te, se] = M.useState([]), J = M.useRef(false), ne = M.useMemo(() => o.filter((K) => {
    var oe, ie, re;
    return !!u[K.id] && ((re = (ie = (oe = K.capabilities) == null ? void 0 : oe["mutations@1"]) == null ? void 0 : ie.members) == null ? void 0 : re.includes("updatePlaylistTracks"));
  }), [o, u]);
  M.useEffect(() => {
    var K, oe, ie, re;
    t && (g("wizard"), c(t.sourceLabel.replace(/^.*·\s*/, "") || "\u5BFC\u5165\u7684\u6B4C\u5355"), b(((K = a[0]) == null ? void 0 : K.id) || ""), j(((oe = ne[0]) == null ? void 0 : oe.id) || ""), V(null), W(null), B(false), R(false), J.current = false, (re = (ie = window.codaAPI) == null ? void 0 : ie.listTransferHistory) == null || re.call(ie, 25).then((le) => se(le || [])));
  }, [t]), M.useEffect(() => {
    if (!t || p !== "platform" || !T) {
      D([]);
      return;
    }
    let K = true;
    return i(true), window.codaAPI.invokePlugin(T, "library@1", "getUserPlaylists", []).then((oe) => {
      var re;
      if (!K) return;
      const ie = (Array.isArray(oe) ? oe : []).map((le) => ut(le, T)).filter((le) => !le.isLiked && le.isOwned === true);
      D(ie), I(((re = ie[0]) == null ? void 0 : re.id) || "");
    }).catch(() => {
      K && D([]);
    }).finally(() => {
      K && i(false);
    }), () => {
      K = false;
    };
  }, [t, p, T]);
  const _ = M.useMemo(() => $ ? { total: $.length, matched: $.filter((K) => K.status === "matched").length, exists: $.filter((K) => K.status === "exists").length, ambiguous: $.filter((K) => K.status === "ambiguous").length, unmatched: $.filter((K) => K.status === "unmatched").length } : null, [$]);
  if (!t) return null;
  const me = t.tracks, de = async () => {
    R(true), W(null), J.current = false, q({ done: 0, total: me.length });
    try {
      if (p === "coda_new" || p === "coda_existing") {
        const le = /* @__PURE__ */ new Set();
        if (p === "coda_existing") {
          const ce = a.find((ue) => (ue == null ? void 0 : ue.id) === h);
          for (const ue of (ce == null ? void 0 : ce.tracks) || []) le.add(`${ue.source}:${ue.id}`);
        }
        const Q = me.map((ce) => ({ sourceTrack: ce, status: le.has(`${ce.source}:${ce.id}`) ? "exists" : "matched", chosen: ce }));
        V(Q);
        return;
      }
      if (!T || !E) {
        m("\u8BF7\u9009\u62E9\u53EF\u7F16\u8F91\u7684\u76EE\u6807\u5E73\u53F0\u6B4C\u5355");
        return;
      }
      const K = L.find((le) => le.id === E), oe = /* @__PURE__ */ new Set(), ie = /* @__PURE__ */ new Set();
      if (K) try {
        const le = await window.codaAPI.invokePlugin(T, "catalog@1", "getPlaylistDetail", [{ id: K.id, title: K.title, data: K.data }]);
        for (const Q of (le == null ? void 0 : le.songs) || []) {
          const ce = $e(Q, T);
          oe.add(ce.id), ie.add(`${js(ce.title)}::${js(ce.artists)}`);
        }
      } catch {
      }
      const re = [];
      for (let le = 0; le < me.length && !J.current; le++) {
        const Q = me[le];
        if (q({ done: le + 1, total: me.length }), Q.source === T) {
          re.push({ sourceTrack: Q, status: oe.has(Q.id) ? "exists" : "matched", chosen: Q });
          continue;
        }
        let ce = [];
        try {
          const xe = await window.codaAPI.invokePlugin(T, "search@1", "searchSongs", [`${Q.title} ${Q.artists}`.trim(), 6, 0]);
          ce = ((xe == null ? void 0 : xe.items) || []).map((Se) => $e(Se, T));
        } catch {
        }
        const ue = rm(Q, ce);
        if (ue.exact) {
          const xe = oe.has(ue.exact.id) || ie.has(`${js(ue.exact.title)}::${js(ue.exact.artists)}`);
          re.push({ sourceTrack: Q, status: xe ? "exists" : "matched", chosen: ue.exact });
        } else ue.multiple.length > 0 ? re.push({ sourceTrack: Q, status: "ambiguous", chosen: ue.multiple[0], candidates: ue.multiple }) : re.push({ sourceTrack: Q, status: "unmatched" });
      }
      V(re);
    } finally {
      R(false);
    }
  }, ye = async (K) => {
    var Se, Ae, je, pe;
    if (!$) return;
    B(true), J.current = false;
    const oe = $ || [], ie = [], re = [];
    let le = 0;
    for (const Z of oe) Z.status === "unmatched" || !Z.chosen ? re.push(Z.sourceTrack) : Z.status === "exists" && l ? le++ : ie.push(Z);
    let Q = 0, ce = 0;
    const ue = [];
    ee({ added: 0, skipped: le, failed: 0, total: ie.length });
    let xe = "";
    try {
      if (p === "coda_new") xe = `Coda \u6B4C\u5355 \xB7 ${N.trim() || "\u5BFC\u5165\u7684\u6B4C\u5355"}`, f(N.trim() || "\u5BFC\u5165\u7684\u6B4C\u5355", ie.map((he) => he.chosen)), Q = ie.length;
      else if (p === "coda_existing") {
        const he = a.find((Ne) => Ne.id === h);
        xe = `Coda \u6B4C\u5355 \xB7 ${(he == null ? void 0 : he.title) || ""}`, he && (f(he.title, ie.map((Ne) => Ne.chosen), he.id), Q = ie.length);
      } else {
        const he = L.find((Pe) => Pe.id === E), Ne = o.find((Pe) => Pe.id === T);
        if (xe = `${(Ne == null ? void 0 : Ne.shortName) || T} \xB7 ${(he == null ? void 0 : he.title) || ""}`, !he) throw new Error("\u76EE\u6807\u6B4C\u5355\u4E0D\u53EF\u7528");
        const Re = To(T).batchSize;
        for (let Pe = 0; Pe < ie.length; Pe += Re) {
          if (J.current) {
            for (let Ce = Pe; Ce < ie.length; Ce++) ue.push(ie[Ce].sourceTrack);
            ce += ie.length - Pe;
            break;
          }
          const Fe = ie.slice(Pe, Pe + Re);
          try {
            await window.codaAPI.invokePlugin(T, "mutations@1", "updatePlaylistTracks", [{ id: he.id, title: he.title, data: he.data }, Fe.map((Ce) => ({ id: Ce.chosen.id, title: Ce.chosen.title, artists: Ce.chosen.artists, album: Ce.chosen.album, durationMs: Ce.chosen.durationMs, data: Ce.chosen.data })), true]), Q += Fe.length;
          } catch {
            ce += Fe.length;
            for (const Ce of Fe) ue.push(Ce.sourceTrack);
          }
          ee({ added: Q, skipped: le, failed: ce, total: ie.length });
        }
      }
      const Z = [...re, ...ue];
      if (w && Z.length > 0 && y(Z), P) {
        const he = { id: `tr_${Date.now()}`, sourceLabel: t.sourceLabel, targetLabel: xe, sourceInfo: t.sourceInfo || {}, targetInfo: { targetType: p, targetPlatformId: T, targetPlatformPlId: E, targetCodaId: h }, total: me.length, matched: ie.length, added: Q, skipped: le, failed: ce, unmatched: Z, createdAt: Date.now(), updatedAt: Date.now() };
        await ((Ae = (Se = window.codaAPI) == null ? void 0 : Se.saveTransferHistory) == null ? void 0 : Ae.call(Se, he));
        const Ne = await ((pe = (je = window.codaAPI) == null ? void 0 : je.listTransferHistory) == null ? void 0 : pe.call(je, 25));
        se(Ne || []);
      }
      W({ added: Q, skipped: le, failed: ce, unmatched: Z }), m(`\u6D41\u8F6C\u5B8C\u6210\uFF1A\u6210\u529F ${Q} \u9996${le ? `\uFF0C\u8DF3\u8FC7\u91CD\u590D ${le} \u9996` : ""}${Z.length ? `\uFF0C\u672A\u5B8C\u6210 ${Z.length} \u9996` : ""}`);
    } catch (Z) {
      m((Z == null ? void 0 : Z.message) || "\u6B4C\u5355\u6D41\u8F6C\u5931\u8D25");
    } finally {
      B(false);
    }
  };
  return e.jsx("div", { className: "modal-backdrop", onClick: () => !X && s(), children: e.jsxs("div", { className: "modal-sheet", style: { maxWidth: 680 }, onClick: (K) => K.stopPropagation(), children: [e.jsxs("div", { className: "modal-header", children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [e.jsx(Kt, { size: 18, color: "var(--accent)" }), e.jsx("span", { style: { fontWeight: 800, fontSize: 16 }, children: "\u6B4C\u5355\u6D41\u8F6C" }), e.jsxs("div", { style: { display: "flex", gap: 6, marginLeft: 10 }, children: [e.jsx("button", { className: `pill-chip ${x === "wizard" ? "active" : ""}`, onClick: () => g("wizard"), children: "\u6D41\u8F6C\u9884\u89C8" }), e.jsxs("button", { className: `pill-chip ${x === "history" ? "active" : ""}`, onClick: () => g("history"), children: [e.jsx(Qt, { size: 12 }), " \u6700\u8FD1\u6D41\u8F6C\u8BB0\u5F55 (", te.length, ")"] })] })] }), e.jsx("button", { className: "icon-btn", disabled: X, onClick: s, children: e.jsx(He, { size: 18 }) })] }), e.jsx("div", { className: "modal-body", style: { display: "flex", flexDirection: "column", gap: 14 }, children: x === "history" ? te.length === 0 ? e.jsx("div", { style: { padding: 36, textAlign: "center", color: "var(--text-sec)" }, children: "\u6682\u65E0\u6B4C\u5355\u6D41\u8F6C\u8BB0\u5F55" }) : e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: te.map((K) => {
    var oe, ie;
    return e.jsxs("div", { style: { padding: 12, borderRadius: 12, background: "var(--surface)", border: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }, children: [e.jsxs("div", { style: { minWidth: 0 }, children: [e.jsxs("div", { style: { fontWeight: 700, fontSize: 13.5 }, children: [K.sourceLabel, " ", e.jsx(ea, { size: 12, style: { verticalAlign: "middle" } }), " ", K.targetLabel] }), e.jsxs("div", { style: { fontSize: 12, color: "var(--text-sec)", marginTop: 4 }, children: ["\u603B\u8BA1 ", K.total, " \u9996 \xB7 \u6210\u529F ", K.added, " \xB7 \u8DF3\u8FC7\u91CD\u590D ", K.skipped, " \xB7 \u672A\u5B8C\u6210 ", ((oe = K.unmatched) == null ? void 0 : oe.length) || 0] })] }), ((ie = K.unmatched) == null ? void 0 : ie.length) > 0 && e.jsxs("button", { className: "btn", onClick: () => {
      d.getState().openTransferModal({ sourceLabel: `\u91CD\u8BD5\u672A\u5B8C\u6210 \xB7 ${K.sourceLabel}`, tracks: K.unmatched });
    }, children: [e.jsx(Rt, { size: 13 }), " \u53EA\u91CD\u8BD5\u672A\u5B8C\u6210\u9879"] })] }, K.id);
  }) }) : e.jsxs(e.Fragment, { children: [e.jsxs("div", { style: { padding: 14, borderRadius: 14, background: "var(--surface)", border: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 10 }, children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13 }, children: [e.jsx("span", { style: { color: "var(--text-sec)" }, children: "\u6765\u6E90\uFF08\u4FDD\u7559\u539F\u6B4C\u5355\u4E0D\u53D8\uFF09" }), e.jsxs("strong", { children: [t.sourceLabel, "\uFF08", me.length, " \u9996\uFF09"] })] }), e.jsxs("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [e.jsxs("button", { className: `pill-chip ${p === "coda_new" ? "active" : ""}`, onClick: () => {
    v("coda_new"), V(null);
  }, children: [e.jsx(Pt, { size: 13 }), " \u65B0\u5EFA Coda \u6B4C\u5355"] }), e.jsx("button", { className: `pill-chip ${p === "coda_existing" ? "active" : ""}`, disabled: a.length === 0, onClick: () => {
    v("coda_existing"), V(null);
  }, children: "\u5408\u5E76\u5230\u5DF2\u6709 Coda \u6B4C\u5355" }), e.jsxs("button", { className: `pill-chip ${p === "platform" ? "active" : ""}`, disabled: ne.length === 0, onClick: () => {
    v("platform"), V(null);
  }, children: ["\u5199\u5165\u5176\u4ED6\u5E73\u53F0\u6B4C\u5355 (", ne.length, ")"] })] }), p === "coda_new" && e.jsx("input", { className: "coda-input", value: N, onChange: (K) => c(K.target.value), placeholder: "\u8F93\u5165\u65B0 Coda \u6B4C\u5355\u540D\u79F0\u2026" }), p === "coda_existing" && e.jsx("select", { className: "coda-input", value: h, onChange: (K) => {
    b(K.target.value), V(null);
  }, children: a.map((K) => {
    var oe;
    return e.jsxs("option", { value: K.id, children: [K.title, "\uFF08", ((oe = K.tracks) == null ? void 0 : oe.length) || 0, " \u9996\uFF09"] }, K.id);
  }) }), p === "platform" && e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: [e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }, children: [e.jsx("select", { className: "coda-input", value: T, onChange: (K) => {
    j(K.target.value), V(null);
  }, children: ne.filter((K) => K && K.id != null).map((K) => e.jsx("option", { value: K.id, children: K.name }, K.id)) }), e.jsx("select", { className: "coda-input", disabled: n || L.length === 0, value: E, onChange: (K) => {
    I(K.target.value), V(null);
  }, children: n ? e.jsx("option", { children: "\u6B63\u5728\u8BFB\u53D6\u81EA\u5EFA\u6B4C\u5355\u2026" }) : L.length === 0 ? e.jsx("option", { children: "\u8BE5\u5E73\u53F0\u6682\u65E0\u53EF\u7F16\u8F91\u81EA\u5EFA\u6B4C\u5355" }) : L.map((K) => e.jsx("option", { value: K.id, children: K.title }, K.id)) })] }), T && e.jsxs("div", { style: { fontSize: 11.5, color: "var(--text-sec)" }, children: ["\u5E73\u53F0\u9650\u5236\u63D0\u793A\uFF1A", To(T).note] })] })] }), e.jsxs("div", { style: { display: "flex", gap: 16, flexWrap: "wrap", fontSize: 13 }, children: [e.jsxs("label", { style: { display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }, children: [e.jsx("input", { type: "checkbox", checked: l, onChange: (K) => r(K.target.checked) }), "\u8DF3\u8FC7\u91CD\u590D\u6B4C\u66F2"] }), e.jsxs("label", { style: { display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }, children: [e.jsx("input", { type: "checkbox", checked: w, onChange: (K) => S(K.target.checked) }), "\u4FDD\u7559\u672A\u5339\u914D\u6B4C\u66F2"] }), e.jsxs("label", { style: { display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }, children: [e.jsx("input", { type: "checkbox", checked: P, onChange: (K) => k(K.target.checked) }), "\u4FDD\u5B58\u6D41\u8F6C\u8BB0\u5F55"] })] }), A && e.jsxs("div", { style: { padding: 14, borderRadius: 12, background: "var(--surface)", display: "flex", alignItems: "center", gap: 10 }, children: [e.jsx(Ze, { size: 16, className: "spin", color: "var(--accent)" }), e.jsxs("span", { style: { fontSize: 13 }, children: ["\u6B63\u5728\u4E25\u683C\u6838\u5BF9\u7248\u672C\u4E0E\u65F6\u957F\uFF08", F.done, " / ", F.total, "\uFF09\u2026"] })] }), _ && !A && e.jsxs("div", { style: { padding: 14, borderRadius: 14, background: "var(--surface)", border: "1px solid var(--border)" }, children: [e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, textAlign: "center" }, children: [e.jsxs("div", { children: [e.jsx("div", { style: { fontSize: 20, fontWeight: 800 }, children: _.total }), e.jsx("div", { style: { fontSize: 11, color: "var(--text-sec)" }, children: "\u603B\u8BA1\u6B4C\u66F2" })] }), e.jsxs("div", { children: [e.jsx("div", { style: { fontSize: 20, fontWeight: 800, color: "#22c55e" }, children: _.matched }), e.jsx("div", { style: { fontSize: 11, color: "var(--text-sec)" }, children: "\u5339\u914D\u6210\u529F" })] }), e.jsxs("div", { children: [e.jsx("div", { style: { fontSize: 20, fontWeight: 800, color: "#38bdf8" }, children: _.exists }), e.jsx("div", { style: { fontSize: 11, color: "var(--text-sec)" }, children: "\u76EE\u6807\u5DF2\u5B58\u5728" })] }), e.jsxs("div", { children: [e.jsx("div", { style: { fontSize: 20, fontWeight: 800, color: "#f59e0b" }, children: _.ambiguous }), e.jsx("div", { style: { fontSize: 11, color: "var(--text-sec)" }, children: "\u5B58\u5728\u591A\u7248\u672C" })] }), e.jsxs("div", { children: [e.jsx("div", { style: { fontSize: 20, fontWeight: 800, color: "#ef4444" }, children: _.unmatched }), e.jsx("div", { style: { fontSize: 11, color: "var(--text-sec)" }, children: "\u672A\u627E\u5230" })] })] }), _.ambiguous > 0 && $ && e.jsxs("div", { style: { marginTop: 12, borderTop: "1px solid var(--border)", paddingTop: 10, maxHeight: 160, overflowY: "auto" }, children: [e.jsxs("div", { style: { fontSize: 12, fontWeight: 700, marginBottom: 6, color: "#f59e0b", display: "flex", alignItems: "center", gap: 6 }, children: [e.jsx(Nu, { size: 13 }), " \u5B58\u5728\u591A\u4E2A\u7248\u672C\uFF08\u53EF\u9009\u62E9\u76EE\u6807\u7248\u672C\uFF09\uFF1A"] }), $.map((K, oe) => {
    var ie;
    return K.status === "ambiguous" && K.candidates ? e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 6, fontSize: 12 }, children: [e.jsxs("span", { style: { flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: [K.sourceTrack.title, " - ", K.sourceTrack.artists] }), e.jsx("select", { className: "coda-input", style: { width: 240, padding: "4px 8px", fontSize: 12 }, value: ((ie = K.chosen) == null ? void 0 : ie.id) || "", onChange: (re) => {
      const le = K.candidates.find((Q) => Q.id === re.target.value);
      V((Q) => Q && Q.map((ce, ue) => ue === oe ? { ...ce, chosen: le } : ce));
    }, children: K.candidates.map((re) => e.jsxs("option", { value: re.id, children: [re.title, " \xB7 ", re.artists, " ", re.album ? `(${re.album})` : ""] }, re.id)) })] }, oe) : null;
  })] })] }), X && e.jsxs("div", { style: { padding: 12, borderRadius: 12, background: "var(--accent-soft)", fontSize: 13, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [e.jsxs("span", { children: ["\u6B63\u5728\u5199\u5165\uFF1A\u6210\u529F ", U.added, " / ", U.total, "\uFF08\u8DF3\u8FC7 ", U.skipped, "\uFF0C\u5931\u8D25 ", U.failed, "\uFF09"] }), e.jsx("button", { className: "btn", onClick: () => {
    J.current = true;
  }, children: "\u505C\u6B62\u5269\u4F59\u6279\u6B21" })] }), O && e.jsxs("div", { style: { padding: 12, borderRadius: 12, background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.3)", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }, children: [e.jsx(Ro, { size: 16, color: "#22c55e" }), e.jsxs("span", { children: ["\u6D41\u8F6C\u5B8C\u6210\uFF1A\u6210\u529F\u5BFC\u5165 ", O.added, " \u9996\uFF0C\u8DF3\u8FC7\u91CD\u590D ", O.skipped, " \u9996\uFF0C\u672A\u5B8C\u6210 ", O.unmatched.length, " \u9996", w && O.unmatched.length > 0 ? "\uFF08\u5DF2\u4FDD\u5B58\u5230\u300C\u672A\u6D41\u8F6C\u6B4C\u66F2\u300D\uFF09" : "", "\u3002"] })] }), e.jsxs("div", { style: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 6 }, children: [e.jsx("button", { className: "btn", disabled: X, onClick: s, children: "\u53D6\u6D88" }), $ ? e.jsxs("button", { className: "btn btn-primary", disabled: X || !!O, onClick: () => void ye(), children: [X ? e.jsx(Ze, { size: 14, className: "spin" }) : null, " \u786E\u8BA4\u5BFC\u5165"] }) : e.jsxs("button", { className: "btn btn-primary", disabled: A || me.length === 0 || p === "platform" && !E, onClick: () => void de(), children: [A ? e.jsx(Ze, { size: 14, className: "spin" }) : e.jsx(st, { size: 14 }), " \u751F\u6210\u6D41\u8F6C\u9884\u89C8"] })] })] }) })] }) });
};
function Ri(t, s, a) {
  const o = [];
  let u = "";
  for (const f of s) {
    const y = u + f;
    t.measureText(y).width > a && u.length > 0 ? (o.push(u), u = f) : u = y;
  }
  return u && o.push(u), o;
}
function Ao(t, s, a, o, u, f) {
  t.beginPath(), t.moveTo(s + f, a), t.arcTo(s + o, a, s + o, a + u, f), t.arcTo(s + o, a + u, s, a + u, f), t.arcTo(s, a + u, s, a, f), t.arcTo(s, a, s + o, a, f), t.closePath();
}
const cm = () => {
  const t = d((S) => S.lyricShareModalOpen), s = d((S) => S.setLyricShareModalOpen), a = d((S) => S.currentTrack), o = d((S) => S.lyrics), u = d((S) => S.currentTime), f = d((S) => S.lyricOffsetMs), y = d((S) => S.coverPalette), m = d((S) => S.customLyricFontFamily), x = d((S) => S.toast), [g, p] = M.useState([]), [v, N] = M.useState("gradient"), [c, h] = M.useState("3:4"), [b, T] = M.useState(true), [j, L] = M.useState("Coda Studio"), [D, E] = M.useState(null), I = M.useRef(null), n = (o == null ? void 0 : o.lines) || [];
  M.useEffect(() => {
    if (!t) return;
    if (n.length === 0) {
      p([]);
      return;
    }
    const S = Math.max(0, Mn(n, u * 1e3 + f)), P = [];
    for (let k = S; k < Math.min(n.length, S + 3); k++) n[k].text.trim() && P.push(k);
    p(P.length > 0 ? P : [0]);
  }, [t, a == null ? void 0 : a.id]), M.useEffect(() => {
    if (!t || !(a != null && a.coverUrl)) {
      E(null);
      return;
    }
    let S = true;
    return (async () => {
      var R;
      let k = a.coverUrl;
      if (/^https?:\/\//i.test(k) && ((R = window.codaAPI) != null && R.proxyImageUrl)) try {
        k = await window.codaAPI.proxyImageUrl(k);
      } catch {
      }
      const A = new Image();
      A.crossOrigin = "anonymous", A.onload = () => {
        S && E(A);
      }, A.onerror = () => {
        S && E(null);
      }, A.src = k;
    })(), () => {
      S = false;
    };
  }, [t, a == null ? void 0 : a.coverUrl]);
  const i = M.useMemo(() => [...g].sort((S, P) => S - P).map((S) => n[S]).filter(Boolean), [g, n]);
  if (M.useEffect(() => {
    if (!t || !a || !I.current) return;
    const S = I.current, P = 900, k = c === "3:4" ? 1200 : 900;
    S.width = P, S.height = k;
    const A = S.getContext("2d");
    if (!A) return;
    const R = m ? `"${m}", "Segoe UI Variable Display", "Microsoft YaHei UI", sans-serif` : '"Segoe UI Variable Display", "PingFang SC", "Microsoft YaHei UI", sans-serif';
    if (v === "editorial") A.fillStyle = "#f7f5f0", A.fillRect(0, 0, P, k), A.strokeStyle = "rgba(20, 20, 24, 0.08)", A.lineWidth = 2, A.strokeRect(36, 36, P - 72, k - 72);
    else if (v === "vinyl") {
      const K = A.createLinearGradient(0, 0, P, k);
      K.addColorStop(0, "#14151b"), K.addColorStop(1, "#09090d"), A.fillStyle = K, A.fillRect(0, 0, P, k), A.strokeStyle = "rgba(255,255,255,0.035)", A.lineWidth = 2;
      for (let oe = 180; oe < 620; oe += 26) A.beginPath(), A.arc(P - 140, 200, oe, 0, Math.PI * 2), A.stroke();
    } else if (v === "glass" && D) A.save(), A.filter = "blur(52px) saturate(1.45) brightness(0.68)", A.drawImage(D, -80, -80, P + 160, k + 160), A.restore(), A.fillStyle = "rgba(12, 14, 20, 0.36)", A.fillRect(0, 0, P, k), Ao(A, 56, 56, P - 112, k - 112, 42), A.fillStyle = "rgba(255, 255, 255, 0.11)", A.fill(), A.strokeStyle = "rgba(255, 255, 255, 0.24)", A.lineWidth = 2, A.stroke();
    else {
      const K = A.createLinearGradient(0, 0, P, k);
      K.addColorStop(0, y.primary || "#1e3e6c"), K.addColorStop(0.55, y.secondary || "#3a2858"), K.addColorStop(1, y.deep || "#0e121c"), A.fillStyle = K, A.fillRect(0, 0, P, k);
      const oe = A.createRadialGradient(P * 0.22, k * 0.18, 20, P * 0.22, k * 0.18, 420);
      oe.addColorStop(0, "rgba(255,255,255,0.16)"), oe.addColorStop(1, "rgba(255,255,255,0)"), A.fillStyle = oe, A.fillRect(0, 0, P, k);
    }
    const F = v === "editorial", q = F ? "#18181b" : "#ffffff", $ = F ? "rgba(24,24,27,0.62)" : "rgba(255,255,255,0.72)", V = F ? "rgba(24,24,27,0.44)" : "rgba(255,255,255,0.46)", X = v === "glass" ? 104 : 84, B = P - X * 2, U = v === "glass" ? 108 : 88, ee = 112;
    A.save(), Ao(A, X, U, ee, ee, 22), A.clip(), D ? A.drawImage(D, X, U, ee, ee) : (A.fillStyle = F ? "#e4e4e7" : "rgba(255,255,255,0.14)", A.fillRect(X, U, ee, ee), A.fillStyle = $, A.font = `700 44px ${R}`, A.fillText("\u266A", X + 40, U + 72)), A.restore(), A.fillStyle = q, A.font = `800 34px ${R}`;
    const O = Ri(A, a.title, B - ee - 28).slice(0, 2);
    O.forEach((K, oe) => A.fillText(K, X + ee + 28, U + 44 + oe * 42)), A.fillStyle = $, A.font = `600 23px ${R}`, A.fillText(`${a.artists}${a.album ? ` \xB7 ${a.album}` : ""}`.slice(0, 38), X + ee + 28, U + 48 + O.length * 40);
    const W = U + ee + 44;
    A.fillStyle = F ? "rgba(24,24,27,0.12)" : "rgba(255,255,255,0.18)", A.fillRect(X, W, 72, 4);
    let te = W + 68;
    const se = k - 140, J = i.length > 0 ? i : [{ text: a.title, translation: a.artists }], ne = J.length <= 3 ? 44 : J.length <= 5 ? 36 : 30, _ = Math.round(ne * 0.56);
    for (const K of J) {
      if (te > se) break;
      A.fillStyle = q, A.font = `800 ${ne}px ${R}`;
      const oe = Ri(A, K.text, B);
      for (const ie of oe) {
        if (te > se) break;
        A.fillText(ie, X, te), te += Math.round(ne * 1.38);
      }
      if (b && K.translation && te <= se) {
        A.fillStyle = $, A.font = `500 ${_}px ${R}`;
        const ie = Ri(A, K.translation, B).slice(0, 2);
        for (const re of ie) {
          if (te > se) break;
          A.fillText(re, X, te - 4), te += Math.round(_ * 1.45);
        }
      }
      te += 22;
    }
    const me = k - (v === "glass" ? 92 : 66);
    A.fillStyle = V, A.font = `600 20px ${R}`, A.fillText("Coda Studio for Windows", X, me);
    const de = (j.trim() || "Coda Studio").slice(0, 28), ye = A.measureText(de).width;
    A.fillStyle = $, A.fillText(de, P - X - ye, me);
  }, [t, a, i, v, c, b, j, D, y, m]), !t || !a) return null;
  const l = (S) => {
    p((P) => P.includes(S) ? P.filter((k) => k !== S) : P.length >= 8 ? (x("\u6700\u591A\u9009\u62E9 8 \u53E5\u6B4C\u8BCD\u4EE5\u4FDD\u6301\u6D77\u62A5\u6700\u4F73\u89C2\u611F"), P) : [...P, S]);
  }, r = async () => {
    var P, k, A;
    const S = (P = I.current) == null ? void 0 : P.toDataURL("image/png");
    if (S) try {
      await ((A = (k = window.codaAPI) == null ? void 0 : k.copyImageDataUrl) == null ? void 0 : A.call(k, S)), x("\u9AD8\u6E05\u6B4C\u8BCD\u5361\u7247\u5DF2\u590D\u5236\u5230\u526A\u8D34\u677F\uFF0C\u53EF\u76F4\u63A5 Ctrl+V \u7C98\u8D34\u5206\u4EAB");
    } catch (R) {
      x((R == null ? void 0 : R.message) || "\u590D\u5236\u5931\u8D25");
    }
  }, w = async () => {
    var P, k, A;
    const S = (P = I.current) == null ? void 0 : P.toDataURL("image/png");
    if (S) try {
      await ((A = (k = window.codaAPI) == null ? void 0 : k.saveImageDataUrl) == null ? void 0 : A.call(k, S, `${a.title} - \u6B4C\u8BCD\u5361\u7247.png`)) && x("\u9AD8\u6E05\u6B4C\u8BCD\u5361\u7247\u5DF2\u4FDD\u5B58\u4E3A PNG");
    } catch (R) {
      x((R == null ? void 0 : R.message) || "\u4FDD\u5B58\u5931\u8D25");
    }
  };
  return e.jsx("div", { className: "modal-backdrop", onClick: () => s(false), children: e.jsxs("div", { className: "modal-sheet", style: { maxWidth: 860 }, onClick: (S) => S.stopPropagation(), "data-lyric-share-modal": true, children: [e.jsxs("div", { className: "modal-header", children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 9 }, children: [e.jsx(Ds, { size: 18, color: "var(--accent)" }), e.jsx("span", { style: { fontWeight: 800, fontSize: 16 }, children: "\u6B4C\u8BCD\u9AD8\u6E05\u5206\u4EAB\u5361\u7247" })] }), e.jsx("button", { className: "icon-btn", onClick: () => s(false), children: e.jsx(He, { size: 18 }) })] }), e.jsxs("div", { className: "modal-body", style: { display: "grid", gridTemplateColumns: "1fr 340px", gap: 18, minHeight: 420 }, children: [e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10, minHeight: 0 }, children: [e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5 }, children: [e.jsxs("span", { style: { fontWeight: 700 }, children: ["\u52FE\u9009\u6B4C\u8BCD\u53E5\uFF08\u5DF2\u9009 ", g.length, " / 8\uFF09"] }), e.jsxs("label", { style: { display: "flex", alignItems: "center", gap: 6, cursor: "pointer", color: "var(--text-sec)" }, children: [e.jsx("input", { type: "checkbox", checked: b, onChange: (S) => T(S.target.checked) }), "\u9644\u5E26\u7FFB\u8BD1"] })] }), e.jsx("div", { style: { flex: 1, maxHeight: 380, overflowY: "auto", display: "flex", flexDirection: "column", gap: 4, paddingRight: 4 }, children: n.length === 0 ? e.jsx("div", { style: { padding: 24, color: "var(--text-sec)", fontSize: 13 }, children: "\u5F53\u524D\u6B4C\u66F2\u6682\u65E0\u540C\u6B65\u6B4C\u8BCD\uFF0C\u5C06\u751F\u6210\u5C01\u9762\u6B4C\u540D\u6D77\u62A5\u3002" }) : n.map((S, P) => {
    const k = g.includes(P);
    return e.jsxs("button", { onClick: () => l(P), style: { display: "flex", alignItems: "flex-start", gap: 8, padding: "7px 10px", borderRadius: 10, textAlign: "left", cursor: "pointer", border: k ? "1px solid var(--accent)" : "1px solid var(--border)", background: k ? "var(--accent-soft)" : "var(--surface)", color: "var(--text)" }, children: [e.jsx("span", { style: { width: 18, height: 18, borderRadius: 5, display: "grid", placeItems: "center", flexShrink: 0, marginTop: 1, background: k ? "var(--accent)" : "transparent", border: k ? "none" : "1px solid var(--border)", color: "#fff" }, children: k && e.jsx(it, { size: 12 }) }), e.jsxs("div", { style: { minWidth: 0 }, children: [e.jsx("div", { style: { fontSize: 13, fontWeight: k ? 700 : 500 }, children: S.text }), b && S.translation && e.jsx("div", { style: { fontSize: 11.5, color: "var(--text-sec)", marginTop: 2 }, children: S.translation })] })] }, `${S.startMs}-${P}`);
  }) })] }), e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [e.jsx("div", { style: { borderRadius: 16, overflow: "hidden", border: "1px solid var(--border)", background: "#09090c", display: "flex", justifyContent: "center", alignItems: "center", maxHeight: 330 }, children: e.jsx("canvas", { ref: I, style: { width: "100%", height: "auto", maxHeight: 330, objectFit: "contain", display: "block" } }) }), e.jsx("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, children: [["gradient", "\u6D41\u52A8\u6E10\u53D8"], ["vinyl", "\u9ED1\u80F6\u5361\u7247"], ["editorial", "\u6781\u7B80\u6742\u5FD7"], ["glass", "\u78E8\u7802\u73BB\u7483"]].map(([S, P]) => e.jsx("button", { className: `pill-chip ${v === S ? "active" : ""}`, style: { fontSize: 11.5, padding: "4px 9px" }, onClick: () => N(S), children: P }, S)) }), e.jsxs("div", { style: { display: "flex", gap: 6, alignItems: "center" }, children: [e.jsx("button", { className: `pill-chip ${c === "3:4" ? "active" : ""}`, onClick: () => h("3:4"), children: "3:4 \u6D77\u62A5" }), e.jsx("button", { className: `pill-chip ${c === "1:1" ? "active" : ""}`, onClick: () => h("1:1"), children: "1:1 \u65B9\u5F62" }), e.jsx("input", { className: "coda-input", style: { flex: 1, padding: "6px 10px", fontSize: 12 }, value: j, onChange: (S) => L(S.target.value), placeholder: "\u81EA\u5B9A\u4E49\u7F72\u540D\u2026" })] }), e.jsxs("div", { style: { display: "flex", gap: 8 }, children: [e.jsxs("button", { className: "btn btn-primary", style: { flex: 1 }, onClick: () => void r(), children: [e.jsx(di, { size: 14 }), " \u590D\u5236\u56FE\u7247"] }), e.jsxs("button", { className: "btn", style: { flex: 1 }, onClick: () => void w(), children: [e.jsx(Tt, { size: 14 }), " \u4FDD\u5B58 PNG"] })] })] })] })] }) });
}, Xn = { chorus: { label: "\u9AD8\u6F6E\u76F4\u8FBE \u{1F525}", icon: yn }, mv: { label: "\u9AD8\u6E05 MV", icon: fn }, eq: { label: "\u4E13\u4E1A\u97F3\u6548", icon: Ws }, tuning: { label: "\u5347\u964D\u8C03/\u53D8\u901F", icon: xn }, similar: { label: "\u76F8\u4F3C\u8BD5\u542C", icon: _s }, lyricCard: { label: "\u6B4C\u8BCD\u5361\u7247", icon: Ds }, sleep: { label: "\u7761\u7720\u5B9A\u65F6", icon: Qt }, abLoop: { label: "A-B \u5FAA\u73AF", icon: Ns }, download: { label: "\u4E00\u952E\u4E0B\u8F7D", icon: Tt }, addToPlaylist: { label: "\u52A0\u5165\u6B4C\u5355", icon: Pt }, comments: { label: "\u6B4C\u66F2\u8BC4\u8BBA", icon: Go }, queue: { label: "\u5F85\u64AD\u961F\u5217", icon: Yt }, lyrics: { label: "\u540C\u6B65\u6B4C\u8BCD", icon: hs } }, dm = [{ name: "\u7ECF\u5178\u5B8C\u6574", items: ["chorus", "eq", "tuning", "similar", "lyricCard", "comments", "queue", "lyrics"] }, { name: "\u6781\u7B80\u7EAF\u51C0", items: ["chorus", "eq", "queue", "lyrics"] }, { name: "\u53D1\u70E7\u5F71\u97F3", items: ["chorus", "mv", "eq", "tuning", "abLoop", "similar", "lyricCard", "download", "queue", "lyrics"] }], um = () => {
  const t = d((g) => g.playerActionBarModalOpen), s = d((g) => g.setPlayerActionBarModalOpen), a = d((g) => g.playerActionBarItems), o = d((g) => g.setPlayerActionBarItems), u = d((g) => g.toast);
  if (!t) return null;
  const y = Object.keys(Xn).filter((g) => !a.includes(g)), m = (g, p) => {
    const v = g + p;
    if (v < 0 || v >= a.length) return;
    const N = [...a], [c] = N.splice(g, 1);
    N.splice(v, 0, c), o(N);
  }, x = (g) => {
    if (a.length <= 2) {
      u("\u8BF7\u81F3\u5C11\u4FDD\u7559 2 \u9879\u529F\u80FD\u6309\u94AE");
      return;
    }
    o(a.filter((p) => p !== g));
  };
  return e.jsx("div", { className: "modal-backdrop", onClick: () => s(false), children: e.jsxs("div", { className: "modal-sheet", style: { maxWidth: 620 }, onClick: (g) => g.stopPropagation(), "data-action-bar-modal": true, children: [e.jsxs("div", { className: "modal-header", children: [e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 9 }, children: [e.jsx(qs, { size: 18, color: "var(--accent)" }), e.jsx("span", { style: { fontWeight: 800, fontSize: 16 }, children: "\u64AD\u653E\u9875\u5E95\u90E8\u529F\u80FD\u680F\u81EA\u5B9A\u4E49" })] }), e.jsx("button", { className: "icon-btn", onClick: () => s(false), children: e.jsx(He, { size: 18 }) })] }), e.jsxs("div", { className: "modal-body", style: { display: "flex", flexDirection: "column", gap: 16 }, children: [e.jsxs("div", { style: { padding: 14, borderRadius: 16, background: "rgba(16,18,24,0.86)", border: "1px solid var(--border)" }, children: [e.jsx("div", { style: { fontSize: 11.5, color: "rgba(255,255,255,0.6)", marginBottom: 10 }, children: "\u5B9E\u65F6\u6548\u679C\u9884\u89C8" }), e.jsx("div", { style: { display: "flex", alignItems: "center", gap: 8, overflowX: "auto", paddingBottom: 4 }, children: a.map((g) => {
    const p = Xn[g];
    if (!p) return null;
    const v = p.icon;
    return e.jsxs("div", { style: { display: "inline-flex", alignItems: "center", gap: 5, padding: "6px 10px", borderRadius: 99, background: "rgba(255,255,255,0.12)", color: "#fff", fontSize: 11.5, fontWeight: 600, whiteSpace: "nowrap", flexShrink: 0 }, children: [e.jsx(v, { size: 13 }), " ", p.label] }, g);
  }) })] }), e.jsxs("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }, children: [e.jsx("span", { style: { fontSize: 12.5, color: "var(--text-sec)" }, children: "\u63A8\u8350\u65B9\u6848\uFF1A" }), dm.map((g) => e.jsxs("button", { className: "pill-chip", onClick: () => {
    o([...g.items]), u(`\u5DF2\u5957\u7528\u300C${g.name}\u300D\u529F\u80FD\u680F\u65B9\u6848`);
  }, children: [g.name, " (", g.items.length, ")"] }, g.name)), e.jsxs("button", { className: "btn", style: { marginLeft: "auto", padding: "5px 10px", fontSize: 12 }, onClick: () => {
    o([...Jn]), u("\u5DF2\u6062\u590D\u9ED8\u8BA4\u529F\u80FD\u680F");
  }, children: [e.jsx(Rt, { size: 13 }), " \u6062\u590D\u9ED8\u8BA4"] })] }), e.jsxs("div", { children: [e.jsxs("div", { style: { fontSize: 12.5, fontWeight: 700, color: "var(--text-sec)", marginBottom: 8 }, children: ["\u5F53\u524D\u663E\u793A\u6309\u94AE\u4E0E\u987A\u5E8F (", a.length, ")"] }), e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6, maxHeight: 220, overflowY: "auto" }, children: a.map((g, p) => {
    const v = Xn[g];
    if (!v) return null;
    const N = v.icon;
    return e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: 11, background: "var(--surface)", border: "1px solid var(--border)" }, children: [e.jsx(N, { size: 15, color: "var(--accent)" }), e.jsx("span", { style: { flex: 1, fontSize: 13.5, fontWeight: 600 }, children: v.label }), e.jsx("button", { className: "icon-btn", disabled: p === 0, onClick: () => m(p, -1), title: "\u524D\u79FB", children: e.jsx(dl, { size: 14 }) }), e.jsx("button", { className: "icon-btn", disabled: p === a.length - 1, onClick: () => m(p, 1), title: "\u540E\u79FB", children: e.jsx(Do, { size: 14 }) }), e.jsx("button", { className: "icon-btn", onClick: () => x(g), title: "\u9690\u85CF\u6B64\u6309\u94AE", style: { color: "#f87171" }, children: e.jsx(He, { size: 14 }) })] }, g);
  }) })] }), y.length > 0 && e.jsxs("div", { children: [e.jsxs("div", { style: { fontSize: 12.5, fontWeight: 700, color: "var(--text-sec)", marginBottom: 8 }, children: ["\u53EF\u6DFB\u52A0\u7684\u5C0F\u529F\u80FD (", y.length, ")"] }), e.jsx("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: y.map((g) => {
    const p = Xn[g], v = p.icon;
    return e.jsxs("button", { className: "pill-chip", onClick: () => o([...a, g]), children: [e.jsx(Bt, { size: 12 }), " ", e.jsx(v, { size: 13 }), " ", p.label] }, g);
  }) })] })] })] }) });
}, hm = () => {
  const t = d((u) => u.nowPlayingOpen), s = d((u) => u.drivingModeOpen), a = d((u) => u.isFullscreen), o = t || s;
  return e.jsxs("div", { className: `window-chrome ${o ? "immersive" : ""}`, children: [e.jsx("div", { className: "window-drag-strip" }), e.jsxs("div", { className: "window-controls", children: [e.jsx("button", { className: "win-ctrl-btn", onClick: () => {
    var u;
    return void ((u = window.codaAPI) == null ? void 0 : u.minimize());
  }, title: "\u6700\u5C0F\u5316", children: e.jsx(Os, { size: 14 }) }), e.jsx("button", { className: "win-ctrl-btn", onClick: () => {
    var u;
    return void ((u = window.codaAPI) == null ? void 0 : u.maximize());
  }, title: a ? "\u9000\u51FA\u5168\u5C4F" : "\u6700\u5927\u5316 / \u8FD8\u539F", children: e.jsx(Gs, { size: 11 }) }), e.jsx("button", { className: "win-ctrl-btn close", onClick: () => {
    var u;
    return void ((u = window.codaAPI) == null ? void 0 : u.close());
  }, title: "\u6700\u5C0F\u5316\u5230\u6258\u76D8", children: e.jsx(He, { size: 14 }) })] })] });
}, pm = () => {
  const t = d((B) => B.contextMenu), s = d((B) => B.closeTrackContextMenu), a = d((B) => B.playTrack), o = d((B) => B.playNextInQueue), u = d((B) => B.addToQueue), f = d((B) => B.removeFromQueue), y = d((B) => B.toggleLike), m = d((B) => B.toggleLocalLike), x = d((B) => B.isLiked), g = d((B) => B.isLocallyLiked), p = d((B) => B.openTransferModal), v = d((B) => B.downloadTrack), N = d((B) => B.localPlaylists), c = d((B) => B.addTrackToLocalPlaylist), h = d((B) => B.removeTrackFromLocalPlaylist), b = d((B) => B.lxSources), T = d((B) => B.getTrackPreferredSource), j = d((B) => B.setTrackPreferredSource), L = d((B) => B.navigateToArtistByTrack), D = d((B) => B.navigateToAlbumByTrack), E = d((B) => B.searchInExplore), I = d((B) => B.deleteDownloadedTrack), n = d((B) => B.toast), [i, l] = M.useState(null), [r, w] = M.useState({ left: -9999, top: -9999 }), S = M.useRef(null);
  if (M.useEffect(() => {
    l(null);
  }, [t]), M.useLayoutEffect(() => {
    if (!t || !S.current) return;
    const B = S.current.getBoundingClientRect(), U = B.width || 236, ee = B.height || 420, O = Math.max(10, Math.min(t.x, window.innerWidth - U - 12)), W = Math.max(10, Math.min(t.y, window.innerHeight - ee - 12));
    w({ left: O, top: W });
  }, [t]), M.useEffect(() => {
    if (!t) return;
    const B = (ee) => {
      S.current && !S.current.contains(ee.target) && s();
    }, U = (ee) => {
      ee.key === "Escape" && (ee.stopPropagation(), ee.stopImmediatePropagation(), s());
    };
    return window.addEventListener("pointerdown", B, true), window.addEventListener("keydown", U, true), window.addEventListener("resize", s), window.addEventListener("blur", s), () => {
      window.removeEventListener("pointerdown", B, true), window.removeEventListener("keydown", U, true), window.removeEventListener("resize", s), window.removeEventListener("blur", s);
    };
  }, [t, s]), !t) return null;
  const { track: P, context: k } = t, A = x(P), R = T(P), F = r.left > -9e3 ? r.left : Math.max(10, Math.min(t.x, window.innerWidth - 248)), q = r.top > -9e3 ? r.top : Math.max(10, Math.min(t.y, window.innerHeight - 450)), $ = F + 236 + 210 > window.innerWidth, V = b.filter((B) => B.enabled && B.loaded).slice(0, 10), X = P.downloadedPath || P.localPath;
  return e.jsxs("div", { ref: S, className: "context-menu", style: { left: F, top: q, maxHeight: "calc(100vh - 24px)", overflowY: i ? "visible" : "auto" }, onContextMenu: (B) => B.preventDefault(), children: [e.jsxs("div", { className: "context-menu-header", children: [P.coverUrl ? e.jsx("img", { src: P.coverUrl, alt: "", style: { width: 32, height: 32, borderRadius: 7, objectFit: "cover", flexShrink: 0 } }) : e.jsx("div", { style: { width: 32, height: 32, borderRadius: 7, background: "var(--surface-strong)", display: "grid", placeItems: "center", fontSize: 13, flexShrink: 0 }, children: "\u266A" }), e.jsxs("div", { style: { minWidth: 0, flex: 1 }, children: [e.jsx("div", { style: { fontSize: 12.5, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: P.title }), e.jsx("div", { style: { fontSize: 11, color: "var(--text-sec)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: P.artists })] })] }), e.jsxs("button", { className: "context-menu-item", onMouseEnter: () => l(null), onClick: () => {
    s(), a(P);
  }, children: [e.jsx(Be, { size: 14, fill: "currentColor" }), " \u7ACB\u5373\u64AD\u653E"] }), e.jsxs("button", { className: "context-menu-item", onMouseEnter: () => l(null), onClick: () => {
    s(), o(P);
  }, children: [e.jsx(Uo, { size: 14 }), " \u4E0B\u4E00\u9996\u64AD\u653E"] }), e.jsxs("button", { className: "context-menu-item", onMouseEnter: () => l(null), onClick: () => {
    s(), u(P);
  }, children: [e.jsx(Dc, { size: 14 }), " \u52A0\u5165\u5F85\u64AD\u961F\u5217"] }), e.jsx("div", { className: "context-menu-sep" }), e.jsxs("button", { className: "context-menu-item", onMouseEnter: () => l(null), onClick: () => {
    s(), y(P);
  }, children: [e.jsx(tt, { size: 14, color: A ? "var(--accent)" : void 0, fill: A ? "var(--accent)" : "none" }), A ? "\u53D6\u6D88\u559C\u6B22" : "\u6DFB\u52A0\u5230\u6211\u559C\u6B22"] }), e.jsxs("button", { className: "context-menu-item", onMouseEnter: () => l(null), onClick: () => {
    s(), m(P);
  }, children: [e.jsx(tt, { size: 14, color: g(P) ? "#f43f5e" : void 0, fill: g(P) ? "#f43f5e" : "none" }), g(P) ? "\u4ECE Coda \u672C\u673A\u53D6\u6D88\u6536\u85CF" : "\u4EC5\u6536\u85CF\u5230 Coda \u672C\u673A"] }), e.jsxs("button", { className: "context-menu-item", onMouseEnter: () => l(null), onClick: () => {
    s(), p({ sourceLabel: `\u5355\u66F2 \xB7 ${P.title}`, tracks: [P] });
  }, children: [e.jsx(st, { size: 14 }), " \u6D41\u8F6C\u5230\u5176\u4ED6\u5E73\u53F0 / Coda \u6B4C\u5355\u2026"] }), e.jsxs("div", { className: "context-menu-item", onMouseEnter: () => l("download"), onClick: () => {
    s(), v(P);
  }, children: [e.jsx(Tt, { size: 14 }), e.jsx("span", { style: { flex: 1 }, children: "\u4E0B\u8F7D\u6B4C\u66F2" }), e.jsx(Oe, { size: 13, color: "var(--text-dim)" }), i === "download" && e.jsx("div", { className: `context-submenu ${$ ? "flip-left" : ""}`, onClick: (B) => B.stopPropagation(), children: [{ q: void 0, label: "\u6309\u9ED8\u8BA4\u97F3\u8D28\u4E0B\u8F7D" }, { q: "lossless", label: "\u65E0\u635F FLAC 16bit" }, { q: "exhigh", label: "\u6781\u9AD8 320k" }, { q: "standard", label: "\u6807\u51C6 128k" }].map((B) => e.jsxs("button", { className: "context-menu-item", onClick: () => {
    s(), v(P, B.q);
  }, children: [e.jsx(Tt, { size: 13 }), " ", B.label] }, B.label)) })] }), e.jsxs("div", { className: "context-menu-item", onMouseEnter: () => l("playlist"), children: [e.jsx(Pt, { size: 14 }), e.jsx("span", { style: { flex: 1 }, children: "\u6DFB\u52A0\u5230\u6B4C\u5355" }), e.jsx(Oe, { size: 13, color: "var(--text-dim)" }), i === "playlist" && e.jsx("div", { className: `context-submenu ${$ ? "flip-left" : ""}`, onClick: (B) => B.stopPropagation(), children: N.length === 0 ? e.jsx("div", { style: { padding: "10px 12px", fontSize: 12, color: "var(--text-sec)" }, children: "\u6682\u65E0\u672C\u5730\u6B4C\u5355\uFF0C\u8BF7\u5728\u5DE6\u4FA7\u680F\u70B9\u51FB + \u521B\u5EFA" }) : N.map((B) => e.jsx("button", { className: "context-menu-item", onClick: () => {
    s(), c(B.id, P);
  }, children: e.jsx("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: B.title }) }, B.id)) })] }), e.jsxs("div", { className: "context-menu-item", onMouseEnter: () => l("source"), children: [e.jsx(st, { size: 14 }), e.jsx("span", { style: { flex: 1 }, children: "\u6B4C\u66F2\u6362\u6E90\u5E76\u64AD\u653E" }), e.jsx(Oe, { size: 13, color: "var(--text-dim)" }), i === "source" && e.jsxs("div", { className: `context-submenu ${$ ? "flip-left" : ""}`, onClick: (B) => B.stopPropagation(), children: [e.jsxs("button", { className: "context-menu-item", onClick: () => {
    j(P, "auto"), s(), a(P, void 0, { preferredMode: "auto" });
  }, children: [e.jsx("span", { style: { flex: 1 }, children: "\u81EA\u52A8\u4F18\u9009" }), R === "auto" && e.jsx(it, { size: 13, color: "var(--accent)" })] }), e.jsxs("button", { className: "context-menu-item", onClick: () => {
    j(P, "plugin"), s(), a(P, void 0, { preferredMode: "plugin" });
  }, children: [e.jsx("span", { style: { flex: 1 }, children: "\u4EC5\u5E73\u53F0\u76F4\u8FDE" }), R === "plugin" && e.jsx(it, { size: 13, color: "var(--accent)" })] }), V.length > 0 && e.jsx("div", { className: "context-menu-sep" }), V.map((B) => {
    const U = `lx:${B.id}`;
    return e.jsxs("button", { className: "context-menu-item", onClick: () => {
      j(P, U), s(), a(P, void 0, { preferredMode: U });
    }, children: [e.jsx("span", { style: { flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: B.name }), R === U && e.jsx(it, { size: 13, color: "var(--accent)" })] }, B.id);
  })] })] }), e.jsx("div", { className: "context-menu-sep" }), e.jsxs("button", { className: "context-menu-item", onMouseEnter: () => l(null), onClick: () => {
    s(), L(P);
  }, children: [e.jsx(ua, { size: 14 }), " \u524D\u5F80\u6B4C\u624B\u4E3B\u9875"] }), P.album && e.jsxs("button", { className: "context-menu-item", onMouseEnter: () => l(null), onClick: () => {
    s(), D(P);
  }, children: [e.jsx(Oo, { size: 14 }), " \u524D\u5F80\u4E13\u8F91\u8BE6\u60C5"] }), e.jsxs("button", { className: "context-menu-item", onMouseEnter: () => l(null), onClick: () => {
    var B;
    s(), (B = window.codaAPI) == null || B.copyText(`${P.title} - ${P.artists}`), n("\u5DF2\u590D\u5236\u6B4C\u540D\u4E0E\u6B4C\u624B");
  }, children: [e.jsx(di, { size: 14 }), " \u590D\u5236\u6B4C\u540D\u4E0E\u6B4C\u624B"] }), e.jsxs("button", { className: "context-menu-item", onMouseEnter: () => l(null), onClick: () => E(`${P.title} ${P.artists}`), children: [e.jsx(ms, { size: 14 }), " \u641C\u7D22\u6B64\u6B4C\u66F2"] }), X && e.jsxs(e.Fragment, { children: [e.jsx("div", { className: "context-menu-sep" }), e.jsxs("button", { className: "context-menu-item", onMouseEnter: () => l(null), onClick: async () => {
    var U;
    s(), await ((U = window.codaAPI) == null ? void 0 : U.revealInFolder(X)) || n("\u8BE5\u6587\u4EF6\u6682\u65F6\u65E0\u6CD5\u8BBF\u95EE\uFF08\u79FB\u52A8\u76D8\u79BB\u7EBF\u6216\u5DF2\u6539\u540D\uFF09\uFF0C\u8BB0\u5F55\u5DF2\u4FDD\u7559\uFF0C\u53EF\u5728\u672C\u5730\u9875\u91CD\u65B0\u5173\u8054");
  }, children: [e.jsx(aa, { size: 14 }), " \u6253\u5F00\u6587\u4EF6\u6240\u5728\u4F4D\u7F6E"] })] }), (k == null ? void 0 : k.isDownloaded) && e.jsxs(e.Fragment, { children: [e.jsxs("button", { className: "context-menu-item", onMouseEnter: () => l(null), onClick: () => {
    s(), I(P, false);
  }, children: [e.jsx(dt, { size: 14 }), " \u4EC5\u4ECE\u5217\u8868\u79FB\u9664\uFF08\u4FDD\u7559\u6587\u4EF6\uFF09"] }), e.jsxs("button", { className: "context-menu-item danger", onMouseEnter: () => l(null), onClick: () => {
    s(), I(P, true);
  }, children: [e.jsx(dt, { size: 14 }), " \u79FB\u81F3\u56DE\u6536\u7AD9\uFF08\u6821\u9A8C\u539F\u6587\u4EF6\uFF09"] })] }), typeof (k == null ? void 0 : k.queueIndex) == "number" && e.jsxs(e.Fragment, { children: [e.jsx("div", { className: "context-menu-sep" }), e.jsxs("button", { className: "context-menu-item danger", onMouseEnter: () => l(null), onClick: () => {
    s(), f(k.queueIndex);
  }, children: [e.jsx(dt, { size: 14 }), " \u4ECE\u64AD\u653E\u961F\u5217\u79FB\u9664"] })] }), (k == null ? void 0 : k.localPlaylistId) && e.jsxs(e.Fragment, { children: [e.jsx("div", { className: "context-menu-sep" }), e.jsxs("button", { className: "context-menu-item danger", onMouseEnter: () => l(null), onClick: () => {
    s(), h(k.localPlaylistId, P);
  }, children: [e.jsx(dt, { size: 14 }), " \u4ECE\u6B64\u6B4C\u5355\u79FB\u9664"] })] })] });
}, zo = /headphone|headset|earphone|airpods|buds|earbud|bluetooth|hands-free|wh-|wf-|sony|bose|beats|耳机|蓝牙|头戴/i, mm = 900 * 1e3;
function fm(t) {
  let s = /* @__PURE__ */ new Map(), a = 0, o = /* @__PURE__ */ new Set(), u = false, f = false;
  const y = async () => {
    var N;
    const v = /* @__PURE__ */ new Map();
    if (!((N = navigator.mediaDevices) != null && N.enumerateDevices)) return v;
    try {
      const c = await navigator.mediaDevices.enumerateDevices();
      for (const h of c) h.kind === "audiooutput" && h.deviceId && h.deviceId !== "default" && h.deviceId !== "communications" && v.set(h.deviceId, h.label || h.deviceId);
    } catch {
    }
    return v;
  }, m = async () => {
    if (f) return;
    const v = await y();
    if (!u) {
      s = v, u = true;
      return;
    }
    const N = [], c = [];
    for (const [h, b] of s) v.has(h) || N.push([h, b]);
    for (const [h, b] of v) s.has(h) || c.push([h, b]);
    if (s = v, !t.isEnabled()) {
      a = 0, o.clear();
      return;
    }
    if (N.length > 0 && t.isCurrentlyPlaying() && (N.some(([, b]) => zo.test(b)) || v.size === 0 || N.length === 1)) {
      a = Date.now(), o = new Set(N.map(([, b]) => b)), t.pausePlayback(), t.notify("\u68C0\u6D4B\u5230\u8033\u673A\u6216\u97F3\u9891\u8BBE\u5907\u65AD\u5F00\uFF0C\u5DF2\u81EA\u52A8\u6682\u505C\u64AD\u653E");
      return;
    }
    c.length > 0 && a > 0 && t.isAutoResumeEnabled() && !t.isCurrentlyPlaying() && (Date.now() - a <= mm ? c.some(([, T]) => o.has(T) || zo.test(T)) && (a = 0, o.clear(), t.resumePlayback(), t.notify("\u68C0\u6D4B\u5230\u8033\u673A\u5DF2\u91CD\u65B0\u8FDE\u63A5\uFF0C\u5DF2\u4E3A\u4F60\u81EA\u52A8\u7EED\u64AD")) : (a = 0, o.clear()));
  };
  return { start: async () => {
    var v, N;
    s = await y(), u = true, (N = (v = navigator.mediaDevices) == null ? void 0 : v.addEventListener) == null || N.call(v, "devicechange", m);
  }, stop: () => {
    var v, N;
    f = true, (N = (v = navigator.mediaDevices) == null ? void 0 : v.removeEventListener) == null || N.call(v, "devicechange", m);
  }, markManualPlaybackChange: () => {
    a = 0, o.clear();
  }, handleChangeForTest: m };
}
const ym = () => {
  const t = d((p) => p.init), s = d((p) => p.ready), a = d((p) => p.activeTab), o = d((p) => p.layoutMode), u = d((p) => p.nowPlayingOpen && p.currentTrack && Vt(p.currentTrack.source) ? p.currentTrack : null), f = d((p) => !!p.youtubeSession && !p.nowPlayingOpen), y = d((p) => p.toasts), m = o === "ios_landscape" || o === "mac_wide_v2", x = o === "mac_wide_v2";
  M.useEffect(() => {
    t();
  }, [t]), M.useEffect(() => {
    if (m) return;
    const p = document.querySelector(".main-content");
    p && (p.scrollTop = 0);
  }, [a]), M.useEffect(op, []), M.useEffect(() => {
    const p = fm({ isEnabled: () => d.getState().headphoneAutoPause, isAutoResumeEnabled: () => d.getState().headphoneAutoResume, isCurrentlyPlaying: () => d.getState().isPlaying, pausePlayback: () => {
      d.getState().isPlaying && d.getState().togglePlay(true);
    }, resumePlayback: () => {
      !d.getState().isPlaying && d.getState().currentTrack && d.getState().togglePlay(true);
    }, notify: (v) => d.getState().toast(v) });
    return Qa(() => p.markManualPlaybackChange()), p.start(), () => {
      Qa(null), p.stop();
    };
  }, []), M.useEffect(() => {
    const p = (N) => {
      var b, T, j, L, D;
      const c = (T = (b = N.target) == null ? void 0 : b.tagName) == null ? void 0 : T.toLowerCase();
      if (N.defaultPrevented || N.isComposing || c === "input" || c === "textarea" || c === "select" || (j = N.target) != null && j.isContentEditable || (D = (L = N.target) == null ? void 0 : L.closest) != null && D.call(L, ".shortcut-editor")) return;
      const h = d.getState();
      if (N.code === "F11" && !N.ctrlKey && !N.altKey && !N.shiftKey) {
        N.preventDefault(), h.toggleFullscreen();
        return;
      }
      (h.layoutMode === "ios_landscape" || h.layoutMode === "mac_wide_v2") && !h.nowPlayingOpen && !h.drivingModeOpen && (N.code === "Space" && c === "button" || !N.ctrlKey && !N.altKey && ["ArrowLeft", "ArrowRight"].includes(N.code) && document.querySelector(".mac-page:not([hidden]) .ios-coverflow-page")) || (N.code === "ArrowLeft" && N.altKey && !N.ctrlKey && !N.shiftKey ? (N.preventDefault(), h.nowPlayingOpen && h.currentTrack && Vt(h.currentTrack.source) ? h.setNowPlayingOpen(false) : !h.nowPlayingOpen && !h.drivingModeOpen && h.goBack()) : N.code === "Escape" ? h.contextMenu ? h.closeTrackContextMenu() : h.lyricShareModalOpen ? h.setLyricShareModalOpen(false) : h.playerActionBarModalOpen ? h.setPlayerActionBarModalOpen(false) : h.transferModal ? h.closeTransferModal() : h.detailedEqOpen ? h.setDetailedEqOpen(false) : h.moreTuningOpen ? h.setMoreTuningOpen(false) : h.drivingModeOpen ? h.setDrivingModeOpen(false) : h.isFullscreen ? h.setFullscreen(false) : h.mvOpen ? h.setMvOpen(false) : h.nowPlayingOpen ? h.setNowPlayingOpen(false) : h.queueDrawerOpen && h.setQueueDrawerOpen(false) : ap(N));
    }, v = (N) => {
      if (N.button === 3) {
        N.preventDefault();
        const c = d.getState();
        c.contextMenu ? c.closeTrackContextMenu() : c.lyricShareModalOpen ? c.setLyricShareModalOpen(false) : c.playerActionBarModalOpen ? c.setPlayerActionBarModalOpen(false) : c.transferModal ? c.closeTransferModal() : c.detailedEqOpen ? c.setDetailedEqOpen(false) : c.moreTuningOpen ? c.setMoreTuningOpen(false) : c.drivingModeOpen ? c.setDrivingModeOpen(false) : c.mvOpen ? c.setMvOpen(false) : c.isFullscreen ? c.setFullscreen(false) : c.nowPlayingOpen ? c.setNowPlayingOpen(false) : c.queueDrawerOpen ? c.setQueueDrawerOpen(false) : c.goBack();
      }
    };
    return window.addEventListener("keydown", p), window.addEventListener("mouseup", v), () => {
      window.removeEventListener("keydown", p), window.removeEventListener("mouseup", v);
    };
  }, []);
  const g = () => {
    switch (a) {
      case "home":
        return e.jsx(ro, {});
      case "explore":
        return e.jsx(Hh, {});
      case "library":
        return e.jsx(cr, {});
      case "recognize":
        return e.jsx(Sr, {});
      case "account":
        return e.jsx(fr, {});
      case "liked":
        return e.jsx(Jh, {});
      case "local":
        return e.jsx(ep, {});
      case "recent":
        return e.jsx(tp, {});
      case "stats":
        return e.jsx(mr, {});
      case "sync":
        return e.jsx(ja, {});
      case "cloud":
        return e.jsx(sp, {});
      case "plugins":
        return e.jsx(wr, {});
      case "playlist":
        return e.jsx(Lh, {});
      case "album":
        return e.jsx(Ih, {});
      case "artist":
        return e.jsx($h, {});
      default:
        return e.jsx(ro, {});
    }
  };
  return e.jsxs("div", { className: `app-shell ${m ? "ios-landscape-shell" : ""} ${x ? "mac-wide-v2-shell" : ""}${f ? " with-mini" : ""}`, children: [e.jsx(Eh, {}), m ? e.jsx(Kp, {}) : e.jsxs(e.Fragment, { children: [e.jsx(hm, {}), e.jsxs("div", { className: "app-body", children: [e.jsx(sm, {}), e.jsx("main", { className: "main-content", children: s ? g() : e.jsx("div", { style: { padding: 40, color: "var(--text-sec)" }, children: "\u6B63\u5728\u521D\u59CB\u5316 Coda Studio\u2026" }) })] }), e.jsx(Kh, {})] }), f ? e.jsx(Xp, { children: e.jsx(No, {}) }) : e.jsx(No, {}), u ? e.jsx(Zp, { track: u }) : e.jsx(tm, {}), e.jsx(Wh, {}), e.jsx(im, {}), e.jsx(am, {}), e.jsx(lm, {}), e.jsx(cm, {}), e.jsx(um, {}), e.jsx(pm, {}), e.jsx("div", { className: "toast-stack", children: y.map((p) => e.jsx("div", { className: "toast-pill", children: p.text }, p.id)) })] });
};
export function bindCodaWindowVisibility() {
  var api = window.codaAPI;
  if (api && typeof api.onWindowVisible === "function") {
    return api.onWindowVisible(Bh);
  }
  return () => {};
}
if (typeof window !== "undefined") {
  window.__codaStore = d;
}
export { ym as CodaAppRoot, d as useCodaStore, Bh as handleWindowVisibility };
