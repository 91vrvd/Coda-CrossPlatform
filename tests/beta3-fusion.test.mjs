// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const cjsMatch = require(path.join(root, 'dist-electron/trackMatch.js'));
import * as esmMatch from '../src/platform/androidCore/trackMatchShared.js';
import { AndroidPluginHost } from '../src/platform/androidCore/pluginHostAndroid.js';
import { AndroidLXRuntime } from '../src/platform/androidCore/lxRuntimeAndroid.js';
import { createAndroidAudioResolver } from '../src/platform/androidBridge.js';

function createMemoryStore() {
  let plugins = {};
  let lx = { scripts: {}, state: {} };
  return {
    getPluginsRaw: async () => plugins,
    savePluginsRaw: async (v) => { plugins = v; },
    getLxRaw: async () => lx,
    saveLxRaw: async (v) => { lx = v; },
  };
}

for (const [label, mod] of [['dist-electron/trackMatch.js (CJS)', cjsMatch], ['trackMatchShared.js (ESM)', esmMatch]]) {
  test(`${label}: cross-script alt-title exact boundary (2000ms vs 2001ms)`, () => {
    const src = {
      id: '1',
      title: 'Northern Lantern',
      artists: 'IU (아이유)',
      album: 'Night Walk',
      durationMs: 210000,
    };
    const passCand = {
      id: 'k1',
      title: '북쪽 등불',
      artists: '아이유',
      album: 'Night Walk',
      durationMs: 212000, // exact 2000ms diff
    };
    const failCand = { ...passCand, durationMs: 212001 }; // 2001ms diff

    assert.equal(mod.matchTrack(src, [passCand])?.id, 'k1');
    assert.equal(mod.matchTrack(src, [failCand]), undefined);
  });

  test(`${label}: rejects same-script diff title, missing album, version/episode mismatch, ISRC conflict, and ambiguous candidates`, () => {
    const base = {
      id: '1',
      title: 'Northern Lantern',
      artists: 'Sora',
      album: 'Winter EP',
      durationMs: 200000,
      isrc: 'KRA012345678',
    };

    // Same script (both latin) with different title
    assert.equal(mod.matchTrack(base, [{ id: 'a', title: 'Southern Lantern', artists: 'Sora', album: 'Winter EP', durationMs: 200000 }]), undefined);
    // Missing album
    assert.equal(mod.matchTrack(base, [{ id: 'b', title: '북쪽 등불', artists: 'Sora', album: '', durationMs: 200000 }]), undefined);
    // Live / Remix / Remaster / Instrumental / Duet / Episode mismatch
    for (const badTitle of ['북쪽 등불 (Live)', '북쪽 등불 Remix', '북쪽 등불 Remastered', '북쪽 등불 (Instrumental)', '북쪽 등불 Duet', '북쪽 등불 EP.2']) {
      assert.equal(mod.matchTrack(base, [{ id: 'c', title: badTitle, artists: 'Sora', album: 'Winter EP', durationMs: 200000 }]), undefined, `Should reject ${badTitle}`);
    }
    // ISRC conflict
    assert.equal(mod.matchTrack(base, [{ id: 'd', title: '북쪽 등불', artists: 'Sora', album: 'Winter EP', durationMs: 200000, isrc: 'USZZZ9999999' }]), undefined);
    // Ambiguous (2 valid candidates on same platform)
    const two = [
      { id: 'e1', title: '북쪽 등불', artists: 'Sora', album: 'Winter EP', durationMs: 200000 },
      { id: 'e2', title: '북쪽의 등불', artists: 'Sora', album: 'Winter EP', durationMs: 200500 },
    ];
    assert.equal(mod.matchTrack(base, two), undefined);
  });

  test(`${label}: buildArtistAlbumFallbackQuery returns non-empty only with artist and album`, () => {
    assert.equal(mod.buildArtistAlbumFallbackQuery({ title: 'Northern Lantern', artists: 'Sora', album: 'Winter EP' }), 'Sora Winter EP');
    assert.equal(mod.buildArtistAlbumFallbackQuery({ title: 'Northern Lantern', artists: 'Sora', album: '' }), '');
    assert.equal(mod.buildArtistAlbumFallbackQuery({ title: 'Northern Lantern', artists: '本地音乐', album: 'Winter EP' }), '');
  });
}

