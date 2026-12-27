<div align="center">

<p>← <a href="https://github.com/91vrvd/Coda#下载">返回 Coda 7obu 增强版主页 · 全平台下载</a></p>

<img src="docs/assets/icon.png" width="80" height="80" alt="Coda 7obu 增强版图标">

# Coda 7obu 增强版 · Windows / Android

Windows 10/11 与 Android 8.0+ 跨平台开源音乐客户端，与 Apple 端同号同步维护。

基于 [Wow-CaiCai/Coda](https://github.com/Wow-CaiCai/Coda) 与 [91vrvd/Coda](https://github.com/91vrvd/Coda)（AGPL-3.0）

**中文** | [English](README_EN.md)

[![AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-blue?style=flat-square)](LICENSE)

<p><a href="https://github.com/91vrvd/Coda-CrossPlatform/releases/latest"><b>前往最新 Release 下载（Windows / Android）</b></a></p>

</div>

---

## 核心功能

- **统一五模式播控与快捷歌单切换**：顺序播放、列表循环、单曲循环、随机播放、音乐漫游五种模式清晰互斥，支持搜索与不打断当前曲目的歌单切换。
- **7obuAI助手与设置搜索**：常见功能离线秒答、免费额度在线问答（支持自带 API Key），一键直达对应设置项。
- **本地同步与免重登备份**：支持 `.codabackup` 备份导出导入（兼容导入 Apple 端备份账号），同时支持局域网同步与跨端「一起听」房间。
- **自定义壁纸与听歌报告三维度**：支持本地选图、透明度与模糊度调节（已修复 Android 选图），分别查看全部 / 本机 / 云端听歌时长。
- **跨语言匹配、母带 DSP 与省电模式**：内置 AudioWorklet 音效引擎、桌面透明歌词、全局快捷键、崩溃一键上报及 Android 原生后台播控服务。
- **合规声明**：本公开版不包含任何内置第三方插件、音源脚本或硬编码 API Key，平台能力由用户自行安装的插件提供。

## 系统要求

| 平台 | 最低要求 |
| --- | --- |
| Windows | Windows 10 / 11（64 位，提供安装版与便携版） |
| Android | Android 8.0+（API 26–34） |

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `dist-electron/` | Windows Electron 主进程与后端模块 |
| `src/` | Windows & Android 共享 React 前端与移动端 UI |
| `public/` | AudioWorklet DSP 与图标资源 |
| `android/` | Capacitor Android 原生工程与后台媒控服务 |
| `.github/workflows/` | Windows 与 Android 自动打包工作流 |

## 从源码构建

```bash
npm install
npm run build
npm run check:electron

# Windows 打包（建议在 Windows 环境运行或使用 GitHub Actions）
npm run pack:win

# Android APK（需 JDK 17 与 Android SDK 34）
npm run cap:sync
cd android && ./gradlew assembleDebug
```

---

<p align="center">
  <a href="LICENSE">AGPL-3.0</a> ·
  致谢 <a href="https://github.com/Wow-CaiCai/Coda">Wow-CaiCai/Coda</a> ·
  <a href="https://github.com/91vrvd/Coda">Apple 主仓</a> ·
  <a href="https://github.com/91vrvd/Coda-CrossPlatform/issues">问题反馈</a> ·
  <a href="https://ifdian.net/a/91vrvd">爱发电赞助</a>
</p>
