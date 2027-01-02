"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CinemaViewManager = exports.DEFAULT_CINEMA_URL = exports.normalizeCinemaUrl = void 0;
// SPDX-License-Identifier: AGPL-3.0-or-later
// Embedded top-level WebContentsView host for online 7obo Cinema (https://vrvd.cc.cd/) on Windows Electron.
// Top-level origin preserves HttpOnly SameSite=Lax sync sessions (7obo_sync_sid), 6-digit PIN & 120s pairing.
const node_path_1 = __importDefault(require("node:path"));
const electron_1 = require("electron");

const DEFAULT_CINEMA_URL = "https://vrvd.cc.cd/";
exports.DEFAULT_CINEMA_URL = DEFAULT_CINEMA_URL;
const CINEMA_PARTITION = "persist:coda-cinema";
const TOP_BAR_HEIGHT = 40;
const ALLOWED_HOSTS = new Set(["vrvd.cc.cd", "nl.tobus.cyou", "tobus.cyou", "tobu.us.ci"]);

function normalizeCinemaUrl(rawUrl) {
    try {
        const parsed = new URL(String(rawUrl || "").trim() || DEFAULT_CINEMA_URL);
        if (parsed.protocol === "https:" && ALLOWED_HOSTS.has(parsed.hostname.toLowerCase())) {
            return parsed.toString();
        }
    } catch {
        // fallback below
    }
    return DEFAULT_CINEMA_URL;
}
exports.normalizeCinemaUrl = normalizeCinemaUrl;

class CinemaViewManager {
    constructor(win) {
        this.win = win;
        this.view = null;
        this.isOpen = false;
        this.currentUrl = DEFAULT_CINEMA_URL;
        this.enteredFullscreenByCinema = false;
        this.onBridgeMessage = (_e, msg) => {
            if (!this.view || this.view.webContents.isDestroyed() || _e.sender !== this.view.webContents) {
                return;
            }
            const type = String(msg?.type || "");
            const payload = msg?.payload && typeof msg.payload === "object" ? msg.payload : {};
            if (type === "close") {
                this.close();
            } else if (type === "videoPlay") {
                this.emit({ type: "videoPlay" });
            } else if (type === "fullscreen") {
                this.setFullscreen(Boolean(payload.enter));
            }
        };
        this.handleLayout = () => this.layout();
        electron_1.ipcMain.on("cinema:bridge", this.onBridgeMessage);
        win.on("resize", this.handleLayout);
        win.on("maximize", this.handleLayout);
        win.on("unmaximize", this.handleLayout);
        win.on("enter-full-screen", this.handleLayout);
        win.on("leave-full-screen", this.handleLayout);
        win.on("closed", () => this.dispose());
    }

    emit(event) {
        if (!this.win.isDestroyed() && !this.win.webContents.isDestroyed()) {
            this.win.webContents.send("cinema:event", event);
        }
    }

    getSession() {
        return electron_1.session.fromPartition(CINEMA_PARTITION);
    }

    layout() {
        if (!this.isOpen || !this.view || this.win.isDestroyed()) return;
        const [w, h] = this.win.getContentSize();
        const top = this.win.isFullScreen() ? 0 : TOP_BAR_HEIGHT;
        this.view.setBounds({
            x: 0,
            y: top,
            width: Math.max(320, w),
            height: Math.max(240, h - top),
        });
    }

    setFullscreen(enter) {
        if (this.win.isDestroyed()) return;
        const want = Boolean(enter);
        if (want) {
            if (!this.win.isFullScreen()) {
                this.enteredFullscreenByCinema = true;
                this.win.setFullScreen(true);
            }
        } else if (this.win.isFullScreen() && this.enteredFullscreenByCinema) {
            this.enteredFullscreenByCinema = false;
            this.win.setFullScreen(false);
        }
        this.layout();
        this.emit({ type: "fullscreen", enter: want });
    }

