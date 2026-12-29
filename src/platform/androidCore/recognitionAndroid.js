// SPDX-License-Identifier: AGPL-3.0-or-later
// Pure-JS NetEase Cloud Music audio fingerprint recognizer for Android WebView
// (ports dist-electron/recognition.js using CompressionStream + crypto-js + nativeHttp).
import CryptoJS from 'crypto-js';
import { nativeHttp } from './httpClient.js';

const NETEASE_AFP_URL = 'https://interface.music.163.com/api/music/audio/match';
const NETEASE_AFP_AES_KEY = CryptoJS.enc.Utf8.parse('4B97221F27F02907');
const VER_STR = 'hyai_1.2.0_client_1.0.0';
const FINGERPRINT_RATE = 8000;
const FFT_LEN = 2048;
const HOP_LEN = 160;
const SPEC_BINS = 1025;
const FREQ_LO_BIN = 25;
const FREQ_HI_BIN = 1024;
const BAND_BINS = FREQ_HI_BIN - FREQ_LO_BIN;
const NMS_FREQ_RAD = 30;
const NMS_TIME_RAD = 8;
const FILTER_FREQ = 10;
const FILTER_TIME = 5;
const ADAPTIVE_BUCKETS = [2, 3, 4, 6, 9, 12, 15];

const _f32Buf = new ArrayBuffer(4);
const _f32View = new Float32Array(_f32Buf);
const _u32View = new Uint32Array(_f32Buf);
const _i32View = new Int32Array(_f32Buf);
const f32 = Math.fround;

function float32Bits(v) { _f32View[0] = v; return _u32View[0]; }
function float32FromBits(bits) { _u32View[0] = bits >>> 0; return _f32View[0]; }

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
  const ixSigned = _i32View[0];
  let k = -127;
  if (ix < 0x00800000 || ixSigned < 0) {
    if (((ix << 1) >>> 0) === 0) return -Infinity;
    if (ixSigned < 0) return NaN;
    k = -152;
    x = f32(x * 33554432);
    ix = float32Bits(x);
  } else if (ix > 0x7f7fffff) return x;
  else if (ix === 0x3f800000) return 0;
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

