// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  AndroidLXRuntime,
  normalizeStats,
  parseLXRepositoryAndroid,
} from '../src/platform/androidCore/lxRuntimeAndroid.js';
import { AndroidPluginHost } from '../src/platform/androidCore/pluginHostAndroid.js';
import { AndroidStorageStore } from '../src/platform/androidCore/storageStore.js';
import { syncWithLanPeer } from '../src/platform/androidCore/lanSyncAndroid.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function createMemoryLxStore(initial = { scripts: {}, state: {} }) {
  let lx = structuredClone(initial);
  return {
    getLxRaw: async () => lx,
    saveLxRaw: async (v) => { lx = structuredClone(v); },
    dump: () => lx,
  };
}

function createMemoryPluginStore() {
  let plugins = {};
  return {
    getPluginsRaw: async () => plugins,
    savePluginsRaw: async (v) => { plugins = v; },
  };
}

test('AndroidLXRuntime emits Electron-parity DTOs (platforms, loaded, normalized stats) and migrates legacy { ok, fail, avgMs }', async () => {
  const store = createMemoryLxStore({
    scripts: {
      legacy_1: {
        filename: 'legacy.js',
        name: 'LegacySrc',
        code: `
          // @name LegacySrc
          // @author Tester
          lx.on('request', () => ({ data: { url: 'https://cdn.example/legacy.flac' } }));
          lx.send('inited', { sources: { wy: { type: 'music', actions: ['musicUrl'], qualitys: ['flac', '320k'] }, qsvip: { type: 'music', actions: ['musicUrl'], qualitys: ['320k'] } } });
        `,
      },
      disabled_1: {
        filename: 'disabled.js',
        name: 'DisabledSrc',
        code: `
          // @name DisabledSrc
          lx.on('request', () => 'https://cdn.example/off.mp3');
          lx.send('inited', { sources: { tx: { type: 'music', actions: ['musicUrl'], qualitys: ['320k'] } } });
        `,
      },
      broken_1: {
        filename: 'broken.js',
        name: 'BrokenSrc',
        code: `throw new Error('boom');`,
      },
    },
    state: {
      legacy_1: { enabled: true, order: 0, stats: { ok: 3, fail: 1, avgMs: 420 } },
      disabled_1: { enabled: false, order: 1, stats: null },
      broken_1: { enabled: true, order: 2 },
    },
  });

  const lx = new AndroidLXRuntime(store);
  await lx.init();
  const list = lx.listSources();
  assert.equal(list.length, 3);

  const legacy = list.find((s) => s.id === 'legacy_1');
  assert.ok(legacy.platforms && typeof legacy.platforms === 'object');
  assert.deepEqual(Object.keys(legacy.platforms).sort(), ['qs', 'wy']);
  assert.deepEqual(legacy.platforms, legacy.supportedSources);
  assert.equal(legacy.loaded, true);
  assert.equal(legacy.stats.successCount, 3);
  assert.equal(legacy.stats.failCount, 1);
  assert.equal(legacy.stats.avgLatencyMs, 420);

  const disabled = list.find((s) => s.id === 'disabled_1');
  assert.deepEqual(disabled.platforms, {});
  assert.equal(disabled.loaded, false);
  assert.equal(disabled.stats.successCount, 0);

  const broken = list.find((s) => s.id === 'broken_1');
  assert.deepEqual(broken.platforms, {});
  assert.equal(broken.loaded, false);
  assert.ok(broken.error);

  // Calling Object.keys(s.platforms) on every item must never throw (fixes ReactBoundary [b327f940])
  for (const s of list) {
    assert.doesNotThrow(() => Object.keys(s.platforms));
    assert.equal(typeof s.stats.successCount, 'number');
    assert.equal(typeof s.stats.failCount, 'number');
    assert.equal(typeof s.stats.avgLatencyMs, 'number');
  }

  // Object URL response & qsvip alias resolution + stats update & persist
  const hit = await lx.resolveAudio({ source: 'qishui', id: 'qs1', title: 'Song' }, 'exhigh');
  assert.equal(hit.rawUrl, 'https://cdn.example/legacy.flac');
  const after = lx.listSources().find((s) => s.id === 'legacy_1');
  assert.equal(after.stats.successCount, 4);
  assert.equal(after.stats.lastFailureReason, undefined);
  assert.equal(normalizeStats(undefined).successCount, 0);

  // smartSort and clearStats use normalized stats
  await lx.smartSort();
  await lx.clearStats();
  const cleared = lx.listSources().find((s) => s.id === 'legacy_1');
  assert.equal(cleared.stats.successCount, 0);
  assert.equal(cleared.stats.failCount, 0);
  assert.equal(cleared.stats.avgLatencyMs, 0);
});

