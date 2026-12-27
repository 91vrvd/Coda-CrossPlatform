// SPDX-License-Identifier: AGPL-3.0-or-later
import { APP_VERSION } from '../version.js';
// One-tap local backup export/import for Windows & Android (no re-login needed).

export const LOCAL_BACKUP_SCHEMA_VERSION = 1;

export function buildLocalBackupArchive(state = {}, extra = {}) {
  const s = state || {};
  return {
    schemaVersion: LOCAL_BACKUP_SCHEMA_VERSION,
    platform: extra.platform || 'crossplatform',
    appVersion: extra.appVersion || APP_VERSION,
    exportedAt: new Date().toISOString(),
    accounts: s.accounts || {},
    pluginRepos: Array.isArray(s.pluginRepos) ? s.pluginRepos : [],
    likedTracks: Array.isArray(s.likedTracks) ? s.likedTracks : [],
    localPlaylists: Array.isArray(s.localPlaylists) ? s.localPlaylists : [],
    playHistory: Array.isArray(s.playHistory) ? s.playHistory.slice(0, 500) : [],
    importedPlayHistory: s.importedPlayHistory || {},
    settings: {
      activeSourceId: s.activeSourceId,
      desiredQuality: s.desiredQuality,
      audioSourceMode: s.audioSourceMode,
      preferSpatialAudio: s.preferSpatialAudio,
      powerSaveMode: s.powerSaveMode,
      layoutMode: s.layoutMode,
      themeMode: s.themeMode,
      accentColor: s.accentColor,
      wallpaperPath: s.wallpaperPath,
      wallpaperKind: s.wallpaperKind,
      wallpaperUrl: s.wallpaperUrl,
      wallpaperOpacity: s.wallpaperOpacity,
      wallpaperBlur: s.wallpaperBlur,
      nowPlayingBgStyle: s.nowPlayingBgStyle,
      nowPlayingBgOpacity: s.nowPlayingBgOpacity,
      nowPlayingBgBlur: s.nowPlayingBgBlur,
      autoPlayMode: s.autoPlayMode,
      autoResumeOnLaunch: s.autoResumeOnLaunch,
      preferHighQualityWait: s.preferHighQualityWait,
      mvEnabled: s.mvEnabled,
      mvAutoFollowNext: s.mvAutoFollowNext,
      mvPreferredQuality: s.mvPreferredQuality,
      automixEnabled: s.automixEnabled,
      automixAutoTransition: s.automixAutoTransition,
      automixSmartOrder: s.automixSmartOrder,
      automixLoudnessNorm: s.automixLoudnessNorm,
      automixCrossfadeSec: s.automixCrossfadeSec,
      automixFadeCurve: s.automixFadeCurve,
      chorusHighlightStyle: s.chorusHighlightStyle,
      chorusSurfDurationSec: s.chorusSurfDurationSec,
      chorusSurfScope: s.chorusSurfScope,
      roamingConfig: s.roamingConfig,
      customLyricFontFamily: s.customLyricFontFamily,
      customLyricFontName: s.customLyricFontName,
      playerActionBarItems: s.playerActionBarItems,
      headphoneAutoPause: s.headphoneAutoPause,
      headphoneAutoResume: s.headphoneAutoResume,
    },
    extra: extra.extra || {},
  };
}

export function parseLocalBackupArchive(jsonText) {
  let parsed = null;
  try {
    parsed = typeof jsonText === 'string' ? JSON.parse(jsonText) : jsonText;
  } catch {
    throw new Error('备份文件不是有效的 JSON 格式');
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('备份文件内容为空或格式无效');
  }
  // Support both CrossPlatform backup format and Apple Coda .codabackup basic account rescue.
  if (Array.isArray(parsed.accounts) && !parsed.settings) {
    const accountsObj = {};
    for (const acc of parsed.accounts) {
      if (acc && acc.provider && acc.userID && acc.credentials) {
        accountsObj[acc.provider] = {
          userId: acc.userID,
          nickname: acc.nickname || '已恢复账号',
          avatarUrl: acc.avatarURL || '',
          credentials: acc.credentials,
          savedAt: Date.now(),
        };
      }
    }
    return {
      schemaVersion: parsed.schemaVersion || 1,
      accounts: accountsObj,
      settings: {},
      likedTracks: [],
      localPlaylists: [],
      playHistory: [],
      importedPlayHistory: {},
      pluginRepos: Array.isArray(parsed.pluginIndexes) ? parsed.pluginIndexes : [],
    };
  }
  return {
    schemaVersion: parsed.schemaVersion || 1,
    accounts: parsed.accounts && typeof parsed.accounts === 'object' ? parsed.accounts : {},
    settings: parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {},
    likedTracks: Array.isArray(parsed.likedTracks) ? parsed.likedTracks : [],
    localPlaylists: Array.isArray(parsed.localPlaylists) ? parsed.localPlaylists : [],
    playHistory: Array.isArray(parsed.playHistory) ? parsed.playHistory : [],
    importedPlayHistory: parsed.importedPlayHistory && typeof parsed.importedPlayHistory === 'object' ? parsed.importedPlayHistory : {},
    pluginRepos: Array.isArray(parsed.pluginRepos) ? parsed.pluginRepos : [],
  };
}

export function summarizeBackupArchive(archive) {
  const accountCount = Object.keys(archive.accounts || {}).length;
  const settingCount = Object.keys(archive.settings || {}).filter((k) => archive.settings[k] !== undefined).length;
  const playlistCount = (archive.localPlaylists || []).length;
  const historyCount = (archive.playHistory || []).length;
  const parts = [];
  if (accountCount > 0) parts.push(`${accountCount} 个账号`);
  if (settingCount > 0) parts.push(`${settingCount} 项设置`);
  if (playlistCount > 0) parts.push(`${playlistCount} 个歌单`);
  if (historyCount > 0) parts.push(`${historyCount} 条记录`);
  return parts.length > 0 ? parts.join('、') : '无可恢复数据';
}
