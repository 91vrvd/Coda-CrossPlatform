# Coda Studio Cross-Platform（Windows 10/11 & Android 8.0+）

> 基于开源项目 [Wow-CaiCai/Coda](https://github.com/Wow-CaiCai/Coda) 与 [91vrvd/Coda](https://github.com/91vrvd/Coda) 衍生构建的跨平台音乐客户端，遵循 **AGPL-3.0-or-later** 开源协议。
> - **macOS / iOS 原生 SwiftUI 版**：请前往主仓 **[91vrvd/Coda](https://github.com/91vrvd/Coda)**（两仓独立维护，公告与发版同步更新，详见 [DUAL_REPO_SYNC.md](DUAL_REPO_SYNC.md)）。
> - **合规声明**：本仓库不包含任何内置第三方商业音源或盗版脚本，所有插件与自定义音源均由用户自行按需导入。

## 核心能力（与 Mac / iOS 增强版高度对齐）

### `v1.6.0` 最新更新（与 Apple 端 `v1.6.0` 版本号统一，同步核心音乐体验 + FeoEarth beta.3 融合）
- **FeoEarth beta.3 跨平台内核融合**：跨语言别名精准匹配（2000ms 边界）、统一音源策略（自动 / 仅官方 / 自定义优先）、失效链接恢复与 Android 插件/锁屏契约完善。
- **自定义背景壁纸（含 Android 修复与实时预览）**：补齐 Android 端本地图片选择与持久化（自动压缩防爆内存），新增设置页实时预览缩略图、显现度与模糊度滑块（默认关闭）。
- **听歌报告「全部 / 本机 / 云端」三维度统计**：新增三卡总览与筛选胶囊，按时间窗与来源分别统计时长、播放次数与常听歌手 Top 8。
- **三档自动播放策略 + 4 秒校验重试**：升级为「关闭 / 首次进入自动播放 / 每次打开自动播放」（兼容旧开关迁移），起播未响应时 4 秒自动补试。
- **设置搜索、恢复默认与崩溃一键上报**：设置页顶部新增关键词搜索直达分类、一键恢复默认界面/播放偏好；新增全局异常与 React 错误边界捕获，下次启动弹窗提醒一键复制日志并打开 GitHub Issue 提交页（24 小时防重复打扰 + 可永久关闭）。
- **「一起听」实时同步房间**：兼容 Apple 端 `ListenTogetherPacket` WebSocket 协议（附带可一键部署的 `Scripts/listen-together-worker.js`），支持跨 Windows / Android / Mac / iPhone / iPad 建房、邀请链接、成员列表、表情互动与实时聊天。
- **本地同步与一键备份（免重登账号）**：支持导出/导入 `.codabackup` 备份文件（恢复账号登录态、设置、歌单与听歌记录，兼容救回 Apple `.codabackup` 账号）。
- **7obuAI助手（产品知识库 + 一键直达 + 支持自带 Key）**：主页右下角悬浮入口，内置离线秒答知识库（0 Token 不限次）+ 支持接入 `deepseek-v4.1-flash` 代理（`Scripts/coda-ai-worker.js`，免费档每人每天 7 次、北京时间 08:00 重置、15s 冷却；支持在弹窗右上角 ⚙️ 填入自己的 API Key 无限畅用），命中功能一键直达并引导反馈至 GitHub / 作者主页 `91vrvd`。

- **统一插件与音源生态**：内置 Coda Plugin SDK v1 宿主与 LX 2.0 自定义音源运行时（支持延迟测速排序、防低码率抢跑、GitHub Token 防 403）。
- **母带级实时音频引擎**：AudioWorklet 32-bit 浮点 DSP（10 段 EQ、30 套音效预设、WSOLA 独立变调不变速、电子管、3D 双耳、8D 环绕、影院全景声、双盘位 AutoMix 混音）。
- **视听与歌词体验**：多平台高清 MV 全幅影院、4 层高潮定位与高潮连播、AMLL TTML 逐字对唱歌词、跨平台聚合漫游 2.0、全平台听歌历史导入、听歌识曲、驾驶模式、27 项可搜索功能百科。
- **跨平台局域网一键同步**：支持 UDP 45873 自动发现与 HTTP 安全配对同步（含删除墓碑保护），Windows 与 Android 同 Wi-Fi 一键互通红心、歌单与播放历史。
- **统一在线公告与版本更新**：自动对接 `91vrvd/Coda` 的 `announcement.json`（jsDelivr CDN + GitHub Raw 双源兜底）与 GitHub Releases。
- **平台原生能力**：
  - **Windows 10/11**：Electron 45 + Node 24 内置 SQLite WAL、无边框透明桌面歌词（支持锁穿透）、16 项自定义全局快捷键、官方 YouTube 播放器与 16:9 置顶画中画。
  - **Android 8.0+**：Capacitor 6 + 手机端专属底部 5 Tab 栏与物理返回键适配 + 原生 Java `CodaMediaForegroundService`（锁屏/通知栏/蓝牙媒控、AudioFocus、拔耳机自动暂停、WakeLock 防后台断流）+ `LocalAudioProxyServer`（127.0.0.1 免跨域音频代理）+ `MediaStore` 本地音乐扫描与下载。

## 目录结构

```text
├── dist-electron/          # Windows Electron 主进程与全部后端模块（26 个未混淆模块）
├── src/                    # Windows & Android 共享 React 19 前端 + 移动端 UI + Android Bridge
├── public/                 # AudioWorklet DSP 源码、YouTube 播放页、图标资源
├── android/                # Capacitor Android 原生工程（含原生代理与后台媒控服务）
├── .github/workflows/      # Windows 10/11 安装包/便携版 & Android APK 自动构建工作流
├── LICENSE / COPYING       # GNU AGPL v3.0
└── EXTRACTION_REPORT.md    # 从 Win 0.2.1 拆包分析与功能对照记录
```

## 本地开发与构建

### 1. 安装依赖与前端构建
```bash
npm install
npm run build
npm run check:electron
```

### 2. 打包 Windows 10/11（NSIS 安装包 + 免安装便携版）
```bash
npm run pack:win
```
> 建议在 Windows 环境运行，或直接在 GitHub Actions 手动触发 `Build Windows 10/11 Installer & Portable`。

### 3. 构建 Android APK（Android 8.0+ / API 26–34）
```bash
npm run cap:sync
cd android && ./gradlew assembleDebug
```
> 需安装 JDK 17 与 Android SDK 34，或直接在 GitHub Actions 手动触发 `Build Android APK (Android 8.0 - 16)` 下载产物。

## 开源许可与致谢

- 上游原版项目：[Wow-CaiCai/Coda](https://github.com/Wow-CaiCai/Coda)（AGPL-3.0-or-later）
- 增强版功能设计：[91vrvd/Coda](https://github.com/91vrvd/Coda)（AGPL-3.0-or-later）
- 完整许可正文见 [LICENSE](LICENSE) 与 [ThirdPartyNotices](ThirdPartyNotices)。
