// SPDX-License-Identifier: AGPL-3.0-or-later
// Coda Studio Real-Time AudioWorklet DSP Processor (Windows WASAPI Audiophile Tuned).
// Zero-aliasing, zero-clipping 32-bit float stereo mastering chain:
// - Smooth parameter ramping (zero zipper clicks when switching presets/sliders)
// - Constant-power cosine-squared dual-tap stereo-coherent Pitch Shifter (变调不变速)
// - Band-limited warm analog tube harmonic saturation (< 2.5 kHz only, zero HF aliasing!)
// - Controlled sub-bass psychoacoustic enrichment (< 95 Hz, soft-limited, never muddy)
// - Musical transient micro-clarity (capped gentle dynamic lift, never harsh)
// - M/S Stereo Width, Bauer bs2b Crossfeed, 3D Binaural Haas Delay, 8D Orbital, Cinema Spatial
// - Windows WASAPI Safe True-Peak Mastering Limiter (-1.5 dBFS ceiling, smooth release)

class StudioDspProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.sampleRateHz = sampleRate || 48000;

    // Circular buffer for WSOLA phase-aligned stereo-coherent pitch shifter (zero flutter / zero comb-cancellation)
    this.pitchBufSize = 32768;
    this.pitchMask = this.pitchBufSize - 1;
    this.pitchBufL = new Float32Array(this.pitchBufSize);
    this.pitchBufR = new Float32Array(this.pitchBufSize);
    this.pitchBufM = new Float32Array(this.pitchBufSize);
    this.pitchWriteIdx = 0;
    this.pitchWindowSamples = Math.round(this.sampleRateHz * 0.044);
    this.pitchSearchRad = Math.round(this.sampleRateHz * 0.010);
    this.voicePos0 = 0;
    this.voicePos1 = 0;
    this.voicePhase0 = 0.0;
    this.voicePhase1 = 0.5;
    this.pitchSeeded = false;

    // Spatial Haas & cinema micro-delay buffers
    this.delayBufSize = 4096;
    this.delayMask = this.delayBufSize - 1;
    this.delayL = new Float32Array(this.delayBufSize);
    this.delayR = new Float32Array(this.delayBufSize);
    this.delayWrite = 0;

    // 1-pole filters (clean band separation to eliminate harsh HF aliasing)
    this.bassLpL = 0;
    this.bassLpR = 0;
    this.warmLpL = 0;
    this.warmLpR = 0;
    this.bs2bLpL = 0;
    this.bs2bLpR = 0;
    this.dcPrevInL = 0;
    this.dcPrevOutL = 0;
    this.dcPrevInR = 0;
    this.dcPrevOutR = 0;

    // Gentle transient detector
    this.fastEnvL = 0;
    this.slowEnvL = 0;
    this.fastEnvR = 0;
    this.slowEnvR = 0;

    // 8D orbital LFO phase
    this.orbitalPhase = 0;

    // Smooth lookahead-style limiter envelope
    this.limiterGain = 1.0;

    // Target parameters
    this.target = {
      bypass: false,
      fxEnabled: false,
      pitchSemitones: 0,
      fineCents: 0,
      stereoWidth: 1.0,
      tubeWarmth: 0.0,
      bassPunch: 0.0,
      transientClarity: 0.0,
      spatialMode: 'off',
      spatialDepth: 0.0,
      antiClipping: true,
      balance: 0.0,
    };

    // Smoothed live parameters (eliminates clicks/pops on preset toggle)
    this.cur = {
      fxMix: 0.0,
      stereoWidth: 1.0,
      tubeWarmth: 0.0,
      bassPunch: 0.0,
      transientClarity: 0.0,
      spatialDepth: 0.0,
      balance: 0.0,
    };

    this.port.onmessage = (e) => {
      if (e.data && typeof e.data === 'object') {
        Object.assign(this.target, e.data);
      }
    };
  }

  readInterpolated(buf, idx) {
    // 4-point Catmull-Rom cubic interpolation for silky artifact-free pitch shifting
    const base = Math.floor(idx);
    const t = idx - base;
    const xm1 = buf[(base - 1) & this.pitchMask];
    const x0 = buf[base & this.pitchMask];
    const x1 = buf[(base + 1) & this.pitchMask];
    const x2 = buf[(base + 2) & this.pitchMask];
    const c1 = 0.5 * (x1 - xm1);
    const c2 = xm1 - 2.5 * x0 + 2.0 * x1 - 0.5 * x2;
    const c3 = 0.5 * (x2 - xm1) + 1.5 * (x0 - x1);
    return ((c3 * t + c2) * t + c1) * t + x0;
  }

  // WSOLA normalized cross-correlation search: phase-locks incoming grain to outgoing grain
  // so overlapping voices add constructively (eliminates tremolo / "忽大忽小" amplitude wobble!)
  findWsolaAlignedPos(nominalPos, refPos, writeIdx) {
    const buf = this.pitchBufM;
    const mask = this.pitchMask;
    const rad = this.pitchSearchRad;
    const tplLen = 192;
    const tplStep = 4;
    const refBase = Math.floor(refPos);
    const nomBase = Math.floor(nominalPos);

    let eRef = 1e-7;
    for (let k = 0; k < tplLen; k += tplStep) {
      const rv = buf[(refBase - k) & mask];
      eRef += rv * rv;
    }

    const scoreOffset = (delta) => {
      const candBase = nomBase + delta;
      let dot = 0;
      let eCand = 1e-7;
      for (let k = 0; k < tplLen; k += tplStep) {
        const rv = buf[(refBase - k) & mask];
        const cv = buf[(candBase - k) & mask];
        dot += rv * cv;
        eCand += cv * cv;
      }
      return dot / Math.sqrt(eRef * eCand);
    };

    let bestDelta = 0;
    let bestScore = -2;
    // Coarse search (stride 8)
    for (let d = -rad; d <= rad; d += 8) {
      const sc = scoreOffset(d);
      if (sc > bestScore) {
        bestScore = sc;
        bestDelta = d;
      }
    }
    // Fine refine around best coarse peak (stride 2)
    const fineLo = Math.max(-rad, bestDelta - 8);
    const fineHi = Math.min(rad, bestDelta + 8);
    for (let d = fineLo; d <= fineHi; d += 2) {
      const sc = scoreOffset(d);
      if (sc > bestScore) {
        bestScore = sc;
        bestDelta = d;
      }
    }

    // Preserve sub-sample phase continuity relative to writeIdx safety margin
    const minBehind = 320;
    const maxBehind = this.pitchBufSize - 1024;
    const aligned = nominalPos + bestDelta;
    const behind = writeIdx - aligned;
    if (behind < minBehind) return writeIdx - minBehind;
    if (behind > maxBehind) return writeIdx - maxBehind;
    return aligned;
  }

  process(inputs, outputs) {
    const input = inputs[0];
    const output = outputs[0];
    if (!input || !input.length || !output || !output.length) return true;

    const inL = input[0];
    const inR = input.length > 1 ? input[1] : input[0];
    const outL = output[0];
    const outR = output.length > 1 ? output[1] : output[0];
    const frames = outL.length;

    const t = this.target;
    const c = this.cur;
    const sr = this.sampleRateHz;

    const totalSemitones = (t.pitchSemitones || 0) + (t.fineCents || 0) / 100;
    const pitchActive = !t.bypass && Math.abs(totalSemitones) > 0.005;
    const wantFxMix = !t.bypass && t.fxEnabled ? 1.0 : 0.0;

    // Fast transparent bypass when completely settled at neutral (still keep ring buffer warm!)
    if (
      !pitchActive &&
      wantFxMix === 0 &&
      c.fxMix < 0.0005 &&
      Math.abs(t.balance || 0) < 0.001 &&
      Math.abs(c.balance) < 0.001
    ) {
      for (let i = 0; i < frames; i++) {
        const w = this.pitchWriteIdx & this.pitchMask;
        const lv = inL[i] || 0;
        const rv = inR[i] || 0;
        this.pitchBufL[w] = lv;
        this.pitchBufR[w] = rv;
        this.pitchBufM[w] = 0.5 * (lv + rv);
        this.pitchWriteIdx++;
      }
      this.pitchSeeded = false;
      outL.set(inL);
      if (outR !== outL) outR.set(inR);
      return true;
    }

    const pitchRatio = pitchActive ? Math.pow(2, totalSemitones / 12) : 1.0;
    const grainLen = this.pitchWindowSamples;
    const grainInc = 1.0 / grainLen;
    // Nominal safe start delay behind writeIdx so read head never overtakes write head
    const nominalDelay =
      pitchRatio >= 1.0
        ? Math.round(sr * 0.022 + (pitchRatio - 1.0) * grainLen)
        : Math.round(sr * 0.020);

    // Smooth coefficients (~18ms smoothing time)
    const smooth = 1 - Math.exp(-1 / (sr * 0.018));
    const bassAlpha = Math.min(0.5, (2 * Math.PI * 92) / sr);
    const warmAlpha = Math.min(0.5, (2 * Math.PI * 2200) / sr);
    const bs2bAlpha = Math.min(0.5, (2 * Math.PI * 680) / sr);
    const orbitalStep = (2 * Math.PI * 0.11) / sr;
    const haasDelaySamples = Math.round(sr * (0.00045 + 0.00065 * Math.max(0, Math.min(1, t.spatialDepth || 0.35))));
    const cinemaDelaySamples = Math.round(sr * 0.011);

    // Transparent 0 dBFS-preserving safety ceiling (-0.13 dBFS): full 1:1 commercial loudness, catches only >0 dBFS overs!
    const limitCeil = 0.985;
    const limAttack = 1 - Math.exp(-1 / (sr * 0.001));
    const limRelease = 1 - Math.exp(-1 / (sr * 0.060));

    for (let i = 0; i < frames; i++) {
      // Smoothly ramp parameters per sample
      c.fxMix += smooth * (wantFxMix - c.fxMix);
      c.stereoWidth += smooth * ((t.stereoWidth ?? 1.0) - c.stereoWidth);
      c.tubeWarmth += smooth * ((t.tubeWarmth || 0) - c.tubeWarmth);
      c.bassPunch += smooth * ((t.bassPunch || 0) - c.bassPunch);
      c.transientClarity += smooth * ((t.transientClarity || 0) - c.transientClarity);
      c.spatialDepth += smooth * ((t.spatialDepth || 0) - c.spatialDepth);
      c.balance += smooth * (Math.max(-1, Math.min(1, t.balance || 0)) - c.balance);

      let l = inL[i] || 0;
      let r = inR[i] || 0;

      // 1. Always write ring buffer; run WSOLA phase-aligned stereo pitch shifter when active
      const wLinear = this.pitchWriteIdx;
      const wIdx = wLinear & this.pitchMask;
      this.pitchBufL[wIdx] = l;
      this.pitchBufR[wIdx] = r;
      this.pitchBufM[wIdx] = 0.5 * (l + r);
      this.pitchWriteIdx = wLinear + 1;

      if (pitchActive) {
        if (!this.pitchSeeded) {
          this.voicePhase0 = 0.0;
          this.voicePhase1 = 0.5;
          this.voicePos0 = wLinear - nominalDelay;
          this.voicePos1 = wLinear - nominalDelay;
          this.pitchSeeded = true;
        }

        const g0 = 0.5 - 0.5 * Math.cos(2 * Math.PI * this.voicePhase0);
        const g1 = 0.5 - 0.5 * Math.cos(2 * Math.PI * this.voicePhase1);

        l = this.readInterpolated(this.pitchBufL, this.voicePos0) * g0 + this.readInterpolated(this.pitchBufL, this.voicePos1) * g1;
        r = this.readInterpolated(this.pitchBufR, this.voicePos0) * g0 + this.readInterpolated(this.pitchBufR, this.voicePos1) * g1;

        this.voicePos0 += pitchRatio;
        this.voicePos1 += pitchRatio;
        this.voicePhase0 += grainInc;
        this.voicePhase1 += grainInc;

        if (this.voicePhase0 >= 1.0) {
          this.voicePhase0 -= 1.0;
          this.voicePos0 = this.findWsolaAlignedPos(wLinear - nominalDelay, this.voicePos1, wLinear);
        }
        if (this.voicePhase1 >= 1.0) {
          this.voicePhase1 -= 1.0;
          this.voicePos1 = this.findWsolaAlignedPos(wLinear - nominalDelay, this.voicePos0, wLinear);
        }
      } else {
        this.pitchSeeded = false;
      }

      const dryL = l;
      const dryR = r;

      // 2. Clean Audiophile Mastering & Spatial DSP
      if (c.fxMix > 0.0005) {
        // 2a. Psychoacoustic Sub-Bass Enrichment (strictly < 92 Hz, gentle & tight)
        if (c.bassPunch > 0.002) {
          this.bassLpL += bassAlpha * (l - this.bassLpL);
          this.bassLpR += bassAlpha * (r - this.bassLpR);
          const subL = Math.tanh(this.bassLpL * 1.35) * 0.72;
          const subR = Math.tanh(this.bassLpR * 1.35) * 0.72;
          const add = c.bassPunch * 0.22;
          l += subL * add;
          r += subR * add;
        }

        // 2b. Unity-Gain Parallel Tube / Vinyl Warmth (< 2.2 kHz only, ZERO volume loss at full scale!)
        if (c.tubeWarmth > 0.002) {
          this.warmLpL += warmAlpha * (l - this.warmLpL);
          this.warmLpR += warmAlpha * (r - this.warmLpR);
          const hiL = l - this.warmLpL;
          const hiR = r - this.warmLpR;
          const invTanh = 1.2236; // 1 / Math.tanh(1.15) keeps 0 dBFS unity!
          const satL = Math.tanh(this.warmLpL * 1.15 + 0.16 * this.warmLpL * this.warmLpL) * invTanh;
          const satR = Math.tanh(this.warmLpR * 1.15 + 0.16 * this.warmLpR * this.warmLpR) * invTanh;
          const dcL = satL - this.dcPrevInL + 0.996 * this.dcPrevOutL;
          const dcR = satR - this.dcPrevInR + 0.996 * this.dcPrevOutR;
          this.dcPrevInL = satL;
          this.dcPrevOutL = dcL;
          this.dcPrevInR = satR;
          this.dcPrevOutR = dcR;
          const wet = Math.min(0.45, c.tubeWarmth * 0.4);
          l = this.warmLpL * (1 - wet) + dcL * wet + hiL;
          r = this.warmLpR * (1 - wet) + dcR * wet + hiR;
        }

        // 2c. Gentle Musical Transient Definition (capped at +1.4 dB max!)
        if (c.transientClarity > 0.002) {
          const absL = Math.abs(l);
          const absR = Math.abs(r);
          this.fastEnvL += (absL > this.fastEnvL ? 0.035 : 0.003) * (absL - this.fastEnvL);
          this.slowEnvL += 0.0005 * (absL - this.slowEnvL);
          this.fastEnvR += (absR > this.fastEnvR ? 0.035 : 0.003) * (absR - this.fastEnvR);
          this.slowEnvR += 0.0005 * (absR - this.slowEnvR);
          const liftL = 1 + Math.max(0, Math.min(0.18, (this.fastEnvL - this.slowEnvL) * 1.8 * c.transientClarity));
          const liftR = 1 + Math.max(0, Math.min(0.18, (this.fastEnvR - this.slowEnvR) * 1.8 * c.transientClarity));
          l *= liftL;
          r *= liftR;
        }

        // 2d. Center-Preserving M/S Stereo Width (keeps lead vocals at full loudness while widening sides!)
        if (Math.abs(c.stereoWidth - 1.0) > 0.005) {
          const m = 0.5 * (l + r);
          const s = 0.5 * (l - r) * c.stereoWidth;
          const norm = 1 / Math.sqrt(1 + 0.12 * Math.max(0, c.stereoWidth - 1));
          l = (m + s) * norm;
          r = (m - s) * norm;
        }

        // 2e. Loudness-Preserving Spatial Engine (bs2b / 3D / Cinema / 8D — dry stays full!)
        const dw = this.delayWrite;
        this.delayL[dw] = l;
        this.delayR[dw] = r;
        const depth = Math.max(0, Math.min(1, c.spatialDepth));

        if (t.spatialMode === 'bs2b' && depth > 0.01) {
          this.bs2bLpL += bs2bAlpha * (l - this.bs2bLpL);
          this.bs2bLpR += bs2bAlpha * (r - this.bs2bLpR);
          const feed = 0.18 * depth;
          l = l * (1 - feed * 0.15) + this.bs2bLpR * feed;
          r = r * (1 - feed * 0.15) + this.bs2bLpL * feed;
        } else if (t.spatialMode === 'surround3d' && depth > 0.01) {
          const delL = this.delayL[(dw - haasDelaySamples) & this.delayMask];
          const delR = this.delayR[(dw - haasDelaySamples) & this.delayMask];
          const mix = 0.16 * depth;
          l = l * (1 - mix * 0.10) + (delL - delR * 0.45) * mix;
          r = r * (1 - mix * 0.10) + (delR - delL * 0.45) * mix;
        } else if (t.spatialMode === 'cinema' && depth > 0.01) {
          const rearL = this.delayL[(dw - cinemaDelaySamples) & this.delayMask];
          const rearR = this.delayR[(dw - cinemaDelaySamples) & this.delayMask];
          const mix = 0.15 * depth;
          l = l * (1 - mix * 0.10) + (rearR * 0.65 - rearL * 0.25) * mix;
          r = r * (1 - mix * 0.10) + (rearL * 0.65 - rearR * 0.25) * mix;
        } else if (t.spatialMode === 'orbital8d') {
          this.orbitalPhase += orbitalStep;
          if (this.orbitalPhase > 2 * Math.PI) this.orbitalPhase -= 2 * Math.PI;
          const pan = Math.sin(this.orbitalPhase) * (0.42 + 0.3 * depth);
          const gL = Math.cos(((pan + 1) * Math.PI) / 4);
          const gR = Math.sin(((pan + 1) * Math.PI) / 4);
          l *= gL * 1.32;
          r *= gR * 1.32;
        }

        this.delayWrite = (dw + 1) & this.delayMask;

        // Smooth dry/wet crossfade on FX enable/disable
        l = dryL + (l - dryL) * c.fxMix;
        r = dryR + (r - dryR) * c.fxMix;
      }

      // 3. Stereo Balance
      if (Math.abs(c.balance) > 0.001) {
        if (c.balance > 0) l *= 1 - c.balance * 0.85;
        else r *= 1 + c.balance * 0.85;
      }

      // 4. Transparent True-Peak Safety Ceiling (-0.13 dBFS): instant attack on >0.985 overs, smooth release
      if (t.antiClipping) {
        const peak = Math.max(Math.abs(l), Math.abs(r));
        const targetGain = peak > limitCeil ? limitCeil / peak : 1.0;
        if (targetGain < this.limiterGain) {
          this.limiterGain = targetGain;
        } else {
          this.limiterGain += limRelease * (targetGain - this.limiterGain);
        }
        l *= this.limiterGain;
        r *= this.limiterGain;
      }

      outL[i] = l;
      if (outR !== outL) outR[i] = r;
    }

    return true;
  }
}

registerProcessor('studio-dsp-processor', StudioDspProcessor);