class KissFFT2048 {
  constructor() {
    this.factors = [];
    this.twRe = new Float32Array(FFT_LEN);
    this.twIm = new Float32Array(FFT_LEN);
    let n = FFT_LEN;
    let p = 4;
    const floorSqrt = Math.floor(Math.sqrt(n));
    while (true) {
      while (n % p !== 0) {
        if (p === 4) p = 2;
        else if (p === 2) p = 3;
        else p += 2;
        if (p > floorSqrt) p = n;
      }
      n = Math.floor(n / p);
      this.factors.push(p, n);
      if (n <= 1) break;
    }
    const s = (2 * Math.PI) / FFT_LEN;
    for (let i = 0; i < FFT_LEN; i += 1) {
      const ang = -s * i;
      this.twRe[i] = f32(Math.cos(ang));
      this.twIm[i] = f32(Math.sin(ang));
    }
  }
  exec(outRe, outIm, inRe, inIm) { this.work(outRe, outIm, 0, inRe, inIm, 0, 1, 1, 0); }
  work(outRe, outIm, outOff, inRe, inIm, inOff, fstride, inStride, facIdx) {
    const p = this.factors[facIdx];
    const m = this.factors[facIdx + 1];
    if (m === 1) {
      let fi = inOff;
      const step = fstride * inStride;
      for (let j = 0; j < p; j += 1) {
        outRe[outOff + j] = inRe[fi];
        outIm[outOff + j] = inIm[fi];
        fi += step;
      }
    } else {
      let fi = inOff;
      const step = fstride * inStride;
      for (let j = 0; j < p; j += 1) {
        this.work(outRe, outIm, outOff + j * m, inRe, inIm, fi, fstride * p, inStride, facIdx + 2);
        fi += step;
      }
    }
    if (p === 2) this.bfly2(outRe, outIm, outOff, fstride, m);
    else this.bfly4(outRe, outIm, outOff, fstride, m);
  }
  bfly2(re, im, off, fstride, m) {
    let tw = 0;
    for (let i = 0; i < m; i += 1) {
      const idx0 = off + i;
      const idx1 = idx0 + m;
      const ar = re[idx1]; const ai = im[idx1];
      const br = this.twRe[tw]; const bi = this.twIm[tw];
      const tr = f32(f32(ar * br) - f32(ai * bi));
      const ti = f32(f32(ar * bi) + f32(ai * br));
      tw += fstride;
      const r0 = re[idx0]; const i0 = im[idx0];
      re[idx1] = f32(r0 - tr); im[idx1] = f32(i0 - ti);
      re[idx0] = f32(r0 + tr); im[idx0] = f32(i0 + ti);
    }
  }
  bfly4(re, im, off, fstride, m) {
    let tw1 = 0; let tw2 = 0; let tw3 = 0;
    const m2 = 2 * m; const m3 = 3 * m;
    for (let i = 0; i < m; i += 1) {
      const i0 = off + i; const i1 = i0 + m; const i2 = i0 + m2; const i3 = i0 + m3;
      const s0r = f32(f32(re[i1] * this.twRe[tw1]) - f32(im[i1] * this.twIm[tw1]));
      const s0i = f32(f32(re[i1] * this.twIm[tw1]) + f32(im[i1] * this.twRe[tw1]));
      const s1r = f32(f32(re[i2] * this.twRe[tw2]) - f32(im[i2] * this.twIm[tw2]));
      const s1i = f32(f32(re[i2] * this.twIm[tw2]) + f32(im[i2] * this.twRe[tw2]));
      const s2r = f32(f32(re[i3] * this.twRe[tw3]) - f32(im[i3] * this.twIm[tw3]));
      const s2i = f32(f32(re[i3] * this.twIm[tw3]) + f32(im[i3] * this.twRe[tw3]));
      const r0 = re[i0]; const im0 = im[i0];
      const s5r = f32(r0 - s1r); const s5i = f32(im0 - s1i);
      const a0r = f32(r0 + s1r); const a0i = f32(im0 + s1i);
      const s3r = f32(s0r + s2r); const s3i = f32(s0i + s2i);
      const s4r = f32(s0r - s2r); const s4i = f32(s0i - s2i);
      re[i2] = f32(a0r - s3r); im[i2] = f32(a0i - s3i);
      tw1 += fstride; tw2 += fstride * 2; tw3 += fstride * 3;
      re[i0] = f32(a0r + s3r); im[i0] = f32(a0i + s3i);
      re[i1] = f32(s5r + s4i); im[i1] = f32(s5i - s4r);
      re[i3] = f32(s5r - s4i); im[i3] = f32(s5i + s4r);
    }
  }
}

let cachedFft = null;
let cachedHamming = null;
function getFft() {
  if (!cachedFft) cachedFft = new KissFFT2048();
  if (!cachedHamming) {
    cachedHamming = new Float32Array(FFT_LEN);
    for (let i = 0; i < FFT_LEN; i += 1) {
      cachedHamming[i] = f32(0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (FFT_LEN - 1)));
    }
  }
  return { fft: cachedFft, hamming: cachedHamming };
}

function chooseAdaptiveLength(sec) {
  let best = 0;
  let bestDiff = Infinity;
  for (const b of ADAPTIVE_BUCKETS) {
    const d = Math.abs(b - sec);
    if (d <= 1.0 && d <= bestDiff) { best = b; bestDiff = d; }
  }
  if (best) return { used: sec, formDuration: best };
  if (sec > 16.0) return { used: 16.0, formDuration: 15 };
  let lowerF = 0; let upperF = 0; let lowerT = 0; let upperT = 0;
  for (const b of ADAPTIVE_BUCKETS) {
    if (b + 1.0 < sec) { lowerF = b; lowerT = b + 1.0; }
    if (b - 1.0 > sec && !upperF) { upperF = b; upperT = b - 1.0; }
  }
  if (!lowerF || !upperF) return { used: Math.min(16.0, sec), formDuration: 15 };
  return (upperT - sec <= sec - lowerT) ? { used: upperT, formDuration: upperF } : { used: lowerT, formDuration: lowerF };
}

