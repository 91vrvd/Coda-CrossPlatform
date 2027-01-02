<div align="center">

<img src="docs/assets/icon.png" width="88" height="88" alt="Coda 7obu Enhanced icon">

# Coda 7obu Enhanced · Windows / Android

Open-source cross-platform music client for Windows 10/11 and Android 8.0+, maintained independently with unified version numbers alongside the Apple apps.

Based on [Wow-CaiCai/Coda](https://github.com/Wow-CaiCai/Coda) and [91vrvd/Coda](https://github.com/91vrvd/Coda) (AGPL-3.0)

[中文](README.md) | **English**

[![AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-blue?style=flat-square)](LICENSE)
[![Platforms](https://img.shields.io/badge/Platform-Windows_%7C_Android-black?style=flat-square)](#downloads)

</div>

---

## Downloads

<!-- DOWNLOADS:START -->
**Latest Release: v1.7.5 · Windows & Android**

<table width="100%">
<tr>
<td width="50%" valign="top">
<b>Windows</b><br>
Windows 10 / 11 (64-bit)<br>
<a href="https://github.com/91vrvd/Coda-CrossPlatform/releases/download/v1.7.5/Coda-Studio-1.7.5-win-x64-Setup.exe"><b>Installer</b></a> · <a href="https://github.com/91vrvd/Coda-CrossPlatform/releases/download/v1.7.5/Coda-Studio-1.7.5-win-x64-Portable.exe"><b>Portable</b></a>
</td>
<td width="50%" valign="top">
<b>Android</b><br>
Android 8.0+ (API 26–34)<br>
<a href="https://github.com/91vrvd/Coda-CrossPlatform/releases/download/v1.7.5/Coda-Studio-1.7.5-android.apk"><b>Download APK</b></a>
</td>
</tr>
</table>

<sub>Total downloads 677 · Windows 336 · Android 341 · Updated daily</sub>
<!-- DOWNLOADS:END -->

> Looking for the native iPhone / iPad / macOS app? Visit the standalone Apple repository: [91vrvd/Coda](https://github.com/91vrvd/Coda)

## Features at a Glance

Built for Windows 10/11, Android 8.0+ phones/tablets, and **mainstream Android TVs, TV boxes & projectors**, this standalone cross-platform music client brings together: **authentic Mac/iOS Folia 19-mode WebGL/PixiJS/Three.js dynamic lyrics stages + 6 offline backgrounds (lossless seamless full-bleed stage, frosted glass top pills, 1–9 hotkeys, slim playback bar & 6-band live FFT)**, **unified 5-mode playback & non-interruptive quick playlist switching**, **Apple-style 4-group 2-column Settings & iOS liquid-glass mobile layout (with portrait single-column Now Playing)**, **rebuilt Apple TV 10-foot experience (left frosted rail, deadlock-free D-Pad key handling, real DOM spatial nav, range-slider stepping, phone QR keyboard panel, virtual remote, remote Folia 19 switching & Cookie sync)**, **Android native parity (custom lyric fonts, saving lyric cards to gallery, deleting downloaded files, track export & 8kHz audio fingerprint recognition)**, **smart local Music Roaming & cross-script track matching**, **built-in 7obu AI Assistant & direct Settings search**, **re-login-free `.codabackup` backup/restore**, **secure LAN sync & cross-platform Listen Together rooms**, **custom wallpapers with opacity/blur controls**, **Windows custom cache/download folders & full SMTC media controls**, **Android system volume sync & AudioFocus interruption recovery**, **cloud sync offline retry queue & Listening Report v2**, **AudioWorklet mastering DSP engine**, **Windows transparent desktop lyrics & global hotkeys**, **Android native foreground media service & lock screen controls**, **3-tier autoplay, power-saving mode & one-tap crash reporting**.

**New in v1.7.5**: Unified v1.7.5 across all four platforms (`versionCode 10705`, synced with Apple `v1.7.5`) — (1) **Built-in Online 7obo Cinema (`https://vrvd.cc.cd/`)**: Android (phones, tablets & Android TV) hosts a dedicated top-level `CinemaWebViewActivity` and Windows hosts a persistent Electron `WebContentsView`, bringing native fullscreen + automatic landscape orientation lock, 6-digit PIN login & 120s cross-device pairing, hold-to-2× speed, scrub thumbnail preview, and 6-platform danmaku aggregation; (2) **Auto-Pause & Multi-Surface Entry**: opening or playing Cinema automatically pauses Coda music playback, with configurable entries across Android bottom dock, Android TV left rail, Windows sidebar/topbar, and Settings › 7obo Cinema (toggle visibility & clear cache/session); (3) **Server-Side Hot Updates & Compliance**: zero offline cinema web bundles or pre-filled playback sources are shipped inside the APK/EXE — fresh unlogged devices configure their own sources and future web updates roll out directly from the servers; (4) **Cross-Platform Updater**: in-app update checks now point directly to `91vrvd/Coda-CrossPlatform` releases.

**New in v1.7.3**: Unified v1.7.3 across all platforms (`versionCode 10703`) — (1) **Playback Lyrics Font Size Controls (#9)**: added Compact 80% / Standard 100% / Large 120% presets, a 70%–135% slider, and live preview in Settings › Lyrics & Folia Stage affecting both classic lyrics and all 19 Folia stages, plus tuned Android phone portrait base lyric sizing from `27px` to `21px`; (2) **Android TV Phone Companion & Focus Polish (#8)**: rewrote LAN IP selection to prefer active Wi-Fi/Ethernet via `ConnectivityManager` while excluding `p2p`/hotspot/VPN virtual interfaces, added multi-NIC IP switching, honest no-LAN warnings, and manual 6-char pairing token entry on the phone web UI, and replaced the harsh neon-cyan crosshair focus beacon with refined Apple TV / myMusic-style element-native focus rings; (3) **Synced Apple Folia clock & WebKit resilience fixes (#76)**.

**New in v1.7.2**: (1) **Embedded the authentic Mac/iOS Folia 19-mode WebGL/PixiJS/Three.js lyric stage bundle + 6 offline backgrounds** (served via privileged `coda-folia://` on Windows and same-origin WebView on Android/TV with 10 Hz clock sync, 6-band FFT, 1–9 quick switching, auto-hide immersive HUD & liquid-glass slim playback bar — replacing the 4 CSS presets); (2) **Rebuilt Android TV 10-foot UX (#5)**: fixed `addJavascriptInterface` startup race and D-Pad swallowing deadlock (`tvJsReady`/`tvTextInputFocused` guards + `ACTION_UP` pairing), updated `tvSpatialNav.js` to real Coda DOM classes with D-Pad range-slider/select stepping, replaced the cluttered top bar with an Apple TV left frosted rail and dual Folia-19/Classic living-room stage, added the myMusic-inspired phone QR input panel on OK, and upgraded the inline companion web UI to 4 tabs (Keyboard & Virtual Remote / Play, Queue & Folia 19 / `.js` Sources, Plugins, Backups & Benchmark / Account Cookie Sync); (3) **Apple 4-group Settings & Android Parity**: wired the real 4-group 2-column Settings sidebar, fixed mobile `.floating-player`/`.fluid-overlay` styles with an Apple Music frosted dock and portrait single-column Now Playing view, and added Android custom lyric fonts, gallery card saving, download deletion, track export & 8kHz NetEase fingerprint recognition.

**New in v1.7.1**: Fixed Android `ReactBoundary` crash after downloading a track due to missing track DTO in `downloadedTracks` (#7); fixed Windows online audio range cache remaining empty across LX custom sources, HTTP `200` responses to `Range: bytes=0-`, and double-nested `playback-cache` folders (#3); aligned renderer shortcut defaults (`media: false`), live SMTC seek position & one-time migration (#4); upgraded Android TV with an unclipped high-contrast floating Focus Beacon, modal D-Pad trapping fix & pure-Java phone QR companion web UI (playback/search/remote input/upload `.js` sources, plugins & backups, #5); upgraded native lyrics smoothness, added 4 Folia dynamic lyrics stages & reorganized Settings into clean categories (#6).

**New in v1.7.0**: Unified v1.7.0 across all platforms (`versionCode 10700`) — adds Windows custom online cache & download directory settings (#3), completes SMTC/MediaSession playbackState/positionState/seek actions while defaulting `shortcuts.media` to `false` (#4), upgrades Android with a full `AudioFocus` state machine, `AudioDeviceCallback` route listener & `STREAM_MUSIC` volume sync, switches Driving/TV mode to one-tap 5-mode cycling (no modal popup), and adds the cloud sync retry queue plus Listening Report v2.

**Hotfix in v1.6.1**: Unified v1.6.1 hotfix across all platforms — fixed Android KuGou MV TLS failure caused by forced HTTPS rewriting, added QQ Music MV resolution & `video/mp4` proxy MIME detection on Android, and improved bilingual slash-title MV matching on both Windows and Android.

**New in v1.6.0**: Unified versioning at v1.6.0 across all platforms, built-in 7obu AI Assistant, unified 5-mode controls & quick playlist switcher, smart local Music Roaming, `.codabackup` re-login-free backup (compatible with Apple exports), custom wallpaper & blur, 3-scope Listening Report, cross-platform Listen Together rooms, 3-tier autoplay, Settings search, power-saving mode, and crash reporting.

## Highlights

- **Unified 5-mode playback & quick playlist switcher**: Sequence, List Loop, Single Loop, Shuffle, and Roaming with search and non-interruptive playlist switching.
- **7obu AI Assistant & Settings Search**: Offline product FAQ plus daily free AI queries (BYOK supported) with direct links to Settings.
- **Local Sync & `.codabackup` backup**: Restore accounts, settings, playlists, and history without signing in again (imports Apple backups too), plus LAN sync and cross-platform Listen Together rooms.
- **Custom wallpaper & 3-scope Listening Report**: Choose local images with opacity/blur adjustments, split All / Local / Cloud listening time, and import external history.
- **AudioWorklet DSP, desktop lyrics & background playback**: Includes cross-script matching, Windows floating lyrics and global hotkeys, power-saving mode, crash reporting, and Android native foreground media playback.

<sub>Compliance: zero built-in third-party plugins, audio source scripts, or hardcoded API keys. Platform services come from plugins installed by the user.</sub>

## Requirements

| Platform | Minimum Version |
| --- | --- |
| Windows | Windows 10 / 11 (64-bit, Installer & Portable) |
| Android | Android 8.0+ (API 26–34, universal APK for phones, tablets & mainstream Android TVs/boxes/projectors) |

## Structure

| Path | Description |
| --- | --- |
| `dist-electron/` | Electron main process and backend modules |
| `src/` | Shared React frontend and mobile UI |
| `public/` | AudioWorklet DSP and icons |
| `android/` | Capacitor Android native project and media service |
| `.github/workflows/` | Automated Windows / Android build & downloads update workflows |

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
  <a href="https://github.com/91vrvd/Coda">Apple Standalone Repo</a> ·
  <a href="https://github.com/91vrvd/Coda-CrossPlatform/issues">Issues</a> ·
  <a href="https://ifdian.net/a/91vrvd">Sponsor</a>
</p>
