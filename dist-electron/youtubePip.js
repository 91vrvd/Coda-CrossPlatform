"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.videoBounds = videoBounds;
exports.createPip = createPip;
// SPDX-License-Identifier: AGPL-3.0-or-later
const electron_1 = require("electron");
const node_path_1 = __importDefault(require("node:path"));
const youtube_1 = require("./youtube");
const top = 38, edge = 5;
function videoBounds(win) {
    const [width, height] = win.getContentSize();
    return { x: edge, y: top, width: width - edge * 2, height: height - top - edge };
}
function initialBounds(main, saved) {
    const valid = saved &&
        [saved.width, saved.height, saved.x, saved.y].every((n) => Number.isSafeInteger(n) && Math.abs(n) < 100000) &&
        saved.width >= 370 &&
        saved.height >= 246
        ? saved
        : undefined;
    const area = electron_1.screen.getDisplayMatching(valid || main.getNormalBounds()).workArea;
    const width = Math.max(370, Math.min(valid?.width ?? 490, area.width, Math.floor(((area.height - top - edge) * 16) / 9) + 2 * edge));
    const height = Math.round(((width - 2 * edge) * 9) / 16) + top + edge;
    const right = area.x + area.width - width, bottom = area.y + area.height - height;
    const x = Math.max(area.x, Math.min(valid?.x ?? right - 20, right));
    const y = Math.max(area.y, Math.min(valid?.y ?? bottom - 20, bottom));
    return { x, y, width, height };
}
// Separate top-level window. Only the slim local toolbar loads here.
// The existing official player view is moved without navigating or cloning it.
function createPip(main, store, restore, stop) {
    const settings = store.getAll().settings;
    const opts = (0, youtube_1.youtubeSettings)(settings.youtube);
    const win = new electron_1.BrowserWindow({
        ...initialBounds(main, opts.pipRemember ? settings.youtubePipBounds : undefined),
        minWidth: 370,
        minHeight: 246,
        show: false,
        frame: false,
        resizable: true,
        thickFrame: true,
        maximizable: false,
        minimizable: false,
        fullscreenable: false,
        skipTaskbar: true,
        alwaysOnTop: opts.pipTop,
        hasShadow: true,
        backgroundColor: '#15161b',
        title: 'Coda · YouTube 画中画',
        webPreferences: {
            preload: node_path_1.default.join(__dirname, 'youtubePipPreload.js'),
            sandbox: true,
            contextIsolation: true,
            nodeIntegration: false,
        },
    });
    // Windows may apply setAspectRatio to the entire frameless window,
    // including the toolbar. Resize the video itself to 16:9 instead.
    win.on('will-resize', (e, bounds, details) => {
        const side = details.edge;
        const old = win.getBounds();
        const vertical = side === 'top' ||
            side === 'bottom' ||
            (side.includes('-') && Math.abs(bounds.height - old.height) > Math.abs(bounds.width - old.width));
        const width = Math.max(370, vertical ? Math.round(((bounds.height - top - edge) * 16) / 9) + edge * 2 : bounds.width);
        const height = Math.round(((width - 2 * edge) * 9) / 16) + top + edge;
        if (bounds.width === width && bounds.height === height)
            return;
        e.preventDefault();
        win.setBounds({
            x: side.includes('left') ? old.x + old.width - width : old.x,
            y: side.includes('top') ? old.y + old.height - height : old.y,
            width,
            height,
        });
    });
    win.setAlwaysOnTop(opts.pipTop, 'screen-saver');
    win.removeMenu();
    const wc = win.webContents;
    wc.setWindowOpenHandler(() => ({ action: 'deny' }));
    wc.on('will-navigate', (e) => e.preventDefault());
    wc.ipc.on('pip:action', (e, action) => {
        if (e.senderFrame !== wc.mainFrame)
            return;
        if (action === 'restore')
            restore();
        if (action === 'close')
            stop();
        if (action === 'pin') {
            win.setAlwaysOnTop(!win.isAlwaysOnTop(), 'screen-saver');
            wc.send('pip:top', win.isAlwaysOnTop());
        }
    });
    wc.once('did-finish-load', () => {
        if (!win.isDestroyed() && !wc.isDestroyed())
            wc.send('pip:top', win.isAlwaysOnTop());
    });
    wc.once('render-process-gone', stop);
    win.on('close', (e) => {
        e.preventDefault();
        stop();
    });
    win.on('minimize', stop);
    win.on('hide', stop);
    win.on('closed', stop);
    const checkDisplay = () => {
        if (win.isDestroyed())
            return;
        const b = win.getBounds();
        const clamped = initialBounds(main, b);
        if (clamped.x !== b.x || clamped.y !== b.y || clamped.width !== b.width)
            win.setBounds(clamped);
    };
    electron_1.screen.on('display-removed', checkDisplay);
    electron_1.screen.on('display-metrics-changed', checkDisplay);
    win.once('closed', () => {
        electron_1.screen.off('display-removed', checkDisplay);
        electron_1.screen.off('display-metrics-changed', checkDisplay);
    });
    void win.loadFile(node_path_1.default.join(__dirname, '..', 'dist', 'youtube-pip.html')).catch(stop);
    return win;
}
