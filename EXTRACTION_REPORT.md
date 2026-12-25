# Coda Studio Windows (v0.2.1) 拆包整理与架构对比报告

> 来源基线：Coda Studio Windows `0.2.1`（NSIS + Electron 45.8.2 / Chromium 156 / Node 24）
> 升级版本：Coda Studio Cross-Platform `0.2.2`（Windows 10/11 + Android 8.0+）

---

## 1. 拆包成果总览

| 目录 / 文件 | 数量 / 行数 | 源码状态 | 说明 |
| --- | --- | --- | --- |
| `dist-electron/*.js` | 25 文件 / ~12,068 行 | **完整可读（未混淆、带注释）** | TypeScript 编译后的 CommonJS 模块，已合并 `app.asar.unpacked` 中的 `audioMeta.js` 与 `localScannerWorker.js`，全部通过 `node --check` |
| `dist/studio-dsp-processor.js` | 417 行 | **完整可读（未混淆、带注释）** | AudioWorklet 实时母带级 DSP（WSOLA 独立变调、电子管谐波、3D 双耳、8D 环绕、影院全景声、-1.5 dBFS 真峰值限幅） |
| `dist/youtube-player.js` + `dist/*.html` | 5 文件 / ~323 行 | **完整可读** | 主页面、桌面歌词页、YouTube 播放器与画中画窗口 |
| `dist/icons/` + `dist/icon.png` | 49 文件 | 原始静态资源 | 场景模式图标与应用图标 |
| `dist/assets/*` | 4 文件 | **Vite 生产构建产物（已压缩，无 `.map`）** | React 19.3.1 + lucide-react + CSS，保留原样可直接用 Electron 启动运行 |
| `readable-renderer/*` | 3 文件 / ~14,598 行 | **esbuild AST 格式化可读副本** | `main.readable.js` (7,838 行)、`desktopLyrics.readable.js` (99 行)、`main.readable.css` (6,661 行)，方便审计、二开与还原 `src/` TSX |

**运行时依赖极轻**：零 C++ 原生编译模块（`libraryDb.js` 直接用 Node 24 内置 `node:sqlite`，并带 JSON 回退），`package.json` 仅依赖 `adm-zip` 与 `qrcode` 两个纯 JS 包。

---

## 2. 公开开源前必查清单（合规与安全）

1. **已剥离安装包内夹带的第三方插件与音源（必须保持剥离）**
   - 原 `.exe` 的 `resources/bundled-plugins/` 下打包了 6 个 `.codaplugin` 与 21 个第三方 LX 音源脚本（含多款 SVIP 音源）。
   - **本整理目录已完全剔除该目录**，切勿上传到公开 GitHub 仓库，否则面临版权/DMCA 封库风险。`dist-electron/main.js` 中的 `importBundledPluginPack()` 在目录不存在时会安全返回空结果，不影响启动与使用。
2. **许可证对齐（必改）**
   - 上游 `Wow-CaiCai/Coda` 为 **AGPL-3.0-or-later**，原 `.exe` 版本元数据写的是 `AGPL-3.0-or-later`，但 `package.json` 与 `dist-electron/*.js` 文件头写的是 `GPL-3.0-or-later`。
   - 公开前建议统一为 **AGPL-3.0-or-later**，补齐 `LICENSE`、`COPYING` 与 `ThirdPartyNotices`，并在 README 中保留上游署名。
3. **前端原始 TSX 源码（AGPL/GPL 对应源码要求）**
   - 本安装包内只含 Vite 压缩后的 `dist/assets/main-*.js`，不含原始 `.tsx` 源码和 `.map`。
   - 若原开发者/原电脑仍保留前端 `src/` 目录，公开前直接合入最省事；若已丢失，可基于本目录的 `readable-renderer/` 逐步还原拆分回 React + TypeScript 工程（全量 103 个 IPC 接口和 CSS 均完整）。
4. **敏感信息扫描结果**
   - 全量代码扫描未发现硬编码 GitHub Token（`ghp_` / `github_pat_`）、API Key 或 Bearer 凭据；GitHub Token 与账号导出均走本机安全存储。

---

## 3. 核心后端模块清单（`dist-electron/`）

