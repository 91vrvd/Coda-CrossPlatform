"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.YouTubePlayer = void 0;
// SPDX-License-Identifier: AGPL-3.0-or-later
const electron_1 = require("electron");
const youtubeSession_1 = require("./youtubeSession");
const node_path_1 = __importDefault(require("node:path"));
const node_url_1 = require("node:url");
const youtubePip_1 = require("./youtubePip");
const youtube_1 = require("./youtube");
const page = node_path_1.default.join(__dirname, '..', 'dist', 'youtube-player.html');
const clientIdentity = 'https://com.wowcaicai.coda.studio.win/';
const clamp = (value, max) => Math.min(max, Math.max(0, value));
function playerSession(remember) {
    const ses = (0, youtubeSession_1.youtubeSession)(remember);
    // Local desktop webviews must identify the client to the embedded player.
    ses.webRequest.onBeforeSendHeaders({ urls: ['https://www.youtube.com/embed/*'] }, (details, cb) => {
        const headers = details.requestHeaders;
        if (details.resourceType === 'subFrame')
            headers.Referer = clientIdentity;
        cb({ requestHeaders: headers });
    });
    return ses;
}
class YouTubePlayer {
    win;
    storage;
    panel;
    signIn;
    login(music) {
        if (this.signIn && !this.signIn.isDestroyed()) {
            this.signIn.focus();
            return;
        }
        const remember = this.panel?.request.remember ?? (0, youtube_1.youtubeSettings)(this.storage.getAll().settings.youtube).remember;
        const win = new electron_1.BrowserWindow({
            parent: this.win,
            width: 640,
            height: 780,
            title: 'YouTube 登录 · 完成后关闭此窗口',
            autoHideMenuBar: true,
            webPreferences: {
                session: (0, youtubeSession_1.youtubeSession)(remember),
                sandbox: true,
                contextIsolation: true,
                nodeIntegration: false,
                webSecurity: true,
            },
        });
        this.signIn = win;
        (0, youtubeSession_1.guardYoutubeWindow)(win);
        win.webContents.on('page-title-updated', (event) => event.preventDefault());
        win.once('closed', () => {
            this.signIn = undefined;
            this.refreshLogin();
        });
        void win.loadURL((0, youtubeSession_1.signInUrl)(music)).catch(() => {
            if (!win.isDestroyed())
                win.setTitle('登录页加载失败，请检查网络后重试');
        });
    }
    refreshLogin() {
        const panel = this.panel;
        if (panel?.failed && !panel.held && !panel.view.webContents.isDestroyed()) {
            panel.failed = false;
            panel.ready = false;
            panel.view.webContents.reload();
        }
    }
    async logout() {
        this.signIn?.destroy();
        this.close();
        for (const remember of [true, false]) {
            const ses = (0, youtubeSession_1.youtubeSession)(remember);
            await ses.clearStorageData();
            await ses.cookies.flushStore();
        }
    }
    pip;
    lastRect;
    constructor(win, storage) {
        this.win = win;
        this.storage = storage;
        win.on('minimize', () => this.detach('pipMinimize'));
        win.on('hide', () => this.detach(win.isMinimized() ? 'pipMinimize' : 'pipTray'));
        win.on('restore', () => this.dock());
        win.on('show', () => this.dock());
        win.on('closed', () => this.close());
        win.webContents.on('render-process-gone', () => this.close());
        win.webContents.on('did-start-navigation', (_e, _url, inPlace, main) => {
            if (main && !inPlace)
                this.close();
        });
    }
    detach(reason) {
        if (!this.panel || this.pip)
            return;
        if (!(0, youtube_1.youtubeSettings)(this.storage.getAll().settings.youtube)[reason])
            return this.close();
        try {
            this.showPip();
        }
        catch {
            this.close('画中画打开失败，已保留进度');
        }
    }
    showPip() {
        const restore = () => {
            if (this.win.isDestroyed())
                return;
            if (this.win.isMinimized())
                this.win.restore();
            this.win.show();
            this.dock();
            this.win.focus();
        };
        const pip = (0, youtubePip_1.createPip)(this.win, this.storage, restore, () => {
            if (this.pip === pip)
                this.close();
        });
        this.pip = pip;
        pip.webContents.once('did-finish-load', () => {
            if (this.pip === pip && !pip.isDestroyed() && !pip.webContents.isDestroyed()) {
                pip.webContents.send('pip:brand', this.panel?.request.music);
            }
        });
        const resize = () => {
            if (this.pip !== pip || !this.panel || pip.isDestroyed())
                return;
            this.panel.view.setBounds((0, youtubePip_1.videoBounds)(pip));
        };
        pip.on('resize', resize);
        pip.showInactive();
        if (this.panel) {
            const { view, request } = this.panel;
            this.emit({ token: request.token, state: 'pip' });
            this.win.contentView.removeChildView(view);
            pip.contentView.addChildView(view);
            view.setBorderRadius(8);
            resize();
        }
    }
    disposePip() {
        const pip = this.pip;
        this.pip = undefined;
        if (!pip || pip.isDestroyed())
            return;
        const bounds = pip.getNormalBounds();
        pip.destroy();
        const settings = this.storage.getAll().settings;
        if ((0, youtube_1.youtubeSettings)(settings.youtube).pipRemember)
            this.storage.patch({ settings: { ...settings, youtubePipBounds: bounds } });
    }
    dock() {
        const pip = this.pip;
        if (!pip || pip.isDestroyed() || this.win.isMinimized() || !this.win.isVisible())
            return;
        if (this.panel) {
            const { view } = this.panel;
            const rect = this.lastRect && this.bounds(this.lastRect);
            if (!rect)
                return;
            pip.contentView.removeChildView(view);
            this.win.contentView.addChildView(view);
            view.setBorderRadius(16);
            view.setBounds(rect);
        }
        this.disposePip();
    }
    // The renderer owns the layout. Translate its video slot to window DIPs,
    // never to physical pixels (Windows display scaling is already applied).
    bounds(rect) {
        if (!rect || ![rect.x, rect.y, rect.width, rect.height].every(Number.isFinite))
            return;
        const zoom = this.win.webContents.getZoomFactor();
        const [w, h] = this.win.getContentSize();
        const x = Math.max(0, Math.round(rect.x * zoom));
        const y = Math.max(0, Math.round(rect.y * zoom));
        const width = Math.min(w - x, Math.round((rect.x + rect.width) * zoom) - x);
        const height = Math.min(h - y, Math.round((rect.y + rect.height) * zoom) - y);
        if (width >= 200 && height >= 200)
            return { x, y, width, height };
    }
    place(token, rect) {
        if (!this.panel || this.panel.request.token !== token || this.win.isDestroyed())
            return;
        this.lastRect = rect;
        if (this.pip) {
            this.dock();
            return;
        }
        const bounds = this.bounds(rect);
        if (bounds)
            this.panel.view.setBounds(bounds);
        else
            this.close('窗口太小，请恢复窗口大小后重试');
    }
    emit(event) {
        if (!this.win.isDestroyed() && !this.win.webContents.isDestroyed())
            this.win.webContents.send('yt:event', event);
    }
    close(message) {
        const panel = this.panel;
        if (!panel)
            return this.disposePip();
        this.panel = undefined;
        this.lastRect = undefined;
        const wc = panel.view.webContents;
        if (!wc.isDestroyed())
            wc.setAudioMuted(true);
        const host = this.pip ?? this.win;
        if (!host.isDestroyed())
            host.contentView.removeChildView(panel.view);
        this.disposePip();
        if (!wc.isDestroyed())
            wc.close({ waitForBeforeUnload: false });
        this.emit({ token: panel.request.token, state: 'closed', message });
    }
    control(token, action, value) {
        const panel = this.panel;
        if (!panel || !Number.isSafeInteger(token))
            return;
        if (action === 'close' && token >= panel.request.token)
            return this.close();
        if (panel.request.token !== token)
            return;
        if (action === 'browser') {
            const site = panel.request.music ? 'music' : 'www';
            void electron_1.shell
                .openExternal('https://' + site + '.youtube.com/watch?v=' + panel.request.videoId)
                .catch(() => { });
            return;
        }
        const wc = panel.view.webContents;
        if (action === 'hold') {
            panel.held = true;
            wc.setAudioMuted(true);
            if (panel.ready)
                wc.send('yt:command', 'hold');
            return;
        }
        if (panel.held || !['volume', 'seek', 'play', 'pause'].includes(action))
            return;
        if (action === 'seek' || action === 'volume') {
            if (typeof value !== 'number' || !Number.isFinite(value))
                return;
            value = clamp(value, action === 'volume' ? 1 : 864000);
            if (action === 'volume')
                panel.request.volume = value;
            else
                panel.request.start = value;
        }
        if (panel.ready)
            wc.send('yt:command', action, value);
    }
    open(request, rect) {
        if (!request ||
            !Number.isSafeInteger(request.token) ||
            !(0, youtube_1.youtubeId)({ id: request.videoId }) ||
            !Number.isFinite(request.start) ||
            !Number.isFinite(request.volume))
            throw Error('无效的 YouTube 播放请求');
        if (this.panel?.request.token === request.token) {
            this.place(request.token, rect);
            return;
        }
        const hidden = !this.win.isVisible() || this.win.isMinimized();
        const prefs = (0, youtube_1.youtubeSettings)(this.storage.getAll().settings.youtube);
        if (hidden && !this.pip && !(this.win.isMinimized() ? prefs.pipMinimize : prefs.pipTray))
            throw Error('请先显示 Coda 窗口，再播放 YouTube 视频');
        request = {
            autoplay: request.autoplay === true,
            token: request.token,
            videoId: request.videoId,
            volume: clamp(request.volume, 1),
            start: clamp(request.start, 864000),
            remember: request.remember === true,
            reuse: request.reuse === true,
            music: request.music === true,
        };
        if (this.panel && (!request.reuse || request.remember !== this.panel.request.remember))
            this.close();
        this.lastRect = rect;
        if (hidden && !this.pip)
            this.showPip();
        if (this.pip && !this.pip.webContents.isLoading())
            this.pip.webContents.send('pip:brand', request.music);
        const bounds = this.pip ? (0, youtubePip_1.videoBounds)(this.pip) : this.bounds(rect);
        if (!bounds)
            throw Error('视频显示区域太小');
        if (this.panel) {
            const panel = this.panel;
            panel.view.setBounds(bounds);
            panel.request = request;
            panel.failed = false;
            panel.held = false;
            if (panel.ready)
                panel.view.webContents.send('yt:command', 'load', request);
            panel.view.webContents.setAudioMuted(false);
            return;
        }
        const view = new electron_1.WebContentsView({
            webPreferences: {
                preload: node_path_1.default.join(__dirname, 'youtubePreload.js'),
                session: playerSession(request.remember),
                sandbox: true,
                contextIsolation: true,
                nodeIntegration: false,
                webSecurity: true,
            },
        });
        const panel = { view, request, ready: false, held: false };
        this.panel = panel;
        const wc = view.webContents;
        const fail = () => {
            if (this.panel === panel)
                this.close('播放器无法启动，请重试');
        };
        wc.on('render-process-gone', fail);
        wc.once('destroyed', fail);
        const loginLink = (url) => {
            const host = (0, youtubeSession_1.youtubeHost)(url);
            if (host === 'accounts.google.com' ||
                (host && /^\/(?:signin|login)(?:\/|$)/.test(new URL(url).pathname))) {
                this.login(panel.request.music);
                return true;
            }
            return false;
        };
        wc.on('will-navigate', (e, url) => {
            e.preventDefault();
            loginLink(url);
        });
        let fullscreen = false;
        wc.on('enter-html-full-screen', () => {
            fullscreen = true;
        });
        wc.on('leave-html-full-screen', () => {
            fullscreen = false;
        });
        wc.on('before-input-event', (e, input) => {
            if (input.type === 'keyDown' &&
                !fullscreen &&
                !input.isAutoRepeat &&
                (input.key === 'Escape' || (input.alt && input.key === 'ArrowLeft'))) {
                e.preventDefault();
                this.emit({ token: panel.request.token, state: 'back' });
            }
        });
        wc.setWindowOpenHandler(({ url }) => {
            if (loginLink(url))
                return { action: 'deny' };
            try {
                const u = new URL(url);
                if (u.protocol === 'https:' &&
                    ['www.youtube.com', 'music.youtube.com', 'youtu.be', 'support.google.com'].includes(u.hostname))
                    void electron_1.shell.openExternal(u.href).catch(() => { });
            }
            catch {
                /* reject malformed destinations */
            }
            return { action: 'deny' };
        });
        wc.ipc.on('yt:report', (e, data) => {
            if (this.panel !== panel ||
                e.senderFrame !== wc.mainFrame ||
                e.senderFrame?.url !== (0, node_url_1.pathToFileURL)(page).href ||
                !data)
                return;
            if (panel.held || data.token !== panel.request.token)
                return;
            if (!['playing', 'paused', 'loading', 'blocked', 'ended', 'error'].includes(data.state))
                return;
            panel.failed = data.state === 'error' || data.state === 'blocked';
            const event = { token: panel.request.token, state: data.state };
            if (Number.isFinite(data.time))
                event.time = clamp(data.time, 864000);
            if (Number.isFinite(data.duration) && data.duration > 0)
                event.duration = clamp(data.duration, 864000);
            if (Number.isFinite(data.volume))
                event.volume = clamp(data.volume, 1);
            if (typeof data.message === 'string')
                event.message = data.message.slice(0, 110);
            this.emit(event);
        });
        wc.on('did-finish-load', () => {
            if (this.panel !== panel || wc.isDestroyed())
                return;
            panel.ready = true;
            if (!panel.held)
                wc.send('yt:command', 'load', panel.request);
        });
        view.setBackgroundColor('#17181c');
        view.setBorderRadius(this.pip ? 8 : 16);
        (this.pip ?? this.win).contentView.addChildView(view);
        view.setBounds(bounds);
        void wc.loadFile(page).catch(fail);
    }
}
exports.YouTubePlayer = YouTubePlayer;
