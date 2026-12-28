// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const shortcuts = require('../dist-electron/shortcuts.js');
const { AppStorage } = require('../dist-electron/storage.js');
const { LocalAudioProxy } = require('../dist-electron/audioProxy.js');

test('shortcuts.defaults disables global media key hijacking by default (Issue #4)', () => {
  const cfg = shortcuts.defaults();
  assert.equal(cfg.enabled, true);
  assert.equal(cfg.media, false);
});

test('AppStorage and LocalAudioProxy support custom cacheDir and downloadsDir with safe fallback (Issue #3)', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'coda-storage-test-'));
  try {
    const store = new AppStorage(tmp, null);
    assert.equal(store.getAll().settings.customCacheDir, '');
    assert.equal(store.getAll().settings.customDownloadDir, '');
    assert.equal(store.getResolvedDownloadsDir(), path.join(tmp, 'downloads'));

    const customCache = path.join(tmp, 'my-cache');
    const customDownloads = path.join(tmp, 'my-downloads');
    store.patch({ settings: { ...store.getAll().settings, customCacheDir: customCache, customDownloadDir: customDownloads } });
    assert.equal(store.getResolvedCacheDir(), customCache);
    assert.equal(store.getResolvedDownloadsDir(), customDownloads);

    const proxy = new LocalAudioProxy(tmp, null);
    const updated = proxy.setStorageDirs({ cacheRootDir: customCache, downloadsDir: customDownloads });
    assert.equal(updated.cacheDir, path.join(customCache, 'audio-cache'));
    assert.equal(updated.rangeCacheDir, path.join(customCache, 'playback-cache'));
    assert.equal(updated.downloadsDir, customDownloads);
    assert.ok(fs.existsSync(updated.cacheDir));
    assert.ok(fs.existsSync(updated.rangeCacheDir));
    assert.ok(fs.existsSync(updated.downloadsDir));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('SMTC preload exposes storage dir IPC helpers', () => {
  const preload = fs.readFileSync(path.resolve('dist-electron/preload.js'), 'utf8');
  for (const fn of ['getStorageDirs', 'setStorageDirs', 'pickStorageDir', 'openStorageDir', 'resetStorageDirs']) {
    assert.ok(preload.includes(fn), `preload.js should expose ${fn}`);
  }
});
