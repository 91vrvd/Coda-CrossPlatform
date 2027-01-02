"use strict";
// SPDX-License-Identifier: AGPL-3.0-or-later
// Sandboxed preload bridge for embedded 7obo Cinema (https://vrvd.cc.cd/) in Electron WebContentsView.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("__CODA_CINEMA__", true);
contextBridge.exposeInMainWorld("__CODA_PLATFORM__", "windows");
contextBridge.exposeInMainWorld("webkit", {
    messageHandlers: {
        codaCinema: {
            postMessage(msg) {
                try {
                    ipcRenderer.send("cinema:bridge", msg && typeof msg === "object" ? msg : {});
                } catch {
                    // ignore bridge errors
                }
            },
        },
    },
});
