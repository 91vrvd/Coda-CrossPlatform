// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLAYBACK_MODES,
  buildLocalRoamingQueue,
  createEmptyRoamingFeedback,
  nextPlaybackMode,
  normalizePlaybackMode,
  recordRoamingTransition,
  resolveNextTrackIndex,
} from '../src/features/playbackModeEngine.js';

test('all 5 playback modes are mutually exclusive and cycle back', () => {
  assert.equal(PLAYBACK_MODES.length, 5);
  assert.equal(new Set(PLAYBACK_MODES.map((m) => m.id)).size, 5);
  assert.deepEqual(
    PLAYBACK_MODES.map((m) => m.id),
    ['sequence', 'loop', 'single', 'shuffle', 'roaming'],
  );
  let cur = PLAYBACK_MODES[0].id;
  const seen = [];
  for (let i = 0; i < PLAYBACK_MODES.length; i += 1) {
    seen.push(cur);
    cur = nextPlaybackMode(cur);
  }
  assert.deepEqual(seen, PLAYBACK_MODES.map((m) => m.id));
  assert.equal(cur, PLAYBACK_MODES[0].id);
});

test('legacy modes degrade gracefully and shuffle avoids immediate repeat', () => {
  assert.equal(normalizePlaybackMode('libraryShuffle'), 'shuffle');
  assert.equal(normalizePlaybackMode('stopAfterCurrent'), 'sequence');
  assert.equal(normalizePlaybackMode('sequential'), 'sequence');
  assert.equal(normalizePlaybackMode('listLoop'), 'loop');
  assert.equal(normalizePlaybackMode('singleLoop'), 'single');
  assert.equal(resolveNextTrackIndex({ queueLength: 4, currentIndex: 1, mode: 'stopAfterCurrent', userInitiated: false }), 2);
  assert.equal(resolveNextTrackIndex({ queueLength: 3, currentIndex: 2, mode: 'stopAfterCurrent', userInitiated: false }), -1);
  assert.equal(resolveNextTrackIndex({ queueLength: 3, currentIndex: 2, mode: 'sequence', userInitiated: false }), -1);
  assert.equal(resolveNextTrackIndex({ queueLength: 3, currentIndex: 2, mode: 'loop', userInitiated: false }), 0);

  const queue = [{ id: 1 }, { id: 2 }, { id: 3 }];
  for (let i = 0; i < 20; i += 1) {
    const nextIdx = resolveNextTrackIndex({ queueLength: 3, currentIndex: 1, mode: 'shuffle', lastTrackId: 2, queue });
    assert.notEqual(queue[nextIdx].id, 2);
  }
});

test('local roaming prioritizes similar favorites across playlists and penalizes skips', () => {
  const seed = { id: 1, title: '晴天', artists: '周杰伦', album: '叶惠美', duration: 269 };
  const sameArtist = { id: 2, title: '七里香', artists: '周杰伦', album: '七里香', duration: 299 };
  const crossFav = { id: 3, title: '起风了', artists: '买辣椒也用券', album: '起风了', duration: 325 };
  const skipped = { id: 4, title: '噪音测试', artists: '陌生歌手', album: '杂集', duration: 260 };

  let fb = createEmptyRoamingFeedback();
  fb = recordRoamingTransition(fb, skipped, { listenedSeconds: 3, duration: 260, userSkipped: true });
  fb = recordRoamingTransition(fb, skipped, { listenedSeconds: 4, duration: 260, userSkipped: true });

  const recs = buildLocalRoamingQueue({
    seed,
    currentPlaylistId: 'pl-cur',
    candidates: [
      { track: skipped, originPlaylistId: 'pl-cur', isFavorite: false },
      { track: sameArtist, originPlaylistId: 'pl-other-1', isFavorite: true },
      { track: crossFav, originPlaylistId: 'pl-other-2', isFavorite: true },
    ],
    feedback: fb,
    limit: 3,
  });
  assert.equal(recs[0].id, 2);
  assert.equal(recs[1].id, 3);
  assert.equal(recs[2].id, 4);
});
