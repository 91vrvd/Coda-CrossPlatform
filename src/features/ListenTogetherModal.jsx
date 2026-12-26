// SPDX-License-Identifier: AGPL-3.0-or-later
import React, { useEffect, useRef, useState } from 'react';
import {
  compensatedRemotePosition,
  generateRoomCode,
  ListenTogetherClient,
  makeListenTogetherInviteURL,
  parseListenTogetherInvite,
  shouldCorrectDrift,
} from './listenTogetherClient.js';
import { useCodaStore } from '../legacy/codaApp.js';

const STORAGE_KEY = 'coda_listen_together_prefs_v1';
const REACTIONS = ['❤️', '🔥', '🎵', '👏', '✨', '🌙'];

function loadPrefs() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      nickname: parsed.nickname || 'Coda 听友',
      serverURL: parsed.serverURL || '',
    };
  } catch {
    return { nickname: 'Coda 听友', serverURL: '' };
  }
}

function savePrefs(prefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

export default function ListenTogetherModal() {
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState(() => loadPrefs());
  const [roomInput, setRoomInput] = useState('');
  const [role, setRole] = useState('idle');
  const [roomCode, setRoomCode] = useState('');
  const [status, setStatus] = useState('未加入房间');
  const [statusKind, setStatusKind] = useState('idle');
  const [members, setMembers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState('');
  const [syncedTrack, setSyncedTrack] = useState(null);
  const [lastReaction, setLastReaction] = useState(null);

  const clientRef = useRef(null);
  const currentTrack = useCodaStore((s) => s.currentTrack);
  const isPlaying = useCodaStore((s) => s.isPlaying);
  const toast = useCodaStore((s) => s.toast);

  useEffect(() => {
    window.__openListenTogether = () => setOpen(true);
    const onOpenEvent = () => setOpen(true);
    window.addEventListener('coda:open-listen-together', onOpenEvent);
    return () => {
      delete window.__openListenTogether;
      window.removeEventListener('coda:open-listen-together', onOpenEvent);
    };
  }, []);

  useEffect(() => {
    const client = new ListenTogetherClient({
      onStatus: (msg, kind) => {
        setStatus(msg);
        setStatusKind(kind || 'idle');
        if (kind === 'idle') {
          setRole('idle');
          setSyncedTrack(null);
        }
      },
      onMembers: (list) => setMembers(list),
      onPacket: (pkt) => {
        if (pkt.kind === 'chat' && pkt.text) {
          setMessages((prev) => [
            ...prev.slice(-79),
            { id: `${Date.now()}-${Math.random()}`, sender: pkt.sender || '听友', text: pkt.text, isSystem: false },
          ]);
        } else if (pkt.kind === 'reaction' && pkt.text) {
          setLastReaction({ emoji: pkt.text, sender: pkt.sender || '听友', at: Date.now() });
          setMessages((prev) => [
            ...prev.slice(-79),
            { id: `${Date.now()}-${Math.random()}`, sender: pkt.sender || '听友', text: `送出 ${pkt.text}`, isSystem: true },
          ]);
        } else if (pkt.kind === 'state' && client.role === 'guest') {
          if (pkt.track) {
            setSyncedTrack({ ...pkt.track, isPlaying: Boolean(pkt.isPlaying) });
          }
          const st = useCodaStore.getState();
          const remotePos = compensatedRemotePosition({
            position: pkt.position || 0,
            isPlaying: Boolean(pkt.isPlaying),
            sentAt: pkt.sentAt || 0,
            duration: (pkt.track?.durationMS || 0) / 1000,
          });
          const sameSong =
            pkt.track &&
            st.currentTrack &&
            String(st.currentTrack.title || '') === String(pkt.track.name || '');

          if (pkt.track && !sameSong && typeof st.playTrack === 'function') {
            const mapped = {
              id: pkt.track.id || pkt.track.name,
              title: pkt.track.name,
              artists: pkt.track.artists,
              album: pkt.track.album,
              coverUrl: pkt.track.coverURL || '',
              durationMs: pkt.track.durationMS || 0,
              source: pkt.track.providerRaw || 'netease',
            };
            st.playTrack(mapped);
          }
          if (sameSong && shouldCorrectDrift(st.currentTime || 0, remotePos)) {
            st.seek?.(remotePos);
          }
          if (typeof pkt.isPlaying === 'boolean' && Boolean(st.isPlaying) !== pkt.isPlaying) {
            st.togglePlay?.();
          }
        }
      },
    });
    clientRef.current = client;
    return () => {
      client.disconnect(false);
    };
  }, []);

  // Host broadcasts playback state periodically and on track/play changes
  useEffect(() => {
    if (role !== 'host' || statusKind !== 'connected') return undefined;
    const sendState = () => {
      const st = useCodaStore.getState();
      clientRef.current?.broadcastPlayback({
        track: st.currentTrack,
        isPlaying: Boolean(st.isPlaying),
        position: Number(st.currentTime || 0),
      });
    };
    sendState();
    const timer = setInterval(sendState, 5000);
    return () => clearInterval(timer);
  }, [role, statusKind, currentTrack?.id, currentTrack?.title, isPlaying]);

  const updatePref = (patch) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    savePrefs(next);
  };

  const handleCreateRoom = () => {
    const code = generateRoomCode(6);
    if (!prefs.serverURL.trim()) {
      toast?.('请先填写 WebSocket Relay 地址（可一键部署内置 Scripts/listen-together-worker.js）');
      return;
    }
    const ok = clientRef.current?.connect({
      role: 'host',
      serverURL: prefs.serverURL,
      roomCode: code,
      nickname: prefs.nickname,
    });
    if (ok) {
      setRole('host');
      setRoomCode(code);
      setRoomInput(code);
      setMessages([{ id: 'sys-create', sender: '系统', text: `已创建房间 ${code}，等待好友加入`, isSystem: true }]);
    }
  };

  const handleJoinRoom = () => {
    const parsed = parseListenTogetherInvite(roomInput);
    const server = parsed?.serverURL || prefs.serverURL.trim();
    const code = parsed?.roomCode || '';
    if (!code || !server) {
      toast?.('请输入邀请链接（coda://listen-together?...）或房间号 + Relay 地址');
      return;
    }
    if (parsed?.serverURL && parsed.serverURL !== prefs.serverURL) {
      updatePref({ serverURL: parsed.serverURL });
    }
    const ok = clientRef.current?.connect({
      role: 'guest',
      serverURL: server,
      roomCode: code,
      nickname: prefs.nickname,
    });
    if (ok) {
      setRole('guest');
      setRoomCode(code);
      setMessages([{ id: 'sys-join', sender: '系统', text: `已加入房间 ${code}`, isSystem: true }]);
    }
  };

  const handleCopyInvite = async () => {
    const link = makeListenTogetherInviteURL(prefs.serverURL, roomCode);
    try {
      await navigator.clipboard?.writeText(link || roomCode);
      toast?.('已复制「一起听」邀请链接，可发给 Mac / iPhone / Windows / Android 好友');
    } catch {
      toast?.('复制失败');
    }
  };

  const handleSendChat = () => {
    const text = chatText.trim();
    if (!text) return;
    if (clientRef.current?.sendChat(text)) {
      setMessages((prev) => [
        ...prev.slice(-79),
        { id: `${Date.now()}-me`, sender: prefs.nickname, text, isSystem: false },
      ]);
      setChatText('');
    }
  };

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="一起听"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="modal-sheet sheet-animate" style={{ maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>一起听 · 实时同步房间</div>
            <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2 }}>
              与 Mac / iPhone / iPad / Windows / Android 互通（兼容 Apple ListenTogetherPacket）
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="关闭">✕</button>
        </div>
        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ padding: '10px 12px', borderRadius: 12, background: 'var(--bg-elev)', border: '1px solid var(--border)', fontSize: 13 }}>
            <div style={{ fontWeight: 700, color: statusKind === 'connected' ? '#22c55e' : statusKind === 'error' ? '#ef4444' : 'var(--text)' }}>
              {status}
            </div>
            {syncedTrack ? (
              <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 4 }}>
                当前同步：{syncedTrack.name} · {syncedTrack.artists}（{syncedTrack.isPlaying ? '播放中' : '已暂停'}）
              </div>
            ) : null}
          </div>

          {role === 'idle' ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input
                  className="coda-input"
                  placeholder="我的昵称"
                  value={prefs.nickname}
                  onChange={(e) => updatePref({ nickname: e.target.value })}
                />
                <input
                  className="coda-input"
                  placeholder="房间号或 coda:// 邀请链接"
                  value={roomInput}
                  onChange={(e) => setRoomInput(e.target.value)}
                />
              </div>
              <input
                className="coda-input"
                placeholder="Relay 地址（如 https://your-worker.workers.dev）"
                value={prefs.serverURL}
                onChange={(e) => updatePref({ serverURL: e.target.value })}
              />
              <div style={{ fontSize: 11.5, color: 'var(--text-sec)', lineHeight: 1.5 }}>
                提示：远程跨网一起听可部署仓库自带的 <code>Scripts/listen-together-worker.js</code>（Cloudflare Worker 免费额度）。局域网歌单与配置互传请继续使用「局域网同步」。
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button type="button" className="btn" onClick={handleJoinRoom}>加入房间</button>
                <button type="button" className="btn btn-primary" onClick={handleCreateRoom}>创建房间（我做房主）</button>
              </div>
            </>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className="pill-chip active">房间 {roomCode}</span>
                  {members.map((m) => (
                    <span key={m} className="pill-chip">{m}</span>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" className="btn" onClick={handleCopyInvite}>复制邀请链接</button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => clientRef.current?.disconnect(true)}
                  >
                    离开房间
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    className="pill-chip"
                    onClick={() => {
                      clientRef.current?.sendReaction(emoji);
                      setLastReaction({ emoji, sender: prefs.nickname, at: Date.now() });
                    }}
                  >
                    {emoji}
                  </button>
                ))}
                {lastReaction ? (
                  <span style={{ fontSize: 12, color: 'var(--text-sec)', alignSelf: 'center', marginLeft: 4 }}>
                    {lastReaction.sender} {lastReaction.emoji}
                  </span>
                ) : null}
              </div>

              <div
                style={{
                  maxHeight: 160,
                  overflowY: 'auto',
                  padding: 10,
                  borderRadius: 12,
                  background: 'var(--bg-elev)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  fontSize: 12.5,
                }}
              >
                {messages.length === 0 ? (
                  <div style={{ color: 'var(--text-sec)' }}>暂无聊天消息，发一句打个招呼吧~</div>
                ) : (
                  messages.map((msg) => (
                    <div key={msg.id} style={{ opacity: msg.isSystem ? 0.7 : 1 }}>
                      <strong>{msg.sender}：</strong>
                      <span>{msg.text}</span>
                    </div>
                  ))
                )}
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="coda-input"
                  style={{ flex: 1 }}
                  placeholder="发一条实时弹幕 / 聊天…"
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendChat();
                  }}
                />
                <button type="button" className="btn btn-primary" onClick={handleSendChat}>发送</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
