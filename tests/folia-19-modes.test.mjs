// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  FOLIA_BACKGROUND_MODES,
  FOLIA_STAGE_MODES,
  buildFoliaLines,
  computeFoliaThermalBudget,
  extractSixBandSpectrum,
  foliaModeFromDigitKey,
  nextFoliaStageMode,
  resolveFoliaBackgroundMode,
  resolveFoliaStageMode,
} from '../src/features/foliaRegistry.js';

const ROOT = path.resolve(import.meta.dirname, '..');

test('Folia registry contains all 19 official stages and 6 backgrounds matching Mac/iOS', () => {
  assert.equal(FOLIA_STAGE_MODES.length, 19);
  assert.equal(FOLIA_BACKGROUND_MODES.length, 6);
  const ids = FOLIA_STAGE_MODES.map((m) => m.id);
  assert.deepEqual(ids, [
    'tune', 'sonnet', 'tempera', 'lumiere', 'hanabi', 'machi', 'nebbia', 'metaphor', 'classic',
    'cadenza', 'partita', 'fume', 'tilt', 'claddagh', 'monet', 'pendolo', 'cappella', 'diorama', 'still',
  ]);
  assert.deepEqual(FOLIA_BACKGROUND_MODES.map((b) => b.id), [
    'latent', 'transparent', 'common', 'monet', 'nomand', 'sora',
  ]);
});

test('Folia legacy migration and digit hotkeys work accurately', () => {
  assert.equal(resolveFoliaStageMode('aurora'), 'diorama');
  assert.equal(resolveFoliaStageMode('spotlight'), 'cadenza');
  assert.equal(resolveFoliaStageMode('editorial'), 'fume');
  assert.equal(resolveFoliaStageMode('zen'), 'still');
  assert.equal(resolveFoliaStageMode('cantus'), 'partita');
  assert.equal(resolveFoliaStageMode('nimbus'), 'classic');
  assert.equal(resolveFoliaStageMode('hanabi'), 'hanabi');
  assert.equal(resolveFoliaStageMode('unknown-id'), 'diorama');
  assert.equal(resolveFoliaBackgroundMode('monet'), 'monet');
  assert.equal(resolveFoliaBackgroundMode('bad'), 'latent');
  assert.equal(nextFoliaStageMode('still'), 'tune');
  assert.equal(foliaModeFromDigitKey(1), 'diorama');
  assert.equal(foliaModeFromDigitKey(9), 'classic');
  assert.equal(foliaModeFromDigitKey(0), null);
});

test('buildFoliaLines preserves word timing and synthesizes CJK/English fallback words', () => {
  const res = buildFoliaLines({
    lines: [
      {
        startMs: 1000,
        text: '你好世界',
        translation: 'Hello World',
        words: [
          { startMs: 1000, durationMs: 400, text: '你' },
          { startMs: 1400, durationMs: 400, text: '好' },
          { startMs: 1800, durationMs: 400, text: '世' },
          { startMs: 2200, durationMs: 400, text: '界' },
        ],
      },
      { startMs: 5000, text: 'Hello bright sky' },
    ],
  }, 180);
  assert.equal(res.length, 2);
  assert.equal(res[0].words.length, 4);
  assert.equal(res[0].translation, 'Hello World');
  assert.ok(res[0].endTime <= 5.0 && res[0].endTime >= 2.6);
  assert.equal(res[1].words.length, 3);
  assert.ok(res[1].startTime === 5);
});

test('thermal budget caps TV DPR and spectrum extracts 6 normalized bands', () => {
  const tvBudget = computeFoliaThermalBudget({ isTv: true, width: 1920, height: 1080 });
  assert.ok(tvBudget.maxDPR <= 1.15);
  assert.equal(tvBudget.forceLowPowerShader, true);
  const buf = new Uint8Array(64);
  buf.fill(255);
  const bands = extractSixBandSpectrum(() => true, buf);
  assert.equal(bands.length, 6);
  assert.ok(bands.every((b) => b === 1));
});

test('offline FoliaStageBundle, bridge shim, CSP frame-src, and Electron coda-folia scheme are wired', () => {
  const stageDir = path.join(ROOT, 'public', 'folia-stage');
  assert.ok(fs.existsSync(path.join(stageDir, 'coda-stage.html')));
  assert.ok(fs.existsSync(path.join(stageDir, 'coda-bridge-shim.js')));
  assert.ok(fs.existsSync(path.join(stageDir, 'assets', 'stage-BIOZES2k.js')));
  const stageHtml = fs.readFileSync(path.join(stageDir, 'coda-stage.html'), 'utf8');
  assert.ok(stageHtml.indexOf('coda-bridge-shim.js') < stageHtml.indexOf('stage-BIOZES2k.js'));
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.match(indexHtml, /frame-src[^"]*coda-folia:/);
  const mainJs = fs.readFileSync(path.join(ROOT, 'dist-electron', 'main.js'), 'utf8');
  assert.ok(mainJs.includes("scheme: 'coda-folia'"));
  assert.ok(mainJs.includes("protocol.handle('coda-folia'"));
  assert.ok(mainJs.includes("folia:getStageUrl"));
  const preloadJs = fs.readFileSync(path.join(ROOT, 'dist-electron', 'preload.js'), 'utf8');
  assert.ok(preloadJs.includes('getFoliaStageUrl'));
});
