// SPDX-License-Identifier: AGPL-3.0-or-later
// Cross-platform postMessage & DPR thermal-budget shim for Coda's offline Folia 19-mode WebGL bundle.
// Mirrors Swift FoliaStageWebView (WKURLSchemeHandler + WKScriptMessageHandler + FoliaThermalBudget).
(function () {
  if (window.__codaFoliaShimInstalled) return;
  window.__codaFoliaShimInstalled = true;

  // 1. Thermal DPR guard (never hijacks requestAnimationFrame — Folia natively honors paused & lowPower)
  var rawDPR = Math.max(1, Number(window.devicePixelRatio) || 1);
  window.__codaFoliaMaxDPR = rawDPR;
  try {
    Object.defineProperty(window, 'devicePixelRatio', {
      configurable: true,
      get: function () {
        var cap = Number(window.__codaFoliaMaxDPR);
        return cap >= 1 && isFinite(cap) ? Math.min(rawDPR, cap) : rawDPR;
      },
    });
  } catch (_) {}

  window.__codaSetFoliaBudget = function (maxDPR) {
    if (typeof maxDPR === 'number' && isFinite(maxDPR) && maxDPR >= 1) {
      window.__codaFoliaMaxDPR = maxDPR;
    }
  };

  // 2. Expose WebKit-compatible message handler forwarding to parent window via postMessage
  var postToHost = function (payload) {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ __codaFoliaStage: true, payload: payload }, '*');
      }
    } catch (_) {}
  };

  if (!window.webkit) window.webkit = {};
  if (!window.webkit.messageHandlers) window.webkit.messageHandlers = {};
  if (!window.webkit.messageHandlers.codaStage) {
    window.webkit.messageHandlers.codaStage = { postMessage: postToHost };
  }

  // Forward uncaught runtime / unhandled promise errors to host so stage can gracefully degrade
  window.addEventListener('error', function (ev) {
    try {
      var msg = (ev && (ev.message || (ev.error && ev.error.message))) || 'Folia runtime error';
      postToHost({ type: 'error', message: String(msg) });
    } catch (_) {}
  });
  window.addEventListener('unhandledrejection', function (ev) {
    try {
      var reason = ev && ev.reason;
      var msg = (reason && (reason.message || String(reason))) || 'Folia unhandled rejection';
      postToHost({ type: 'error', message: String(msg) });
    } catch (_) {}
  });

  // 3. Queue host commands arriving before window.CodaFoliaBridge finishes mounting
  var pendingState = null;
  var pendingMode = null;
  var pendingBg = null;
  var pendingScale = null;
  var pendingClock = null;
  var flushing = false;

  function applyCommand(cmd, data) {
    var bridge = window.CodaFoliaBridge;
    if (cmd === 'setBudget') {
      window.__codaSetFoliaBudget(data && data.maxDPR);
      return true;
    }
    if (cmd === 'teardown') {
      try {
        if (bridge && typeof bridge.syncClock === 'function') {
          bridge.syncClock({ time: 0, playing: false, rate: 1, duration: 0, bands: [0, 0, 0, 0, 0, 0] });
        }
      } catch (_) {}
      try {
        var canvases = document.querySelectorAll('canvas');
        for (var i = 0; i < canvases.length; i += 1) {
          var gl = canvases[i].getContext('webgl2') || canvases[i].getContext('webgl');
          if (gl) {
            var ext = gl.getExtension('WEBGL_lose_context');
            if (ext) ext.loseContext();
          }
        }
      } catch (_) {}
      return true;
    }
    if (!bridge) {
      if (cmd === 'setState') pendingState = data;
      else if (cmd === 'setMode') pendingMode = data;
      else if (cmd === 'setBackgroundMode') pendingBg = data;
      else if (cmd === 'setLyricsFontScale') pendingScale = data;
      else if (cmd === 'syncClock') pendingClock = data;
      scheduleFlush();
      return false;
    }
    try {
      if (cmd === 'setState' && typeof bridge.setState === 'function') bridge.setState(data);
      else if (cmd === 'syncClock' && typeof bridge.syncClock === 'function') bridge.syncClock(data);
      else if (cmd === 'setMode' && typeof bridge.setMode === 'function') bridge.setMode(data);
      else if (cmd === 'setBackgroundMode' && typeof bridge.setBackgroundMode === 'function') bridge.setBackgroundMode(data);
      else if (cmd === 'setLyricsFontScale' && typeof bridge.setLyricsFontScale === 'function') bridge.setLyricsFontScale(data);
    } catch (err) {
      postToHost({ type: 'error', message: (err && err.message) || String(err) });
    }
    return true;
  }

  function scheduleFlush() {
    if (flushing) return;
    flushing = true;
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      var bridge = window.CodaFoliaBridge;
      if (bridge) {
        clearInterval(timer);
        flushing = false;
        var s = pendingState; pendingState = null;
        var m = pendingMode; pendingMode = null;
        var b = pendingBg; pendingBg = null;
        var sc = pendingScale; pendingScale = null;
        var c = pendingClock; pendingClock = null;
        if (s != null) applyCommand('setState', s);
        if (m != null) applyCommand('setMode', m);
        if (b != null) applyCommand('setBackgroundMode', b);
        if (sc != null) applyCommand('setLyricsFontScale', sc);
        if (c != null) applyCommand('syncClock', c);
      } else if (tries > 200) {
        clearInterval(timer);
        flushing = false;
      }
    }, 50);
  }

  window.addEventListener('message', function (ev) {
    if (!ev || ev.source !== window.parent) return;
    var msg = ev.data;
    if (!msg || msg.__codaFoliaHost !== true) return;
    applyCommand(msg.cmd, msg.data);
  });

  // Notify host that shim is active even before React finishes hydrating
  postToHost({ type: 'shimReady' });
})();
