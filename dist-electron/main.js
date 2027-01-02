"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// SPDX-License-Identifier: AGPL-3.0-or-later
// Coda Studio Windows — Electron Main Process (v2 audited & hardened).
const node_fs_1 = __importDefault(require("node:fs"));
const node_worker_threads_1 = require("node:worker_threads");
const shortcutManager_1 = require("./shortcutManager");
const trackMatch_1 = require("./trackMatch");
const audioMeta_1 = require("./audioMeta");
const libraryDb_1 = require("./libraryDb");
const motionCoverCache_1 = require("./motionCoverCache");
const localScannerWorker_1 = require("./localScannerWorker");
const node_url_1 = require("node:url");
const node_path_1 = __importDefault(require("node:path"));
const electron_1 = require("electron");
const qrcode_1 = __importDefault(require("qrcode"));
const audioProxy_1 = require("./audioProxy");
const lanSync_1 = require("./lanSync");
const lxRuntime_1 = require("./lxRuntime");
const mvResolver_1 = require("./mvResolver");
const pluginHost_1 = require("./pluginHost");
const recognition_1 = require("./recognition");
const storage_1 = require("./storage");
const announcement_1 = require("./announcement");
// Windows Fullscreen / Occlusion Audio Resilience:
// Prevent Chromium/Windows DWM from throttling timers, suspending WebAudio, or freezing
// track auto-advance when another app (game / browser / video player) goes fullscreen!
electron_1.app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
electron_1.app.commandLine.appendSwitch('disable-background-timer-throttling');
electron_1.app.commandLine.appendSwitch('disable-renderer-backgrounding');
electron_1.app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
electron_1.app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
electron_1.app.commandLine.appendSwitch('enable-accelerated-video-decode');
electron_1.app.commandLine.appendSwitch('enable-gpu-rasterization');
// Register privileged offline scheme for authentic 19-mode Folia WebGL/PixiJS/Three.js stage
electron_1.protocol.registerSchemesAsPrivileged([
    {
        scheme: 'coda-folia',
        privileges: {
            standard: true,
            secure: true,
            supportFetchAPI: true,
            corsEnabled: true,
            stream: true,
        },
    },
]);
const FOLIA_STAGE_MIMES = {
    '.html': 'text/html; charset=utf-8',
    '.htm': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ttf': 'font/ttf',
    '.otf': 'font/otf',
    '.ttc': 'font/collection',
    '.wasm': 'application/wasm',
    '.fpx': 'application/octet-stream',
};
function registerFoliaStageProtocol() {
    const roots = [
        node_path_1.default.resolve(__dirname, '..', 'dist', 'folia-stage'),
        node_path_1.default.resolve(__dirname, '..', 'public', 'folia-stage'),
    ];
    electron_1.protocol.handle('coda-folia', (request) => {
        try {
            const parsed = new URL(request.url);
            const rawPath = decodeURIComponent(parsed.pathname || '/coda-stage.html');
            const rel = rawPath.replace(/^\/+/, '') || 'coda-stage.html';
            for (const root of roots) {
                const candidate = node_path_1.default.resolve(root, rel);
                if ((candidate === root || candidate.startsWith(root + node_path_1.default.sep)) && node_fs_1.default.existsSync(candidate) && node_fs_1.default.statSync(candidate).isFile()) {
                    const ext = node_path_1.default.extname(candidate).toLowerCase();
                    const mime = FOLIA_STAGE_MIMES[ext] || 'application/octet-stream';
                    const data = node_fs_1.default.readFileSync(candidate);
                    return new Response(data, {
                        status: 200,
                        headers: {
                            'Content-Type': mime,
                            'Access-Control-Allow-Origin': '*',
                            'Cache-Control': 'no-cache',
                        },
                    });
                }
            }
            return new Response('Not Found', { status: 404, headers: { 'Access-Control-Allow-Origin': '*' } });
        }
        catch {
            return new Response('Bad Request', { status: 400, headers: { 'Access-Control-Allow-Origin': '*' } });
        }
    });
}
const youtube_1 = require("./youtube");
const lxRepository_1 = require("./lxRepository");
const youtubePlayer_1 = require("./youtubePlayer");
const cinemaView_1 = require("./cinemaView");
let youtubePlayer;
let cinemaView;
let mainWindow = null;
let lyricsWindow = null;
const LYRICS_TOP_CLIP = process.platform === 'win32' ? 48 : 0;
let tray = null;
let isQuitting = false;
let audioPowerBlockerId = null;
let storage;
let libraryDb;
let motionCovers;
let pluginHost;
let lxRuntime;
let audioProxy;
let lanSync;
let rebuildTrayMenu;
const devServer = electron_1.app.isPackaged ? undefined : process.env.VITE_DEV_SERVER_URL;
function trustedPage(url, lyrics) {
    try {
        const parsed = new URL(url);
        const name = lyrics ? 'desktop-lyrics.html' : 'index.html';
        if (devServer)
            return parsed.origin === new URL(devServer).origin &&
                (parsed.pathname === '/' + name || (!lyrics && parsed.pathname === '/'));
        return parsed.protocol === 'file:' && parsed.host === '' &&
            parsed.pathname === (0, node_url_1.pathToFileURL)(node_path_1.default.join(__dirname, '..', 'dist', name)).pathname;
    }
    catch {
        return false;
    }
}
function trustedSender(e, channel) {
    const lyrics = e.sender === lyricsWindow?.webContents;
    if (lyrics && !['lyricsWin:getBounds', 'lyricsWin:setBounds', 'lyricsWin:control', 'font:readDataUrl'].includes(channel))
        return false;
    if (!lyrics && e.sender !== mainWindow?.webContents)
        return false;
    return !!e.senderFrame && e.senderFrame === e.sender.mainFrame && trustedPage(e.senderFrame.url, lyrics);
}
const trustedIpc = {
    handle(channel, fn) {
        electron_1.ipcMain.handle(channel, (e, ...args) => {
            if (!trustedSender(e, channel))
                throw new Error('请求来源无效');
            return fn(e, ...args);
        });
    },
    on(channel, fn) {
        electron_1.ipcMain.on(channel, (e, ...args) => {
            if (trustedSender(e, channel))
                fn(e, ...args);
            else if (channel.endsWith('Sync'))
                e.returnValue = false;
        });
    },
};
function lockNavigation(win) {
    win.webContents.on('will-navigate', e => e.preventDefault());
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
}
function broadcastLyrics() {
    const { desktopLyricsEnabled, desktopLyricsLocked } = storage.getAll().settings;
    mainWindow?.webContents.send('coda:lyrics-options', { desktopLyricsEnabled, desktopLyricsLocked });
    lyricsWindow?.webContents.send('coda:lyrics-lock', desktopLyricsLocked);
    rebuildTrayMenu?.();
}
function showLyrics(show) {
    storage.patch({ settings: { ...storage.getAll().settings, desktopLyricsEnabled: show } });
    if (show)
        createDesktopLyricsWindow();
    else
        lyricsWindow?.close();
    broadcastLyrics();
    return show;
}
function lockLyrics(locked) {
    storage.patch({ settings: { ...storage.getAll().settings, desktopLyricsLocked: locked } });
    lyricsWindow?.setIgnoreMouseEvents(locked, { forward: true });
    broadcastLyrics();
    return locked;
}
function getBundledPluginsDir() {
    const candidates = [
        node_path_1.default.join(process.resourcesPath || '', 'bundled-plugins'),
        ...(!electron_1.app.isPackaged ? [node_path_1.default.resolve(electron_1.app.getAppPath(), '..', 'test-plugins')] : []),
    ];
    for (const c of candidates) {
        if (c && node_fs_1.default.existsSync(c))
            return c;
    }
    return null;
}
function getAppIconPath() {
    const candidates = [
        node_path_1.default.join(electron_1.app.getAppPath(), 'dist', 'icon.png'),
        node_path_1.default.join(electron_1.app.getAppPath(), 'build', 'icon.png'),
        node_path_1.default.join(electron_1.app.getAppPath(), 'public', 'icon.png'),
        node_path_1.default.join(__dirname, '..', 'public', 'icon.png'),
    ];
    for (const c of candidates) {
        if (node_fs_1.default.existsSync(c))
            return c;
    }
    return '';
}
function createMainWindow() {
    const iconPath = getAppIconPath();
    mainWindow = new electron_1.BrowserWindow({
        width: 1280,
        height: 820,
        minWidth: 960,
        minHeight: 640,
        frame: false,
        titleBarStyle: 'hidden',
        backgroundColor: '#0e1015',
        icon: iconPath || undefined,
        show: false,
        webPreferences: {
            preload: node_path_1.default.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            webSecurity: true,
            sandbox: true,
            backgroundThrottling: false,
        },
    });
    lockNavigation(mainWindow);
    // Keep audio clocks and PiP responsive with backgroundThrottling disabled.
    // Signal the main renderer separately so it can suspend its visual effects.
    const host = mainWindow;
    const notifyVisuals = () => {
        if (!host.isDestroyed() && !host.webContents.isDestroyed()) {
            host.webContents.send('win:visible', host.isVisible() && !host.isMinimized());
        }
    };
    const notifyFullscreen = () => {
        if (!host.isDestroyed() && !host.webContents.isDestroyed()) {
            host.webContents.send('win:fullscreen-change', host.isFullScreen());
        }
    };
    host.on('minimize', notifyVisuals);
    host.on('hide', notifyVisuals);
    host.on('show', notifyVisuals);
    host.on('restore', notifyVisuals);
    host.on('enter-full-screen', notifyFullscreen);
    host.on('leave-full-screen', notifyFullscreen);
    host.webContents.on('did-finish-load', () => {
        notifyVisuals();
        notifyFullscreen();
    });
    youtubePlayer = new youtubePlayer_1.YouTubePlayer(mainWindow, storage);
    cinemaView = new cinemaView_1.CinemaViewManager(mainWindow);
    mainWindow.once('ready-to-show', () => {
        mainWindow?.show();
    });
    mainWindow.on('close', (e) => {
        if (!isQuitting && tray) {
            e.preventDefault();
            cinemaView?.close();
            mainWindow?.hide();
        }
    });
    mainWindow.on('closed', () => {
        youtubePlayer = undefined;
        cinemaView = undefined;
        mainWindow = null;
    });
    electron_1.session.defaultSession.setPermissionRequestHandler((wc, permission, cb, details) => {
        const url = details.requestingUrl || wc?.getURL() || '';
        cb(wc === mainWindow?.webContents && trustedPage(url, false) &&
            (permission === 'media' || permission === 'display-capture'));
    });
    electron_1.session.defaultSession.setDisplayMediaRequestHandler(async (request, callback) => {
        if (!request.frame || request.frame !== mainWindow?.webContents.mainFrame ||
            !trustedPage(request.frame.url, false) || !request.audioRequested || !request.userGesture) {
            callback({});
            return;
        }
        try {
            const sources = await electron_1.desktopCapturer.getSources({ types: ['screen'] });
            if (sources.length > 0) {
                callback({ video: sources[0], audio: 'loopback' });
            }
            else {
                callback({});
            }
        }
        catch {
            callback({});
        }
    });
    const devUrl = devServer;
    if (devUrl) {
        void mainWindow.loadURL(devUrl);
    }
    else {
        void mainWindow.loadFile(node_path_1.default.join(__dirname, '..', 'dist', 'index.html'));
    }
    // Optional automated visual smoke test when CODA_SMOKE_DIR is set
    const smokeDir = !electron_1.app.isPackaged && process.env.CODA_SMOKE_DIR;
    if (smokeDir) {
        node_fs_1.default.mkdirSync(smokeDir, { recursive: true });
        const errors = [];
        mainWindow.webContents.on('console-message', (ev) => {
            const level = ev?.level ?? 0;
            const message = ev?.message ?? '';
            if (level >= 2 && !String(message).includes('Electron Security Warning')) {
                errors.push(`[L${level}] ${message}`);
            }
        });
        mainWindow.webContents.on('did-finish-load', async () => {
            const wait = (ms) => new Promise((r) => setTimeout(r, ms));
            const origSettings = { ...storage.getAll().settings };
            const savedPb = storage.getAll().playbackState;
            const origPlaybackState = savedPb ? { ...savedPb } : undefined;
            const checks = {};
            try {
                await wait(3400);
                // 1) Desktop Lyrics: Verify ZERO white titlebar AND programmatic setBounds resize works with kernel setShape clip!
                createDesktopLyricsWindow();
                await wait(1200);
                if (lyricsWindow && !lyricsWindow.isDestroyed()) {
                    const b0 = getLyricsVisibleBounds(lyricsWindow);
                    setLyricsVisibleBounds(lyricsWindow, { x: b0.x, y: b0.y, width: 920, height: 164 });
                    await wait(250);
                    const b1 = getLyricsVisibleBounds(lyricsWindow);
                    checks.lyricsResizeWorked = b1.width === 920 && b1.height === 164;
                    checks.lyricsTitleEmpty = lyricsWindow.getTitle() === '';
                    lyricsWindow.webContents.send('coda:lyrics-state', {
                        title: 'Love Is Greater',
                        artist: 'Amanda Noelle',
                        isPlaying: true,
                        playbackRate: 1,
                        currentTimeMs: 14550,
                        sentAtMs: Date.now(),
                        locked: false,
                        line: {
                            startMs: 13000,
                            text: "I'm gonna have a good time",
                            translation: '夜里陪着我的声音',
                            words: [
                                { startMs: 13000, durationMs: 400, text: "I'm " },
                                { startMs: 13400, durationMs: 500, text: 'gonna ' },
                                { startMs: 13900, durationMs: 500, text: 'have ' },
                                { startMs: 14400, durationMs: 400, text: 'a ' },
                                { startMs: 14800, durationMs: 500, text: 'good ' },
                                { startMs: 15300, durationMs: 600, text: 'time' },
                            ],
                        },
                        nextLine: { startMs: 16200, text: 'Raise my hands, watch me dance' },
                        style: { lines: 2, fontSize: 30, activeColor: '#fa243c', showTranslation: true, opacity: 100 },
                    });
                    await wait(450);
                    node_fs_1.default.writeFileSync(node_path_1.default.join(smokeDir, '01-lyrics-no-whitebar.png'), (await lyricsWindow.webContents.capturePage()).toPNG());
                    lyricsWindow.close();
                }
                // 1.5) Verify Item 4 (Popovers auto-dismiss on outside click) in Desktop mode BEFORE switching to iOS Landscape!
                checks.popoverDismissTest = await mainWindow.webContents.executeJavaScript(`
          (async () => {
            const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
            // Open Sidebar platform switcher
            const pCard = document.querySelector('.platform-card');
            if (pCard) pCard.click();
            await sleep(120);
            const open1 = !!document.querySelector('.sidebar .dropdown-popover');
            // Click outside (main content) using pointerdown -> MUST close!
            const mc = document.querySelector('.main-content') || document.body;
            mc.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
            await sleep(120);
            const closed1 = !document.querySelector('.sidebar .dropdown-popover');

            // Open QueueDrawer -> click outside -> MUST close!
            const qBtn = document.querySelector('[data-queue-toggle="true"]');
            if (qBtn) qBtn.click();
            await sleep(120);
            const openQ = !!document.querySelector('.queue-drawer');
            mc.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
            await sleep(120);
            const closedQ = !document.querySelector('.queue-drawer');
            return { open1, closed1, openQ, closedQ };
          })();
        `);
                // 2) Switch to iOS Landscape Mode via Settings -> 外观与主题
                await mainWindow.webContents.executeJavaScript(`
          (() => {
            const navs = Array.from(document.querySelectorAll('.nav-item'));
            const setBtn = navs.find((b) => b.textContent && b.textContent.includes('插件与设置'));
            if (setBtn) setBtn.click();
          })();
        `);
                await wait(600);
                await mainWindow.webContents.executeJavaScript(`
          (() => {
            const chips = Array.from(document.querySelectorAll('.pill-chip'));
            const appChip = chips.find((b) => b.textContent && b.textContent.includes('外观与主题'));
            if (appChip) appChip.click();
          })();
        `);
                await wait(500);
                await mainWindow.webContents.executeJavaScript(`
          (() => {
            const btns = Array.from(document.querySelectorAll('.main-content button'));
            const iosBtn = btns.find((b) => b.textContent && b.textContent.includes('iOS 横屏排版'));
            if (iosBtn) iosBtn.click();
          })();
        `);
                await wait(600);
                // 3) iOS Landscape -> 音乐库 (Playlists Cover-Flow) -> click center/playlist -> Playlist Song Cover-Flow!
                await mainWindow.webContents.executeJavaScript(`
          (() => {
            const dockBtns = Array.from(document.querySelectorAll('.ios-dock-btn'));
            if (dockBtns[2]) dockBtns[2].click(); // 音乐库
          })();
        `);
                await wait(1400);
                node_fs_1.default.writeFileSync(node_path_1.default.join(smokeDir, '02-ios-library-coverflow.png'), (await mainWindow.webContents.capturePage()).toPNG());
                // Click Next arrow once then click center playlist card to enter Playlist 3D Song Cover-Flow!
                await mainWindow.webContents.executeJavaScript(`
          (() => {
            const nextArr = document.querySelector('.ios-cf-arrow.right');
            if (nextArr) nextArr.click();
          })();
        `);
                await wait(500);
                await mainWindow.webContents.executeJavaScript(`
          (() => {
            const centerCard = document.querySelector('.ios-cf-item.center');
            if (centerCard) centerCard.click();
          })();
        `);
                await wait(1800);
                checks.playlistCoverFlowTitle = await mainWindow.webContents.executeJavaScript(`document.querySelector('.ios-coverflow-header')?.textContent || ''`);
                checks.playlistHasBackBtn = await mainWindow.webContents.executeJavaScript(`!!document.querySelector('.ios-cf-back-btn')`);
                checks.playlistNoTopPillOverlap = await mainWindow.webContents.executeJavaScript(`!document.querySelector('.ios-top-pill-wrap')`);
                node_fs_1.default.writeFileSync(node_path_1.default.join(smokeDir, '03-ios-playlist-coverflow.png'), (await mainWindow.webContents.capturePage()).toPNG());
                // 4) iOS Landscape -> Liked Songs 3D Cover-Flow (Star dock button)
                await mainWindow.webContents.executeJavaScript(`
          (() => {
            const dockBtns = Array.from(document.querySelectorAll('.ios-dock-btn'));
            if (dockBtns[6]) dockBtns[6].click(); // 我喜欢的音乐
          })();
        `);
                await wait(1100);
                node_fs_1.default.writeFileSync(node_path_1.default.join(smokeDir, '04-ios-liked-coverflow.png'), (await mainWindow.webContents.capturePage()).toPNG());
                // 5) iOS Landscape -> Recent Plays 3D Cover-Flow (Clock dock button)
                await mainWindow.webContents.executeJavaScript(`
          (() => {
            const dockBtns = Array.from(document.querySelectorAll('.ios-dock-btn'));
            if (dockBtns[4]) dockBtns[4].click(); // 最近播放
          })();
        `);
                await wait(1000);
                node_fs_1.default.writeFileSync(node_path_1.default.join(smokeDir, '05-ios-recent-coverflow.png'), (await mainWindow.webContents.capturePage()).toPNG());
                // 6) Play the center song in Recent/Liked -> Open Now Playing -> Verify:
                //    (a) NO IosTopBarPill covering 返回主页
                //    (b) Top-right ─ □ × window controls are 100% top-most hit-test clickable (elementFromPoint!)
                //    (c) Open 音效与调节 -> click 返回播放页 -> returns STEP-BY-STEP to Now Playing (NOT main page!)
                await mainWindow.webContents.executeJavaScript(`
          (() => {
            const playFab = document.querySelector('.ios-cf-play');
            if (playFab) playFab.click();
          })();
        `);
                await wait(1800);
                await mainWindow.webContents.executeJavaScript(`
          (() => {
            const trackArea = document.querySelector('.ios-dock-track');
            if (trackArea) trackArea.click();
          })();
        `);
                await wait(800);
                const npHitCheck = await mainWindow.webContents.executeJavaScript(`
          (() => {
            const topPillPresent = !!document.querySelector('.ios-top-pill-wrap');
            const closeBtn = document.querySelector('.win-ctrl-btn.close');
            const r = closeBtn ? closeBtn.getBoundingClientRect() : null;
            const hitEl = r ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
            const closeClickable = !!(hitEl && (hitEl === closeBtn || closeBtn?.contains(hitEl)));
            const minBtn = document.querySelectorAll('.win-ctrl-btn')[0];
            const mr = minBtn ? minBtn.getBoundingClientRect() : null;
            const minHit = mr ? document.elementFromPoint(mr.left + mr.width / 2, mr.top + mr.height / 2) : null;
            const minClickable = !!(minHit && (minHit === minBtn || minBtn?.contains(minHit)));
            const npTopDrag = getComputedStyle(document.querySelector('.np-topbar') || document.body).getPropertyValue('-webkit-app-region');
            return { topPillPresent, closeClickable, minClickable, npTopDrag };
          })();
        `);
                checks.nowPlayingHitTest = npHitCheck;
                node_fs_1.default.writeFileSync(node_path_1.default.join(smokeDir, '06-now-playing-verified.png'), (await mainWindow.webContents.capturePage()).toPNG());
                // Open 音效与调节 from Now Playing
                await mainWindow.webContents.executeJavaScript(`
          (() => {
            const btns = Array.from(document.querySelectorAll('.np-topbar button'));
            const fxBtn = btns.find((b) => b.textContent && b.textContent.includes('音效与调节'));
            if (fxBtn) fxBtn.click();
          })();
        `);
                await wait(600);
                checks.drivingHasReturnToNowPlaying = await mainWindow.webContents.executeJavaScript(`
          (() => {
            const btns = Array.from(document.querySelectorAll('.driving-overlay button'));
            return btns.some((b) => b.textContent && b.textContent.includes('返回播放页'));
          })();
        `);
                checks.drivingTopButtonsHitTest = await mainWindow.webContents.executeJavaScript(`
          (() => {
            const topBtns = Array.from(document.querySelectorAll('.driving-topbar button'));
            const results = topBtns.map((btn) => {
              const r = btn.getBoundingClientRect();
              const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
              const region = getComputedStyle(btn).getPropertyValue('-webkit-app-region').trim();
              return {
                text: (btn.textContent || btn.getAttribute('title') || '').trim(),
                hitOk: !!(hit && (hit === btn || btn.contains(hit))),
                region,
              };
            });
            const npSpacerRegion = (() => {
              const sp = document.querySelector('.np-drag-spacer');
              return sp ? getComputedStyle(sp).getPropertyValue('-webkit-app-region').trim() : 'absent';
            })();
            return { count: results.length, allClickable: results.length >= 3 && results.every((x) => x.hitOk && x.region === 'no-drag'), npSpacerRegion, results };
          })();
        `);
                node_fs_1.default.writeFileSync(node_path_1.default.join(smokeDir, '07-driving-from-nowplaying.png'), (await mainWindow.webContents.capturePage()).toPNG());
                // Click 返回播放页 -> MUST return to Now Playing, NOT Home!
                await mainWindow.webContents.executeJavaScript(`
          (() => {
            const btns = Array.from(document.querySelectorAll('.driving-overlay button'));
            const backBtn = btns.find((b) => b.textContent && b.textContent.includes('返回播放页'));
            if (backBtn) backBtn.click();
          })();
        `);
                await wait(500);
                checks.stepBackReturnedToNowPlaying = await mainWindow.webContents.executeJavaScript(`
          (() => !document.querySelector('.driving-overlay') && !!document.querySelector('.np-topbar'))();
        `);
                node_fs_1.default.writeFileSync(node_path_1.default.join(smokeDir, '08-stepback-to-nowplaying.png'), (await mainWindow.webContents.capturePage()).toPNG());
                // Verify Item 1 (Playback progress persistence written to storage during playback!)
                await mainWindow.webContents.executeJavaScript(`
          (() => {
            const s = document.querySelector('.np-content input[type="range"]');
            if (s) {
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
              setter.call(s, '42');
              s.dispatchEvent(new Event('input', { bubbles: true }));
              s.dispatchEvent(new Event('change', { bubbles: true }));
            }
          })();
        `);
                await wait(350);
                const pbNow = storage.getAll().playbackState;
                checks.playbackPersisted = Boolean(pbNow && pbNow.currentTrack && pbNow.queue && pbNow.queue.length > 0 && pbNow.currentTime >= 0);
                node_fs_1.default.writeFileSync(node_path_1.default.join(smokeDir, 'checks.json'), JSON.stringify(checks, null, 2), 'utf8');
                node_fs_1.default.writeFileSync(node_path_1.default.join(smokeDir, 'console-errors.txt'), errors.join('\n'), 'utf8');
            }
            finally {
                storage.patch({ settings: origSettings, ...(origPlaybackState ? { playbackState: origPlaybackState } : {}) });
                isQuitting = true;
                electron_1.app.quit();
            }
        });
    }
}
function applyLyricsClipShape(win) {
    if (LYRICS_TOP_CLIP <= 0 || win.isDestroyed())
        return;
    const b = win.getBounds();
    win.setShape([
        {
            x: 0,
            y: LYRICS_TOP_CLIP,
            width: Math.max(100, b.width),
            height: Math.max(40, b.height - LYRICS_TOP_CLIP),
        },
    ]);
}
function getLyricsVisibleBounds(win) {
    const b = win.getBounds();
    return {
        x: b.x,
        y: b.y + LYRICS_TOP_CLIP,
        width: b.width,
        height: Math.max(84, b.height - LYRICS_TOP_CLIP),
    };
}
function setLyricsVisibleBounds(win, bounds) {
    const width = Math.max(340, Math.min(1920, Math.round(bounds.width)));
    const height = Math.max(84, Math.min(420, Math.round(bounds.height)));
    const x = Math.round(bounds.x);
    const y = Math.round(bounds.y);
    win.setBounds({ x, y: y - LYRICS_TOP_CLIP, width, height: height + LYRICS_TOP_CLIP }, false);
    applyLyricsClipShape(win);
}
function createDesktopLyricsWindow() {
    if (lyricsWindow && !lyricsWindow.isDestroyed()) {
        applyLyricsClipShape(lyricsWindow);
        lyricsWindow.showInactive();
        lyricsWindow.setAlwaysOnTop(true, 'screen-saver');
        return;
    }
    const st = storage.getAll().settings;
    const display = electron_1.screen.getPrimaryDisplay().workArea;
    const savedW = Math.max(340, Math.min(display.width, Number(st.desktopLyricsWidth) || 860));
    const savedH = Math.max(84, Math.min(420, Number(st.desktopLyricsHeight) || 146));
    const defaultX = Math.round(display.x + (display.width - savedW) / 2);
    const defaultY = Math.round(display.y + display.height - savedH - 28);
    const x = typeof st.desktopLyricsX === 'number' &&
        st.desktopLyricsX >= display.x - savedW + 80 &&
        st.desktopLyricsX <= display.x + display.width - 80
        ? st.desktopLyricsX
        : defaultX;
    const y = typeof st.desktopLyricsY === 'number' &&
        st.desktopLyricsY >= display.y - 20 &&
        st.desktopLyricsY <= display.y + display.height - 40
        ? st.desktopLyricsY
        : defaultY;
    // Windows 11 0-flash zero-white-bar transparent overlay:
    // Extend the HWND upward by LYRICS_TOP_CLIP (48 DIPs) and hard-clip out y = 0..47 via Win32 SetWindowRgn
    // (`setShape`). Even when Win32 DefWindowProc(WM_NCACTIVATE) paints an inactive ~26px white caption strip
    // during cross-app focus switches, those pixels are kernel-clipped before DWM composition -> 0.00ms flash!
    lyricsWindow = new electron_1.BrowserWindow({
        title: '',
        width: savedW,
        height: savedH + LYRICS_TOP_CLIP,
        x,
        y: y - LYRICS_TOP_CLIP,
        minWidth: 340,
        minHeight: 84 + LYRICS_TOP_CLIP,
        maxWidth: 1920,
        maxHeight: 420 + LYRICS_TOP_CLIP,
        frame: false,
        thickFrame: false,
        transparent: true,
        roundedCorners: false,
        hasShadow: false,
        alwaysOnTop: true,
        skipTaskbar: true,
        resizable: false,
        maximizable: false,
        minimizable: false,
        fullscreenable: false,
        focusable: false,
        type: 'toolbar',
        show: false,
        webPreferences: {
            preload: node_path_1.default.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            backgroundThrottling: false,
        },
    });
    lockNavigation(lyricsWindow);
    lyricsWindow.setMenu(null);
    lyricsWindow.setMenuBarVisibility(false);
    lyricsWindow.setAlwaysOnTop(true, 'screen-saver');
    applyLyricsClipShape(lyricsWindow);
    if (st.desktopLyricsLocked) {
        lyricsWindow.setIgnoreMouseEvents(true, { forward: true });
    }
    const onDisplayChanged = () => {
        if (lyricsWindow && !lyricsWindow.isDestroyed())
            applyLyricsClipShape(lyricsWindow);
    };
    electron_1.screen.on('display-metrics-changed', onDisplayChanged);
    lyricsWindow.on('show', () => {
        if (lyricsWindow && !lyricsWindow.isDestroyed())
            applyLyricsClipShape(lyricsWindow);
    });
    lyricsWindow.once('ready-to-show', () => {
        if (lyricsWindow && !lyricsWindow.isDestroyed()) {
            applyLyricsClipShape(lyricsWindow);
            lyricsWindow.showInactive();
            lyricsWindow.setAlwaysOnTop(true, 'screen-saver');
            applyLyricsClipShape(lyricsWindow);
        }
    });
    let boundsTimer = null;
    const scheduleSaveBounds = () => {
        if (lyricsWindow && !lyricsWindow.isDestroyed())
            applyLyricsClipShape(lyricsWindow);
        if (boundsTimer)
            clearTimeout(boundsTimer);
        boundsTimer = setTimeout(() => {
            if (!lyricsWindow || lyricsWindow.isDestroyed())
                return;
            const b = getLyricsVisibleBounds(lyricsWindow);
            const cur = storage.getAll().settings;
            storage.patch({
                settings: {
                    ...cur,
                    desktopLyricsWidth: b.width,
                    desktopLyricsHeight: b.height,
                    desktopLyricsX: b.x,
                    desktopLyricsY: b.y,
                },
            });
        }, 300);
    };
    lyricsWindow.on('resize', scheduleSaveBounds);
    lyricsWindow.on('move', scheduleSaveBounds);
    lyricsWindow.on('closed', () => {
        if (boundsTimer)
            clearTimeout(boundsTimer);
        electron_1.screen.off('display-metrics-changed', onDisplayChanged);
        lyricsWindow = null;
        if (!isQuitting) {
            if (storage.getAll().settings.desktopLyricsEnabled) {
                storage.patch({ settings: { ...storage.getAll().settings, desktopLyricsEnabled: false } });
            }
            broadcastLyrics();
        }
    });
    const devUrl = devServer;
    if (devUrl) {
        void lyricsWindow.loadURL(`${devUrl}/desktop-lyrics.html?clipTop=${LYRICS_TOP_CLIP}`);
    }
    else {
        void lyricsWindow.loadFile(node_path_1.default.join(__dirname, '..', 'dist', 'desktop-lyrics.html'), {
            query: { clipTop: String(LYRICS_TOP_CLIP) },
        });
    }
}
function setupTray() {
    const iconPath = getAppIconPath();
    const img = iconPath ? electron_1.nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 }) : electron_1.nativeImage.createEmpty();
    tray = new electron_1.Tray(img);
    tray.setToolTip('Coda Studio for Windows');
    const rebuildMenu = () => {
        const locked = storage.getAll().settings.desktopLyricsLocked;
        const menu = electron_1.Menu.buildFromTemplate([
            { label: '显示 Coda Studio', click: () => { if (mainWindow?.isMinimized())
                    mainWindow.restore(); mainWindow?.show(); mainWindow?.focus(); } },
            { type: 'separator' },
            { label: '播放 / 暂停', click: () => mainWindow?.webContents.send('coda:control', 'togglePlay') },
            { label: '上一首', click: () => mainWindow?.webContents.send('coda:control', 'prev') },
            { label: '下一首', click: () => mainWindow?.webContents.send('coda:control', 'next') },
            { label: '仅收藏到 Coda 本机', click: () => mainWindow?.webContents.send('coda:control', 'likeLocal') },
            { type: 'separator' },
            { label: '音效与调节控制台', click: () => { mainWindow?.show(); mainWindow?.webContents.send('coda:control', 'toggleDriving'); } },
            {
                label: lyricsWindow ? '关闭桌面歌词' : '开启桌面歌词',
                click: () => { showLyrics(!lyricsWindow || lyricsWindow.isDestroyed()); },
            },
            {
                label: locked ? '解锁桌面歌词鼠标穿透' : '锁定桌面歌词（鼠标穿透）',
                click: () => { lockLyrics(!storage.getAll().settings.desktopLyricsLocked); },
            },
            { type: 'separator' },
            {
                label: '退出 Coda Studio',
                click: () => {
                    isQuitting = true;
                    electron_1.app.quit();
                },
            },
        ]);
        tray?.setContextMenu(menu);
    };
    rebuildTrayMenu = rebuildMenu;
    rebuildMenu();
    tray.on('double-click', () => {
        if (mainWindow?.isMinimized())
            mainWindow.restore();
        mainWindow?.show();
        mainWindow?.focus();
    });
}
let shortcuts;
function registerHotkeys() {
    shortcuts.start();
}
async function importBundledPluginPack() {
    const bundled = getBundledPluginsDir();
    if (!bundled)
        return { plugins: 0, lxSources: 0, dir: null };
    let pluginsCount = 0;
    let lxCount = 0;
    const plugDir = node_path_1.default.join(bundled, '插件包');
    if (node_fs_1.default.existsSync(plugDir)) {
        for (const f of node_fs_1.default.readdirSync(plugDir)) {
            if (f.endsWith('.codaplugin')) {
                try {
                    await pluginHost.installFromArchive(node_path_1.default.join(plugDir, f));
                    pluginsCount++;
                }
                catch (err) {
                    console.warn('[Bundled] Failed installing plugin', f, err);
                }
            }
        }
    }
    const lxDir = node_path_1.default.join(bundled, '音乐源');
    if (node_fs_1.default.existsSync(lxDir)) {
        for (const f of node_fs_1.default.readdirSync(lxDir)) {
            if (f.endsWith('.js')) {
                try {
                    await lxRuntime.importScriptFile(node_path_1.default.join(lxDir, f));
                    lxCount++;
                }
                catch (err) {
                    console.warn('[Bundled] Failed importing LX source', f, err);
                }
            }
        }
    }
    return { plugins: pluginsCount, lxSources: lxCount, dir: bundled };
}
function registerIpcHandlers() {
    // Window controls
    trustedIpc.handle('win:minimize', () => mainWindow?.minimize());
    trustedIpc.handle('win:maximize', () => {
        if (!mainWindow)
            return false;
        if (mainWindow.isFullScreen()) {
            mainWindow.setFullScreen(false);
            return false;
        }
        if (mainWindow.isMaximized())
            mainWindow.unmaximize();
        else
            mainWindow.maximize();
        return mainWindow.isMaximized();
    });
    trustedIpc.handle('win:toggleFullscreen', () => {
        if (!mainWindow || mainWindow.isDestroyed())
            return false;
        const next = !mainWindow.isFullScreen();
        mainWindow.setFullScreen(next);
        return mainWindow.isFullScreen();
    });
    trustedIpc.handle('win:setFullscreen', (_e, flag) => {
        if (!mainWindow || mainWindow.isDestroyed())
            return false;
        mainWindow.setFullScreen(Boolean(flag));
        return mainWindow.isFullScreen();
    });
    trustedIpc.handle('win:isFullscreen', () => Boolean(mainWindow && !mainWindow.isDestroyed() && mainWindow.isFullScreen()));
    trustedIpc.handle('win:close', () => mainWindow?.hide());
    trustedIpc.handle('win:quit', () => { isQuitting = true; electron_1.app.quit(); });
    // Clipboard helpers
    trustedIpc.handle('util:copyText', async (_e, text) => {
        await electron_1.clipboard.writeText(String(text || ''));
        return true;
    });
    trustedIpc.handle('util:readClipboard', () => electron_1.clipboard.readText());
    trustedIpc.handle('util:qrDataUrl', async (_e, text) => qrcode_1.default.toDataURL(text, { width: 220, margin: 2 }));
    // Remote announcement & GitHub release updater (aligned with 91vrvd/Coda)
    trustedIpc.handle('announcement:fetch', async () => announcement_1.fetchRemoteAnnouncement(electron_1.app.getVersion()));
    trustedIpc.handle('updater:check', async () => announcement_1.checkLatestRelease(electron_1.app.getVersion(), storage.getGithubToken()));
    trustedIpc.handle('util:openExternal', async (_e, rawUrl) => {
        if (!announcement_1.isSafeExternalUrl(rawUrl))
            return false;
        await electron_1.shell.openExternal(String(rawUrl));
        return true;
    });
    // Desktop Lyrics Window
    trustedIpc.handle('lyricsWin:toggle', (_e, enabled) => showLyrics(enabled ?? !lyricsWindow));
    trustedIpc.handle('lyricsWin:setLocked', (_e, locked) => lockLyrics(locked));
    trustedIpc.handle('lyricsWin:getBounds', () => {
        if (lyricsWindow && !lyricsWindow.isDestroyed()) {
            return getLyricsVisibleBounds(lyricsWindow);
        }
        const st = storage.getAll().settings;
        return {
            x: st.desktopLyricsX ?? 200,
            y: st.desktopLyricsY ?? 800,
            width: st.desktopLyricsWidth || 860,
            height: st.desktopLyricsHeight || 146,
        };
    });
    let lyricsPersistTimer = null;
    trustedIpc.handle('lyricsWin:setBounds', (_e, bounds) => {
        if (!lyricsWindow || lyricsWindow.isDestroyed())
            return false;
        const width = Math.max(340, Math.min(1920, Math.round(bounds.width)));
        const height = Math.max(84, Math.min(420, Math.round(bounds.height)));
        const x = Math.round(bounds.x);
        const y = Math.round(bounds.y);
        setLyricsVisibleBounds(lyricsWindow, { x, y, width, height });
        if (lyricsPersistTimer)
            clearTimeout(lyricsPersistTimer);
        lyricsPersistTimer = setTimeout(() => {
            const cur = storage.getAll().settings;
            storage.patch({
                settings: {
                    ...cur,
                    desktopLyricsWidth: width,
                    desktopLyricsHeight: height,
                    desktopLyricsX: x,
                    desktopLyricsY: y,
                },
            });
        }, 220);
        return true;
    });
    trustedIpc.handle('audio:setPlayingState', (_e, playing) => {
        try {
            if (playing) {
                if (audioPowerBlockerId == null || !electron_1.powerSaveBlocker.isStarted(audioPowerBlockerId)) {
                    audioPowerBlockerId = electron_1.powerSaveBlocker.start('prevent-app-suspension');
                }
            }
            else if (audioPowerBlockerId != null && electron_1.powerSaveBlocker.isStarted(audioPowerBlockerId)) {
                electron_1.powerSaveBlocker.stop(audioPowerBlockerId);
                audioPowerBlockerId = null;
            }
        }
        catch { /* ignore */ }
        return true;
    });
    trustedIpc.handle('lyricsWin:resetBounds', () => {
        const display = electron_1.screen.getPrimaryDisplay().workArea;
        const w = 860;
        const h = 146;
        const x = Math.round(display.x + (display.width - w) / 2);
        const y = Math.round(display.y + display.height - h - 28);
        storage.patch({
            settings: {
                ...storage.getAll().settings,
                desktopLyricsWidth: w,
                desktopLyricsHeight: h,
                desktopLyricsX: x,
                desktopLyricsY: y,
            },
        });
        if (lyricsWindow && !lyricsWindow.isDestroyed()) {
            setLyricsVisibleBounds(lyricsWindow, { x, y, width: w, height: h });
        }
        return true;
    });
    trustedIpc.on('lyricsWin:update', (_e, payload) => {
        if (lyricsWindow && !lyricsWindow.isDestroyed()) {
            lyricsWindow.webContents.send('coda:lyrics-state', payload);
        }
    });
    trustedIpc.on('lyricsWin:control', (_e, cmd) => {
        if (cmd === 'ready')
            broadcastLyrics();
        else if (cmd === 'close')
            showLyrics(false);
        else if (cmd === 'unlock')
            lockLyrics(false);
        else if (['togglePlay', 'next', 'prev', 'lyricsFontUp', 'lyricsFontDown', 'lyricsToggleLines'].includes(cmd)) {
            mainWindow?.webContents.send('coda:control', cmd);
        }
    });
    trustedIpc.on('yt:login', (_e, music) => youtubePlayer?.login(music === true));
    trustedIpc.on('yt:place', (_e, token, rect) => youtubePlayer?.place(token, rect));
    trustedIpc.handle('yt:open', (_e, request, rect) => {
        if (!youtubePlayer)
            throw new Error('主窗口尚未就绪');
        youtubePlayer.open(request, rect);
    });
    trustedIpc.on('yt:control', (_e, token, action, value) => youtubePlayer?.control(token, action, value));
    trustedIpc.handle('shortcuts:read', () => shortcuts.status());
    trustedIpc.handle('shortcuts:save', (_e, config) => shortcuts.update(config));
    trustedIpc.handle('win:toggleVisibility', () => {
        if (!mainWindow || mainWindow.isDestroyed())
            return;
        if (mainWindow.isVisible() && !mainWindow.isMinimized() && mainWindow.isFocused()) {
            mainWindow.hide();
        }
        else {
            if (mainWindow.isMinimized())
                mainWindow.restore();
            mainWindow.show();
            mainWindow.focus();
        }
    });
    // Storage & Account Clipboard Backup/Restore
    const patchPublic = (partial) => {
        const { accounts, downloadedTracks, localTracks, ...safe } = partial;
        storage.patch(safe);
        return true;
    };
    trustedIpc.handle('storage:getAll', () => ({ ...storage.getAll(), accounts: storage.publicAccounts() }));
    trustedIpc.handle('storage:patch', (_e, partial) => patchPublic(partial));
    trustedIpc.handle('accounts:save', async (_e, sid, account) => {
        if ((0, youtube_1.isYouTube)(sid) && account === null)
            await youtubePlayer?.logout();
        const accounts = { ...storage.getAll().accounts };
        if (account?.credentials)
            accounts[sid] = { ...account, sourceId: sid, savedAt: Date.now() };
        else
            delete accounts[sid];
        storage.patch({ accounts });
        if (account && !electron_1.safeStorage.isEncryptionAvailable())
            mainWindow?.webContents.send('coda:toast', '安全存储不可用，登录仅在本次运行生效');
        return storage.publicAccounts();
    });
    trustedIpc.handle('accounts:restore', async (_e, sid) => {
        const account = storage.getAll().accounts[sid];
        if (account?.credentials && pluginHost.hasCapability(sid, 'auth@1', 'restoreSession')) {
            await pluginHost.invoke(sid, 'auth@1', 'restoreSession', [account.credentials]);
        }
    });
    trustedIpc.on('storage:patchSync', (e, partial) => {
        try {
            patchPublic(partial);
            e.returnValue = true;
        }
        catch {
            e.returnValue = false;
        }
    });
    trustedIpc.on('storage:savePlayback', (_e, state) => {
        try {
            storage.savePlaybackState(state);
        }
        catch { /* ignore */ }
    });
    trustedIpc.on('storage:savePlaybackSync', (e, state) => {
        try {
            storage.savePlaybackState(state);
            e.returnValue = true;
        }
        catch {
            e.returnValue = false;
        }
    });
    trustedIpc.handle('accounts:exportClipboard', async () => {
        const payload = JSON.stringify({
            codaAccountsBackup: 1,
            exportedAt: Date.now(),
            accounts: storage.getAll().accounts,
        });
        if (!electron_1.safeStorage.isEncryptionAvailable())
            throw new Error('安全存储不可用，暂不能导出');
        await electron_1.clipboard.writeText('CodaSecure1.' + electron_1.safeStorage.encryptString(payload).toString('base64'));
        return Object.keys(storage.getAll().accounts).length;
    });
    trustedIpc.handle('accounts:importClipboard', async () => {
        const text = (await electron_1.clipboard.readText()).trim();
        if (!text)
            throw new Error('剪贴板为空');
        if (!text.startsWith('CodaSecure1.'))
            throw new Error('请选择本机当前 Windows 用户导出的加密备份');
        const parsed = JSON.parse(electron_1.safeStorage.decryptString(Buffer.from(text.slice('CodaSecure1.'.length), 'base64')));
        const incoming = parsed?.accounts;
        if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming))
            throw new Error('登录备份无效');
        const merged = { ...storage.getAll().accounts, ...incoming };
        storage.patch({ accounts: merged });
        let restored = 0;
        for (const [sid, acc] of Object.entries(incoming)) {
            if (acc?.credentials && pluginHost.hasCapability(sid, 'auth@1', 'restoreSession')) {
                try {
                    await pluginHost.invoke(sid, 'auth@1', 'restoreSession', [acc.credentials]);
                    restored++;
                }
                catch { /* ignore */ }
            }
        }
        return { total: Object.keys(incoming).length, restored, accounts: storage.publicAccounts() };
    });
    // Local Music & Files (Async Worker Scanner: A6, E1, E2)
    const runAsyncLocalScan = async (folders, files, fileOrigin = 'user') => {
        const existingList = storage.getAll().localTracks;
        const existingByPath = {};
        for (const t of existingList) {
            if (t.localPath && t.fileMeta) {
                existingByPath[t.localPath.toLowerCase()] = {
                    id: t.id,
                    size: t.fileMeta.size,
                    mtimeMs: t.fileMeta.mtimeMs,
                    partialHash: t.fileMeta.partialHash,
                };
            }
        }
        const workerInput = {
            folders,
            files,
            coverCacheDir: audioProxy.getCoverCacheDir(),
            existingByPath,
            fileOrigin,
        };
        const rawWorkerScript = node_path_1.default.join(__dirname, 'localScannerWorker.js');
        const unpackedWorkerScript = rawWorkerScript.replace(/app\.asar([\\/])/i, 'app.asar.unpacked$1');
        const workerScript = node_fs_1.default.existsSync(unpackedWorkerScript) ? unpackedWorkerScript : rawWorkerScript;
        const scanResult = await new Promise((resolve, reject) => {
            const fallbackSync = () => {
                try {
                    resolve((0, localScannerWorker_1.runScanSync)(workerInput, (done, total, current) => {
                        mainWindow?.webContents.send('coda:scan-progress', { done, total, current });
                    }));
                }
                catch (e) {
                    reject(e);
                }
            };
            if (!node_fs_1.default.existsSync(workerScript)) {
                fallbackSync();
                return;
            }
            let settled = false;
            try {
                const worker = new node_worker_threads_1.Worker(workerScript, { workerData: workerInput });
                worker.on('message', (msg) => {
                    if (msg?.type === 'progress') {
                        mainWindow?.webContents.send('coda:scan-progress', {
                            done: msg.done,
                            total: msg.total,
                            current: msg.current,
                        });
                    }
                    else if (msg?.type === 'done' && !settled) {
                        settled = true;
                        resolve(msg);
                    }
                });
                worker.on('error', () => {
                    if (!settled) {
                        settled = true;
                        fallbackSync();
                    }
                });
                worker.on('exit', (code) => {
                    if (code !== 0 && !settled) {
                        settled = true;
                        fallbackSync();
                    }
                });
            }
            catch {
                fallbackSync();
            }
        });
        const map = new Map();
        for (const t of existingList) {
            if (t.localPath) {
                const enriched = t.coverHash && !t.coverUrl ? { ...t, coverUrl: audioProxy.getLocalCoverUrl(t.coverHash) } : t;
                map.set(t.localPath.toLowerCase(), enriched);
            }
        }
        const now = Date.now();
        for (const item of scanResult.tracks) {
            const coverUrl = audioProxy.getLocalCoverUrl(item.coverHash);
            const track = {
                id: item.id,
                source: 'local',
                title: item.title,
                artists: item.artists,
                album: item.album,
                durationMs: item.durationMs,
                coverUrl,
                localPath: item.localPath,
                fileOrigin: item.fileOrigin,
                fileMeta: item.fileMeta,
                quality: item.quality,
                qualityDisplay: item.qualityDisplay,
                codec: item.codec,
                bitrateKbps: item.bitrateKbps,
                sampleRate: item.sampleRate,
                bitDepth: item.bitDepth,
                year: item.year,
                trackNumber: item.trackNumber,
                composer: item.composer,
                lyricist: item.lyricist,
                isrc: item.isrc,
                coverHash: item.coverHash,
                hasEmbeddedLyrics: item.hasEmbeddedLyrics,
            };
            map.set(item.localPath.toLowerCase(), track);
            libraryDb?.upsertMedia({
                id: track.id,
                source: 'local',
                fileOrigin: item.fileOrigin,
                filePath: item.localPath,
                size: item.fileMeta.size,
                mtimeMs: item.fileMeta.mtimeMs,
                partialHash: item.fileMeta.partialHash,
                codec: item.codec,
                quality: item.quality,
                qualityDisplay: item.qualityDisplay,
                bitrateKbps: item.bitrateKbps,
                sampleRate: item.sampleRate,
                bitDepth: item.bitDepth,
                durationMs: item.durationMs,
                title: item.title,
                artists: item.artists,
                album: item.album,
                year: item.year,
                trackNumber: item.trackNumber,
                composer: item.composer,
                lyricist: item.lyricist,
                isrc: item.isrc,
                coverHash: item.coverHash,
                hasEmbeddedLyrics: item.hasEmbeddedLyrics,
                updatedAt: now,
            });
        }
        const nextLocal = Array.from(map.values());
        const curSettings = storage.getAll().settings;
        const watched = Array.from(new Set([...(curSettings.watchedFolders || []), ...folders.filter(Boolean)]));
        storage.patch({ localTracks: nextLocal, settings: { ...curSettings, watchedFolders: watched } });
        return nextLocal;
    };
    trustedIpc.handle('local:pickFolder', async () => {
        const res = await electron_1.dialog.showOpenDialog({ properties: ['openDirectory'] });
        if (res.canceled || !res.filePaths[0])
            return null;
        return await runAsyncLocalScan([res.filePaths[0]], [], 'user');
    });
    trustedIpc.handle('local:pickFiles', async () => {
        const res = await electron_1.dialog.showOpenDialog({
            properties: ['openFile', 'multiSelections'],
            filters: [{ name: '音频文件', extensions: ['mp3', 'flac', 'wav', 'm4a', 'ogg', 'aac', 'opus', 'wma'] }],
        });
        if (res.canceled || !res.filePaths.length)
            return null;
        return await runAsyncLocalScan([], res.filePaths, 'user');
    });
    trustedIpc.handle('local:scanDownloadsFolder', async () => {
        // Strictly preserve origin='user' for files not tracked as Coda downloads!
        const knownDownloads = new Set(storage.getAll().downloadedTracks.map((t) => (t.downloadedPath ? node_path_1.default.resolve(t.downloadedPath).toLowerCase() : '')));
        const dlDir = audioProxy.getDownloadsDir();
        const candidates = [];
        try {
            for (const name of node_fs_1.default.readdirSync(dlDir)) {
                const full = node_path_1.default.resolve(node_path_1.default.join(dlDir, name));
                if (!knownDownloads.has(full.toLowerCase()))
                    candidates.push(full);
            }
        }
        catch { /* ignore */ }
        if (candidates.length === 0)
            return storage.getAll().localTracks;
        return await runAsyncLocalScan([], candidates, 'user');
    });
    trustedIpc.handle('local:scanPaths', async (_e, folders, files = []) => {
        return await runAsyncLocalScan(folders || [], files || [], 'user');
    });
    trustedIpc.handle('local:pickAudioFile', async () => {
        const res = await electron_1.dialog.showOpenDialog({
            properties: ['openFile'],
            filters: [{ name: 'Audio / Video', extensions: ['mp3', 'wav', 'flac', 'm4a', 'ogg', 'aac', 'mp4', 'webm'] }],
        });
        if (res.canceled || !res.filePaths[0])
            return null;
        const fp = res.filePaths[0];
        return { path: fp, name: node_path_1.default.basename(fp), proxyUrl: audioProxy.registerStream({ localPath: fp }) };
    });
    trustedIpc.handle('local:streamPath', (_e, localPath) => audioProxy.registerStream({ localPath }));
    // Plugin Management
    trustedIpc.handle('plugins:list', () => ({
        plugins: pluginHost.listPlugins(),
        sources: pluginHost.listActiveSources(),
        bundledAvailable: !!getBundledPluginsDir(),
    }));
    trustedIpc.handle('plugins:installFile', async (_e, filePath) => {
        if (!filePath) {
            const res = await electron_1.dialog.showOpenDialog({
                properties: ['openFile', 'multiSelections'],
                filters: [{ name: 'Coda Plugin', extensions: ['codaplugin', 'zip'] }],
            });
            if (res.canceled || !res.filePaths.length)
                return null;
            const results = [];
            for (const fp of res.filePaths)
                results.push(await pluginHost.installFromArchive(fp));
            return results;
        }
        return [await pluginHost.installFromArchive(filePath)];
    });
    trustedIpc.handle('plugins:installUrl', async (_e, url) => pluginHost.installFromUrl(url));
    trustedIpc.handle('plugins:setEnabled', async (_e, pluginId, enabled) => pluginHost.setPluginEnabled(pluginId, enabled));
    trustedIpc.handle('plugins:remove', async (_e, pluginId) => {
        await pluginHost.removePlugin(pluginId);
        return true;
    });
    trustedIpc.handle('plugins:fetchRepo', async (_e, repoUrl) => {
        const headers = { 'User-Agent': 'Coda-Windows/0.1.7' };
        try {
            const u = new URL(repoUrl);
            const token = storage.getGithubToken();
            if (token && u.protocol === 'https:' && ['github.com', 'api.github.com', 'raw.githubusercontent.com'].includes(u.hostname.toLowerCase())) {
                headers.Authorization = `Bearer ${token}`;
            }
        }
        catch { /* ignore */ }
        const resp = await fetch(repoUrl, { headers });
        if (resp.status === 403 && /github/i.test(repoUrl)) {
            throw new Error('GitHub 返回 HTTP 403 限流，请在「设置 → 自定义音源」配置个人 GitHub Token 后重试');
        }
        if (!resp.ok)
            throw new Error(`HTTP ${resp.status}`);
        return await resp.json();
    });
    trustedIpc.handle('plugins:importBundled', async () => importBundledPluginPack());
    // Plugin invocation (suppresses noisy auth-required stack traces in stderr while still returning structured error)
    trustedIpc.handle('plugins:invoke', async (_e, sourceId, capability, member, args = []) => {
        const result = await pluginHost.invoke(sourceId, capability, member, args);
        if ((0, youtube_1.isYouTube)(sourceId) && capability === 'auth@1' && member === 'webLogin')
            youtubePlayer?.refreshLogin();
        return result;
    });
    // LX Custom Sources (incl. Latency Benchmark, Clear Stats, Clipboard Import/Export)
    trustedIpc.handle('lx:list', () => lxRuntime.listSources());
    trustedIpc.handle('lx:importFile', async () => {
        const res = await electron_1.dialog.showOpenDialog({
            properties: ['openFile', 'multiSelections'],
            filters: [{ name: 'LX Music Source Script', extensions: ['js'] }],
        });
        if (res.canceled || !res.filePaths.length)
            return null;
        const out = [];
        for (const fp of res.filePaths)
            out.push(await lxRuntime.importScriptFile(fp));
        return out;
    });
    trustedIpc.handle('lx:discover', (_e, url) => (0, lxRepository_1.discoverLX)(url, storage.getGithubToken()));
    trustedIpc.handle('lx:importUrl', async (_e, url) => lxRuntime.importScriptFromUrl(url, storage.getGithubToken()));
    trustedIpc.handle('githubToken:status', () => storage.getGithubTokenStatus());
    trustedIpc.handle('githubToken:set', (_e, token) => storage.setGithubToken(token));
    trustedIpc.handle('lx:setEnabled', async (_e, id, enabled) => lxRuntime.setEnabled(id, enabled));
    trustedIpc.handle('lx:remove', async (_e, id) => { await lxRuntime.removeSource(id); return true; });
    trustedIpc.handle('lx:smartSort', () => lxRuntime.smartSortByPerformance());
    trustedIpc.handle('lx:clearStats', () => lxRuntime.clearStats());
    trustedIpc.handle('lx:benchmark', async () => lxRuntime.benchmarkLatency(async (url, enc) => {
        const p = await (0, audioProxy_1.probeAudioUrl)(url, { encryption: enc });
        return p.ok;
    }));
    trustedIpc.handle('lx:exportClipboard', async () => {
        const json = lxRuntime.exportBundleJson();
        await electron_1.clipboard.writeText(json);
        return lxRuntime.listSources().length;
    });
    trustedIpc.handle('lx:importClipboard', async () => {
        const txt = await electron_1.clipboard.readText();
        return await lxRuntime.importFromClipboardText(txt);
    });
    // Query quality options from plugin if available
    trustedIpc.handle('audio:qualityOptions', async (_e, track) => {
        if (pluginHost.hasCapability(track.source, 'playback.audio@1', 'qualityOptions')) {
            try {
                const opts = await pluginHost.invoke(track.source, 'playback.audio@1', 'qualityOptions', [
                    { id: track.id, title: track.title, artists: track.artists, album: track.album, durationMs: track.durationMs, data: track.data },
                ]);
                if (Array.isArray(opts) && opts.length > 0)
                    return opts;
            }
            catch { /* fallback to standard list */ }
        }
        return [
            { quality: 'standard', title: '标准 128k' },
            { quality: 'higher', title: '较高 192k' },
            { quality: 'exhigh', title: '极高 320k' },
            { quality: 'lossless', title: '无损 FLAC 16bit' },
            { quality: 'hires', title: 'Hi-Res 24bit' },
            { quality: 'jyeffect', title: '高清臻音' },
            { quality: 'sky', title: '沉浸全景声' },
            { quality: 'jymaster', title: '超清母带' },
        ];
    });
    // Hardened Audio Resolution with real HTTP/Magic-byte Probing, Trial Clip Detection & Full Fallback!
    trustedIpc.handle('audio:resolve', async (_e, track, desiredQuality = 'lossless', options) => {
        const mode = options?.preferredMode || 'auto';
        const globalMode = options?.audioSourceMode === 'official' || options?.audioSourceMode === 'custom'
            ? options.audioSourceMode
            : 'auto';
        const bypassCache = Boolean(options?.bypassCache);
        const excluded = new Set(options?.excludeProviders || []);
        const allowLxInAuto = globalMode !== 'official';
        const preferLxInAuto = globalMode === 'custom';
        // 1. Local or Downloaded file (unless user explicitly forces an online source)
        if (mode === 'auto') {
            if (!excluded.has('local') && track.localPath && node_fs_1.default.existsSync(track.localPath)) {
                const meta = !track.quality || track.quality === 'unknown' ? (0, audioMeta_1.readAudioMetadata)(track.localPath) : null;
                return {
                    proxyUrl: audioProxy.registerStream({ localPath: track.localPath, bypassCache }),
                    quality: track.quality || meta?.quality || 'unknown',
                    qualityDisplay: track.qualityDisplay || meta?.qualityDisplay,
                    bitrate: track.bitrateKbps || meta?.bitrateKbps,
                    format: track.codec || meta?.codec,
                    provider: '本地文件',
                    providerKey: 'local',
                    rawUrl: track.localPath,
                };
            }
            if (!excluded.has('downloaded') && track.downloadedPath && node_fs_1.default.existsSync(track.downloadedPath)) {
                const meta = !track.quality || track.quality === 'unknown' ? (0, audioMeta_1.readAudioMetadata)(track.downloadedPath) : null;
                return {
                    proxyUrl: audioProxy.registerStream({ localPath: track.downloadedPath, bypassCache }),
                    quality: track.quality || meta?.quality || 'unknown',
                    qualityDisplay: track.qualityDisplay || meta?.qualityDisplay,
                    bitrate: track.bitrateKbps || meta?.bitrateKbps,
                    format: track.codec || meta?.codec,
                    provider: '已下载离线',
                    providerKey: 'downloaded',
                    rawUrl: track.downloadedPath,
                };
            }
        }
        if (track.source === 'local')
            throw new Error('本地文件不可用，请检查磁盘或重新扫描');
        const errors = [];
        let trialFallback = null;
        const acctScope = storage.getAll().accounts[track.source]?.userId || 'anon';
        const makeCacheKey = (sid, id, q, pKey, isTrial) => isTrial || (0, youtube_1.isYouTube)(sid) ? undefined : `${sid}:${id}:${q}:${pKey}:${acctScope}`;
        const tryPluginDirect = async (targetSourceId, songObj, label, overrideQuality) => {
            const pKey = `plugin:${targetSourceId}`;
            if (excluded.has(pKey))
                return null;
            if (!pluginHost.hasCapability(targetSourceId, 'playback.audio@1', 'getAudioSource'))
                return null;
            try {
                const reqQ = overrideQuality || desiredQuality;
                const res = await pluginHost.invoke(targetSourceId, 'playback.audio@1', 'getAudioSource', [songObj, reqQ]);
                if (res?.url && /^https?:\/\//i.test(res.url)) {
                    const probe = await (0, audioProxy_1.probeAudioUrl)(res.url, {
                        encryption: res.encryption,
                        expectedDurationMs: track.durationMs,
                        formatHint: res.format,
                    });
                    if (!probe.ok) {
                        errors.push(`${label}: ${probe.reason || '流不可用'}`);
                        return null;
                    }
                    const actualQ = res.quality || reqQ;
                    const candidate = {
                        proxyUrl: audioProxy.registerStream({
                            url: res.url,
                            encryption: res.encryption,
                            mimeType: probe.mimeType,
                            cacheKey: makeCacheKey(targetSourceId, String(songObj?.id || track.id), actualQ, pKey, probe.isLikelyTrial),
                            bypassCache,
                        }),
                        quality: actualQ,
                        bitrate: res.bitrate,
                        format: res.format,
                        mimeType: probe.mimeType,
                        provider: label,
                        providerKey: pKey,
                        rawUrl: res.url,
                        encryption: res.encryption,
                        isTrial: probe.isLikelyTrial,
                    };
                    if (probe.isLikelyTrial && mode === 'auto') {
                        // Keep as backup if full-length LX source fails!
                        if (!trialFallback)
                            trialFallback = candidate;
                        errors.push(`${label}: 仅返回试听片段，继续匹配完整版`);
                        return null;
                    }
                    return candidate;
                }
            }
            catch (err) {
                errors.push(`${label}: ${err?.message || err}`);
            }
            return null;
        };
        const songArg = {
            id: track.id,
            title: track.title,
            artists: track.artists,
            album: track.album,
            durationMs: track.durationMs,
            fee: track.fee,
            kind: track.kind,
            data: track.data,
        };
        // G1: Cloud Drive original uploaded file takes STRICT priority over desired quality and pinned LX sources!
        const isCloudTrack = track.kind === 'cloud' ||
            Boolean(track.cloudMeta?.cloudId || track.cloudMeta?.fileId || track.data?.cloudId || track.data?.isCloud);
        if (isCloudTrack) {
            const cloudDirect = await tryPluginDirect(track.source, songArg, '云盘原文件', 'lossless');
            if (cloudDirect) {
                return { ...cloudDirect, isCloudOriginal: true };
            }
            if (storage.getAll().settings.cloudOriginalOnly) {
                throw new Error('云盘原文件当前不可用，已开启「仅播云盘原文件」，未自动替换为平台曲库版本');
            }
        }
        const lxValidator = async (cand) => {
            const pr = await (0, audioProxy_1.probeAudioUrl)(cand.url, {
                encryption: cand.encryption,
                expectedDurationMs: track.durationMs,
            });
            if (!pr.ok)
                return { ok: false, reason: pr.reason };
            if (pr.isLikelyTrial && mode === 'auto')
                return { ok: false, reason: '试听片段' };
            return { ok: true, mimeType: pr.mimeType };
        };
        const excludedLx = Array.from(excluded).filter((k) => k.startsWith('lx:')).map((k) => k.slice(3));
        // Mode A: User pinned a specific LX custom source (`lx:<id>`) — STRICT lock (never silently switch!)
        if (mode.startsWith('lx:')) {
            const scriptId = mode.slice(3);
            if (!excluded.has(mode)) {
                const hit = await lxRuntime.resolveFromLX(track.source, songArg, desiredQuality, scriptId, lxValidator, excludedLx, true, true);
                if (hit) {
                    return {
                        proxyUrl: audioProxy.registerStream({ url: hit.url, encryption: hit.encryption, mimeType: hit.mimeType, cacheKey: makeCacheKey(track.source, String(track.id), hit.quality || desiredQuality, `lx:${hit.scriptId}`, false), bypassCache }),
                        quality: hit.quality,
                        mimeType: hit.mimeType,
                        provider: `自定义音源 · ${hit.scriptName}`,
                        providerKey: `lx:${hit.scriptId}`,
                        rawUrl: hit.url,
                        encryption: hit.encryption,
                    };
                }
            }
            throw new Error('所选自定义音源当前不可用（已锁定此音源，未自动切换）');
        }
        // Mode B: User pinned a specific playback platform (`platform:<sourceId>`) — STRICT lock
        if (mode.startsWith('platform:')) {
            const targetSid = mode.slice(9);
            if (targetSid === track.source) {
                const direct = await tryPluginDirect(track.source, songArg, `${track.source} 官方直连`);
                if (direct)
                    return direct;
                if (allowLxInAuto) {
                    const lxSame = await lxRuntime.resolveFromLX(track.source, songArg, desiredQuality, undefined, lxValidator, excludedLx);
                    if (lxSame) {
                        return {
                            proxyUrl: audioProxy.registerStream({ url: lxSame.url, encryption: lxSame.encryption, mimeType: lxSame.mimeType, cacheKey: makeCacheKey(track.source, String(track.id), lxSame.quality || desiredQuality, `lx:${lxSame.scriptId}`, false), bypassCache }),
                            quality: lxSame.quality,
                            mimeType: lxSame.mimeType,
                            provider: `${track.source} · ${lxSame.scriptName}`,
                            providerKey: `lx:${lxSame.scriptId}`,
                            rawUrl: lxSame.url,
                            encryption: lxSame.encryption,
                        };
                    }
                }
            }
            else if (pluginHost.hasCapability(targetSid, 'search@1', 'searchSongs')) {
                try {
                    const page = await pluginHost.invoke(targetSid, 'search@1', 'searchSongs', [`${track.title} ${track.artists}`.trim(), 5, 0]);
                    let best = (0, trackMatch_1.matchTrack)(track, page?.items);
                    if (!best) {
                        const fallbackQuery = (0, trackMatch_1.buildArtistAlbumFallbackQuery)(track);
                        if (fallbackQuery) {
                            const fbPage = await pluginHost.invoke(targetSid, 'search@1', 'searchSongs', [fallbackQuery, 8, 0]);
                            best = (0, trackMatch_1.matchTrack)(track, fbPage?.items);
                        }
                    }
                    if (best) {
                        const direct = await tryPluginDirect(targetSid, best, `${targetSid} 跨平台直连`);
                        if (direct)
                            return direct;
                        if (allowLxInAuto) {
                            const altTrack = {
                                id: String(best.id),
                                title: String(best.title || track.title),
                                artists: Array.isArray(best.artists) ? best.artists.map((a) => a.name).join('、') : String(best.artists || ''),
                                album: typeof best.album === 'string' ? best.album : best.album?.name || '',
                                durationMs: best.durationMs,
                                data: best.data,
                            };
                            const lxAlt = await lxRuntime.resolveFromLX(targetSid, altTrack, desiredQuality, undefined, lxValidator, excludedLx);
                            if (lxAlt) {
                                return {
                                    proxyUrl: audioProxy.registerStream({ url: lxAlt.url, encryption: lxAlt.encryption, mimeType: lxAlt.mimeType, cacheKey: makeCacheKey(targetSid, String(altTrack.id || track.id), lxAlt.quality || desiredQuality, `lx:${lxAlt.scriptId}`, false), bypassCache }),
                                    quality: lxAlt.quality,
                                    mimeType: lxAlt.mimeType,
                                    provider: `${targetSid} · ${lxAlt.scriptName}`,
                                    providerKey: `lx:${lxAlt.scriptId}`,
                                    rawUrl: lxAlt.url,
                                    encryption: lxAlt.encryption,
                                };
                            }
                        }
                    }
                }
                catch (err) {
                    errors.push(`${targetSid}: ${err?.message || err}`);
                }
            }
            throw new Error(`所选平台 ${targetSid} 当前不可用（已锁定此平台，未自动切换）`);
        }
        // Mode C: Force current platform plugin — STRICT lock
        if (mode === 'plugin') {
            const direct = await tryPluginDirect(track.source, songArg, `${track.source} 官方直连`);
            if (direct)
                return direct;
            throw new Error(`${track.source} 官方直连当前不可用（已锁定官方直连，未自动切换）`);
        }
        // The embedded player supplies no audio stream. On leaving the detail
        // page, use an independent recording only and never recurse into video.
        if (options?.youtubeReturn && mode === 'auto' && (0, youtube_1.isYouTube)(track.source)) {
            const { localTracks, downloadedTracks } = storage.getAll();
            const sameId = downloadedTracks.find(t => t.id === track.id && t.source === track.source);
            const local = sameId || (0, trackMatch_1.matchVideoAudio)(track, [...downloadedTracks, ...localTracks]
                .filter(t => !!(t.localPath || t.downloadedPath)));
            const file = local?.downloadedPath || local?.localPath;
            if (file && !excluded.has('library') && node_fs_1.default.existsSync(file)) {
                return { proxyUrl: audioProxy.registerStream({ localPath: file }), provider: '本地曲库', providerKey: 'library', rawUrl: file };
            }
            if (!options.youtubeReturn.triedDirect) {
                const direct = await tryPluginDirect(track.source, songArg, '音频直连');
                if (direct)
                    return direct;
            }
            if (!options.youtubeReturn.matchOthers || !track.durationMs || !track.artists)
                return null;
            const sources = pluginHost.listActiveSources().filter(alt => !(0, youtube_1.isYouTube)(alt.id) && !excluded.has('plugin:' + alt.id) &&
                pluginHost.hasCapability(alt.id, 'search@1', 'searchSongs') &&
                pluginHost.hasCapability(alt.id, 'playback.audio@1', 'getAudioSource'));
            const search = Promise.any(sources.map(async (alt) => {
                const result = await pluginHost.invoke(alt.id, 'search@1', 'searchSongs', [track.title + ' ' + track.artists, 5, 0]);
                const other = (0, trackMatch_1.matchVideoAudio)(track, result?.items);
                if (other) {
                    const stream = await tryPluginDirect(alt.id, other, alt.shortName || alt.id);
                    if (stream)
                        return stream;
                }
                throw new Error('没有可续听的同曲音频');
            })).catch(() => null);
            return Promise.race([search, new Promise(resolve => setTimeout(() => resolve(null), 6500))]);
        }
        // Mode D: Smart Auto Resolution (honors global audioSourceMode: auto | official | custom)
        const preferHQWait = storage.getAll().settings.preferHighQualityWait !== false;
        const desiredRank = (0, lxRuntime_1.qualityTierRank)(desiredQuality);
        let lowerDirectFallback = null;
        if (preferLxInAuto && allowLxInAuto) {
            const lxFirst = await lxRuntime.resolveFromLX(track.source, songArg, desiredQuality, undefined, lxValidator, excludedLx, preferHQWait);
            if (lxFirst) {
                return {
                    proxyUrl: audioProxy.registerStream({ url: lxFirst.url, encryption: lxFirst.encryption, mimeType: lxFirst.mimeType, cacheKey: makeCacheKey(track.source, String(track.id), lxFirst.quality || desiredQuality, `lx:${lxFirst.scriptId}`, false), bypassCache }),
                    quality: lxFirst.quality,
                    mimeType: lxFirst.mimeType,
                    provider: `音源 · ${lxFirst.scriptName}`,
                    providerKey: `lx:${lxFirst.scriptId}`,
                    rawUrl: lxFirst.url,
                    encryption: lxFirst.encryption,
                };
            }
        }
        // 1) Try primary platform plugin (probe rejects 403/HTML/broken & holds 30s VIP trial as backup)
        if (mode === 'auto') {
            const direct = await tryPluginDirect(track.source, songArg, `${track.source} 直连`);
            if (direct) {
                const gotRank = (0, lxRuntime_1.qualityTierRank)(direct.quality);
                const hasEnabledLx = allowLxInAuto && !(0, youtube_1.isYouTube)(track.source) && lxRuntime.listSources().some((s) => s.enabled && s.loaded);
                if (preferHQWait && desiredRank >= 4 && gotRank > 0 && gotRank < 4 && hasEnabledLx) {
                    lowerDirectFallback = direct;
                }
                else {
                    return direct;
                }
            }
        }
        // In smart mode, an unavailable original should go to the official
        // player before any similarly named recording on another platform.
        if (options?.youtubeDirectOnly && (0, youtube_1.isYouTube)(track.source)) {
            return lowerDirectFallback || null; // Expected hand-off to the visible official player.
        }
        // 2) Try enabled LX custom sources for current platform (skipped in 'official' mode)
        if (allowLxInAuto && !preferLxInAuto) {
            const lxHit = await lxRuntime.resolveFromLX(track.source, songArg, desiredQuality, undefined, lxValidator, excludedLx, preferHQWait);
            if (lxHit) {
                if (!lowerDirectFallback || (0, lxRuntime_1.qualityTierRank)(lxHit.quality) >= (0, lxRuntime_1.qualityTierRank)(lowerDirectFallback.quality)) {
                    return {
                        proxyUrl: audioProxy.registerStream({ url: lxHit.url, encryption: lxHit.encryption, mimeType: lxHit.mimeType, cacheKey: makeCacheKey(track.source, String(track.id), lxHit.quality || desiredQuality, `lx:${lxHit.scriptId}`, false), bypassCache }),
                        quality: lxHit.quality,
                        mimeType: lxHit.mimeType,
                        provider: `音源 · ${lxHit.scriptName}`,
                        providerKey: `lx:${lxHit.scriptId}`,
                        rawUrl: lxHit.url,
                        encryption: lxHit.encryption,
                    };
                }
            }
        }
        if (lowerDirectFallback)
            return lowerDirectFallback;
        // 3) Parallel Cross-platform match fallback (normal title+artist first; artist+album ONLY on total miss)
        const searchableSources = pluginHost.listActiveSources()
            .filter((s) => s.id !== track.source && pluginHost.hasCapability(s.id, 'search@1', 'searchSongs'));
        const query = `${track.title} ${track.artists}`.trim();
        const runCrossSearch = async (searchQuery, limit) => (await Promise.all(searchableSources.map(async (alt) => {
            try {
                const page = await Promise.race([
                    pluginHost.invoke(alt.id, 'search@1', 'searchSongs', [searchQuery, limit, 0]),
                    new Promise((r) => setTimeout(() => r(null), 4000)),
                ]);
                const best = (0, trackMatch_1.matchTrack)(track, page?.items);
                return best ? { alt, best } : null;
            }
            catch {
                return null;
            }
        }))).filter(Boolean);
        let searchHits = await runCrossSearch(query, 5);
        if (!searchHits.length) {
            const fallbackQuery = (0, trackMatch_1.buildArtistAlbumFallbackQuery)(track);
            if (fallbackQuery && fallbackQuery !== query) {
                searchHits = await runCrossSearch(fallbackQuery, 8);
            }
        }
        // Try direct plugins across matched platforms in parallel first
        const firstCrossDirect = await Promise.any(searchHits.map(async ({ alt, best }) => {
            const stream = await tryPluginDirect(alt.id, best, `跨平台 (${alt.shortName})`);
            if (!stream)
                throw new Error('此平台不可用');
            return stream;
        })).catch(() => null);
        if (firstCrossDirect)
            return firstCrossDirect;
        // Try LX racing on matched platforms (skipped in 'official' mode)
        if (allowLxInAuto) {
            for (const { alt, best } of searchHits) {
                const altTrack = {
                    id: String(best.id),
                    title: String(best.title || track.title),
                    artists: Array.isArray(best.artists) ? best.artists.map((a) => a.name).join('、') : String(best.artists || ''),
                    album: typeof best.album === 'string' ? best.album : best.album?.name || '',
                    durationMs: best.durationMs,
                    data: best.data,
                };
                const lxAlt = await lxRuntime.resolveFromLX(alt.id, altTrack, desiredQuality, undefined, lxValidator, excludedLx);
                if (lxAlt) {
                    return {
                        proxyUrl: audioProxy.registerStream({ url: lxAlt.url, encryption: lxAlt.encryption, mimeType: lxAlt.mimeType, cacheKey: makeCacheKey(alt.id, String(altTrack.id || track.id), lxAlt.quality || desiredQuality, `lx:${lxAlt.scriptId}`, false), bypassCache }),
                        quality: lxAlt.quality,
                        mimeType: lxAlt.mimeType,
                        provider: `跨平台 · ${alt.shortName} · ${lxAlt.scriptName}`,
                        providerKey: `lx:${lxAlt.scriptId}`,
                        rawUrl: lxAlt.url,
                        encryption: lxAlt.encryption,
                    };
                }
            }
        }
        // 4) If only a preview clip was available anywhere, play that rather than hard-failing
        if (trialFallback)
            return trialFallback;
        throw new Error(errors.length ? `未能找到可播音源（${errors.slice(0, 2).join('；')}）` : '暂无可用音源，请检查「插件与音源」设置');
    });
    // Download Track Offline with real-time progress events!
    trustedIpc.handle('audio:download', async (_e, track, resolved, downloadId) => {
        const dlId = downloadId || `${track.source}:${track.id}:${Date.now()}`;
        const sendProgress = (payload) => {
            mainWindow?.webContents.send('coda:download-progress', { downloadId: dlId, track, ...payload });
        };
        if (!/^https?:\/\//i.test(resolved.rawUrl))
            throw new Error('此歌曲已在本地，无需再次下载');
        const safe = track.artists + ' - ' + track.title;
        sendProgress({ status: 'downloading', receivedBytes: 0, totalBytes: 0, percent: 2, speedBps: 0 });
        try {
            const { filePath, size } = await audioProxy.downloadTrack({ url: resolved.rawUrl, encryption: resolved.encryption, format: resolved.format, mimeType: resolved.mimeType }, safe, (info) => sendProgress({ status: 'downloading', ...info }));
            let integrity = (0, audioMeta_1.computePartialFileHash)(filePath) || undefined;
            let audioInfo = (0, audioMeta_1.readAudioMetadata)(filePath);
            let tagsWritten = false;
            // H1: Automatically write verified audio tags (cover, lyrics, metadata, ISRC) on newly downloaded files!
            if (storage.getAll().settings.autoWriteDownloadTags !== false) {
                try {
                    let coverBytes;
                    let coverMime;
                    if (track.coverUrl && /^https?:\/\//i.test(track.coverUrl)) {
                        const cr = await fetch(track.coverUrl, { signal: AbortSignal.timeout(8000) }).catch(() => null);
                        if (cr?.ok) {
                            const ab = await cr.arrayBuffer();
                            if (ab.byteLength > 128 && ab.byteLength < 6 * 1024 * 1024) {
                                coverBytes = Buffer.from(ab);
                                coverMime = cr.headers.get('content-type') || 'image/jpeg';
                            }
                        }
                    }
                    const tagRes = (0, audioMeta_1.writeAudioTagsAtomic)(filePath, {
                        title: track.title,
                        artists: track.artists,
                        album: track.album,
                        year: track.year,
                        trackNumber: track.trackNumber,
                        composer: track.composer,
                        lyricist: track.lyricist,
                        isrc: track.isrc,
                        coverBytes,
                        coverMime,
                    }, { expectedHash: integrity?.partialHash });
                    if (tagRes.ok) {
                        tagsWritten = tagRes.mode === 'embedded';
                        if (tagRes.integrity)
                            integrity = tagRes.integrity;
                        audioInfo = (0, audioMeta_1.readAudioMetadata)(filePath);
                    }
                }
                catch { /* non-fatal tag write */ }
            }
            const updatedTrack = {
                ...track,
                downloadedPath: filePath,
                fileOrigin: 'download',
                fileMeta: integrity,
                quality: audioInfo.quality || track.quality,
                qualityDisplay: audioInfo.qualityDisplay || track.qualityDisplay,
                codec: audioInfo.codec,
                bitrateKbps: audioInfo.bitrateKbps,
                sampleRate: audioInfo.sampleRate,
                bitDepth: audioInfo.bitDepth,
                durationMs: audioInfo.durationMs || track.durationMs,
                tagsWritten,
            };
            const existing = storage.getAll().downloadedTracks.filter((t) => !(t.id === track.id && t.source === track.source));
            storage.patch({ downloadedTracks: [updatedTrack, ...existing] });
            if (integrity) {
                libraryDb?.upsertMedia({
                    id: `${track.source}:${track.id}`,
                    source: track.source,
                    fileOrigin: 'download',
                    filePath,
                    size: integrity.size,
                    mtimeMs: integrity.mtimeMs,
                    partialHash: integrity.partialHash,
                    codec: audioInfo.codec,
                    quality: audioInfo.quality,
                    qualityDisplay: audioInfo.qualityDisplay,
                    bitrateKbps: audioInfo.bitrateKbps,
                    sampleRate: audioInfo.sampleRate,
                    bitDepth: audioInfo.bitDepth,
                    durationMs: audioInfo.durationMs || track.durationMs,
                    title: track.title,
                    artists: track.artists,
                    album: track.album,
                    isrc: track.isrc,
                    tagsWritten,
                    updatedAt: Date.now(),
                });
            }
            sendProgress({ status: 'done', receivedBytes: size, totalBytes: size, percent: 100, speedBps: 0, filePath, track: updatedTrack });
            return { filePath, size, track: updatedTrack };
        }
        catch (err) {
            sendProgress({ status: 'error', percent: 0, error: err?.message || String(err) });
            throw err;
        }
    });
    trustedIpc.handle('audio:openDownloadsDir', () => {
        void electron_1.shell.openPath(audioProxy.getDownloadsDir());
    });
    // #3: Layer-1 Official NetEase Chorus Timestamps
    trustedIpc.handle('audio:getChorus', async (_e, track) => {
        try {
            return await (0, mvResolver_1.fetchOfficialNetEaseChorus)(track);
        }
        catch {
            return null;
        }
    });
    // #9: Multi-platform HD MV Resolver & Proxy (strictly on-demand when mvEnabled === true)
    trustedIpc.handle('mv:resolve', async (_e, track) => {
        if (!storage.getAll().settings.mvEnabled)
            return [];
        return await (0, mvResolver_1.resolveTrackMvs)(track);
    });
    trustedIpc.handle('mv:proxyUrl', (_e, rawUrl, referer) => {
        if (!/^https?:\/\//i.test(String(rawUrl || '')))
            throw new Error('无效的 MV 播放地址');
        return audioProxy.registerStream({
            url: rawUrl,
            mimeType: 'video/mp4',
            headers: referer ? { Referer: referer } : undefined,
        });
    });
    // #6: One-Click Export Downloaded / Cached Tracks to Chosen Folder (preserves full H1 tags!)
    trustedIpc.handle('library:exportTracks', async (_e, tracksToExport) => {
        const res = await electron_1.dialog.showOpenDialog(mainWindow, {
            title: '选择导出目标文件夹',
            properties: ['openDirectory', 'createDirectory'],
        });
        if (res.canceled || !res.filePaths[0])
            return null;
        const targetDir = res.filePaths[0];
        const sourceList = Array.isArray(tracksToExport) && tracksToExport.length > 0
            ? tracksToExport
            : storage.getAll().downloadedTracks;
        let exported = 0;
        let skipped = 0;
        for (const t of sourceList) {
            const fp = t.downloadedPath || t.localPath;
            if (!fp || !node_fs_1.default.existsSync(fp)) {
                skipped++;
                continue;
            }
            const ext = node_path_1.default.extname(fp) || '.mp3';
            const safeBase = `${t.artists || '未知歌手'} - ${t.title || '未知歌曲'}`
                .replace(/[<>:"/\\|?*\x00-\x1f]/g, '_')
                .replace(/\s+/g, ' ')
                .trim()
                .slice(0, 120);
            let dest = node_path_1.default.join(targetDir, `${safeBase}${ext}`);
            let seq = 1;
            while (node_fs_1.default.existsSync(dest)) {
                dest = node_path_1.default.join(targetDir, `${safeBase} (${seq++})${ext}`);
            }
            try {
                node_fs_1.default.copyFileSync(fp, dest);
                exported++;
            }
            catch {
                skipped++;
            }
        }
        return { exported, skipped, targetDir };
    });
    // #2: Import Real Platform Listening History (independent removable snapshots!)
    trustedIpc.handle('stats:importPlatformHistory', async (_e, sourceId) => {
        const accounts = storage.getAll().accounts;
        const targets = pluginHost
            .listActiveSources()
            .filter((s) => (!sourceId || s.id === sourceId) && Boolean(accounts[s.id]));
        const current = { ...(storage.getAll().importedPlayHistory || {}) };
        const results = [];
        for (const src of targets) {
            const entries = [];
            const seen = new Set();
            const pushSong = (song, playedAt, playCount = 1) => {
                if (!song?.title && !song?.name)
                    return;
                const title = String(song.title || song.name || '').trim();
                const artists = Array.isArray(song.artists)
                    ? song.artists.map((a) => (typeof a === 'string' ? a : a?.name || '')).filter(Boolean).join(' / ')
                    : String(song.artists || song.artist || '未知歌手');
                const key = `${title.toLowerCase()}::${artists.toLowerCase()}`;
                if (!title || seen.has(key))
                    return;
                seen.add(key);
                const dur = Number(song.durationMs || song.duration || 0);
                entries.push({
                    title,
                    artists,
                    album: typeof song.album === 'string' ? song.album : song.album?.name || '',
                    source: src.id,
                    id: song.id ? String(song.id) : undefined,
                    coverUrl: song.coverUrl || song.picUrl || song.album?.coverUrl,
                    durationMs: dur > 0 ? (dur < 3600 ? dur * 1000 : dur) : undefined,
                    playCount: Math.max(1, playCount),
                    playedSeconds: Math.max(90, dur > 0 ? Math.round((dur < 3600 ? dur : dur / 1000) * 0.85) : 180) * Math.max(1, playCount),
                    playedAt: playedAt || Date.now(),
                });
            };
            if (pluginHost.hasCapability(src.id, 'library@1', 'getRecentSongs')) {
                try {
                    const recent = await pluginHost.invoke(src.id, 'library@1', 'getRecentSongs', [100]);
                    if (Array.isArray(recent)) {
                        for (const item of recent) {
                            pushSong(item?.song || item, Number(item?.playedAt) || Date.now(), 1);
                        }
                    }
                }
                catch { /* ignore */ }
            }
            if (entries.length > 0) {
                const snapId = `platform:${src.id}`;
                const snap = {
                    id: snapId,
                    label: `${src.shortName} 历史记录`,
                    origin: 'platform',
                    sourceId: src.id,
                    importedAt: Date.now(),
                    entries,
                };
                current[snapId] = snap;
                results.push({ sourceId: src.id, name: src.shortName, count: entries.length });
            }
        }
        storage.patch({ importedPlayHistory: current });
        return { importedPlayHistory: current, results };
    });
    // #2: Import External Spotify JSON / Generic CSV / Coda Backup JSON
    const parseExternalHistoryFile = (filePath) => {
        const raw = node_fs_1.default.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
        const ext = node_path_1.default.extname(filePath).toLowerCase();
        const baseName = node_path_1.default.basename(filePath, ext);
        const byKey = new Map();
        let origin = 'csv';
        const addEntry = (title, artists, album = '', msPlayed = 180000, playedAt = Date.now(), playCount = 1, source = 'imported') => {
            const t = title.trim();
            const a = artists.trim() || '未知歌手';
            if (!t)
                return;
            const k = `${t.toLowerCase()}::${a.toLowerCase()}`;
            const existing = byKey.get(k);
            const sec = Math.max(1, Math.round(msPlayed / 1000));
            if (existing) {
                existing.playCount += playCount;
                existing.playedSeconds += sec;
                existing.playedAt = Math.max(existing.playedAt, playedAt);
            }
            else {
                byKey.set(k, {
                    title: t,
                    artists: a,
                    album: album.trim(),
                    source,
                    playCount,
                    playedSeconds: sec,
                    playedAt,
                });
            }
        };
        if (ext === '.json') {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                origin = 'spotify';
                for (const row of parsed) {
                    const title = row?.trackName || row?.master_metadata_track_name || row?.title || row?.song || '';
                    const artist = row?.artistName || row?.master_metadata_album_artist_name || row?.artists || row?.artist || '';
                    const album = row?.master_metadata_album_album_name || row?.album || '';
                    const ms = Number(row?.msPlayed ?? row?.ms_played ?? (Number(row?.playedSeconds || 180) * 1000));
                    const ts = row?.endTime || row?.ts ? Date.parse(row.endTime || row.ts) || Date.now() : Number(row?.playedAt) || Date.now();
                    if (title)
                        addEntry(String(title), String(artist), String(album), ms, ts, Number(row?.playCount) || 1, 'spotify');
                }
            }
            else if (parsed && typeof parsed === 'object') {
                origin = 'coda';
                for (const h of Array.isArray(parsed.playHistory) ? parsed.playHistory : []) {
                    if (h?.track?.title) {
                        addEntry(String(h.track.title), String(h.track.artists || ''), String(h.track.album || ''), Number(h.playedSeconds || 180) * 1000, Number(h.playedAt) || Date.now(), 1, String(h.track.source || 'coda'));
                    }
                }
                if (byKey.size === 0 && Array.isArray(parsed.likedTracks)) {
                    for (const t of parsed.likedTracks) {
                        if (t?.title)
                            addEntry(String(t.title), String(t.artists || ''), String(t.album || ''), 180000, Date.now(), 2, String(t.source || 'coda'));
                    }
                }
            }
        }
        else {
            origin = 'csv';
            const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
            if (lines.length >= 2) {
                const splitCsv = (line) => {
                    const out = [];
                    let cur = '';
                    let inQ = false;
                    for (let i = 0; i < line.length; i++) {
                        const ch = line[i];
                        if (ch === '"') {
                            if (inQ && line[i + 1] === '"') {
                                cur += '"';
                                i++;
                            }
                            else
                                inQ = !inQ;
                        }
                        else if (ch === ',' && !inQ) {
                            out.push(cur);
                            cur = '';
                        }
                        else {
                            cur += ch;
                        }
                    }
                    out.push(cur);
                    return out.map((c) => c.trim());
                };
                const header = splitCsv(lines[0]).map((h) => h.toLowerCase());
                const findCol = (names) => header.findIndex((h) => names.some((n) => h.includes(n)));
                const idxTitle = Math.max(0, findCol(['title', 'track', 'song', '歌名', '歌曲']));
                const idxArtist = findCol(['artist', 'singer', '歌手']);
                const idxAlbum = findCol(['album', '专辑']);
                const idxCount = findCol(['count', 'plays', '次数']);
                const idxSec = findCol(['sec', 'ms', 'duration', '时长']);
                for (let i = 1; i < lines.length; i++) {
                    const cols = splitCsv(lines[i]);
                    const title = cols[idxTitle] || '';
                    const artist = idxArtist >= 0 ? cols[idxArtist] || '' : '';
                    const album = idxAlbum >= 0 ? cols[idxAlbum] || '' : '';
                    const cnt = idxCount >= 0 ? Math.max(1, Number(cols[idxCount]) || 1) : 1;
                    const secVal = idxSec >= 0 ? Number(cols[idxSec]) || 180 : 180;
                    const ms = secVal > 10000 ? secVal : secVal * 1000;
                    if (title)
                        addEntry(title, artist, album, ms, Date.now(), cnt, 'csv');
                }
            }
        }
        const entries = Array.from(byKey.values()).sort((a, b) => b.playCount - a.playCount || b.playedSeconds - a.playedSeconds);
        if (entries.length === 0)
            throw new Error('未在所选文件中解析到有效的听歌记录');
        return {
            id: `file:${origin}:${Date.now()}`,
            label: `${origin === 'spotify' ? 'Spotify' : origin === 'coda' ? 'Coda 备份' : 'CSV'} · ${baseName}`,
            origin,
            importedAt: Date.now(),
            entries,
        };
    };
    trustedIpc.handle('stats:importExternalFile', async (_e, directPath) => {
        let fp = directPath;
        if (!fp) {
            const res = await electron_1.dialog.showOpenDialog(mainWindow, {
                title: '导入 Spotify JSON / CSV / Coda 备份',
                properties: ['openFile'],
                filters: [{ name: '听歌历史文件', extensions: ['json', 'csv'] }],
            });
            if (res.canceled || !res.filePaths[0])
                return null;
            fp = res.filePaths[0];
        }
        const snap = parseExternalHistoryFile(fp);
        const current = { ...(storage.getAll().importedPlayHistory || {}), [snap.id]: snap };
        storage.patch({ importedPlayHistory: current });
        return { snapshot: snap, importedPlayHistory: current };
    });
    trustedIpc.handle('stats:removeImportedSnapshot', (_e, snapId) => {
        const current = { ...(storage.getAll().importedPlayHistory || {}) };
        delete current[snapId];
        storage.patch({ importedPlayHistory: current });
        return current;
    });
    // #7: Custom Lyric Font Importer (.ttf / .otf / .ttc)
    trustedIpc.handle('font:pickFile', async () => {
        const res = await electron_1.dialog.showOpenDialog(mainWindow, {
            title: '选择自定义歌词字体文件',
            properties: ['openFile'],
            filters: [{ name: '字体文件', extensions: ['ttf', 'otf', 'ttc', 'woff2'] }],
        });
        if (res.canceled || !res.filePaths[0])
            return null;
        const src = res.filePaths[0];
        const fontsDir = node_path_1.default.join(electron_1.app.getPath('userData'), 'fonts');
        node_fs_1.default.mkdirSync(fontsDir, { recursive: true });
        const ext = node_path_1.default.extname(src).toLowerCase();
        const base = node_path_1.default.basename(src, ext);
        const safeName = base.replace(/[^a-zA-Z0-9_\-\u4e00-\u9fa5 ]/g, '_').slice(0, 64) || 'custom-font';
        const dest = node_path_1.default.join(fontsDir, `${safeName}${ext}`);
        node_fs_1.default.copyFileSync(src, dest);
        const dataUrl = `data:font/${ext.slice(1)};base64,${node_fs_1.default.readFileSync(dest).toString('base64')}`;
        return {
            path: dest,
            name: base,
            family: `CodaCustomLyricFont_${safeName.replace(/\s+/g, '_')}`,
            dataUrl,
        };
    });
    trustedIpc.handle('font:readDataUrl', (_e, fp) => {
        if (!fp || typeof fp !== 'string')
            return null;
        const fontsDir = node_path_1.default.resolve(electron_1.app.getPath('userData'), 'fonts');
        const resolved = node_path_1.default.resolve(fp);
        const rel = node_path_1.default.relative(fontsDir, resolved);
        if (!rel || rel.startsWith('..') || node_path_1.default.isAbsolute(rel))
            return null;
        if (!node_fs_1.default.existsSync(resolved))
            return null;
        const ext = node_path_1.default.extname(resolved).toLowerCase().slice(1) || 'ttf';
        return `data:font/${ext};base64,${node_fs_1.default.readFileSync(resolved).toString('base64')}`;
    });
    // #10: Copy or Save High-DPI Lyric Share Card PNG
    trustedIpc.handle('util:copyImageDataUrl', async (_e, dataUrl) => {
        const img = electron_1.nativeImage.createFromDataURL(dataUrl);
        if (img.isEmpty())
            throw new Error('生成图片失败');
        const png = img.toPNG();
        if (typeof electron_1.clipboard.writeImage === 'function') {
            electron_1.clipboard.writeImage(img);
        }
        else {
            await electron_1.clipboard.write([
                new electron_1.ClipboardItem({ 'image/png': new Blob([new Uint8Array(png)], { type: 'image/png' }) }),
            ]);
        }
        return true;
    });
    trustedIpc.handle('util:saveImageDataUrl', async (_e, dataUrl, defaultName = 'coda-lyric-card.png') => {
        const res = await electron_1.dialog.showSaveDialog(mainWindow, {
            title: '保存歌词分享卡片',
            defaultPath: defaultName.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_'),
            filters: [{ name: 'PNG 图片', extensions: ['png'] }],
        });
        if (res.canceled || !res.filePath)
            return null;
        const img = electron_1.nativeImage.createFromDataURL(dataUrl);
        node_fs_1.default.writeFileSync(res.filePath, img.toPNG());
        return res.filePath;
    });
    trustedIpc.handle('util:proxyImageUrl', (_e, rawUrl) => audioProxy.getImageProxyUrl(rawUrl));
    // Wallpaper picker & GPU-accelerated Range-streaming local media URL (supports images & MP4/WebM/MOV videos!)
    const resolveWallpaperMime = (fp) => {
        const ext = node_path_1.default.extname(fp).toLowerCase();
        if (ext === '.mp4' || ext === '.m4v')
            return { kind: 'video', mime: 'video/mp4' };
        if (ext === '.webm')
            return { kind: 'video', mime: 'video/webm' };
        if (ext === '.mov')
            return { kind: 'video', mime: 'video/quicktime' };
        if (ext === '.mkv')
            return { kind: 'video', mime: 'video/x-matroska' };
        if (ext === '.png')
            return { kind: 'image', mime: 'image/png' };
        if (ext === '.webp')
            return { kind: 'image', mime: 'image/webp' };
        if (ext === '.gif')
            return { kind: 'image', mime: 'image/gif' };
        if (ext === '.avif')
            return { kind: 'image', mime: 'image/avif' };
        if (ext === '.bmp')
            return { kind: 'image', mime: 'image/bmp' };
        return { kind: 'image', mime: 'image/jpeg' };
    };
    trustedIpc.handle('wallpaper:pickFile', async () => {
        const res = await electron_1.dialog.showOpenDialog(mainWindow, {
            title: '选择图片或视频壁纸',
            properties: ['openFile'],
            filters: [
                { name: '图片与视频壁纸', extensions: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'bmp', 'mp4', 'webm', 'mov', 'm4v', 'mkv'] },
                { name: '视频壁纸', extensions: ['mp4', 'webm', 'mov', 'm4v', 'mkv'] },
                { name: '图片壁纸', extensions: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'bmp'] },
            ],
        });
        if (res.canceled || !res.filePaths[0])
            return null;
        const fp = res.filePaths[0];
        const { kind, mime } = resolveWallpaperMime(fp);
        const streamUrl = audioProxy.registerStream({ localPath: fp, mimeType: mime });
        return { path: fp, kind, url: streamUrl };
    });
    trustedIpc.handle('wallpaper:streamPath', (_e, fp) => {
        if (!fp || !node_fs_1.default.existsSync(fp))
            return null;
        const { kind, mime } = resolveWallpaperMime(fp);
        const streamUrl = audioProxy.registerStream({ localPath: fp, mimeType: mime });
        return { path: fp, kind, url: streamUrl };
    });
    // Library file integrity & Explorer management
    trustedIpc.handle('library:pruneMissingFiles', async (_e, interactive = false) => {
        const check = storage.pruneMissingFiles();
        if (!interactive || !check.missingCount)
            return check;
        const confirm = await electron_1.dialog.showMessageBox(mainWindow, { type: 'question', buttons: ['保留记录', '移除失效记录'],
            defaultId: 0, cancelId: 0, message: '发现 ' + check.missingCount + ' 个暂时无法访问的文件',
            detail: '若移动硬盘或网络盘未连接，请保留记录。移除仅影响曲库索引。' });
        return confirm.response === 1 ? storage.pruneMissingFiles(true) : check;
    });
    trustedIpc.handle('library:revealInFolder', (_e, filePath) => {
        if (filePath && node_fs_1.default.existsSync(filePath)) {
            electron_1.shell.showItemInFolder(filePath);
            return true;
        }
        return false;
    });
    trustedIpc.handle('library:deleteDownloaded', async (_e, trackId, source, deleteFile = false) => storage.deleteDownloadedTrack(trackId, source, deleteFile, async (fp) => {
        await electron_1.shell.trashItem(fp);
    }));
    trustedIpc.handle('library:relinkMissing', (_e, extraDirs) => storage.relinkMissingFiles(extraDirs || []));
    trustedIpc.handle('library:relinkTrackFile', async (_e, trackId, source, isDownload) => {
        const res = await electron_1.dialog.showOpenDialog(mainWindow, {
            title: '重新关联音频文件',
            properties: ['openFile'],
            filters: [{ name: '音频文件', extensions: ['mp3', 'flac', 'wav', 'm4a', 'ogg', 'aac', 'opus', 'wma'] }],
        });
        if (res.canceled || !res.filePaths[0])
            return null;
        return storage.relinkTrackToPath(trackId, source, res.filePaths[0], isDownload);
    });
    trustedIpc.handle('storage:recordTombstone', (_e, kind, itemKey, deleted) => {
        if (kind === 'liked') {
            const idx = itemKey.indexOf(':');
            if (idx > 0)
                storage.recordLikedTombstone(itemKey.slice(0, idx), itemKey.slice(idx + 1), deleted);
        }
        else {
            const parts = itemKey.split('::');
            if (parts.length === 2) {
                const idx = parts[1].indexOf(':');
                if (idx > 0)
                    storage.recordPlaylistTrackTombstone(parts[0], parts[1].slice(0, idx), parts[1].slice(idx + 1), deleted);
            }
        }
        if (deleted)
            libraryDb?.recordTombstone(kind, itemKey);
        else
            libraryDb?.clearTombstone(kind, itemKey);
        storage.save();
        return true;
    });
    // Transfer History (C1)
    trustedIpc.handle('transfer:list', (_e, limit = 30) => libraryDb?.listTransferHistory(limit) || []);
    trustedIpc.handle('transfer:save', (_e, entry) => {
        libraryDb?.saveTransferRecord(entry);
        return true;
    });
    trustedIpc.handle('transfer:delete', (_e, id) => {
        libraryDb?.deleteTransferRecord(id);
        return true;
    });
    // H1: Historical Downloads Tag Backfill Preview & Safe Execution
    trustedIpc.handle('tags:previewBackfill', () => {
        const list = storage.getAll().downloadedTracks;
        let eligible = 0;
        let skippedUserEdited = 0;
        let skippedMissing = 0;
        let skippedUnsupported = 0;
        let estimatedBytes = 0;
        const items = [];
        for (const t of list) {
            const fp = t.downloadedPath;
            if (!fp || !node_fs_1.default.existsSync(fp)) {
                skippedMissing++;
                continue;
            }
            if (t.tagsWritten)
                continue;
            if (t.fileOrigin && t.fileOrigin !== 'download') {
                skippedUserEdited++;
                continue;
            }
            const ext = node_path_1.default.extname(fp).toLowerCase();
            if (!['.mp3', '.flac', '.m4a', '.mp4'].includes(ext)) {
                skippedUnsupported++;
                continue;
            }
            if (t.fileMeta?.partialHash) {
                const cur = (0, audioMeta_1.computePartialFileHash)(fp);
                if (!cur || cur.partialHash !== t.fileMeta.partialHash) {
                    skippedUserEdited++;
                    continue;
                }
                estimatedBytes += cur.size;
            }
            else {
                try {
                    estimatedBytes += node_fs_1.default.statSync(fp).size;
                }
                catch { /* ignore */ }
            }
            eligible++;
            items.push({ id: t.id, source: t.source, title: t.title, artists: t.artists, path: fp, status: 'eligible' });
        }
        return { eligible, skippedUserEdited, skippedMissing, skippedUnsupported, estimatedBytes, items: items.slice(0, 100) };
    });
    trustedIpc.handle('tags:runBackfill', async (_e, options) => {
        const all = storage.getAll().downloadedTracks;
        const limit = Math.max(1, Math.min(500, options?.limit || 100));
        let updated = 0;
        let skipped = 0;
        let failed = 0;
        const details = [];
        for (const t of all) {
            if (updated + failed >= limit)
                break;
            if (t.tagsWritten || !t.downloadedPath || !node_fs_1.default.existsSync(t.downloadedPath))
                continue;
            if (t.fileOrigin && t.fileOrigin !== 'download') {
                skipped++;
                continue;
            }
            let coverBytes;
            let coverMime;
            if (t.coverUrl && /^https?:\/\//i.test(t.coverUrl)) {
                const cr = await fetch(t.coverUrl, { signal: AbortSignal.timeout(6000) }).catch(() => null);
                if (cr?.ok) {
                    const ab = await cr.arrayBuffer();
                    if (ab.byteLength > 128 && ab.byteLength < 6 * 1024 * 1024) {
                        coverBytes = Buffer.from(ab);
                        coverMime = cr.headers.get('content-type') || 'image/jpeg';
                    }
                }
            }
            const res = (0, audioMeta_1.writeAudioTagsAtomic)(t.downloadedPath, {
                title: t.title,
                artists: t.artists,
                album: t.album,
                year: t.year,
                trackNumber: t.trackNumber,
                composer: t.composer,
                lyricist: t.lyricist,
                isrc: t.isrc,
                coverBytes,
                coverMime,
            }, { expectedHash: t.fileMeta?.partialHash, createBackup: options?.createBackup !== false });
            if (res.ok) {
                t.tagsWritten = res.mode === 'embedded';
                if (res.integrity)
                    t.fileMeta = res.integrity;
                updated++;
                details.push({ title: t.title, ok: true });
            }
            else {
                failed++;
                details.push({ title: t.title, ok: false, reason: res.reason });
            }
        }
        if (updated > 0)
            storage.save();
        return { updated, skipped, failed, details };
    });
    // H2: Motion Cover Resolve, Network Cost & Cache Management
    trustedIpc.handle('motionCover:resolve', async (_e, query) => {
        const opts = (0, motionCoverCache_1.motionCoverSettings)(storage.getAll().settings.motionCover);
        const res = await motionCovers.resolveMotionCover(query, opts);
        if (!res.localPath)
            return { url: null, cached: false, blockedReason: res.blockedReason, networkCost: res.networkCost };
        const streamUrl = audioProxy.registerStream({ localPath: res.localPath, mimeType: 'video/mp4' });
        return { url: streamUrl, cached: res.cached, networkCost: res.networkCost };
    });
    trustedIpc.handle('motionCover:stats', async () => {
        const stats = motionCovers.getCacheStats();
        const networkCost = await motionCovers.getWindowsNetworkCost();
        return { ...stats, networkCost };
    });
    trustedIpc.handle('motionCover:clear', () => motionCovers.clearCache());
    // H3 & H4: SQLite Index Stats & Playback Range Cache Controls
    trustedIpc.handle('storage:stats', () => ({
        db: libraryDb?.getStats(),
        playbackCache: audioProxy.getRangeCacheStats(),
        motionCovers: motionCovers.getCacheStats(),
    }));
    trustedIpc.handle('cache:clearPlayback', () => audioProxy.clearRangeCache());
    trustedIpc.handle('cache:updateConfig', (_e, enabled, maxMB) => {
        audioProxy.setRangeCacheConfig(enabled, maxMB);
        const st = storage.getAll().settings;
        storage.patch({ settings: { ...st, playbackCacheEnabled: enabled, playbackCacheMaxMB: maxMB } });
        return audioProxy.getRangeCacheStats();
    });
    // Custom online playback cache & download directories (Issue #3)
    const getStorageDirsPayload = () => ({
        customCacheDir: storage.getAll().settings.customCacheDir || '',
        customDownloadDir: storage.getAll().settings.customDownloadDir || '',
        effectiveCacheDir: audioProxy.cacheDir,
        effectivePlaybackCacheDir: audioProxy.rangeCacheDir,
        effectiveDownloadsDir: audioProxy.downloadsDir,
        defaultCacheDir: electron_1.app.getPath('userData'),
        defaultDownloadsDir: node_path_1.default.join(electron_1.app.getPath('userData'), 'downloads'),
    });
    trustedIpc.handle('storage:getDirs', () => getStorageDirsPayload());
    trustedIpc.handle('storage:setDirs', (_e, payload = {}) => {
        const st = storage.getAll().settings;
        const nextCache = typeof payload.customCacheDir === 'string' ? payload.customCacheDir.trim() : (st.customCacheDir || '');
        const nextDownload = typeof payload.customDownloadDir === 'string' ? payload.customDownloadDir.trim() : (st.customDownloadDir || '');
        const defaultUserData = electron_1.app.getPath('userData');
        audioProxy.setStorageDirs({
            cacheRootDir: nextCache || defaultUserData,
            downloadsDir: nextDownload || node_path_1.default.join(defaultUserData, 'downloads'),
        });
        storage.patch({ settings: { ...st, customCacheDir: nextCache, customDownloadDir: nextDownload } });
        return getStorageDirsPayload();
    });
    trustedIpc.handle('storage:pickDir', async (_e, target = 'cache') => {
        const title = target === 'downloads' ? '选择歌曲下载文件夹' : '选择在线听歌缓存文件夹';
        const res = await electron_1.dialog.showOpenDialog(mainWindow, {
            title,
            properties: ['openDirectory', 'createDirectory'],
        });
        if (res.canceled || !res.filePaths?.[0])
            return null;
        return res.filePaths[0];
    });
    trustedIpc.handle('storage:openDir', async (_e, target = 'downloads') => {
        const dir = target === 'cache' ? audioProxy.rangeCacheDir : audioProxy.downloadsDir;
        node_fs_1.default.mkdirSync(dir, { recursive: true });
        await electron_1.shell.openPath(dir);
        return dir;
    });
    trustedIpc.handle('storage:resetDirs', () => {
        const st = storage.getAll().settings;
        const defaultUserData = electron_1.app.getPath('userData');
        audioProxy.setStorageDirs({
            cacheRootDir: defaultUserData,
            downloadsDir: node_path_1.default.join(defaultUserData, 'downloads'),
        });
        storage.patch({ settings: { ...st, customCacheDir: '', customDownloadDir: '' } });
        return getStorageDirsPayload();
    });
    // LAN One-Click Sync (Server + Web Console + UDP Discovery + Peer Client)
    trustedIpc.handle('lanSync:status', () => lanSync.getStatus());
    trustedIpc.handle('lanSync:start', () => lanSync.startServer());
    trustedIpc.handle('lanSync:stop', () => lanSync.stopServer());
    trustedIpc.handle('lanSync:discover', (_e, durationMs) => lanSync.discoverPeers(durationMs));
    trustedIpc.handle('lanSync:syncWithPeer', (_e, opts) => lanSync.syncWithPeer(opts));
    // Multi-source Lyrics Fetch (supports explicit preferredSource!)
    trustedIpc.handle('lyrics:fetch', async (_e, track, preferredSource = 'auto') => {
        const result = {};
        const tryAmll = async () => {
            if (track.source === 'netease' && /^\d+$/.test(track.id)) {
                try {
                    const resp = await fetch(`https://raw.githubusercontent.com/amll-dev/amll-ttml-db/main/ncm-lyrics/${track.id}.ttml`, {
                        signal: AbortSignal.timeout(3500),
                    });
                    if (resp.ok) {
                        const text = await resp.text();
                        if (text.includes('<tt')) {
                            result.ttml = text;
                            result.source = 'AMLL TTML';
                            return true;
                        }
                    }
                }
                catch { /* ignore */ }
            }
            return false;
        };
        const tryPluginLyrics = async (sid, songObj) => {
            if (!pluginHost.hasCapability(sid, 'lyrics@1', 'getLyrics'))
                return false;
            try {
                const lyr = await pluginHost.invoke(sid, 'lyrics@1', 'getLyrics', [songObj]);
                if (lyr && (lyr.lrc || lyr.main?.text)) {
                    if (lyr.lrc)
                        result.lrc = lyr.lrc;
                    if (lyr.main?.text)
                        result.main = { format: lyr.main.format, text: lyr.main.text };
                    if (lyr.translation)
                        result.translation = lyr.translation;
                    if (lyr.romanization)
                        result.romanization = lyr.romanization;
                    if (!result.source)
                        result.source = sid;
                    return true;
                }
            }
            catch { /* ignore */ }
            return false;
        };
        const tryLrclib = async () => {
            try {
                const params = new URLSearchParams({ track_name: track.title, artist_name: track.artists || '' });
                const resp = await fetch(`https://lrclib.net/api/get?${params.toString()}`, {
                    headers: { 'User-Agent': 'Coda-Studio-Windows/0.1.7' },
                    signal: AbortSignal.timeout(4500),
                });
                if (resp.ok) {
                    const json = await resp.json();
                    if (json?.syncedLyrics || json?.plainLyrics) {
                        result.lrc = json.syncedLyrics || json.plainLyrics;
                        result.source = 'LRCLIB';
                        return true;
                    }
                }
            }
            catch { /* ignore */ }
            return false;
        };
        const selfSong = {
            id: track.id,
            title: track.title,
            artists: track.artists,
            album: track.album,
            durationMs: track.durationMs,
            data: track.data,
        };
        if (preferredSource === 'amll') {
            await tryAmll();
            return result;
        }
        if (preferredSource === 'lrclib') {
            await tryLrclib();
            return result;
        }
        if (preferredSource !== 'auto') {
            if (preferredSource === track.source) {
                await tryPluginLyrics(track.source, selfSong);
            }
            else if (pluginHost.hasCapability(preferredSource, 'search@1', 'searchSongs')) {
                try {
                    const page = await pluginHost.invoke(preferredSource, 'search@1', 'searchSongs', [
                        `${track.title} ${track.artists}`.trim(),
                        3,
                        0,
                    ]);
                    const best = (0, trackMatch_1.matchTrack)(track, page?.items);
                    if (best)
                        await tryPluginLyrics(preferredSource, best);
                }
                catch { /* ignore */ }
            }
            return result;
        }
        // E3: Smart Local Sidecar / Embedded vs Online Lyrics Arbitration!
        // Never download cloud audio just to read tags; only inspect local files already on disk.
        const localDiskPath = (track.downloadedPath && node_fs_1.default.existsSync(track.downloadedPath) ? track.downloadedPath : undefined) ||
            (track.localPath && node_fs_1.default.existsSync(track.localPath) ? track.localPath : undefined);
        if (preferredSource === 'auto' && localDiskPath) {
            // 1) External user-edited sidecar .ttml / .lrc always wins!
            const sidecar = (0, audioMeta_1.readExternalSidecarLyrics)(localDiskPath);
            if (sidecar) {
                return {
                    ttml: sidecar.ttml,
                    lrc: sidecar.lrc,
                    source: sidecar.source || '外部歌词文件',
                };
            }
            // 2) Inspect embedded metadata lyrics
            const meta = (0, audioMeta_1.readAudioMetadata)(localDiskPath);
            if (meta.lyricsText) {
                const embeddedScore = meta.lyricsFormat === 'ttml' || meta.lyricsFormat === 'yrc'
                    ? 3
                    : meta.lyricsFormat === 'lrc'
                        ? 2
                        : 1;
                const embeddedResult = {
                    ttml: meta.lyricsFormat === 'ttml' ? meta.lyricsText : undefined,
                    main: meta.lyricsFormat === 'yrc' ? { format: 'yrc', text: meta.lyricsText } : undefined,
                    lrc: meta.lyricsFormat === 'lrc' || meta.lyricsFormat === 'plain' ? meta.lyricsText : undefined,
                    translation: meta.lyricsTranslation,
                    romanization: meta.lyricsRomanization,
                    source: '内嵌歌词',
                };
                // If embedded is already word-timed (score 3), prefer it directly without network overhead!
                if (embeddedScore >= 3)
                    return embeddedResult;
                // Otherwise check online; only switch to online if online is strictly richer (word-timed vs line/plain)
                await tryAmll();
                if (track.source !== 'local')
                    await tryPluginLyrics(track.source, selfSong);
                const onlineScore = result.ttml || result.main?.text ? 3 : result.lrc && /\[\d{1,3}:\d{2}/.test(result.lrc) ? 2 : result.lrc ? 1 : 0;
                if (onlineScore > embeddedScore)
                    return result;
                return embeddedResult;
            }
        }
        // Auto priority: AMLL TTML -> Track's own plugin -> Other active plugins -> LRCLIB
        await tryAmll();
        if (track.source !== 'local')
            await tryPluginLyrics(track.source, selfSong);
        if (!result.lrc && !result.main && !result.ttml) {
            for (const alt of pluginHost.listActiveSources().filter((s) => s.id !== track.source)) {
                if (!pluginHost.hasCapability(alt.id, 'search@1', 'searchSongs'))
                    continue;
                try {
                    const page = await pluginHost.invoke(alt.id, 'search@1', 'searchSongs', [`${track.title} ${track.artists}`.trim(), 2, 0]);
                    const best = (0, trackMatch_1.matchTrack)(track, page?.items);
                    if (best && (await tryPluginLyrics(alt.id, best)))
                        break;
                }
                catch { /* ignore */ }
            }
        }
        if (!result.lrc && !result.main && !result.ttml) {
            await tryLrclib();
        }
        return result;
    });
    // Audio Recognition (听歌识曲)
    trustedIpc.handle('recognize:pcm8k', async (_e, pcmArray, durationSec) => {
        const pcm = new Float32Array(pcmArray);
        return await (0, recognition_1.recognizeAudioPCM8k)(pcm, durationSec);
    });
    trustedIpc.handle('folia:getStageUrl', () => {
        return devServer
            ? './folia-stage/coda-stage.html?obs=1&splash=0'
            : 'coda-folia://stage/coda-stage.html?obs=1&splash=0';
    });
    // Online 7obo Cinema (https://vrvd.cc.cd/) top-level WebContentsView
    trustedIpc.handle('cinema:open', (_e, options = {}) => {
        if (!cinemaView) return { ok: false };
        return cinemaView.open(options);
    });
    trustedIpc.handle('cinema:close', () => {
        if (!cinemaView) return { ok: true };
        return cinemaView.close();
    });
    trustedIpc.handle('cinema:reload', () => {
        if (!cinemaView) return { ok: false };
        return cinemaView.reload();
    });
    trustedIpc.handle('cinema:clearData', async () => {
        if (!cinemaView) return { ok: true };
        return await cinemaView.clearData();
    });
    trustedIpc.handle('cinema:status', () => {
        return cinemaView ? cinemaView.getStatus() : { open: false, url: cinemaView_1.DEFAULT_CINEMA_URL };
    });
}
async function bootstrap() {
    registerFoliaStageProtocol();
    const userDataDir = electron_1.app.getPath('userData');
    storage = new storage_1.AppStorage(userDataDir, electron_1.safeStorage);
    libraryDb = new libraryDb_1.LibraryDatabase(userDataDir);
    motionCovers = new motionCoverCache_1.MotionCoverManager(userDataDir);
    audioProxy = new audioProxy_1.LocalAudioProxy(userDataDir, libraryDb);
    const initSettings = storage.getAll().settings;
    try {
        audioProxy.setStorageDirs({
            cacheRootDir: initSettings.customCacheDir || userDataDir,
            downloadsDir: initSettings.customDownloadDir || node_path_1.default.join(userDataDir, 'downloads'),
        });
    }
    catch (err) {
        console.warn('[storage] custom dir invalid, falling back to default:', err);
    }
    audioProxy.setRangeCacheConfig(initSettings.playbackCacheEnabled !== false, initSettings.playbackCacheMaxMB || 512);
    await audioProxy.start();
    pluginHost = new pluginHost_1.PluginHostManager(userDataDir, {
        rememberYoutube: () => (0, youtube_1.youtubeSettings)(storage.getAll().settings.youtube).remember,
        onToast: (text) => mainWindow?.webContents.send('coda:toast', text),
        getParentWindow: () => mainWindow,
    });
    lxRuntime = new lxRuntime_1.LXRuntimeManager(userDataDir);
    lanSync = new lanSync_1.LanSyncService(storage, async (address) => {
        const res = await electron_1.dialog.showMessageBox(mainWindow, { type: 'question', buttons: ['拒绝', '允许本次同步'],
            message: '是否允许 ' + address + ' 同步曲库？', detail: '仅在可信的局域网中同意。授权有效期为 5 分钟，可读取和合并歌曲、歌单、历史与预设。', defaultId: 0, cancelId: 0 });
        return res.response === 1;
    }, (summary) => {
        mainWindow?.webContents.send('coda:lan-synced', summary);
        mainWindow?.webContents.send('coda:toast', `局域网同步完成 · ${summary}`);
    });
    shortcuts = new shortcutManager_1.ShortcutManager(node_path_1.default.join(userDataDir, 'shortcuts.json'), electron_1.globalShortcut, (action, combo) => {
        if (mainWindow && !mainWindow.isDestroyed())
            mainWindow.webContents.send('coda:shortcut', action, combo);
    });
    registerIpcHandlers();
    createMainWindow();
    setupTray();
    registerHotkeys();
    if (storage.getAll().settings.desktopLyricsEnabled)
        createDesktopLyricsWindow();
    // Start with the local library. Installed providers become available independently.
    await Promise.allSettled([pluginHost.loadAllInstalled(), lxRuntime.loadAllInstalled()]);
    mainWindow?.webContents.send('coda:control', 'pluginsReady');
    await Promise.allSettled(Object.entries(storage.getAll().accounts).map(async ([sourceId, acc]) => {
        if (acc?.credentials && pluginHost.hasCapability(sourceId, 'auth@1', 'restoreSession')) {
            await pluginHost.invoke(sourceId, 'auth@1', 'restoreSession', [acc.credentials]);
        }
    }));
}
if (!electron_1.app.requestSingleInstanceLock())
    electron_1.app.quit();
else {
    electron_1.app.on('second-instance', () => { mainWindow?.restore(); mainWindow?.show(); mainWindow?.focus(); });
    electron_1.app.on('before-quit', () => { isQuitting = true; cinemaView?.dispose(); youtubePlayer?.close(); });
    void electron_1.app.whenReady().then(bootstrap).catch((error) => {
        electron_1.dialog.showErrorBox('Coda Studio 启动失败', String(error?.message || error));
        electron_1.app.quit();
    });
}
electron_1.app.on('will-quit', () => {
    electron_1.globalShortcut.unregisterAll();
    if (audioPowerBlockerId != null && electron_1.powerSaveBlocker.isStarted(audioPowerBlockerId)) {
        electron_1.powerSaveBlocker.stop(audioPowerBlockerId);
        audioPowerBlockerId = null;
    }
    lanSync?.stopServer();
    audioProxy?.stop();
    libraryDb?.close();
});
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin' && isQuitting) {
        electron_1.app.quit();
    }
});
