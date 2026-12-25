"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.computePartialFileHash = computePartialFileHash;
exports.inferQualityFromMeta = inferQualityFromMeta;
exports.readExternalSidecarLyrics = readExternalSidecarLyrics;
exports.readAudioMetadata = readAudioMetadata;
exports.writeAudioTagsAtomic = writeAudioTagsAtomic;
// SPDX-License-Identifier: AGPL-3.0-or-later
// Pure TypeScript Audio Metadata Reader, Quality Inspector, Partial File Hasher,
// Sidecar Lyrics Loader, and Atomic Verified Tag Writer (MP3 ID3v2.4, FLAC, M4A/MP4, OGG/WAV read).
const node_crypto_1 = __importDefault(require("node:crypto"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const PARTIAL_WINDOW = 65536;
function computePartialFileHash(filePath) {
    try {
        const st = node_fs_1.default.statSync(filePath);
        if (!st.isFile())
            return null;
        const size = st.size;
        const hash = node_crypto_1.default.createHash('sha256');
        hash.update(String(size) + ':');
        const fd = node_fs_1.default.openSync(filePath, 'r');
        try {
            const headLen = Math.min(size, PARTIAL_WINDOW);
            if (headLen > 0) {
                const head = Buffer.allocUnsafe(headLen);
                const r = node_fs_1.default.readSync(fd, head, 0, headLen, 0);
                hash.update(head.subarray(0, r));
            }
            if (size > PARTIAL_WINDOW) {
                const tailStart = Math.max(PARTIAL_WINDOW, size - PARTIAL_WINDOW);
                const tailLen = size - tailStart;
                const tail = Buffer.allocUnsafe(tailLen);
                const r = node_fs_1.default.readSync(fd, tail, 0, tailLen, tailStart);
                hash.update(tail.subarray(0, r));
            }
        }
        finally {
            node_fs_1.default.closeSync(fd);
        }
        return { size, mtimeMs: Math.round(st.mtimeMs), partialHash: hash.digest('hex') };
    }
    catch {
        return null;
    }
}
function inferQualityFromMeta(meta, ext = '') {
    const e = ext.toLowerCase().replace(/^\./, '');
    const codec = (meta.codec || e).toLowerCase();
    const bd = meta.bitDepth || 0;
    const sr = meta.sampleRate || 0;
    const br = meta.bitrateKbps || 0;
    if (codec === 'flac' || codec === 'alac' || codec === 'wav') {
        if (bd >= 24 || sr >= 88200) {
            return { quality: 'hires', qualityDisplay: `${codec.toUpperCase()} ${bd || 24}bit/${Math.round((sr || 96000) / 1000)}kHz` };
        }
        return { quality: 'lossless', qualityDisplay: `${codec.toUpperCase()}${bd ? ` ${bd}bit` : ''}` };
    }
    if (codec === 'mp3' || codec === 'm4a' || codec === 'aac' || codec === 'ogg' || codec === 'opus') {
        if (br >= 280)
            return { quality: 'exhigh', qualityDisplay: `${codec.toUpperCase()} ${br}k` };
        if (br >= 170)
            return { quality: 'higher', qualityDisplay: `${codec.toUpperCase()} ${br}k` };
        if (br > 0)
            return { quality: 'standard', qualityDisplay: `${codec.toUpperCase()} ${br}k` };
        return { quality: 'unknown', qualityDisplay: codec ? `${codec.toUpperCase()} 未知码率` : '未知音质' };
    }
    return { quality: 'unknown', qualityDisplay: '未知音质' };
}
function decodeSyncsafe(b0, b1, b2, b3) {
    return ((b0 & 0x7f) << 21) | ((b1 & 0x7f) << 14) | ((b2 & 0x7f) << 7) | (b3 & 0x7f);
}
function encodeSyncsafe(val) {
    return Buffer.from([(val >>> 21) & 0x7f, (val >>> 14) & 0x7f, (val >>> 7) & 0x7f, val & 0x7f]);
}
function decodeId3Text(encoding, buf) {
    if (buf.length === 0)
        return '';
    if (encoding === 0)
        return buf.toString('latin1').replace(/\0+$/, '');
    if (encoding === 3)
        return buf.toString('utf8').replace(/\0+$/, '');
    if (encoding === 1) {
        if (buf.length >= 2 && buf[0] === 0xfe && buf[1] === 0xff) {
            // UTF-16BE with BOM -> swap to LE
            const swapped = Buffer.allocUnsafe(buf.length - 2);
            for (let i = 2; i + 1 < buf.length; i += 2) {
                swapped[i - 2] = buf[i + 1];
                swapped[i - 1] = buf[i];
            }
            return swapped.toString('utf16le').replace(/\0+$/, '');
        }
        const start = buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe ? 2 : 0;
        return buf.subarray(start).toString('utf16le').replace(/\0+$/, '');
    }
    if (encoding === 2) {
        const swapped = Buffer.allocUnsafe(buf.length - (buf.length % 2));
        for (let i = 0; i + 1 < buf.length; i += 2) {
            swapped[i] = buf[i + 1];
            swapped[i + 1] = buf[i];
        }
        return swapped.toString('utf16le').replace(/\0+$/, '');
    }
    return buf.toString('utf8').replace(/\0+$/, '');
}
function indexOfTerminator(buf, start, encoding) {
    if (encoding === 1 || encoding === 2) {
        for (let i = start; i + 1 < buf.length; i += 2) {
            if (buf[i] === 0 && buf[i + 1] === 0)
                return i;
        }
        return -1;
    }
    return buf.indexOf(0, start);
}
function parseMp3(buf, totalFileSize) {
    const meta = { codec: 'mp3' };
    let audioStart = 0;
    if (buf.length >= 10 && buf.toString('ascii', 0, 3) === 'ID3') {
        const verMajor = buf[3];
        const tagSize = decodeSyncsafe(buf[6], buf[7], buf[8], buf[9]);
        audioStart = Math.min(buf.length, 10 + tagSize);
        let pos = 10;
        const flags = buf[5];
        if (flags & 0x40) {
            // Extended header
            if (pos + 4 <= audioStart) {
                const extSize = verMajor === 4 ? decodeSyncsafe(buf[pos], buf[pos + 1], buf[pos + 2], buf[pos + 3]) : buf.readUInt32BE(pos);
                pos += verMajor === 4 ? extSize : extSize + 4;
            }
        }
        while (pos + 10 <= audioStart) {
            const frameId = buf.toString('ascii', pos, pos + 4);
            if (!/^[A-Z0-9]{4}$/.test(frameId))
                break;
            const frameSize = verMajor === 4
                ? decodeSyncsafe(buf[pos + 4], buf[pos + 5], buf[pos + 6], buf[pos + 7])
                : buf.readUInt32BE(pos + 4);
            pos += 10;
            if (frameSize <= 0 || pos + frameSize > audioStart)
                break;
            const payload = buf.subarray(pos, pos + frameSize);
            pos += frameSize;
            const enc = payload[0];
            if (frameId === 'TIT2')
                meta.title = decodeId3Text(enc, payload.subarray(1)).trim() || meta.title;
            else if (frameId === 'TPE1')
                meta.artists = decodeId3Text(enc, payload.subarray(1)).trim() || meta.artists;
            else if (frameId === 'TALB')
                meta.album = decodeId3Text(enc, payload.subarray(1)).trim() || meta.album;
            else if (frameId === 'TYER' || frameId === 'TDRC')
                meta.year = decodeId3Text(enc, payload.subarray(1)).trim().slice(0, 4) || meta.year;
            else if (frameId === 'TRCK')
                meta.trackNumber = decodeId3Text(enc, payload.subarray(1)).trim() || meta.trackNumber;
            else if (frameId === 'TCOM')
                meta.composer = decodeId3Text(enc, payload.subarray(1)).trim() || meta.composer;
            else if (frameId === 'TEXT')
                meta.lyricist = decodeId3Text(enc, payload.subarray(1)).trim() || meta.lyricist;
            else if (frameId === 'TSRC')
                meta.isrc = decodeId3Text(enc, payload.subarray(1)).trim() || meta.isrc;
            else if (frameId === 'USLT' && payload.length > 4) {
                const term = indexOfTerminator(payload, 4, enc);
                const textOff = term >= 0 ? term + (enc === 1 || enc === 2 ? 2 : 1) : 4;
                const txt = decodeId3Text(enc, payload.subarray(textOff)).trim();
                if (txt) {
                    meta.lyricsText = txt;
                    meta.lyricsFormat = /\[\d{1,3}:\d{2}/.test(txt) ? 'lrc' : 'plain';
                }
            }
            else if (frameId === 'TXXX' && payload.length > 2) {
                const term = indexOfTerminator(payload, 1, enc);
                if (term > 1) {
                    const desc = decodeId3Text(enc, payload.subarray(1, term)).trim().toUpperCase();
                    const val = decodeId3Text(enc, payload.subarray(term + (enc === 1 || enc === 2 ? 2 : 1))).trim();
                    if (desc === 'ISRC' && !meta.isrc)
                        meta.isrc = val;
                    else if (desc === 'LYRICIST' && !meta.lyricist)
                        meta.lyricist = val;
                    else if (desc === 'CODA_LYRICS_TRANS' && val)
                        meta.lyricsTranslation = val;
                    else if (desc === 'CODA_LYRICS_ROMA' && val)
                        meta.lyricsRomanization = val;
                    else if (desc === 'CODA_LYRICS_WORD' && val) {
                        meta.lyricsText = val;
                        meta.lyricsFormat = val.includes('<tt') ? 'ttml' : 'yrc';
                    }
                }
            }
            else if (frameId === 'APIC' && payload.length > 8 && !meta.coverBytes) {
                const mimeEnd = payload.indexOf(0, 1);
                if (mimeEnd > 1) {
                    const mime = payload.toString('ascii', 1, mimeEnd) || 'image/jpeg';
                    const descStart = mimeEnd + 2; // skip null + picType
                    const descEnd = indexOfTerminator(payload, descStart, enc);
                    const dataStart = descEnd >= 0 ? descEnd + (enc === 1 || enc === 2 ? 2 : 1) : descStart;
                    if (dataStart < payload.length && payload.length - dataStart > 64) {
                        meta.coverMime = mime.includes('/') ? mime : 'image/jpeg';
                        meta.coverBytes = Buffer.from(payload.subarray(dataStart));
                    }
                }
            }
        }
    }
    // Probe first MPEG frame header for accurate bitrate, sampleRate & duration
    const MPEG1_L3_BITRATES = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
    const MPEG2_L3_BITRATES = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];
    const SR_MPEG1 = [44100, 48000, 32000, 0];
    const SR_MPEG2 = [22050, 24000, 16000, 0];
    const scanLimit = Math.min(buf.length - 4, audioStart + 32768);
    for (let i = audioStart; i < scanLimit; i++) {
        if (buf[i] === 0xff && (buf[i + 1] & 0xe0) === 0xe0) {
            const verBits = (buf[i + 1] >>> 3) & 0x03;
            const layerBits = (buf[i + 1] >>> 1) & 0x03;
            const brIdx = (buf[i + 2] >>> 4) & 0x0f;
            const srIdx = (buf[i + 2] >>> 2) & 0x03;
            if (verBits === 1 || layerBits !== 1 || brIdx === 0 || brIdx === 15 || srIdx === 3)
                continue;
            const isMpeg1 = verBits === 3;
            const br = isMpeg1 ? MPEG1_L3_BITRATES[brIdx] : MPEG2_L3_BITRATES[brIdx];
            const sr = isMpeg1 ? SR_MPEG1[srIdx] : SR_MPEG2[srIdx];
            if (br > 0 && sr > 0) {
                meta.bitrateKbps = br;
                meta.sampleRate = sr;
                meta.channels = ((buf[i + 3] >>> 6) & 0x03) === 3 ? 1 : 2;
                // Check Xing/Info VBR header for exact frame count
                const xingOff = i + 4 + (isMpeg1 ? (meta.channels === 1 ? 17 : 32) : meta.channels === 1 ? 9 : 17);
                if (xingOff + 12 <= buf.length) {
                    const tag = buf.toString('ascii', xingOff, xingOff + 4);
                    if (tag === 'Xing' || tag === 'Info') {
                        const xFlags = buf.readUInt32BE(xingOff + 4);
                        if (xFlags & 0x01) {
                            const frames = buf.readUInt32BE(xingOff + 8);
                            const samplesPerFrame = isMpeg1 ? 1152 : 576;
                            meta.durationMs = Math.round((frames * samplesPerFrame * 1000) / sr);
                        }
                    }
                }
                if (!meta.durationMs && totalFileSize > audioStart) {
                    const audioBytes = Math.max(0, totalFileSize - audioStart);
                    meta.durationMs = Math.round((audioBytes * 8) / br);
                }
                break;
            }
        }
    }
    return meta;
}
function parseFlac(buf) {
    const meta = { codec: 'flac' };
    if (buf.length < 42 || buf.toString('ascii', 0, 4) !== 'fLaC')
        return meta;
    let pos = 4;
    while (pos + 4 <= buf.length) {
        const header = buf[pos];
        const isLast = (header & 0x80) !== 0;
        const blockType = header & 0x7f;
        const blockLen = (buf[pos + 1] << 16) | (buf[pos + 2] << 8) | buf[pos + 3];
        pos += 4;
        if (pos + blockLen > buf.length)
            break;
        const block = buf.subarray(pos, pos + blockLen);
        pos += blockLen;
        if (blockType === 0 && block.length >= 18) {
            // STREAMINFO
            const sr = (block[10] << 12) | (block[11] << 4) | (block[12] >>> 4);
            const channels = ((block[12] >>> 1) & 0x07) + 1;
            const bps = (((block[12] & 0x01) << 4) | (block[13] >>> 4)) + 1;
            const totalSamplesHigh = block[13] & 0x0f;
            const totalSamplesLow = block.readUInt32BE(14);
            const totalSamples = totalSamplesHigh * 4294967296 + totalSamplesLow;
            meta.sampleRate = sr;
            meta.channels = channels;
            meta.bitDepth = bps;
            if (sr > 0 && totalSamples > 0)
                meta.durationMs = Math.round((totalSamples / sr) * 1000);
        }
        else if (blockType === 4 && block.length >= 8) {
            // VORBIS_COMMENT
            let vp = 0;
            const vendorLen = block.readUInt32LE(vp);
            vp += 4 + vendorLen;
            if (vp + 4 <= block.length) {
                const count = block.readUInt32LE(vp);
                vp += 4;
                for (let i = 0; i < count && vp + 4 <= block.length; i++) {
                    const len = block.readUInt32LE(vp);
                    vp += 4;
                    if (vp + len > block.length)
                        break;
                    const entry = block.toString('utf8', vp, vp + len);
                    vp += len;
                    const eq = entry.indexOf('=');
                    if (eq <= 0)
                        continue;
                    const k = entry.slice(0, eq).toUpperCase();
                    const v = entry.slice(eq + 1).trim();
                    if (!v)
                        continue;
                    if (k === 'TITLE')
                        meta.title = v;
                    else if (k === 'ARTIST')
                        meta.artists = meta.artists ? `${meta.artists} / ${v}` : v;
                    else if (k === 'ALBUM')
                        meta.album = v;
                    else if (k === 'DATE' || k === 'YEAR')
                        meta.year = v.slice(0, 4);
                    else if (k === 'TRACKNUMBER')
                        meta.trackNumber = v;
                    else if (k === 'COMPOSER')
                        meta.composer = v;
                    else if (k === 'LYRICIST')
                        meta.lyricist = v;
                    else if (k === 'ISRC')
                        meta.isrc = v;
                    else if (k === 'CODA_LYRICS_TRANS')
                        meta.lyricsTranslation = v;
                    else if (k === 'CODA_LYRICS_ROMA')
                        meta.lyricsRomanization = v;
                    else if (k === 'CODA_LYRICS_WORD') {
                        meta.lyricsText = v;
                        meta.lyricsFormat = v.includes('<tt') ? 'ttml' : 'yrc';
                    }
                    else if ((k === 'LYRICS' || k === 'UNSYNCEDLYRICS') && !meta.lyricsText) {
                        meta.lyricsText = v;
                        meta.lyricsFormat = /\[\d{1,3}:\d{2}/.test(v) ? 'lrc' : 'plain';
                    }
                }
            }
        }
        else if (blockType === 6 && block.length >= 32 && !meta.coverBytes) {
            // PICTURE
            let pp = 4;
            const mimeLen = block.readUInt32BE(pp);
            pp += 4;
            const mime = block.toString('ascii', pp, pp + mimeLen) || 'image/jpeg';
            pp += mimeLen;
            if (pp + 4 <= block.length) {
                const descLen = block.readUInt32BE(pp);
                pp += 4 + descLen + 16; // skip width, height, depth, colors
                if (pp + 4 <= block.length) {
                    const dataLen = block.readUInt32BE(pp);
                    pp += 4;
                    if (dataLen > 64 && pp + dataLen <= block.length) {
                        meta.coverMime = mime;
                        meta.coverBytes = Buffer.from(block.subarray(pp, pp + dataLen));
                    }
                }
            }
        }
        if (isLast)
            break;
    }
    return meta;
}
function findMp4Atoms(buf, start, end) {
    const atoms = [];
    let pos = start;
    while (pos + 8 <= end) {
        let size = buf.readUInt32BE(pos);
        const type = buf.toString('latin1', pos + 4, pos + 8);
        let hdr = 8;
        if (size === 1 && pos + 16 <= end) {
            const high = buf.readUInt32BE(pos + 8);
            const low = buf.readUInt32BE(pos + 12);
            size = high * 4294967296 + low;
            hdr = 16;
        }
        else if (size === 0) {
            size = end - pos;
        }
        if (size < hdr || pos + size > end)
            break;
        atoms.push({ type, start: pos, dataStart: pos + hdr, end: pos + size });
        pos += size;
    }
    return atoms;
}
function parseMp4(buf, totalFileSize) {
    const meta = { codec: 'm4a' };
    const top = findMp4Atoms(buf, 0, buf.length);
    const moov = top.find((a) => a.type === 'moov');
    if (!moov)
        return meta;
    const moovKids = findMp4Atoms(buf, moov.dataStart, moov.end);
    const mvhd = moovKids.find((a) => a.type === 'mvhd');
    if (mvhd && mvhd.end - mvhd.dataStart >= 24) {
        const ver = buf[mvhd.dataStart];
        if (ver === 0) {
            const timescale = buf.readUInt32BE(mvhd.dataStart + 12);
            const dur = buf.readUInt32BE(mvhd.dataStart + 16);
            if (timescale > 0 && dur > 0)
                meta.durationMs = Math.round((dur / timescale) * 1000);
        }
        else if (ver === 1 && mvhd.end - mvhd.dataStart >= 36) {
            const timescale = buf.readUInt32BE(mvhd.dataStart + 20);
            const durHi = buf.readUInt32BE(mvhd.dataStart + 24);
            const durLo = buf.readUInt32BE(mvhd.dataStart + 28);
            const dur = durHi * 4294967296 + durLo;
            if (timescale > 0 && dur > 0)
                meta.durationMs = Math.round((dur / timescale) * 1000);
        }
    }
    if (meta.durationMs && meta.durationMs > 0 && totalFileSize > 0) {
        meta.bitrateKbps = Math.round((totalFileSize * 8) / meta.durationMs);
    }
    // Inspect codec inside trak -> mdia -> minf -> stbl -> stsd
    for (const trak of moovKids.filter((a) => a.type === 'trak')) {
        const mdia = findMp4Atoms(buf, trak.dataStart, trak.end).find((a) => a.type === 'mdia');
        if (!mdia)
            continue;
        const minf = findMp4Atoms(buf, mdia.dataStart, mdia.end).find((a) => a.type === 'minf');
        if (!minf)
            continue;
        const stbl = findMp4Atoms(buf, minf.dataStart, minf.end).find((a) => a.type === 'stbl');
        if (!stbl)
            continue;
        const stsd = findMp4Atoms(buf, stbl.dataStart, stbl.end).find((a) => a.type === 'stsd');
        if (stsd && stsd.end - stsd.dataStart >= 24) {
            const entries = findMp4Atoms(buf, stsd.dataStart + 8, stsd.end);
            for (const e of entries) {
                if (e.type === 'alac') {
                    meta.codec = 'alac';
                    meta.bitDepth = 16;
                    if (e.end - e.dataStart >= 24) {
                        meta.channels = buf.readUInt16BE(e.dataStart + 16);
                        meta.bitDepth = buf.readUInt16BE(e.dataStart + 18) || 16;
                        meta.sampleRate = buf.readUInt16BE(e.dataStart + 24);
                    }
                }
                else if (e.type === 'mp4a') {
                    meta.codec = 'm4a';
                    if (e.end - e.dataStart >= 28) {
                        meta.channels = buf.readUInt16BE(e.dataStart + 16);
                        meta.sampleRate = buf.readUInt16BE(e.dataStart + 24);
                    }
                }
            }
        }
    }
    const udta = moovKids.find((a) => a.type === 'udta');
    if (!udta)
        return meta;
    const metaAtom = findMp4Atoms(buf, udta.dataStart, udta.end).find((a) => a.type === 'meta');
    if (!metaAtom || metaAtom.end - metaAtom.dataStart < 12)
        return meta;
    // `meta` is a FullBox (4-byte version+flags)
    const ilst = findMp4Atoms(buf, metaAtom.dataStart + 4, metaAtom.end).find((a) => a.type === 'ilst');
    if (!ilst)
        return meta;
    for (const item of findMp4Atoms(buf, ilst.dataStart, ilst.end)) {
        const children = findMp4Atoms(buf, item.dataStart, item.end);
        const dataAtom = children.find((c) => c.type === 'data');
        if (!dataAtom || dataAtom.end - dataAtom.dataStart < 8)
            continue;
        const dataType = buf.readUInt32BE(dataAtom.dataStart);
        const valBuf = buf.subarray(dataAtom.dataStart + 8, dataAtom.end);
        const str = valBuf.toString('utf8').trim();
        if (item.type === '\xA9nam')
            meta.title = str || meta.title;
        else if (item.type === '\xA9ART')
            meta.artists = str || meta.artists;
        else if (item.type === '\xA9alb')
            meta.album = str || meta.album;
        else if (item.type === '\xA9day')
            meta.year = str.slice(0, 4) || meta.year;
        else if (item.type === '\xA9wrt')
            meta.composer = str || meta.composer;
        else if (item.type === 'trkn' && valBuf.length >= 4) {
            const num = valBuf.readUInt16BE(2);
            if (num > 0)
                meta.trackNumber = String(num);
        }
        else if (item.type === '\xA9lyr' && str && !meta.lyricsText) {
            meta.lyricsText = str;
            meta.lyricsFormat = /\[\d{1,3}:\d{2}/.test(str) ? 'lrc' : 'plain';
        }
        else if (item.type === 'covr' && !meta.coverBytes && valBuf.length > 64) {
            meta.coverMime = dataType === 14 ? 'image/png' : 'image/jpeg';
            meta.coverBytes = Buffer.from(valBuf);
        }
        else if (item.type === '----') {
            const nameAtom = children.find((c) => c.type === 'name');
            if (nameAtom && nameAtom.end - nameAtom.dataStart > 4) {
                const key = buf.toString('utf8', nameAtom.dataStart + 4, nameAtom.end).trim().toUpperCase();
                if (key === 'ISRC' && str)
                    meta.isrc = str;
                else if (key === 'LYRICIST' && str)
                    meta.lyricist = str;
                else if (key === 'CODA_LYRICS_TRANS' && str)
                    meta.lyricsTranslation = str;
                else if (key === 'CODA_LYRICS_ROMA' && str)
                    meta.lyricsRomanization = str;
                else if (key === 'CODA_LYRICS_WORD' && str) {
                    meta.lyricsText = str;
                    meta.lyricsFormat = str.includes('<tt') ? 'ttml' : 'yrc';
                }
            }
        }
    }
    return meta;
}
function parseWav(buf) {
    const meta = { codec: 'wav' };
    if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE')
        return meta;
    let pos = 12;
    let byteRate = 0;
    let dataBytes = 0;
    while (pos + 8 <= buf.length) {
        const id = buf.toString('ascii', pos, pos + 4);
        const sz = buf.readUInt32LE(pos + 4);
        pos += 8;
        if (id === 'fmt ' && pos + 16 <= buf.length) {
            meta.channels = buf.readUInt16LE(pos + 2);
            meta.sampleRate = buf.readUInt32LE(pos + 4);
            byteRate = buf.readUInt32LE(pos + 8);
            meta.bitDepth = buf.readUInt16LE(pos + 14);
        }
        else if (id === 'data') {
            dataBytes = sz;
        }
        else if ((id === 'id3 ' || id === 'ID3 ') && pos + sz <= buf.length) {
            const inner = parseMp3(buf.subarray(pos, pos + sz), sz);
            Object.assign(meta, { ...inner, codec: 'wav' });
        }
        pos += sz + (sz % 2);
    }
    if (byteRate > 0 && dataBytes > 0)
        meta.durationMs = Math.round((dataBytes / byteRate) * 1000);
    return meta;
}
function readExternalSidecarLyrics(audioPath) {
    try {
        const dir = node_path_1.default.dirname(audioPath);
        const base = node_path_1.default.basename(audioPath, node_path_1.default.extname(audioPath));
        const ttmlPath = node_path_1.default.join(dir, base + '.ttml');
        if (node_fs_1.default.existsSync(ttmlPath)) {
            const text = node_fs_1.default.readFileSync(ttmlPath, 'utf8').trim();
            if (text.includes('<tt'))
                return { ttml: text, source: '外部 TTML 歌词', path: ttmlPath };
        }
        const lrcPath = node_path_1.default.join(dir, base + '.lrc');
        if (node_fs_1.default.existsSync(lrcPath)) {
            const text = node_fs_1.default.readFileSync(lrcPath, 'utf8').trim();
            if (text)
                return { lrc: text, source: '外部 LRC 歌词', path: lrcPath };
        }
    }
    catch { /* ignore */ }
    return null;
}
function readAudioMetadata(filePath) {
    const ext = node_path_1.default.extname(filePath).toLowerCase();
    try {
        const st = node_fs_1.default.statSync(filePath);
        if (!st.isFile() || st.size < 16)
            return inferQualityFromMeta({}, ext);
        // Read header/container safely: up to 16MB for MP4 (moov may sit at end) or first 8MB for FLAC/MP3
        let buf;
        if (ext === '.m4a' || ext === '.mp4') {
            if (st.size <= 32 * 1024 * 1024) {
                buf = node_fs_1.default.readFileSync(filePath);
            }
            else {
                // Read head + tail if > 32MB
                const fd = node_fs_1.default.openSync(filePath, 'r');
                try {
                    const head = Buffer.allocUnsafe(2 * 1024 * 1024);
                    node_fs_1.default.readSync(fd, head, 0, head.length, 0);
                    buf = head;
                }
                finally {
                    node_fs_1.default.closeSync(fd);
                }
            }
        }
        else {
            const readLen = Math.min(st.size, 8 * 1024 * 1024);
            const fd = node_fs_1.default.openSync(filePath, 'r');
            try {
                buf = Buffer.allocUnsafe(readLen);
                node_fs_1.default.readSync(fd, buf, 0, readLen, 0);
            }
            finally {
                node_fs_1.default.closeSync(fd);
            }
        }
        let meta = { codec: ext.replace(/^\./, '') };
        if (ext === '.mp3' || buf.toString('ascii', 0, 3) === 'ID3') {
            meta = parseMp3(buf, st.size);
        }
        else if (ext === '.flac' || buf.toString('ascii', 0, 4) === 'fLaC') {
            meta = parseFlac(buf);
        }
        else if (ext === '.m4a' || ext === '.mp4' || (buf.length >= 8 && buf.toString('ascii', 4, 8) === 'ftyp')) {
            meta = parseMp4(buf, st.size);
        }
        else if (ext === '.wav') {
            meta = parseWav(buf);
        }
        else if (ext === '.ogg' || ext === '.opus') {
            meta.codec = ext.replace(/^\./, '');
        }
        else if (ext === '.aac') {
            meta.codec = 'aac';
        }
        const q = inferQualityFromMeta(meta, ext);
        meta.quality = q.quality;
        meta.qualityDisplay = q.qualityDisplay;
        return meta;
    }
    catch {
        const q = inferQualityFromMeta({}, ext);
        return { codec: ext.replace(/^\./, ''), ...q };
    }
}
// ---------------------------------------------------------------------------
// Atomic Verified Tag Writers (H1): MP3 (ID3v2.4), FLAC, M4A/MP4, + Sidecar fallback
// ---------------------------------------------------------------------------
function makeId3v24Frame(id, body) {
    const hdr = Buffer.alloc(10);
    hdr.write(id, 0, 4, 'ascii');
    encodeSyncsafe(body.length).copy(hdr, 4);
    return Buffer.concat([hdr, body]);
}
function makeId3TextFrame(id, value) {
    return makeId3v24Frame(id, Buffer.concat([Buffer.from([3]), Buffer.from(value, 'utf8')]));
}
function makeId3TxxxFrame(desc, value) {
    return makeId3v24Frame('TXXX', Buffer.concat([Buffer.from([3]), Buffer.from(desc, 'utf8'), Buffer.from([0]), Buffer.from(value, 'utf8')]));
}
function buildMp3WithTags(raw, input) {
    let audioStart = 0;
    if (raw.length >= 10 && raw.toString('ascii', 0, 3) === 'ID3') {
        const existingSize = decodeSyncsafe(raw[6], raw[7], raw[8], raw[9]);
        audioStart = Math.min(raw.length, 10 + existingSize);
    }
    const frames = [];
    if (input.title)
        frames.push(makeId3TextFrame('TIT2', input.title));
    if (input.artists)
        frames.push(makeId3TextFrame('TPE1', input.artists));
    if (input.album)
        frames.push(makeId3TextFrame('TALB', input.album));
    if (input.year)
        frames.push(makeId3TextFrame('TDRC', input.year));
    if (input.trackNumber)
        frames.push(makeId3TextFrame('TRCK', input.trackNumber));
    if (input.composer)
        frames.push(makeId3TextFrame('TCOM', input.composer));
    if (input.lyricist)
        frames.push(makeId3TextFrame('TEXT', input.lyricist));
    if (input.isrc)
        frames.push(makeId3TextFrame('TSRC', input.isrc));
    if (input.lyricsLrc) {
        frames.push(makeId3v24Frame('USLT', Buffer.concat([Buffer.from([3]), Buffer.from('und', 'ascii'), Buffer.from([0]), Buffer.from(input.lyricsLrc, 'utf8')])));
    }
    if (input.lyricsWordTimed)
        frames.push(makeId3TxxxFrame('CODA_LYRICS_WORD', input.lyricsWordTimed));
    if (input.lyricsTranslation)
        frames.push(makeId3TxxxFrame('CODA_LYRICS_TRANS', input.lyricsTranslation));
    if (input.lyricsRomanization)
        frames.push(makeId3TxxxFrame('CODA_LYRICS_ROMA', input.lyricsRomanization));
    if (input.coverBytes && input.coverBytes.length > 64) {
        const mime = input.coverMime || 'image/jpeg';
        frames.push(makeId3v24Frame('APIC', Buffer.concat([
            Buffer.from([3]),
            Buffer.from(mime, 'ascii'),
            Buffer.from([0, 3, 0]), // null + Front Cover (3) + empty UTF-8 description null
            input.coverBytes,
        ])));
    }
    const body = Buffer.concat(frames);
    const header = Buffer.alloc(10);
    header.write('ID3', 0, 3, 'ascii');
    header[3] = 4; // ID3v2.4
    header[4] = 0;
    header[5] = 0;
    encodeSyncsafe(body.length).copy(header, 6);
    return Buffer.concat([header, body, raw.subarray(audioStart)]);
}
function makeFlacBlock(type, isLast, payload) {
    const hdr = Buffer.alloc(4);
    hdr[0] = (isLast ? 0x80 : 0) | (type & 0x7f);
    hdr[1] = (payload.length >>> 16) & 0xff;
    hdr[2] = (payload.length >>> 8) & 0xff;
    hdr[3] = payload.length & 0xff;
    return Buffer.concat([hdr, payload]);
}
function buildFlacWithTags(raw, input) {
    if (raw.length < 42 || raw.toString('ascii', 0, 4) !== 'fLaC') {
        throw new Error('无效的 FLAC 文件头');
    }
    const keptBlocks = [];
    let pos = 4;
    while (pos + 4 <= raw.length) {
        const hdr = raw[pos];
        const isLast = (hdr & 0x80) !== 0;
        const type = hdr & 0x7f;
        const len = (raw[pos + 1] << 16) | (raw[pos + 2] << 8) | raw[pos + 3];
        pos += 4;
        if (pos + len > raw.length)
            throw new Error('FLAC 元数据块损坏');
        const payload = raw.subarray(pos, pos + len);
        pos += len;
        // Drop old Vorbis Comment (4), Padding (1), and Picture (6 if replacing cover)
        if (type === 4 || type === 1) {
            // replaced below
        }
        else if (type === 6 && input.coverBytes && input.coverBytes.length > 64) {
            // replaced below
        }
        else {
            keptBlocks.push({ type, payload });
        }
        if (isLast)
            break;
    }
    const audioFrames = raw.subarray(pos);
    // Build Vorbis Comment block
    const comments = [];
    const addC = (k, v) => {
        if (v && v.trim())
            comments.push(`${k}=${v.trim()}`);
    };
    addC('TITLE', input.title);
    addC('ARTIST', input.artists);
    addC('ALBUM', input.album);
    addC('DATE', input.year);
    addC('TRACKNUMBER', input.trackNumber);
    addC('COMPOSER', input.composer);
    addC('LYRICIST', input.lyricist);
    addC('ISRC', input.isrc);
    addC('LYRICS', input.lyricsLrc);
    addC('CODA_LYRICS_WORD', input.lyricsWordTimed);
    addC('CODA_LYRICS_TRANS', input.lyricsTranslation);
    addC('CODA_LYRICS_ROMA', input.lyricsRomanization);
    const vendor = Buffer.from('Coda Studio Windows', 'utf8');
    const vcParts = [Buffer.alloc(4), vendor, Buffer.alloc(4)];
    vcParts[0].writeUInt32LE(vendor.length, 0);
    vcParts[2].writeUInt32LE(comments.length, 0);
    for (const c of comments) {
        const cb = Buffer.from(c, 'utf8');
        const lb = Buffer.alloc(4);
        lb.writeUInt32LE(cb.length, 0);
        vcParts.push(lb, cb);
    }
    keptBlocks.push({ type: 4, payload: Buffer.concat(vcParts) });
    if (input.coverBytes && input.coverBytes.length > 64) {
        const mime = Buffer.from(input.coverMime || 'image/jpeg', 'ascii');
        const picHdr = Buffer.alloc(4 + 4 + mime.length + 4 + 16 + 4);
        let p = 0;
        picHdr.writeUInt32BE(3, p);
        p += 4; // Front cover
        picHdr.writeUInt32BE(mime.length, p);
        p += 4;
        mime.copy(picHdr, p);
        p += mime.length;
        picHdr.writeUInt32BE(0, p);
        p += 4; // empty description
        p += 16; // dimensions zeroed (allowed by FLAC spec)
        picHdr.writeUInt32BE(input.coverBytes.length, p);
        keptBlocks.push({ type: 6, payload: Buffer.concat([picHdr, input.coverBytes]) });
    }
    const out = [Buffer.from('fLaC', 'ascii')];
    for (let i = 0; i < keptBlocks.length; i++) {
        out.push(makeFlacBlock(keptBlocks[i].type, i === keptBlocks.length - 1, keptBlocks[i].payload));
    }
    out.push(audioFrames);
    return Buffer.concat(out);
}
function makeMp4Atom(type, body) {
    const hdr = Buffer.alloc(8);
    hdr.writeUInt32BE(8 + body.length, 0);
    hdr.write(type, 4, 4, 'latin1');
    return Buffer.concat([hdr, body]);
}
function makeMp4DataAtom(typeCode, data) {
    const hdr = Buffer.alloc(8);
    hdr.writeUInt32BE(typeCode, 0);
    return makeMp4Atom('data', Buffer.concat([hdr, data]));
}
function makeMp4Freeform(name, value) {
    const mean = makeMp4Atom('mean', Buffer.concat([Buffer.alloc(4), Buffer.from('com.apple.iTunes', 'ascii')]));
    const nameA = makeMp4Atom('name', Buffer.concat([Buffer.alloc(4), Buffer.from(name, 'ascii')]));
    const dataA = makeMp4DataAtom(1, Buffer.from(value, 'utf8'));
    return makeMp4Atom('----', Buffer.concat([mean, nameA, dataA]));
}
function adjustMp4Offsets(buf, start, end, delta, threshold) {
    const containers = new Set(['moov', 'trak', 'mdia', 'minf', 'stbl']);
    for (const atom of findMp4Atoms(buf, start, end)) {
        if (containers.has(atom.type)) {
            adjustMp4Offsets(buf, atom.dataStart, atom.end, delta, threshold);
        }
        else if (atom.type === 'stco' && atom.end - atom.dataStart >= 8) {
            const count = buf.readUInt32BE(atom.dataStart + 4);
            for (let i = 0; i < count; i++) {
                const offPos = atom.dataStart + 8 + i * 4;
                if (offPos + 4 > atom.end)
                    break;
                const val = buf.readUInt32BE(offPos);
                if (val >= threshold)
                    buf.writeUInt32BE(val + delta, offPos);
            }
        }
        else if (atom.type === 'co64' && atom.end - atom.dataStart >= 8) {
            const count = buf.readUInt32BE(atom.dataStart + 4);
            for (let i = 0; i < count; i++) {
                const offPos = atom.dataStart + 8 + i * 8;
                if (offPos + 8 > atom.end)
                    break;
                const val = buf.readBigUInt64BE(offPos);
                if (val >= BigInt(threshold))
                    buf.writeBigUInt64BE(val + BigInt(delta), offPos);
            }
        }
    }
}
function buildMp4WithTags(raw, input) {
    const top = findMp4Atoms(raw, 0, raw.length);
    const moov = top.find((a) => a.type === 'moov');
    if (!moov)
        throw new Error('无效的 MP4/M4A 结构（缺少 moov）');
    const ilstEntries = [];
    if (input.title)
        ilstEntries.push(makeMp4Atom('\xA9nam', makeMp4DataAtom(1, Buffer.from(input.title, 'utf8'))));
    if (input.artists)
        ilstEntries.push(makeMp4Atom('\xA9ART', makeMp4DataAtom(1, Buffer.from(input.artists, 'utf8'))));
    if (input.album)
        ilstEntries.push(makeMp4Atom('\xA9alb', makeMp4DataAtom(1, Buffer.from(input.album, 'utf8'))));
    if (input.year)
        ilstEntries.push(makeMp4Atom('\xA9day', makeMp4DataAtom(1, Buffer.from(input.year, 'utf8'))));
    if (input.composer)
        ilstEntries.push(makeMp4Atom('\xA9wrt', makeMp4DataAtom(1, Buffer.from(input.composer, 'utf8'))));
    if (input.trackNumber) {
        const n = parseInt(input.trackNumber, 10);
        if (Number.isFinite(n) && n > 0) {
            const trkn = Buffer.alloc(8);
            trkn.writeUInt16BE(n, 2);
            ilstEntries.push(makeMp4Atom('trkn', makeMp4DataAtom(0, trkn)));
        }
    }
    if (input.lyricsLrc)
        ilstEntries.push(makeMp4Atom('\xA9lyr', makeMp4DataAtom(1, Buffer.from(input.lyricsLrc, 'utf8'))));
    if (input.isrc)
        ilstEntries.push(makeMp4Freeform('ISRC', input.isrc));
    if (input.lyricist)
        ilstEntries.push(makeMp4Freeform('LYRICIST', input.lyricist));
    if (input.lyricsWordTimed)
        ilstEntries.push(makeMp4Freeform('CODA_LYRICS_WORD', input.lyricsWordTimed));
    if (input.lyricsTranslation)
        ilstEntries.push(makeMp4Freeform('CODA_LYRICS_TRANS', input.lyricsTranslation));
    if (input.lyricsRomanization)
        ilstEntries.push(makeMp4Freeform('CODA_LYRICS_ROMA', input.lyricsRomanization));
    if (input.coverBytes && input.coverBytes.length > 64) {
        const isPng = (input.coverMime || '').includes('png');
        ilstEntries.push(makeMp4Atom('covr', makeMp4DataAtom(isPng ? 14 : 13, input.coverBytes)));
    }
    const hdlrBody = Buffer.alloc(25);
    hdlrBody.write('mdir', 8, 4, 'ascii');
    hdlrBody.write('appl', 12, 4, 'ascii');
    const hdlr = makeMp4Atom('hdlr', hdlrBody);
    const ilst = makeMp4Atom('ilst', Buffer.concat(ilstEntries));
    const metaBox = makeMp4Atom('meta', Buffer.concat([Buffer.alloc(4), hdlr, ilst]));
    const udtaBox = makeMp4Atom('udta', metaBox);
    // Rebuild moov without old udta, append new udta
    const moovKids = findMp4Atoms(raw, moov.dataStart, moov.end).filter((a) => a.type !== 'udta');
    const newMoovBody = Buffer.concat([...moovKids.map((a) => raw.subarray(a.start, a.end)), udtaBox]);
    const newMoov = makeMp4Atom('moov', newMoovBody);
    const delta = newMoov.length - (moov.end - moov.start);
    const rebuilt = Buffer.concat([raw.subarray(0, moov.start), newMoov, raw.subarray(moov.end)]);
    if (delta !== 0) {
        // If mdat sits after moov, shift all stco/co64 offsets >= moov.end by delta!
        adjustMp4Offsets(rebuilt, moov.start, moov.start + newMoov.length, delta, moov.end);
    }
    return rebuilt;
}
function writeAudioTagsAtomic(filePath, input, options) {
    try {
        if (!node_fs_1.default.existsSync(filePath))
            return { ok: false, mode: 'skipped', reason: '文件不存在' };
        const before = computePartialFileHash(filePath);
        if (!before)
            return { ok: false, mode: 'skipped', reason: '无法读取原文件' };
        if (options?.expectedHash && before.partialHash !== options.expectedHash) {
            return { ok: false, mode: 'skipped', reason: '原文件已被外部修改，已跳过覆盖以保护内容' };
        }
        const ext = node_path_1.default.extname(filePath).toLowerCase();
        // Unsupported raw containers (e.g. bare AAC/ADTS, OGG/WAV) -> preserve audio untouched and write .lrc sidecar
        if (ext !== '.mp3' && ext !== '.flac' && ext !== '.m4a' && ext !== '.mp4') {
            if (input.lyricsLrc || input.lyricsWordTimed) {
                const lrcPath = node_path_1.default.join(node_path_1.default.dirname(filePath), node_path_1.default.basename(filePath, ext) + '.lrc');
                const tmp = lrcPath + '.' + node_crypto_1.default.randomUUID().slice(0, 8) + '.tmp';
                node_fs_1.default.writeFileSync(tmp, input.lyricsLrc || input.lyricsWordTimed || '', 'utf8');
                node_fs_1.default.renameSync(tmp, lrcPath);
                return { ok: true, mode: 'sidecar', sidecarPath: lrcPath, integrity: before };
            }
            return { ok: false, mode: 'skipped', reason: `当前格式 (${ext}) 不支持内嵌写入` };
        }
        const raw = node_fs_1.default.readFileSync(filePath);
        let next;
        if (ext === '.mp3')
            next = buildMp3WithTags(raw, input);
        else if (ext === '.flac')
            next = buildFlacWithTags(raw, input);
        else
            next = buildMp4WithTags(raw, input);
        // Write to same-volume temporary file and verify by reading back BEFORE touching original!
        const tmpPath = `${filePath}.coda-tag.${node_crypto_1.default.randomUUID().slice(0, 8)}.tmp`;
        let backupPath;
        try {
            node_fs_1.default.writeFileSync(tmpPath, next, { flag: 'wx' });
            const verified = readAudioMetadata(tmpPath);
            if (input.title && verified.title !== input.title) {
                throw new Error('回读校验失败：标题未正确写入');
            }
            if (input.coverBytes && input.coverBytes.length > 64 && !verified.coverBytes) {
                throw new Error('回读校验失败：封面未正确写入');
            }
            // Re-check original hasn't been touched mid-operation
            const midCheck = computePartialFileHash(filePath);
            if (!midCheck || midCheck.partialHash !== before.partialHash) {
                throw new Error('写入期间文件发生变化，已中止以保护原文件');
            }
            if (options?.createBackup) {
                backupPath = `${filePath}.bak`;
                if (!node_fs_1.default.existsSync(backupPath))
                    node_fs_1.default.copyFileSync(filePath, backupPath);
            }
            node_fs_1.default.renameSync(tmpPath, filePath);
            const after = computePartialFileHash(filePath) || before;
            return { ok: true, mode: 'embedded', backupPath, integrity: after };
        }
        finally {
            if (node_fs_1.default.existsSync(tmpPath)) {
                try {
                    node_fs_1.default.unlinkSync(tmpPath);
                }
                catch { /* ignore */ }
            }
        }
    }
    catch (err) {
        return { ok: false, mode: 'skipped', reason: err?.message || String(err) };
    }
}
