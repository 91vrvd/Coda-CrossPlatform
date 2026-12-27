// SPDX-License-Identifier: AGPL-3.0-or-later
// 四端版本号统一：package.json、Android versionName、src/version.js 必须一致。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { APP_VERSION } from '../src/version.js';

test('Windows / Android version sources stay in lockstep', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const gradle = readFileSync(new URL('../android/app/build.gradle', import.meta.url), 'utf8');
  const versionName = gradle.match(/versionName\s+"([^"]+)"/)?.[1];
  const versionCode = Number(gradle.match(/versionCode\s+(\d+)/)?.[1]);
  const [a = 0, b = 0, c = 0] = APP_VERSION.split('.').map((n) => parseInt(n, 10) || 0);
  assert.equal(pkg.version, APP_VERSION);
  assert.equal(versionName, APP_VERSION);
  assert.equal(versionCode, a * 10000 + b * 100 + c);
});
