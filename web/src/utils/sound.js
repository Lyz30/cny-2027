class FestiveAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastScratchAt = 0;
  }

  ensureContext() {
    if (this.muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = muted;
  }

  playTone(freq, duration = 0.22, type = 'sine', gainPeak = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // Warm Chinese pentatonic chime on envelope unseal
  playEnvelopeOpen() {
    const notes = [523.25, 659.25, 783.99, 880.0, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.36, 'triangle', 0.075, idx * 0.07);
    });
  }

  // Gentle celebratory firework pop + sparkle shimmer
  playFireworkPop() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Soft filtered noise burst
    const bufferSize = Math.floor(ctx.sampleRate * 0.18);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900 + Math.random() * 500, now);
    filter.Q.setValueAtTime(1.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    // Subtle sparkle ping
    this.playTone(1174 + Math.random() * 320, 0.16, 'sine', 0.032, 0.03);
  }

  // Soft papery scratch sound
  playScratchTick() {
    const nowMs = Date.now();
    if (nowMs - this.lastScratchAt < 75) return;
    this.lastScratchAt = nowMs;
    this.playTone(1650 + Math.random() * 450, 0.035, 'triangle', 0.016, 0);
  }

  // Auspicious fortune reveal chord
  playFortuneReveal() {
    [587.33, 783.99, 987.77, 1174.66].forEach((f, idx) => {
      this.playTone(f, 0.42, 'sine', 0.068, idx * 0.06);
    });
  }

  // Blue-packet box tap
  playBoxTap(step = 1) {
    this.playTone(440 + step * 95, 0.14, 'triangle', 0.075, 0);
  }

  // Blue-packet box burst open
  playBoxOpen() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
      this.playTone(f, 0.4, 'triangle', 0.08, idx * 0.055);
    });
  }
}

export const festiveAudio = new FestiveAudio();