function buildPlaintextFingerprint(pcm8k) {
  const { fft, hamming } = getFft();
  const frames = 1 + Math.floor((pcm8k.length - FFT_LEN) / HOP_LEN);
  const spec = new Float32Array(frames * SPEC_BINS);
  const inRe = new Float32Array(FFT_LEN);
  const inIm = new Float32Array(FFT_LEN);
  const outRe = new Float32Array(FFT_LEN);
  const outIm = new Float32Array(FFT_LEN);
  for (let f = 0; f < frames; f += 1) {
    const base = f * HOP_LEN;
    for (let i = 0; i < FFT_LEN; i += 1) {
      inRe[i] = f32(pcm8k[base + i] * hamming[i]);
      inIm[i] = 0;
    }
    fft.exec(outRe, outIm, inRe, inIm);
    const rowOff = f * SPEC_BINS;
    for (let b = 0; b < SPEC_BINS; b += 1) {
      const r = outRe[b]; const im = outIm[b];
      spec[rowOff + b] = f32(f32(r * r) + f32(im * im));
    }
  }
  const total = BAND_BINS * frames;
  const mat = new Float32Array(total);
  let idx = 0;
  for (let b = 0; b < BAND_BINS; b += 1) {
    const off = b + FREQ_LO_BIN;
    for (let f = 0; f < frames; f += 1) mat[idx++] = f32(Math.sqrt(spec[f * SPEC_BINS + off]));
  }
  const eps = f32(1.119209287026024e-6);
  let sum64 = 0;
  for (let i = 0; i < total; i += 1) {
    const l = logf32(mat[i] < eps ? eps : mat[i]);
    mat[i] = l;
    sum64 += l;
  }
  const mean = f32(sum64 / total);
  for (let i = 0; i < total; i += 1) mat[i] = f32(mat[i] - mean);

  const rawPeaks = [];
  for (let b = 0; b < BAND_BINS; b += 1) {
    const b0 = Math.max(0, b - 1); const b1 = Math.min(BAND_BINS, b + 2);
    const row = b * frames;
    for (let f = 0; f < frames;) {
      const c = mat[row + f];
      const f0 = Math.max(0, f - 1); const f1 = Math.min(frames, f + 2);
      let beaten = false;
      for (let bb = b0; bb < b1 && !beaten; bb += 1) {
        const r = bb * frames;
        for (let ff = f0; ff < f1; ff += 1) { if (mat[r + ff] > c) { beaten = true; break; } }
      }
      if (!beaten) { rawPeaks.push({ bin: b, frame: f, val: c }); f += 2; }
      else f += 1;
    }
  }
  const filtered = rawPeaks.filter((p) => {
    if (p.val <= 0) return false;
    const b0 = Math.max(0, p.bin - FILTER_FREQ); const b1 = Math.min(BAND_BINS, p.bin + FILTER_FREQ + 1);
    const f0 = Math.max(0, p.frame - FILTER_TIME); const f1 = Math.min(frames, p.frame + FILTER_TIME + 1);
    let s = f32(0); let cnt = 0;
    for (let bb = b0; bb < b1; bb += 1) {
      const r = bb * frames;
      for (let ff = f0; ff < f1; ff += 1) { s = f32(s + mat[r + ff]); cnt += 1; }
    }
    const m = f32(s / f32(cnt));
    return m > 2 || f32(p.val - m) > 1;
  });
  const peaks = filtered.filter((p) => {
    const b0 = Math.max(0, p.bin - NMS_FREQ_RAD); const b1 = Math.min(BAND_BINS, p.bin + NMS_FREQ_RAD + 1);
    const f0 = Math.max(0, p.frame - NMS_TIME_RAD); const f1 = Math.min(frames, p.frame + NMS_TIME_RAD + 1);
    for (let bb = b0; bb < b1; bb += 1) {
      const r = bb * frames;
      for (let ff = f0; ff < f1; ff += 1) { if (mat[r + ff] > p.val) return false; }
    }
    return true;
  }).map((p) => ({ bin: p.bin + FREQ_LO_BIN, frame: p.frame, val: p.val }))
    .sort((a, b) => (a.frame !== b.frame ? a.frame - b.frame : a.bin - b.bin));

  const enc = new TextEncoder();
  const verBytes = enc.encode(VER_STR);
  const fpverBytes = enc.encode('FPVER');
  const peakBytes = enc.encode('Peak');
  const totalLen = 4 + verBytes.length + 4 + 4 + 4 + fpverBytes.length + 4 + verBytes.length + peakBytes.length + 4 + peaks.length * 12;
  const buf = new ArrayBuffer(totalLen);
  const dv = new DataView(buf);
  const u8 = new Uint8Array(buf);
  let off = 0;
  dv.setUint32(off, verBytes.length, true); off += 4;
  u8.set(verBytes, off); off += verBytes.length;
  dv.setUint32(off, 0, true); off += 4;
  dv.setFloat32(off, 0, true); off += 4;
  dv.setFloat32(off, f32(pcm8k.length / FINGERPRINT_RATE), true); off += 4;
  u8.set(fpverBytes, off); off += fpverBytes.length;
  dv.setUint32(off, verBytes.length, true); off += 4;
  u8.set(verBytes, off); off += verBytes.length;
  u8.set(peakBytes, off); off += peakBytes.length;
  dv.setUint32(off, peaks.length, true); off += 4;
  for (const pk of peaks) {
    dv.setUint32(off, pk.bin >>> 0, true); off += 4;
    dv.setUint32(off, pk.frame >>> 0, true); off += 4;
    dv.setFloat32(off, pk.val, true); off += 4;
  }
  return u8;
}