    open(options = {}) {
        if (this.win.isDestroyed()) return { ok: false };
        const targetUrl = normalizeCinemaUrl(options?.url);
        this.currentUrl = targetUrl;
        if (this.view && !this.view.webContents.isDestroyed()) {
            if (!this.isOpen) {
                this.win.contentView.addChildView(this.view);
                this.isOpen = true;
            }
            this.layout();
            if (options?.reload || this.view.webContents.getURL() !== targetUrl) {
                void this.view.webContents.loadURL(targetUrl).catch(() => {});
            }
            this.view.webContents.focus();
            this.emit({ type: "opened", url: targetUrl });
            return { ok: true, url: targetUrl };
        }

        const view = new electron_1.WebContentsView({
            webPreferences: {
                session: this.getSession(),
                preload: node_path_1.default.join(__dirname, "cinemaPreload.js"),
                contextIsolation: true,
                nodeIntegration: false,
                sandbox: true,
                webSecurity: true,
                backgroundThrottling: false,
            },
        });
        view.setBackgroundColor("#0e1015");
        const wc = view.webContents;
        wc.setWindowOpenHandler(({ url }) => {
            try {
                const u = new URL(url);
                if (u.protocol === "https:" && ALLOWED_HOSTS.has(u.hostname.toLowerCase())) {
                    void wc.loadURL(url).catch(() => {});
                } else if (u.protocol === "https:" || u.protocol === "http:") {
                    void electron_1.shell.openExternal(url).catch(() => {});
                }
            } catch {
                // ignore invalid url
            }
            return { action: "deny" };
        });
        wc.on("will-navigate", (event, url) => {
            try {
                const u = new URL(url);
                if (u.protocol === "https:" && ALLOWED_HOSTS.has(u.hostname.toLowerCase())) {
                    return;
                }
                event.preventDefault();
                if (u.protocol === "https:" || u.protocol === "http:") {
                    void electron_1.shell.openExternal(url).catch(() => {});
                }
            } catch {
                event.preventDefault();
            }
        });
        wc.on("enter-html-full-screen", () => {
            this.setFullscreen(true);
        });
        wc.on("leave-html-full-screen", () => {
            this.setFullscreen(false);
        });
        wc.on("render-process-gone", () => {
            this.close();
        });

        this.view = view;
        this.isOpen = true;
        this.win.contentView.addChildView(view);
        this.layout();
        void wc.loadURL(targetUrl).catch(() => {});
        wc.focus();
        this.emit({ type: "opened", url: targetUrl });
        return { ok: true, url: targetUrl };
    }

    reload() {
        if (this.view && !this.view.webContents.isDestroyed()) {
            this.view.webContents.reload();
            return { ok: true };
        }
        return { ok: false };
    }

    close() {
        const view = this.view;
        this.view = null;
        this.isOpen = false;
        if (this.enteredFullscreenByCinema && !this.win.isDestroyed() && this.win.isFullScreen()) {
            this.enteredFullscreenByCinema = false;
            this.win.setFullScreen(false);
        } else {
            this.enteredFullscreenByCinema = false;
        }
        if (view) {
            try {
                if (!this.win.isDestroyed()) {
                    this.win.contentView.removeChildView(view);
                }
            } catch {
                // ignore
            }
            try {
                if (!view.webContents.isDestroyed()) {
                    view.webContents.setAudioMuted(true);
                    view.webContents.close({ waitForBeforeUnload: false });
                }
            } catch {
                // ignore
            }
        }
        this.emit({ type: "closed" });
        return { ok: true };
    }

    async clearData() {
        this.close();
        const ses = this.getSession();
        await ses.clearStorageData();
        await ses.clearCache();
        await ses.cookies.flushStore();
        return { ok: true };
    }

    getStatus() {
        return { open: this.isOpen, url: this.currentUrl };
    }

    dispose() {
        electron_1.ipcMain.removeListener("cinema:bridge", this.onBridgeMessage);
        this.close();
    }
}
exports.CinemaViewManager = CinemaViewManager;
