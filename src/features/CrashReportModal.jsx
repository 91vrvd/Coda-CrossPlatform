// SPDX-License-Identifier: AGPL-3.0-or-later
import { APP_VERSION } from '../version.js';
import React, { Component, useEffect, useState } from 'react';
import {
  buildCrossPlatformIssueURL,
  consumePendingCrashIfEligible,
  CRASH_DEFAULT_REPO,
  formatCrashReportText,
  installGlobalCrashHandlers,
  recordPendingCrash,
  setCrashPromptDisabled,
} from './crashReporter.js';
import { detectPlatform } from '../platform/detect.js';

function openExternalURL(url) {
  if (!url) return;
  if (window.codaAPI?.openExternal) {
    window.codaAPI.openExternal(url);
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard?.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export class CrashErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, report: null };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    const plat = detectPlatform();
    const detail = `${error?.name || 'ReactError'}: ${error?.message || error}\n${info?.componentStack || error?.stack || ''}`;
    const report = recordPendingCrash('ReactBoundary', detail, {
      appVersion: this.props.appVersion || APP_VERSION,
      platform: plat.isAndroid ? 'Android' : plat.isWindows ? 'Windows' : 'Desktop',
    });
    this.setState({ report });
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    const report = this.state.report;
    return (
      <div style={{ padding: 28, color: '#fff', background: '#111116', minHeight: '100vh', fontFamily: 'system-ui, sans-serif' }}>
        <h2 style={{ margin: '0 0 10px' }}>界面遇到异常</h2>
        <p style={{ opacity: 0.8, lineHeight: 1.6, maxWidth: 520 }}>
          已自动保存错误摘要。你可以一键复制日志并跳转到 GitHub 提交问题，帮助我们尽快修复。
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={async () => {
              if (report) {
                await copyText(formatCrashReportText(report));
                openExternalURL(buildCrossPlatformIssueURL(report, CRASH_DEFAULT_REPO));
              }
            }}
          >
            一键复制并上报 GitHub
          </button>
          <button type="button" className="btn" onClick={() => window.location.reload()}>
            重新加载
          </button>
        </div>
      </div>
    );
  }
}

export default function CrashReportModal({ appVersion = APP_VERSION, onToast }) {
  const [report, setReport] = useState(null);

  useEffect(() => {
    const plat = detectPlatform();
    const platformName = plat.isAndroid ? 'Android' : plat.isWindows ? 'Windows' : 'CrossPlatform';
    const uninstall = installGlobalCrashHandlers({ appVersion, platform: platformName });
    const timer = setTimeout(() => {
      const pending = consumePendingCrashIfEligible(Date.now());
      if (pending) setReport(pending);
    }, 1400);
    return () => {
      clearTimeout(timer);
      uninstall();
    };
  }, [appVersion]);

  if (!report) return null;

  const handleSubmit = async () => {
    await copyText(formatCrashReportText(report));
    openExternalURL(buildCrossPlatformIssueURL(report, CRASH_DEFAULT_REPO));
    setReport(null);
    onToast?.('已复制完整错误日志并打开 GitHub 提交页');
  };

  const handleCopyOnly = async () => {
    const ok = await copyText(formatCrashReportText(report));
    setReport(null);
    onToast?.(ok ? '已复制错误日志到剪贴板' : '复制失败，请稍后重试');
  };

  const handleNeverAsk = () => {
    setCrashPromptDisabled(true);
    setReport(null);
    onToast?.('已关闭崩溃自动上报提示（可在设置中重新开启）');
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="检测到上次异常"
      onClick={(e) => {
        if (e.target === e.currentTarget) setReport(null);
      }}
    >
      <div className="modal-sheet sheet-animate" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ fontWeight: 800, fontSize: 16 }}>检测到上次异常退出</div>
          <button type="button" className="icon-btn" onClick={() => setReport(null)} aria-label="关闭">✕</button>
        </div>
        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-sec)' }}>
            版本 <strong>v{report.appVersion}</strong>（{report.platform}）上次运行捕获到{' '}
            <code>{report.kind}</code>（编号 <code>{report.fingerprint}</code>）。
            点击下方按钮将自动复制完整日志并打开 GitHub 提交页；相同错误 24 小时内只提醒一次。
          </div>
          <pre
            style={{
              margin: 0,
              padding: '10px 12px',
              borderRadius: 12,
              background: 'var(--bg-elev)',
              border: '1px solid var(--border)',
              fontSize: 11.5,
              maxHeight: 120,
              overflow: 'auto',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {report.detail.slice(0, 600)}
          </pre>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <button type="button" className="btn" onClick={handleNeverAsk}>不再弹出</button>
            <button type="button" className="btn" onClick={() => setReport(null)}>本次忽略</button>
            <button type="button" className="btn" onClick={handleCopyOnly}>仅复制日志</button>
            <button type="button" className="btn btn-primary" onClick={handleSubmit}>一键上报 GitHub</button>
          </div>
        </div>
      </div>
    </div>
  );
}
