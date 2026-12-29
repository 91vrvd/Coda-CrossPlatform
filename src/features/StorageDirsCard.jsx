// SPDX-License-Identifier: AGPL-3.0-or-later
import React, { useEffect, useState } from 'react';

export default function StorageDirsCard({ onToast, onDirsChanged }) {
  const [dirs, setDirs] = useState(null);
  const api = typeof window !== 'undefined' ? window.codaAPI : null;
  const supported = Boolean(api && typeof api.getStorageDirs === 'function');

  const refresh = async () => {
    if (!supported) return;
    try {
      const next = await api.getStorageDirs();
      setDirs(next);
    } catch { /* ignore */ }
  };

  useEffect(() => {
    refresh();
  }, [supported]);

  if (!supported || !dirs) return null;

  const chooseDir = async (target) => {
    try {
      const picked = await api.pickStorageDir(target);
      if (!picked) return;
      const payload = target === 'downloads'
        ? { customDownloadDir: picked }
        : { customCacheDir: picked };
      const updated = await api.setStorageDirs(payload);
      setDirs(updated);
      onDirsChanged?.(updated);
      onToast?.(target === 'downloads' ? '已更新歌曲下载文件夹' : '已更新在线听歌缓存文件夹');
    } catch (err) {
      onToast?.(`设置文件夹失败：${err?.message || err}`);
    }
  };

  const resetAll = async () => {
    try {
      const updated = await api.resetStorageDirs();
      setDirs(updated);
      onDirsChanged?.(updated);
      onToast?.('已恢复默认缓存与下载文件夹');
    } catch (err) {
      onToast?.(`恢复默认失败：${err?.message || err}`);
    }
  };

  const rowStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    paddingTop: 10,
    borderTop: '1px solid var(--border)',
  };

  return (
    <div
      style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14.5 }}>缓存与下载文件夹</div>
          <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2 }}>
            自定义在线听歌缓存目录与下载歌曲保存位置（修改后对新文件生效）
          </div>
        </div>
        {(dirs.customCacheDir || dirs.customDownloadDir) ? (
          <button className="btn" onClick={resetAll}>恢复默认</button>
        ) : null}
      </div>

      <div style={rowStyle}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>在线听歌缓存文件夹</div>
        <div style={{ fontSize: 12, color: 'var(--text-sec)', wordBreak: 'break-all' }}>
          {dirs.effectivePlaybackCacheDir || dirs.effectiveCacheDir}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn" onClick={() => chooseDir('cache')}>选择文件夹</button>
          <button className="btn" onClick={() => api.openStorageDir?.('cache')}>打开目录</button>
        </div>
      </div>

      <div style={rowStyle}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>歌曲下载文件夹</div>
        <div style={{ fontSize: 12, color: 'var(--text-sec)', wordBreak: 'break-all' }}>
          {dirs.effectiveDownloadsDir}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn" onClick={() => chooseDir('downloads')}>选择文件夹</button>
          <button className="btn" onClick={() => api.openStorageDir?.('downloads')}>打开目录</button>
        </div>
      </div>
    </div>
  );
}
