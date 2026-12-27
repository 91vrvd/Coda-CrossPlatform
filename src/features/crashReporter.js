// SPDX-License-Identifier: AGPL-3.0-or-later
import { APP_VERSION } from '../version.js';
// Automatic crash / unhandled error capture & anti-spam GitHub Issue reporter.

export const CRASH_DEFAULT_REPO = '91vrvd/Coda-CrossPlatform';
export const CRASH_DUPLICATE_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export const CRASH_STORAGE_KEYS = {
  pending: 'coda_pending_crash_v1',
  promptDisabled: 'coda_crash_prompt_disabled_v1',
  lastFingerprint: 'coda_last_crash_fp_v1',
  lastPromptAt: 'coda_last_crash_prompt_at_v1',
};

function getSafeStorage(storage) {
  if (storage) return storage;
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function makeCrashFingerprint(kind, detail) {
  const firstMeaningful = String(detail || '')
    .split('\n')
    .map((line) => line.trim())
    .find(Boolean) || String(detail || '');
  const seed = `${kind || 'Error'}|${firstMeaningful.slice(0, 240)}`;
  // Lightweight deterministic FNV-1a 32-bit hash rendered as 8 hex chars.
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function shouldAutoPromptCrash({
  fingerprint,
  promptDisabled = false,
  lastFingerprint = '',
  lastPromptAt = 0,
  now = Date.now(),
} = {}) {
  if (promptDisabled) return false;
  if (
    fingerprint &&
    lastFingerprint &&
    fingerprint === lastFingerprint &&
    lastPromptAt > 0 &&
    now - lastPromptAt < CRASH_DUPLICATE_COOLDOWN_MS
  ) {
    return false;
  }
  return true;
}

export function isCrashPromptDisabled(storage) {
  const store = getSafeStorage(storage);
  return store?.getItem(CRASH_STORAGE_KEYS.promptDisabled) === '1';
}

export function setCrashPromptDisabled(disabled, storage) {
  const store = getSafeStorage(storage);
  if (!store) return;
  store.setItem(CRASH_STORAGE_KEYS.promptDisabled, disabled ? '1' : '0');
}

export function formatCrashReportText(report) {
  return [
    '## Crash Summary',
    `- Version: \`${report.appVersion || APP_VERSION}\``,
    `- Platform: ${report.platform || 'CrossPlatform'}`,
    `- Kind: \`${report.kind || 'Error'}\` (\`${report.fingerprint || '00000000'}\`)`,
    `- Time: ${report.timestamp || new Date().toISOString()}`,
    report.userAgent ? `- Runtime: ${report.userAgent}` : null,
    '',
    '## Error / Stack Trace',
    '```text',
    String(report.detail || 'No stack trace captured'),
    '```',
  ]
    .filter((line) => line !== null)
    .join('\n');
}

export function buildCrossPlatformIssueURL(
  report,
  repository = CRASH_DEFAULT_REPO,
  maxBodyChars = 2600
) {
  const cleanRepo = String(repository || CRASH_DEFAULT_REPO).replace(/^\/+|\/+$/g, '');
  if (!cleanRepo) return '';
  const title = `[Crash] ${report.kind || 'Error'} v${report.appVersion || APP_VERSION} [${report.fingerprint || '00000000'}]`;
  let body = formatCrashReportText(report);
  if (body.length > maxBodyChars) {
    body = `${body.slice(0, maxBodyChars)}\n...\n\`\`\`\n（完整日志已复制到剪贴板，可直接粘贴补充）`;
  }
  const params = new URLSearchParams({
    title,
    body,
    labels: 'bug,crash',
  });
  return `https://github.com/${cleanRepo}/issues/new?${params.toString()}`;
}

export function recordPendingCrash(kind, errorOrDetail, meta = {}, storage) {
  const store = getSafeStorage(storage);
  if (!store) return null;
  const detail =
    errorOrDetail instanceof Error
      ? `${errorOrDetail.name}: ${errorOrDetail.message}\n${errorOrDetail.stack || ''}`.trim()
      : String(errorOrDetail || 'Unknown error').trim();
  if (!detail) return null;

  // Ignore benign ResizeObserver loop notifications in Chromium/WebView.
  if (/ResizeObserver loop (limit exceeded|completed)/i.test(detail)) {
    return null;
  }

  const fingerprint = makeCrashFingerprint(kind, detail);
  const report = {
    id: `${Date.now()}-${fingerprint}`,
    fingerprint,
    kind: kind || 'RuntimeError',
    detail: detail.slice(0, 6000),
    appVersion: meta.appVersion || APP_VERSION,
    platform: meta.platform || 'CrossPlatform',
    userAgent:
      meta.userAgent ||
      (typeof navigator !== 'undefined' ? navigator.userAgent : ''),
    timestamp: meta.timestamp || new Date().toISOString(),
  };

  try {
    store.setItem(CRASH_STORAGE_KEYS.pending, JSON.stringify(report));
  } catch {
    // ignore quota errors
  }
  return report;
}

export function consumePendingCrashIfEligible(now = Date.now(), storage) {
  const store = getSafeStorage(storage);
  if (!store) return null;
  const raw = store.getItem(CRASH_STORAGE_KEYS.pending);
  if (!raw) return null;

  // Always clear immediately so a single crash can never loop-prompt on every launch.
  store.removeItem(CRASH_STORAGE_KEYS.pending);

  let report = null;
  try {
    report = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!report?.fingerprint) return null;

  const promptDisabled = isCrashPromptDisabled(store);
  const lastFingerprint = store.getItem(CRASH_STORAGE_KEYS.lastFingerprint) || '';
  const lastPromptAt = Number(store.getItem(CRASH_STORAGE_KEYS.lastPromptAt) || 0);

  if (
    !shouldAutoPromptCrash({
      fingerprint: report.fingerprint,
      promptDisabled,
      lastFingerprint,
      lastPromptAt,
      now,
    })
  ) {
    return null;
  }

  store.setItem(CRASH_STORAGE_KEYS.lastFingerprint, report.fingerprint);
  store.setItem(CRASH_STORAGE_KEYS.lastPromptAt, String(now));
  return report;
}

export function installGlobalCrashHandlers({ appVersion = APP_VERSION, platform = 'CrossPlatform' } = {}) {
  if (typeof window === 'undefined') return () => {};
  const onError = (event) => {
    const err = event?.error || event?.message || 'Unknown window error';
    recordPendingCrash('UncaughtError', err, { appVersion, platform });
  };
  const onRejection = (event) => {
    const reason = event?.reason;
    recordPendingCrash('UnhandledRejection', reason instanceof Error ? reason : String(reason || 'Rejected promise'), {
      appVersion,
      platform,
    });
  };
  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);
  return () => {
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);
  };
}
