/* ==========================================================================
   COLORATURA — Generative Web Audio Ambient Soundscape Engine
   Pure browser-native synthesis inspired by Ichiko Aoba's "Coloratura":
   sparse warm celesta harmonics, nocturnal ocean tide, soft rain on paper,
   and gentle analog room warmth. Zero external audio dependencies.
   ========================================================================== */

class SoundscapeEngine {
  constructor() {
    this.ctx = null;
    this.channels = {};
    this.celestaTimer = null;
    this.levels = {
      celesta: 0,
      tide: 0,
      rain: 0,
      warmth: 0
    };
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.initChannels();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  createNoiseBuffer(seconds = 4, pink = true) {
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * seconds;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (pink) {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
        b6 = white * 0.115926;
      } else {
        data[i] = white * 0.12;
      }
    }
    return buffer;
  }

  initChannels() {
    const ctx = this.ctx;
    const pinkBuf = this.createNoiseBuffer(5, true);
    const whiteBuf = this.createNoiseBuffer(4, false);

    // 1. Nocturne Tide (slow LFO modulating low-pass pink noise)
    const tideSrc = ctx.createBufferSource();
    tideSrc.buffer = pinkBuf;
    tideSrc.loop = true;
    const tideFilter = ctx.createBiquadFilter();
    tideFilter.type = 'lowpass';
    tideFilter.frequency.value = 340;
    const tideLfo = ctx.createOscillator();
    tideLfo.frequency.value = 0.09; // ~11s wave cycle
    const tideLfoGain = ctx.createGain();
    tideLfoGain.gain.value = 175;
    tideLfo.connect(tideLfoGain).connect(tideFilter.frequency);
    const tideGain = ctx.createGain();
    tideGain.gain.value = 0;
    tideSrc.connect(tideFilter).connect(tideGain).connect(ctx.destination);
    tideSrc.start();
    tideLfo.start();
    this.channels.tide = tideGain;

    // 2. Warm Rain on Glass (bandpass soft shimmer)
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = whiteBuf;
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1150;
    rainFilter.Q.value = 0.7;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0;
    rainSrc.connect(rainFilter).connect(rainGain).connect(ctx.destination);
    rainSrc.start();
    this.channels.rain = rainGain;

    // 3. Analog Room Warmth (deep soft harmonic hum)
    const warmthSrc = ctx.createBufferSource();
    warmthSrc.buffer = pinkBuf;
    warmthSrc.loop = true;
    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.value = 150;
    const warmthGain = ctx.createGain();
    warmthGain.gain.value = 0;
    warmthSrc.connect(warmthFilter).connect(warmthGain).connect(ctx.destination);
    warmthSrc.start();
    this.channels.warmth = warmthGain;

    // 4. Coloratura Celesta Master Bus (gentle Lydian shimmer)
    const celestaGain = ctx.createGain();
    celestaGain.gain.value = 0;
    celestaGain.connect(ctx.destination);
    this.channels.celesta = celestaGain;
  }

  triggerCelestaNote() {
    if (!this.ctx || this.levels.celesta <= 0.01) return;
    // Ethereal D-Lydian / pentatonic frequencies (reminiscent of chamber harp & celesta)
    const scale = [293.66, 329.63, 369.99, 440.0, 554.37, 587.33, 659.25, 739.99, 880.0];
    const freq = scale[Math.floor(Math.random() * scale.length)];
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    osc.type = 'sine';
    overtone.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    overtone.frequency.setValueAtTime(freq * 2, now);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.065, now + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);

    const overGain = this.ctx.createGain();
    overGain.gain.value = 0.14;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1800;

    osc.connect(filter);
    overtone.connect(overGain).connect(filter);
    filter.connect(env).connect(this.channels.celesta);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 4.6);
    overtone.stop(now + 4.6);
  }

  startCelestaLoop() {
    if (this.celestaTimer) return;
    const schedule = () => {
      if (this.levels.celesta <= 0.01) {
        this.celestaTimer = null;
        return;
      }
      this.triggerCelestaNote();
      const nextMs = 2400 + Math.random() * 3400;
      this.celestaTimer = setTimeout(schedule, nextMs);
    };
    schedule();
  }

  setLevel(channel, value) {
    const num = Math.max(0, Math.min(1, Number(value) || 0));
    this.levels[channel] = num;
    if (num > 0) {
      this.ensureContext();
    }
    if (!this.ctx || !this.channels[channel]) return;

    const scaleMap = {
      tide: 0.45,
      rain: 0.14,
      warmth: 0.55,
      celesta: 0.9
    };
    const target = num * (scaleMap[channel] || 0.4);
    this.channels[channel].gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);

    if (channel === 'celesta' && num > 0.01) {
      this.startCelestaLoop();
    }
  }

  muteAll() {
    Object.keys(this.levels).forEach((ch) => this.setLevel(ch, 0));
  }

  isAnyActive() {
    return Object.values(this.levels).some((v) => v > 0.01);
  }
}

export const soundscape = new SoundscapeEngine();
