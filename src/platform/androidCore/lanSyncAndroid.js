// SPDX-License-Identifier: AGPL-3.0-or-later
// LAN One-Click Sync Client for Android — protocol-compatible with Coda Studio Windows lanSync.js (v1).
import { nativeHttp } from './httpClient.js';

export async function syncWithLanPeer({ url, code, direction, mode, store, lxManager, onSynced }) {
  const effectiveMode = direction || mode || 'both';
  const base = String(url || '').trim().replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(base)) {
    throw new Error('请输入有效的局域网设备地址，例如 http://192.168.1.10:45873');
  }
  const cleanCode = String(code || '').trim();
  if (!cleanCode) {
    throw new Error('请输入电脑端显示的 6 位配对码');
  }

  // Step 1: Pair via POST /api/pair (nativeHttp sends no browser Origin header, passing lanSync.js host check)
  const pairRes = await nativeHttp(`${base}/api/pair`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: { code: cleanCode },
    timeoutMs: 25000,
    responseType: 'json',
  });
  if (!pairRes.ok || !pairRes.data?.token) {
    throw new Error(pairRes.data?.error || `配对失败 (HTTP ${pairRes.status})`);
  }
  const token = pairRes.data.token;
  const authHeaders = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  let pulled = { addedLiked: 0, addedPlaylists: 0, addedLx: 0 };
  let pushed = false;

  // Step 2: Pull remote bundle (GET /api/sync/bundle)
  if (effectiveMode === 'pull' || effectiveMode === 'merge' || effectiveMode === 'both') {
    const pullRes = await nativeHttp(`${base}/api/sync/bundle`, {
      method: 'GET',
      headers: authHeaders,
      timeoutMs: 20000,
      responseType: 'json',
    });
    if (!pullRes.ok || !pullRes.data) {
      throw new Error(pullRes.data?.error || `拉取同步包失败 (HTTP ${pullRes.status})`);
    }
    pulled = store.mergeLanBundle(pullRes.data);
    if (Array.isArray(pullRes.data.lxSources) && lxManager) {
      let addedLx = 0;
      for (const s of pullRes.data.lxSources) {
        if (s?.code) {
          try {
            await lxManager.importScriptText(s.code, s.name || 'synced-source.js');
            addedLx++;
          } catch {
            // ignore duplicate or broken script
          }
        }
      }
      pulled.addedLx = addedLx;
    }
    await store.persist();
  }

  // Step 3: Push local portable bundle (POST /api/sync/bundle)
  if (effectiveMode === 'push' || effectiveMode === 'merge' || effectiveMode === 'both') {
    const data = await store.getAll();
    const portable = {
      version: 1,
      deviceName: 'Coda Studio Android',
      platform: 'android',
      library: {
        likedTracks: (data.likedTracks || []).filter((t) => t?.source && t.source !== 'local'),
        localPlaylists: (data.localPlaylists || []).map((pl) => ({
          id: pl.id,
          title: pl.title,
          createdAt: pl.createdAt || Date.now(),
          tracks: (pl.tracks || []).filter((t) => t?.source && t.source !== 'local'),
        })),
        playHistory: (data.playHistory || []).slice(0, 300),
      },
      tombstones: data.tombstones || { liked: {}, playlistTracks: {} },
    };
    const pushRes = await nativeHttp(`${base}/api/sync/bundle`, {
      method: 'POST',
      headers: authHeaders,
      body: portable,
      timeoutMs: 20000,
      responseType: 'json',
    });
    if (!pushRes.ok) {
      throw new Error(pushRes.data?.error || `推送到电脑失败 (HTTP ${pushRes.status})`);
    }
    pushed = true;
  }

  const summary = `已与 ${pairRes.data.deviceName || base} 完成同步（新增红心 ${pulled.addedLiked || 0}、歌单 ${pulled.addedPlaylists || 0}${pushed ? '，并已回传本机数据' : ''}）`;
  if (typeof onSynced === 'function') onSynced({ summary, pulled, pushed });
  return { ok: true, summary, pulled, pushed };
}
