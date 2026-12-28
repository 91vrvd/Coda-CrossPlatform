"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.baseKeys = exports.functionKeys = exports.keyNames = exports.mediaKeys = exports.actions = exports.actionNames = void 0;
exports.defaults = defaults;
exports.keyLabel = keyLabel;
exports.shortcutLabel = shortcutLabel;
exports.validateCombo = validateCombo;
exports.parseConfig = parseConfig;
// SPDX-License-Identifier: AGPL-3.0-or-later
// This module is shared by the settings screen and the main process.
// Keep it free of Electron and Node runtime dependencies.
exports.actionNames = {
    togglePlay: '播放 / 暂停',
    prev: '上一首',
    next: '下一首',
    rewind: '快退 5 秒',
    forward: '快进 5 秒',
    cycleMode: '切换播放模式',
    like: '喜欢 / 取消喜欢',
    likeLocal: '仅收藏到 Coda 本机',
    volumeUp: '音量增加 5%',
    volumeDown: '音量降低 5%',
    mute: '静音 / 恢复音量',
    lyrics: '显示 / 隐藏桌面歌词',
    lockLyrics: '锁定 / 解锁桌面歌词',
    window: '显示 / 隐藏主窗口',
    player: '展开 / 收起播放页',
    queue: '显示 / 隐藏播放列表',
};
exports.actions = Object.keys(exports.actionNames);
exports.mediaKeys = {
    MediaPlayPause: 'togglePlay',
    MediaPreviousTrack: 'prev',
    MediaNextTrack: 'next',
};
function defaults() {
    const empty = Object.fromEntries(exports.actions.map((action) => [action, '']));
    return {
        enabled: true,
        // Avoid stealing OS SMTC / hardware media keys from other players by default (Issue #4).
        media: false,
        global: { ...empty, togglePlay: 'Ctrl+Alt+P', prev: 'Ctrl+Alt+Left', next: 'Ctrl+Alt+Right' },
        local: {
            ...empty,
            togglePlay: 'Space',
            prev: 'Ctrl+Left',
            next: 'Ctrl+Right',
            rewind: 'Left',
            forward: 'Right',
        },
    };
}
exports.keyNames = {
    Left: '←',
    Right: '→',
    Up: '↑',
    Down: '↓',
    Space: '空格',
    Enter: 'Enter',
    Home: 'Home',
    End: 'End',
    PageUp: 'Page Up',
    PageDown: 'Page Down',
    Insert: 'Insert',
    '-': '−',
    '=': '=',
    ',': ',',
    '.': '.',
    '/': '/',
    '[': '[',
    ']': ']',
    MediaPlayPause: '媒体播放键',
    MediaPreviousTrack: '媒体上一首键',
    MediaNextTrack: '媒体下一首键',
};
exports.functionKeys = Array.from({ length: 24 }, (_, i) => 'F' + (i + 1));
exports.baseKeys = [
    ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
    ...exports.functionKeys,
    ...Object.keys(exports.keyNames).filter((k) => !k.startsWith('Media')),
    ...Array.from({ length: 10 }, (_, i) => 'num' + i),
];
function keyLabel(key) {
    return exports.keyNames[key] ?? (key.startsWith('num') ? '小键盘 ' + key.slice(3) : key);
}
function shortcutLabel(combo) {
    return combo.split('+').map(keyLabel).join(' + ');
}
function validateCombo(combo, scope) {
    if (!combo)
        return '';
    const parts = combo.split('+');
    const base = parts.pop();
    const mods = ['Ctrl', 'Alt', 'Shift'].filter((k) => parts.includes(k));
    if (!exports.baseKeys.includes(base) || [...mods, base].join('+') !== combo)
        return '不支持这个按键，请换一个组合';
    if (scope === 'global' && !mods.includes('Ctrl') && !mods.includes('Alt') && !exports.functionKeys.includes(base))
        return '全局快捷键需包含 Ctrl 或 Alt，也可以单独使用 F1 至 F24';
    if ([
        'Alt+F4',
        'Alt+Space',
        'Ctrl+F',
        'Alt+Left',
        'Ctrl+R',
        'Ctrl+Shift+R',
        'Ctrl+W',
        'Ctrl+Q',
        'Ctrl+Shift+I',
        'Ctrl+F4',
    ].includes(combo))
        return '该组合用于系统或窗口操作，请换一个组合';
    return '';
}
// Do not accept arbitrary Electron accelerator strings from disk or IPC.
function parseConfig(input) {
    const raw = input;
    if (!raw || typeof raw.enabled !== 'boolean' || typeof raw.media !== 'boolean')
        throw new Error('快捷键设置格式不正确');
    const config = defaults();
    config.enabled = raw.enabled;
    config.media = raw.media;
    const used = new Map();
    for (const scope of ['global', 'local']) {
        const group = raw[scope];
        if (!group || typeof group !== 'object' || Array.isArray(group))
            throw new Error('缺少快捷键设置');
        for (const id of exports.actions) {
            const combo = group[id] === undefined ? config[scope][id] : group[id];
            if (typeof combo !== 'string' || combo.length > 40)
                throw new Error('无效的按键组合');
            const error = validateCombo(combo, scope);
            if (error)
                throw new Error(error);
            if (combo) {
                const owner = used.get(combo);
                if (owner)
                    throw new Error(shortcutLabel(combo) + ' 已分配给' + owner + '。请先清除原绑定');
                used.set(combo, (scope === 'global' ? '全局' : '应用内') + '「' + exports.actionNames[id] + '」');
            }
            config[scope][id] = combo;
        }
    }
    return config;
}
