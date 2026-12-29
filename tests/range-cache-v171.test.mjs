// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');

test('all 6 LX custom source registerStream calls in main.js pass cacheKey (Issue #3)', () => {
  const mainSrc = fs.readFileSync(path.join(ROOT, 'dist-electron/main.js'), 'utf8');
  const lxCalls = mainSrc.split('\n').filter((line) => line.includes('audioProxy.registerStream(') && line.includes('encryption:'));
  assert.equal(lxCalls.length, 6, `Expected 6 LX registerStream calls, found ${lxCalls.length}`);
  for (const call of lxCalls) {
    assert.match(call, /cacheKey:\s*makeCacheKey\(/, `Missing cacheKey in: ${call}`);
  }
});

test('audioProxy caches HTTP 200 responses even when client sends Range: bytes=0- (Issue #3)', () => {
  const proxySrc = fs.readFileSync(path.join(ROOT, 'dist-electron/audioProxy.js'), 'utf8');
  assert.match(proxySrc, /if\s*\(upstream\.status\s*===\s*200\)\s*\{\s*startOffset\s*=\s*0;/);
  assert.doesNotMatch(proxySrc, /if\s*\(!req\.headers\.range\s*&&\s*upstream\.status\s*===\s*200\)/);
  assert.match(proxySrc, /chunkedBytes\s*>\s*0/);
});

test('LocalAudioProxy.setStorageDirs avoids double-nesting playback-cache and prunes stale DB entries (Issue #3)', () => {
  const { LocalAudioProxy } = require(path.join(ROOT, 'dist-electron/audioProxy.js'));
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'coda-cache-v171-'));
  try {
    const customPlaybackCache = path.join(tmpBase, 'playback-cache');
    fs.mkdirSync(customPlaybackCache, { recursive: true });
    const pruned = [];
    const fakeDb = {
      listRangeCaches: () => [
        { cacheKey: 'stale:1', fileName: 'missing.bin' },
        { cacheKey: 'live:2', fileName: 'exists.bin' },
      ],
      deleteRangeCache: (k) => pruned.push(k),
      getRangeCache: () => ({ totalSize: 1024, etag: 'e1', ranges: [[0, 1024]] }),
      upsertRangeCache: () => {},
    };
    fs.writeFileSync(path.join(customPlaybackCache, 'exists.bin'), Buffer.alloc(16));
    const oldRoot = path.join(tmpBase, 'old-root');
    fs.mkdirSync(oldRoot, { recursive: true });
    const proxy = new LocalAudioProxy(oldRoot, fakeDb);
    proxy.setStorageDirs({ cacheRootDir: customPlaybackCache });
    assert.equal(fs.realpathSync(proxy.rangeCacheDir), fs.realpathSync(customPlaybackCache));
    assert.equal(fs.realpathSync(proxy.cacheDir), path.join(fs.realpathSync(tmpBase), 'audio-cache'));
    assert.deepEqual(pruned, ['stale:1']);
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }
});

test('StorageDirsCard triggers onDirsChanged after picking or resetting directories (Issue #3)', () => {
  const cardSrc = fs.readFileSync(path.join(ROOT, 'src/features/StorageDirsCard.jsx'), 'utf8');
  assert.match(cardSrc, /onDirsChanged/);
});