test('AndroidPluginHost returns { plugins, sources, bundledAvailable } shape contract & capability routing', async () => {
  const store = createMemoryStore();
  const host = new AndroidPluginHost(store);
  await host.activateRecord('demo-pkg', {
    manifest: {
      id: 'demo-pkg',
      name: 'Demo Source',
      version: '1.0.0',
      sources: [{ id: 'demo', name: 'Demo', shortName: 'DM' }],
    },
    enabled: true,
    code: `
      module.exports = {
        activate(coda) {
          coda.sources.register({
            id: 'demo',
            name: 'Demo',
            'search@1': { searchSongs: async (q) => ({ items: [{ id: 's1', title: q }] }) },
            'playback.audio@1': { getAudioSource: async (song, q) => ({ url: 'https://cdn.example/' + song.id + '.flac', quality: q }) },
          });
        }
      };
    `,
  });

  const plugins = host.listPlugins();
  const sources = host.listActiveSources();
  assert.equal(plugins.length, 1);
  assert.equal(sources.length, 1);
  assert.equal(sources[0].id, 'demo');
  assert.equal(host.hasCapability('demo', 'search@1', 'searchSongs'), true);
  assert.equal(host.hasCapability('demo', 'playback.audio@1', 'getAudioSource'), true);
  assert.equal(host.hasCapability('demo', 'track', 'stream'), false);

  const search = await host.invoke('demo', 'search@1', 'searchSongs', ['hello', 5, 0]);
  assert.equal(search.items[0].title, 'hello');
  const stream = await host.invoke('demo', 'playback.audio@1', 'getAudioSource', [{ id: '42' }, 'lossless']);
  assert.equal(stream.url, 'https://cdn.example/42.flac');

  // Disabling removes from active sources
  await host.setEnabled('demo-pkg', false);
  assert.equal(host.listActiveSources().length, 0);
  assert.equal(host.hasCapability('demo', 'playback.audio@1', 'getAudioSource'), false);
});

test('AndroidLXRuntime honors scriptId pin and excludeScriptIds and emits stable providerKey', async () => {
  const store = createMemoryStore();
  const lx = new AndroidLXRuntime(store);
  await lx.importScriptText(`
    // @name SourceA
    // @author Test
    lx.on('request', ({ source }) => source === 'wy' ? 'https://a.example/song.flac' : null);
    lx.send('inited', { sources: { wy: { actions: ['musicUrl'] } } });
  `, 'a.js');
  await lx.importScriptText(`
    // @name SourceB
    // @author Test
    lx.on('request', ({ source }) => source === 'wy' ? 'https://b.example/song.flac' : null);
    lx.send('inited', { sources: { wy: { actions: ['musicUrl'] } } });
  `, 'b.js');

  const list = lx.listSources();
  assert.equal(list.length, 2);
  const srcA = list.find((s) => s.name === 'SourceA');
  const srcB = list.find((s) => s.name === 'SourceB');

  const pinnedB = await lx.resolveAudio({ source: 'netease', id: '1', title: 'Song' }, 'lossless', { scriptId: srcB.id });
  assert.equal(pinnedB.providerKey, `lx:${srcB.id}`);
  assert.equal(pinnedB.rawUrl, 'https://b.example/song.flac');

  const exclA = await lx.resolveAudio({ source: 'netease', id: '1', title: 'Song' }, 'lossless', { excludeScriptIds: [srcA.id] });
  assert.equal(exclA.providerKey, `lx:${srcB.id}`);

  const bothExcl = await lx.resolveAudio({ source: 'netease', id: '1', title: 'Song' }, 'lossless', { excludeScriptIds: [srcA.id, srcB.id] });
  assert.equal(bothExcl, null);
});

