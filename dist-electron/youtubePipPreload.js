"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/// <reference lib="dom" />
// SPDX-License-Identifier: AGPL-3.0-or-later
const electron_1 = require("electron");
electron_1.ipcRenderer.on('pip:top', (_e, value) => {
    const pin = document.getElementById('pin');
    if (!pin)
        return;
    pin.setAttribute('aria-pressed', String(value));
    pin.title = value ? '取消本次置顶' : '本次置顶';
});
addEventListener('DOMContentLoaded', () => {
    for (const action of ['restore', 'close', 'pin'])
        document.getElementById(action)?.addEventListener('click', () => electron_1.ipcRenderer.send('pip:action', action));
});
electron_1.ipcRenderer.on('pip:brand', (_e, music) => {
    const brand = document.querySelector('b');
    if (brand)
        brand.textContent = music ? 'YouTube Music' : 'YouTube';
});
