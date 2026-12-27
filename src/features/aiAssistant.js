// SPDX-License-Identifier: AGPL-3.0-or-later
// 7obuAI助手 (Product Knowledge Base + MegaSeek/OpenAI-compatible AI + BYOK).
// ZERO hardcoded API keys in git! Built-in free tier is injected via Vite env / GitHub Actions secrets.

export const AI_CONFIG = {
  endpointURL: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_CODA_AI_ENDPOINT) || '',
  apiKey: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_CODA_AI_API_KEY) || '',
  model: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_CODA_AI_MODEL) || 'deepseek-v4.1-flash',
  builtInUnlimited:
    typeof import.meta !== 'undefined' &&
    ['true', '1', 'yes'].includes(String(import.meta.env?.VITE_CODA_AI_UNLIMITED || '').toLowerCase()),
  megaseekBaseURL: 'https://api.megaseek.dev/v1',
  dailyLimit: 7,
  cooldownMs: 15_000,
  maxInputChars: 220,
  maxOutputTokens: 700,
  issueRepository: '91vrvd/Coda-CrossPlatform',
  authorGitHubURL: 'https://github.com/91vrvd',
};

export const AI_STORAGE_KEYS = {
  dayUTC: 'coda_ai_quota_day_utc_v1',
  used: 'coda_ai_quota_used_v1',
  lastAskMs: 'coda_ai_last_ask_ms_v1',
  customBaseURL: 'coda_ai_custom_base_url_v1',
  customAPIKey: 'coda_ai_custom_api_key_v1',
  customModel: 'coda_ai_custom_model_v1',
};

export const AI_HOT_QUESTIONS = [
  '高斯模糊和自定义壁纸怎么开？',
  '有没有听歌识曲？',
  '换机免重新登录怎么导出导入？',
  '怎么和朋友一起听？',
  '提新功能 / 反馈 Bug',
];

export const AI_ACTION_META = {
  openCustomBackground: { label: '打开外观与自定义壁纸', tab: 'account', settingsTab: 'appearance' },
  openSongRecognition: { label: '打开听歌识曲', tab: 'recognize' },
  openLocalSync: { label: '打开本地同步与备份导入', tab: 'sync' },
  openListenTogether: { label: '打开一起听房间', modal: 'listenTogether' },
  openListeningReport: { label: '打开听歌报告（全部/本机/云端）', tab: 'stats' },
  openPlugins: { label: '打开插件与音源管理', tab: 'plugins' },
  openSettingsPrefs: { label: '打开播放与通用设置', tab: 'account', settingsTab: 'prefs' },
  toggleTvMode: { label: '开启 / 切换 TV 电视大屏模式', modal: 'toggleTvMode' },
  openGitHubIssue: { label: '去 GitHub 提交 Bug / 建议', external: `https://github.com/${AI_CONFIG.issueRepository}/issues/new` },
  openAuthorGitHub: { label: '关注作者 GitHub (91vrvd)', external: AI_CONFIG.authorGitHubURL },
};

