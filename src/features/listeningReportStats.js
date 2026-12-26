// SPDX-License-Identifier: AGPL-3.0-or-later
// Listening Report 3-scope duration & artist analytics (All / Local / Cloud).

const DAY_MS = 24 * 60 * 60 * 1000;

export function windowCutoffMs(windowKey, now = Date.now()) {
  if (windowKey === 'week') return now - 7 * DAY_MS;
  if (windowKey === 'month') return now - 30 * DAY_MS;
  return 0;
}

export function normalizeReportScope(scope) {
  if (scope === 'local' || scope === 'cloud') return scope;
  return 'all';
}

export function computeListeningReport({
  playHistory = [],
  importedPlayHistory = {},
  windowKey = 'all',
  scope = 'all',
  now = Date.now(),
} = {}) {
  const activeScope = normalizeReportScope(scope);
  const cutoff = windowCutoffMs(windowKey, now);
  const snapshots = Array.isArray(importedPlayHistory)
    ? importedPlayHistory
    : Object.values(importedPlayHistory || {});

  const localItems = (Array.isArray(playHistory) ? playHistory : []).filter(
    (entry) => entry && (cutoff === 0 || Number(entry.playedAt || 0) >= cutoff)
  );

  const cloudItems = [];
  for (const snap of snapshots) {
    for (const entry of snap?.entries || []) {
      if (!entry) continue;
      if (cutoff === 0 || Number(entry.playedAt || 0) >= cutoff) {
        cloudItems.push(entry);
      }
    }
  }

  const localSeconds = localItems.reduce((sum, item) => sum + Math.max(0, Number(item.playedSeconds || 0)), 0);
  const cloudSeconds = cloudItems.reduce((sum, item) => sum + Math.max(0, Number(item.playedSeconds || 0)), 0);
  const localPlays = localItems.length;
  const cloudPlays = cloudItems.reduce((sum, item) => sum + Math.max(1, Number(item.playCount || 1)), 0);

  const localMinutes = Math.round(localSeconds / 60);
  const cloudMinutes = Math.round(cloudSeconds / 60);
  const totalMinutes = Math.round((localSeconds + cloudSeconds) / 60);
  const totalPlays = localPlays + cloudPlays;

  const scopedMinutes =
    activeScope === 'local' ? localMinutes : activeScope === 'cloud' ? cloudMinutes : totalMinutes;
  const scopedPlays =
    activeScope === 'local' ? localPlays : activeScope === 'cloud' ? cloudPlays : totalPlays;

  const artistCounts = new Map();
  if (activeScope === 'all' || activeScope === 'local') {
    for (const item of localItems) {
      const name = (item.track?.artists || item.artists || '未知歌手').trim() || '未知歌手';
      artistCounts.set(name, (artistCounts.get(name) || 0) + 1);
    }
  }
  if (activeScope === 'all' || activeScope === 'cloud') {
    for (const item of cloudItems) {
      const name = (item.artists || item.track?.artists || '未知歌手').trim() || '未知歌手';
      artistCounts.set(name, (artistCounts.get(name) || 0) + Math.max(1, Number(item.playCount || 1)));
    }
  }

  const topArtists = Array.from(artistCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  return {
    scope: activeScope,
    windowKey,
    snapshotCount: snapshots.length,
    localMinutes,
    cloudMinutes,
    totalMinutes,
    localPlays,
    cloudPlays,
    totalPlays,
    scopedMinutes,
    scopedPlays,
    topArtists,
  };
}
