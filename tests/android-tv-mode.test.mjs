// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { detectTvFromEnv } from '../src/platform/detect.js';
import { findNextFocusableIndex, normalizeTvKey } from '../src/features/tvSpatialNav.js';
import { searchAIKnowledge } from '../src/features/aiAssistant.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('detectTvFromEnv detects mainstream Android TV / boxes / projectors and avoids smartphone false positives', () => {
  // Native bridge detection
  const sony = detectTvFromEnv({
    nativeProfile: { isTv: true, brandLabel: 'Sony BRAVIA', reason: 'ui_mode_television' },
  });
  assert.equal(sony.isTv, true);
  assert.equal(sony.brandLabel, 'Sony BRAVIA');

  // Mainstream TV User-Agent brands
  const tvUserAgents = [
    'Mozilla/5.0 (Linux; Android 12; MiTV-MSSP3 Build/PI) AppleWebKit/537.36',
    'Mozilla/5.0 (Linux; Android 11; BRAVIA 4K VH2) AppleWebKit/537.36',
    'Mozilla/5.0 (Linux; Android 11; SHIELD Android TV) AppleWebKit/537.36',
    'Mozilla/5.0 (Linux; Android 11; AFTMM Build/PS7613) AppleWebKit/537.36',
    'Mozilla/5.0 (Linux; Android 12; FFALCON 65S545C) AppleWebKit/537.36',
    'Mozilla/5.0 (Linux; Android 11; Dangbei H3) AppleWebKit/537.36',
    'Mozilla/5.0 (Linux; Android 11; XGIMI H6) AppleWebKit/537.36',
    'Mozilla/5.0 (Linux; Android 11; Zidoo Z9X Pro) AppleWebKit/537.36',
    'Mozilla/5.0 (Linux; Android 12; Coocaa 75K3) AppleWebKit/537.36',
    'Mozilla/5.0 (Linux; Android 12; VIDAA SmartTV) AppleWebKit/537.36',
  ];
  for (const ua of tvUserAgents) {
    assert.equal(detectTvFromEnv({ userAgent: ua }).isTv, true, `Should detect TV UA: ${ua}`);
  }

  // Domestic non-touch landscape AOSP TV box fallback
  const aospBox = detectTvFromEnv({
    userAgent: 'Mozilla/5.0 (Linux; Android 11; Amlogic S905X4) AppleWebKit/537.36',
    hasCoarsePointer: false,
    hasAnyHover: false,
    innerWidth: 1920,
    innerHeight: 1080,
  });
  assert.equal(aospBox.isTv, true);
  assert.equal(aospBox.reason, 'non_touch_landscape');

  // Smartphones MUST NOT trigger TV mode
  const phones = [
    'Mozilla/5.0 (Linux; Android 15; Xiaomi 24129PN74C) AppleWebKit/537.36 Mobile Safari/537.36',
    'Mozilla/5.0 (Linux; Android 14; Pixel 9 Pro) AppleWebKit/537.36 Mobile Safari/537.36',
    'Mozilla/5.0 (Linux; Android 14; XQ-DQ72) AppleWebKit/537.36 Mobile Safari/537.36',
  ];
  for (const ua of phones) {
    assert.equal(
      detectTvFromEnv({ userAgent: ua, hasCoarsePointer: true, hasAnyHover: false, innerWidth: 412, innerHeight: 915 }).isTv,
      false,
      `Should NOT detect phone as TV: ${ua}`
    );
  }

  // Manual overrides
  assert.equal(detectTvFromEnv({ override: 'on', nativeProfile: { isTv: false } }).isTv, true);
  assert.equal(detectTvFromEnv({ override: 'off', nativeProfile: { isTv: true, brandLabel: 'Sony BRAVIA' } }).isTv, false);
});

test('tvSpatialNav normalizes remote keys and navigates 2D grids accurately', () => {
  assert.equal(normalizeTvKey('DPAD_UP'), 'up');
  assert.equal(normalizeTvKey('DPAD_DOWN'), 'down');
  assert.equal(normalizeTvKey('DPAD_LEFT'), 'left');
  assert.equal(normalizeTvKey('DPAD_RIGHT'), 'right');
  assert.equal(normalizeTvKey('DPAD_CENTER'), 'select');
  assert.equal(normalizeTvKey('MENU'), 'menu');
  assert.equal(normalizeTvKey('MEDIA_PLAY_PAUSE'), 'play_pause');
  assert.equal(normalizeTvKey('CHANNEL_UP'), 'next');
  assert.equal(normalizeTvKey('CHANNEL_DOWN'), 'prev');
  assert.equal(normalizeTvKey('BACK'), 'back');

  // 2x2 grid of cards:
  // [0: (0,0)]   [1: (300,0)]
  // [2: (0,200)] [3: (300,200)]
  const r0 = { left: 0, top: 0, right: 200, bottom: 120, width: 200, height: 120 };
  const others = [
    { left: 300, top: 0, right: 500, bottom: 120, width: 200, height: 120 },     // idx 0: right
    { left: 0, top: 200, right: 200, bottom: 320, width: 200, height: 120 },     // idx 1: down
    { left: 300, top: 200, right: 500, bottom: 320, width: 200, height: 120 },   // idx 2: diag
  ];
  assert.equal(findNextFocusableIndex(r0, others, 'right'), 0);
  assert.equal(findNextFocusableIndex(r0, others, 'down'), 1);
  assert.equal(findNextFocusableIndex(r0, others, 'left'), -1);
  assert.equal(findNextFocusableIndex(r0, others, 'up'), -1);
});

test('AndroidManifest, TV banners, and TvDeviceDetector are properly wired for Android TV', () => {
  const manifest = fs.readFileSync(path.join(ROOT, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
  assert.match(manifest, /android\.hardware\.touchscreen"[^>]*android:required="false"/);
  assert.match(manifest, /android\.software\.leanback"[^>]*android:required="false"/);
  assert.match(manifest, /android\.intent\.category\.LEANBACK_LAUNCHER/);
  assert.match(manifest, /android:banner="@drawable\/tv_banner"/);

  for (const rel of [
    'android/app/src/main/res/drawable/tv_banner.png',
    'android/app/src/main/res/drawable-xhdpi/tv_banner.png',
  ]) {
    const buf = fs.readFileSync(path.join(ROOT, rel));
    assert.equal(buf.subarray(0, 4).toString('hex'), '89504e47', `${rel} must be a valid PNG`);
  }

  const detectorJava = fs.readFileSync(
    path.join(ROOT, 'android/app/src/main/java/com/coda/studio/android/TvDeviceDetector.java'),
    'utf8'
  );
  for (const brand of ['sony', 'ffalcon', 'tcl', 'xiaomi', 'hisense', 'skyworth', 'dangbei', 'xgimi', 'jmgo', 'zidoo', 'shield', 'amazon']) {
    assert.ok(detectorJava.toLowerCase().includes(brand), `TvDeviceDetector should cover ${brand}`);
  }
});

test('7obuAI助手 offline knowledge base answers Android TV queries with toggleTvMode action', () => {
  const hits = searchAIKnowledge('小米电视怎么开遥控器大屏模式');
  assert.ok(hits.length > 0);
  assert.equal(hits[0].id, 'android-tv-mode');
  assert.ok(hits[0].actions.includes('toggleTvMode'));
});
