// SPDX-License-Identifier: AGPL-3.0-or-later
import React, { useEffect, useState } from 'react';
import {
  AI_ACTION_META,
  AI_CONFIG,
  AI_HOT_QUESTIONS,
  AI_SYSTEM_PROMPT,
  buildOfflineAIAnswer,
  clearCustomAIConfig,
  consumeOneAIQuota,
  getAICooldownSec,
  getRemainingAIQuota,
  parseAIActions,
  readCustomAIConfig,
  resolveActiveAIConfig,
  saveCustomAIConfig,
  searchAIKnowledge,
} from './aiAssistant.js';
import { useCodaStore } from '../legacy/codaApp.js';

function openExternal(url) {
  if (!url) return;
  if (window.codaAPI?.openExternal) {
    window.codaAPI.openExternal(url);
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

export default function AIAssistantModal() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [asking, setAsking] = useState(false);
  const [quota, setQuota] = useState(() => getRemainingAIQuota());
  const [cooldown, setCooldown] = useState(() => getAICooldownSec());
  const [showKeyPanel, setShowKeyPanel] = useState(false);
  const [customCfg, setCustomCfg] = useState(() => readCustomAIConfig());
  const [draftBase, setDraftBase] = useState('');
  const [draftKey, setDraftKey] = useState('');
  const [draftModel, setDraftModel] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      isUser: false,
      text: '你好！我是 7obuAI助手。你可以问我本 App 任何功能怎么开、设置在哪里找（如：高斯模糊、听歌识曲、换机免重登迁移、一起听），命中后直接点按钮就能跳过去！\n\n点右上角 ⚙️ 还可以填入你自己的 API Key 无限畅用。',
      actions: ['openAuthorGitHub'],
    },
  ]);

  const activeTab = useCodaStore((s) => s.activeTab);
  const setTab = useCodaStore((s) => s.setTab);
  const nowPlayingOpen = useCodaStore((s) => s.nowPlayingOpen);
  const drivingModeOpen = useCodaStore((s) => s.drivingModeOpen);
  const toast = useCodaStore((s) => s.toast);

  const activeConn = resolveActiveAIConfig(customCfg);

  useEffect(() => {
    window.__openAIAssistant = () => setOpen(true);
    return () => { delete window.__openAIAssistant; };
  }, []);

  useEffect(() => {
    if (!open || cooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown(getAICooldownSec());
    }, 1000);
    return () => clearInterval(timer);
  }, [open, cooldown]);

  const handleAction = (id) => {
    const meta = AI_ACTION_META[id];
    if (!meta) return;
    if (meta.external) {
      openExternal(meta.external);
      return;
    }
    setOpen(false);
    if (meta.modal === 'listenTogether') {
      setTimeout(() => window.__openListenTogether?.(), 120);
      return;
    }
    if (meta.modal === 'toggleTvMode') {
      const next = window.__toggleCodaTvMode?.();
      toast?.(next?.isTv ? '已开启 TV 电视大屏遥控模式' : '已退出 TV 电视大屏模式');
      return;
    }
    if (meta.tab) setTab?.(meta.tab);
  };

  const askQuestion = async (raw) => {
    const question = String(raw || '').trim().slice(0, AI_CONFIG.maxInputChars);
    if (!question || asking) return;
    setInput('');
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, isUser: true, text: question, actions: [] }]);

    const curQuota = getRemainingAIQuota();
    const curCooldown = activeConn.isUnlimited ? 0 : getAICooldownSec();
    setQuota(curQuota);
    setCooldown(curCooldown);

    const quotaOK = activeConn.isUnlimited || (curQuota > 0 && curCooldown <= 0);
    if (!activeConn.endpointURL || !quotaOK) {
      const off = buildOfflineAIAnswer(question);
      const prefix = activeConn.endpointURL && !activeConn.isUnlimited && curQuota <= 0
        ? `今日 ${AI_CONFIG.dailyLimit} 次免费 AI 问答已用完（北京时间 08:00 重置，或点 ⚙️ 填自己 Key 无限用），已切换内置知识库：\n\n`
        : '';
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, isUser: false, text: prefix + off.text, actions: off.actions }]);
      return;
    }

    setAsking(true);
    try {
      const matches = searchAIKnowledge(question, 3);
      const context = matches.map((m) => `【${m.title}】${m.answer}`).join('\n');
      const isWorker = activeConn.endpointURL.endsWith('/ask') || activeConn.endpointURL.includes('workers.dev');
      const headers = { 'Content-Type': 'application/json' };
      if (!isWorker && activeConn.apiKey) {
        headers.Authorization = `Bearer ${activeConn.apiKey}`;
      }
      const body = isWorker
        ? { question, context, platform: 'CrossPlatform' }
        : {
            model: activeConn.model,
            temperature: 0.3,
            max_tokens: AI_CONFIG.maxOutputTokens,
            messages: [
              { role: 'system', content: AI_SYSTEM_PROMPT },
              { role: 'user', content: `内置知识参考：\n${context}\n\n用户问题：${question}` },
            ],
          };
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 20_000);
      const res = await fetch(activeConn.endpointURL, { method: 'POST', headers, body: JSON.stringify(body), signal: controller.signal });
      clearTimeout(t);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const rawAns = data?.answer || data?.choices?.[0]?.message?.content || '';
      if (!rawAns) throw new Error('Empty answer');
      const parsed = parseAIActions(rawAns);
      const actions = parsed.actions.length > 0 ? parsed.actions : (matches[0]?.actions || []);
      if (!activeConn.isUnlimited) {
        setQuota(consumeOneAIQuota());
        setCooldown(Math.ceil(AI_CONFIG.cooldownMs / 1000));
      }
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, isUser: false, text: parsed.cleanText, actions }]);
    } catch {
      const off = buildOfflineAIAnswer(question);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, isUser: false, text: `（7obuAI助手暂忙，已切换内置知识库且未扣次数）\n\n${off.text}`, actions: off.actions },
      ]);
    } finally {
      setAsking(false);
    }
  };

  const statusLine = activeConn.isCustomBYOK
    ? `自定义 API 模式（不限次数 · ${activeConn.model}）`
    : !activeConn.endpointURL
      ? '离线知识库秒答（点右上角 ⚙️ 填入 API Key 启用 AI）'
      : activeConn.isUnlimited
        ? `内置 AI（不限次数 · ${activeConn.model}）`
        : `免费 AI 剩余 ${quota}/${AI_CONFIG.dailyLimit} 次（08:00 重置 · 点 ⚙️ 可填自己 Key）`;

  return (
    <>
      {activeTab === 'home' && !nowPlayingOpen && !drivingModeOpen && !open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          title="打开 7obuAI助手"
          style={{
            position: 'fixed',
            right: 18,
            bottom: 92,
            zIndex: 45,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 14px',
            borderRadius: 99,
            border: '1px solid var(--glass-border, rgba(255,255,255,0.18))',
            background: 'var(--bg-elev, rgba(24,24,30,0.9))',
            color: 'var(--text, #fff)',
            fontSize: 13,
            fontWeight: 700,
            boxShadow: '0 8px 24px rgba(0,0,0,0.28)',
            backdropFilter: 'blur(16px)',
            cursor: 'pointer',
          }}
        >
          <span aria-hidden="true">✨</span> 7obuAI助手
        </button>
      )}

      {open && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="7obuAI助手"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="modal-sheet sheet-animate" style={{ maxWidth: 520, maxHeight: '84vh', display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div style={{ fontWeight: 800, fontSize: 16 }}>✨ 7obuAI助手 · 产品知识库</div>
                <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2 }}>{statusLine}</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="自定义 API Key"
                  onClick={() => {
                    setDraftBase(customCfg.baseURL);
                    setDraftModel(customCfg.model);
                    setShowKeyPanel((v) => !v);
                  }}
                >
                  ⚙️
                </button>
                <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="关闭">✕</button>
              </div>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden', flex: 1 }}>
              {showKeyPanel && (
                <div style={{ padding: 10, borderRadius: 12, background: 'var(--bg-elev)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontSize: 11.5, color: 'var(--text-sec)' }}>
                    填入自己的 OpenAI 兼容接口与 Key（不限次数，且不随备份导出）：
                  </div>
                  <input className="coda-input" placeholder="Base URL（如 https://api.megaseek.dev/v1）" value={draftBase} onChange={(e) => setDraftBase(e.target.value)} />
                  <input className="coda-input" type="password" placeholder={customCfg.apiKey ? '已保存 Key（留空保持不变）' : 'API Key（如 msk-... / sk-...）'} value={draftKey} onChange={(e) => setDraftKey(e.target.value)} />
                  <input className="coda-input" placeholder="模型名（默认 deepseek-v4.1-flash）" value={draftModel} onChange={(e) => setDraftModel(e.target.value)} />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        saveCustomAIConfig({ baseURL: draftBase, apiKey: draftKey, model: draftModel });
                        setCustomCfg(readCustomAIConfig());
                        setDraftKey('');
                        setShowKeyPanel(false);
                        toast?.('已切换自定义 AI 接口（不限次数）');
                      }}
                    >
                      保存并启用
                    </button>
                    {(customCfg.apiKey || customCfg.baseURL) && (
                      <button
                        type="button"
                        className="btn"
                        onClick={() => {
                          clearCustomAIConfig();
                          setCustomCfg(readCustomAIConfig());
                          setDraftBase('');
                          setDraftKey('');
                          setDraftModel('');
                          setShowKeyPanel(false);
                          toast?.('已恢复内置免费 7obuAI助手');
                        }}
                      >
                        恢复内置免费服务
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {AI_HOT_QUESTIONS.map((q) => (
                  <button key={q} type="button" className="pill-chip" style={{ fontSize: 11.5 }} onClick={() => void askQuestion(q)}>
                    {q}
                  </button>
                ))}
              </div>
              <div style={{ flex: 1, minHeight: 170, maxHeight: 310, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingRight: 4 }}>
                {messages.map((msg) => (
                  <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.isUser ? 'flex-end' : 'flex-start', gap: 6 }}>
                    <div
                      style={{
                        maxWidth: '88%',
                        padding: '9px 12px',
                        borderRadius: 13,
                        fontSize: 13,
                        lineHeight: 1.55,
                        whiteSpace: 'pre-wrap',
                        background: msg.isUser ? 'var(--accent)' : 'var(--bg-elev)',
                        color: msg.isUser ? '#fff' : 'var(--text)',
                        border: msg.isUser ? 'none' : '1px solid var(--border)',
                      }}
                    >
                      {msg.text}
                    </div>
                    {!msg.isUser && msg.actions?.length > 0 && (
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {msg.actions.map((aid) => (
                          <button
                            key={aid}
                            type="button"
                            className="pill-chip active"
                            style={{ fontSize: 11.5 }}
                            onClick={() => handleAction(aid)}
                          >
                            {AI_ACTION_META[aid]?.label || aid}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {asking && <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>7obuAI助手正在思考…</div>}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="coda-input"
                  style={{ flex: 1 }}
                  placeholder="问功能怎么开 / 设置在哪里找…"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void askQuestion(input);
                  }}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!input.trim() || asking}
                  onClick={() => void askQuestion(input)}
                >
                  {cooldown > 0 && !activeConn.isUnlimited && activeConn.endpointURL ? `${cooldown}s` : '发送'}
                </button>
              </div>
              <button
                type="button"
                onClick={() => openExternal(AI_CONFIG.authorGitHubURL)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-sec)',
                  fontSize: 11.5,
                  cursor: 'pointer',
                  padding: 0,
                  textAlign: 'center',
                }}
              >
                关注作者 GitHub (91vrvd) · 持续更新好玩小工具与工具箱
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