test('Static contract check: codaApp.js & androidBridge.js wire play/pause/toggle/seek/prev/next, audioSourceMode, recovery & bypassCache', () => {
  const appJs = fs.readFileSync(path.join(root, 'src/legacy/codaApp.js'), 'utf8');
  const bridgeJs = fs.readFileSync(path.join(root, 'src/platform/androidBridge.js'), 'utf8');
  const mainJs = fs.readFileSync(path.join(root, 'dist-electron/main.js'), 'utf8');

  // Lock screen control actions
  for (const act of ['"play"', '"pause"', '"toggle"', '"togglePlay"', '"seek"', '"next"', '"prev"']) {
    assert.ok(appJs.includes(`Z === ${act}`), `codaApp.js onControl missing ${act}`);
  }
  // Global source mode & recovery guards
  assert.ok(appJs.includes('audioSourceMode: "auto"'));
  assert.ok(appJs.includes('setAudioSourceMode:'));
  assert.ok(appJs.includes('bypassCache: true, isRecovery: true'));
  assert.ok(appJs.includes('if (r !== pt || !Ye) return;'));
  // Android bridge listPlugins returns object shape
  assert.ok(bridgeJs.includes('sources: pluginHost.listActiveSources()'));
  assert.ok(bridgeJs.includes('bundledAvailable: false'));
  assert.ok(bridgeJs.includes('buildArtistAlbumFallbackQuery'));
  // Electron main.js uses buildArtistAlbumFallbackQuery & bypassCache & strict lock
  assert.ok(mainJs.includes('buildArtistAlbumFallbackQuery'));
  assert.ok(mainJs.includes('audioSourceMode'));
  assert.ok(mainJs.includes('bypassCache'));
  assert.ok(mainJs.includes('已锁定此音源，未自动切换'));
});

test('Playback state machine simulation: rapid 3-skip out-of-order + pause-while-loading + expired-URL recovery', async () => {
  let gen = 0;
  let wantPlay = false;
  let currentTrack = null;
  let history = [];
  let loadedUrl = null;
  let currentTime = 0;
  const resolveCalls = [];

  async function playTrack(track, resolver, opts = {}) {
    const myGen = ++gen;
    wantPlay = true;
    currentTrack = track;
    if (!opts.isRecovery) history.push(track.id);
    resolveCalls.push({ id: track.id, opts });
    const res = await resolver(track, opts);
    if (myGen !== gen || !wantPlay) return false;
    loadedUrl = res.proxyUrl;
    currentTime = opts.startAtSec || 0;
    return true;
  }

  function pause() {
    ++gen;
    wantPlay = false;
  }

  // 1) 3 rapid skips with out-of-order responses -> only Track 3 applies!
  const p1 = playTrack({ id: 'T1' }, () => new Promise((r) => setTimeout(() => r({ proxyUrl: 'http://p/1' }), 60)));
  const p2 = playTrack({ id: 'T2' }, () => new Promise((r) => setTimeout(() => r({ proxyUrl: 'http://p/2' }), 40)));
  const p3 = playTrack({ id: 'T3' }, () => new Promise((r) => setTimeout(() => r({ proxyUrl: 'http://p/3' }), 10)));
  const results = await Promise.all([p1, p2, p3]);
  assert.deepEqual(results, [false, false, true]);
  assert.equal(loadedUrl, 'http://p/3');

  // 2) Pause while loading cancels in-flight start
  const p4 = playTrack({ id: 'T4' }, () => new Promise((r) => setTimeout(() => r({ proxyUrl: 'http://p/4' }), 30)));
  pause();
  assert.equal(await p4, false);
  assert.equal(loadedUrl, 'http://p/3');

  // 3) Expired-URL recovery refreshes with bypassCache: true, resumes timestamp, no duplicate history
  const historyBefore = history.length;
  const okRec = await playTrack({ id: 'T3' }, async () => ({ proxyUrl: 'http://p/3-fresh' }), {
    startAtSec: 73.5,
    bypassCache: true,
    isRecovery: true,
  });
  assert.equal(okRec, true);
  assert.equal(loadedUrl, 'http://p/3-fresh');
  assert.equal(currentTime, 73.5);
  assert.equal(history.length, historyBefore);
});

