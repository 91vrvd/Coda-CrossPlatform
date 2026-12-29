"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShortcutManager = void 0;
// SPDX-License-Identifier: AGPL-3.0-or-later
const node_fs_1 = __importDefault(require("node:fs"));
const storage_1 = require("./storage");
const shortcuts_1 = require("./shortcuts");
function bindings(config) {
    const result = new Map();
    if (!config.enabled)
        return result;
    for (const id of shortcuts_1.actions) {
        const key = config.global[id];
        if (key)
            result.set(key, id);
    }
    if (config.media)
        for (const [key, id] of Object.entries(shortcuts_1.mediaKeys))
            result.set(key, id);
    return result;
}
class ShortcutManager {
    file;
    system;
    run;
    current = (0, shortcuts_1.defaults)();
    registered = new Map();
    loadError = '';
    constructor(file, system, run) {
        this.file = file;
        this.system = system;
        this.run = run;
    }
    start() {
        if (node_fs_1.default.existsSync(this.file)) {
            try {
                const raw = JSON.parse(node_fs_1.default.readFileSync(this.file, 'utf8'));
                this.current = (0, shortcuts_1.parseConfig)(raw);
                // One-time migration for users upgrading from v1.6.x whose shortcuts.json had default media: true (Issue #4).
                if (raw && !raw.mediaDefaultMigratedV171) {
                    if (this.current.media === true) {
                        this.current.media = false;
                    }
                    try {
                        (0, storage_1.atomicWrite)(this.file, JSON.stringify({ ...this.current, mediaDefaultMigratedV171: true }, null, 2));
                    }
                    catch {
                        /* non-fatal; will retry migration on next launch */
                    }
                }
            }
            catch {
                // A broken file may previously have had all shortcuts disabled. Don't
                // claim global keys again without the user explicitly opting in.
                this.current.enabled = false;
                this.loadError = '无法读取快捷键配置，已暂停全局快捷键。可重新设置或恢复默认';
            }
        }
        this.apply(this.current, false);
    }
    status(error) {
        return {
            config: this.current,
            unavailable: [...bindings(this.current).keys()].filter((key) => !this.registered.has(key)),
            error: error || this.loadError || undefined,
        };
    }
    update(input) {
        try {
            return this.apply((0, shortcuts_1.parseConfig)(input), true);
        }
        catch (e) {
            return this.status(e instanceof Error ? e.message : '快捷键设置无效');
        }
    }
    apply(next, save) {
        const wanted = bindings(next);
        const before = bindings(this.current);
        const added = [];
        const rollback = () => {
            for (const key of added)
                this.system.unregister(key);
        };
        // Keep every old key active until replacements are registered AND the
        // settings file is safely written. Each callback consults the latest map.
        for (const key of wanted.keys()) {
            if (this.registered.has(key))
                continue;
            let acquired = false;
            try {
                acquired = this.system.register(key, () => {
                    const action = this.registered.get(key);
                    if (action)
                        this.run(action, key);
                });
            }
            catch {
                /* A rejected accelerator is handled just like an occupied key. */
            }
            if (acquired)
                added.push(key);
            else if (save &&
                !before.has(key) &&
                !key.startsWith('Media') &&
                (this.current.enabled || this.current.global[wanted.get(key)] !== key)) {
                rollback();
                return this.status((0, shortcuts_1.shortcutLabel)(key) + ' 已被系统或其他程序占用，或当前键盘不支持。原设置已保留');
            }
        }
        if (save) {
            try {
                (0, storage_1.atomicWrite)(this.file, JSON.stringify({ ...next, mediaDefaultMigratedV171: true }, null, 2));
            }
            catch {
                rollback();
                return this.status('无法保存快捷键，原设置已保留。请检查用户目录的写入权限');
            }
            this.loadError = '';
        }
        const live = new Map();
        for (const [key, id] of wanted)
            if (this.registered.has(key) || added.includes(key))
                live.set(key, id);
        for (const key of this.registered.keys())
            if (!wanted.has(key))
                this.system.unregister(key);
        this.registered = live;
        this.current = next;
        return this.status();
    }
}
exports.ShortcutManager = ShortcutManager;
