"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QMCDecryptor = void 0;
exports.decryptKRC = decryptKRC;
exports.lrcxFactors = lrcxFactors;
exports.lrcxDecode = lrcxDecode;
exports.decryptQQModifiedDES = decryptQQModifiedDES;
exports.decryptQRC = decryptQRC;
exports.qishuiKeyFromPlayAuth = qishuiKeyFromPlayAuth;
exports.decryptQishuiMp4 = decryptQishuiMp4;
// SPDX-License-Identifier: AGPL-3.0-or-later
// Ported from Coda Swift Core/Decryption (LyricDecryption, QQMusicLyricDecoder,
// QQMusicModifiedDES, QMCDecryptor, QishuiAudio).
const node_crypto_1 = __importDefault(require("node:crypto"));
const node_zlib_1 = __importDefault(require("node:zlib"));
// ============================================================================
// 1. KuGou KRC Lyric Decryption
// ============================================================================
const KRC_MAGIC = Buffer.from([0x6b, 0x72, 0x63, 0x31]); // 'krc1'
const KRC_KEY = [
    0x40, 0x47, 0x61, 0x77, 0x5e, 0x32, 0x74, 0x47,
    0x51, 0x36, 0x31, 0x2d, 0xce, 0xd2, 0x6e, 0x69,
];
function decryptKRC(base64Payload) {
    try {
        const raw = Buffer.from(base64Payload.trim(), 'base64');
        if (raw.length <= 4 || !raw.subarray(0, 4).equals(KRC_MAGIC))
            return null;
        const xored = Buffer.allocUnsafe(raw.length - 4);
        for (let i = 0; i < xored.length; i++) {
            xored[i] = raw[i + 4] ^ KRC_KEY[i % KRC_KEY.length];
        }
        const inflated = node_zlib_1.default.inflateSync(xored);
        return inflated.toString('utf8');
    }
    catch {
        return null;
    }
}
// ============================================================================
// 2. Kuwo / Bodian LRCX Word Timing
// ============================================================================
function lrcxFactors(content) {
    const m = /\[kuwo:([0-7]+)\]/.exec(content);
    if (!m)
        return 11;
    const parsed = parseInt(m[1], 8);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 11;
}
function lrcxDecode(a, b, factors) {
    const startFactor = Math.floor(factors / 10);
    const durationFactor = factors % 10;
    if (startFactor === 0 || durationFactor === 0)
        return null;
    return {
        start: Math.abs(Math.trunc((a + b) / (2 * startFactor))),
        duration: Math.abs(Math.trunc((a - b) / (2 * durationFactor))),
    };
}
// ============================================================================
// 3. QQ Music Modified-DES & QRC Lyric Decryption
// ============================================================================
const DES_ROTATIONS = [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1];
const DES_IP = [
    58, 50, 42, 34, 26, 18, 10, 2, 60, 52, 44, 36, 28, 20, 12, 4,
    62, 54, 46, 38, 30, 22, 14, 6, 64, 56, 48, 40, 32, 24, 16, 8,
    57, 49, 41, 33, 25, 17, 9, 1, 59, 51, 43, 35, 27, 19, 11, 3,
    61, 53, 45, 37, 29, 21, 13, 5, 63, 55, 47, 39, 31, 23, 15, 7,
];
const DES_FP = [
    40, 8, 48, 16, 56, 24, 64, 32, 39, 7, 47, 15, 55, 23, 63, 31,
    38, 6, 46, 14, 54, 22, 62, 30, 37, 5, 45, 13, 53, 21, 61, 29,
    36, 4, 44, 12, 52, 20, 60, 28, 35, 3, 43, 11, 51, 19, 59, 27,
    34, 2, 42, 10, 50, 18, 58, 26, 33, 1, 41, 9, 49, 17, 57, 25,
];
const DES_PC1 = [
    57, 49, 41, 33, 25, 17, 9, 1, 58, 50, 42, 34, 26, 18,
    10, 2, 59, 51, 43, 35, 27, 19, 11, 3, 60, 52, 44, 36,
    63, 55, 47, 39, 31, 23, 15, 7, 62, 54, 46, 38, 30, 22,
    14, 6, 61, 53, 45, 37, 29, 21, 13, 5, 28, 20, 12, 4,
];
const DES_PC2 = [
    14, 17, 11, 24, 1, 5, 3, 28, 15, 6, 21, 10,
    23, 19, 12, 4, 26, 8, 16, 7, 27, 20, 13, 2,
    41, 52, 31, 37, 47, 55, 30, 40, 51, 45, 33, 48,
    44, 49, 39, 56, 34, 53, 46, 42, 50, 36, 29, 32,
];
const DES_E = [
    32, 1, 2, 3, 4, 5, 4, 5, 6, 7, 8, 9,
    8, 9, 10, 11, 12, 13, 12, 13, 14, 15, 16, 17,
    16, 17, 18, 19, 20, 21, 20, 21, 22, 23, 24, 25,
    24, 25, 26, 27, 28, 29, 28, 29, 30, 31, 32, 1,
];
const DES_P = [
    16, 7, 20, 21, 29, 12, 28, 17, 1, 15, 23, 26, 5, 18, 31, 10,
    2, 8, 24, 14, 32, 27, 3, 9, 19, 13, 30, 6, 22, 11, 4, 25,
];
// Modified S-boxes required for QQ Music QRC compatibility
const DES_SBOXES = [
    [14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7, 0, 15, 7, 4, 14, 2, 13, 1, 10, 6, 12, 11, 9, 5, 3, 8, 4, 1, 14, 8, 13, 6, 2, 11, 15, 12, 9, 7, 3, 10, 5, 0, 15, 12, 8, 2, 4, 9, 1, 7, 5, 11, 3, 14, 10, 0, 6, 13],
    [15, 1, 8, 14, 6, 11, 3, 4, 9, 7, 2, 13, 12, 0, 5, 10, 3, 13, 4, 7, 15, 2, 8, 15, 12, 0, 1, 10, 6, 9, 11, 5, 0, 14, 7, 11, 10, 4, 13, 1, 5, 8, 12, 6, 9, 3, 2, 15, 13, 8, 10, 1, 3, 15, 4, 2, 11, 6, 7, 12, 0, 5, 14, 9],
    [10, 0, 9, 14, 6, 3, 15, 5, 1, 13, 12, 7, 11, 4, 2, 8, 13, 7, 0, 9, 3, 4, 6, 10, 2, 8, 5, 14, 12, 11, 15, 1, 13, 6, 4, 9, 8, 15, 3, 0, 11, 1, 2, 12, 5, 10, 14, 7, 1, 10, 13, 0, 6, 9, 8, 7, 4, 15, 14, 3, 11, 5, 2, 12],
    [7, 13, 14, 3, 0, 6, 9, 10, 1, 2, 8, 5, 11, 12, 4, 15, 13, 8, 11, 5, 6, 15, 0, 3, 4, 7, 2, 12, 1, 10, 14, 9, 10, 6, 9, 0, 12, 11, 7, 13, 15, 1, 3, 14, 5, 2, 8, 4, 3, 15, 0, 6, 10, 10, 13, 8, 9, 4, 5, 11, 12, 7, 2, 14],
    [2, 12, 4, 1, 7, 10, 11, 6, 8, 5, 3, 15, 13, 0, 14, 9, 14, 11, 2, 12, 4, 7, 13, 1, 5, 0, 15, 10, 3, 9, 8, 6, 4, 2, 1, 11, 10, 13, 7, 8, 15, 9, 12, 5, 6, 3, 0, 14, 11, 8, 12, 7, 1, 14, 2, 13, 6, 15, 0, 9, 10, 4, 5, 3],
    [12, 1, 10, 15, 9, 2, 6, 8, 0, 13, 3, 4, 14, 7, 5, 11, 10, 15, 4, 2, 7, 12, 9, 5, 6, 1, 13, 14, 0, 11, 3, 8, 9, 14, 15, 5, 2, 8, 12, 3, 7, 0, 4, 10, 1, 13, 11, 6, 4, 3, 2, 12, 9, 5, 15, 10, 11, 14, 1, 7, 6, 0, 8, 13],
    [4, 11, 2, 14, 15, 0, 8, 13, 3, 12, 9, 7, 5, 10, 6, 1, 13, 0, 11, 7, 4, 9, 1, 10, 14, 3, 5, 12, 2, 15, 8, 6, 1, 4, 11, 13, 12, 3, 7, 14, 10, 15, 6, 8, 0, 5, 9, 2, 6, 11, 13, 8, 1, 4, 10, 7, 9, 5, 0, 15, 14, 2, 3, 12],
    [13, 2, 8, 4, 6, 15, 11, 1, 10, 9, 3, 14, 5, 0, 12, 7, 1, 15, 13, 8, 10, 3, 7, 4, 12, 5, 6, 11, 0, 14, 9, 2, 7, 11, 4, 1, 9, 12, 14, 2, 0, 6, 10, 13, 15, 3, 5, 8, 2, 1, 14, 7, 4, 10, 8, 13, 15, 12, 9, 0, 3, 5, 6, 11],
];
function desPermute(val, inputWidth, table) {
    let out = 0n;
    const width = BigInt(inputWidth);
    for (const pos of table) {
        out = (out << 1n) | ((val >> (width - BigInt(pos))) & 1n);
    }
    return out;
}
function wordReversedBytes(buf, offset) {
    const out = new Uint8Array(8);
    out[0] = buf[offset + 3];
    out[1] = buf[offset + 2];
    out[2] = buf[offset + 1];
    out[3] = buf[offset + 0];
    out[4] = buf[offset + 7];
    out[5] = buf[offset + 6];
    out[6] = buf[offset + 5];
    out[7] = buf[offset + 4];
    return out;
}
function bytesToU64(b) {
    let v = 0n;
    for (let i = 0; i < 8; i++)
        v = (v << 8n) | BigInt(b[i]);
    return v;
}
function u64ToBytes(v) {
    const out = new Uint8Array(8);
    for (let i = 0; i < 8; i++)
        out[7 - i] = Number((v >> BigInt(i * 8)) & 0xffn);
    return out;
}
function rotate28(v, amt) {
    return (((v << amt) | (v >>> (28 - amt))) & 0x0fffffff) >>> 0;
}
function makeDesRoundKeys(keyStr) {
    const raw = Buffer.from(keyStr, 'utf8');
    const key = bytesToU64(wordReversedBytes(raw, 0));
    const selected = desPermute(key, 64, DES_PC1);
    let left = Number((selected >> 28n) & 0x0fffffffn);
    let right = Number(selected & 0x0fffffffn);
    return DES_ROTATIONS.map((rot) => {
        left = rotate28(left, rot);
        right = rotate28(right, rot);
        let out = 0n;
        for (let i = 0; i < DES_PC2.length; i++) {
            out <<= 1n;
            const el = DES_PC2[i];
            if (i < 24) {
                out |= BigInt((left >>> (28 - el)) & 1);
            }
            else {
                // QQ Music PC-2 D-half quirk: subtract 27 instead of 28
                const pos = el - 27;
                if (pos <= 28) {
                    out |= BigInt((right >>> (28 - pos)) & 1);
                }
            }
        }
        return out;
    });
}
let cachedDesSchedules = null;
function getDesSchedules() {
    if (!cachedDesSchedules) {
        cachedDesSchedules = [
            makeDesRoundKeys('!@#)(NHL').reverse(),
            makeDesRoundKeys('123ZXC!@'),
            makeDesRoundKeys('!@#)(*$%').reverse(),
        ];
    }
    return cachedDesSchedules;
}
function desF(right, roundKey) {
    const expanded = desPermute(BigInt(right >>> 0), 32, DES_E) ^ roundKey;
    let sub = 0;
    for (let b = 0; b < 8; b++) {
        const shift = BigInt(42 - b * 6);
        const chunk = Number((expanded >> shift) & 0x3fn);
        const row = ((chunk & 0x20) >> 4) | (chunk & 1);
        const col = (chunk >> 1) & 0x0f;
        sub = ((sub << 4) | DES_SBOXES[b][row * 16 + col]) >>> 0;
    }
    return Number(desPermute(BigInt(sub), 32, DES_P) & 0xffffffffn) >>> 0;
}
function desCryptBlock(input, roundKeys) {
    const init = desPermute(input, 64, DES_IP);
    let left = Number((init >> 32n) & 0xffffffffn) >>> 0;
    let right = Number(init & 0xffffffffn) >>> 0;
    for (const rk of roundKeys) {
        const prevR = right;
        right = (left ^ desF(right, rk)) >>> 0;
        left = prevR;
    }
    const swapped = (BigInt(right) << 32n) | BigInt(left);
    return desPermute(swapped, 64, DES_FP);
}
function decryptQQModifiedDES(data) {
    if (data.length === 0 || data.length % 8 !== 0)
        return null;
    const schedules = getDesSchedules();
    const out = Buffer.allocUnsafe(data.length);
    for (let off = 0; off < data.length; off += 8) {
        let val = bytesToU64(wordReversedBytes(data, off));
        val = desCryptBlock(val, schedules[0]);
        val = desCryptBlock(val, schedules[1]);
        val = desCryptBlock(val, schedules[2]);
        const rev = wordReversedBytes(u64ToBytes(val), 0);
        out.set(rev, off);
    }
    return out;
}
function decodeXmlEntities(s) {
    return s
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
}
function decryptQRC(encryptedHex) {
    try {
        const hex = encryptedHex.trim();
        if (!hex || hex.length % 2 !== 0)
            return null;
        const enc = Buffer.from(hex, 'hex');
        const dec = decryptQQModifiedDES(enc);
        if (!dec)
            return null;
        const inflated = node_zlib_1.default.inflateSync(dec);
        const source = inflated.toString('utf8');
        const m1 = /<Lyric_1\s+LyricType="1"\s+LyricContent="([\s\S]*?)"\s*\/>/.exec(source);
        if (m1)
            return decodeXmlEntities(m1[1]);
        const m0 = /<Lyric_1\s+LyricType="0"\s+LyricContent="([\s\S]*?)"\s*\/>/.exec(source);
        if (m0)
            return decodeXmlEntities(m0[1]);
        return source.startsWith('[') ? source : null;
    }
    catch {
        return null;
    }
}
// ============================================================================
// 4. QMC (Tencent Music mflac / mgg) Audio Stream Decryptor
// ============================================================================
const QMC_V2_PREFIX = Buffer.from('QQMusic EncV2,Key:', 'utf8');
const QMC_MIX_KEY1 = Buffer.from([
    0x33, 0x38, 0x36, 0x5a, 0x4a, 0x59, 0x21, 0x40,
    0x23, 0x2a, 0x24, 0x25, 0x5e, 0x26, 0x29, 0x28,
]);
const QMC_MIX_KEY2 = Buffer.from([
    0x2a, 0x2a, 0x23, 0x21, 0x28, 0x23, 0x24, 0x25,
    0x26, 0x5e, 0x61, 0x31, 0x63, 0x5a, 0x2c, 0x54,
]);
function qmcSimpleKey() {
    const out = new Uint8Array(8);
    for (let i = 0; i < 8; i++) {
        out[i] = Math.trunc(Math.abs(Math.tan(106 + i * 0.1)) * 100) & 0xff;
    }
    return out;
}
function qmcTeaDecrypt(input, key) {
    if (input.length % 8 !== 0 || input.length < 16 || key.length !== 16) {
        throw new Error('Invalid QMC TEA input');
    }
    const k = [0, 1, 2, 3].map((i) => ((key[i * 4] << 24) |
        (key[i * 4 + 1] << 16) |
        (key[i * 4 + 2] << 8) |
        key[i * 4 + 3]) >>>
        0);
    const block = (b) => {
        let v0 = ((b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3]) >>> 0;
        let v1 = ((b[4] << 24) | (b[5] << 16) | (b[6] << 8) | b[7]) >>> 0;
        const delta = 0x9e3779b9 >>> 0;
        let sum = Math.imul(delta, 16) >>> 0;
        for (let r = 0; r < 16; r++) {
            v1 = (v1 - ((((v0 << 4) + k[2]) ^ (v0 + sum) ^ ((v0 >>> 5) + k[3])) >>> 0)) >>> 0;
            v0 = (v0 - ((((v1 << 4) + k[0]) ^ (v1 + sum) ^ ((v1 >>> 5) + k[1])) >>> 0)) >>> 0;
            sum = (sum - delta) >>> 0;
        }
        return new Uint8Array([
            (v0 >>> 24) & 0xff, (v0 >>> 16) & 0xff, (v0 >>> 8) & 0xff, v0 & 0xff,
            (v1 >>> 24) & 0xff, (v1 >>> 16) & 0xff, (v1 >>> 8) & 0xff, v1 & 0xff,
        ]);
    };
    let dest = block(input.subarray(0, 8));
    const padding = dest[0] & 0x7;
    const outputCount = input.length - 1 - padding - 2 - 7;
    if (outputCount < 0)
        throw new Error('Invalid QMC TEA padding');
    const output = new Uint8Array(outputCount);
    let outPos = 0;
    let previous = new Uint8Array(8);
    let current = input.subarray(0, 8);
    let pos = 8;
    let idx = 1 + padding;
    const next = () => {
        if (pos + 8 > input.length)
            throw new Error('QMC TEA truncated');
        previous = current;
        current = input.subarray(pos, pos + 8);
        for (let i = 0; i < 8; i++)
            dest[i] ^= current[i];
        dest = block(dest);
        pos += 8;
        idx = 0;
    };
    let salt = 1;
    while (salt <= 2) {
        if (idx < 8) {
            idx++;
            salt++;
        }
        else {
            next();
        }
    }
    while (outPos < outputCount) {
        if (idx < 8) {
            output[outPos++] = dest[idx] ^ previous[idx];
            idx++;
        }
        else {
            next();
        }
    }
    return output;
}
class QMCDecryptor {
    mode;
    key;
    box;
    hash;
    constructor(ekey) {
        const derived = QMCDecryptor.deriveKey(ekey);
        this.key = derived;
        if (derived.length > 300) {
            this.mode = 'rc4';
            const n = derived.length;
            const box = new Uint8Array(n);
            for (let i = 0; i < n; i++)
                box[i] = i & 0xff;
            let j = 0;
            for (let i = 0; i < n; i++) {
                j = (j + box[i] + derived[i % n]) % n;
                const tmp = box[i];
                box[i] = box[j];
                box[j] = tmp;
            }
            let hash = 1 >>> 0;
            for (let i = 0; i < derived.length; i++) {
                const val = derived[i];
                if (val === 0)
                    continue;
                const next = Math.imul(hash, val) >>> 0;
                if (next === 0 || next <= hash)
                    break;
                hash = next;
            }
            this.box = box;
            this.hash = hash;
        }
        else {
            this.mode = 'map';
            this.box = new Uint8Array(0);
            this.hash = 0;
        }
    }
    static deriveKey(ekey) {
        const clean = ekey.replace(/[\s\x00-\x1f]/g, '');
        let raw = new Uint8Array(Buffer.from(clean, 'base64'));
        if (raw.length >= QMC_V2_PREFIX.length && Buffer.from(raw.subarray(0, QMC_V2_PREFIX.length)).equals(QMC_V2_PREFIX)) {
            let inner = raw.subarray(QMC_V2_PREFIX.length);
            inner = qmcTeaDecrypt(inner, QMC_MIX_KEY1);
            inner = qmcTeaDecrypt(inner, QMC_MIX_KEY2);
            raw = new Uint8Array(Buffer.from(Buffer.from(inner).toString('utf8').replace(/[^A-Za-z0-9+/=]/g, ''), 'base64'));
        }
        if (raw.length < 16)
            throw new Error('Invalid QMC key');
        const simple = qmcSimpleKey();
        const teaKey = new Uint8Array(16);
        for (let i = 0; i < 8; i++) {
            teaKey[i * 2] = simple[i];
            teaKey[i * 2 + 1] = raw[i];
        }
        const tail = qmcTeaDecrypt(raw.subarray(8), teaKey);
        const out = new Uint8Array(8 + tail.length);
        out.set(raw.subarray(0, 8), 0);
        out.set(tail, 8);
        return out;
    }
    decryptInPlace(bytes, offset) {
        if (this.mode === 'map') {
            const n = this.key.length;
            for (let i = 0; i < bytes.length; i++) {
                let pos = offset + i;
                if (pos > 0x7fff)
                    pos %= 0x7fff;
                const idx = (pos * pos + 71214) % n;
                const val = this.key[idx];
                const rot = ((idx & 0x7) + 4) % 8;
                bytes[i] ^= ((val << rot) | (val >>> (8 - rot))) & 0xff;
            }
            return;
        }
        const firstSegment = 128;
        const segment = 5120;
        const n = this.key.length;
        const segKey = (id) => {
            const seed = this.key[id % n];
            if (seed === 0)
                return 0;
            const idx = Math.trunc((this.hash / ((id + 1) * seed)) * 100);
            return idx % n;
        };
        let off = offset;
        let pos = 0;
        let remaining = bytes.length;
        if (off < firstSegment) {
            const count = Math.min(remaining, firstSegment - off);
            for (let i = 0; i < count; i++) {
                bytes[pos + i] ^= this.key[segKey(off + i)];
            }
            pos += count;
            off += count;
            remaining -= count;
        }
        const scratch = new Uint8Array(n);
        while (remaining > 0) {
            const count = Math.min(remaining, segment - (off % segment));
            scratch.set(this.box);
            let j = 0;
            let k = 0;
            const skip = (off % segment) + segKey(Math.floor(off / segment));
            for (let i = -skip; i < count; i++) {
                j++;
                if (j === n)
                    j = 0;
                k += scratch[j];
                if (k >= n)
                    k %= n;
                const tmp = scratch[j];
                scratch[j] = scratch[k];
                scratch[k] = tmp;
                if (i >= 0) {
                    let sum = scratch[j] + scratch[k];
                    if (sum >= n)
                        sum %= n;
                    bytes[pos + i] ^= scratch[sum];
                }
            }
            pos += count;
            off += count;
            remaining -= count;
        }
    }
}
exports.QMCDecryptor = QMCDecryptor;
// ============================================================================
// 5. Qishui CENC Encrypted MP4 Audio Decryption (libresoda port)
// ============================================================================
function popcount(n) {
    let c = 0;
    let v = n >>> 0;
    while (v) {
        v &= v - 1;
        c++;
    }
    return c;
}
function qishuiKeyFromPlayAuth(playAuth) {
    const data = Buffer.from(playAuth.trim(), 'base64');
    if (data.length < 3)
        throw new Error('Invalid Qishui playAuth');
    const padding = (data[0] ^ data[1] ^ data[2]) - 48;
    if (padding < 0 || padding > data.length - 2)
        throw new Error('Invalid Qishui padding');
    const encoded = data.subarray(1, data.length - padding);
    const prefix = [0xfa, 0x55];
    const decoded = Buffer.allocUnsafe(encoded.length);
    for (let i = 0; i < encoded.length; i++) {
        const prev = i < 2 ? prefix[i] : encoded[i - 2];
        const val = (encoded[i] ^ prev) - popcount(i) - 21;
        decoded[i] = val < 0 ? val + 255 : val;
    }
    const skip = parseInt(String.fromCharCode(decoded[0]), 36);
    if (!Number.isFinite(skip) || decoded.length - skip !== 33) {
        throw new Error('Invalid Qishui decoded key length');
    }
    const hex = decoded.subarray(1, 33).toString('utf8');
    if (!/^[0-9a-fA-F]{32}$/.test(hex))
        throw new Error('Invalid Qishui hex key');
    return Buffer.from(hex, 'hex');
}
function readUintBE(buf, offset, count = 4) {
    let v = 0;
    for (let i = 0; i < count; i++)
        v = v * 256 + buf[offset + i];
    return v;
}
function parseMp4Boxes(buf, start, end) {
    const boxes = [];
    let cursor = start;
    while (cursor < end) {
        const rem = end - cursor;
        if (rem < 8 || boxes.length >= 8192)
            throw new Error('Invalid MP4 box');
        let size = readUintBE(buf, cursor, 4);
        let header = 8;
        if (size === 1) {
            if (rem < 16)
                throw new Error('Invalid MP4 64-bit box');
            size = readUintBE(buf, cursor + 8, 8);
            header = 16;
        }
        else if (size === 0) {
            size = rem;
        }
        if (size < header || size > rem)
            throw new Error('MP4 box out of bounds');
        const type = buf.subarray(cursor + 4, cursor + 8).toString('latin1');
        boxes.push({ type, start: cursor, payloadStart: cursor + header, end: cursor + size });
        cursor += size;
    }
    return boxes;
}
function findSampleTable(buf, moov) {
    let cur = moov;
    for (const t of ['trak', 'mdia', 'minf', 'stbl']) {
        const next = parseMp4Boxes(buf, cur.payloadStart, cur.end).find((b) => b.type === t);
        if (!next)
            throw new Error(`Missing MP4 box ${t}`);
        cur = next;
    }
    return cur;
}
function decryptQishuiMp4(input, key) {
    if (key.length !== 16)
        throw new Error('Invalid Qishui AES key');
    const top = parseMp4Boxes(input, 0, input.length);
    const moov = top.find((b) => b.type === 'moov');
    const mdat = top.find((b) => b.type === 'mdat');
    if (!moov || !mdat)
        throw new Error('Missing moov/mdat');
    const stbl = findSampleTable(input, moov);
    const stblChildren = parseMp4Boxes(input, stbl.payloadStart, stbl.end);
    const moovChildren = parseMp4Boxes(input, moov.payloadStart, moov.end);
    const stsz = stblChildren.find((b) => b.type === 'stsz');
    const stsd = stblChildren.find((b) => b.type === 'stsd');
    const senc = [...stblChildren, ...moovChildren].find((b) => b.type === 'senc');
    if (!stsz || !stsd || !senc)
        throw new Error('Missing stsz/stsd/senc');
    const sizeOffset = stsz.payloadStart;
    const fixedSize = readUintBE(input, sizeOffset + 4, 4);
    const sampleCount = readUintBE(input, sizeOffset + 8, 4);
    let info = senc.payloadStart;
    const flags = readUintBE(input, info, 4) & 0x00ffffff;
    if ((flags & ~2) !== 0 || sampleCount <= 0 || sampleCount !== readUintBE(input, info + 4, 4)) {
        throw new Error('Invalid senc header');
    }
    info += 8;
    const entries = parseMp4Boxes(input, stsd.payloadStart + 8, stsd.end);
    const enca = entries.find((b) => b.type === 'enca');
    if (!enca || enca.end - enca.payloadStart < 28)
        throw new Error('Missing enca');
    const encaChildren = parseMp4Boxes(input, enca.payloadStart + 28, enca.end);
    const sinf = [...encaChildren, ...stblChildren].find((b) => b.type === 'sinf');
    const sinfChildren = sinf ? parseMp4Boxes(input, sinf.payloadStart, sinf.end) : [];
    const frma = [...sinfChildren, ...encaChildren].find((b) => b.type === 'frma');
    const originalFmt = frma ? input.subarray(frma.payloadStart, frma.payloadStart + 4) : Buffer.from('mp4a', 'latin1');
    const schi = sinfChildren.find((b) => b.type === 'schi');
    const tenc = schi ? parseMp4Boxes(input, schi.payloadStart, schi.end).find((b) => b.type === 'tenc') : undefined;
    const ivLength = tenc && tenc.end - tenc.payloadStart >= 8 ? input[tenc.payloadStart + 7] : 8;
    if (ivLength !== 8 && ivLength !== 16)
        throw new Error('Unsupported IV length');
    const out = Buffer.from(input);
    // Replace 'enca' box fourcc with original codec fourcc (e.g. 'mp4a', 'fLaC', 'alac')
    originalFmt.copy(out, enca.start + 4, 0, 4);
    let pos = mdat.payloadStart;
    const iv = Buffer.alloc(16);
    for (let s = 0; s < sampleCount; s++) {
        const size = fixedSize > 0 ? fixedSize : readUintBE(input, sizeOffset + 12 + s * 4, 4);
        const end = pos + size;
        iv.fill(0);
        input.copy(iv, 0, info, info + ivLength);
        info += ivLength;
        const decipher = node_crypto_1.default.createDecipheriv('aes-128-ctr', key, iv);
        if ((flags & 2) === 0) {
            const dec = decipher.update(input.subarray(pos, end));
            dec.copy(out, pos);
            pos = end;
        }
        else {
            const subCount = readUintBE(input, info, 2);
            info += 2;
            for (let sub = 0; sub < subCount; sub++) {
                const clear = readUintBE(input, info, 2);
                const encrypted = readUintBE(input, info + 2, 4);
                info += 6;
                pos += clear;
                if (encrypted > 0) {
                    const dec = decipher.update(input.subarray(pos, pos + encrypted));
                    dec.copy(out, pos);
                    pos += encrypted;
                }
            }
            pos = end;
        }
    }
    return out;
}
