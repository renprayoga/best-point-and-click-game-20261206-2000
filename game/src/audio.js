// Warung Kopi Hantu — audio.js
// One job: every sound the game makes, synthesised live with WebAudio —
// no audio files, no network. Clicks, pours, a kettle whistle, crickets,
// and the old radio's kroncong-ish pluck loop.

export function createAudio() {
  const api = {
    ctx: null,
    muted: false,
    radioOn: false,
    radioTimer: null,
    cricketTimer: null,
    ensure() {
      if (!api.ctx) {
        try {
          api.ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch { api.ctx = null; }
      }
      if (api.ctx && api.ctx.state === 'suspended') api.ctx.resume().catch(() => {});
      return api.ctx;
    },
    tone(freq, dur, type, gain, when = 0, slideTo = null) {
      const ctx = api.ensure();
      if (!ctx || api.muted) return;
      const t0 = ctx.currentTime + when;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain || 0.08, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    },
    noise(dur, gain, filterFreq, when = 0) {
      const ctx = api.ensure();
      if (!ctx || api.muted) return;
      const t0 = ctx.currentTime + when;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = filterFreq || 1200;
      filter.Q.value = 0.8;
      const g = ctx.createGain();
      g.gain.value = gain || 0.12;
      src.connect(filter).connect(g).connect(ctx.destination);
      src.start(t0);
    },
    click() { api.tone(880, 0.07, 'triangle', 0.06); },
    pickup() { api.tone(520, 0.09, 'sine', 0.09); api.tone(780, 0.12, 'sine', 0.08, 0.07); },
    step() { api.noise(0.05, 0.03, 500); },
    match() { api.noise(0.25, 0.14, 2600); api.tone(180, 0.2, 'sawtooth', 0.03, 0.02, 90); },
    lampOn() { api.tone(220, 0.4, 'sine', 0.07, 0, 440); api.noise(0.15, 0.05, 3000, 0.05); },
    grind() {
      for (let i = 0; i < 6; i += 1) api.noise(0.09, 0.1, 700 + i * 120, i * 0.11);
    },
    pour() {
      api.noise(0.9, 0.1, 900);
      api.tone(300, 0.9, 'sine', 0.02, 0, 180);
    },
    whistle() {
      api.tone(1900, 0.5, 'sine', 0.05, 0, 2400);
      api.tone(2100, 0.5, 'sine', 0.04, 0.45, 2600);
    },
    chime() {
      [523, 659, 784, 1047].forEach((f, i) => api.tone(f, 0.5, 'sine', 0.06, i * 0.09));
    },
    purr() { api.tone(90, 0.5, 'sawtooth', 0.02, 0, 70); api.tone(120, 0.5, 'triangle', 0.02, 0.25); },
    // A slow pentatonic pluck loop for the old radio (C major pentatonic).
    startRadio() {
      if (api.radioOn || !api.ensure()) return;
      api.radioOn = true;
      const melody = [523, 587, 659, 784, 880, 784, 659, 587, 659, 784, 1047, 880, 784, 659, 587, 523];
      let step = 0;
      const tick = () => {
        if (!api.radioOn) return;
        api.tone(melody[step % melody.length], 0.5, 'triangle', 0.035);
        if (step % 4 === 0) api.tone(melody[step % melody.length] / 2, 0.6, 'sine', 0.02);
        step += 1;
        api.radioTimer = setTimeout(tick, 420);
      };
      tick();
    },
    stopRadio() {
      api.radioOn = false;
      if (api.radioTimer) { clearTimeout(api.radioTimer); api.radioTimer = null; }
    },
    // Night crickets: short high chirps at irregular intervals.
    startCrickets() {
      if (api.cricketTimer || !api.ensure()) return;
      const chirp = () => {
        if (!api.muted) {
          const base = 4200 + Math.random() * 600;
          for (let i = 0; i < 3; i += 1) api.tone(base, 0.05, 'sine', 0.012, i * 0.07);
        }
        api.cricketTimer = setTimeout(chirp, 700 + Math.random() * 1400);
      };
      chirp();
    },
    toggleMute() {
      api.muted = !api.muted;
      if (api.muted) api.stopRadio();
      return api.muted;
    },
  };
  return api;
}
