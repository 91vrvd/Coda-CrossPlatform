// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { computeListeningReport } from '../src/features/listeningReportStats.js';
import {
  normalizeAutoPlayMode,
  shouldTriggerAutoPlay,
  AUTO_PLAY_OPTIONS,
} from '../src/features/autoPlayPolicy.js';
import {
  makeCrashFingerprint,
  shouldAutoPromptCrash,
  buildCrossPlatformIssueURL,
  recordPendingCrash,
  consumePendingCrashIfEligible,
  CRASH_DEFAULT_REPO,
} from '../src/features/crashReporter.js';
import {
  buildRoomWebSocketURL,
  parseListenTogetherInvite,
  shouldCorrectDrift,
  compensatedRemotePosition,
  trackToDTO,
  createPacket,
  makeListenTogetherInviteURL,
} from '../src/features/listenTogetherClient.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('listeningReportStats computes All / Local / Cloud durations and filters Top Artists', () => {
  const now = 1_700_000_000_000;
  const playHistory = [
    { playedAt: now - 3600_000, playedSeconds: 180, track: { artists: '周杰伦' } },
    { playedAt: now - 10 * 86400_000, playedSeconds: 120, track: { artists: '林俊杰' } },
  ];
  const importedPlayHistory = {
    netease: {
      entries: [
        { playedAt: now - 7200_000, playedSeconds: 300, playCount: 2, artists: '陈奕迅' },
        { playedAt: now - 40 * 86400_000, playedSeconds: 600, playCount: 4, artists: '王菲' },
      ],
    },
  };

  const all = computeListeningReport({ playHistory, importedPlayHistory, windowKey: 'all', scope: 'all', now });
  assert.equal(all.localMinutes, 5);
  assert.equal(all.cloudMinutes, 15);
  assert.equal(all.totalMinutes, 20);
  assert.equal(all.localPlays, 2);
  assert.equal(all.cloudPlays, 6);
  assert.equal(all.totalPlays, 8);
  assert.equal(all.topArtists[0][0], '王菲');

  const weekLocal = computeListeningReport({ playHistory, importedPlayHistory, windowKey: 'week', scope: 'local', now });
  assert.equal(weekLocal.scopedMinutes, 3);
  assert.equal(weekLocal.scopedPlays, 1);
  assert.deepEqual(weekLocal.topArtists.map((x) => x[0]), ['周杰伦']);

  const monthCloud = computeListeningReport({ playHistory, importedPlayHistory, windowKey: 'month', scope: 'cloud', now });
  assert.equal(monthCloud.scopedMinutes, 5);
  assert.equal(monthCloud.scopedPlays, 2);
  assert.deepEqual(monthCloud.topArtists.map((x) => x[0]), ['陈奕迅']);
});

test('autoPlayPolicy supports 3 modes and legacy boolean migration', () => {
  assert.equal(AUTO_PLAY_OPTIONS.length, 3);
  assert.equal(normalizeAutoPlayMode(undefined, false), 'off');
  assert.equal(normalizeAutoPlayMode(undefined, true), 'everyLaunch');
  assert.equal(normalizeAutoPlayMode('firstLaunch', false), 'firstLaunch');

  assert.equal(shouldTriggerAutoPlay('off', false), false);
  assert.equal(shouldTriggerAutoPlay('firstLaunch', false), true);
  assert.equal(shouldTriggerAutoPlay('firstLaunch', true), false);
  assert.equal(shouldTriggerAutoPlay('everyLaunch', true), true);
});

test('crashReporter deduplicates within 24h, clears pending immediately, and builds CrossPlatform Issue URL', () => {
  const store = createMemoryStorage();
  const now = 1_700_000_000_000;
  const fp = makeCrashFingerprint('UncaughtError', 'TypeError: x is undefined\n  at foo');
  assert.equal(fp.length, 8);

  assert.equal(shouldAutoPromptCrash({ fingerprint: fp, promptDisabled: true, now }), false);
  assert.equal(shouldAutoPromptCrash({ fingerprint: fp, lastFingerprint: fp, lastPromptAt: now - 3600_000, now }), false);
  assert.equal(shouldAutoPromptCrash({ fingerprint: fp, lastFingerprint: fp, lastPromptAt: now - 90_000_000, now }), true);

  const recorded = recordPendingCrash('UncaughtError', new Error('Boom test crash'), { appVersion: '0.3.0', platform: 'Windows' }, store);
  assert.ok(recorded);
  const first = consumePendingCrashIfEligible(now, store);
  assert.ok(first);
  assert.equal(consumePendingCrashIfEligible(now + 1000, store), null);

  // Same fingerprint within 24h must be suppressed
  recordPendingCrash('UncaughtError', new Error('Boom test crash'), { appVersion: '0.3.0', platform: 'Windows' }, store);
  assert.equal(consumePendingCrashIfEligible(now + 60_000, store), null);

  // ResizeObserver noise is ignored
  assert.equal(recordPendingCrash('UncaughtError', 'ResizeObserver loop limit exceeded', {}, store), null);

  const url = buildCrossPlatformIssueURL(first);
  assert.ok(url.includes(`github.com/${CRASH_DEFAULT_REPO}/issues/new`));
  assert.ok(url.includes(first.fingerprint));
});

test('listenTogetherClient matches Apple ListenTogetherPacket schema and sync math', () => {
  assert.equal(buildRoomWebSocketURL('https://relay.example.workers.dev/', '123456'), 'wss://relay.example.workers.dev/room/123456');
  assert.equal(buildRoomWebSocketURL('http://192.168.1.9:8787', 'abc'), 'ws://192.168.1.9:8787/room/abc');

  const invite = makeListenTogetherInviteURL('https://relay.example.workers.dev', '654321');
  const parsed = parseListenTogetherInvite(invite);
  assert.equal(parsed.roomCode, '654321');
  assert.equal(parsed.serverURL, 'https://relay.example.workers.dev');

  assert.equal(shouldCorrectDrift(30, 31.0), false);
  assert.equal(shouldCorrectDrift(30, 31.6), true);

  const comp = compensatedRemotePosition({ position: 30, isPlaying: true, sentAt: 100, nowSec: 103.5, duration: 200 });
  assert.ok(Math.abs(comp - 33.5) < 0.01);

  const dto = trackToDTO({ id: 42, title: '夜曲', artists: '周杰伦', album: '十一月的萧邦', duration: 226, source: 'netease' });
  const pkt = createPacket({ kind: 'state', sender: 'Win', roomCode: '654321', track: dto, isPlaying: true, position: 30 });
  assert.deepEqual(Object.keys(pkt).sort(), ['isPlaying', 'kind', 'position', 'roomCode', 'sender', 'sentAt', 'track']);
  assert.equal(pkt.track.durationMS, 226000);
});

test('androidBridge implements pickWallpaperFile instead of dead null stub', () => {
  const src = fs.readFileSync(new URL('../src/platform/androidBridge.js', import.meta.url), 'utf8');
  assert.ok(!src.includes('pickWallpaperFile: async () => null'));
  assert.ok(src.includes('coda_android_wallpaper_v1'));
  assert.ok(src.includes("input.accept = 'image/*'"));
});
