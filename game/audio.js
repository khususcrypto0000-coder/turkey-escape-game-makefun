// audio.js — every sound is synthesized with WebAudio. No audio files.
// Gobbles, flaps, thuds, alarms and a little autumn banjo-ish tune.
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  tone(freq, dur, type, vol, slideTo, delay) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }
  noise(dur, vol, lowpass, delay) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 1200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.2, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t0);
  }
  gobble() { // turkey's proud gobble: three quick descending blips
    this.tone(320, 0.09, 'square', 0.12, 210);
    this.tone(280, 0.09, 'square', 0.12, 190, 0.1);
    this.tone(360, 0.16, 'square', 0.14, 180, 0.2);
  }
  flap() { this.noise(0.12, 0.16, 900); }
  jump() { this.tone(280, 0.18, 'sine', 0.16, 620); }
  dash() { this.noise(0.2, 0.2, 2400); this.tone(500, 0.15, 'sawtooth', 0.06, 900); }
  coin() { this.tone(880, 0.09, 'sine', 0.16); this.tone(1320, 0.16, 'sine', 0.16, null, 0.08); }
  golden() { [660, 880, 1100, 1320].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.16, null, i * 0.07)); }
  hurt() { this.tone(200, 0.25, 'sawtooth', 0.22, 70); this.noise(0.18, 0.2, 700); }
  spotted() { // farmer shouts: rising alarm
    this.tone(440, 0.12, 'square', 0.14, 660);
    this.tone(660, 0.12, 'square', 0.14, 880, 0.12);
    this.tone(880, 0.22, 'square', 0.14, 660, 0.24);
  }
  knife() { this.tone(1400, 0.08, 'sawtooth', 0.08, 300); this.noise(0.1, 0.12, 4000); }
  caught() { // sad trombone-ish slide down
    [392, 370, 349, 311].forEach((f, i) => this.tone(f, 0.32, 'sawtooth', 0.14, f * 0.94, i * 0.3));
  }
  escaped() { // little victory fanfare
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.18, null, i * 0.13));
  }
  click() { this.tone(700, 0.05, 'square', 0.1); }
  startMusic() {
    if (this.musicTimer || this.muted) return;
    const tune = [392, 0, 440, 523, 0, 440, 392, 330, 0, 392, 440, 0, 523, 587, 659, 0];
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const f = tune[this.musicStep % tune.length];
      if (f) this.tone(f, 0.22, 'triangle', 0.05);
      this.musicStep++;
    }, 240);
  }
  stopMusic() { if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; } }
  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopMusic();
    return this.muted;
  }
}