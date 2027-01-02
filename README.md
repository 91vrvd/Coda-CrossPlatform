<div align="center">

<img src="docs/assets/icon.png" width="88" height="88" alt="Coda 7obu 增强版图标">

# Coda 7obu 增强版 · Windows / Android

开源跨平台音乐客户端，覆盖 Windows 10/11 与 Android 8.0+，独立维护并与 Apple 端同号同步。

基于 [Wow-CaiCai/Coda](https://github.com/Wow-CaiCai/Coda) 与 [91vrvd/Coda](https://github.com/91vrvd/Coda)（AGPL-3.0）

**中文** | [English](README_EN.md)

[![AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-blue?style=flat-square)](LICENSE)
[![Platforms](https://img.shields.io/badge/Platform-Windows_%7C_Android-black?style=flat-square)](#下载)

</div>

---

## 下载

<!-- DOWNLOADS:START -->
**最新版本：v1.7.5 · Windows & Android**

<table width="100%">
<tr>
<td width="50%" valign="top">
<b>Windows</b><br>
Windows 10 / 11（64 位）<br>
<a href="https://github.com/91vrvd/Coda-CrossPlatform/releases/download/v1.7.5/Coda-Studio-1.7.5-win-x64-Setup.exe"><b>安装版</b></a> · <a href="https://github.com/91vrvd/Coda-CrossPlatform/releases/download/v1.7.5/Coda-Studio-1.7.5-win-x64-Portable.exe"><b>便携版</b></a>
</td>
<td width="50%" valign="top">
<b>Android</b><br>
Android 8.0+（API 26–34）<br>
<a href="https://github.com/91vrvd/Coda-CrossPlatform/releases/download/v1.7.5/Coda-Studio-1.7.5-android.apk"><b>下载 APK</b></a>
</td>
</tr>
</table>

<sub>累计下载 677 · Windows 336 · Android 341 · 每日更新</sub>
<!-- DOWNLOADS:END -->

> 需要 iPhone / iPad / macOS 原生版？请前往 Apple 端独立仓库：[91vrvd/Coda](https://github.com/91vrvd/Coda)

## 功能一览

本软件面向 Windows 10/11、Android 8.0+ 手机/平板与**主流 Android TV 电视/盒子/投影仪**提供开源跨平台音乐体验，聚集了：**与 Mac/iOS 100% 同源内嵌的原版 Folia 19 套 WebGL/PixiJS/Three.js 动态歌词舞台 + 6 套离线背景（全屏无缝沉浸、顶部毛玻璃胶囊、1–9 快捷键、超薄播控条与 6 段实时频谱）**、**统一五模式播控与不打断当前曲目的快捷歌单切换**、**Apple 风格 4 大分组双栏设置与 iOS 液态玻璃移动端排版（含竖屏单列播放页）**、**Apple TV 10 英尺大屏重构（左侧毛玻璃导航栏、防黑洞按键保护、真实 DOM 空间焦点、滑块方向键调节、手机扫码键盘输入面板、虚拟遥控器、远程切 Folia 19 舞台与账号 Cookie 直传）**、**Android 原生能力拉齐（自定义字体、高清歌词卡片存相册、删除下载文件、歌单导出与 8kHz 音频指纹听歌识曲）**、**智能本地音乐漫游与跨语言歌曲匹配**、**主页「7obuAI助手」与设置精准搜索**、**`.codabackup` 免重登本地备份恢复**、**局域网安全配对同步与跨端「一起听」实时房间**、**自定义背景壁纸与透明度/模糊度调节**、**Windows 自定义在线缓存/下载目录与完整 SMTC 媒体控制**、**Android 系统音量联动与 AudioFocus 打断恢复**、**云端同步离线重试队列与听歌报告 v2**、**AudioWorklet 母带 DSP 音效引擎**、**Windows 桌面透明歌词与全局快捷键**、**Android 原生后台播控与锁屏通知**、**三档自动播放策略、轻量省电模式与闪退一键上报**。

**v1.7.5 更新**：四端同号同步升级（`versionCode 10705`，与 Apple 端 `v1.7.5` 保持同号一致）——① **内置在线版「7obo 影视」（`https://vrvd.cc.cd/`）**：Android（手机 / 平板 / Android TV）通过独立原生 `CinemaWebViewActivity`、Windows 通过独立持久化 `WebContentsView` 直连在线影视入口，完整支持六位码登录与跨端 120 秒配对、原生全屏自动横屏与沉浸式状态栏、长按 2× 倍速、进度条缩略图预览与 6 平台弹幕聚合；② **音乐自动暂停与多入口开关**：打开或播放影视时自动暂停 Coda 音乐，入口覆盖 Android 底部导航栏、Android TV 客厅左侧导航栏、Windows 侧栏/顶栏及「设置 › 7obo 影视（在线版）」（支持隐藏入口、清空缓存与登录态）；③ **纯在线热更新与合规隔离**：不内置任何离线影视资源包或预设测试播放源，未登录新设备由用户自行配置播放源，后续影视页面与播放器升级由服务端热更新，无需重装软件；④ **更新检测直达跨平台 Release**：Android / Windows 检查更新现直接对接 `91vrvd/Coda-CrossPlatform` 最新安装包。

**v1.7.3 更新**：四端同号同步升级（`versionCode 10703`）——① **播放页歌词字号调节与安卓竖屏字号优化（#9）**：在「设置 › 歌词与 Folia 舞台」新增「播放页歌词字号」预设（紧凑 80% / 标准 100% / 偏大 120%）与 70%–135% 无级滑块及实时预览，同时作用于经典逐字歌词与全部 19 套 Folia 动态舞台，并将安卓手机竖屏默认主歌词字号由 `27px` 优化至更舒适的 `21px` 基准；② **Android TV 扫码连通性与焦点框体验重构（#8）**：重写局域网 IP 识别（优先读取 `ConnectivityManager` 活跃 Wi-Fi / 有线网卡，过滤 `p2p`/`ap` 热点/`tun` VPN 等虚拟网卡，未识别有效局域网 IP 时诚实提示），支持多网卡一键切换二维码、手机网页端手动输入 6 位配对令牌及 `HEAD /`/`/ping` 探活；彻底移除生硬刺眼的青色十字角标悬浮框，换装贴合卡片与列表圆角的 Apple TV / myMusic 风格柔白磨砂焦点光环；③ **同步 Apple 端 Folia 歌词时钟推进修复（#76）**：补齐 `syncClock` 播放态推进、定时器兜底与 `OffscreenCanvas` 兼容回退。

**v1.7.2 更新**：① **真·无损内嵌 Mac/iOS 原版 Folia 19 套动态歌词舞台 + 6 套离线背景**（Windows 经 `coda-folia://` 离线协议、Android/TV 经同源 WebView 无损渲染，补齐 10 Hz 音画同步、6 段频谱、1–9 快捷键、全屏沉浸自动隐藏与超薄液态玻璃播控条，彻底替换旧版 4 套 CSS 简版）；② **Apple TV 10 英尺大屏彻底重构（#5）**：修复首屏 `addJavascriptInterface` 竞态与按键黑洞死锁（新增 `tvJsReady`/`tvTextInputFocused` 防护及 `ACTION_UP` 配对）、修复 `tvSpatialNav.js` 真实 DOM 选择器与方向键调滑块/下拉框、替换为左侧毛玻璃 TV 导航栏与双态 Folia 19/经典客厅舞台、新增按确定键弹出手机扫码输入面板，并将手机扫码助手升级为 4 页签（键盘与虚拟遥控 / 点歌与远程切 Folia 19 / `.js` 音源插件备份直传与测速 / 账号 Cookie 快传）；③ **Apple 风格 4 大分组双栏设置与 Android 全端拉齐**：上线真 4 分组设置侧栏（视觉与歌词 / 播放与存储 / 账号与音源 / 控制、大屏与同步）、修复移动端 `.floating-player`/`.fluid-overlay` 样式与 Apple Music 液态玻璃底栏、重做手机竖屏单列播放页，并补齐 Android 自定义歌词字体、歌词分享卡片存相册、删除本地下载文件、歌单导出与 8kHz 音频指纹听歌识曲。

**v1.7.1 更新**：修复 Android 下载完成后 `downloadedTracks` 缺失对象导致的 `ReactBoundary` 闪退（#7）；修复 Windows 自定义 `playback-cache` 目录双层嵌套、LX 音源缺 `cacheKey` 及 HTTP `200` 响应未写入在线音频区间缓存问题（#3）；修正渲染端快捷键默认 `media: false` 与 SMTC 快进/快退实时进度读取并加入一次性迁移（#4）；Android TV 新增高对比度悬浮遥控焦点光环、弹窗焦点穿透修复及纯原生手机扫码辅助网页（支持点歌、远程输入、上传 `.js` 音源/插件/备份，#5）；Windows 与 Android 升级弹簧滚动丝滑原生歌词、4 套 Folia 动态歌词舞台并重构清爽分类设置页（#6）。

**v1.7.0 更新**：四端同号升至 v1.7.0（`versionCode 10700`）——Windows 新增自定义「在线听歌缓存目录」与「下载保存目录」设置（#3），完善 SMTC/MediaSession 播放状态/进度条/快进快退并默认关闭全局媒体键避免抢占（#4）；Android 补齐 `AudioFocus` 状态机、`AudioDeviceCallback` 路由监听与 `STREAM_MUSIC` 系统音量联动；驾驶模式与 Android TV 改为单击直切 5 模式（去弹窗）；新增云端同步离线重试队列与听歌报告 v2（日维度/专辑榜/10s 跨源去重/BOM CSV/JSON v2）。

**v1.6.1 紧急修复**：四端同号升至 v1.6.1，修复 Android 端酷狗 MV 强转 HTTPS 导致的证书失败问题、补齐 Android 端 QQ 音乐 MV 解析与本地代理 `video/mp4` MIME 识别，并同步增强 Windows / Android 双语斜杠标题 MV 匹配能力。

**v1.6.0 新增**：全端版本号统一为 v1.6.0、主页「7obuAI助手」、统一五模式播控与快捷歌单切换、智能本地音乐漫游、`.codabackup` 免重登备份（兼容导入 Apple 端账号）、自定义背景壁纸与高斯模糊、听歌报告全部/本机/云端三维度、跨端「一起听」同步房间、三档自动播放/设置搜索/省电模式与闪退一键上报。

## 核心功能

- **统一五模式播控与快捷歌单切换**：顺序播放、列表循环、单曲循环、随机播放、音乐漫游五种模式清晰互斥，支持搜索与不打断当前曲目的歌单切换。
- **7obuAI助手与设置搜索**：常见功能离线秒答、每日免费在线问答（支持自带 API Key），一键直达对应设置项。
- **本地同步与免重登备份**：支持 `.codabackup` 备份导出导入（兼容导入 Apple 端备份账号），同时支持局域网同步与跨端「一起听」房间。
- **自定义壁纸与三维度听歌报告**：支持本地选图与透明度/模糊度调节，分别查看全部 / 本机 / 云端听歌时长并导入外部听歌历史。
- **母带 DSP、桌面歌词与后台播控**：内置 AudioWorklet 音效引擎、跨语言匹配、Windows 桌面透明歌词与全局快捷键、省电模式、崩溃一键上报及 Android 原生后台播控服务。

<sub>合规声明：本公开版不包含任何内置第三方插件、音源脚本或硬编码 API Key，平台能力由用户自行安装的插件提供。</sub>

## 系统要求

| 平台 | 最低要求 |
| --- | --- |
| Windows | Windows 10 / 11（64 位，提供安装版与便携版） |
| Android | Android 8.0+（API 26–34，单 APK 自动适配手机、平板与主流 Android TV 电视/盒子/投影仪） |

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `dist-electron/` | Windows Electron 主进程与后端模块 |
| `src/` | Windows & Android 共享 React 前端与移动端 UI |
| `public/` | AudioWorklet DSP 与图标资源 |
| `android/` | Capacitor Android 原生工程与后台媒控服务 |
| `.github/workflows/` | Windows / Android 自动打包与下载区更新工作流 |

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
  <a href="https://github.com/91vrvd/Coda">Apple 端独立仓库</a> ·
  <a href="https://github.com/91vrvd/Coda-CrossPlatform/issues">问题反馈</a> ·
  <a href="https://ifdian.net/a/91vrvd">爱发电赞助</a>
</p>
