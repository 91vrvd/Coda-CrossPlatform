// SPDX-License-Identifier: AGPL-3.0-or-later
// Remote Announcement & Update Banner synced with 91vrvd/Coda announcement.json
import React, { useEffect, useState } from 'react';

const DISMISSED_KEY = 'coda_dismissed_announcements_v1';

function readDismissed() {
  try {
    const raw = localStorage.getItem(DISMISSED_KEY);
    return new Set(Array.isArray(JSON.parse(raw || '[]')) ? JSON.parse(raw || '[]') : []);
  } catch {
    return new Set();
  }
}

function markDismissed(id) {
  if (!id) return;
  try {
    const set = readDismissed();
    set.add(String(id));
    localStorage.setItem(DISMISSED_KEY, JSON.stringify([...set].slice(-50)));
  } catch {
    // ignore storage errors
  }
}

function openLink(url) {
  if (!url) return;
  if (window.codaAPI?.openExternal) {
    window.codaAPI.openExternal(url);
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

export default function RemoteAnnouncementModal() {
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const api = window.codaAPI;
        if (!api?.fetchAnnouncement) return;
        const res = await api.fetchAnnouncement();
        if (cancelled || !res?.enabled || !res?.announcement) return;
        const ann = res.announcement;
        if (ann.showOnce !== false && ann.id && readDismissed().has(String(ann.id))) {
          return;
        }
        setNotice(ann);
      } catch {
        // Silent failure: never block startup or disturb the user
      }
    }, 1800);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  if (!notice) return null;

  const actions = Array.isArray(notice.actions) && notice.actions.length > 0
    ? notice.actions
    : [
        ...(notice.ctaTitle && notice.ctaURL ? [{ title: notice.ctaTitle, url: notice.ctaURL, style: 'primary', dismissOnTap: false }] : []),
        ...(notice.secondaryCTATitle && notice.secondaryCTAURL ? [{ title: notice.secondaryCTATitle, url: notice.secondaryCTAURL, style: 'secondary', dismissOnTap: false }] : []),
      ];

  const handleClose = () => {
    if (notice.showOnce !== false && notice.id) markDismissed(notice.id);
    setNotice(null);
  };

  return (
    <div
      className="coda-announcement-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={notice.title || '系统公告'}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="coda-announcement-card">
        <div className="coda-announcement-header">
          {notice.badge ? <span className="coda-announcement-badge">{notice.badge}</span> : null}
          <button
            type="button"
            className="coda-announcement-close"
            onClick={handleClose}
            aria-label="关闭公告"
          >
            ✕
          </button>
        </div>
        <h3 className="coda-announcement-title">{notice.title || 'Coda Studio 公告'}</h3>
        <div className="coda-announcement-body">
          {String(notice.message || '')
            .split('\n')
            .map((line, idx) => (
              <p key={idx} className={line.trim() ? 'coda-announcement-line' : 'coda-announcement-gap'}>
                {line}
              </p>
            ))}
        </div>
        <div className="coda-announcement-actions">
          {actions.map((act, idx) => (
            <button
              key={idx}
              type="button"
              className={`coda-announcement-btn ${act.style === 'primary' ? 'primary' : 'secondary'}`}
              onClick={() => {
                if (act.url) openLink(act.url);
                if (act.dismissOnTap) handleClose();
              }}
            >
              {act.title}
            </button>
          ))}
          <button type="button" className="coda-announcement-btn subtle" onClick={handleClose}>
            {notice.dismissTitle || '我知道了'}
          </button>
        </div>
      </div>
    </div>
  );
}
