// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createTvCompanionHandler } from '../src/features/tvCompanionHandler.js';

const ROOT = path.resolve(import.meta.dirname, '..');

test('renderer shortcut defaults disable media key hijacking and SMTC uses live getPosition (Issue #4)', () => {
  const codaSrc = fs.readFileSync(path.join(ROOT, 'src/legacy/codaApp.js'), 'utf8');
  assert.match(codaSrc, /\{\s*enabled:\s*true,\s*media:\s*false,\s*global:/);
  assert.match(codaSrc, /getPosition/);
  const smSrc = fs.readFileSync(path.join(ROOT, 'dist-electron/shortcutManager.js'), 'utf8');
  assert.match(smSrc, /mediaDefaultMigratedV171/);
});

test('tvSpatialNav includes Coda modal selectors and TvModeLayer uses refined element-native focus rings (Issue #5/#8)', () => {
  const navSrc = fs.readFileSync(path.join(ROOT, 'src/features/tvSpatialNav.js'), 'utf8');
  assert.match(navSrc, /\.modal-backdrop/);
  assert.match(navSrc, /\.modal-sheet/);
  assert.match(navSrc, /\.fluid-overlay/);
  const tvLayer = fs.readFileSync(path.join(ROOT, 'src/features/TvModeLayer.jsx'), 'utf8');
  assert.match(tvLayer, /startTvCompanion/);
  assert.doesNotMatch(tvLayer, /coda-tv-beacon/);
  const tvCss = fs.readFileSync(path.join(ROOT, 'src/styles/android-tv.css'), 'utf8');
  assert.match(tvCss, /body\.platform-tv \.coda-tv-focused/);
  assert.doesNotMatch(tvCss, /coda-tv-beacon/);
});

test('createTvCompanionHandler supports state, control, search, input, lx import & addons RPC (Issue #5)', async () => {
  const actions = [];
  let state = {
    playMode: 'sequence',
    isPlaying: false,
    currentTime: 42,
    duration: 210,
    volume: 0.7,
    currentTrack: { id: '1', source: 'netease', title: 'Test Song', artists: 'Tester', album: 'Album' },
    queue: [{ id: '1', source: 'netease', title: 'Test Song', artists: 'Tester' }],
    queueIndex: 0,
    activeSources: [
      { id: 'netease', capabilities: { 'search@1': { members: ['searchSongs'] } } },
    ],
    lxSources: [],
    plugins: [],
    togglePlay: () => { actions.push('togglePlay'); state.isPlaying = !state.isPlaying; },
    nextTrack: () => actions.push('nextTrack'),
    prevTrack: () => actions.push('prevTrack'),
    setPlayMode: (m) => { actions.push(`mode:${m}`); state.playMode = m; },
    setVolume: (v) => { actions.push(`vol:${v}`); state.volume = v; },
    refreshPluginsAndLX: async () => actions.push('refresh'),
    toast: (msg) => actions.push(`toast:${msg}`),
  };
  const fakeApi = {
    invokePlugin: async () => ({ items: [{ id: '99', title: 'Found', artists: ['Artist'], album: 'LP', durationMs: 180000 }] }),
    listLXSources: async () => [{ id: 'lx1', name: 'Demo LX', enabled: true }],
    listPlugins: async () => ({ plugins: [{ id: 'p1', name: 'Netease' }] }),
    importLXText: async (code, filename) => ({ id: 'lx2', name: filename, size: code.length }),
  };
  let remoteFilled = '';
  const handler = createTvCompanionHandler({
    getStore: () => ({ getState: () => state, setState: (p) => Object.assign(state, p) }),
    api: fakeApi,
    onRemoteText: (t) => { remoteFilled = t; return true; },
    onRemoteSearch: (t) => { actions.push(`search:${t}`); return true; },
  });

  const stRes = await handler({ method: 'GET', path: '/api/state' });
  assert.equal(stRes.status, 200);
  const stBody = JSON.parse(stRes.body);
  assert.equal(stBody.track.title, 'Test Song');

  const ctrlRes = await handler({ method: 'POST', path: '/api/control', body: JSON.stringify({ action: 'playPause' }) });
  assert.equal(ctrlRes.status, 200);
  assert.equal(state.isPlaying, true);

  const searchRes = await handler({ method: 'GET', path: '/api/search', query: 'q=Found' });
  assert.equal(searchRes.status, 200);
  assert.equal(JSON.parse(searchRes.body).items[0].id, '99');

  const inputRes = await handler({ method: 'POST', path: '/api/input', body: JSON.stringify({ text: 'hello tv', mode: 'fill' }) });
  assert.equal(inputRes.status, 200);
  assert.equal(remoteFilled, 'hello tv');

  const lxRes = await handler({
    method: 'POST',
    path: '/api/lx/import-text',
    body: JSON.stringify({ code: 'console.log("ok")', filename: 'demo.js' }),
  });
  assert.equal(lxRes.status, 200);
  assert.ok(actions.includes('refresh'));

  const addonsRes = await handler({ method: 'GET', path: '/api/addons' });
  assert.equal(addonsRes.status, 200);
  assert.equal(JSON.parse(addonsRes.body).lxSources.length, 1);

  const badRes = await handler({ method: 'GET', path: '/api/nope' });
  assert.equal(badRes.status, 404);
});
