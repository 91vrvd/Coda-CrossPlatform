// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

test('androidBridge.downloadTrack builds full track DTO and persists sanitized downloadedTracks (Issue #7)', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/platform/androidBridge.js'), 'utf8');
  assert.match(src, /resolved\?\.url\s*\|\|\s*resolved\?\.proxyUrl\s*\|\|\s*resolved\?\.rawUrl/);
  assert.match(src, /fileOrigin:\s*'download'/);
  assert.match(src, /store\.patch\(\{\s*downloadedTracks:\s*nextList\s*\}\)/);
  assert.match(src, /status:\s*'done',\s*percent:\s*100/);
  assert.match(src, /return\s*\{\s*ok:\s*true,\s*filePath:\s*res\.filePath,\s*track:\s*updatedTrack\s*\}/);
});

test('androidBridge.streamWallpaperPath returns { url, kind } matching renderer contract', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/platform/androidBridge.js'), 'utf8');
  assert.match(src, /streamWallpaperPath:[\s\S]{0,600}return\s*\{\s*url,\s*kind:/);
});

test('codaApp.js guards downloadedTracks and NowPlayingOverlay .id accesses against undefined entries (Issue #7)', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/legacy/codaApp.js'), 'utf8');
  // Download handler validates dlTrack before mutating downloadedTracks
  assert.match(src, /const R = \[dlTrack, \.\.\._codaValidIdArr\(s\(\)\.downloadedTracks\)/);
  // NowPlayingOverlay guards Se.some on downloadedTracks
  assert.match(src, /Se\.some\(\(Me\)\s*=>\s*Me\s*&&\s*Me\.id\s*!=\s*null\s*&&\s*Me\.id\s*===\s*m\.id/);
  // Comments safely read z.user?.avatarUrl / z.user?.nickname
  assert.match(src, /_u\.avatarUrl/);
  assert.match(src, /_u2\.nickname/);
  // Hydration helper filters null/missing-id records
  assert.match(src, /const _codaValidIdArr = /);
});
