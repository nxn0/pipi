// Smooth follow camera with shake, cinematic pans and scene clamping.
G.cam = (() => {
  const c = { x: 0, y: 0, tx: 0, ty: 0, shake: 0, shakeT: 0, ox: 0, oy: 0, target: null, pan: null, zoomLead: 0 };
  c.snap = function () { this.update(0, true); };
  c.update = function (dt, snap) {
    const R = G.R, sc = G.world.scene; if (!sc) return;
    if (this.pan) {
      const p = this.pan; p.t += dt; const k = G.U.smooth(Math.min(1, p.t / p.dur));
      this.tx = G.U.lerp(p.x0, p.x1, k); this.ty = G.U.lerp(p.y0, p.y1, k);
      if (p.t >= p.dur && p.done) { const d = p.done; p.done = null; d(); }
    } else if (this.target) {
      const t = this.target; const lead = 10;
      const ax = t.vx ? Math.sign(t.vx) * lead : 0, ay = t.vy ? Math.sign(t.vy) * lead * 0.6 : 0;
      this.tx = t.x + ax - R.W / 2; this.ty = t.y - 10 + ay - R.H / 2;
    }
    // clamp / center small maps
    const clampAxis = (v, size, view) => size <= view ? (size - view) / 2 : G.U.clamp(v, 0, size - view);
    const tx = clampAxis(this.tx, sc.w, R.W), ty = clampAxis(this.ty, sc.h, R.H);
    if (snap) { this.x = tx; this.y = ty; }
    else { const k = 1 - Math.pow(0.0025, dt); this.x += (tx - this.x) * k; this.y += (ty - this.y) * k; }
    if (this.shakeT > 0) {
      this.shakeT -= dt; const a = this.shake * Math.max(0, this.shakeT);
      this.ox = Math.round((Math.random() * 2 - 1) * a); this.oy = Math.round((Math.random() * 2 - 1) * a);
    } else { this.ox = this.oy = 0; }
  };
  c.doShake = function (amp, dur) { this.shake = Math.max(this.shake * (this.shakeT > 0 ? 1 : 0), amp / Math.max(dur, 0.01)); this.shakeT = Math.max(this.shakeT, dur); };
  c.panTo = function (x, y, dur) {
    return new Promise(res => { this.pan = { x0: this.tx, y0: this.ty, x1: x - G.R.W / 2, y1: y - G.R.H / 2, t: 0, dur, done: res }; });
  };
  c.release = function () { this.pan = null; };
  Object.defineProperty(c, 'rx', { get() { return Math.round(this.x) + this.ox; } });
  Object.defineProperty(c, 'ry', { get() { return Math.round(this.y) + this.oy; } });
  return c;
})();