test('Real createAndroidAudioResolver: global modes, strict manual locks, excludeProviders & cross-platform artist+album fallback', async () => {
  const store = createMemoryStore();
  const pluginHost = new AndroidPluginHost(store);
  const lxRuntime = new AndroidLXRuntime(store);

  const searchCalls = [];
  await pluginHost.activateRecord('multi', {
    manifest: {
      id: 'multi',
      name: 'Multi Platform',
      version: '1.0.0',
      sources: [
        { id: 'netease', name: 'NetEase', shortName: 'WY' },
        { id: 'qq', name: 'QQ Music', shortName: 'QQ' },
      ],
    },
    enabled: true,
    code: `
      module.exports = {
        activate(coda) {
          coda.sources.register({
            id: 'netease',
            name: 'NetEase',
            'playback.audio@1': {
              getAudioSource: async (song) => song.id === 'direct-ok'
                ? { url: 'https://wy.example/direct.flac', quality: 'lossless' }
                : null,
            },
          });
          coda.sources.register({
            id: 'qq',
            name: 'QQ Music',
            'search@1': {
              searchSongs: async (q) => {
                globalThis.__recordSearch?.(q);
                if (q === 'IU (아이유) Winter EP') {
                  return {
                    items: [{
                      id: 'qq-alt-1',
                      title: '북쪽 등불',
                      artists: [{ name: '아이유' }],
                      album: { name: 'Winter EP' },
                      durationMs: 211500,
                    }],
                  };
                }
                return { items: [] };
              },
            },
            'playback.audio@1': {
              getAudioSource: async () => null,
            },
          });
        }
      };
    `,
  });
  globalThis.__recordSearch = (q) => searchCalls.push(q);

  await lxRuntime.importScriptText(`
    // @name LX_WY_QQ
    // @author Test
    lx.on('request', ({ source, info }) => {
      if (source === 'wy' && info.musicInfo.id === 'direct-ok') return 'https://lx.example/wy-direct.flac';
      if (source === 'wy' && info.musicInfo.id === 'lx-only') return 'https://lx.example/wy-lx.flac';
      if (source === 'tx' && info.musicInfo.id === 'qq-alt-1') return 'https://lx.example/qq-alt.flac';
      return null;
    });
    lx.send('inited', { sources: { wy: { actions: ['musicUrl'] }, tx: { actions: ['musicUrl'] } } });
  `, 'wy_qq.js');
  const lxId = lxRuntime.listSources()[0].id;

  const resolve = createAndroidAudioResolver({
    pluginHost,
    lxRuntime,
    proxyStreamUrl: async (raw) => `http://127.0.0.1:9999/proxy?u=${encodeURIComponent(raw)}`,
  });

  // 1. globalMode 'custom' prefers LX before primary plugin
  const customHit = await resolve(
    { source: 'netease', id: 'direct-ok', title: 'Song' },
    'lossless',
    { audioSourceMode: 'custom' },
  );
  assert.equal(customHit.providerKey, `lx:${lxId}`);
  assert.equal(customHit.rawUrl, 'https://lx.example/wy-direct.flac');

  // 2. globalMode 'auto' tries primary plugin first
  const autoPrimary = await resolve(
    { source: 'netease', id: 'direct-ok', title: 'Song' },
    'lossless',
    { audioSourceMode: 'auto' },
  );
  assert.equal(autoPrimary.providerKey, 'plugin:netease');

  // 3. globalMode 'official' skips LX even when primary plugin returns null
  await assert.rejects(
    () => resolve({ source: 'netease', id: 'lx-only', title: 'Song' }, 'lossless', { audioSourceMode: 'official' }),
    /未能获取到可用播放地址/,
  );

  // 4. Manual locks throw instead of silently switching providers
  await assert.rejects(
    () => resolve({ source: 'netease', id: 'lx-only', title: 'Song' }, 'lossless', { preferredMode: 'plugin' }),
    /已锁定官方直连/,
  );
  await assert.rejects(
    () => resolve({ source: 'netease', id: 'direct-ok', title: 'Song' }, 'lossless', { preferredMode: 'lx:nonexistent' }),
    /已锁定此音源/,
  );
  await assert.rejects(
    () => resolve({ source: 'netease', id: 'direct-ok', title: 'Song' }, 'lossless', { preferredMode: 'platform:qq' }),
    /已锁定此平台/,
  );

  // 5. excludeProviders skips excluded primary plugin and falls back to LX
  const exclHit = await resolve(
    { source: 'netease', id: 'direct-ok', title: 'Song' },
    'lossless',
    { excludeProviders: ['plugin:netease'] },
  );
  assert.equal(exclHit.providerKey, `lx:${lxId}`);

  // 6. Cross-platform artist+album fallback runs ONLY after normal query misses,
  // matches Northern Lantern -> 북쪽 등불, AND resolves LX with source='qq' (tx)!
  searchCalls.length = 0;
  const altHit = await resolve(
    {
      source: 'netease',
      id: 'missing-on-wy',
      title: 'Northern Lantern',
      artists: 'IU (아이유)',
      album: 'Winter EP',
      durationMs: 210000,
    },
    'lossless',
    { audioSourceMode: 'auto' },
  );
  assert.deepEqual(searchCalls, ['Northern Lantern IU (아이유)', 'IU (아이유) Winter EP']);
  assert.equal(altHit.rawUrl, 'https://lx.example/qq-alt.flac');
  assert.equal(altHit.providerKey, `lx:${lxId}`);

  delete globalThis.__recordSearch;
});