| 模块 | 行数 | 职责 | 跨平台 / Android 复用度 |
| --- | ---: | --- | --- |
| `main.js` | 2,520 | Electron 主进程、窗口/托盘/全屏、103 个 `trustedIpc` 通道 | 桌面壳层（仅 Win/Mac/Linux） |
| `pluginHost.js` | 1,609 | Coda Plugin SDK v1 宿主运行时（兼容 `.codaplugin`） | **极高**（核心逻辑可迁至 Android JS 引擎/QuickJS 或 Capacitor） |
| `audioProxy.js` | 970 | 本地 HTTP 音频代理、流探针、Magic-Byte MIME 识别、区间播放缓存 | **极高**（协议/缓存策略可直接复用） |
| `audioMeta.js` | 950 | 纯 JS 音频标签读写、音质推断、局部哈希、外挂歌词读取 | **极高**（纯 JS 零原生依赖） |
| `lxRuntime.js` + `lxRepository.js` | 1,129 | LX 2.0 自定义音源运行时、测速排序、防低码率抢跑、仓库发现 | **极高** |
| `storage.js` | 816 | 本地持久化（曲库、账号、设置、墓碑、历史、统计） | **高** |
| `decrypt.js` | 623 | 本地加密音频/逐字歌词格式解析（QMC/KRC/LRCX/QRC/汽水 MP4） | **极高**（纯 JS） |
| `recognition.js` | 573 | 8kHz 音频声纹生成与网易云听歌识曲 | **极高**（纯 JS） |
| `lanSync.js` | 482 | 局域网一键同步（UDP 45873 发现 + HTTP REST + 内置 Web 控制台 + 墓碑） | **极高**（可直接打通 Win/Mac/iOS/Android 四端） |
| `mvResolver.js` | 442 | 多平台高清 MV 解析（网易云/QQ/酷狗）+ 官方高潮段获取 | **极高**（纯 JS） |
| `youtubePlayer.js` + `youtube*.js` | 678 | 官方 YouTube 隔离播放器与 16:9 置顶画中画 | 桌面专用（Android 用原生/WebView 方案） |
| `libraryDb.js` | 386 | SQLite WAL 索引（`node:sqlite` + JSON 回退） | **高**（Schema 可直接复用至 Android SQLite/Room） |
| `motionCoverCache.js` + `motionCover.js` | 222 | 动态封面缓存与计费网络保护策略 | **高** |
| `shortcutManager.js` + `shortcuts.js` | 265 | 16 项全局快捷键管理 | 桌面专用 |
| `preload.js` | 184 | `window.codaAPI` 安全桥接（主窗口 vs 桌面歌词窗口权限隔离） | 接口契约可直接复用 |
| `localScannerWorker.js` | 170 | Worker Thread 后台增量扫描本地音频目录 | **中**（逻辑可移植至 Android MediaStore） |
| `trackMatch.js` | 59 | 跨平台曲目与音视频严格匹配评分 | **极高**（纯 JS） |

---

## 4. 与本地 Coda（Mac/iOS SwiftUI v1.5.0）核心对比

### 已对齐的核心功能（与 Coda v1.5.0 基本一致）
- Coda Plugin SDK v1 插件生态 + LX 2.0 音源测速/防抢跑/GitHub Token 防 403
- 多平台高清 MV 全幅影院（音画微调、高音质/原声切换、同步歌词叠加）
- 跨平台聚合漫游 2.0 + 全平台听歌历史导入（平台同步 + Spotify JSON / CSV / Coda 备份）
- 4 层高潮定位与高潮速听连播、相似歌曲原地试听、歌词多选分享海报、自定义歌词字体
- 实时 Studio DSP/EQ（30 预设、10 段 EQ、独立变调不变速、A-B 循环、节拍器、单曲记忆）
- 听歌识曲（网易云声纹）、本地音乐扫描与标签补写、动态封面、驾驶模式、27 项可搜索功能百科

### Windows 0.2.1 独有 / 可反向补给 Mac/iOS 的亮点
1. **局域网一键配对同步（`lanSync.js`）**：UDP 45873 自动发现 + HTTP REST + 删除墓碑，天然适合做四端互通底座。
2. **透明无边框双行桌面歌词 + 锁穿透 + 16 项全局快捷键**。
3. **跨平台歌单流转预览与断点续传**（ISRC / 歌名 / 歌手 / 版本 / 时长严格匹配）。
4. **三套桌面排版切换**（桌面经典 / Mac 横屏经典 / Mac 横屏新版）。

### 对比 Mac/iOS v1.5.0，Windows 0.2.1 尚未补齐的项
1. **Folia 19 种动态歌词舞台 & Folia 投屏**
2. **AI 分轨伴奏 & K 歌房**（录音/音准轨）
3. **AutoMix 智能过渡混音**
4. **在线公告与版本检查**（`announcement.json` + GitHub Releases 自动提醒，本地 `Coda-Public` 已有，Win 端未接）
5. 苹果硬件专属能力（CarPlay / 灵动岛 / ShazamKit / Siri，属平台差异无需照搬）

---

## 5. 已完成的跨平台底座升级（v0.2.2 · Windows 10/11 + Android 8.0+）

已按「放弃 Win 7、专注现代 Windows 10/11 + Android 全适配」完成统一源码库搭建：
- **合规对齐**：统一为 `AGPL-3.0-or-later`（含 `LICENSE`、`COPYING`、`ThirdPartyNotices`），彻底剔除第三方音源脚本。
- **标准 Vite + React 19 工程**：前端源码全部迁入 `src/`，不再依赖压缩产物，新增与 `91vrvd/Coda` 同源的 `announcement.json` 公告弹窗与更新检测。
- **Android 8.0+ 全适配**：接入 Capacitor 6，新增移动端 5 Tab 底部栏、物理返回键处理、全量 `window.codaAPI` Android JS 桥接层（插件 SDK v1 / LX 2.0 / MV / 高潮 / TTML 歌词 / 局域网同步），以及 4 个原生 Java 类（`LocalAudioProxyServer`、`CodaMediaForegroundService`、`CodaNativePlugin`、`MainActivity`）。
- **云端自动出包**：已配齐 `.github/workflows/build-windows.yml`（Win 10/11 NSIS + Portable）与 `.github/workflows/build-android.yml`（Android Debug + Release APK）。
