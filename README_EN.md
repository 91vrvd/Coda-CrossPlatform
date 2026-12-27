<div align="center">

<p>← <a href="https://github.com/91vrvd/Coda/blob/main/README_EN.md#downloads">Back to Coda 7obu Enhanced Home · All Platforms</a></p>

<img src="docs/assets/icon.png" width="80" height="80" alt="Coda 7obu Enhanced icon">

# Coda 7obu Enhanced · Windows / Android

Open-source cross-platform music client for Windows 10/11 and Android 8.0+, version-synced with the Apple apps.

Based on [Wow-CaiCai/Coda](https://github.com/Wow-CaiCai/Coda) and [91vrvd/Coda](https://github.com/91vrvd/Coda) (AGPL-3.0)

[中文](README.md) | **English**

[![AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-blue?style=flat-square)](LICENSE)

<p><a href="https://github.com/91vrvd/Coda-CrossPlatform/releases/latest"><b>Download Latest Release (Windows / Android)</b></a></p>

</div>

---

## Highlights

- **Unified 5-mode playback & quick playlist switcher**: Sequence, List Loop, Single Loop, Shuffle, and Roaming with non-interruptive playlist switching.
- **7obu AI Assistant & Settings Search**: Offline product FAQ plus daily free AI queries (BYOK supported) with direct links to Settings.
- **Local Sync & `.codabackup` backup**: Restore accounts, settings, playlists, and history without signing in again (imports Apple backups too), plus LAN sync and cross-platform Listen Together rooms.
- **Custom wallpaper & 3-scope Listening Report**: Adjust opacity and blur with fixed Android image picking, and split All / Local / Cloud listening time.
- **AudioWorklet DSP, cross-script matching & crash reporting**: Includes desktop lyrics, global hotkeys, power-saving mode, and Android native foreground media playback.
- **Compliance**: Zero built-in third-party plugins, audio source scripts, or hardcoded API keys.

## Requirements

| Platform | Minimum Version |
| --- | --- |
| Windows | Windows 10 / 11 (64-bit, Installer & Portable) |
| Android | Android 8.0+ (API 26–34) |

## Structure

| Path | Description |
| --- | --- |
| `dist-electron/` | Electron main process and backend modules |
| `src/` | Shared React frontend and mobile UI |
| `public/` | AudioWorklet DSP and icons |
| `android/` | Capacitor Android native project and media service |
| `.github/workflows/` | Automated Windows & Android build workflows |

## Build from Source

```bash
npm install
npm run build
npm run check:electron

# Windows packages (recommended on Windows or via GitHub Actions)
npm run pack:win

# Android APK (requires JDK 17 & Android SDK 34)
npm run cap:sync
cd android && ./gradlew assembleDebug
```

---

<p align="center">
  <a href="LICENSE">AGPL-3.0</a> ·
  Based on <a href="https://github.com/Wow-CaiCai/Coda">Wow-CaiCai/Coda</a> ·
  <a href="https://github.com/91vrvd/Coda">Apple Main Repo</a> ·
  <a href="https://github.com/91vrvd/Coda-CrossPlatform/issues">Issues</a> ·
  <a href="https://ifdian.net/a/91vrvd">Sponsor</a>
</p>
