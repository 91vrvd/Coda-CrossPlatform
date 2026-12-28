// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPlatformSyncCapability,
  computeBackoffMs,
  isAuthFailureMessage,
  canSubmitOutboxItem,
  enqueueOutboxItem,
} from '../src/features/cloudSyncQueue.js';
import {
  computeListeningReport,
  deduplicateCrossSourceEvents,
  exportListeningHistoryCSV,
  encodeListeningBackupV2,
  decodeListeningBackupV2,
} from '../src/features/listeningReportStats.js';

test('cloudSyncQueue honestly distinguishes platform capabilities', () => {
  assert.equal(getPlatformSyncCapability('netease').uploadsPlaybackLog, true);
  assert.equal(getPlatformSyncCapability('kugou').uploadsPlaybackLog, true);
  assert.equal(getPlatformSyncCapability('bodian').uploadsPlaybackLog, false);
  assert.equal(getPlatformSyncCapability('bodian').uploadsRecentPlay, true);
  assert.equal(getPlatformSyncCapability('qq').uploadsPlaybackLog, false);
  assert.equal(getPlatformSyncCapability('qq').uploadsRecentPlay, false);
  assert.equal(getPlatformSyncCapability('qq').pullsRankingsAndStats, true);
});

test('cloudSyncQueue enforces dedup, account isolation, backoff, and auth failure detection', () => {
  const now = 1_700_000_000_000;
  let outbox = enqueueOutboxItem([], {
    provider: 'netease',
    accountUserId: '1001',
    trackId: '520',
    trackName: 'Test',
    heardSeconds: 90,
    durationSeconds: 200,
    completed: false,
    playedAt: now,
  }, now);
  assert.equal(outbox.length, 1);

  // Duplicate within 10s ignored
  outbox = enqueueOutboxItem(outbox, {
    provider: 'netease',
    accountUserId: '1001',
    trackId: '520',
    heardSeconds: 95,
    playedAt: now + 5000,
  }, now);
  assert.equal(outbox.length, 1);

  // Unsupported platform rejected honestly
  outbox = enqueueOutboxItem(outbox, {
    provider: 'qq',
    accountUserId: '1001',
    trackId: '777',
    heardSeconds: 120,
    playedAt: now,
  }, now);
  assert.equal(outbox.length, 1);

  // Account isolation
  assert.equal(canSubmitOutboxItem(outbox[0], '1001'), true);
  assert.equal(canSubmitOutboxItem(outbox[0], '2002'), false);
  assert.equal(canSubmitOutboxItem(outbox[0], ''), false);

  assert.equal(computeBackoffMs(1), 30_000);
  assert.equal(computeBackoffMs(2), 60_000);
  assert.ok(computeBackoffMs(8) <= 3_600_000);
  assert.equal(isAuthFailureMessage('auth-required'), true);
  assert.equal(isAuthFailureMessage('错误 301'), true);
  assert.equal(isAuthFailureMessage('timeout'), false);
});

test('listeningReportStats supports day window, album/platform rankings, 10s dedup, CSV BOM & v2 backup', () => {
  const now = 1_766_900_000_000;
  const local = [
    { track: { id: '1', title: '晴天', artists: '周杰伦', album: '叶惠美', source: 'netease' }, playedAt: now - 3600_000, playedSeconds: 180 },
    { track: { id: '2', title: '七里香', artists: '周杰伦', album: '七里香', source: 'qq' }, playedAt: now - 2 * 86_400_000, playedSeconds: 200 },
  ];
  const cloud = {
    netease: {
      entries: [
        { title: '晴天', artists: '周杰伦', album: '叶惠美', source: 'netease', playedAt: now - 3600_000 + 4000, playedSeconds: 240, playCount: 1 },
      ],
    },
  };
  const dedup = deduplicateCrossSourceEvents([local[0], cloud.netease.entries[0]]);
  assert.equal(dedup.removed, 1);
  assert.equal(dedup.items[0].playedSeconds, 240);

  const dayReport = computeListeningReport({ playHistory: local, importedPlayHistory: cloud, windowKey: 'day', scope: 'all', now });
  assert.equal(dayReport.localPlays, 1);
  assert.equal(dayReport.cloudPlays, 1);
  assert.equal(dayReport.deduplicatedCount, 1);
  assert.equal(dayReport.topAlbums.length, 1);
  assert.equal(dayReport.topAlbums[0].name, '叶惠美');
  assert.equal(dayReport.platformStats[0].platform, 'netease');

  const csv = exportListeningHistoryCSV(local);
  assert.ok(csv.startsWith('\uFEFF时间,歌名,歌手,专辑,平台,实听秒数,播放次数'));
  assert.ok(csv.includes('"晴天"'));

  const encoded = encodeListeningBackupV2({ playHistory: local, importedPlayHistory: cloud });
  const decoded = decodeListeningBackupV2(encoded);
  assert.equal(decoded.playHistory.length, 2);
  assert.ok(decoded.importedPlayHistory.netease);
});
