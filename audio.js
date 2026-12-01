'use strict';
/* ---------- Audio (Web Audio API, created after PLAY) ---------- */
const A = {
  ctx: null, master: null, on: true, buzz: null, nb: null,
  custom: { buzz: [], gun: [], hit: [] }, last: {},
  pick(k) {
    const l = this.custom[k]; if (!l.length) return null;
    let i = Math.floor(Math.random() * l.length);
    if (l.length > 1 && i === this.last[k]) i = (i + 1) % l.length;
    this.last[k] = i; return l[i];
  },
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    this.ctx = new C();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.on ? 0.9 : 0;
    this.master.connect(this.ctx.destination);
    const n = this.ctx.sampleRate, b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.nb = b;
  },
  play(k) {
    const b = this.pick(k); if (!b || !this.ctx) return false;
    const s = this.ctx.createBufferSource(); s.buffer = b; s.connect(this.master); s.start(); return true;
  },
  async loadSrc(src) {
    if (src.startsWith('data:')) { const b = atob(src.split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return this.ctx.decodeAudioData(u.buffer); }
    return this.ctx.decodeAudioData(await (await fetch(src)).arrayBuffer());
  },
  loadAll() {
    if (!this.ctx) return Promise.resolve();
    if (this.loadP) return this.loadP;
    this.loading = true;
    const jobs = [];
    Object.keys(CONFIG.sounds).forEach(k => [].concat(CONFIG.sounds[k]).filter(Boolean).forEach(src => jobs.push(this.loadSrc(src).then(b => { this.custom[k].push(b); }).catch(() => {}))));
    return (this.loadP = Promise.all(jobs).then(() => { this.loading = false; }));
  },
  setOn(v) { this.on = v; if (this.master) this.master.gain.setTargetAtTime(v ? 0.9 : 0, this.ctx.currentTime, 0.02); },
  noise(t, dur, type, f0, f1, gain) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.nb; f.type = type;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + dur + 0.05);
  },
  tone(t, dur, type, f0, f1, gain) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  },
  gun() {
    if (!this.ctx) return; if (this.play('gun')) return; const t = this.ctx.currentTime;
    this.noise(t, 0.28, 'lowpass', 4000, 250, 1.0);
    this.noise(t, 0.05, 'highpass', 2500, 1500, 0.6);
    this.tone(t, 0.16, 'sine', 140, 40, 0.9);
  },
  hit() {
    if (!this.ctx) return; if (this.play('hit')) return; const t = this.ctx.currentTime;
    this.tone(t, 0.18, 'square', 520, 110, 0.22);
    this.noise(t, 0.12, 'bandpass', 1800, 400, 0.5);
    this.tone(t + 0.05, 0.12, 'sine', 300, 60, 0.35);
  },
  startBuzz() {
    this.stopBuzz(); if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime;
    const cb = this.pick('buzz');
    if (cb) {
      const src = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null;
      src.buffer = cb; src.loop = true;
      src.connect(g); if (p) { g.connect(p); p.connect(this.master); } else g.connect(this.master);
      src.start(t); this.buzz = { src, g, p, nodes: [src] }; return;
    }
    const o1 = c.createOscillator(), o2 = c.createOscillator(), lfo = c.createOscillator();
    const lg = c.createGain(), f = c.createBiquadFilter(), g = c.createGain();
    const ns = c.createBufferSource(), ng = c.createGain(), nf = c.createBiquadFilter();
    const p = c.createStereoPanner ? c.createStereoPanner() : null;
    o1.type = o2.type = 'sawtooth'; const base = this.base = 380 + Math.random() * 120; o1.frequency.value = base; o2.frequency.value = base + 7;
    lfo.frequency.value = 28 + Math.random() * 14; lg.gain.value = 30; lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
    f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = 1.3;
    ns.buffer = this.nb; ns.loop = true; nf.type = 'bandpass'; nf.frequency.value = 2200; nf.Q.value = 2; ng.gain.value = 0.35;
    ns.connect(nf); nf.connect(ng); ng.connect(f);
    o1.connect(f); o2.connect(f); f.connect(g);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.11, t + 0.2);
    if (p) { g.connect(p); p.connect(this.master); } else g.connect(this.master);
    [o1, o2, lfo, ns].forEach(o => o.start(t));
    this.buzz = { o1, o2, lfo, ns, g, p, nodes: [o1, o2, lfo, ns] };
  },
  moveBuzz(x, t, approaching) {
    const b = this.buzz; if (!b) return; const now = this.ctx.currentTime;
    if (b.p) b.p.pan.setTargetAtTime(Math.max(-0.9, Math.min(0.9, (x / W) * 2 - 1)), now, 0.05);
    if (b.src) { b.src.playbackRate.setTargetAtTime(1 + Math.sin(t * 3) * 0.02 + (approaching ? 0.03 : -0.03), now, 0.1); return; }
    const fr = (this.base || 430) + Math.sin(t * 3) * 25 + (approaching ? 12 : -12);
    b.o1.frequency.setTargetAtTime(fr, now, 0.08); b.o2.frequency.setTargetAtTime(fr + 7, now, 0.08);
  },
  stopBuzz() {
    const b = this.buzz; if (!b) return; this.buzz = null;
    const t = this.ctx.currentTime;
    b.g.gain.cancelScheduledValues(t); b.g.gain.setTargetAtTime(0, t, 0.02);
    b.nodes.forEach(o => { try { o.stop(t + 0.15); } catch (e) {} });
  }
};