export const AI_KNOWLEDGE_BASE = [
  {
    id: 'custom-bg',
    title: '自定义壁纸与高斯模糊',
    answer: '进入「设置 → 外观与主题 → 主界面壁纸」，点击「选择壁纸」即可上传图片并实时预览；下方滑块可调节壁纸显现度与柔和模糊（高斯模糊）。Android 端已修复选图并支持自动压缩持久化。',
    keywords: ['高斯模糊', '模糊', '自定义背景', '壁纸', '背景图', '透明度', '显现度', '换背景'],
    actions: ['openCustomBackground'],
  },
  {
    id: 'song-recognition',
    title: '听歌识曲',
    answer: '有的！点击下方按钮进入「听歌识曲」页面即可识别播放中的音乐与哼唱，并自动记录识别历史。',
    keywords: ['听歌识曲', '识曲', '识别歌曲', '哼唱', '麦克风'],
    actions: ['openSongRecognition'],
  },
  {
    id: 'local-sync',
    title: '本地同步与一键备份（免重登账号）',
    answer: '进入「设置 → 局域网同步」，顶部新增「本地同步与一键备份」，点击「导出本地备份 (.codabackup)」保存文件；在新设备或重装后点击「导入本地数据」即可恢复全部账号登录态、设置、歌单与听歌记录（兼容导入 Apple 端 .codabackup 中的账号）。',
    keywords: ['本地同步', '同步', '备份', '导出', '导入', '换机', '重装', '免登录', '迁移', 'icloud'],
    actions: ['openLocalSync'],
  },
  {
    id: 'listen-together',
    title: '一起听房间',
    answer: '支持与 Mac / iPhone / iPad / Windows / Android 跨端互通！点击下方按钮打开「一起听」房间，填写 Relay 地址（附 Scripts/listen-together-worker.js）即可创建或加入房间同步播放、聊天与发表情。',
    keywords: ['一起听', '同步听歌', '房间', '好友', '联机', '远程'],
    actions: ['openListenTogether'],
  },
  {
    id: 'listening-report',
    title: '听歌报告（全部 / 本机 / 云端）',
    answer: '在「听歌报告」页面可一键切换「全部 / 本机 / 云端」三维度时长统计与常听歌手排行，还支持导入网易云/汽水/酷狗历史与 Spotify JSON / CSV。',
    keywords: ['听歌报告', '时长', '统计', '本机', '云端', '全部', '常听歌手', '导入历史'],
    actions: ['openListeningReport'],
  },
  {
    id: 'autoplay-prefs',
    title: '三档自动播放、省电模式与崩溃自动上报',
    answer: '在「设置 → 播放与通用」可切换「关闭 / 首次进入自动播放 / 每次打开自动播放」（含 4 秒校验重试）、开启轻量省电模式，并管理「崩溃 / 异常自动上报提醒」（24 小时同指纹去重）。',
    keywords: ['自动播放', '续播', '省电', '崩溃', '闪退', '上报', 'mv', 'automix', '耳机', '高潮'],
    actions: ['openSettingsPrefs'],
  },
  {
    id: 'android-tv-mode',
    title: 'Android TV 电视大屏与遥控器模式',
    answer: '同一个 Android APK 已内置主流电视与盒子/投影仪适配（小米/红米、雷鸟/TCL、索尼、海信/Vidda、创维/酷开、当贝、极米、坚果、芝杜、Shield、Fire TV、Google TV 等），装上自动横屏进入 TV 大屏模式并支持遥控器五向键、菜单键开客厅全屏歌词、频道±切歌；免打字配置可点顶部「手机传账号/插件」用局域网同步或导入 .codabackup 备份。平板或普通盒子也可点下方按钮手动切换 TV 模式。',
    keywords: ['电视', 'tv', 'android tv', '遥控器', '盒子', '投影', '投影仪', '小米电视', '索尼', '雷鸟', '海信', '创维', '当贝', '极米', '大屏', '客厅'],
    actions: ['toggleTvMode', 'openLocalSync'],
  },
  {
    id: 'plugins-sources',
    title: '插件与自定义音源',
    answer: '本公开版不含内置商业音源。可在「插件音源」页导入 `.codaplugin` 插件或 LX 自定义音源，并支持测速排序、防低码率抢跑与全局音源模式切换（自动优选 / 仅官方 / 自定义优先）。',
    keywords: ['插件', '音源', '自定义源', 'codaplugin', '无损', '音质', '403', 'token'],
    actions: ['openPlugins'],
  },
  {
    id: 'bug-feedback',
    title: '反馈 Bug、闪退或提新功能建议',
    answer: '遇到 Bug、报错或有想要的新功能，欢迎直接去 GitHub Issues 提交，作者会逐条查看并修复！也欢迎关注作者 GitHub 主页（91vrvd），会持续更新好玩实用的小工具、跨平台 App 和工具箱。',
    keywords: ['bug', '报错', '闪退', '崩溃', '问题', '建议', '新功能', '加功能', '反馈', 'github', 'issue', '作者', '91vrvd', '工具箱'],
    actions: ['openGitHubIssue', 'openAuthorGitHub'],
  },
];

export const AI_SYSTEM_PROMPT = `你是「7obuAI助手」，本音乐客户端内置的产品知识库客服。
严格规则：
1. 只回答与本 App 功能、设置位置、报错排查、换机备份及作者 91vrvd 开源工具生态相关的问题。
2. 遇到无关闲聊、写代码、算题或新闻问题，礼貌拒绝并引导回 App 使用问题。
3. 回复简短大白话，不超过 180 个汉字，并在末尾附带匹配的 [ACTION:<id>] 标签。
4. 用户反馈 Bug、闪退或提新功能时，附带 [ACTION:openGitHubIssue] 与 [ACTION:openAuthorGitHub]（推荐关注作者 91vrvd GitHub 主页，持续更新好玩实用的小工具与工具箱）。`;

export function normalizeAIEndpointURL(raw) {
  let clean = String(raw || '').trim().replace(/\/+$/, '');
  if (!clean) return '';
  const lower = clean.toLowerCase();
  if (lower.endsWith('/ask') || lower.endsWith('/chat/completions')) return clean;
  if (lower.endsWith('/v1')) return `${clean}/chat/completions`;
  if (lower.includes('workers.dev')) return `${clean}/ask`;
  return `${clean}/v1/chat/completions`;
}