test('parseLXRepositoryAndroid parses HTML, Markdown, and JSON indexes and always returns mirrors array', () => {
  const html = `
    <h2>主力音源</h2>
    <a href="https://raw.githubusercontent.com/user/repo/main/src.js">raw</a>
    <a href="https://cdn.jsdelivr.net/gh/user/repo@main/src.js">mirror</a>
  `;
  const fromHtml = parseLXRepositoryAndroid(html, 'https://awaw.cc/post/lx-music-source');
  assert.equal(fromHtml.length, 2);
  for (const item of fromHtml) {
    assert.ok(Array.isArray(item.mirrors), 'mirrors must always be an array');
    assert.equal(typeof item.url, 'string');
    assert.equal(typeof item.name, 'string');
  }

  const md = `
## MirrorTest
[orig](https://raw.githubusercontent.com/foo/bar/main/music.js)
[fast](https://ghproxy.net/https://raw.githubusercontent.com/foo/bar/main/music.js)
`;
  const fromMd = parseLXRepositoryAndroid(md, 'https://example.com/README.md');
  assert.equal(fromMd.length, 1);
  assert.equal(fromMd[0].url, 'https://raw.githubusercontent.com/foo/bar/main/music.js');
  assert.deepEqual(fromMd[0].mirrors, ['https://ghproxy.net/https://raw.githubusercontent.com/foo/bar/main/music.js']);

  const json = JSON.stringify([{ name: 'JsonSrc', url: 'https://example.com/a.js' }]);
  const fromJson = parseLXRepositoryAndroid(json, 'https://example.com/index.json');
  assert.equal(fromJson.length, 1);
  assert.deepEqual(fromJson[0].mirrors, []);
});

test('AndroidPluginHost supports standard SDK v1 def.capabilities { members, values } and emits loaded flag', async () => {
  const store = createMemoryPluginStore();
  const host = new AndroidPluginHost(store);
  await host.activateRecord('sdk-v1', {
    manifest: {
      id: 'sdk-v1',
      name: 'SDK v1 Plugin',
      version: '1.2.3',
      sources: [{ id: 'netease', name: '网易云音乐', shortName: 'WY' }],
    },
    enabled: true,
    code: `
      module.exports = {
        activate(coda) {
          coda.storage.set('k', 'v1');
          coda.secrets.set('tok', 's1');
          coda.sources.register({
            id: 'netease',
            name: '网易云音乐',
            capabilities: {
              'auth@1': {
                qrChannels: [{ id: 'app', label: 'App 扫码' }],
                restoreSession: async (creds) => ({ ok: Boolean(creds), from: coda.storage.get('k') }),
              },
            },
          });
        }
      };
    `,
  });

  const plugins = host.listPlugins();
  assert.equal(plugins.length, 1);
  assert.equal(plugins[0].loaded, true);
  assert.equal(plugins[0].registeredSources[0].id, 'netease');

  const sources = host.listActiveSources();
  assert.equal(sources.length, 1);
  assert.deepEqual(sources[0].capabilities['auth@1'].members, ['restoreSession']);
  assert.deepEqual(sources[0].capabilities['auth@1'].values.qrChannels, [{ id: 'app', label: 'App 扫码' }]);
  assert.equal(host.hasCapability('netease', 'auth@1', 'restoreSession'), true);

  const restored = await host.invoke('netease', 'auth@1', 'restoreSession', [{ token: 'x' }]);
  assert.deepEqual(restored, { ok: true, from: 'v1' });

  await host.setEnabled('sdk-v1', false);
  assert.equal(host.listPlugins()[0].loaded, false);
});

