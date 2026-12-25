"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// SPDX-License-Identifier: AGPL-3.0-or-later
const electron_1 = require("electron");
// This is a different preload from Coda's. No general IPC or account access.
if (process.isMainFrame) {
    electron_1.contextBridge.exposeInMainWorld('playerBridge', {
        onCommand: (fn) => {
            electron_1.ipcRenderer.on('yt:command', (_e, command, data) => fn(command, data));
        },
        report: (payload) => electron_1.ipcRenderer.send('yt:report', payload),
    });
}
