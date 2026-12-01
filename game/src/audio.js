// audio.js — all sound is WebAudio tones made at run time. No audio files,
// no network. The context is created on the first user gesture (browsers
// require it) and every call is a no-op until then, or while muted.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.16;
    this.master.connect(this.ctx.destination);
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.16;
  }

  tone(freqFrom, freqTo, seconds, type, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), t0 + seconds);
    gain.gain.setValueAtTime(0.9, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  noise(seconds, lowFreq) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Seeded noise: a tiny LCG, so no unseeded Math.random() anywhere.
    let seed = 123456789;
    const nextNoise = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < len; i++) data[i] = (nextNoise() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.8, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  catchShard() {
    this.tone(660, 990, 0.09, 'sine');
    this.tone(990, 1320, 0.08, 'sine', 0.06);
  }

  catchGolden() {
    this.tone(880, 880, 0.07, 'triangle');
    this.tone(1108, 1108, 0.07, 'triangle', 0.07);
    this.tone(1318, 1760, 0.12, 'triangle', 0.14);
  }

  overdriveReady() {
    this.tone(520, 1040, 0.14, 'square');
  }

  blast() {
    this.noise(0.45, 900);
    this.tone(220, 40, 0.4, 'sawtooth');
  }

  hit() {
    this.noise(0.3, 500);
    this.tone(180, 55, 0.3, 'sawtooth');
  }

  warn() {
    this.tone(440, 440, 0.09, 'square');
    this.tone(440, 440, 0.09, 'square', 0.16);
  }

  waveClear() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, f, 0.12, 'triangle', i * 0.09));
  }

  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, f * 0.94, 0.22, 'sawtooth', i * 0.16));
  }

  click() {
    this.tone(700, 700, 0.05, 'sine');
  }
}
