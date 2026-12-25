"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FINGERPRINT_RATE = void 0;
exports.resampleTo8kExact = resampleTo8kExact;
exports.chooseAdaptiveLength = chooseAdaptiveLength;
exports.buildPlaintextFingerprint = buildPlaintextFingerprint;
exports.encodeNeteaseFingerprint = encodeNeteaseFingerprint;
exports.encodeAdaptiveNeteaseFingerprint = encodeAdaptiveNeteaseFingerprint;
exports.recognizeAudioPCM8k = recognizeAudioPCM8k;
// SPDX-License-Identifier: AGPL-3.0-or-later
// Exact Native NetEase Cloud Music Audio Fingerprint Recognition (afp.wasm clean-room port).
// Ported faithfully from XiaoMengXinX/NeteaseCloudMusic-Audio-Recognize-Reverse (GPL-3.0)
// for bit-exact compatibility with interface.music.163.com/api/music/audio/match.
const node_crypto_1 = __importDefault(require("node:crypto"));
const node_zlib_1 = __importDefault(require("node:zlib"));
const NETEASE_AFP_URL = 'https://interface.music.163.com/api/music/audio/match';
const NETEASE_AFP_AES_KEY = Buffer.from('4B97221F27F02907', 'utf8');
const VER_STR = 'hyai_1.2.0_client_1.0.0';
exports.FINGERPRINT_RATE = 8000;
const FFT_LEN = 2048;
const HOP_LEN = 160;
const SPEC_BINS = 1025; // FFT_LEN / 2 + 1
const FREQ_LO_BIN = 25; // 100 Hz
const FREQ_HI_BIN = 1024; // 4000 Hz (exclusive)
const BAND_BINS = FREQ_HI_BIN - FREQ_LO_BIN; // 999
const NMS_FREQ_RAD = 30;
const NMS_TIME_RAD = 8;
const FILTER_FREQ = 10;
const FILTER_TIME = 5;
const ADAPTIVE_BUCKETS = [2, 3, 4, 6, 9, 12, 15];
const ADAPTIVE_TOLERANCE = 1.0;
const ADAPTIVE_MAX_SECONDS = 16.0;
const ADAPTIVE_MIN_SECONDS = 1.0;
// Float32 bit-casting scratch buffer (single-threaded Node main process)
const _f32Buf = new ArrayBuffer(4);
const _f32View = new Float32Array(_f32Buf);
const _u32View = new Uint32Array(_f32Buf);
const _i32View = new Int32Array(_f32Buf);
function float32Bits(v) {
    _f32View[0] = v;
    return _u32View[0];
}
function float32FromBits(bits) {
    _u32View[0] = bits >>> 0;
    return _f32View[0];
}
function f32(v) {
    return Math.fround(v);
}
// Exact musl float32 natural-log matching afp.wasm
const LN2_HI = f32(0.6931381225585938);
const LN2_LO = f32(9.05800061445916e-6);
const LG1 = f32(0.6666666269302368);
const LG2 = f32(0.40000972151756287);
const LG3 = f32(0.2849878668785095);
const LG4 = f32(0.24279078841209412);
function logf32(xIn) {
    let x = f32(xIn);
    let ix = float32Bits(x);
    _u32View[0] = ix;
    let ixSigned = _i32View[0];
    let k = -127;
    if (ix < 0x00800000 || ixSigned < 0) {
        if (((ix << 1) >>> 0) === 0)
            return -Infinity;
        if (ixSigned < 0)
            return NaN;
        k = -152;
        x = f32(x * 33554432);
        ix = float32Bits(x);
    }
    else if (ix > 0x7f7fffff) {
        return x;
    }
    else if (ix === 0x3f800000) {
        return 0;
    }
    ix = (ix + 4913933) >>> 0;
    const dk = f32(k + (ix >>> 23));
    ix = ((ix & 0x007fffff) + 0x3f3504f3) >>> 0;
    const f = f32(float32FromBits(ix) - 1);
    const s = f32(f / f32(f + 2));
    const z = f32(s * s);
    const w = f32(z * z);
    const t1 = f32(w * f32(f32(w * LG4) + LG2));
    const t2 = f32(z * f32(f32(w * LG3) + LG1));
    const r = f32(t2 + t1);
    const hfsq = f32(f * f32(f * 0.5));
    let inner = f32(s * f32(hfsq + r));
    inner = f32(f32(dk * LN2_LO) + inner);
    inner = f32(inner - hfsq);
    inner = f32(inner + f);
    return f32(f32(dk * LN2_HI) + inner);
}
// Precomputed KissFFT (radix-4 + radix-2) matching afp.wasm
class KissFFT2048 {
    factors = [];
    twRe = new Float32Array(FFT_LEN);
    twIm = new Float32Array(FFT_LEN);
    constructor() {
        let n = FFT_LEN;
        let p = 4;
        const floorSqrt = Math.floor(Math.sqrt(n));
        while (true) {
            while (n % p !== 0) {
                if (p === 4)
                    p = 2;
                else if (p === 2)
                    p = 3;
                else
                    p += 2;
                if (p > floorSqrt)
                    p = n;
            }
            n = Math.floor(n / p);
            this.factors.push(p, n);
            if (n <= 1)
                break;
        }
        const s = (2 * Math.PI) / FFT_LEN;
        for (let i = 0; i < FFT_LEN; i++) {
            const ang = -s * i;
            this.twRe[i] = f32(Math.cos(ang));
            this.twIm[i] = f32(Math.sin(ang));
        }
    }
    exec(outRe, outIm, inRe, inIm) {
        this.work(outRe, outIm, 0, inRe, inIm, 0, 1, 1, 0);
    }
    work(outRe, outIm, outOff, inRe, inIm, inOff, fstride, inStride, facIdx) {
        const p = this.factors[facIdx];
        const m = this.factors[facIdx + 1];
        if (m === 1) {
            let fi = inOff;
            const step = fstride * inStride;
            for (let j = 0; j < p; j++) {
                outRe[outOff + j] = inRe[fi];
                outIm[outOff + j] = inIm[fi];
                fi += step;
            }
        }
        else {
            let fi = inOff;
            const step = fstride * inStride;
            for (let j = 0; j < p; j++) {
                this.work(outRe, outIm, outOff + j * m, inRe, inIm, fi, fstride * p, inStride, facIdx + 2);
                fi += step;
            }
        }
        if (p === 2)
            this.bfly2(outRe, outIm, outOff, fstride, m);
        else
            this.bfly4(outRe, outIm, outOff, fstride, m);
    }
    bfly2(re, im, off, fstride, m) {
        const twRe = this.twRe;
        const twIm = this.twIm;
        let tw = 0;
        for (let i = 0; i < m; i++) {
            const idx0 = off + i;
            const idx1 = idx0 + m;
            const ar = re[idx1];
            const ai = im[idx1];
            const br = twRe[tw];
            const bi = twIm[tw];
            const tr = f32(f32(ar * br) - f32(ai * bi));
            const ti = f32(f32(ar * bi) + f32(ai * br));
            tw += fstride;
            const r0 = re[idx0];
            const i0 = im[idx0];
            re[idx1] = f32(r0 - tr);
            im[idx1] = f32(i0 - ti);
            re[idx0] = f32(r0 + tr);
            im[idx0] = f32(i0 + ti);
        }
    }
    bfly4(re, im, off, fstride, m) {
        const twRe = this.twRe;
        const twIm = this.twIm;
        let tw1 = 0;
        let tw2 = 0;
        let tw3 = 0;
        const m2 = 2 * m;
        const m3 = 3 * m;
        for (let i = 0; i < m; i++) {
            const i0 = off + i;
            const i1 = i0 + m;
            const i2 = i0 + m2;
            const i3 = i0 + m3;
            const s0r = f32(f32(re[i1] * twRe[tw1]) - f32(im[i1] * twIm[tw1]));
            const s0i = f32(f32(re[i1] * twIm[tw1]) + f32(im[i1] * twRe[tw1]));
            const s1r = f32(f32(re[i2] * twRe[tw2]) - f32(im[i2] * twIm[tw2]));
            const s1i = f32(f32(re[i2] * twIm[tw2]) + f32(im[i2] * twRe[tw2]));
            const s2r = f32(f32(re[i3] * twRe[tw3]) - f32(im[i3] * twIm[tw3]));
            const s2i = f32(f32(re[i3] * twIm[tw3]) + f32(im[i3] * twRe[tw3]));
            const r0 = re[i0];
            const im0 = im[i0];
            const s5r = f32(r0 - s1r);
            const s5i = f32(im0 - s1i);
            const a0r = f32(r0 + s1r);
            const a0i = f32(im0 + s1i);
            const s3r = f32(s0r + s2r);
            const s3i = f32(s0i + s2i);
            const s4r = f32(s0r - s2r);
            const s4i = f32(s0i - s2i);
            re[i2] = f32(a0r - s3r);
            im[i2] = f32(a0i - s3i);
            tw1 += fstride;
            tw2 += fstride * 2;
            tw3 += fstride * 3;
            re[i0] = f32(a0r + s3r);
            im[i0] = f32(a0i + s3i);
            re[i1] = f32(s5r + s4i);
            im[i1] = f32(s5i - s4r);
            re[i3] = f32(s5r - s4i);
            im[i3] = f32(s5i + s4r);
        }
    }
}
const fft2048 = new KissFFT2048();
const hammingWindow = (() => {
    const w = new Float32Array(FFT_LEN);
    for (let i = 0; i < FFT_LEN; i++) {
        w[i] = f32(0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (FFT_LEN - 1)));
    }
    return w;
})();
function resampleTo8kExact(pcm, sampleRate, offsetSec, n) {
    const out = new Float32Array(n);
    if (sampleRate <= 0 || n <= 0)
        return out;
    const start = offsetSec * sampleRate;
    const step = sampleRate / exports.FINGERPRINT_RATE;
    for (let i = 0; i < n; i++) {
        const pos = start + i * step;
        const k = Math.trunc(pos);
        if (k < 0 || k >= pcm.length)
            break;
        const frac = f32(pos - k);
        if (frac === 0 || k + 1 >= pcm.length) {
            out[i] = f32(pcm[k]);
        }
        else {
            out[i] = f32(f32(pcm[k] * f32(1 - frac)) + f32(pcm[k + 1] * frac));
        }
    }
    return out;
}
function chooseAdaptiveLength(sec) {
    if (!Number.isFinite(sec) || sec < ADAPTIVE_MIN_SECONDS) {
        throw new Error('音频片段过短，请至少采集 2 秒以上');
    }
    let best = 0;
    let bestDiff = Infinity;
    for (const b of ADAPTIVE_BUCKETS) {
        const d = Math.abs(b - sec);
        if (d <= ADAPTIVE_TOLERANCE && d <= bestDiff) {
            best = b;
            bestDiff = d;
        }
    }
    if (best !== 0) {
        return { used: sec, formDuration: best, action: 'keep' };
    }
    if (sec > ADAPTIVE_MAX_SECONDS) {
        return { used: ADAPTIVE_MAX_SECONDS, formDuration: ADAPTIVE_BUCKETS[ADAPTIVE_BUCKETS.length - 1], action: 'truncate' };
    }
    let lowerF = 0;
    let upperF = 0;
    let lowerTarget = 0;
    let upperTarget = 0;
    for (const b of ADAPTIVE_BUCKETS) {
        if (b + ADAPTIVE_TOLERANCE < sec) {
            lowerF = b;
            lowerTarget = b + ADAPTIVE_TOLERANCE;
        }
        if (b - ADAPTIVE_TOLERANCE > sec && upperF === 0) {
            upperF = b;
            upperTarget = b - ADAPTIVE_TOLERANCE;
        }
    }
    if (lowerF === 0 || upperF === 0) {
        return { used: ADAPTIVE_MAX_SECONDS, formDuration: ADAPTIVE_BUCKETS[ADAPTIVE_BUCKETS.length - 1], action: 'truncate' };
    }
    if (upperTarget - sec <= sec - lowerTarget) {
        return { used: upperTarget, formDuration: upperF, action: 'pad' };
    }
    return { used: lowerTarget, formDuration: lowerF, action: 'truncate' };
}
function computeSpectrogram(pcm8k) {
    if (pcm8k.length < FFT_LEN) {
        throw new Error('音频片段过短，无法提取声纹');
    }
    const frames = 1 + Math.floor((pcm8k.length - FFT_LEN) / HOP_LEN);
    const spec = new Float32Array(frames * SPEC_BINS);
    const inRe = new Float32Array(FFT_LEN);
    const inIm = new Float32Array(FFT_LEN);
    const outRe = new Float32Array(FFT_LEN);
    const outIm = new Float32Array(FFT_LEN);
    for (let f = 0; f < frames; f++) {
        const base = f * HOP_LEN;
        for (let i = 0; i < FFT_LEN; i++) {
            inRe[i] = f32(pcm8k[base + i] * hammingWindow[i]);
            inIm[i] = 0;
        }
        fft2048.exec(outRe, outIm, inRe, inIm);
        const rowOff = f * SPEC_BINS;
        for (let b = 0; b < SPEC_BINS; b++) {
            const r = outRe[b];
            const im = outIm[b];
            spec[rowOff + b] = f32(f32(r * r) + f32(im * im));
        }
    }
    return { spec, frames };
}
function extractPeaks(spec, frames) {
    const total = BAND_BINS * frames;
    const mat = new Float32Array(total);
    let idx = 0;
    for (let b = 0; b < BAND_BINS; b++) {
        const off = b + FREQ_LO_BIN;
        for (let f = 0; f < frames; f++) {
            mat[idx++] = f32(Math.sqrt(spec[f * SPEC_BINS + off]));
        }
    }
    const eps = f32(1.119209287026024e-6);
    let sum64 = 0;
    for (let i = 0; i < total; i++) {
        let v = mat[i];
        if (v < eps)
            v = eps;
        const l = logf32(v);
        mat[i] = l;
        sum64 += l;
    }
    const mean = f32(sum64 / total);
    for (let i = 0; i < total; i++) {
        mat[i] = f32(mat[i] - mean);
    }
    // 1) 3x3 local maxima (afp.wasm skips next frame after peak)
    const rawPeaks = [];
    for (let b = 0; b < BAND_BINS; b++) {
        const b0 = Math.max(0, b - 1);
        const b1 = Math.min(BAND_BINS, b + 2);
        const row = b * frames;
        for (let f = 0; f < frames;) {
            const c = mat[row + f];
            const f0 = Math.max(0, f - 1);
            const f1 = Math.min(frames, f + 2);
            let beaten = false;
            for (let bb = b0; bb < b1 && !beaten; bb++) {
                const r = bb * frames;
                for (let ff = f0; ff < f1; ff++) {
                    if (mat[r + ff] > c) {
                        beaten = true;
                        break;
                    }
                }
            }
            if (!beaten) {
                rawPeaks.push({ bin: b, frame: f, val: c });
                f += 2;
            }
            else {
                f += 1;
            }
        }
    }
    // 2) Neighborhood interference filter (±10 bins / ±5 frames)
    const filtered = [];
    for (const p of rawPeaks) {
        const c = p.val;
        if (c <= 0)
            continue;
        const b0 = Math.max(0, p.bin - FILTER_FREQ);
        const b1 = Math.min(BAND_BINS, p.bin + FILTER_FREQ + 1);
        const f0 = Math.max(0, p.frame - FILTER_TIME);
        const f1 = Math.min(frames, p.frame + FILTER_TIME + 1);
        let s = f32(0);
        let cnt = 0;
        for (let bb = b0; bb < b1; bb++) {
            const r = bb * frames;
            for (let ff = f0; ff < f1; ff++) {
                s = f32(s + mat[r + ff]);
                cnt++;
            }
        }
        const m = f32(s / f32(cnt));
        if (m > 2 || f32(c - m) > 1) {
            filtered.push(p);
        }
    }
    // 3) Rival-maximum suppression (±30 bins / ±8 frames)
    const survived = [];
    for (const p of filtered) {
        const c = p.val;
        const b0 = Math.max(0, p.bin - NMS_FREQ_RAD);
        const b1 = Math.min(BAND_BINS, p.bin + NMS_FREQ_RAD + 1);
        const f0 = Math.max(0, p.frame - NMS_TIME_RAD);
        const f1 = Math.min(frames, p.frame + NMS_TIME_RAD + 1);
        let shadowed = false;
        for (let bb = b0; bb < b1 && !shadowed; bb++) {
            const r = bb * frames;
            for (let ff = f0; ff < f1; ff++) {
                if (mat[r + ff] > c) {
                    shadowed = true;
                    break;
                }
            }
        }
        if (!shadowed) {
            survived.push({ bin: p.bin + FREQ_LO_BIN, frame: p.frame, val: c });
        }
    }
    survived.sort((a, b) => (a.frame !== b.frame ? a.frame - b.frame : a.bin - b.bin));
    return survived;
}
function buildPlaintextFingerprint(pcm8k) {
    const { spec, frames } = computeSpectrogram(pcm8k);
    const peaks = extractPeaks(spec, frames);
    const duration = f32(pcm8k.length / exports.FINGERPRINT_RATE);
    const verBytes = Buffer.from(VER_STR, 'ascii');
    const fpverBytes = Buffer.from('FPVER', 'ascii');
    const peakBytes = Buffer.from('Peak', 'ascii');
    const totalLen = 4 + verBytes.length + 4 + 4 + 4 + fpverBytes.length + 4 + verBytes.length + peakBytes.length + 4 + peaks.length * 12;
    const out = Buffer.allocUnsafe(totalLen);
    let off = 0;
    out.writeUInt32LE(verBytes.length, off);
    off += 4;
    verBytes.copy(out, off);
    off += verBytes.length;
    out.writeUInt32LE(0, off);
    off += 4;
    out.writeFloatLE(0, off);
    off += 4;
    out.writeFloatLE(duration, off);
    off += 4;
    fpverBytes.copy(out, off);
    off += fpverBytes.length;
    out.writeUInt32LE(verBytes.length, off);
    off += 4;
    verBytes.copy(out, off);
    off += verBytes.length;
    peakBytes.copy(out, off);
    off += peakBytes.length;
    out.writeUInt32LE(peaks.length, off);
    off += 4;
    for (const p of peaks) {
        out.writeUInt32LE(p.bin >>> 0, off);
        off += 4;
        out.writeUInt32LE(p.frame >>> 0, off);
        off += 4;
        out.writeFloatLE(p.val, off);
        off += 4;
    }
    return out;
}
function encodeNeteaseFingerprint(pcm8k) {
    const plain = buildPlaintextFingerprint(pcm8k);
    const deflated = node_zlib_1.default.deflateSync(plain, { level: 6 });
    const cipher = node_crypto_1.default.createCipheriv('aes-128-ecb', NETEASE_AFP_AES_KEY, null);
    const encrypted = Buffer.concat([cipher.update(deflated), cipher.final()]);
    return encrypted.toString('base64');
}
function encodeAdaptiveNeteaseFingerprint(pcm8k) {
    const availSec = pcm8k.length / exports.FINGERPRINT_RATE;
    const { used, formDuration } = chooseAdaptiveLength(availSec);
    const n = Math.round(used * exports.FINGERPRINT_RATE);
    let slice;
    if (n === pcm8k.length) {
        slice = pcm8k;
    }
    else if (n < pcm8k.length) {
        slice = pcm8k.subarray(0, n);
    }
    else {
        // Pad trailing silence to match adaptive bucket tolerance
        slice = new Float32Array(n);
        slice.set(pcm8k, 0);
    }
    return {
        fingerprint: encodeNeteaseFingerprint(slice),
        formDuration,
        usedSeconds: n / exports.FINGERPRINT_RATE,
    };
}
function parseNeteaseHits(json) {
    const resultList = json?.data?.result || json?.result || [];
    if (!Array.isArray(resultList))
        return [];
    return resultList
        .filter((item) => item?.song?.id)
        .map((item) => {
        const s = item.song;
        const artists = Array.isArray(s.artists)
            ? s.artists.map((a) => a.name).filter(Boolean).join(' / ')
            : Array.isArray(s.ar)
                ? s.ar.map((a) => a.name).filter(Boolean).join(' / ')
                : '';
        return {
            id: String(s.id),
            source: 'netease',
            title: String(s.name || ''),
            artists,
            album: String(s.album?.name || s.al?.name || ''),
            coverUrl: s.album?.picUrl || s.al?.picUrl || '',
            durationMs: Number(s.duration || s.dt || 0),
            startTimeMs: Number(item.startTime || 0),
            confidence: typeof item.score === 'number' ? item.score : undefined,
        };
    });
}
async function queryNeteaseMatch(fingerprint, formDuration) {
    const sessionId = node_crypto_1.default.randomUUID();
    const form = new URLSearchParams({
        sessionId,
        algorithmCode: 'shazam_v2',
        duration: String(formDuration),
        rawdata: fingerprint,
        times: '2',
        decrypt: '1',
    });
    const resp = await fetch(NETEASE_AFP_URL, {
        method: 'POST',
        headers: {
            accept: '*/*',
            'accept-language': 'zh-CN,zh-TW;q=0.9,zh;q=0.8',
            'cache-control': 'no-cache',
            'content-type': 'application/x-www-form-urlencoded; charset=UTF-8',
            pragma: 'no-cache',
            'sec-ch-ua-platform': '"Windows"',
            'sec-fetch-dest': 'empty',
            'sec-fetch-mode': 'cors',
            'sec-fetch-site': 'none',
        },
        body: form.toString(),
        signal: AbortSignal.timeout(12000),
    });
    if (!resp.ok) {
        return { hits: [], rawStatus: resp.status, errorMsg: `识曲请求失败：HTTP ${resp.status}` };
    }
    const json = await resp.json().catch(() => null);
    return { hits: parseNeteaseHits(json), rawStatus: json?.code };
}
async function recognizeAudioPCM8k(pcm8k, _durationSec) {
    if (pcm8k.length < exports.FINGERPRINT_RATE * 1.5) {
        return { hits: [], message: '录音时长不足，请至少采集 2 秒以上的清晰声音' };
    }
    // Primary: full adaptive clip (up to 15-16s supported natively by NetEase!)
    const full = encodeAdaptiveNeteaseFingerprint(pcm8k);
    const primary = await queryNeteaseMatch(full.fingerprint, full.formDuration);
    if (primary.hits.length > 0) {
        return { hits: primary.hits, rawStatus: primary.rawStatus };
    }
    // Secondary fallback for long clips (>= 9s): try the latest 6s window (often hits chorus/vocals after an intro!)
    const totalSec = pcm8k.length / exports.FINGERPRINT_RATE;
    if (totalSec >= 9) {
        const tail6s = pcm8k.subarray(pcm8k.length - exports.FINGERPRINT_RATE * 6);
        const tailFp = encodeAdaptiveNeteaseFingerprint(tail6s);
        const secondary = await queryNeteaseMatch(tailFp.fingerprint, tailFp.formDuration);
        if (secondary.hits.length > 0) {
            return { hits: secondary.hits, rawStatus: secondary.rawStatus };
        }
    }
    return {
        hits: [],
        rawStatus: primary.rawStatus,
        message: primary.errorMsg || '暂未匹配到此片段，可适当调大播放音量后重试，或在下方输入歌词搜索',
    };
}
