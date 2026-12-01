// Original procedural audio via Web Audio API: ambience, generative music and sfx.
G.audio = (() => {
  let ac = null, master, musicBus, sfxBus, ambBus, noiseBuf, delay;
  let ambMode = 'none', musicMode = 'none', ambNodes = [], nextNote = 0, step = 0, evT = 0;
  let vols = { master: 80, music: 60, sfx: 80 };
  const ok = () => ac && ac.state === 'running';

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.connect(ac.destination);
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3;
    comp.connect(master);
    musicBus = ac.createGain(); sfxBus = ac.createGain(); ambBus = ac.createGain();
    musicBus.connect(comp); sfxBus.connect(comp); ambBus.connect(comp);
    // gentle echo for music
    delay = ac.createDelay(1.5); delay.delayTime.value = 0.42;
    const fb = ac.createGain(); fb.gain.value = 0.32; const dl = ac.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 1800;
    delay.connect(dl); dl.connect(fb); fb.connect(delay); dl.connect(musicBus);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setVolumes(vols);
    const m = ambMode; ambMode = 'none'; setAmb(m);
  }
  function setVolumes(v) {
    vols = { ...vols, ...v };
    if (!ac) return;
    master.gain.value = vols.master / 100 * 0.9;
    musicBus.gain.value = vols.music / 100 * 0.55;
    sfxBus.gain.value = vols.sfx / 100;
    ambBus.gain.value = Math.max(vols.sfx, vols.music) / 100 * 0.6;
  }
  function env(g, t, a, peak, r) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + r); }
  function tone(f, dur, o = {}) {
    if (!ok()) return;
    const t = ac.currentTime + (o.delay || 0);
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slide), t + dur);
    if (o.detune) osc.detune.value = o.detune;
    env(g, t, o.a || 0.005, o.vol || 0.2, dur);
    osc.connect(g);
    let out = g;
    if (o.lp) { const f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; g.connect(f2); out = f2; }
    out.connect(o.dest || sfxBus);
    if (o.echo) out.connect(delay);
    osc.start(t); osc.stop(t + (o.a || 0.005) + dur + 0.05);
  }
  function noise(dur, o = {}) {
    if (!ok()) return;
    const t = ac.currentTime + (o.delay || 0);
    const src = ac.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const f = ac.createBiquadFilter(); f.type = o.ft || 'lowpass'; f.frequency.setValueAtTime(o.f || 1000, t); f.Q.value = o.q || 0.7;
    if (o.slide) f.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
    const g = ac.createGain(); env(g, t, o.a || 0.005, o.vol || 0.2, dur);
    src.connect(f); f.connect(g); g.connect(o.dest || sfxBus);
    src.start(t, Math.random()); src.stop(t + (o.a || 0.005) + dur + 0.05);
  }

  // ---------- SFX ----------
  const S = {
    step(surface) {
      if (surface === 'grass') noise(0.06, { f: 900, vol: 0.05, ft: 'bandpass', q: 1 });
      else if (surface === 'wood') { noise(0.04, { f: 600, vol: 0.06 }); tone(140, 0.05, { vol: 0.03, type: 'triangle' }); }
      else if (surface === 'rubble') noise(0.09, { f: 2400, vol: 0.06, ft: 'bandpass', q: 0.8 });
      else noise(0.05, { f: 1500, vol: 0.05, ft: 'highpass' });
    },
    blip() { tone(880, 0.05, { type: 'square', vol: 0.04 }); },
    type() { tone(600 + Math.random() * 200, 0.02, { type: 'square', vol: 0.015 }); },
    select() { tone(660, 0.06, { type: 'square', vol: 0.04 }); tone(990, 0.08, { type: 'square', vol: 0.03, delay: 0.05 }); },
    back() { tone(500, 0.06, { type: 'square', vol: 0.035 }); tone(330, 0.08, { type: 'square', vol: 0.03, delay: 0.05 }); },
    error() { tone(160, 0.15, { type: 'square', vol: 0.05 }); },
    door() { noise(0.25, { f: 400, vol: 0.12 }); tone(90, 0.2, { vol: 0.08, type: 'triangle' }); },
    pickup() { [523, 659, 784].forEach((f, i) => tone(f, 0.12, { type: 'triangle', vol: 0.08, delay: i * 0.06 })); },
    quest() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.25, { type: 'triangle', vol: 0.07, delay: i * 0.09, echo: true })); },
    buzz() { for (let i = 0; i < 2; i++) tone(170, 0.18, { type: 'sawtooth', vol: 0.04, lp: 400, delay: i * 0.25 }); },
    notify() { tone(1318, 0.09, { type: 'sine', vol: 0.08 }); tone(1760, 0.14, { type: 'sine', vol: 0.07, delay: 0.09 }); },
    page() { noise(0.18, { f: 3000, vol: 0.05, ft: 'bandpass', q: 0.5, slide: 1200 }); },
    bell() { [880, 698, 784, 523].forEach((f, i) => { tone(f, 0.9, { vol: 0.07, delay: i * 0.5, echo: true }); tone(f * 2.01, 0.5, { vol: 0.02, delay: i * 0.5 }); }); },
    dig() { noise(0.2, { f: 700, vol: 0.14, ft: 'bandpass', q: 0.6 }); tone(70, 0.12, { vol: 0.08 }); },
    splash() { noise(0.3, { f: 2200, vol: 0.06, ft: 'bandpass', slide: 600 }); },
    eat() { noise(0.05, { f: 1800, vol: 0.05, ft: 'bandpass' }); noise(0.05, { f: 1600, vol: 0.05, ft: 'bandpass', delay: 0.15 }); },
    brush() { for (let i = 0; i < 6; i++) noise(0.07, { f: 4000, vol: 0.03, ft: 'bandpass', q: 2, delay: i * 0.12 }); },
    water() { noise(1.2, { f: 1800, vol: 0.05, ft: 'bandpass', q: 0.4 }); },
    boom(near) {
      const v = near ? 0.9 : 0.35;
      noise(near ? 2.8 : 3.5, { f: near ? 900 : 260, vol: v, slide: 60, a: 0.01 });
      tone(55, near ? 1.6 : 2.4, { vol: v * 0.8, slide: 28, a: 0.01 });
      if (near) noise(1.2, { f: 4000, vol: 0.2, ft: 'highpass', delay: 0.1 });
      noise(4, { f: 180, vol: v * 0.3, delay: 0.4, a: 0.4 });
    },
    siren(dur = 6) {
      if (!ok()) return; const t = ac.currentTime;
      const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1200;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(420, t);
      for (let i = 0; i < dur; i += 2) { o.frequency.linearRampToValueAtTime(820, t + i + 1); o.frequency.linearRampToValueAtTime(420, t + i + 2); }
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.035, t + 1); g.gain.linearRampToValueAtTime(0.0001, t + dur);
      o.connect(f); f.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + dur + .1);
    },
    horn() { [0, 0.9].forEach(d => { tone(233, 0.8, { type: 'sawtooth', vol: 0.06, lp: 900, delay: d, a: 0.05 }); tone(277, 0.8, { type: 'sawtooth', vol: 0.05, lp: 900, delay: d, a: 0.05 }); }); },
    chug(i) { noise(0.12, { f: 300 + (i % 2) * 120, vol: 0.12, ft: 'bandpass', q: 0.8 }); },
    heartbeat() { tone(60, 0.12, { vol: 0.25 }); tone(55, 0.14, { vol: 0.2, delay: 0.22 }); },
    carHonk() { tone(392, 0.25, { type: 'square', vol: 0.025, lp: 1400 }); tone(466, 0.25, { type: 'square', vol: 0.02, lp: 1400 }); },
    thud() { tone(80, 0.25, { vol: 0.2, slide: 40 }); noise(0.2, { f: 300, vol: 0.12 }); },
    sting() { [196, 185].forEach((f, i) => tone(f, 2.5, { type: 'sawtooth', vol: 0.05, lp: 700, delay: i * 0.02, echo: true })); tone(98, 3, { vol: 0.1 }); },
    chime() { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 1.4, { vol: 0.04, delay: i * 0.12, echo: true })); },
  };

  // ---------- Ambience (continuous beds + random events) ----------
  function stopAmb() { const t = ac ? ac.currentTime : 0; ambNodes.forEach(n => { try { if (n.g) { n.g.gain.setTargetAtTime(0.0001, t, 0.6); } if (n.s) n.s.stop(t + 3); } catch (e) { } }); ambNodes = []; }
  function bed(type, o) {
    const t = ac.currentTime; const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.setTargetAtTime(o.vol, t, 1.2); g.connect(ambBus);
    if (type === 'noise') {
      const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      const f = ac.createBiquadFilter(); f.type = o.ft || 'lowpass'; f.frequency.value = o.f; f.Q.value = o.q || 0.5;
      const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = o.lfo || 0.08; lg.gain.value = o.f * 0.5; lfo.connect(lg); lg.connect(f.frequency); lfo.start();
      s.connect(f); f.connect(g); s.start(); ambNodes.push({ g, s }, { s: lfo });
    } else {
      (o.freqs || [55]).forEach((fr, i) => {
        const s = ac.createOscillator(); s.type = o.wave || 'sine'; s.frequency.value = fr; s.detune.value = (i % 2 ? 7 : -7);
        const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp || 400;
        s.connect(f); f.connect(g); s.start(); ambNodes.push({ s });
      });
      ambNodes.push({ g });
    }
  }
  function setAmb(mode) {
    if (mode === ambMode) return; ambMode = mode;
    if (!ac) return; stopAmb();
    switch (mode) {
      case 'indoor': bed('noise', { f: 300, vol: 0.02 }); break;
      case 'outdoor': bed('noise', { f: 700, vol: 0.035, lfo: 0.06, ft: 'bandpass' }); break;
      case 'night': bed('noise', { f: 500, vol: 0.025, ft: 'bandpass' }); break;
      case 'school': bed('noise', { f: 500, vol: 0.04, ft: 'bandpass', q: 1.2 }); break;
      case 'tense': bed('noise', { f: 400, vol: 0.05, lfo: 0.1 }); bed('osc', { freqs: [55, 58.3], vol: 0.03, lp: 200 }); break;
      case 'ruin': bed('noise', { f: 350, vol: 0.08, lfo: 0.13, ft: 'bandpass', q: 0.8 }); bed('osc', { freqs: [41.2, 43.65, 61.7], vol: 0.04, lp: 180, wave: 'sawtooth' }); break;
      case 'void': bed('noise', { f: 250, vol: 0.09, lfo: 0.05 }); bed('osc', { freqs: [36.7, 38.9], vol: 0.05, lp: 140, wave: 'sawtooth' }); break;
      case 'meadow': bed('noise', { f: 1100, vol: 0.05, lfo: 0.09, ft: 'bandpass' }); break;
      case 'alley': bed('noise', { f: 200, vol: 0.05 }); bed('osc', { freqs: [60, 120.5], vol: 0.015, lp: 300 }); break;
    }
  }
  function chirp(base = 2600) { const n = 2 + (Math.random() * 4 | 0); for (let i = 0; i < n; i++) tone(base + Math.random() * 1400, 0.06, { vol: 0.025, slide: base * 0.7 + Math.random() * 800, delay: i * 0.09, dest: ambBus }); }
  function cricket() { for (let i = 0; i < 6; i++) tone(4300, 0.025, { vol: 0.012, delay: i * 0.05, dest: ambBus }); }
  function crow() { noise(0.25, { f: 900, vol: 0.05, ft: 'bandpass', q: 4, dest: ambBus }); noise(0.25, { f: 850, vol: 0.04, ft: 'bandpass', q: 4, delay: 0.35, dest: ambBus }); }
  function murmur() { for (let i = 0; i < 4; i++) tone(180 + Math.random() * 120, 0.15, { type: 'triangle', vol: 0.008, lp: 600, delay: i * 0.13, dest: ambBus }); }

  // ---------- Generative music ----------
  const scales = {
    calm: [0, 2, 4, 7, 9, 12, 14, 16],
    meadow: [0, 2, 4, 6, 7, 9, 11, 12, 14],
    tense: [0, 1, 3, 7, 8, 12],
    dread: [0, 1, 6, 7],
  };
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function setMusic(mode) { if (mode === musicMode) return; musicMode = mode; step = 0; if (ac) nextNote = ac.currentTime + 0.5; }
  function musicTick() {
    if (!ok() || musicMode === 'none') return;
    while (nextNote < ac.currentTime + 0.25) {
      const t0 = nextNote - ac.currentTime;
      const sc = scales[musicMode] || scales.calm;
      if (musicMode === 'calm') {
        const root = [60, 57, 53, 55][Math.floor(step / 16) % 4];
        if (step % 16 === 0) [0, 4, 7].forEach(i => tone(mtof(root - 12 + i + (i === 4 && root === 57 ? -1 : 0)), 3.6, { type: 'sine', vol: 0.03, a: 0.6, delay: t0, dest: musicBus }));
        if (Math.random() < 0.55) tone(mtof(root + sc[(Math.random() * sc.length) | 0]), 0.6, { type: 'triangle', vol: 0.045, delay: t0, dest: musicBus, echo: true });
        nextNote += 0.3;
      } else if (musicMode === 'meadow') {
        const root = [62, 67, 64, 60][Math.floor(step / 12) % 4];
        if (step % 12 === 0) [0, 7, 16].forEach(i => tone(mtof(root - 12 + i), 4.2, { type: 'sine', vol: 0.035, a: 1, delay: t0, dest: musicBus }));
        tone(mtof(root + sc[(step * 3 + (Math.random() * 3 | 0)) % sc.length]), 0.9, { type: 'triangle', vol: 0.035, delay: t0, dest: musicBus, echo: true });
        nextNote += 0.36;
      } else if (musicMode === 'tense') {
        if (step % 8 === 0) tone(mtof(36), 2.6, { type: 'sawtooth', vol: 0.03, lp: 300, delay: t0, dest: musicBus });
        if (Math.random() < 0.3) tone(mtof(60 + sc[(Math.random() * sc.length) | 0]), 1.2, { type: 'sine', vol: 0.03, delay: t0, dest: musicBus, echo: true });
        nextNote += 0.5;
      } else if (musicMode === 'dread') {
        if (step % 6 === 0) { tone(mtof(31), 4, { type: 'sawtooth', vol: 0.035, lp: 160, delay: t0, dest: musicBus }); tone(mtof(37), 4, { type: 'sawtooth', vol: 0.02, lp: 160, delay: t0, dest: musicBus }); }
        if (Math.random() < 0.12) tone(mtof(72 + sc[(Math.random() * sc.length) | 0]), 2, { type: 'sine', vol: 0.018, delay: t0, dest: musicBus, echo: true });
        nextNote += 0.7;
      } else if (musicMode === 'ending') {
        const seq = [69, 72, 76, 74, 72, 69, 67, 64];
        tone(mtof(seq[step % 8]), 1.4, { type: 'triangle', vol: 0.04, delay: t0, dest: musicBus, echo: true });
        if (step % 8 === 0) tone(mtof(45), 5, { type: 'sine', vol: 0.05, a: 1, delay: t0, dest: musicBus });
        nextNote += 0.7;
      } else nextNote += 0.5;
      step++;
    }
  }
  function update(dt) {
    if (!ok()) return;
    musicTick();
    evT -= dt; if (evT > 0) return;
    evT = 0.6 + Math.random() * 2.2;
    const r = Math.random();
    if (ambMode === 'outdoor' && r < 0.45) chirp();
    if (ambMode === 'meadow' && r < 0.7) chirp(2200 + Math.random() * 1500);
    if (ambMode === 'night' && r < 0.6) cricket();
    if (ambMode === 'school' && r < 0.5) murmur();
    if ((ambMode === 'ruin' || ambMode === 'void') && r < 0.12) crow();
    if (ambMode === 'tense' && r < 0.04) S.siren(5);
  }
  return { init, setVolumes, setAmb, setMusic, update, sfx: S, get ctx() { return ac; }, get vols() { return vols; } };
})();
