# 双仓库同步更新说明（Mac/iOS × Windows/Android）

Coda 7obu 采用**「仓库与文档独立分开，公告与发版同步联动」**的双轨结构：

| 仓库 | 负责平台 | 定位 |
| --- | --- | --- |
| **[91vrvd/Coda](https://github.com/91vrvd/Coda)** | macOS（Apple Silicon + Intel）& iOS / iPadOS | 原生 SwiftUI 增强版主仓 |
| **[91vrvd/Coda-CrossPlatform](https://github.com/91vrvd/Coda-CrossPlatform)** | Windows 10/11 & Android 8.0+ | Electron 45 + Capacitor 6 跨平台主仓 |
| **[91vrvd/91vrvd](https://github.com/91vrvd/91vrvd)** | GitHub 个人主页目录 | 双仓库并列展示与统一发版入口 |

## 同步机制

1. **站内公告四端天然同步**
   - 本仓库 Windows（`dist-electron/announcement.js`）与 Android（`src/platform/androidCore/mvAndLyricsAndroid.js`）均直接对接 `https://cdn.jsdelivr.net/gh/91vrvd/Coda@main/announcement.json`（及 GitHub Raw 兜底）。
   - 只需修改一次 `91vrvd/Coda/announcement.json`，Mac、iOS、Windows、Android 四端用户自动同步收到公告。
2. **发版与主页版本号一键同步**
   - 当 `91vrvd/Coda` 发布新版本（例如官方 0.1.8 融合版）后，同步合入功能差异，在本仓库执行：
     ```bash
     bash Scripts/sync-release.sh <版本号>
     ```
   - 脚本会自动完成：
     1. 更新本仓库 `package.json`、`android/app/build.gradle` 与 `src/version.js` 版本号并运行构建校验（**版本号必须与 Apple 端一致**，从 `v1.6.0` 起四端同号）；
     2. 提交并推送 `v<新版本号>` 标签，自动触发 GitHub Actions 编译并发布 Windows 10/11 安装包/便携版 + Android APK；
     3. 自动同步更新个人主页 `91vrvd/91vrvd/README.md` 中的下载版本号，确保两行入口始终同步最新。
