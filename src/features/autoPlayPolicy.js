// SPDX-License-Identifier: AGPL-3.0-or-later
// 3-mode Auto-Play policy matching Apple CodaTweak v2.6 parity.

export const AUTO_PLAY_OPTIONS = [
  { id: 'off', label: '关闭', desc: '启动不自动续播（更省电）' },
  { id: 'firstLaunch', label: '首次进入自动播放', desc: '每次会话首次打开时续播一次' },
  { id: 'everyLaunch', label: '每次打开自动播放', desc: '每次打开或切回窗口都尝试续播' },
];

export const AUTO_PLAY_SESSION_KEY = 'coda_autoplay_triggered_v1';

export function normalizeAutoPlayMode(mode, legacyAutoResumeBool = false) {
  if (mode === 'off' || mode === 'firstLaunch' || mode === 'everyLaunch') return mode;
  return legacyAutoResumeBool ? 'everyLaunch' : 'off';
}

export function shouldTriggerAutoPlay(mode, hasTriggeredInSession = false) {
  const normalized = normalizeAutoPlayMode(mode, false);
  if (normalized === 'off') return false;
  if (normalized === 'firstLaunch') return !hasTriggeredInSession;
  return true;
}

export function readAutoPlaySessionFlag(storage) {
  try {
    const store = storage ?? (typeof sessionStorage !== 'undefined' ? sessionStorage : null);
    return store?.getItem(AUTO_PLAY_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markAutoPlaySessionFlag(storage) {
  try {
    const store = storage ?? (typeof sessionStorage !== 'undefined' ? sessionStorage : null);
    store?.setItem(AUTO_PLAY_SESSION_KEY, '1');
  } catch {
    // ignore storage errors
  }
}
