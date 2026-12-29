// SPDX-License-Identifier: AGPL-3.0-or-later
// Pure-JS RPC handler for Android TV Phone QR Companion Server (unit-testable in Node).
// Powers 4 phone tabs: Keyboard/Virtual Remote, Play/Queue/Folia-19, Addons/Backup, Account Cookies.
import { getPlaybackModeMeta, nextPlaybackMode, savePersistedPlaybackMode } from './playbackModeEngine.js';
import { parseLocalBackupArchive, summarizeBackupArchive } from './localBackup.js';
import {
  FOLIA_BACKGROUND_MODES,
  FOLIA_STAGE_MODES,
  resolveFoliaBackgroundMode,
  resolveFoliaStageMode,
} from './foliaRegistry.js';

const MAX_LX_BYTES = 2 * 1024 * 1024;
const MAX_PLUGIN_B64_CHARS = Math.ceil((8 * 1024 * 1024) / 3) * 4 + 64;

function parseQuery(queryStr) {
  const out = {};
  const raw = String(queryStr || '').replace(/^\?/, '');
  if (!raw) return out;
  for (const part of raw.split('&')) {
    if (!part) continue;
    const eq = part.indexOf('=');
    const k = eq >= 0 ? part.slice(0, eq) : part;
    const v = eq >= 0 ? part.slice(eq + 1) : '';
    try {
      out[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, ' '));
    } catch {
      out[k] = v;
    }
  }
  return out;
}

function parseJsonBody(body) {
  if (!body) return {};
  if (typeof body === 'object') return body;
  try {
    const parsed = JSON.parse(String(body));
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return null;
  }
}

function utf8ByteLength(str) {
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str).byteLength;
  return String(str || '').length;
}

function jsonResp(status, data) {
  return {
    status,
    contentType: 'application/json; charset=utf-8',
    body: JSON.stringify(data),
  };
}

function sanitizeTrackForState(t) {
  if (!t || typeof t !== 'object') return null;
  return {
    id: t.id != null ? String(t.id) : '',
    source: t.source || 'netease',
    title: String(t.title || '未知歌曲'),
    artists: String(t.artists || ''),
    album: String(t.album || ''),
    coverUrl: t.coverUrl || '',
    durationMs: Number(t.durationMs) || 0,
  };
}

