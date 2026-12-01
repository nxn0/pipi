// First-person interiors: one-point-perspective rooms and furniture boxes, plus figures in view.
(() => {
  const P = G.PT, U = G.U, A = G.A, r = P.r;
  // room: back wall rect, vanishing point. Returns geometry used by rp/rbox.
  P.room = (c, o) => {
    const W = P.W, H = P.H;
    const rm = { vx: o.vx ?? 160, vy: o.vy ?? 82, bx0: o.b[0], by0: o.b[1], bx1: o.b[2], by1: o.b[3] };
    const p = (a, h, s) => P.rp(rm, a, h, s);
    const smax = 14;
    const wallR = P.ramp(o.wall || '#e8d8c0'), floorR = P.ramp(o.floor || '#a8744a');
    // ceiling
    P.fill(c, [p(0, 1, smax), p(1, 1, smax), p(1, 1, 1), p(0, 1, 1)], o.ceil || U.shade(o.wall || '#e8d8c0', -.25));
    // side walls
    P.fill(c, [p(0, 1, smax), p(0, 1, 1), p(0, 0, 1), p(0, 0, smax)], wallR[2]);
    P.fill(c, [p(1, 1, smax), p(1, 1, 1), p(1, 0, 1), p(1, 0, smax)], wallR[1]);
    // back wall
    r(c, rm.bx0, rm.by0, rm.bx1 - rm.bx0, rm.by1 - rm.by0, wallR[3]);
    // wallpaper pattern
    const pat = o.pattern, rng = U.rng(o.seed || 3);
    if (pat === 'stripe') for (let x = rm.bx0 + 2; x < rm.bx1; x += 6) r(c, x, rm.by0, 2, rm.by1 - rm.by0, wallR[2]);
    if (pat === 'dots' || pat === 'flower') for (let y = rm.by0 + 4; y < rm.by1 - 4; y += 7) for (let x = rm.bx0 + ((y / 7 | 0) % 2) * 4 + 2; x < rm.bx1; x += 8) { P.px(c, x, y, wallR[2]); if (pat === 'flower') { P.px(c, x + 1, y, wallR[4]); P.px(c, x, y + 1, wallR[2]); } }
    if (pat === 'tile') { for (let y = rm.by0; y < rm.by1; y += 6) r(c, rm.bx0, y, rm.bx1 - rm.bx0, 1, wallR[2]); for (let y = rm.by0; y < rm.by1; y += 6) for (let x = rm.bx0 + ((y / 6 | 0) % 2) * 3; x < rm.bx1; x += 6) r(c, x, y, 1, 6, wallR[2]); }
    if (pat === 'panel') { const ph = (rm.by1 - rm.by0) * .4; r(c, rm.bx0, rm.by1 - ph, rm.bx1 - rm.bx0, ph, wallR[2]); r(c, rm.bx0, rm.by1 - ph, rm.bx1 - rm.bx0, 1, wallR[4]); for (let x = rm.bx0 + 4; x < rm.bx1 - 8; x += 16) { r(c, x, rm.by1 - ph + 3, 12, ph - 6, wallR[1]); r(c, x + 1, rm.by1 - ph + 4, 10, ph - 8, wallR[2]); } }
    // side wall stripes in perspective
    if (pat === 'stripe') for (let s = 1.1; s < smax; s *= 1.15) { const a = p(0, 1, s), b = p(0, 0, s); P.line(c, a[0], a[1], b[0], b[1], wallR[1]); }
    // floor
    P.fill(c, [p(0, 0, 1), p(1, 0, 1), p(1, 0, smax), p(0, 0, smax)], floorR[2]);
    if (o.floorType === 'tile') {
      for (let a = 0; a <= 1.001; a += 1 / 10) { const q = p(a, 0, 1), e = p(a, 0, smax); P.line(c, q[0], q[1], e[0], e[1], floorR[1]); }
      for (let s = 1; s < smax; s *= 1.18) { const q = p(0, 0, s), e = p(1, 0, s); P.line(c, q[0], q[1], e[0], e[1], floorR[1]); }
      for (let s = 1, k = 0; s < smax; s *= 1.18, k++) for (let a = 0; a < 1; a += 1 / 10) if ((k + Math.round(a * 10)) % 2) { const q = p(a, 0, s), e = p(a + .1, 0, s * 1.18); P.fill(c, [q, [e[0], q[1]], e, [q[0], e[1]]], floorR[3]); }
    } else {
      for (let a = -1; a <= 2; a += 1 / 14) { const q = p(a, 0, 1), e = p(a, 0, smax); P.line(c, q[0], q[1], e[0], e[1], floorR[1]); }
      for (let i = 0; i < 90; i++) { const a = rng() * 1.2 - .1, s = 1 + rng() * 3, q = p(a, 0, s), e = p(a + .06, 0, s); P.line(c, q[0], q[1], e[0], e[1], rng() < .5 ? floorR[1] : floorR[3]); }
      for (let i = 0; i < 300; i++) { const q = p(rng(), 0, 1 + rng() * 3); P.px(c, q[0], q[1], floorR[rng() < .5 ? 3 : 1]); }
    }
    // skirting along back + sides, cornice
    r(c, rm.bx0, rm.by1 - 3, rm.bx1 - rm.bx0, 3, o.skirt || '#f4efe6'); r(c, rm.bx0, rm.by1 - 3, rm.bx1 - rm.bx0, 1, '#ffffff');
    for (const a of [0, 1]) { const q = p(a, .06, 1), e = p(a, .06, smax); P.line(c, q[0], q[1], e[0], e[1], o.skirt || '#f4efe6'); const q2 = p(a, 0, 1), e2 = p(a, 0, smax); P.line(c, q2[0], q2[1], e2[0], e2[1], '#2a2026'); }
    r(c, rm.bx0, rm.by0, rm.bx1 - rm.bx0, 2, U.shade(o.wall || '#e8d8c0', -.15));
    // corner edges
    P.line(c, rm.bx0, rm.by0, rm.bx0, rm.by1, wallR[1]); P.line(c, rm.bx1, rm.by0, rm.bx1, rm.by1, wallR[0]);
    // floor shading near walls (ambient occlusion)
    for (let i = 0; i < 4; i++) { const q = p(0, 0, 1 + i * .02), e = p(1, 0, 1 + i * .02); P.line(c, q[0], q[1] + i, e[0], e[1] + i, U.rgba('#1a1020', .25 - i * .05)); }
    return rm;
  };
  P.rp = (rm, a, h, s) => {
    const bx = U.lerp(rm.bx0, rm.bx1, a), by = U.lerp(rm.by1, rm.by0, h);
    return [rm.vx + (bx - rm.vx) * s, rm.vy + (by - rm.vy) * s];
  };
  // furniture box in room space; draws visible faces; returns front face rect
  P.rbox = (c, rm, a0, a1, h0, h1, s0, s1, col, o = {}) => {
    if (o.legs) { // table: thin top on four legs
      const lw = (a1 - a0) * .06, ld = (s1 - s0) * .08, R2 = P.ramp(col);
      for (const [la, ls] of [[a0 + lw, s0 + ld], [a1 - lw * 2, s0 + ld], [a0 + lw, s1 - ld * 2], [a1 - lw * 2, s1 - ld * 2]]) P.rbox(c, rm, la, la + lw, h0, h1 - .03, ls, ls + ld, col, { R: [R2[0], R2[0], R2[1], R2[1], R2[2], R2[3]], shadow: false });
      return P.rbox(c, rm, a0, a1, h1 - .035, h1, s0, s1, col, { R: o.R, shadow: false });
    }
    const R = o.R || P.ramp(col), p = (a, h, s) => P.rp(rm, a, h, s);
    // top (if below eye)
    const topY = p(a0, h1, s1)[1];
    if (topY > rm.vy) P.fill(c, [p(a0, h1, s0), p(a1, h1, s0), p(a1, h1, s1), p(a0, h1, s1)], R[4]);
    else P.fill(c, [p(a0, h0, s0), p(a1, h0, s0), p(a1, h0, s1), p(a0, h0, s1)], R[1]);
    // side faces facing the viewer's centre
    const fl = p(a0, 0, s1)[0], fr = p(a1, 0, s1)[0];
    if (fl > rm.vx) P.fill(c, [p(a0, h0, s0), p(a0, h1, s0), p(a0, h1, s1), p(a0, h0, s1)], R[2]);
    if (fr < rm.vx) P.fill(c, [p(a1, h0, s0), p(a1, h1, s0), p(a1, h1, s1), p(a1, h0, s1)], R[2]);
    const q0 = p(a0, h1, s1), q1 = p(a1, h0, s1);
    const f = [Math.round(q0[0]), Math.round(q0[1]), Math.round(q1[0] - q0[0]), Math.round(q1[1] - q0[1])];
    r(c, f[0], f[1], f[2], f[3], R[3]);
    r(c, f[0], f[1], f[2], 1, R[4]); r(c, f[0], f[1] + f[3] - 1, f[2], 1, R[1]); r(c, f[0], f[1], 1, f[3], R[2]);
    if (o.shadow !== false) { const g0 = p(a0 - .01, 0, s1 + .02), g1 = p(a1 + .01, 0, s1 + .02); r(c, g0[0], g0[1], g1[0] - g0[0], 2, 'rgba(20,10,20,.35)'); }
    return f;
  };
  P.rfloor = (c, rm, a0, a1, s0, s1, col) => { const p = (a, s) => P.rp(rm, a, 0, s); P.fill(c, [p(a0, s0), p(a1, s0), p(a1, s1), p(a0, s1)], col); };
  P.rwall = (rm, a0, a1, h0, h1) => { const q0 = P.rp(rm, a0, h1, 1), q1 = P.rp(rm, a1, h0, 1); return [Math.round(q0[0]), Math.round(q0[1]), Math.round(q1[0] - q0[0]), Math.round(q1[1] - q0[1])]; };
  P.rside = (rm, side, s0, s1, h0, h1) => [P.rp(rm, side, h1, s0), P.rp(rm, side, h1, s1), P.rp(rm, side, h0, s1), P.rp(rm, side, h0, s0)];
  // window cut into a wall: transparent glass region (dynamic sky shows through)
  P.cutWindow = (c, x, y, w, h, o = {}) => {
    const fr = o.frame || '#f2ece0';
    c.clearRect(x, y, w, h);
    r(c, x - 2, y - 2, w + 4, 2, fr); r(c, x - 2, y + h, w + 4, 3, fr); r(c, x - 2, y, 2, h, fr); r(c, x + w, y, 2, h, fr);
    r(c, x - 3, y + h + 2, w + 6, 1, U.shade(fr, -.3));
    if (!o.noMull) { r(c, x + w / 2 - .5, y, 1, h, fr); r(c, x, y + h / 2, w, 1, fr); }
    if (o.broken) { const rng = U.rng(x + y); for (let i = 0; i < 5; i++) { const sx = x + rng() * w; P.fill(c, [[sx, y], [sx + 3, y], [sx + 1, y + 3 + rng() * h * .3]], 'rgba(200,220,230,.8)'); } }
    if (o.curtain) { const cw = Math.max(3, w * .22); for (const cx of [x - 3, x + w + 3 - cw]) { r(c, cx, y - 4, cw, h + 8, o.curtain); for (let i = 1; i < cw; i += 2) r(c, cx + i, y - 4, 1, h + 8, U.shade(o.curtain, -.15)); r(c, cx, y + h + 3, cw, 1, U.shade(o.curtain, -.3)); } r(c, x - 6, y - 5, w + 12, 1, '#6a4a30'); }
    return [x, y, w, h];
  };
  P.frame = (c, x, y, w, h, o = {}) => { r(c, x, y, w, h, o.frame || '#6a4a30'); r(c, x + 1, y + 1, w - 2, h - 2, o.bg || '#8ac0e0'); if (o.paint) o.paint(c, x + 1, y + 1, w - 2, h - 2); r(c, x, y + h, w, 1, 'rgba(0,0,0,.25)'); };
  P.plant = (c, x, gy, s) => { r(c, x - 3 * s, gy - 5 * s, 6 * s, 5 * s, '#b8603e'); r(c, x - 3 * s, gy - 5 * s, 6 * s, s, '#d88060'); const rng = U.rng(x | 0); for (let i = 0; i < 5; i++) P.blob(c, x + (rng() - .5) * 6 * s, gy - 7 * s - rng() * 5 * s, 2.5 * s, P.R.leaf2, rng); };
  P.lampTable = (c, x, gy, s) => { r(c, x - s, gy - 6 * s, 2 * s, 6 * s, '#6a5a48'); P.fill(c, [[x - 4 * s, gy - 6 * s], [x + 4 * s, gy - 6 * s], [x + 2.5 * s, gy - 11 * s], [x - 2.5 * s, gy - 11 * s]], '#f4dca0'); r(c, x - 4 * s, gy - 6 * s, 8 * s, 1, '#c8a060'); return [x, gy - 8 * s]; };
  // interior damage: cracks, fallen plaster, debris, tilted stuff, ceiling breach
  P.indamage = (c, rm, d, seed) => {
    if (d <= 0) return { holes: [] };
    const rng = U.rng(seed);
    for (let i = 0; i < d * 4; i++) { let x = U.lerp(rm.bx0, rm.bx1, rng()), y = U.lerp(rm.by0, rm.by1, rng() * .7); for (let k = 0; k < 8 + d * 5; k++) { P.px(c, x, y, '#3a2e30'); x += (rng() * 3 | 0) - 1; y += rng() < .7 ? 1 : 0; } }
    if (d >= 2) for (let i = 0; i < d * 2; i++) { const a = rng(), s = 1.2 + rng() * 2; const [x, y] = P.rp(rm, a, 0, s); P.rubble(c, x - 6 * s, y + 1, 12 * s, 3 * s, { seed: seed + i }); }
    if (d >= 2) for (let i = 0; i < d * 3; i++) { const x = U.lerp(rm.bx0, rm.bx1, rng()), y = U.lerp(rm.by0, rm.by1, rng()); P.fill(c, [[x, y], [x + 3 + rng() * 6, y + rng() * 2], [x + 2 + rng() * 4, y + 3 + rng() * 4]], '#a89a88'); }
    const holes = [];
    if (d >= 3) { // ceiling breach — sky visible through it
      const a0 = .2 + rng() * .3, a1 = a0 + .25 + rng() * .2, s0 = 1.3, s1 = 2.2;
      const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push(P.rp(rm, U.lerp(a0, a1, t), 1, s0 + (rng() - .5) * .2)); } for (let k = 8; k >= 0; k--) { const t = k / 8; pts.push(P.rp(rm, U.lerp(a0, a1, t), 1, s1 + (rng() - .5) * .3)); }
      P.clearPoly(c, pts);
      for (let k = 0; k < pts.length - 1; k++) P.line(c, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], '#8a7a68');
      for (let k = 0; k < 3; k++) { const q = P.rp(rm, U.lerp(a0, a1, rng()), 1, U.lerp(s0, s1, rng())), e = P.rp(rm, U.lerp(a0, a1, rng()), .4 + rng() * .3, 1.6 + rng()); P.line(c, q[0], q[1], e[0], e[1], '#5a4030', 2); P.line(c, q[0] + 2, q[1], e[0] + 2, e[1], '#3a2820'); }
      const [fx, fy] = P.rp(rm, (a0 + a1) / 2, 0, 1.8); P.rubble(c, fx - 30, fy + 2, 60, 16, { seed: seed + 9, beam: true });
      holes.push(pts);
    }
    if (d >= 3) P.haze(c, 0, 0, P.W, P.H, '#7a6a5a', .08, .14);
    return { holes };
  };

  // ---------- figures standing in view (reuse sprite frames, integer scaled) ----------
  P.figure = (c, L, x, gy, k, dir = 'down', pose = 'idle', f = 0) => {
    const fr = G.CH.frame(L, dir, pose, f);
    A.ell(c, x, gy, 5 * k, 1.5 * k, 'rgba(10,8,16,.35)');
    c.drawImage(fr, Math.round(x - 8 * k), Math.round(gy - 25 * k), 16 * k, 26 * k);
  };
  P.tiny = (c, x, gy, h, col, ph = 0) => { // distant pedestrian
    const w = Math.max(1, h * .3 | 0);
    r(c, x, gy - h, w, h * .55, col); r(c, x, gy - h - Math.max(1, h * .2), w, Math.max(1, h * .2), '#d8b090');
    const step = (ph | 0) % 2; r(c, x - (step ? 0 : 0), gy - h * .45, 1, h * .45, '#2a2a34'); r(c, x + w - 1 + (step ? 1 : 0), gy - h * .45, 1, h * .45, '#2a2a34');
  };
})();
