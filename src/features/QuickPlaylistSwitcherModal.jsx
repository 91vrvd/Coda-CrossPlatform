// SPDX-License-Identifier: AGPL-3.0-or-later
import React, { useEffect, useMemo, useState } from 'react';
import { OPEN_PLAYLIST_SWITCHER_EVENT } from './PlaybackModeSheet.jsx';
import {
  buildLocalRoamingQueue,
  createEmptyRoamingFeedback,
  savePersistedPlaybackMode,
} from './playbackModeEngine.js';
import { useCodaStore } from '../legacy/codaApp.js';

export default function QuickPlaylistSwitcherModal() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [timing, setTiming] = useState('immediate');
  const [pendingTitle, setPendingTitle] = useState(null);

  const st = useCodaStore();

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener(OPEN_PLAYLIST_SWITCHER_EVENT, handler);
    return () => window.removeEventListener(OPEN_PLAYLIST_SWITCHER_EVENT, handler);
  }, []);

  const entries = useMemo(() => {
    const q = query.trim().toLowerCase();
    const localFavs = Array.isArray(st.likedTracks) ? st.likedTracks : [];
    const recent = Array.isArray(st.recentTracks) ? st.recentTracks : (Array.isArray(st.playHistory) ? st.playHistory : []);
    const queue = Array.isArray(st.queue) ? st.queue : [];
    const localPlaylists = Array.isArray(st.localPlaylists) ? st.localPlaylists : [];
    const createdPlaylists = Array.isArray(st.platformCreatedPlaylists) ? st.platformCreatedPlaylists : [];

    const allUniqueMap = new Map();
    [...localFavs, ...recent, ...queue, ...localPlaylists.flatMap((p) => p.tracks || [])].forEach((t) => {
      if (t?.id != null && !allUniqueMap.has(String(t.id))) allUniqueMap.set(String(t.id), t);
    });
    const allTracks = Array.from(allUniqueMap.values());

    const items = [
      {
        id: 'builtin:favorites',
        title: '我的收藏',
        subtitle: '红心与跨平台喜欢歌曲',
        count: localFavs.length,
        tracks: localFavs,
      },
      {
        id: 'builtin:roaming',
        title: '音乐漫游',
        subtitle: '结合口味、收藏与跳过记录智能续播',
        count: allTracks.length,
        isRoaming: true,
        tracks: allTracks,
      },
      {
        id: 'builtin:queue',
        title: '当前播放列表',
        subtitle: '当前正在播放的队列',
        count: queue.length,
        tracks: queue,
      },
      {
        id: 'builtin:recent',
        title: '最近播放',
        subtitle: '本机最近听过的歌曲',
        count: recent.length,
        tracks: recent,
      },
      {
        id: 'builtin:all',
        title: '全部歌曲',
        subtitle: '汇总本地收藏、歌单与历史曲目',
        count: allTracks.length,
        tracks: allTracks,
      },
      ...localPlaylists.map((p) => ({
        id: `local:${p.id}`,
        title: p.name || '本地歌单',
        subtitle: '本地自建歌单',
        count: Array.isArray(p.tracks) ? p.tracks.length : 0,
        tracks: p.tracks || [],
      })),
      ...createdPlaylists.map((p) => ({
        id: `cloud:${p.id}`,
        title: p.name || '云端歌单',
        subtitle: p.source || '自建歌单',
        count: Number(p.trackCount || (Array.isArray(p.tracks) ? p.tracks.length : 0)),
        tracks: Array.isArray(p.tracks) ? p.tracks : [],
      })),
    ];

    if (!q) return items;
    return items.filter((item) => item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q));
  }, [query, st.likedTracks, st.recentTracks, st.playHistory, st.queue, st.localPlaylists, st.platformCreatedPlaylists]);

  if (!open) return null;

  const applySwitch = (item) => {
    const store = useCodaStore.getState();
    if (timing === 'afterCurrent' && store.currentTrack) {
      window.__codaPendingPlaylistSwitch = item;
      setPendingTitle(item.title);
      store.toast?.(`将在《${store.currentTrack.title || '当前歌曲'}》播完后切换到「${item.title}」`);
      setOpen(false);
      return;
    }

    window.__codaPendingPlaylistSwitch = null;
    setPendingTitle(null);
    if (item.isRoaming) {
      savePersistedPlaybackMode('roaming');
      const recs = buildLocalRoamingQueue({
        seed: store.currentTrack,
        candidates: item.tracks,
        feedback: window.__codaRoamingFeedback || createEmptyRoamingFeedback(),
        limit: 24,
      });
      store.setPlayMode?.('roaming');
      if (recs.length > 0 && !store.currentTrack) {
        store.playTrack?.(recs[0], recs);
      } else if (recs.length > 0 && store.currentTrack) {
        useCodaStore.setState?.({ queue: [store.currentTrack, ...recs], queueIndex: 0 });
      }
      store.toast?.('已切换到「音乐漫游」');
      setOpen(false);
      return;
    }

    if (item.id === 'builtin:queue') {
      setOpen(false);
      return;
    }
    if (!item.tracks?.length) {
      store.toast?.(`「${item.title}」暂无可播放歌曲`);
      return;
    }
    store.playTrack?.(item.tracks[0], item.tracks);
    store.toast?.(`已切换到「${item.title}」（${item.tracks.length} 首）`);
    setOpen(false);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9600,
        background: 'rgba(0,0,0,0.5)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-label="切换歌单"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(520px, 100%)',
          maxHeight: '78vh',
          background: 'rgba(28,28,32,0.96)',
          color: '#fff',
          borderRadius: '20px 20px 0 0',
          padding: '16px 16px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          boxShadow: '0 -8px 32px rgba(0,0,0,0.45)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>切换歌单</div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            style={{ background: 'none', border: 'none', color: '#ff6b6b', fontWeight: 600, cursor: 'pointer' }}
          >
            完成
          </button>
        </div>

        {pendingTitle && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 12,
              padding: '8px 12px',
              borderRadius: 10,
              background: 'rgba(236,73,73,0.16)',
            }}
          >
            <span>当前歌曲播完后切换到「{pendingTitle}」</span>
            <button
              type="button"
              onClick={() => {
                window.__codaPendingPlaylistSwitch = null;
                setPendingTitle(null);
              }}
              style={{ background: 'none', border: 'none', color: '#ff6b6b', cursor: 'pointer', fontWeight: 600 }}
            >
              取消
            </button>
          </div>
        )}

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索歌单名称或来源…"
          style={{
            width: '100%',
            padding: '8px 12px',
            borderRadius: 10,
            border: '1px solid rgba(255,255,255,0.12)',
            background: 'rgba(255,255,255,0.06)',
            color: '#fff',
            fontSize: 13,
            outline: 'none',
          }}
        />

        {st.currentTrack && (
          <div style={{ display: 'flex', gap: 6 }}>
            {[
              { id: 'immediate', label: '立即切换' },
              { id: 'afterCurrent', label: '播完当前切换' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTiming(opt.id)}
                style={{
                  flex: 1,
                  padding: '7px 0',
                  borderRadius: 9,
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 600,
                  background: timing === opt.id ? 'rgba(236,73,73,0.26)' : 'rgba(255,255,255,0.06)',
                  color: timing === opt.id ? '#ff6b6b' : 'rgba(255,255,255,0.7)',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {entries.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => applySwitch(item)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                textAlign: 'left',
                padding: '10px 12px',
                borderRadius: 12,
                border: 'none',
                background: 'rgba(255,255,255,0.04)',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{item.title}</div>
                <div style={{ fontSize: 11.5, opacity: 0.65 }}>{item.subtitle}</div>
              </div>
              <span style={{ fontSize: 12, opacity: 0.7 }}>{item.count > 0 ? `${item.count} 首` : '→'}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
