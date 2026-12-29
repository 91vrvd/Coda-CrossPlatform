// SPDX-License-Identifier: AGPL-3.0-or-later
// Spatial D-Pad navigation & TV remote key normalization engine for mainstream Android TV remotes.

export const TV_FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  'a[href]',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  '[role="button"]:not([aria-disabled="true"])',
  '[role="tab"]:not([aria-disabled="true"])',
  '[role="menuitem"]:not([aria-disabled="true"])',
  '.track-row',
  '.sidebar-item',
  '.nav-item',
  '.music-card',
  '.playlist-card',
  '.card',
  '[data-tv-focusable="true"]',
].join(', ');

/**
 * Normalize native Android KeyEvent names and browser KeyboardEvent keys
 * into canonical TV remote commands.
 */
export function normalizeTvKey(rawKey) {
  const k = String(rawKey || '').trim();
  switch (k) {
    case 'DPAD_UP':
    case 'ArrowUp':
    case 'Up':
      return 'up';
    case 'DPAD_DOWN':
    case 'ArrowDown':
    case 'Down':
      return 'down';
    case 'DPAD_LEFT':
    case 'ArrowLeft':
    case 'Left':
      return 'left';
    case 'DPAD_RIGHT':
    case 'ArrowRight':
    case 'Right':
      return 'right';
    case 'DPAD_CENTER':
    case 'Enter':
    case 'ENTER':
    case 'Select':
      return 'select';
    case 'BACK':
    case 'Escape':
    case 'Backspace':
    case 'BrowserBack':
    case 'GoBack':
      return 'back';
    case 'MENU':
    case 'ContextMenu':
    case 'Info':
    case 'Guide':
    case 'F2':
      return 'menu';
    case 'MEDIA_PLAY_PAUSE':
    case 'MediaPlayPause':
      return 'play_pause';
    case 'MEDIA_PLAY':
    case 'MediaPlay':
      return 'play';
    case 'MEDIA_PAUSE':
    case 'MediaPause':
      return 'pause';
    case 'MEDIA_NEXT':
    case 'MediaTrackNext':
    case 'CHANNEL_UP':
    case 'ChannelUp':
      return 'next';
    case 'MEDIA_PREVIOUS':
    case 'MediaTrackPrevious':
    case 'CHANNEL_DOWN':
    case 'ChannelDown':
      return 'prev';
    case 'MEDIA_STOP':
    case 'MediaStop':
      return 'stop';
    default:
      return null;
  }
}

/**
 * Pure geometric spatial navigation: pick the best target rect in `direction`
 * ('up' | 'down' | 'left' | 'right') from `originRect` among `candidateRects`.
 * Returns the index in `candidateRects` or -1 if none lies in that direction.
 */
export function findNextFocusableIndex(originRect, candidateRects, direction) {
  if (!originRect || !Array.isArray(candidateRects) || candidateRects.length === 0) return -1;
  const ocx = originRect.left + originRect.width / 2;
  const ocy = originRect.top + originRect.height / 2;

  let bestIndex = -1;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let i = 0; i < candidateRects.length; i += 1) {
    const r = candidateRects[i];
    if (!r || r.width <= 0 || r.height <= 0) continue;
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = cx - ocx;
    const dy = cy - ocy;

    let primary = 0;
    let secondary = 0;
    let overlapBonus = 0;

    if (direction === 'up') {
      if (dy >= -4) continue;
      primary = -dy;
      secondary = Math.abs(dx);
      if (r.right >= originRect.left && r.left <= originRect.right) overlapBonus = -40;
    } else if (direction === 'down') {
      if (dy <= 4) continue;
      primary = dy;
      secondary = Math.abs(dx);
      if (r.right >= originRect.left && r.left <= originRect.right) overlapBonus = -40;
    } else if (direction === 'left') {
      if (dx >= -4) continue;
      primary = -dx;
      secondary = Math.abs(dy);
      if (r.bottom >= originRect.top && r.top <= originRect.bottom) overlapBonus = -40;
    } else if (direction === 'right') {
      if (dx <= 4) continue;
      primary = dx;
      secondary = Math.abs(dy);
      if (r.bottom >= originRect.top && r.top <= originRect.bottom) overlapBonus = -40;
    } else {
      continue;
    }

    // Penalize cross-axis drift so vertical moves stay in column and horizontal moves stay in row
    const score = primary + secondary * 2.4 + overlapBonus;
    if (score < bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }
  return bestIndex;
}

export function isElementVisible(el) {
  if (!el || typeof el.getBoundingClientRect !== 'function') return false;
  const style = window.getComputedStyle(el);
  if (!style || style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width >= 8 && rect.height >= 8;
}

export function getActiveFocusScope(doc = document) {
  const modalSelectors = [
    '.coda-tv-setup-backdrop',
    '.coda-announcement-backdrop',
    '.coda-tv-stage',
    '[role="dialog"][aria-modal="true"]',
    '.modal-sheet',
    '.modal-backdrop',
    '.coda-modal',
    '[role="dialog"]',
    '.fluid-overlay',
  ];
  for (const sel of modalSelectors) {
    const matches = Array.from(doc.querySelectorAll(sel)).filter(isElementVisible);
    if (matches.length > 0) {
      return matches[matches.length - 1];
    }
  }
  return doc.body;
}

export function collectFocusables(scope = document.body) {
  if (!scope) return [];
  const raw = Array.from(scope.querySelectorAll(TV_FOCUSABLE_SELECTOR));
  const out = [];
  const seen = new Set();
  for (const el of raw) {
    if (seen.has(el)) continue;
    if (!isElementVisible(el)) continue;
    // Skip elements hidden offscreen horizontally/vertically far outside viewport unless inside scrollable list
    const rect = el.getBoundingClientRect();
    if (rect.right < -20 || rect.left > window.innerWidth + 20) continue;
    seen.add(el);
    out.push(el);
  }
  return out;
}

let lastFocusedEl = null;

export function setTvFocusedElement(el) {
  if (lastFocusedEl && lastFocusedEl !== el) {
    lastFocusedEl.classList.remove('coda-tv-focused');
  }
  if (!el) {
    lastFocusedEl = null;
    return null;
  }
  if (!el.hasAttribute('tabindex') && !['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) {
    el.setAttribute('tabindex', '-1');
  }
  el.classList.add('coda-tv-focused');
  try {
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  } catch {
    try { el.focus(); } catch { /* ignore */ }
  }
  lastFocusedEl = el;
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    try {
      window.dispatchEvent(new CustomEvent('coda:tv-focus-change', { detail: { el } }));
    } catch { /* ignore */ }
  }
  return el;
}

export function getTvFocusedElement() {
  if (lastFocusedEl && document.contains(lastFocusedEl) && isElementVisible(lastFocusedEl)) {
    return lastFocusedEl;
  }
  const active = document.activeElement;
  if (active && active !== document.body && isElementVisible(active)) {
    return active;
  }
  return null;
}

export function moveSpatialFocus(direction) {
  const scope = getActiveFocusScope(document);
  const candidates = collectFocusables(scope);
  if (candidates.length === 0) return null;

  const current = getTvFocusedElement();
  if (!current || !scope.contains(current)) {
    return setTvFocusedElement(candidates[0]);
  }

  const others = candidates.filter((el) => el !== current);
  if (others.length === 0) return setTvFocusedElement(current);

  const originRect = current.getBoundingClientRect();
  const rects = others.map((el) => el.getBoundingClientRect());
  const nextIdx = findNextFocusableIndex(originRect, rects, direction);
  if (nextIdx >= 0) {
    return setTvFocusedElement(others[nextIdx]);
  }
  return current;
}