test('AndroidStorageStore.saveAccount returns accounts map and getGithubTokenStatus includes hasToken', async () => {
  const store = new AndroidStorageStore();
  store.loaded = true;
  store.persist = async () => {};

  const afterAdd = await store.saveAccount('netease', { nickname: 'Alice' });
  assert.deepEqual(afterAdd, { netease: { nickname: 'Alice' } });
  const afterDel = await store.saveAccount('netease', null);
  assert.deepEqual(afterDel, {});

  const emptyTok = await store.getGithubTokenStatus();
  assert.equal(emptyTok.hasToken, false);
  assert.equal(emptyTok.configured, false);

  store.githubToken = 'ghp_1234567890abcdef';
  const setTok = await store.getGithubTokenStatus();
  assert.equal(setTok.hasToken, true);
  assert.equal(setTok.configured, true);
  assert.equal(setTok.masked, 'ghp_****cdef');
});

test('syncWithLanPeer honors direction (pull vs push)', async () => {
  const origFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), method: init.method || 'GET' });
    const body = String(url).includes('/api/pair')
      ? JSON.stringify({ token: 't1', deviceName: 'PC' })
      : JSON.stringify({ library: { likedTracks: [], localPlaylists: [], playHistory: [] } });
    return {
      ok: true,
      status: 200,
      headers: new Map([['content-type', 'application/json']]),
      text: async () => body,
    };
  };

  try {
    const mockStore = {
      mergeLanBundle: () => ({ addedLiked: 0, addedPlaylists: 0 }),
      persist: async () => {},
      getAll: async () => ({ likedTracks: [], localPlaylists: [], playHistory: [], tombstones: { liked: {}, playlistTracks: {} } }),
    };

    calls.length = 0;
    await syncWithLanPeer({ url: 'http://192.168.1.9:45873', code: '123456', direction: 'pull', store: mockStore });
    assert.deepEqual(calls.map((c) => `${c.method} ${new URL(c.url).pathname}`), [
      'POST /api/pair',
      'GET /api/sync/bundle',
    ]);

    calls.length = 0;
    await syncWithLanPeer({ url: 'http://192.168.1.9:45873', code: '123456', direction: 'push', store: mockStore });
    assert.deepEqual(calls.map((c) => `${c.method} ${new URL(c.url).pathname}`), [
      'POST /api/pair',
      'POST /api/sync/bundle',
    ]);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('Static guards in codaApp.js and androidBridge.js prevent crash regressions', () => {
  const appJs = fs.readFileSync(path.join(ROOT, 'src/legacy/codaApp.js'), 'utf8');
  const bridgeJs = fs.readFileSync(path.join(ROOT, 'src/platform/androidBridge.js'), 'utf8');

  // Defensive guards in codaApp.js
  assert.ok(!appJs.includes('Object.keys(C.platforms)'), 'codaApp.js must not call unguarded Object.keys(C.platforms)');
  assert.ok(appJs.includes('Array.isArray(j.mirrors) && j.mirrors.length > 0'));
  assert.ok(appJs.includes('const _m = (C == null ? void 0 : C.manifest) || {}'));
  assert.ok(appJs.includes('(C == null ? void 0 : C.stats) || {}'));
  assert.ok(appJs.includes('(z == null ? void 0 : z.stats) || {}'));
  assert.ok(appJs.includes('Object.entries(s().platformLikedBySource || {})'));
  assert.ok(appJs.includes('Object.keys(s().platformLikedBySource || {})'));

  // Bridge contract parity
  assert.ok(bridgeJs.includes("discoverLX: (url) => discoverLXAndroid(url, store.githubToken)"));
  assert.ok(bridgeJs.includes("{ quality: 'lossless', title: '无损 FLAC 16bit' }"));
  assert.ok(bridgeJs.includes('eligible: 0'));
  assert.ok(bridgeJs.includes('recognizePCM8k: (pcmArray) => recognizeAudioPCM8kAndroid(pcmArray)'));
  const recogJs = fs.readFileSync(path.join(ROOT, 'src/platform/androidCore/recognitionAndroid.js'), 'utf8');
  assert.ok(recogJs.includes('hits: []'));
  for (const alias of ['listTransferHistory', 'saveTransferHistory', 'deleteTransferHistory', 'relinkMissingFiles', 'onScanProgress', 'onFullscreenChange', 'onLyricsOptions', 'onShortcut']) {
    assert.ok(bridgeJs.includes(`${alias}:`), `androidBridge.js missing alias ${alias}`);
  }
});
