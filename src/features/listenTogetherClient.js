// SPDX-License-Identifier: AGPL-3.0-or-later
// 「一起听」Listen Together WebSocket client compatible with Apple Coda ListenTogetherPacket JSON schema.

export const DEFAULT_DRIFT_SEEK_THRESHOLD_SEC = 1.5;

export function generateRoomCode(length = 6) {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += Math.floor(Math.random() * 10);
  }
  return out;
}

export function buildRoomWebSocketURL(serverURL, roomCode) {
  const cleanCode = String(roomCode || '').trim().replace(/[^A-Za-z0-9_-]/g, '');
  if (!cleanCode) return '';
  let base = String(serverURL || '').trim().replace(/\/+$/, '');
  if (!base) return '';
  if (/^https:\/\//i.test(base)) base = `wss://${base.slice(8)}`;
  else if (/^http:\/\//i.test(base)) base = `ws://${base.slice(7)}`;
  else if (!/^wss?:\/\//i.test(base)) base = `wss://${base}`;
  if (/\/room\/[A-Za-z0-9_-]+$/i.test(base)) return base;
  return `${base}/room/${cleanCode}`;
}

export function makeListenTogetherInviteURL(serverURL, roomCode) {
  const code = String(roomCode || '').trim();
  const server = String(serverURL || '').trim();
  if (!code || !server) return '';
  const params = new URLSearchParams({ room: code, server });
  return `coda://listen-together?${params.toString()}`;
}

export function parseListenTogetherInvite(input) {
  const raw = String(input || '').trim();
  if (!raw) return null;
  if (/^coda:\/\/(listen-together|together)/i.test(raw)) {
    try {
      const normalized = raw.replace(/^coda:\/\/(listen-together|together)/i, 'https://coda.invalid');
      const url = new URL(normalized);
      const roomCode = (url.searchParams.get('room') || '').trim();
      const serverURL = (url.searchParams.get('server') || '').trim();
      if (!roomCode) return null;
      return { roomCode, serverURL };
    } catch {
      return null;
    }
  }
  if (/^[A-Za-z0-9_-]{3,32}$/.test(raw)) {
    return { roomCode: raw, serverURL: '' };
  }
  return null;
}

export function shouldCorrectDrift(localSec, remoteSec, thresholdSec = DEFAULT_DRIFT_SEEK_THRESHOLD_SEC) {
  return Math.abs(Number(localSec || 0) - Number(remoteSec || 0)) >= thresholdSec;
}

export function compensatedRemotePosition({
  position = 0,
  isPlaying = false,
  sentAt = 0,
  nowSec = Date.now() / 1000,
  duration = 0,
} = {}) {
  const base = Math.max(0, Number(position || 0));
  const delta = isPlaying && sentAt > 0 ? Math.max(0, Math.min(30, nowSec - sentAt)) : 0;
  const computed = base + delta;
  return duration > 0 ? Math.min(duration, computed) : computed;
}

export function trackToDTO(track) {
  if (!track) return null;
  const rawId = Number(track.id);
  return {
    id: Number.isFinite(rawId) ? rawId : 0,
    name: String(track.title || track.name || ''),
    artists: String(track.artists || ''),
    album: String(track.album || ''),
    coverURL: track.coverUrl || track.coverURL || null,
    durationMS: Math.round(Number(track.durationMs || track.durationMS || (Number(track.duration || 0) * 1000)) || 0),
    providerRaw: String(track.source || track.providerRaw || 'netease'),
  };
}

export function createPacket({
  kind,
  sender,
  roomCode,
  sentAt = Date.now() / 1000,
  track = undefined,
  isPlaying = undefined,
  position = undefined,
  text = undefined,
  members = undefined,
}) {
  const pkt = { kind, sender, roomCode, sentAt };
  if (track !== undefined) pkt.track = track;
  if (isPlaying !== undefined) pkt.isPlaying = Boolean(isPlaying);
  if (position !== undefined) pkt.position = Number(position);
  if (text !== undefined) pkt.text = String(text);
  if (members !== undefined) pkt.members = Array.isArray(members) ? members : [];
  return pkt;
}

export class ListenTogetherClient {
  constructor({ onPacket, onStatus, onMembers } = {}) {
    this.ws = null;
    this.role = 'idle';
    this.roomCode = '';
    this.serverURL = '';
    this.nickname = 'Coda 听友';
    this.members = new Set();
    this.pingTimer = null;
    this.onPacket = onPacket || (() => {});
    this.onStatus = onStatus || (() => {});
    this.onMembers = onMembers || (() => {});
  }

  connect({ role, serverURL, roomCode, nickname }) {
    this.disconnect(false);
    const wsURL = buildRoomWebSocketURL(serverURL, roomCode);
    if (!wsURL) {
      this.onStatus('请填写有效的 Relay 服务地址和房间号', 'error');
      return false;
    }
    this.role = role;
    this.serverURL = serverURL.trim();
    this.roomCode = String(roomCode).trim();
    this.nickname = (nickname || 'Coda 听友').trim() || 'Coda 听友';
    this.members = new Set([this.nickname]);
    this.onMembers([...this.members]);
    this.onStatus(`正在连接房间 ${this.roomCode}…`, 'connecting');

    const socket = new WebSocket(wsURL);
    this.ws = socket;

    socket.onopen = () => {
      this.onStatus(
        this.role === 'host'
          ? `已创建房间 ${this.roomCode}（房主同步中）`
          : `已加入房间 ${this.roomCode}（等待房主同步）`,
        'connected'
      );
      this.sendPacket({ kind: 'hello' });
      if (this.role === 'host') {
        this.sendPacket({ kind: 'members', members: [...this.members] });
      }
      this.pingTimer = setInterval(() => {
        if (this.ws?.readyState === WebSocket.OPEN) {
          this.sendPacket({ kind: 'ping' });
        }
      }, 25000);
    };

    socket.onmessage = (event) => {
      let pkt = null;
      try {
        pkt = JSON.parse(String(event.data || ''));
      } catch {
        return;
      }
      if (!pkt || !pkt.kind) return;
      if (pkt.kind === 'hello' && pkt.sender) {
        this.members.add(pkt.sender);
        this.onMembers([...this.members]);
        if (this.role === 'host') {
          this.sendPacket({ kind: 'members', members: [...this.members] });
        }
      } else if (pkt.kind === 'members' && Array.isArray(pkt.members)) {
        this.members = new Set([this.nickname, ...pkt.members.filter(Boolean)]);
        this.onMembers([...this.members]);
      }
      this.onPacket(pkt);
    };

    socket.onerror = () => {
      this.onStatus('连接异常，请检查 Relay 地址或网络', 'error');
    };

    socket.onclose = () => {
      if (this.pingTimer) {
        clearInterval(this.pingTimer);
        this.pingTimer = null;
      }
      if (this.ws === socket) {
        this.ws = null;
        this.role = 'idle';
        this.onStatus('已断开连接', 'idle');
      }
    };
    return true;
  }

  sendPacket(partial) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    const pkt = createPacket({
      ...partial,
      sender: this.nickname,
      roomCode: this.roomCode,
    });
    this.ws.send(JSON.stringify(pkt));
    return true;
  }

  broadcastPlayback({ track, isPlaying, position }) {
    if (this.role !== 'host') return false;
    return this.sendPacket({
      kind: 'state',
      track: trackToDTO(track),
      isPlaying,
      position,
    });
  }

  sendChat(text) {
    const clean = String(text || '').trim();
    if (!clean) return false;
    return this.sendPacket({ kind: 'chat', text: clean });
  }

  sendReaction(emoji) {
    return this.sendPacket({ kind: 'reaction', text: String(emoji || '❤️') });
  }

  disconnect(notify = true) {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    const old = this.ws;
    this.ws = null;
    this.role = 'idle';
    if (old) {
      try { old.close(); } catch { /* ignore */ }
    }
    this.members.clear();
    this.onMembers([]);
    if (notify) this.onStatus('已离开房间', 'idle');
  }
}