function getSafeStorage(storage) {
  if (storage) return storage;
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function readCustomAIConfig(storage) {
  const store = getSafeStorage(storage);
  if (!store) return { baseURL: '', apiKey: '', model: '' };
  return {
    baseURL: store.getItem(AI_STORAGE_KEYS.customBaseURL) || '',
    apiKey: store.getItem(AI_STORAGE_KEYS.customAPIKey) || '',
    model: store.getItem(AI_STORAGE_KEYS.customModel) || '',
  };
}

export function saveCustomAIConfig({ baseURL = '', apiKey = '', model = '' }, storage) {
  const store = getSafeStorage(storage);
  if (!store) return;
  store.setItem(AI_STORAGE_KEYS.customBaseURL, String(baseURL).trim());
  store.setItem(AI_STORAGE_KEYS.customModel, String(model).trim());
  if (String(apiKey).trim()) {
    store.setItem(AI_STORAGE_KEYS.customAPIKey, String(apiKey).trim());
  }
}

export function clearCustomAIConfig(storage) {
  const store = getSafeStorage(storage);
  if (!store) return;
  store.removeItem(AI_STORAGE_KEYS.customBaseURL);
  store.removeItem(AI_STORAGE_KEYS.customAPIKey);
  store.removeItem(AI_STORAGE_KEYS.customModel);
}

export function resolveActiveAIConfig(custom, builtIn = AI_CONFIG) {
  const c = custom || { baseURL: '', apiKey: '', model: '' };
  const cKey = String(c.apiKey || '').trim();
  if (cKey) {
    const endpointURL = normalizeAIEndpointURL(c.baseURL) || normalizeAIEndpointURL(builtIn.endpointURL) || normalizeAIEndpointURL(AI_CONFIG.megaseekBaseURL);
    return {
      endpointURL,
      apiKey: cKey,
      model: String(c.model || '').trim() || builtIn.model || 'deepseek-v4.1-flash',
      isCustomBYOK: true,
      isUnlimited: true,
    };
  }
  return {
    endpointURL: normalizeAIEndpointURL(builtIn.endpointURL),
    apiKey: String(builtIn.apiKey || '').trim(),
    model: String(builtIn.model || '').trim() || 'deepseek-v4.1-flash',
    isCustomBYOK: false,
    isUnlimited: Boolean(builtIn.builtInUnlimited),
  };
}

export function utcDayString(nowMs = Date.now()) {
  const d = new Date(nowMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getRemainingAIQuota(nowMs = Date.now(), storage) {
  const store = getSafeStorage(storage);
  if (!store) return AI_CONFIG.dailyLimit;
  const today = utcDayString(nowMs);
  if (store.getItem(AI_STORAGE_KEYS.dayUTC) !== today) return AI_CONFIG.dailyLimit;
  const used = Number(store.getItem(AI_STORAGE_KEYS.used) || 0);
  return Math.max(0, AI_CONFIG.dailyLimit - (Number.isFinite(used) ? used : 0));
}

export function consumeOneAIQuota(nowMs = Date.now(), storage) {
  const store = getSafeStorage(storage);
  if (!store) return AI_CONFIG.dailyLimit - 1;
  const today = utcDayString(nowMs);
  const sameDay = store.getItem(AI_STORAGE_KEYS.dayUTC) === today;
  const used = sameDay ? Number(store.getItem(AI_STORAGE_KEYS.used) || 0) : 0;
  const next = Math.min(AI_CONFIG.dailyLimit, (Number.isFinite(used) ? used : 0) + 1);
  store.setItem(AI_STORAGE_KEYS.dayUTC, today);
  store.setItem(AI_STORAGE_KEYS.used, String(next));
  store.setItem(AI_STORAGE_KEYS.lastAskMs, String(nowMs));
  return Math.max(0, AI_CONFIG.dailyLimit - next);
}

export function getAICooldownSec(nowMs = Date.now(), storage) {
  const store = getSafeStorage(storage);
  if (!store) return 0;
  const last = Number(store.getItem(AI_STORAGE_KEYS.lastAskMs) || 0);
  if (!last) return 0;
  const elapsed = nowMs - last;
  if (elapsed >= AI_CONFIG.cooldownMs) return 0;
  return Math.ceil((AI_CONFIG.cooldownMs - elapsed) / 1000);
}

export function searchAIKnowledge(query, limit = 3) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  return AI_KNOWLEDGE_BASE
    .map((item) => {
      let score = 0;
      if (item.title.toLowerCase().includes(q)) score += 12;
      for (const kw of item.keywords) {
        const k = kw.toLowerCase();
        if (q.includes(k)) score += 8;
        else if (k.includes(q) && q.length >= 2) score += 5;
      }
      if (score === 0 && q.length >= 2 && item.answer.toLowerCase().includes(q)) score += 3;
      return { item, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.item);
}

export function parseAIActions(raw) {
  const text = String(raw || '');
  const actions = [];
  const regex = /\[ACTION:([A-Za-z0-9_]+)\]/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    const id = match[1];
    if (AI_ACTION_META[id] && !actions.includes(id)) {
      actions.push(id);
    }
  }
  const cleanText = text.replace(regex, '').trim();
  return { cleanText, actions };
}

export function buildOfflineAIAnswer(query) {
  const matches = searchAIKnowledge(query, 2);
  if (matches.length > 0) {
    const [best, second] = matches;
    const text = second
      ? `${best.answer}\n\n相关推荐：${second.title} — ${second.answer}`
      : best.answer;
    return { text, actions: best.actions, isOffline: true };
  }
  return {
    text: '我主要解答本 App 的功能开关、设置位置与使用问题。可以试试问「高斯模糊」「听歌识曲」「本地同步」「一起听」，或去 GitHub 提交反馈与新功能建议（也欢迎关注作者 91vrvd 主页，持续更新好玩实用的小工具和工具箱）。',
    actions: ['openSettingsPrefs', 'openGitHubIssue', 'openAuthorGitHub'],
    isOffline: true,
  };
}