export function createTvCompanionHandler({
  getStore = () => (typeof window !== 'undefined' ? window.__codaStore : null),
  api = (typeof window !== 'undefined' ? window.codaAPI : null),
  onRemoteText,
  onRemoteSearch,
  onRemoteKey,
  getInputContext,
} = {}) {
  const defaultGetInputContext = () => {
    if (typeof window !== 'undefined' && window.__codaTvInputContext) {
      return window.__codaTvInputContext;
    }
    if (typeof document === 'undefined') return { active: false, label: '当前输入框', placeholder: '', value: '' };
    const el = document.activeElement;
    if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) {
      return {
        active: true,
        label: el.getAttribute('aria-label') || el.placeholder || '电视输入框',
        placeholder: el.placeholder || '',
        value: String(el.value || '').slice(0, 200),
      };
    }
    const fallback = document.querySelector('input[type="text"], input[type="search"], textarea');
    if (fallback) {
      return {
        active: true,
        label: fallback.getAttribute('aria-label') || fallback.placeholder || '电视输入框',
        placeholder: fallback.placeholder || '',
        value: String(fallback.value || '').slice(0, 200),
      };
    }
    return { active: false, label: '当前页面暂无输入框', placeholder: '', value: '' };
  };

  const defaultRemoteText = (text) => {
    if (typeof document === 'undefined') return false;
    const val = String(text || '');
    const savedTarget = typeof window !== 'undefined' ? window.__codaTvLastInputEl : null;
    const active = document.activeElement;
    const target = (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA'))
      ? active
      : (savedTarget && document.contains(savedTarget) ? savedTarget : document.querySelector('input[type="text"], input[type="search"], textarea'));
    if (!target) return false;
    const proto = target.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement?.prototype : window.HTMLInputElement?.prototype;
    const setter = proto && Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (setter) setter.call(target, val);
    else target.value = val;
    target.dispatchEvent(new Event('input', { bubbles: true }));
    target.dispatchEvent(new Event('change', { bubbles: true }));
    target.focus?.();
    return true;
  };

  const defaultRemoteSearch = (text) => {
    const store = getStore?.();
    const st = store?.getState?.();
    if (!st) return false;
    st.searchInExplore?.(String(text || '').trim());
    return true;
  };

  const defaultRemoteKey = (key) => {
    if (typeof window === 'undefined') return false;
    const map = {
      up: 'DPAD_UP',
      down: 'DPAD_DOWN',
      left: 'DPAD_LEFT',
      right: 'DPAD_RIGHT',
      select: 'DPAD_CENTER',
      back: 'BACK',
      menu: 'MENU',
      play_pause: 'MEDIA_PLAY_PAUSE',
      next: 'MEDIA_NEXT',
      prev: 'MEDIA_PREVIOUS',
    };
    const k = String(key || '').toLowerCase();
    if (k === 'home') {
      const st = getStore?.()?.getState?.();
      st?.setTab?.('home');
      return true;
    }
    if (k === 'stage') {
      window.dispatchEvent(new CustomEvent('coda:tv-toggle-stage'));
      return true;
    }
    if (k === 'folia') {
      const st = getStore?.()?.getState?.();
      if (st?.setLyricsVisualMode) {
        st.setLyricsVisualMode(st.lyricsVisualMode === 'folia' ? 'native' : 'folia');
        return true;
      }
      return false;
    }
    const nativeName = map[k];
    if (nativeName && typeof window.__codaHandleNativeTvKey === 'function') {
      return Boolean(window.__codaHandleNativeTvKey(nativeName));
    }
    return false;
  };

  return async function handleCompanionRequest(req = {}) {
    const method = String(req.method || 'GET').toUpperCase();
    const path = String(req.path || '/');
    const query = parseQuery(req.query || '');
    const store = getStore?.();
    const st = store?.getState?.() || {};

    try {
      if (method === 'GET' && path === '/api/state') {
        const modeMeta = getPlaybackModeMeta(st.playMode || 'sequence');
        const queue = Array.isArray(st.queue)
          ? st.queue.filter((x) => x && typeof x === 'object' && x.id != null).slice(0, 60).map(sanitizeTrackForState)
          : [];
        return jsonResp(200, {
          ok: true,
          track: sanitizeTrackForState(st.currentTrack),
          isPlaying: Boolean(st.isPlaying),
          currentTime: Number(st.currentTime) || 0,
          duration: Number(st.duration) || 0,
          playMode: st.playMode || 'sequence',
          playModeLabel: `${modeMeta.icon} ${modeMeta.shortTitle}`,
          volume: typeof st.volume === 'number' ? st.volume : 0.85,
          queue,
          queueIndex: typeof st.queueIndex === 'number' ? st.queueIndex : -1,
          lyricsVisualMode: st.lyricsVisualMode || 'native',
          foliaStageMode: resolveFoliaStageMode(st.foliaStageMode || st.foliaLyricsStyle),
          foliaBackgroundMode: resolveFoliaBackgroundMode(st.foliaBackgroundMode),
        });
      }

      if (method === 'GET' && path === '/api/input-context') {
        const ctx = (getInputContext || defaultGetInputContext)();
        return jsonResp(200, { ok: true, ...ctx });
      }

      if (method === 'POST' && path === '/api/remote-key') {
        const payload = parseJsonBody(req.body);
        if (!payload || !payload.key) return jsonResp(400, { ok: false, error: '缺少按键指令' });
        const handled = (onRemoteKey || defaultRemoteKey)(String(payload.key));
        return jsonResp(200, { ok: true, handled: Boolean(handled), key: String(payload.key) });
      }

      if (method === 'GET' && path === '/api/folia') {
        return jsonResp(200, {
          ok: true,
          lyricsVisualMode: st.lyricsVisualMode || 'native',
          stageMode: resolveFoliaStageMode(st.foliaStageMode || st.foliaLyricsStyle),
          backgroundMode: resolveFoliaBackgroundMode(st.foliaBackgroundMode),
          stages: FOLIA_STAGE_MODES.map((m) => ({ id: m.id, badge: m.badge, shortName: m.shortName, displayName: m.displayName })),
          backgrounds: FOLIA_BACKGROUND_MODES.map((b) => ({ id: b.id, shortName: b.shortName, displayName: b.displayName })),
        });
      }

      if (method === 'POST' && path === '/api/folia') {
        const payload = parseJsonBody(req.body);
        if (!payload) return jsonResp(400, { ok: false, error: '无效的 JSON 请求' });
        if (payload.visualMode === 'folia' || payload.visualMode === 'native') {
          st.setLyricsVisualMode?.(payload.visualMode);
        }
        if (payload.stageMode) {
          const next = resolveFoliaStageMode(payload.stageMode);
          st.setFoliaStageMode?.(next);
          st.setLyricsVisualMode?.('folia');
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('coda:tv-open-stage', { detail: { mode: 'folia' } }));
          }
        }
        if (payload.backgroundMode) {
          st.setFoliaBackgroundMode?.(resolveFoliaBackgroundMode(payload.backgroundMode));
        }
        return jsonResp(200, {
          ok: true,
          lyricsVisualMode: st.lyricsVisualMode || 'folia',
          stageMode: resolveFoliaStageMode(payload.stageMode || st.foliaStageMode),
          backgroundMode: resolveFoliaBackgroundMode(payload.backgroundMode || st.foliaBackgroundMode),
        });
      }

      if (method === 'GET' && path === '/api/account/cookie') {
        const accounts = st.accounts && typeof st.accounts === 'object' ? st.accounts : {};
        const sources = Array.isArray(st.activeSources) ? st.activeSources.filter((s) => s && s.id) : [];
        const summary = sources.map((src) => ({
          id: src.id,
          name: src.name || src.shortName || src.id,
          loggedIn: Boolean(accounts[src.id]?.credentials || accounts[src.id]?.cookie || accounts[src.id]?.nickname),
          nickname: accounts[src.id]?.nickname || accounts[src.id]?.user?.nickname || '',
        }));
        return jsonResp(200, { ok: true, accounts: summary });
      }

      if (method === 'POST' && path === '/api/account/cookie') {
        const payload = parseJsonBody(req.body);
        const sourceId = String(payload?.sourceId || '').trim();
        const cookie = String(payload?.cookie || '').trim();
        if (!sourceId || !cookie) {
          return jsonResp(400, { ok: false, error: '请选择平台并填写 Cookie' });
        }
        if (!api?.saveAccount) {
          return jsonResp(503, { ok: false, error: '当前环境不支持保存账号凭据' });
        }
        const saved = await api.saveAccount(sourceId, {
          credentials: { cookie },
          cookie,
          updatedAt: Date.now(),
        });
        if (api.restoreAccount) {
          try { await api.restoreAccount(sourceId); } catch { /* ignore */ }
        }
        await st.reloadFromStorage?.();
        st.toast?.(`已从手机同步 ${sourceId} 登录凭据`);
        return jsonResp(200, { ok: true, sourceId, savedCount: Object.keys(saved || {}).length });
      }

      if (method === 'POST' && path === '/api/control') {
        const payload = parseJsonBody(req.body);
        if (!payload) return jsonResp(400, { ok: false, error: '无效的 JSON 请求' });
        const action = String(payload.action || '');
        if (action === 'playPause') st.togglePlay?.();
        else if (action === 'play') { if (!st.isPlaying) st.togglePlay?.(); }
        else if (action === 'pause') { if (st.isPlaying) st.togglePlay?.(); }
        else if (action === 'prev') st.prevTrack?.();
        else if (action === 'next') st.nextTrack?.();
        else if (action === 'seek') {
          const sec = Number(payload.position);
          if (!Number.isFinite(sec) || sec < 0) return jsonResp(400, { ok: false, error: '无效的进度值' });
          st.seekTo?.(sec);
        } else if (action === 'volume') {
          const vol = Math.min(1, Math.max(0, Number(payload.value)));
          if (Number.isFinite(vol)) st.setVolume?.(vol);
        } else if (action === 'playMode') {
          const next = nextPlaybackMode(st.playMode || 'sequence');
          savePersistedPlaybackMode(next);
          st.setPlayMode?.(next);
        } else if (action === 'playQueueIndex') {
          const idx = Number(payload.index);
          const q = Array.isArray(st.queue) ? st.queue : [];
          if (Number.isInteger(idx) && idx >= 0 && idx < q.length && q[idx]) {
            st.playTrack?.(q[idx], q);
          }
        } else if (action === 'removeQueueIndex') {
          const idx = Number(payload.index);
          if (Number.isInteger(idx) && idx >= 0) st.removeFromQueue?.(idx);
        } else if (action === 'playTrack' && payload.track && payload.track.id != null) {
          const tr = {
            ...payload.track,
            id: String(payload.track.id),
            source: payload.track.source || st.activeSourceId || 'netease',
          };
          const q = Array.isArray(st.queue) ? st.queue : [];
          const nextQueue = [tr, ...q.filter((x) => x && !(x.id === tr.id && x.source === tr.source))];
          st.playTrack?.(tr, nextQueue);
        } else if (action === 'addToQueue' && payload.track && payload.track.id != null) {
          const tr = {
            ...payload.track,
            id: String(payload.track.id),
            source: payload.track.source || st.activeSourceId || 'netease',
          };
          st.addToQueue?.(tr);
        } else {
          return jsonResp(400, { ok: false, error: `不支持的控制指令: ${action}` });
        }
        return jsonResp(200, { ok: true, action });
      }

      if (method === 'GET' && path === '/api/search') {
        const q = String(query.q || '').trim();
        if (!q) return jsonResp(200, { ok: true, items: [] });
        const sources = Array.isArray(st.activeSources) ? st.activeSources.filter((s) => s && s.id) : [];
        const items = [];
        const perSource = [];
        for (const src of sources) {
          const hasSearch = src.capabilities?.['search@1']?.members?.includes('searchSongs');
          if (!hasSearch || !api?.invokePlugin) continue;
          perSource.push((async () => {
            try {
              const page = await api.invokePlugin(src.id, 'search@1', 'searchSongs', [q, 10, 0]);
              for (const raw of (page?.items || [])) {
                if (!raw || raw.id == null) continue;
                const artists = Array.isArray(raw.artists)
                  ? raw.artists.map((a) => (typeof a === 'string' ? a : a?.name || '')).filter(Boolean).join(' / ')
                  : String(raw.artists || '');
                const album = typeof raw.album === 'string' ? raw.album : raw.album?.name || '';
                items.push({
                  id: String(raw.id),
                  source: src.id,
                  title: String(raw.title || '未知歌曲'),
                  artists,
                  album,
                  coverUrl: raw.coverUrl || '',
                  durationMs: Number(raw.durationMs) || 0,
                  data: raw.data,
                });
              }
            } catch { /* skip failing source */ }
          })());
        }
        await Promise.all(perSource);
        return jsonResp(200, { ok: true, items: items.slice(0, 30) });
      }

      if (method === 'POST' && path === '/api/input') {
        const payload = parseJsonBody(req.body);
        if (!payload) return jsonResp(400, { ok: false, error: '无效的 JSON 请求' });
        const text = String(payload.text || '');
        const mode = payload.mode === 'search' ? 'search' : 'fill';
        if (mode === 'search') {
          (onRemoteSearch || defaultRemoteSearch)(text);
          st.toast?.(`手机远程搜索：${text.slice(0, 28)}`);
        } else {
          const ok = (onRemoteText || defaultRemoteText)(text);
          st.toast?.(ok ? '已接收手机输入的文本' : '当前页面没有可填入的输入框');
        }
        return jsonResp(200, { ok: true, mode });
      }

      if (method === 'GET' && path === '/api/addons') {
        const [lxSources, pluginRes] = await Promise.all([
          api?.listLXSources ? api.listLXSources() : Promise.resolve(st.lxSources || []),
          api?.listPlugins ? api.listPlugins() : Promise.resolve({ plugins: st.plugins || [] }),
        ]);
        return jsonResp(200, {
          ok: true,
          lxSources: Array.isArray(lxSources) ? lxSources : [],
          plugins: Array.isArray(pluginRes?.plugins) ? pluginRes.plugins : [],
        });
      }

      if (method === 'POST' && path === '/api/lx/benchmark') {
        await api?.benchmarkLXSources?.();
        await st.refreshPluginsAndLX?.();
        return jsonResp(200, { ok: true });
      }

      if (method === 'POST' && path === '/api/lx/import-text') {
        const payload = parseJsonBody(req.body);
        if (!payload || typeof payload.code !== 'string' || !payload.code.trim()) {
          return jsonResp(400, { ok: false, error: '音源脚本内容为空' });
        }
        if (utf8ByteLength(payload.code) > MAX_LX_BYTES) {
          return jsonResp(413, { ok: false, error: '音源脚本超过 2 MB 上限' });
        }
        if (!api?.importLXText) return jsonResp(503, { ok: false, error: '当前环境不支持脚本导入' });
        const meta = await api.importLXText(payload.code, String(payload.filename || 'remote.js'));
        await st.refreshPluginsAndLX?.();
        st.toast?.(`已从手机导入音源：${meta?.name || payload.filename || '自定义音源'}`);
        return jsonResp(200, { ok: true, source: meta });
      }

      if (method === 'POST' && path === '/api/lx/import-url') {
        const payload = parseJsonBody(req.body);
        const url = String(payload?.url || '').trim();
        if (!/^https?:\/\//i.test(url)) return jsonResp(400, { ok: false, error: '请输入有效的 http/https 音源网址' });
        if (!api?.importLXUrl) return jsonResp(503, { ok: false, error: '当前环境不支持网址导入' });
        const meta = await api.importLXUrl(url);
        await st.refreshPluginsAndLX?.();
        st.toast?.(`已从手机导入音源：${meta?.name || url}`);
        return jsonResp(200, { ok: true, source: meta });
      }

      if (method === 'POST' && path === '/api/lx/toggle') {
        const payload = parseJsonBody(req.body);
        if (!payload?.id) return jsonResp(400, { ok: false, error: '缺少音源 ID' });
        await api?.setLXEnabled?.(String(payload.id), Boolean(payload.enabled));
        await st.refreshPluginsAndLX?.();
        return jsonResp(200, { ok: true });
      }

      if (method === 'POST' && path === '/api/lx/remove') {
        const payload = parseJsonBody(req.body);
        if (!payload?.id) return jsonResp(400, { ok: false, error: '缺少音源 ID' });
        await api?.removeLXSource?.(String(payload.id));
        await st.refreshPluginsAndLX?.();
        return jsonResp(200, { ok: true });
      }

      if (method === 'POST' && path === '/api/plugin/import-url') {
        const payload = parseJsonBody(req.body);
        const url = String(payload?.url || '').trim();
        if (!/^https?:\/\//i.test(url)) return jsonResp(400, { ok: false, error: '请输入有效的 http/https 插件网址' });
        if (!api?.installPluginUrl) return jsonResp(503, { ok: false, error: '当前环境不支持插件网址安装' });
        await api.installPluginUrl(url);
        await st.refreshPluginsAndLX?.();
        st.toast?.('已从手机安装插件');
        return jsonResp(200, { ok: true });
      }

      if (method === 'POST' && path === '/api/plugin/import-zip') {
        const payload = parseJsonBody(req.body);
        const b64 = String(payload?.dataBase64 || '').trim();
        if (!b64) return jsonResp(400, { ok: false, error: '插件包内容为空' });
        if (b64.length > MAX_PLUGIN_B64_CHARS) return jsonResp(413, { ok: false, error: '插件包超过 8 MB 上限' });
        if (!api?.installPluginZipBase64) return jsonResp(503, { ok: false, error: '当前环境不支持插件包上传' });
        await api.installPluginZipBase64(b64, String(payload.filename || 'plugin.codaplugin'));
        await st.refreshPluginsAndLX?.();
        st.toast?.(`已从手机安装插件包：${payload.filename || 'plugin'}`);
        return jsonResp(200, { ok: true });
      }

      if (method === 'POST' && path === '/api/plugin/toggle') {
        const payload = parseJsonBody(req.body);
        if (!payload?.id) return jsonResp(400, { ok: false, error: '缺少插件 ID' });
        await api?.setPluginEnabled?.(String(payload.id), Boolean(payload.enabled));
        await st.refreshPluginsAndLX?.();
        return jsonResp(200, { ok: true });
      }

      if (method === 'POST' && path === '/api/plugin/remove') {
        const payload = parseJsonBody(req.body);
        if (!payload?.id) return jsonResp(400, { ok: false, error: '缺少插件 ID' });
        await api?.removePlugin?.(String(payload.id));
        await st.refreshPluginsAndLX?.();
        return jsonResp(200, { ok: true });
      }

      if (method === 'POST' && path === '/api/backup/import') {
        const payload = parseJsonBody(req.body);
        const rawJson = typeof payload?.json === 'string' ? payload.json : JSON.stringify(payload?.backup || {});
        if (!rawJson || rawJson === '{}') return jsonResp(400, { ok: false, error: '备份内容为空' });
        const parsed = parseLocalBackupArchive(rawJson);
        const mergedAccounts = { ...(st.accounts || {}), ...(parsed.accounts || {}) };
        const nextPatch = { accounts: mergedAccounts };
        if (parsed.localPlaylists?.length) nextPatch.localPlaylists = parsed.localPlaylists;
        if (parsed.likedTracks?.length) nextPatch.likedTracks = parsed.likedTracks;
        if (parsed.playHistory?.length) nextPatch.playHistory = parsed.playHistory;
        if (parsed.importedPlayHistory && Object.keys(parsed.importedPlayHistory).length) {
          nextPatch.importedPlayHistory = { ...(st.importedPlayHistory || {}), ...parsed.importedPlayHistory };
        }
        if (parsed.pluginRepos?.length) {
          nextPatch.pluginRepos = Array.from(new Set([...(st.pluginRepos || []), ...parsed.pluginRepos]));
        }
        store?.setState?.(nextPatch);
        if (api?.patchStorage) {
          await api.patchStorage({ ...nextPatch, ...(parsed.settings ? { settings: parsed.settings } : {}) });
        }
        const summary = summarizeBackupArchive(parsed);
        st.toast?.(`已从手机恢复备份：${summary}`);
        return jsonResp(200, { ok: true, summary });
      }

      return jsonResp(404, { ok: false, error: `未知接口: ${method} ${path}` });
    } catch (err) {
      return jsonResp(400, { ok: false, error: err?.message || String(err) });
    }
  };
}
