// SPDX-License-Identifier: AGPL-3.0-or-later
import React, { useEffect, useState } from 'react';
import {
  AI_ACTION_META,
  AI_CONFIG,
  AI_HOT_QUESTIONS,
  AI_SYSTEM_PROMPT,
  buildOfflineAIAnswer,
  consumeOneAIQuota,
  getAICooldownSec,
  getRemainingAIQuota,
  parseAIActions,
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
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      isUser: false,
      text: `你好！我是 Coda AI 助手。你可以问我任何功能怎么开、设置在哪里找（如：高斯模糊、听歌识曲、换机免重登迁移、一起听），命中后直接点按钮就能跳过去！\n\n每天提供 ${AI_CONFIG.dailyLimit} 次免费 AI 深度问答（北京时间 08:00 重置），内置离线指引不限次数不耗额度。`,
      actions: ['openAuthorGitHub'],
    },
  ]);

  const activeTab = useCodaStore((s) => s.activeTab);
  const setTab = useCodaStore((s) => s.setTab);
  const nowPlayingOpen = useCodaStore((s) => s.nowPlayingOpen);
  const drivingModeOpen = useCodaStore((s) => s.drivingModeOpen);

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
    if (meta.tab) {
      setTab?.(meta.tab);
    }
  };

  const askQuestion = async (raw) => {
    const question = String(raw || '').trim().slice(0, AI_CONFIG.maxInputChars);
    if (!question || asking) return;
    setInput('');
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, isUser: true, text: question, actions: [] }]);

    const curQuota = getRemainingAIQuota();
    const curCooldown = getAICooldownSec();
    setQuota(curQuota);
    setCooldown(curCooldown);

    const endpoint = String(AI_CONFIG.endpointURL || '').trim();
    if (!endpoint || curQuota <= 0 || curCooldown > 0) {
      const off = buildOfflineAIAnswer(question);
      const prefix = endpoint && curQuota <= 0
        ? `今日 ${AI_CONFIG.dailyLimit} 次 AI 问答已用完（北京时间 08:00 重置），已为你切换内置知识库：\n\n`
        : '';
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, isUser: false, text: prefix + off.text, actions: off.actions }]);
      return;
    }

    setAsking(true);
    try {
      const matches = searchAIKnowledge(question, 3);
      const context = matches.map((m) => `【${m.title}】${m.answer}`).join('\n');
      const isWorker = endpoint.endsWith('/ask') || endpoint.includes('workers.dev');
      const headers = { 'Content-Type': 'application/json' };
      if (!isWorker && AI_CONFIG.apiKey) {
        headers.Authorization = `Bearer ${AI_CONFIG.apiKey}`;
      }
      const body = isWorker
        ? { question, context, platform: 'CrossPlatform' }
        : {
            model: AI_CONFIG.model,
            temperature: 0.3,
            max_tokens: AI_CONFIG.maxOutputTokens,
            messages: [
              { role: 'system', content: AI_SYSTEM_PROMPT },
              { role: 'user', content: `内置知识参考：\n${context}\n\n用户问题：${question}` },
            ],
          };
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 18_000);
      const res = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify(body), signal: controller.signal });
      clearTimeout(t);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const rawAns = data?.answer || data?.choices?.[0]?.message?.content || '';
      if (!rawAns) throw new Error('Empty answer');
      const parsed = parseAIActions(rawAns);
      const actions = parsed.actions.length > 0 ? parsed.actions : (matches[0]?.actions || []);
      const nextQuota = consumeOneAIQuota();
      setQuota(nextQuota);
      setCooldown(Math.ceil(AI_CONFIG.cooldownMs / 1000));
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, isUser: false, text: parsed.cleanText, actions }]);
    } catch {
      const off = buildOfflineAIAnswer(question);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, isUser: false, text: `（AI 暂忙，已切换内置知识库且未扣今日次数）\n\n${off.text}`, actions: off.actions },
      ]);
    } finally {
      setAsking(false);
    }
  };

  return (
    <>
      {activeTab === 'home' && !nowPlayingOpen && !drivingModeOpen && !open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          title="打开 Coda AI 功能问答助手"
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
          <span aria-hidden="true">✨</span> AI 助手
        </button>
      )}

      {open && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Coda AI 助手"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="modal-sheet sheet-animate" style={{ maxWidth: 500, maxHeight: '82vh', display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div style={{ fontWeight: 800, fontSize: 16 }}>✨ Coda AI 助手 · 产品知识库</div>
                <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2 }}>
                  {AI_CONFIG.endpointURL
                    ? `今日 AI 剩余 ${quota}/${AI_CONFIG.dailyLimit} 次 · 北京 08:00 重置`
                    : '离线知识库秒答模式（配置 API 后启用 DeepSeek-V4.1-Flash）'}
                </div>
              </div>
              <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="关闭">✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden', flex: 1 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {AI_HOT_QUESTIONS.map((q) => (
                  <button key={q} type="button" className="pill-chip" style={{ fontSize: 11.5 }} onClick={() => void askQuestion(q)}>
                    {q}
                  </button>
                ))}
              </div>
              <div style={{ flex: 1, minHeight: 180, maxHeight: 320, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingRight: 4 }}>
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
                {asking && <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>Coda AI 正在思考…</div>}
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
                  {cooldown > 0 && AI_CONFIG.endpointURL ? `${cooldown}s` : '发送'}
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
