// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

test('Apple settings sidebar defines 4 distinct groups covering Folia 19, Audio, Accounts, Storage, TV', () => {
  const settingsJsx = fs.readFileSync(path.join(ROOT, 'src/features/AppleSettingsNav.jsx'), 'utf8');
  const groupIds = [...settingsJsx.matchAll(/items:\s*\[/g)];
  assert.equal(groupIds.length, 4);
  for (const required of ['appearance', 'lyrics', 'actionBar', 'prefs', 'audio', 'storage', 'accounts', 'plugins', 'lx', 'sync', 'tv', 'guide']) {
    assert.ok(settingsJsx.includes(`id: '${required}'`) || settingsJsx.includes(`id: "${required}"`), `missing settings item ${required}`);
  }
});

test('mobile and TV CSS target real .floating-player and .fluid-overlay classes instead of dead selectors', () => {
  const mobileCss = fs.readFileSync(path.join(ROOT, 'src/styles/android-mobile.css'), 'utf8');
  const tvCss = fs.readFileSync(path.join(ROOT, 'src/styles/android-tv.css'), 'utf8');
  assert.ok(mobileCss.includes('.floating-player'));
  assert.ok(mobileCss.includes('.fluid-overlay'));
  assert.ok(!mobileCss.includes('.player-bar'));
  assert.ok(!mobileCss.includes('.now-playing-overlay'));
  assert.ok(tvCss.includes('.floating-player'));
  assert.ok(!tvCss.includes('.player-bar'));
});

test('Android native bridge wires real font picker, lyric card save, download delete, export, and recognition', () => {
  const bridge = fs.readFileSync(path.join(ROOT, 'src/platform/androidBridge.js'), 'utf8');
  const nativeJava = fs.readFileSync(path.join(ROOT, 'android/app/src/main/java/com/coda/studio/android/CodaNativePlugin.java'), 'utf8');
  const manifest = fs.readFileSync(path.join(ROOT, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
  assert.ok(bridge.includes('saveImageBase64'));
  assert.ok(bridge.includes('deleteLocalFile'));
  assert.ok(bridge.includes('recognizeAudioPCM8kAndroid'));
  assert.ok(bridge.includes('setTvRuntimeState'));
  assert.ok(bridge.includes('android://font/'));
  assert.ok(nativeJava.includes('public void saveImageBase64'));
  assert.ok(nativeJava.includes('public void deleteLocalFile'));
  assert.ok(nativeJava.includes('public void setTvRuntimeState'));
  assert.ok(manifest.includes('android.permission.RECORD_AUDIO'));
});
