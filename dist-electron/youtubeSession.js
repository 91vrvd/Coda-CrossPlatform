"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.youtubeSession = youtubeSession;
exports.youtubeHost = youtubeHost;
exports.youtubePage = youtubePage;
exports.loginDestination = loginDestination;
exports.signInUrl = signInUrl;
exports.guardYoutubeWindow = guardYoutubeWindow;
// SPDX-License-Identifier: AGPL-3.0-or-later
const electron_1 = require("electron");
const youtube_1 = require("./youtube");
// Keep web sign-in and the official player in one Chromium profile. Never move
// passwords or Google cookies between profiles, plugins or the renderer.
function youtubeSession(remember) {
    const ses = electron_1.session.fromPartition(remember ? 'persist:coda-youtube' : 'coda-youtube-temporary', {
        cache: remember,
    });
    ses.setPermissionCheckHandler(() => false);
    ses.setPermissionRequestHandler((_wc, _permission, reply) => reply(false));
    return ses;
}
function youtubeHost(raw) {
    try {
        const u = new URL(raw);
        if (u.protocol !== 'https:' || u.username || u.password || u.port)
            return '';
        return [
            'youtube.com',
            'www.youtube.com',
            'music.youtube.com',
            'accounts.google.com',
            'accounts.youtube.com',
            'consent.google.com',
            'consent.youtube.com',
        ].includes(u.hostname)
            ? u.hostname
            : '';
    }
    catch {
        return '';
    }
}
function youtubePage(raw) {
    return ['youtube.com', 'www.youtube.com', 'music.youtube.com'].includes(youtubeHost(raw));
}
function loginDestination(id, raw) {
    if (!(0, youtube_1.isYouTube)(id) || youtubeHost(raw) !== 'accounts.google.com')
        return;
    const url = new URL(raw);
    const dest = id === 'youtube' ? 'https://www.youtube.com/' : 'https://music.youtube.com/';
    if (url.pathname !== '/ServiceLogin' ||
        ![dest, dest.slice(0, -1)].includes(url.searchParams.get('continue') || ''))
        return;
    return signInUrl(id === 'youtube-music');
}
function signInUrl(music) {
    return ('https://accounts.google.com/ServiceLogin?continue=' +
        encodeURIComponent(music ? 'https://music.youtube.com/' : 'https://www.youtube.com/'));
}
function guardYoutubeWindow(win) {
    const wc = win.webContents;
    wc.setWindowOpenHandler(() => ({ action: 'deny' }));
    wc.on('will-navigate', (event, url) => {
        if (!youtubeHost(url))
            event.preventDefault();
    });
    wc.on('will-redirect', (event, url) => {
        if (!youtubeHost(url))
            event.preventDefault();
    });
    wc.on('will-attach-webview', (event) => event.preventDefault());
    const ses = wc.session;
    win.once('closed', () => {
        void ses.cookies.flushStore().catch(() => { });
    });
}
