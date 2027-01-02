"use strict";
// SPDX-License-Identifier: AGPL-3.0-or-later
// Remote announcement & GitHub release checker aligned with 91vrvd/Coda (Mac/iOS).
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchRemoteAnnouncement = fetchRemoteAnnouncement;
exports.checkLatestRelease = checkLatestRelease;
exports.isSafeExternalUrl = isSafeExternalUrl;

const ANNOUNCEMENT_URLS = [
    'https://cdn.jsdelivr.net/gh/91vrvd/Coda@main/announcement.json',
    'https://raw.githubusercontent.com/91vrvd/Coda/main/announcement.json',
];
const RELEASE_API_URL = 'https://api.github.com/repos/91vrvd/Coda-CrossPlatform/releases/latest';

function isSafeExternalUrl(rawUrl) {
    try {
        const u = new URL(String(rawUrl || '').trim());
        return u.protocol === 'https:' || u.protocol === 'http:';
    } catch {
        return false;
    }
}

function compareVersions(a, b) {
    const parse = (v) => String(v || '').replace(/^v/i, '').split(/[.-]/).map((n) => parseInt(n, 10) || 0);
    const pa = parse(a);
    const pb = parse(b);
    const len = Math.max(pa.length, pb.length);
    for (let i = 0; i < len; i++) {
        const diff = (pa[i] || 0) - (pb[i] || 0);
        if (diff !== 0) return diff;
    }
    return 0;
}

async function fetchJsonWithTimeout(url, headers = {}, timeoutMs = 8000) {
    const resp = await fetch(url, {
        headers: { 'User-Agent': 'Coda-Studio/0.2.2', Accept: 'application/json', ...headers },
        signal: AbortSignal.timeout(timeoutMs),
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    return await resp.json();
}

async function fetchRemoteAnnouncement(currentVersion = '0.2.2') {
    for (const url of ANNOUNCEMENT_URLS) {
        try {
            const data = await fetchJsonWithTimeout(url);
            if (!data || typeof data !== 'object' || !data.enabled) {
                return { enabled: false, announcement: null };
            }
            if (data.expiresAt) {
                const exp = Date.parse(data.expiresAt);
                if (Number.isFinite(exp) && Date.now() > exp) {
                    return { enabled: false, announcement: null };
                }
            }
            if (data.minVersion && compareVersions(currentVersion, data.minVersion) < 0) {
                return { enabled: false, announcement: null };
            }
            if (data.maxVersion && compareVersions(currentVersion, data.maxVersion) > 0) {
                return { enabled: false, announcement: null };
            }
            return { enabled: true, sourceUrl: url, announcement: data };
        } catch {
            // Try fallback URL
        }
    }
    return { enabled: false, announcement: null };
}

async function checkLatestRelease(currentVersion = '0.2.2', githubToken = '') {
    try {
        const headers = {};
        if (githubToken) headers.Authorization = `Bearer ${githubToken}`;
        const data = await fetchJsonWithTimeout(RELEASE_API_URL, headers, 8000);
        const tag = String(data?.tag_name || '').trim();
        const latestVersion = tag.replace(/^v/i, '');
        return {
            ok: true,
            currentVersion,
            latestVersion,
            tagName: tag,
            name: String(data?.name || tag),
            notes: String(data?.body || ''),
            htmlUrl: isSafeExternalUrl(data?.html_url) ? data.html_url : 'https://github.com/91vrvd/Coda-CrossPlatform/releases',
            publishedAt: String(data?.published_at || ''),
            hasUpdate: Boolean(latestVersion && compareVersions(latestVersion, currentVersion) > 0),
        };
    } catch (err) {
        return { ok: false, currentVersion, hasUpdate: false, error: String(err?.message || err) };
    }
}
