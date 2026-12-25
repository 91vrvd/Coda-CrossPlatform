// SPDX-License-Identifier: AGPL-3.0-or-later
// The only media surface here is YouTube's own visible, unmodified iframe.
'use strict';
const bridge = window.playerBridge;
const byId = (id) => document.getElementById(id);
const errors = {
  2: '视频编号无效',
  5: '此视频无法在当前环境播放',
  100: '视频已删除或设为私密',
  101: '无法嵌入播放，请按视频提示验证账号或打开原页',
  150: '无法嵌入播放，请按视频提示验证账号或打开原页',
  153: 'YouTube 未识别播放器来源',
};
let request,
  player,
  ready = false,
  started = false,
  timer,
  deadline,
  api,
  state;
function snapshot() {
  if (!ready || !request) return {};
  const info = { time: player.getCurrentTime(), duration: player.getDuration() };
  if (started) info.volume = player.isMuted() ? 0 : player.getVolume() / 100;
  return info;
}

function report(next, label) {
  if (!request) return;
  state = next;
  clearInterval(timer);
  clearTimeout(deadline);
  if (next === 'loading') {
    deadline = setTimeout(
      () => report('error', ready ? '加载超时，请检查网络或打开原页' : '无法连接 YouTube，请检查网络'),
      30000,
    );
  }
  const placeholder = byId('video');
  if (placeholder && placeholder.tagName !== 'IFRAME') placeholder.textContent = label;
  const event = { token: request.token, state: next };
  if (next === 'error' || next === 'blocked') event.message = label;
  if (started && next !== 'error') Object.assign(event, snapshot());
  bridge.report(event);
  if (next === 'playing')
    timer = setInterval(() => {
      if (request) bridge.report({ token: request.token, state: 'playing', ...snapshot() });
    }, 300);
}

function setVolume(value) {
  player.setVolume(Math.round(value * 100));
  if (value > 0 && player.isMuted()) player.unMute();
}

function playRequest() {
  if (!ready || !request) return;
  setVolume(request.volume);
  const video = { videoId: request.videoId, startSeconds: request.start };
  if (request.autoplay) player.loadVideoById(video);
  else player.cueVideoById(video);
}

function init() {
  if (player || !request) return;
  player = new YT.Player('video', {
    width: '100%',
    height: '100%',
    playerVars: { playsinline: 1, controls: 1, rel: 0 },
    events: {
      onReady: (event) => {
        if (event.target !== player) return;
        ready = true;
        playRequest();
      },
      onAutoplayBlocked: () => report('blocked', '请点击视频中的播放按钮'),
      onError: (e) => {
        if (e.target === player) report('error', errors[e.data] || '播放失败，请在原页查看原因');
      },
      onStateChange: (e) => {
        if (!request || !ready || e.target !== player) return;
        const url = player.getVideoUrl();
        if (url && new URL(url, location.href).searchParams.get('v') !== request.videoId) return;
        if (e.data === 5 && !request.autoplay) report('paused', '已暂停');
        else if (e.data === 1) {
          started = true;
          report('playing', '正在播放');
        } else if (e.data === 0 && started) {
          report('ended', '播放结束');
          started = false;
        } else if (e.data === 2 && started) report('paused', '已暂停');
        else if (e.data === 3 && state !== 'error') report('loading', '正在缓冲…');
      },
    },
  });
}

window.onYouTubeIframeAPIReady = init;

function load(next) {
  request = next;
  started = false;

  report('loading', '正在加载视频…');
  if (ready) playRequest();
  else if (window.YT?.Player) init();
  else if (!api) {
    api = document.createElement('script');
    api.src = 'https://www.youtube.com/iframe_api';
    api.onerror = () => {
      api.remove();
      api = null;
      report('error', '无法连接 YouTube，请检查网络');
    };
    document.head.append(api);
  }
}
function retry() {
  if (!ready && player) {
    player.destroy();
    player = null;
    const el = document.createElement('div');
    el.id = 'video';
    el.textContent = '正在连接 YouTube…';
    document.querySelector('main').replaceChildren(el);
  }
  load(request);
}
bridge.onCommand((action, value) => {
  if (action === 'load') return load(value);
  if (!request) return;
  if (action === 'hold') {
    request = null;
    clearInterval(timer);
    clearTimeout(deadline);
    if (ready) player.stopVideo();

    return;
  }
  if (action === 'volume') request.volume = value;
  if (action === 'seek') request.start = value;
  if (action === 'play' && state === 'error') {
    request.autoplay = true;
    return retry();
  }
  if (!ready) return;
  if (action === 'pause') player.pauseVideo();
  if (action === 'play') {
    request.autoplay = true;
    player.playVideo();
  }
  if (action === 'volume') setVolume(value);
  if (action === 'seek') player.seekTo(value, true);
});
