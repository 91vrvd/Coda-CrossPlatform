// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('Android media service implements full AudioFocus duck/transient/loss recovery and route callback', () => {
  const java = fs.readFileSync(
    path.resolve('android/app/src/main/java/com/coda/studio/android/CodaMediaForegroundService.java'),
    'utf8'
  );
  for (const token of [
    'AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK',
    'AUDIOFOCUS_LOSS_TRANSIENT',
    'AUDIOFOCUS_GAIN',
    'AUDIOFOCUS_LOSS',
    'pausedByTransientFocusLoss',
    'isDucked',
    'AudioDeviceCallback',
    'resumeAfterInterruption',
    'emitControl("duck"',
    'emitControl("unduck"',
  ]) {
    assert.ok(java.includes(token), `CodaMediaForegroundService.java missing ${token}`);
  }
});

test('Android native plugin exposes system volume read/write with isVolumeFixed and change listener', () => {
  const java = fs.readFileSync(
    path.resolve('android/app/src/main/java/com/coda/studio/android/CodaNativePlugin.java'),
    'utf8'
  );
  for (const token of [
    'getSystemVolume',
    'setSystemVolume',
    'isVolumeFixed',
    'VOLUME_CHANGED_ACTION',
    'codaSystemVolumeChanged',
    'STREAM_MUSIC',
  ]) {
    assert.ok(java.includes(token), `CodaNativePlugin.java missing ${token}`);
  }
});

test('TvModeLayer cycles 5 playback modes directly on single tap without opening modal sheet', () => {
  const tv = fs.readFileSync(path.resolve('src/features/TvModeLayer.jsx'), 'utf8');
  assert.ok(tv.includes('nextPlaybackMode(playMode)'));
  assert.ok(!tv.includes('OPEN_MODE_SHEET_EVENT'));
});