async function deflateBytes(u8) {
  if (typeof CompressionStream === 'undefined') {
    throw new Error('当前系统 WebView 版本过低，暂不支持音频指纹压缩');
  }
  const cs = new CompressionStream('deflate');
  const writer = cs.writable.getWriter();
  writer.write(u8);
  writer.close();
  const ab = await new Response(cs.readable).arrayBuffer();
  return new Uint8Array(ab);
}

function bytesToWordArray(u8) {
  const words = [];
  for (let i = 0; i < u8.length; i += 4) {
    words.push(((u8[i] || 0) << 24) | ((u8[i + 1] || 0) << 16) | ((u8[i + 2] || 0) << 8) | (u8[i + 3] || 0));
  }
  return CryptoJS.lib.WordArray.create(words, u8.length);
}

function makeUuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : ((r & 0x3) | 0x8)).toString(16);
  });
}

function parseNeteaseHits(json) {
  const resultList = json?.data?.result || json?.result || [];
  if (!Array.isArray(resultList)) return [];
  return resultList
    .filter((item) => item?.song?.id)
    .map((item) => {
      const s = item.song;
      const artists = Array.isArray(s.artists)
        ? s.artists.map((a) => a.name).filter(Boolean).join(' / ')
        : Array.isArray(s.ar) ? s.ar.map((a) => a.name).filter(Boolean).join(' / ') : '';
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

export async function recognizeAudioPCM8kAndroid(pcmArray) {
  const pcm8k = pcmArray instanceof Float32Array ? pcmArray : new Float32Array(pcmArray || []);
  if (pcm8k.length < FINGERPRINT_RATE * 1.5) {
    return { ok: false, hits: [], matches: [], message: '录音时长不足，请至少采集 2 秒以上的清晰声音' };
  }
  const runOnce = async (clip) => {
    const { used, formDuration } = chooseAdaptiveLength(clip.length / FINGERPRINT_RATE);
    const n = Math.round(used * FINGERPRINT_RATE);
    const sliced = n < clip.length ? clip.subarray(0, n) : (() => { const b = new Float32Array(n); b.set(clip, 0); return b; })();
    const plain = buildPlaintextFingerprint(sliced);
    const deflated = await deflateBytes(plain);
    const encrypted = CryptoJS.AES.encrypt(bytesToWordArray(deflated), NETEASE_AFP_AES_KEY, {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.Pkcs7,
    });
    const fp = encrypted.toString();
    const form = new URLSearchParams({
      sessionId: makeUuid(),
      algorithmCode: 'shazam_v2',
      duration: String(formDuration),
      rawdata: fp,
      times: '2',
      decrypt: '1',
    });
    const resp = await nativeHttp({
      url: NETEASE_AFP_URL,
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body: form.toString(),
      timeoutMs: 12000,
    });
    if (resp.status < 200 || resp.status >= 300) {
      return { hits: [], error: `识曲请求失败：HTTP ${resp.status}` };
    }
    const json = JSON.parse(resp.body || '{}');
    return { hits: parseNeteaseHits(json), rawStatus: json?.code };
  };

  try {
    const primary = await runOnce(pcm8k);
    if (primary.hits.length > 0) return { ok: true, hits: primary.hits, matches: primary.hits };
    if (pcm8k.length / FINGERPRINT_RATE >= 9) {
      const tail = pcm8k.subarray(pcm8k.length - FINGERPRINT_RATE * 6);
      const sec = await runOnce(tail);
      if (sec.hits.length > 0) return { ok: true, hits: sec.hits, matches: sec.hits };
    }
    return {
      ok: true,
      hits: [],
      matches: [],
      message: primary.error || '暂未匹配到此片段，可适当靠近扬声器或调大音量重试',
    };
  } catch (err) {
    const msg = err?.message || '听歌识曲失败';
    return { ok: false, hits: [], matches: [], message: msg, error: msg };
  }
}
