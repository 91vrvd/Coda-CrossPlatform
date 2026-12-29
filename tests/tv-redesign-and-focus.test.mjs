// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  TV_FOCUSABLE_SELECTOR,
  computeRangeStep,
  isTextInputElement,
} from '../src/features/tvSpatialNav.js';
import { createTvCompanionHandler } from '../src/features/tvCompanionHandler.js';

const ROOT = path.resolve(import.meta.dirname, '..');

test('MainActivity guards D-Pad interception with tvJsReady and !tvTextInputFocused plus ACTION_UP pairing', () => {
  const java = fs.readFileSync(path.join(ROOT, 'android/app/src/main/java/com/coda/studio/android/MainActivity.java'), 'utf8');
  assert.ok(java.includes('tvJsReady'));
  assert.ok(java.includes('tvTextInputFocused'));
  assert.ok(java.includes('lastConsumedDpadKey'));
  assert.ok(java.includes('tvModeActive = deviceProfile.isTv;'));
  assert.ok(java.includes('KEYCODE_MEDIA_FAST_FORWARD'));
  assert.ok(java.includes('KEYCODE_MEDIA_REWIND'));
});

test('tvSpatialNav includes real Coda DOM selectors and accurate range stepping', () => {
  for (const sel of ['.media-card', '.hero-card', '.floating-player', '.action-sheet-row', '.platform-card', '.pill-chip', '.ios-switch', '.coda-settings-nav-item', '.coda-tv-rail-btn']) {
    assert.ok(TV_FOCUSABLE_SELECTOR.includes(sel), `missing selector ${sel}`);
  }
  assert.equal(computeRangeStep(50, 0, 100, 5, 'right'), 55);
  assert.equal(computeRangeStep(50, 0, 100, 5, 'left'), 45);
  assert.equal(computeRangeStep(100, 0, 100, 5, 'right'), 100);
  assert.equal(computeRangeStep(0, 0, 100, 5, 'left'), 0);
  assert.equal(isTextInputElement({ tagName: 'INPUT', type: 'text' }), true);
  assert.equal(isTextInputElement({ tagName: 'INPUT', type: 'range' }), false);
  assert.equal(isTextInputElement({ tagName: 'TEXTAREA' }), true);
});

test('tvCompanionHandler supports 4-tab RPC endpoints: input-context, remote-key, folia 19, account cookie', async () => {
  const calls = [];
  const state = {
    playMode: 'sequence',
    lyricsVisualMode: 'native',
    foliaStageMode: 'diorama',
    foliaBackgroundMode: 'latent',
    activeSources: [{ id: 'netease', name: '网易云音乐' }],
    accounts: {},
    setLyricsVisualMode: (v) => { state.lyricsVisualMode = v; calls.push(['visual', v]); },
    setFoliaStageMode: (m) => { state.foliaStageMode = m; calls.push(['stage', m]); },
    setFoliaBackgroundMode: (b) => { state.foliaBackgroundMode = b; calls.push(['bg', b]); },
    reloadFromStorage: async () => { calls.push(['reload']); },
    toast: (m) => { calls.push(['toast', m]); },
  };
  const handler = createTvCompanionHandler({
    getStore: () => ({ getState: () => state, setState: (p) => Object.assign(state, p) }),
    api: {
      saveAccount: async (src, payload) => { state.accounts[src] = payload; return state.accounts; },
      restoreAccount: async (src) => { calls.push(['restore', src]); },
    },
    onRemoteKey: (k) => { calls.push(['rkey', k]); return true; },
    getInputContext: () => ({ active: true, label: '搜索歌曲', placeholder: '输入歌名', value: '' }),
  });

  const ctx = JSON.parse((await handler({ method: 'GET', path: '/api/input-context' })).body);
  assert.equal(ctx.active, true);
  assert.equal(ctx.label, '搜索歌曲');

  const rk = JSON.parse((await handler({ method: 'POST', path: '/api/remote-key', body: JSON.stringify({ key: 'down' }) })).body);
  assert.equal(rk.ok, true);
  assert.equal(rk.handled, true);

  const flGet = JSON.parse((await handler({ method: 'GET', path: '/api/folia' })).body);
  assert.equal(flGet.stages.length, 19);
  assert.equal(flGet.backgrounds.length, 6);

  const flPost = JSON.parse((await handler({ method: 'POST', path: '/api/folia', body: JSON.stringify({ stageMode: 'hanabi', backgroundMode: 'sora' }) })).body);
  assert.equal(flPost.stageMode, 'hanabi');
  assert.equal(flPost.backgroundMode, 'sora');

  const ckPost = JSON.parse((await handler({ method: 'POST', path: '/api/account/cookie', body: JSON.stringify({ sourceId: 'netease', cookie: 'MUSIC_U=demo' }) })).body);
  assert.equal(ckPost.ok, true);
  assert.ok(calls.some((c) => c[0] === 'restore' && c[1] === 'netease'));
});

test('TvCompanionServer serves 4-tab inline web UI with virtual remote, Folia 19, addons, and cookie sync', () => {
  const java = fs.readFileSync(path.join(ROOT, 'android/app/src/main/java/com/coda/studio/android/TvCompanionServer.java'), 'utf8');
  assert.ok(java.includes('/api/remote-key'));
  assert.ok(java.includes('/api/folia'));
  assert.ok(java.includes('/api/account/cookie'));
  assert.ok(java.includes('/api/input-context'));
  assert.ok(java.includes('pane-acct'));
  assert.ok(java.includes('pane-input'));
  assert.ok(java.includes('pane-play'));
  assert.ok(java.includes('pane-set'));
});
