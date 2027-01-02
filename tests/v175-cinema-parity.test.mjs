// SPDX-License-Identifier: AGPL-3.0-or-later
// v1.7.5 built-in online 7obo Cinema (https://vrvd.cc.cd/) cross-platform parity & compliance tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const ROOT = path.resolve(import.meta.dirname, '..');
const require = createRequire(import.meta.url);

test('Electron cinemaView enforces safe online 7obo host allowlist without local bundle', () => {
  const cinemaPreload = fs.readFileSync(path.join(ROOT, 'dist-electron/cinemaPreload.js'), 'utf8');
  const cinemaViewSrc = fs.readFileSync(path.join(ROOT, 'dist-electron/cinemaView.js'), 'utf8');
  const mainJs = fs.readFileSync(path.join(ROOT, 'dist-electron/main.js'), 'utf8');
  const preloadJs = fs.readFileSync(path.join(ROOT, 'dist-electron/preload.js'), 'utf8');

  assert.ok(cinemaPreload.includes('__CODA_CINEMA__'));
  assert.ok(cinemaPreload.includes('codaCinema'));
  assert.ok(cinemaViewSrc.includes('https://vrvd.cc.cd/'));
  assert.ok(cinemaViewSrc.includes('persist:coda-cinema'));
  assert.ok(cinemaViewSrc.includes('enter-html-full-screen'));
  assert.ok(mainJs.includes("trustedIpc.handle('cinema:open'"));
  assert.ok(mainJs.includes("trustedIpc.handle('cinema:clearData'"));
  assert.ok(preloadJs.includes("ipcRenderer.invoke('cinema:open'"));
  assert.ok(preloadJs.includes("ipcRenderer.on('cinema:event'"));
});

test('Android native CinemaWebViewActivity wires fullscreen, landscape lock, document-start bridge & manifest', () => {
  const activity = fs.readFileSync(
    path.join(ROOT, 'android/app/src/main/java/com/coda/studio/android/CinemaWebViewActivity.java'),
    'utf8'
  );
  const plugin = fs.readFileSync(
    path.join(ROOT, 'android/app/src/main/java/com/coda/studio/android/CodaNativePlugin.java'),
    'utf8'
  );
  const manifest = fs.readFileSync(path.join(ROOT, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
  const gradle = fs.readFileSync(path.join(ROOT, 'android/app/build.gradle'), 'utf8');

  assert.ok(activity.includes('https://vrvd.cc.cd/'));
  assert.ok(activity.includes('addDocumentStartJavaScript'));
  assert.ok(activity.includes('window.__CODA_CINEMA__=true'));
  assert.ok(activity.includes('onShowCustomView'));
  assert.ok(activity.includes('SCREEN_ORIENTATION_SENSOR_LANDSCAPE'));
  assert.ok(activity.includes('CookieManager'));
  assert.ok(plugin.includes('public void openCinema'));
  assert.ok(plugin.includes('public void clearCinemaData'));
  assert.ok(plugin.includes('codaCinemaEvent'));
  assert.ok(manifest.includes('.CinemaWebViewActivity'));
  assert.ok(gradle.includes('androidx.webkit:webkit'));
});

test('Cross-platform UI exposes 7obo Cinema on Mobile, Desktop, Android TV & Settings with auto-pause', () => {
  const mobileNav = fs.readFileSync(path.join(ROOT, 'src/features/MobileBottomNav.jsx'), 'utf8');
  const tvLayer = fs.readFileSync(path.join(ROOT, 'src/features/TvModeLayer.jsx'), 'utf8');
  const settingsNav = fs.readFileSync(path.join(ROOT, 'src/features/AppleSettingsNav.jsx'), 'utf8');
  const overlay = fs.readFileSync(path.join(ROOT, 'src/features/CinemaHostOverlay.jsx'), 'utf8');
  const bridge = fs.readFileSync(path.join(ROOT, 'src/features/cinemaBridge.js'), 'utf8');
  const appRoot = fs.readFileSync(path.join(ROOT, 'src/AppRoot.jsx'), 'utf8');
  const codaApp = fs.readFileSync(path.join(ROOT, 'src/legacy/codaApp.js'), 'utf8');

  assert.ok(mobileNav.includes("id: 'cinema'"));
  assert.ok(tvLayer.includes('7obo 影视'));
  assert.ok(settingsNav.includes("id: 'cinema'"));
  assert.ok(settingsNav.includes('export function CinemaSettingsPane'));
  assert.ok(overlay.includes('pauseMusicIfPlaying'));
  assert.ok(bridge.includes('https://vrvd.cc.cd/'));
  assert.ok(appRoot.includes('CinemaHostOverlay'));
  assert.ok(codaApp.includes('We === "cinema"'));
  assert.ok(codaApp.includes('7obo 影视'));
});

test('Public repository stays clean of offline cinema web bundles and bundled plugins', () => {
  assert.equal(fs.existsSync(path.join(ROOT, 'public/CinemaWebBundle')), false);
  assert.equal(fs.existsSync(path.join(ROOT, 'public/cinema')), false);
  assert.equal(fs.existsSync(path.join(ROOT, 'bundled-plugins')), false);
});
