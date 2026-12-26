# FeoEarth / CodaAndroid 跨平台融合参考说明

- **参考仓库**：[FeoEarth/CodaAndroid](https://github.com/FeoEarth/CodaAndroid)
- **参考版本 / 提交**：`v0.1.8-beta.3`（相关提交 `5f48a2e`、`b3ec14cf`，含 PR `#3` `Enzowang0220`）
- **许可证**：`AGPL-3.0-or-later`（与本仓库一致）
- **融合范围**（仅采纳规则与行为语义，为 JavaScript/Electron/Capacitor 独立重写，未复制 Kotlin/Compose 代码或额外依赖，不包含任何内置脚本、插件或凭据）：
  1. 跨平台曲目匹配的严格跨文字别称规则（`dist-electron/trackMatch.js`、`src/platform/androidCore/trackMatchShared.js`）：主标题零重合文字集、歌手（含括号别名）/专辑双匹配、版本/现场/混音/重制/伴奏/合唱/集数标签一致、ISRC 不冲突、时长差 ≤ 2000ms、单平台唯一命中，以及仅在常规搜索全空时触发一次「歌手 + 专辑」兜底查询。
  2. 播放源模式与过期链接恢复语义：统一全局模式（`auto` / `official` / `custom`）与单曲锁定（`platform:<id>` / `lx:<id>` / `plugin`），稳定 `providerKey` 与 `excludeProviders`，过期地址先绕过缓存刷新同源再按规则回退，手动锁定不静默换源。
  3. Android 端插件宿主与锁屏媒体控制契约对齐：`listPlugins()` 返回 `{ plugins, sources, bundledAvailable }`，能力探测调用 `search@1/searchSongs` 与 `playback.audio@1/getAudioSource`（兼容旧 `track.stream`），媒体会话控制 `play` / `pause` / `toggle` / `seek` / `prev` / `next` 幂等响应且暂停可取消加载中请求。
