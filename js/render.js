// Canvas setup, pixel scaling, lighting composite, bloom, particles pool, vignette.
G.R = (() => {
  const R = { W: 320, H: 200, scale: 3 };
  R.cv = document.getElementById('px');
  R.view = document.getElementById('view');
  R.ctx = document.createElement('canvas').getContext('2d');
  R.light = document.createElement('canvas'); R.lctx = R.light.getContext('2d');
  R.mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };

  R.resize = function () {
    const iw = window.innerWidth, ih = window.innerHeight, portrait = ih > iw * 1.05;
    this.W = 320; this.H = 180;
    let s = Math.min(iw / 320, (portrait ? ih * .6 : ih) / 180); const si = Math.floor(s); if (!portrait && si >= 1 && si / s > .8) s = si;
    const w = 320 * s, h = 180 * s, x = (iw - w) / 2, y = portrait ? Math.max(104, ih * .13) : (ih - h) / 2;
    Object.assign(this.view.style, { width: w + 'px', height: h + 'px', left: x + 'px', top: y + 'px' }); if (G.PX) G.PX.layout();
    this.scale = s; this.rect = { x, y, w, h }; this.portrait = portrait;
    this.light.width = this.W; this.light.height = this.H;
    this.ctx.imageSmoothingEnabled = false;
    this._vig = null;
    document.documentElement.style.setProperty('--px', s + 'px'); if (G.ui && G.ui.nav && G.world && G.world.view) G.ui.nav();
  };

  // cached radial glow sprites
  const glowCache = new Map();
  R.glow = function (col, size = 64, hard = 0) {
    const k = col + size + hard; if (glowCache.has(k)) return glowCache.get(k);
    const [c, x] = R.mk(size, size); const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, col); g.addColorStop(hard || 0.25, G.U.rgba(col, 0.55)); g.addColorStop(1, G.U.rgba(col, 0));
    x.fillStyle = g; x.fillRect(0, 0, size, size); glowCache.set(k, c); return c;
  };

  // Lighting: ambient multiply with additive light sources
  R.lighting = function (amb, lights, camx, camy, t) {
    const l = this.lctx;
    l.globalCompositeOperation = 'source-over';
    l.fillStyle = `rgb(${amb[0] | 0},${amb[1] | 0},${amb[2] | 0})`; l.fillRect(0, 0, this.W, this.H);
    l.globalCompositeOperation = 'lighter';
    for (const L of lights) {
      const fl = L.flicker ? (0.85 + Math.sin(t * 13 + L.x) * 0.06 + Math.random() * L.flicker) : 1;
      const r = L.r * fl, x = L.x - camx, y = L.y - camy;
      if (x + r < 0 || y + r < 0 || x - r > this.W || y - r > this.H) continue;
      l.globalAlpha = (L.a == null ? 1 : L.a) * Math.min(1, fl);
      if (L.rect) { l.drawImage(R.glow(L.col, 64, 0.5), x - L.rect[0] / 2, y - L.rect[1] / 2, L.rect[0], L.rect[1]); }
      else l.drawImage(R.glow(L.col, 64), x - r, y - r, r * 2, r * 2);
    }
    l.globalAlpha = 1;
    const c = this.ctx; c.globalCompositeOperation = 'multiply'; c.drawImage(this.light, 0, 0); c.globalCompositeOperation = 'source-over';
  };
  R.bloom = function (lights, camx, camy, strength, t) {
    if (strength <= 0.01) return;
    const c = this.ctx; c.globalCompositeOperation = 'lighter';
    for (const L of lights) {
      if (!L.bloom) continue;
      const x = L.bx != null ? L.bx : L.x, y = L.by != null ? L.by : L.y; const s = L.bloom;
      const sx = x - camx, sy = y - camy; if (sx < -s || sy < -s || sx > this.W + s || sy > this.H + s) continue;
      c.globalAlpha = strength * (L.flicker ? 0.8 + Math.random() * 0.2 : 1) * 0.5;
      c.drawImage(R.glow(L.bcol || L.col, 32), sx - s, sy - s, s * 2, s * 2);
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  };
  R.vignette = function (strength, col = '0,0,0') {
    const k = strength.toFixed(2) + col;
    if (!this._vig || this._vigK !== k) {
      const [c, x] = R.mk(this.W, this.H);
      const g = x.createRadialGradient(this.W / 2, this.H / 2, Math.min(this.W, this.H) * 0.35, this.W / 2, this.H / 2, Math.max(this.W, this.H) * 0.75);
      g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${strength})`);
      x.fillStyle = g; x.fillRect(0, 0, this.W, this.H); this._vig = c; this._vigK = k;
    }
    this.ctx.drawImage(this._vig, 0, 0);
  };

  // ---------- particles ----------
  const N = 700, pool = [];
  for (let i = 0; i < N; i++) pool.push({ on: false });
  R.spawn = function (o) {
    for (let i = 0; i < N; i++) { const p = pool[i]; if (!p.on) { p.on = true; p.x = o.x; p.y = o.y; p.vx = o.vx || 0; p.vy = o.vy || 0; p.life = p.max = o.life || 2; p.type = o.type || 'dust'; p.col = o.col || '#fff'; p.s = o.s || 1; p.g = o.g || 0; p.ph = Math.random() * 6.28; p.fg = !!o.fg; p.add = !!o.add; return p; } }
    return null;
  };
  R.clearParticles = () => pool.forEach(p => p.on = false);
  R.updateParticles = function (dt, t) {
    for (let i = 0; i < N; i++) {
      const p = pool[i]; if (!p.on) continue;
      p.life -= dt; if (p.life <= 0) { p.on = false; continue; }
      if (p.type === 'leaf' || p.type === 'petal') { p.vx += Math.sin(t * 2 + p.ph) * 8 * dt; }
      if (p.type === 'dust' || p.type === 'mote') { p.vx += Math.sin(t + p.ph) * 2 * dt; p.vy += Math.cos(t * 0.7 + p.ph) * 2 * dt; }
      if (p.type === 'smoke') { p.s += dt * 3; p.vx += 4 * dt; }
      if (p.type === 'ember') { p.vx += Math.sin(t * 5 + p.ph) * 10 * dt; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    }
  };
  R.drawParticles = function (camx, camy, fg) {
    const c = this.ctx;
    for (let i = 0; i < N; i++) {
      const p = pool[i]; if (!p.on || p.fg !== fg) continue;
      const x = Math.round(p.x - camx), y = Math.round(p.y - camy);
      if (x < -20 || y < -20 || x > this.W + 20 || y > this.H + 20) continue;
      const k = p.life / p.max;
      if (p.type === 'smoke') {
        c.globalAlpha = Math.min(0.5, k * 0.6); c.fillStyle = p.col; const s = p.s | 0;
        c.fillRect(x - s, y - s / 2, s * 2, s); c.fillRect(x - s / 2, y - s, s, s * 2);
      } else if (p.type === 'leaf' || p.type === 'petal') {
        c.globalAlpha = Math.min(1, k * 3); c.fillStyle = p.col; c.fillRect(x, y, 2, 1); if ((p.ph + p.life * 4) % 2 > 1) c.fillRect(x + 1, y + 1, 1, 1);
      } else if (p.add) {
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, k * 2) * (0.6 + 0.4 * Math.sin(p.ph + p.life * 6));
        c.fillStyle = p.col; c.fillRect(x, y, p.s, p.s);
        c.globalCompositeOperation = 'source-over';
      } else {
        c.globalAlpha = Math.min(1, k * 2); c.fillStyle = p.col; c.fillRect(x, y, p.s, p.s);
      }
    }
    c.globalAlpha = 1;
  };
  window.addEventListener('resize', () => { R.resize(); G.cam && G.world && G.world.scene && G.cam.snap(); });
  R.resize();
  return R;
})();
