// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

test('Issue #8: TvCompanionServer filters p2p/hotspot/vpn interfaces, uses ConnectivityManager, and supports manual token entry', () => {
  const java = fs.readFileSync(
    path.join(ROOT, 'android/app/src/main/java/com/coda/studio/android/TvCompanionServer.java'),
    'utf8'
  );
  assert.match(java, /ConnectivityManager/);
  assert.match(java, /getActiveNetwork/);
  assert.match(java, /selectOrderedLanIps/);
  assert.match(java, /192\.168\.49\./);
  assert.match(java, /192\.168\.43\./);
  assert.match(java, /hasLanIp/);
  assert.match(java, /"\/ping"/);
  assert.match(java, /"\/favicon\.ico"/);
  assert.match(java, /"HEAD"\.equals\(method\)/);
  assert.match(java, /manualToken/);

  const plugin = fs.readFileSync(
    path.join(ROOT, 'android/app/src/main/java/com/coda/studio/android/CodaNativePlugin.java'),
    'utf8'
  );
  assert.match(plugin, /new TvCompanionServer\(getContext\(\)/);
  assert.match(plugin, /v instanceof org\.json\.JSONArray/);
});

test('Issue #8: TV UI removes bulky crosshair beacon and offers multi-NIC switcher + honest no-LAN warning', () => {
  const tvLayer = fs.readFileSync(path.join(ROOT, 'src/features/TvModeLayer.jsx'), 'utf8');
  assert.doesNotMatch(tvLayer, /coda-tv-beacon/);
  assert.match(tvLayer, /hasLanIp/);
  assert.match(tvLayer, /selectCompanionUrl/);

  const tvCss = fs.readFileSync(path.join(ROOT, 'src/styles/android-tv.css'), 'utf8');
  assert.doesNotMatch(tvCss, /coda-tv-beacon/);
  assert.doesNotMatch(tvCss, /#38f2ff/i);
  assert.match(tvCss, /outline:\s*none !important/);
  assert.match(tvCss, /transform:\s*scale\(1\.035\)/);

  const settingsNav = fs.readFileSync(path.join(ROOT, 'src/features/AppleSettingsNav.jsx'), 'utf8');
  assert.match(settingsNav, /selectCompanionUrl/);
  assert.match(settingsNav, /hasLanIp/);
});

test('Issue #9: Playback lyrics font scale works across classic CSS, mobile portrait, TV, Settings UI, and Folia 19', () => {
  const mainCss = fs.readFileSync(path.join(ROOT, 'src/styles/main.css'), 'utf8');
  assert.match(mainCss, /font-size:\s*calc\(27px \* var\(--coda-lyric-scale, 1\)\)/);
  assert.match(mainCss, /font-size:\s*calc\(15px \* var\(--coda-lyric-scale, 1\)\)/);

  const mobileCss = fs.readFileSync(path.join(ROOT, 'src/styles/android-mobile.css'), 'utf8');
  assert.match(mobileCss, /font-size:\s*calc\(21px \* var\(--coda-lyric-scale, 1\)\)/);

  const tvCss = fs.readFileSync(path.join(ROOT, 'src/styles/android-tv.css'), 'utf8');
  assert.match(tvCss, /var\(--coda-lyric-scale, 1\)/);

  const codaApp = fs.readFileSync(path.join(ROOT, 'src/legacy/codaApp.js'), 'utf8');
  assert.match(codaApp, /--coda-lyric-scale/);
  assert.match(codaApp, /setLyricsFontScale/);
  assert.match(codaApp, /lyricsFontScale:\s*npLyricScale/);

  const settingsNav = fs.readFileSync(path.join(ROOT, 'src/features/AppleSettingsNav.jsx'), 'utf8');
  assert.match(settingsNav, /播放页歌词字号/);
  assert.match(settingsNav, /setLyricsFontScale/);

  const foliaStage = fs.readFileSync(path.join(ROOT, 'src/features/FoliaLyricsStage.jsx'), 'utf8');
  assert.match(foliaStage, /setLyricsFontScale/);
  assert.match(foliaStage, /lyricsFontScale:\s*resolvedFontScale/);

  const shim = fs.readFileSync(path.join(ROOT, 'public/folia-stage/coda-bridge-shim.js'), 'utf8');
  assert.match(shim, /setLyricsFontScale/);
});

test('Issue #76 + #9: Cross-platform Folia bundle includes clock/visibility/OffscreenCanvas fixes and lyricsFontScale prop', () => {
  const stageJS = fs.readFileSync(path.join(ROOT, 'public/folia-stage/assets/stage-BIOZES2k.js'), 'utf8');
  const layoutJS = fs.readFileSync(path.join(ROOT, 'public/folia-stage/assets/layout-DTcA5SQ7.js'), 'utf8');
  const monetJS = fs.readFileSync(path.join(ROOT, 'public/folia-stage/assets/monetLyricsModel-CEX9N46T.js'), 'utf8');

  assert.doesNotMatch(stageJS, /r\|\|T\(n\)/);
  assert.match(stageJS, /T\(n\)\}/);
  assert.doesNotMatch(stageJS, /if\(document\.hidden\)\{e=window\.requestAnimationFrame\(t\);return\}/);
  assert.match(stageJS, /setLyricsFontScale/);
  assert.match(stageJS, /lyricsFontScale:codaScale/);
  assert.match(layoutJS, /if\(e\)return W=e,W/);
  assert.match(monetJS, /if\(e\)return O=e,O/);
});
