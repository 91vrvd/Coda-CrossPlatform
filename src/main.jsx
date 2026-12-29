// SPDX-License-Identifier: AGPL-3.0-or-later
import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/main.css';
import './styles/folia-lyrics.css';
import './styles/android-mobile.css';
import './styles/android-tv.css';
import { applyPlatformClasses } from './platform/detect.js';
import { installAndroidBridgeIfNeeded } from './platform/androidBridge.js';

applyPlatformClasses();
window.addEventListener('resize', applyPlatformClasses);
installAndroidBridgeIfNeeded();

import('./AppRoot.jsx')
  .then(({ default: AppRoot }) => {
    createRoot(document.getElementById('root')).render(
      <React.StrictMode>
        <AppRoot />
      </React.StrictMode>
    );
  })
  .catch((err) => {
    console.error('[Coda Studio Boot Error]', err);
    const root = document.getElementById('root');
    if (root) {
      root.innerHTML = `<div style="padding:24px;color:#fff;font-family:sans-serif">Coda Studio 启动失败：${String(err?.message || err)}</div>`;
    }
  });
