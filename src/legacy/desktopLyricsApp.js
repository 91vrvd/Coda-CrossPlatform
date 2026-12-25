// SPDX-License-Identifier: AGPL-3.0-or-later
import { R as _, j as i, r as g } from "./reactBridge.js";
const S = { lines: 2, fontSize: 28, activeColor: "#ffffff", showTranslation: true, opacity: 100 }, k = (() => {
  try {
    const r = Number(new URLSearchParams(window.location.search).get("clipTop") || 0);
    return Number.isFinite(r) ? Math.max(0, Math.min(96, Math.round(r))) : 0;
  } catch {
    return 0;
  }
})(), q = () => {
  var C, W, T;
  const [r, A] = g.useState({ title: "", artist: "", isPlaying: false, playbackRate: 1, currentTimeMs: 0, sentAtMs: Date.now(), line: null, nextLine: null, locked: false, style: S }), [U, B] = g.useState(() => Math.max(84, (window.innerHeight || 146 + k) - k)), I = g.useRef([]), D = g.useRef(r);
  D.current = r, g.useEffect(() => {
    var a, o, d;
    const t = () => B(Math.max(84, (window.innerHeight || 146 + k) - k));
    window.addEventListener("resize", t);
    const e = (a = window.codaAPI) == null ? void 0 : a.onDesktopLyricsState((s) => {
      A((c) => ({ ...c, ...s, style: { ...S, ...c.style || {}, ...s.style || {} } }));
    });
    (o = window.codaAPI) == null || o.sendDesktopLyricsControl("ready");
    const n = (d = window.codaAPI) == null ? void 0 : d.onDesktopLyricsLock((s) => A((c) => ({ ...c, locked: s })));
    return () => {
      window.removeEventListener("resize", t), e == null || e(), n == null || n();
    };
  }, []);
  const j = g.useRef("");
  g.useEffect(() => {
    var n, a, o, d;
    const t = ((n = r.style) == null ? void 0 : n.fontFamily) || "", e = ((a = r.style) == null ? void 0 : a.fontPath) || "";
    !t || !e || j.current === `${t}:${e}` || (j.current = `${t}:${e}`, (d = (o = window.codaAPI) == null ? void 0 : o.readFontDataUrl) == null || d.call(o, e).then((s) => {
      if (!s) return;
      new FontFace(t, `url("${s}")`).load().then((l) => document.fonts.add(l)).catch(() => {
      });
    }));
  }, [(C = r.style) == null ? void 0 : C.fontFamily, (W = r.style) == null ? void 0 : W.fontPath]), g.useEffect(() => {
    const t = /* @__PURE__ */ new WeakMap();
    let e = 0;
    const n = () => {
      e = requestAnimationFrame(n);
      const a = D.current, o = a.line;
      if (!o || !o.words || o.words.length === 0) return;
      const d = a.isPlaying ? a.playbackRate || 1 : 0, s = a.sentAtMs ? Math.max(0, Math.min(450, Date.now() - a.sentAtMs)) : 0, c = a.currentTimeMs + s * d;
      for (let l = 0; l < o.words.length; l++) {
        const h = I.current[l];
        if (!h) continue;
        const v = o.words[l], f = Math.max(40, v.durationMs), u = (c - v.startMs) / f, p = u <= 0 ? 0 : u >= 1 ? 1 : u;
        if (t.get(h) === p) continue;
        t.set(h, p);
        const M = (-6 + p * 112).toFixed(2);
        if (h.style.setProperty("--p", `${M}%`), p > 0 && p < 1) {
          const b = (-1.5 * Math.sin(p * Math.PI)).toFixed(2);
          h.style.transform = `translate3d(0, ${b}px, 0)`;
        } else p >= 1 ? h.style.transform = "translate3d(0, -0.35px, 0)" : h.style.transform = "translate3d(0, 0, 0)";
      }
    };
    return e = requestAnimationFrame(n), () => cancelAnimationFrame(e);
  }, []);
  const H = async (t) => {
    var s, c;
    if (D.current.locked || t.button !== 0) return;
    t.preventDefault();
    const e = await ((c = (s = window.codaAPI) == null ? void 0 : s.getDesktopLyricsBounds) == null ? void 0 : c.call(s));
    if (!e) return;
    const n = t.screenX, a = t.screenY, o = (l) => {
      var f, u;
      const h = l.screenX - n, v = l.screenY - a;
      (u = (f = window.codaAPI) == null ? void 0 : f.setDesktopLyricsBounds) == null || u.call(f, { x: e.x + h, y: e.y + v, width: e.width, height: e.height });
    }, d = () => {
      window.removeEventListener("pointermove", o), window.removeEventListener("pointerup", d);
    };
    window.addEventListener("pointermove", o), window.addEventListener("pointerup", d);
  }, m = async (t, e) => {
    var c, l;
    if (D.current.locked || e.button !== 0) return;
    e.preventDefault(), e.stopPropagation();
    const n = await ((l = (c = window.codaAPI) == null ? void 0 : c.getDesktopLyricsBounds) == null ? void 0 : l.call(c));
    if (!n) return;
    const a = e.screenX, o = e.screenY, d = (h) => {
      var L, $;
      const v = h.screenX - a, f = h.screenY - o;
      let { x: u, y: p, width: M, height: b } = n;
      if (t.includes("e") && (M = Math.max(340, Math.min(1920, n.width + v))), t.includes("s") && (b = Math.max(84, Math.min(420, n.height + f))), t.includes("w")) {
        const P = Math.max(340, Math.min(1920, n.width - v));
        u = n.x + (n.width - P), M = P;
      }
      if (t.includes("n")) {
        const P = Math.max(84, Math.min(420, n.height - f));
        p = n.y + (n.height - P), b = P;
      }
      ($ = (L = window.codaAPI) == null ? void 0 : L.setDesktopLyricsBounds) == null || $.call(L, { x: u, y: p, width: M, height: b });
    }, s = () => {
      window.removeEventListener("pointermove", d), window.removeEventListener("pointerup", s);
    };
    window.addEventListener("pointermove", d), window.addEventListener("pointerup", s);
  }, y = { ...S, ...r.style || {} }, w = r.line, Y = Math.max(0.68, Math.min(1.85, U / 146)), F = Math.round(Math.max(16, Math.min(64, y.fontSize * Y))), X = Math.round(Math.max(13, Math.min(36, F * 0.62))), E = y.activeColor || "#ffffff", O = y.lines === 2, z = r.title || "", R = w ? y.showTranslation && w.translation ? w.translation : ((T = r.nextLine) == null ? void 0 : T.text) || "" : r.artist || "";
  return i.jsxs("div", { onPointerDown: (t) => void H(t), style: { position: "fixed", top: k, left: 0, right: 0, bottom: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "8px 20px", opacity: Math.max(0.35, Math.min(1, y.opacity / 100)), background: "transparent", border: "none", cursor: r.locked ? "default" : "grab", fontFamily: y.fontFamily ? `"${y.fontFamily}", 'Segoe UI Variable Display', 'Segoe UI', 'PingFang SC', 'Microsoft YaHei UI', system-ui, sans-serif` : "'Segoe UI Variable Display', 'Segoe UI', 'PingFang SC', 'Microsoft YaHei UI', system-ui, sans-serif", WebkitFontSmoothing: "antialiased", WebkitAppRegion: "no-drag" }, children: [!r.locked && i.jsxs(i.Fragment, { children: [i.jsx("div", { style: { ...x, top: 0, left: 10, right: 10, height: 6, cursor: "ns-resize" }, onPointerDown: (t) => void m("n", t) }), i.jsx("div", { style: { ...x, bottom: 0, left: 10, right: 10, height: 6, cursor: "ns-resize" }, onPointerDown: (t) => void m("s", t) }), i.jsx("div", { style: { ...x, left: 0, top: 10, bottom: 10, width: 6, cursor: "ew-resize" }, onPointerDown: (t) => void m("w", t) }), i.jsx("div", { style: { ...x, right: 0, top: 10, bottom: 10, width: 6, cursor: "ew-resize" }, onPointerDown: (t) => void m("e", t) }), i.jsx("div", { style: { ...x, top: 0, left: 0, width: 10, height: 10, cursor: "nwse-resize" }, onPointerDown: (t) => void m("nw", t) }), i.jsx("div", { style: { ...x, top: 0, right: 0, width: 10, height: 10, cursor: "nesw-resize" }, onPointerDown: (t) => void m("ne", t) }), i.jsx("div", { style: { ...x, bottom: 0, left: 0, width: 10, height: 10, cursor: "nesw-resize" }, onPointerDown: (t) => void m("sw", t) }), i.jsx("div", { style: { ...x, bottom: 0, right: 0, width: 12, height: 12, cursor: "nwse-resize" }, onPointerDown: (t) => void m("se", t) })] }), (w || z) && i.jsx("div", { style: { fontSize: F, fontWeight: 800, letterSpacing: "-0.3px", textAlign: "center", color: "#ffffff", lineHeight: 1.32, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", filter: "drop-shadow(0 2px 10px rgba(0,0,0,0.92)) drop-shadow(0 0 2px rgba(0,0,0,0.95))" }, children: w ? w.words && w.words.length > 0 ? w.words.map((t, e) => i.jsx("span", { ref: (n) => {
    I.current[e] = n;
  }, style: { display: "inline-block", whiteSpace: "pre-wrap", backgroundImage: `linear-gradient(90deg, ${E} calc(var(--p, -6%) - 5%), rgba(255,255,255,0.74) calc(var(--p, -6%) + 5%))`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent", willChange: "transform, background-image" }, children: t.text }, `${w.startMs}-${e}`)) : i.jsx("span", { style: { color: E }, children: w.text }) : i.jsx("span", { children: z }) }), O && R && i.jsx("div", { style: { marginTop: Math.max(4, Math.round(F * 0.16)), fontSize: X, fontWeight: 600, letterSpacing: "-0.15px", textAlign: "center", color: "rgba(255, 255, 255, 0.80)", lineHeight: 1.32, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", filter: "drop-shadow(0 1px 8px rgba(0,0,0,0.95)) drop-shadow(0 0 2px rgba(0,0,0,0.95))" }, children: R })] });
}, x = { position: "absolute", zIndex: 20, WebkitAppRegion: "no-drag" };
_.createRoot(document.getElementById("root")).render(i.jsx(q, {}));
