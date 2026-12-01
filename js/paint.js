// First-person pixel painter: crisp scanline polygons, dithered gradients, hue-shifted ramps,
// foliage, mountains, skylines, perspective streets, facades and drawn destruction.
G.PT = (() => {
  const U = G.U, A = G.A;
  const P = { W: 320, H: 180, VX: 160, HY: 92, F: 150, CH: 1.6 };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  P.bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
  const r = P.r = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  P.px = (c, x, y, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); };
  P.cam = (o = {}) => { P.VX = o.vx ?? 160; P.HY = o.hy ?? 92; P.F = o.f ?? 150; P.CH = o.ch ?? 1.6; };
  P.pr = (X, Y, Z) => [P.VX + X * P.F / Z, P.HY + (P.CH - Y) * P.F / Z];
  P.sc = Z => P.F / Z; // pixels per metre at depth Z

  // ---------- crisp polygon fill (even-odd scanline) ----------
  P.fill = (c, pts, col) => {
    let y0 = 1e9, y1 = -1e9; for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    y0 = Math.max(0, Math.round(y0)); y1 = Math.min(c.canvas.height - 1, Math.round(y1));
    if (col) c.fillStyle = col; const n = pts.length, xs = [];
    for (let y = y0; y <= y1; y++) {
      const sy = y + .5; xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) { const xa = Math.round(xs[k]), xb = Math.round(xs[k + 1]); if (xb > xa) c.fillRect(xa, y, xb - xa, 1); }
    }
  };
  P.clearPoly = (c, pts) => { c.save(); c.globalCompositeOperation = 'destination-out'; P.fill(c, pts, '#000'); c.restore(); };
  P.line = (c, x0, y0, x1, y1, col, w = 1) => { if (w <= 1) return A.line(c, x0, y0, x1, y1, col); for (let i = 0; i < w; i++) A.line(c, x0 + i, y0, x1 + i, y1, col); };

  // ---------- colour ramps ----------
  P.ramp = (base, n = 6, cool = '#1a1a34', warm = '#fff0c4', k = 1) => {
    const dark = U.mix(base, cool, .62 * k), light = U.mix(base, warm, .58 * k), out = [];
    for (let i = 0; i < n; i++) { const t = i / (n - 1); out.push(t < .5 ? U.mix(dark, base, t * 2) : U.mix(base, light, (t - .5) * 2)); }
    return out;
  };
  P.R = {
    leaf: ['#16281f', '#1f3d2e', '#2c5a3a', '#467a40', '#77a24c', '#c2cf6c'],
    leaf2: ['#1a2a24', '#25443a', '#336044', '#4f8448', '#86b05a', '#d8e08a'],
    autumn: ['#3a2026', '#6a3428', '#a8562e', '#d88842', '#f2b660', '#ffe2a0'],
    cherry: ['#4a2236', '#7e4060', '#b86c8c', '#e49ab4', '#f8c6d6', '#fff0f4'],
    dead: ['#1c1614', '#2e2420', '#463428', '#5e4834', '#7a6046', '#9a7c5a'],
    pine: ['#0f1e1e', '#16302c', '#1f4538', '#2e6046', '#4a7c52', '#7aa466'],
    bark: ['#1e1418', '#33221e', '#4e3426', '#6e4a32', '#946644', '#b8885a'],
    rock: ['#25202c', '#3e343c', '#5e4c4a', '#86685a', '#b08c70', '#dcbc94'],
    grass: ['#17301e', '#234a26', '#33662c', '#4f8634', '#7aa840', '#b8cc60'],
    dry: ['#2a2418', '#463a22', '#66582e', '#8a7a3c', '#b09e52', '#d6c47a'],
    concrete: ['#2a2830', '#46424a', '#68625e', '#8e867a', '#b4aa98', '#d8ccb4'],
    rubble: ['#221e22', '#3c3434', '#5c524c', '#857868', '#ac9c86', '#d4c4a8'],
    water: ['#0e2238', '#173a58', '#245878', '#3a7c98', '#68a8b8', '#b8e0e0'],
  };

  // ---------- dithered gradient ----------
  // banded gradient: solid bands with a short dithered seam between them (pixel-art sky style)
  P.grad = (c, x, y, w, h, cols, horiz, seam = .22) => {
    const n = cols.length;
    if (horiz) { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const t = i / Math.max(1, w - 1) * (n - 1), k = Math.min(n - 2, Math.floor(t)), f = t - k; c.fillStyle = (f > 1 - seam && (f - (1 - seam)) / seam > P.bay(x + i, y + j)) ? cols[k + 1] : cols[k]; c.fillRect(x + i, y + j, 1, 1); } return; }
    for (let j = 0; j < h; j++) {
      const t = j / Math.max(1, h - 1) * (n - 1), k = Math.min(n - 2, Math.floor(t)), f = t - k;
      if (f <= 1 - seam) { c.fillStyle = cols[k]; c.fillRect(x, y + j, w, 1); continue; }
      const q = (f - (1 - seam)) / seam;
      c.fillStyle = cols[k]; c.fillRect(x, y + j, w, 1); c.fillStyle = cols[k + 1];
      for (let i = 0; i < w; i++) if (q > P.bay(x + i, y + j)) c.fillRect(x + i, y + j, 1, 1);
    }
  };
  // atmospheric haze: blend existing pixels toward a colour in quantised steps (no screen-door)
  P.haze = (c, x, y, w, h, col, a0, a1) => {
    x = Math.max(0, x | 0); y = Math.max(0, y | 0); w = Math.min(c.canvas.width - x, w | 0); h = Math.min(c.canvas.height - y, h | 0); if (w <= 0 || h <= 0) return;
    const id = c.getImageData(x, y, w, h), d = id.data, H2 = U.h2r(col);
    for (let j = 0; j < h; j++) { const a = Math.round(U.lerp(a0, a1, j / Math.max(1, h - 1)) * 6) / 6; if (a <= 0) continue; for (let i = 0; i < w; i++) { const p = (j * w + i) * 4; if (!d[p + 3]) continue; d[p] += (H2[0] - d[p]) * a; d[p + 1] += (H2[1] - d[p + 1]) * a; d[p + 2] += (H2[2] - d[p + 2]) * a; } }
    c.putImageData(id, x, y);
  };
  P.speck = (c, x, y, w, h, col, dens, rng) => { c.fillStyle = col; const n = w * h * dens; for (let i = 0; i < n; i++) c.fillRect(Math.round(x + rng() * w), Math.round(y + rng() * h), 1, 1); };

  // ---------- foliage ----------
  P.blob = (c, x, y, rad, R, rng, lx = 1) => {
    A.ell(c, x, y + rad * .12, rad, rad * .82, R[1]);
    A.ell(c, x + rad * .14 * lx, y - rad * .1, rad * .82, rad * .68, R[2]);
    A.ell(c, x + rad * .3 * lx, y - rad * .28, rad * .52, rad * .42, R[3]);
    const per = Math.max(6, rad * 5);
    for (let k = 0; k < per; k++) { const a = rng() * 6.283, rr = rad * (.86 + rng() * .3); P.px(c, x + Math.cos(a) * rr, y + Math.sin(a) * rr * .82, Math.sin(a) < -.2 && Math.cos(a) * lx > 0 ? R[3] : R[rng() < .5 ? 1 : 2]); }
    for (let k = 0; k < rad * 2.2; k++) { const a = -1.9 + rng() * 1.9 * (lx > 0 ? 1 : -1) * 1, rr = rng() * rad * .75; P.px(c, x + Math.cos(a) * rr * lx, y + Math.sin(a) * rr * .7 - rad * .15, rng() < .35 ? R[5] : R[4]); }
    for (let k = 0; k < rad * 1.4; k++) { const a = rng() * 3.14, rr = rng() * rad * .8; P.px(c, x - Math.cos(a) * rr * .6 * lx, y + Math.sin(a) * rr * .6, R[0]); }
  };
  P.tree = (c, x, gy, size, o = {}) => {
    const rng = U.rng(o.seed || (x * 31 + gy * 7) | 0), d = o.dmg || 0;
    const R = d >= 3 ? null : d >= 2 ? P.R.dead : (P.R[o.type] || P.R.leaf), B = P.R.bark;
    const tw = Math.max(1, size * .07), th = size * (o.trunk || .5);
    // trunk with slight lean
    const lean = (rng() - .5) * size * .12;
    for (let i = 0; i < th; i++) { const t = i / th, xx = x + lean * t * t, w = tw * (1.4 - t * .5); r(c, xx - w / 2, gy - i, w, 1, B[2]); r(c, xx - w / 2, gy - i, Math.max(1, w * .35), 1, B[1]); if (w > 2) r(c, xx + w * .15, gy - i, Math.max(1, w * .25), 1, B[4]); }
    r(c, x - tw * 1.2, gy - 1, tw * 2.4, 2, B[1]);
    // branches
    const nb = 2 + (rng() * 3 | 0), top = [x + lean, gy - th];
    for (let i = 0; i < nb; i++) { const a = -1.57 + (rng() - .5) * 2.2, len = size * (.18 + rng() * .2); const sx = x + lean * .7, sy = gy - th * (.55 + rng() * .4); P.line(c, sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len, d >= 3 ? '#140e0e' : B[2], Math.max(1, tw * .5 | 0)); }
    if (d >= 3) { for (let i = 0; i < 6; i++) { const a = -1.57 + (rng() - .5) * 2.6, len = size * (.15 + rng() * .25); const sy = gy - th * (.4 + rng() * .6); P.line(c, x + lean * .6, sy, x + lean * .6 + Math.cos(a) * len, sy + Math.sin(a) * len, '#120c0c'); } r(c, x - tw, gy - th, tw * 2, th, 'rgba(0,0,0,0)'); return; }
    // canopy clusters
    const cx = top[0], cy = gy - size * (o.canopyY || .66), RX = size * (o.wide || .44), RY = size * .36;
    const n = Math.round(6 + size / 3.5), blobs = [];
    for (let i = 0; i < n; i++) { const a = rng() * 6.283, rr = Math.sqrt(rng()); blobs.push([cx + Math.cos(a) * RX * rr, cy + Math.sin(a) * RY * rr, size * (.12 + rng() * .1)]); }
    blobs.sort((p, q) => p[1] - q[1]);
    const sparse = d >= 2 ? .55 : 1;
    for (const [bx, by, br] of blobs) { if (rng() > sparse) continue; const back = by < cy - RY * .2; P.blob(c, bx, by, br, back ? [R[0], R[0], R[1], R[2], R[3], R[4]] : R, rng, o.lx || 1); }
    for (const [bx, by, br] of blobs) { if (rng() > sparse) continue; if (by > cy) P.blob(c, bx, by + br * .3, br * .85, R, rng, o.lx || 1); }
    if (o.fruit) for (let i = 0; i < n; i++) P.px(c, cx + (rng() - .5) * RX * 1.6, cy + (rng() - .5) * RY * 1.4, o.fruit);
  };
  P.pine = (c, x, gy, size, o = {}) => {
    const rng = U.rng(o.seed || x * 13 + gy | 0), d = o.dmg || 0, R = d >= 3 ? P.R.dead : P.R.pine;
    r(c, x - 1, gy - size * .25, Math.max(2, size * .05), size * .25, P.R.bark[1]);
    const tiers = Math.max(3, size / 6 | 0);
    for (let t = 0; t < tiers; t++) {
      const k = t / tiers, ty = gy - size * .18 - k * size * .82, hw = size * .3 * (1 - k * .85), hh = size * .82 / tiers * 1.6;
      for (let j = 0; j < hh; j++) { const w = hw * (j / hh); const jit = (rng() - .5) * 2; r(c, x - w + jit, ty - hh + j, w * 2, 1, j < hh * .3 ? R[2] : R[1]); r(c, x + jit, ty - hh + j, w * .7, 1, j < hh * .5 ? R[3] : R[2]); }
      for (let i = 0; i < hw * 1.2; i++) P.px(c, x + rng() * hw * .9, ty - rng() * hh * .8, R[4]);
      for (let i = 0; i < hw; i++) P.px(c, x - hw + rng() * hw * 2, ty - 1, R[0]);
    }
    if (d >= 3) for (let i = 0; i < size; i++) P.px(c, x + (rng() - .5) * size * .4, gy - rng() * size, '#0c0808');
  };
  P.bush = (c, x, gy, w, h, o = {}) => {
    const rng = U.rng(o.seed || x * 7 + gy | 0), d = o.dmg || 0, R = d >= 3 ? P.R.dead : d >= 2 ? P.R.dry : (P.R[o.type] || P.R.leaf2);
    const n = Math.max(3, w / 4 | 0);
    for (let i = 0; i < n; i++) { const bx = x + (i + .5) / n * w + (rng() - .5) * 3, br = h * (.45 + rng() * .25); P.blob(c, bx, gy - br * .9, br, R, rng); }
    if (o.flowers && d < 2) for (let i = 0; i < w * .6; i++) { const fx = x + rng() * w, fy = gy - rng() * h * .9; P.px(c, fx, fy, o.flowers); if (rng() < .5) P.px(c, fx + 1, fy, U.shade(o.flowers, .3)); }
  };
  // grass with blades; near = taller
  P.grass = (c, x0, y0, x1, y1, o = {}) => {
    const rng = U.rng(o.seed || 5), d = o.dmg || 0, R = o.R || (d >= 3 ? P.R.dead : d >= 2 ? P.R.dry : P.R.grass);
    // banded base: lighter far, richer near, with soft rolling patches
    P.grad(c, x0, y0, x1 - x0, y1 - y0, [R[3], R[3], R[2], R[2], R[1]], false, .3);
    for (let i = 0; i < (x1 - x0) * (y1 - y0) / 700; i++) { const px = x0 + rng() * (x1 - x0), py = y0 + rng() * (y1 - y0), t = (py - y0) / Math.max(1, y1 - y0); A.ell(c, px, py, 10 + rng() * 26 * (1 + t), 2 + rng() * 4 * (1 + t), rng() < .5 ? R[1 + (t < .5 ? 1 : 0)] : R[3 + (t < .4 ? 1 : 0)]); }
    const n = (x1 - x0) * (y1 - y0) * (o.dens || .35) * .4;
    for (let i = 0; i < n; i++) {
      const x = x0 + rng() * (x1 - x0), y = y0 + rng() * (y1 - y0), t = (y - y0) / Math.max(1, y1 - y0);
      const hgt = 1 + rng() * (1 + t * (o.tall || 6)); const ci = 1 + (rng() * 3 | 0);
      r(c, x, y - hgt, 1, hgt, R[ci]); P.px(c, x, y - hgt, R[Math.min(5, ci + 2)]);
    }
    if (o.flowers && d < 2) { const fc = o.fcols || ['#f4a0b8', '#ffd86a', '#ffffff', '#c8a8ff', '#ff8a6a']; for (let i = 0; i < (x1 - x0) * (y1 - y0) * o.flowers * .35; i++) { const x = x0 + rng() * (x1 - x0), y = y0 + rng() * (y1 - y0), t = (y - y0) / (y1 - y0); const col = U.pick(fc, rng); P.px(c, x, y - 1, col); if (t > .5) { P.px(c, x + 1, y - 1, col); P.px(c, x, y - 2, U.shade(col, .3)); P.px(c, x, y, R[1]); } } }
  };

  // ---------- landscape ----------
  P.mountains = (c, o) => {
    const rng = U.rng(o.seed || 3), base = o.base, W = P.W;
    const ridge = new Float32Array(W + 1); const pts = [[0, 0], [W, 0]];
    // midpoint displacement
    const seg = [o.y0 ?? base - 30, o.y1 ?? base - 40]; let arr = [seg[0], seg[1]], rough = o.rough || 40;
    while (arr.length < 129) { const nx = []; for (let i = 0; i < arr.length - 1; i++) { nx.push(arr[i], (arr[i] + arr[i + 1]) / 2 + (rng() - .5) * rough); } nx.push(arr[arr.length - 1]); arr = nx; rough *= .55; }
    if (o.peaks) for (const [px, ph, pw] of o.peaks) for (let i = 0; i < arr.length; i++) { const x = i / (arr.length - 1) * W, k = Math.max(0, 1 - Math.abs(x - px) / pw); arr[i] -= ph * k * k * (3 - 2 * k); }
    for (let x = 0; x <= W; x++) { const f = x / W * (arr.length - 1), i = Math.floor(f); ridge[x] = U.lerp(arr[i], arr[Math.min(arr.length - 1, i + 1)], f - i); }
    const R = o.R, snow = o.snow;
    // light comes from the right: faces whose ridge falls to the right are lit. Smooth the lit mask.
    const litA = new Float32Array(W + 1); for (let x = 0; x <= W; x++) litA[x] = ridge[Math.min(W, x + 3)] - ridge[Math.max(0, x - 3)];
    for (let x = 0; x < W; x++) {
      const top = Math.round(ridge[x]); let s = 0; for (let k = -2; k <= 2; k++) s += litA[Math.min(W, Math.max(0, x + k))];
      const lit = s > 0;
      const snowY = snow && top < snow ? Math.min(snow + 6, top + 7 + Math.sin(x * .21) * 3 + Math.sin(x * .09) * 4 + (lit ? 4 : 0)) : -1;
      for (let y = top; y < base; y++) {
        const dep = (y - top) / Math.max(1, base - top);
        let col;
        if (snow && y < snowY && dep < .55) col = lit ? (y < top + 2 ? '#ffffff' : '#fdf6e8') : (y < top + 3 ? '#c8d4e6' : '#a8b8d2');
        else if (snow && y < snowY + 3 && dep < .6 && ((x + y) & 1)) col = lit ? '#e6e0e0' : '#98a8c4';
        else col = lit ? (dep < .35 ? R[3] : R[2]) : (dep < .5 ? R[1] : R[2]);
        c.fillStyle = col; c.fillRect(x, y, 1, 1);
      }
      c.fillStyle = lit ? (snow && top < snowY ? '#ffffff' : R[4]) : R[2]; c.fillRect(x, top, 1, 1);
    }
    // a few gullies following the slope
    for (let g = 0; g < W / 14; g++) { let x = rng() * W, y = ridge[x | 0] + 3 + rng() * 6; const dir = litA[x | 0] > 0 ? 1 : -1, len = 6 + rng() * 18; for (let k = 0; k < len; k++) { if (y >= base) break; c.fillStyle = (y < (snow || -1) + 4) ? (dir > 0 ? '#d8d4dc' : '#8898b8') : R[1]; c.fillRect(x | 0, y | 0, 1, 1); x += dir * .5 * (rng() < .7 ? 1 : 0); y += 1; } }
    if (o.haze) P.haze(c, 0, Math.round(Math.min(...ridge)), W, base - Math.round(Math.min(...ridge)), o.haze, o.hazeTop ?? .05, o.hazeBot ?? .75);
    return ridge;
  };
  // distant city skyline across width (damage aware)
  P.skyline = (c, o) => {
    const rng = U.rng(o.seed || 7), d = o.dmg || 0, base = o.base, R = o.R || P.ramp(o.col || '#6d7d9a');
    let x = o.x0 ?? -4; const out = [];
    while (x < (o.x1 ?? P.W + 4)) {
      const bw = (o.minW || 6) + rng() * (o.varW || 14) | 0, tall = rng() < (o.tallP || .25);
      let bh = (o.minH || 8) + rng() * (o.varH || 22) + (tall ? o.varH || 22 : 0) | 0;
      const ruined = d >= 2 && rng() < .2 + d * .15; const bh2 = ruined ? bh * (.35 + rng() * .4) | 0 : bh;
      const top = base - bh2;
      r(c, x, top, bw, bh2, R[2]); r(c, x, top, Math.max(1, bw * .3), bh2, R[1]); r(c, x + bw - 1, top, 1, bh2, R[3]);
      if (!ruined && tall && rng() < .5) { r(c, x + bw / 2, top - 4, 1, 4, R[2]); P.px(c, x + bw / 2, top - 5, '#ff6a5a'); }
      if (ruined) { for (let i = 0; i < bw; i += 1) { const jy = (rng() * 4) | 0; c.save(); c.globalCompositeOperation = 'destination-out'; c.fillRect(x + i, top, 1, jy); c.restore(); } for (let i = 0; i < 3; i++) P.px(c, x + rng() * bw, top + 1 + rng() * 2, R[4]); }
      for (let wy = top + 2; wy < base - 1; wy += 3) for (let wx = x + 1; wx < x + bw - 1; wx += 2) if (rng() < (o.winP || .3)) { const lit = rng() < .5; out.push([wx, wy, lit]); P.px(c, wx, wy, d >= 3 ? R[0] : R[lit ? 3 : 1]); }
      x += bw + (rng() * (o.gap || 2) | 0);
    }
    return out;
  };

  // ---------- perspective ground ----------
  P.groundQuad = (c, X0, X1, Z0, Z1, col) => { const a = P.pr(X0, 0, Z0), b = P.pr(X1, 0, Z0), e = P.pr(X1, 0, Z1), f = P.pr(X0, 0, Z1); P.fill(c, [a, b, e, f], col); };
  P.road = (c, o) => {
    const Zn = o.zn || 2.2, Zf = o.zf || 300, hw = o.hw || 4, sw = o.sw || 2.5, d = o.dmg || 0, rng = U.rng(o.seed || 11);
    // asphalt with distance banding
    const AR = P.R.concrete;
    for (let i = 0; i < 40; i++) { const z0 = Zn * Math.pow(Zf / Zn, i / 40), z1 = Zn * Math.pow(Zf / Zn, (i + 1) / 40); P.groundQuad(c, -hw, hw, z0, z1, i % 2 ? '#454652' : '#43444f'); }
    // sidewalks
    P.groundQuad(c, -hw - sw, -hw, Zn, Zf, '#a39a8c'); P.groundQuad(c, hw, hw + sw, Zn, Zf, '#a39a8c');
    for (let z = Zn; z < Zf; z *= 1.12) { const a = P.pr(-hw - sw, 0, z), b = P.pr(-hw, 0, z); P.line(c, a[0], a[1], b[0], b[1], '#8a8276'); const e = P.pr(hw, 0, z), f = P.pr(hw + sw, 0, z); P.line(c, e[0], e[1], f[0], f[1], '#8a8276'); }
    // curbs
    for (const X of [-hw, hw]) { const a = P.pr(X, 0, Zn), b = P.pr(X, 0, Zf); P.line(c, a[0], a[1], b[0], b[1], '#d8d0c0'); const a2 = P.pr(X + (X < 0 ? .15 : -.15), 0, Zn), b2 = P.pr(X + (X < 0 ? .15 : -.15), 0, Zf); P.line(c, a2[0], a2[1], b2[0], b2[1], '#3a3a44'); }
    // centre dashes
    if (!o.noDash) for (let z = Zn + 1; z < Zf; z += 6) { P.groundQuad(c, -.08, .08, z, z + 3, '#e8d48a'); }
    // asphalt texture
    const top = Math.round(P.pr(0, 0, Zf)[1]);
    for (let y = top; y < P.H; y++) { const Z = P.F * P.CH / Math.max(.5, y - P.HY); const hwp = hw * P.F / Z; for (let k = 0; k < hwp * .25; k++) P.px(c, P.VX + (rng() - .5) * hwp * 2, y, rng() < .5 ? '#3c3d48' : '#555664'); }
    if (d >= 1) P.roadDamage(c, o, rng);
  };
  P.roadDamage = (c, o, rng) => {
    const d = o.dmg, hw = o.hw || 4;
    for (let i = 0; i < d * 6; i++) { const Z = 3 + rng() * 40, X = (rng() - .5) * hw * 2; const [x, y] = P.pr(X, 0, Z), s = P.sc(Z); let cx = x, cy = y; for (let k = 0; k < s * 2; k++) { P.px(c, cx, cy, '#1e1e26'); cx += (rng() - .5) * 3; cy += (rng() - .3) * .8; } }
    if (d >= 2) for (let i = 0; i < d - 1; i++) { const Z = 6 + rng() * 25, X = (rng() - .5) * hw * 1.5; P.crater(c, X, Z, 1.5 + rng() * 2, rng); }
  };
  P.crater = (c, X, Z, rad, rng) => {
    const [x, y] = P.pr(X, 0, Z), s = P.sc(Z), rx = rad * s, ry = rad * s * (P.CH / Z) * .9 + 1;
    A.ell(c, x, y, rx * 1.4, ry * 1.4, 'rgba(20,14,12,.45)');
    A.ell(c, x, y, rx, ry, '#2a2220'); A.ell(c, x, y + ry * .2, rx * .75, ry * .65, '#140e0e');
    for (let i = 0; i < rx * 3; i++) { const a = rng() * 6.28; P.px(c, x + Math.cos(a) * rx * (1 + rng() * .5), y + Math.sin(a) * ry * (1 + rng() * .5), U.pick(P.R.rubble, rng)); }
    A.ell(c, x - rx * .2, y - ry * .3, rx * .5, Math.max(1, ry * .2), '#4a3e38');
  };

  // ---------- facades ----------
  // window (frontal): o.glass, o.frame, o.lit, o.curtain, o.broken, o.boarded
  P.win = (c, x, y, w, h, o = {}) => {
    const fr = o.frame || '#e8e0d0', gl = o.glass || '#7aa6c0';
    r(c, x - 1, y - 1, w + 2, h + 2, U.shade(fr, -.45)); r(c, x, y, w, h, fr);
    const ix = x + 1, iy = y + 1, iw = w - 2, ih = h - 2;
    if (o.broken) { r(c, ix, iy, iw, ih, '#120c10'); const rng = U.rng(x * 9 + y); for (let i = 0; i < 2; i++) { const sx = ix + rng() * iw; P.fill(c, [[sx, iy], [sx + 2 + rng() * 2, iy], [sx + 1, iy + ih * (.3 + rng() * .4)]], U.rgba(gl, .9)); } if (ih > 4) r(c, ix, iy + ih - 1, iw, 1, '#2a1e1e'); if (o.soot) P.soot(c, x + w / 2, y - 1, w * .9, h * 1.6); return; }
    if (o.boarded) { r(c, ix, iy, iw, ih, '#1a1418'); for (let k = 0; k < 3; k++) P.line(c, ix - 1, iy + 1 + k * ih / 3 + (k % 2), ix + iw, iy + k * ih / 3 + 2, '#8a6a48'); return; }
    if (o.lit) { P.grad(c, ix, iy, iw, ih, ['#ffd890', '#f0a860']); }
    else { P.grad(c, ix, iy, iw, ih, [U.shade(gl, .25), gl, U.shade(gl, -.25)]); if (iw > 3) P.line(c, ix + 1, iy + ih - 2, ix + Math.min(iw - 1, 3), iy + 1, U.shade(gl, .55)); }
    if (o.curtain) { r(c, ix, iy, Math.max(1, iw * .25), ih, o.curtain); r(c, ix + iw - Math.max(1, iw * .25), iy, Math.max(1, iw * .25), ih, o.curtain); }
    if (w >= 7 && !o.noMull) r(c, x + (w / 2 | 0), iy, 1, ih, fr); if (h >= 8 && !o.noMull) r(c, ix, y + (h / 2 | 0), iw, 1, fr);
    if (o.sill) r(c, x - 2, y + h + 1, w + 4, 1, U.shade(fr, -.15));
  };
  P.soot = (c, x, y, w, h) => { for (let j = 0; j < h; j++) { const a = (1 - j / h) * .8; const ww = w * (.6 + j / h * .6); for (let i = 0; i < ww; i++) if (P.bay(i + x | 0, y - j | 0) < a * (1 - Math.abs(i / ww - .5) * 1.6)) P.px(c, x - ww / 2 + i, y - j, '#141010'); } };
  // frontal building wall with a window grid
  P.wall = (c, x, y, w, h, o = {}) => {
    const R = P.ramp(o.col || '#c8b8a0'), rng = U.rng(o.seed || (x * 3 + y) | 0);
    r(c, x, y, w, h, R[3]);
    if (o.brick) { for (let j = 0; j < h; j += 3) for (let i = (j / 3 % 2) * 3; i < w; i += 6) r(c, x + i, y + j, 5, 2, rng() < .5 ? R[3] : R[2]); }
    else if (o.siding) for (let j = 2; j < h; j += 3) r(c, x, y + j, w, 1, R[2]);
    else P.speck(c, x, y, w, h, R[2], .06, rng);
    // light from upper right: darken left edge, lighten right edge
    r(c, x, y, 1, h, R[1]); r(c, x + w - 1, y, 1, h, R[4]);
    r(c, x, y, w, 1, R[4]);
    if (o.floors) { const fh = h / o.floors; for (let f = 1; f < o.floors; f++) r(c, x, y + f * fh, w, 1, R[2]); }
    const wins = [];
    if (o.win) { const [cols, rows, ww, wh] = o.win; const gx = w / cols, gy = (h - (o.ground || 0)) / rows; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const wx = x + i * gx + (gx - ww) / 2, wy = y + j * gy + (gy - wh) / 2 + 1; const st = o.winFn ? o.winFn(i, j, rng) : {}; P.win(c, Math.round(wx), Math.round(wy), ww, wh, { glass: o.glass, frame: o.frame, sill: o.sill, ...st }); wins.push([wx + ww / 2, wy + wh / 2, ww, wh]); } }
    r(c, x, y + h - 1, w, 1, R[1]);
    return wins;
  };

  // ---------- destruction (drawn, not patches) ----------
  P.interior = (c, pts, top, fh, rng) => {
    // dark rooms seen through a hole: back wall, floor slabs, a hanging lamp or furniture silhouette
    P.fill(c, pts, '#1c1618');
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); }
    c.save(); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.clip();
    for (let y = top; y < y1 + fh; y += fh) { r(c, x0, y - 1, x1 - x0, 1, '#4a3e3a'); r(c, x0, y, x1 - x0, 1, '#2a2224'); r(c, x0, y - fh + 2, x1 - x0, fh - 3, '#241c1e'); }
    for (let i = 0; i < (x1 - x0) / 6; i++) { const fx = x0 + rng() * (x1 - x0), fy = top + Math.floor(rng() * ((y1 - top) / fh)) * fh; r(c, fx, fy - 3, 2 + rng() * 3, 3, '#3a2e2a'); }
    c.restore();
  };
  P.jag = (x0, x1, yfn, step, rng) => { const pts = []; for (let x = x0; x <= x1; x += step * (.5 + rng())) pts.push([x, yfn(x) + (rng() - .5) * step * 1.6]); pts.push([x1, yfn(x1)]); return pts; };
  P.ruin = (c, x, y, w, h, d, o = {}) => {
    if (d <= 0) return { fires: [] };
    const rng = U.rng(o.seed || (x * 17 + w) | 0), fires = [], fh = o.fh || 9;
    // cracks
    for (let i = 0; i < d * 2 + w / 30; i++) { let cx = x + rng() * w, cy = y + rng() * h * .9; for (let k = 0; k < 6 + d * 4; k++) { P.px(c, cx, cy, '#2a2024'); cx += (rng() * 3 | 0) - 1; cy += rng() < .7 ? 1 : 0; } }
    // scorch plumes
    if (d >= 2) for (let i = 0; i < d + w / 40; i++) P.soot(c, x + rng() * w, y + h * (.3 + rng() * .6), 6 + rng() * 10, 8 + rng() * 14);
    // blown-out holes
    if (d >= 2) for (let i = 0; i < d - 1 + (w > 60 ? 1 : 0); i++) {
      const hx = x + w * (.15 + rng() * .7), hy = y + h * (.2 + rng() * .55), rx = w * (.08 + rng() * .1) + 3, ry = h * (.06 + rng() * .08) + 3;
      const pts = []; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283, rr = .65 + rng() * .5; pts.push([hx + Math.cos(a) * rx * rr, hy + Math.sin(a) * ry * rr]); }
      P.interior(c, pts, y + 4, fh, rng);
      for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; P.line(c, a[0], a[1], b[0], b[1], k < 4 ? '#b4a690' : '#5a4e48'); }
      for (let k = 0; k < 3; k++) { const sx = hx - rx * .6 + rng() * rx * 1.2; P.line(c, sx, hy - ry * .5, sx + (rng() - .5) * 3, hy + ry * (.2 + rng() * .5), '#6a3a2a'); }
      if (d >= 3 && rng() < .6) fires.push([hx, hy + ry * .5, 4 + rng() * 4]);
    }
    // collapse of upper part with exposed floors and rebar
    if (d >= 3) {
      const cut = d >= 4 ? .45 + rng() * .2 : .15 + rng() * .25, slope = (rng() - .5) * h * .5;
      const yfn = xx => y + h * cut + slope * ((xx - x) / w - .5) + Math.sin(xx * .4) * 2;
      const jag = P.jag(x - 1, x + w + 1, yfn, 3, rng);
      P.clearPoly(c, [[x - 2, y - 60], [x + w + 2, y - 60], ...jag.slice().reverse()]);
      // exposed band under the jag
      const band = jag.map(p => [p[0], p[1] + 5 + rng() * 4]);
      P.interior(c, [...jag, ...band.slice().reverse()], y + fh, fh, rng);
      for (let k = 0; k < jag.length - 1; k++) P.line(c, jag[k][0], jag[k][1], jag[k + 1][0], jag[k + 1][1], '#c8bca6');
      for (let k = 0; k < jag.length; k += 2) { const p = jag[k]; P.line(c, p[0], p[1], p[0] + (rng() - .5) * 4, p[1] - 3 - rng() * 5, '#5a3a2e'); }
      // floor slabs sticking out
      for (let f = y + fh; f < y + h; f += fh) { const xs = jag.filter(p => p[1] < f + 2); if (!xs.length) continue; const sx = xs[0][0]; if (rng() < .5) { r(c, sx - 3, f, 6 + rng() * 6, 2, '#9a8e7e'); r(c, sx - 3, f + 2, 6, 1, '#3a3234'); } }
      if (d >= 4) for (let k = 0; k < 2 + w / 30; k++) { const cx = x + rng() * w, ch = h * (.2 + rng() * .25); const base = yfn(cx); r(c, cx, base - ch, 2, ch, '#8a7e70'); r(c, cx, base - ch, 1, ch, '#5a5048'); P.line(c, cx, base - ch, cx + 2, base - ch - 3, '#5a3a2e'); }
      fires.push([x + w * (.2 + rng() * .6), yfn(x + w / 2) + 6, 5 + rng() * 5]);
    }
    return { fires };
  };
  // rubble mound at street level
  P.rubble = (c, x, gy, w, h, o = {}) => {
    const rng = U.rng(o.seed || (x * 5 + gy) | 0), R = P.R.rubble;
    const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push([x + t * w, gy - Math.sin(t * Math.PI) * h * (.7 + rng() * .4)]); }
    P.fill(c, [...pts, [x + w, gy + 1], [x, gy + 1]], R[2]);
    for (let i = 0; i < w * h * .18; i++) {
      const t = rng(), px = x + t * w, top = gy - Math.sin(t * Math.PI) * h * .9, py = top + rng() * (gy - top);
      const s = 1 + (rng() * Math.max(1, h * .18) | 0), kind = rng();
      if (kind < .55) { P.fill(c, [[px, py], [px + s + 1, py - s * .6], [px + s * 1.6, py + s * .3], [px + s * .4, py + s * .8]], R[2 + (rng() * 3 | 0)]); P.px(c, px + s * .6, py - s * .4, R[5]); }
      else if (kind < .75) r(c, px, py, s + 2, Math.max(1, s * .6), rng() < .5 ? '#8a4a3a' : '#6e3a2e');
      else if (kind < .85) P.line(c, px, py, px + (rng() - .5) * s * 4, py - s * 2, '#5a3a2e');
      else if (kind < .9) P.px(c, px, py, '#bfe0f0');
      else r(c, px, py, s * 3, 1, '#6a4a30');
    }
    if (o.beam) { const bx = x + w * .3, by = gy - h * .6; P.line(c, bx, by, bx + w * .45, by - h * .5, '#7a7268', 2); P.line(c, bx, by + 2, bx + w * .45, by - h * .5 + 2, '#3a3434'); }
    A.ell(c, x + w / 2, gy + 1, w * .55, 1.5, 'rgba(10,8,10,.35)');
  };

  // ---------- street furniture / objects ----------
  P.lamp = (c, x, gy, h, o = {}) => { const R = P.R.concrete; r(c, x, gy - h, 2, h, '#3a3e48'); r(c, x, gy - h, 1, h, '#5a5e6a'); r(c, x - 1, gy - 2, 4, 2, '#2a2e36'); if (h > 14) { r(c, x - h * .12, gy - h, h * .12 + 2, 1, '#3a3e48'); r(c, x - h * .14, gy - h + 1, Math.max(2, h * .1), 1, o.broken ? '#2a2a2a' : '#fff4c8'); } return [x - h * .1, gy - h + 2]; };
  P.pole = (c, x, gy, h) => { r(c, x, gy - h, Math.max(1, h * .04), h, '#5e4c3c'); r(c, x - h * .12, gy - h + 2, h * .24, 1, '#4a3c30'); r(c, x - h * .1, gy - h + 1, 1, 1, '#ddd'); r(c, x + h * .1, gy - h + 1, 1, 1, '#ddd'); return [x, gy - h + 2]; };
  P.wire = (c, a, b, sag, col = '#1a181e') => { const n = Math.max(2, Math.abs(b[0] - a[0])); for (let i = 0; i <= n; i++) { const t = i / n; P.px(c, U.lerp(a[0], b[0], t), U.lerp(a[1], b[1], t) + Math.sin(t * Math.PI) * sag, col); } };
  P.carSide = (c, x, gy, len, o = {}) => {
    const col = o.burnt ? '#2a2422' : o.col || '#c84a42', R = P.ramp(col), h = len * .3, d = o.dir || 1;
    const cab0 = len * (d > 0 ? .28 : .22), cab1 = len * (d > 0 ? .78 : .72);
    A.ell(c, x + len / 2, gy, len * .52, Math.max(1, len * .05), 'rgba(10,8,14,.45)');
    P.fill(c, [[x, gy - h * .35], [x + len * .05, gy - h * .62], [x + len * .95, gy - h * .62], [x + len, gy - h * .35], [x + len, gy - h * .12], [x, gy - h * .12]], R[3]);
    P.fill(c, [[x + cab0, gy - h * .62], [x + cab0 + len * .08, gy - h], [x + cab1 - len * .06, gy - h], [x + cab1, gy - h * .62]], R[2]);
    const g = o.burnt ? '#0e0a0a' : '#6a92ac';
    P.fill(c, [[x + cab0 + 2, gy - h * .64], [x + cab0 + len * .08 + 1, gy - h * .94], [x + (cab0 + cab1) / 2 - 1, gy - h * .94], [x + (cab0 + cab1) / 2 - 1, gy - h * .64]], g);
    P.fill(c, [[x + (cab0 + cab1) / 2 + 1, gy - h * .64], [x + (cab0 + cab1) / 2 + 1, gy - h * .94], [x + cab1 - len * .06 - 1, gy - h * .94], [x + cab1 - 2, gy - h * .64]], g);
    r(c, x + 1, gy - h * .6, len - 2, 1, R[4]); r(c, x, gy - h * .25, len, 1, R[1]);
    for (const wx of [x + len * .2, x + len * .8]) { A.ell(c, wx, gy - h * .12, len * .09, len * .09, '#141216'); A.ell(c, wx, gy - h * .12, len * .04, len * .04, o.burnt ? '#2a2422' : '#8a8a94'); }
    if (!o.burnt) { r(c, d > 0 ? x + len - 2 : x, gy - h * .45, 2, 1, '#fff2b0'); r(c, d > 0 ? x : x + len - 2, gy - h * .45, 2, 1, '#e8443a'); }
    else { P.speck(c, x, gy - h, len, h, '#4a2a1a', .15, U.rng(x | 0)); P.speck(c, x, gy - h, len, h, '#0a0606', .12, U.rng(x + 1 | 0)); }
  };
  P.carRear = (c, x, gy, w, o = {}) => {
    const col = o.burnt ? '#2a2422' : o.col || '#4a6ab0', R = P.ramp(col), h = w * .62;
    A.ell(c, x + w / 2, gy, w * .55, Math.max(1, w * .06), 'rgba(10,8,14,.45)');
    r(c, x, gy - h * .55, w, h * .5, R[3]); r(c, x + w * .1, gy - h, w * .8, h * .48, R[2]);
    r(c, x + w * .16, gy - h * .92, w * .68, h * .32, o.burnt ? '#0e0a0a' : '#5a7e98');
    r(c, x, gy - h * .55, w, 1, R[4]); r(c, x + 1, gy - h * .4, w * .18, h * .1, o.burnt ? '#3a2a2a' : '#e8443a'); r(c, x + w * .82 - 1, gy - h * .4, w * .18, h * .1, o.burnt ? '#3a2a2a' : '#e8443a');
    r(c, x + w * .35, gy - h * .3, w * .3, h * .12, '#e8e0c8'); r(c, x - 1, gy - h * .1, w * .2, h * .12, '#141216'); r(c, x + w * .8 + 1, gy - h * .1, w * .2, h * .12, '#141216');
    if (o.burnt) P.speck(c, x, gy - h, w, h, '#0a0606', .2, U.rng(x | 0));
  };
  P.trafficLight = (c, x, gy, h, ph) => { r(c, x, gy - h, 2, h, '#2e323a'); r(c, x - 2, gy - h - 9, 6, 10, '#1e2026'); ['#ff4a3a', '#ffc040', '#4ae06a'].forEach((col, i) => P.px(c, x, gy - h - 7 + i * 3, ph === i ? col : U.shade(col, -.7))); P.px(c, x + 1, gy - h - 7 + Math.max(0, ph) * 3, ph >= 0 ? '#fff' : '#333'); };
  P.fence = (c, x0, x1, gy, h, col = '#e8e2d6') => { const R = P.ramp(col); for (let x = x0; x < x1; x += 4) { r(c, x, gy - h, 2, h, R[3]); r(c, x, gy - h, 1, h, R[4]); P.px(c, x, gy - h - 1, R[4]); } r(c, x0, gy - h * .75, x1 - x0, 1, R[2]); r(c, x0, gy - h * .3, x1 - x0, 1, R[2]); };
  P.hedge = (c, x, gy, w, h, o = {}) => { const rng = U.rng(o.seed || x | 0), R = (o.dmg || 0) >= 3 ? P.R.dead : P.R.leaf; r(c, x, gy - h, w, h, R[2]); for (let i = 0; i < w * h * .5; i++) { const px = x + rng() * w, py = gy - rng() * h, t = (gy - py) / h; P.px(c, px, py, t > .75 ? R[4] : R[rng() < .5 ? 1 : 3]); } for (let i = 0; i < w; i++) P.px(c, x + i, gy - h - (rng() < .4 ? 1 : 0), R[3]); r(c, x, gy - 1, w, 1, R[0]); };
  P.text = (c, s, x, y, col) => A.text(c, s, x, y, col);

  // ---------- corpses (civilians only; never family/friends) ----------
  P.corpse = (c, x, gy, s, o = {}) => {
    const rng = U.rng(o.seed || (x * 7 + gy) | 0), top = U.pick(['#5a6a8a', '#8a4a4a', '#4a5a4a', '#7a6a5a', '#3a3a48', '#a08a6a', '#6a4a6a'], rng), skin = U.pick(['#d8b090', '#c09070', '#e8c4a4'], rng), hair = U.pick(['#2a1e1a', '#4a3a2a', '#1a1a1a', '#8a8a8a'], rng);
    const L = 14 * s, flip = rng() < .5 ? 1 : -1, X = v => x + v * flip;
    // blood pool
    A.ell(c, x + flip * L * .1, gy, L * .75, Math.max(1.5, s * 2.2), '#3a0606'); A.ell(c, x + flip * L * .05, gy, L * .55, Math.max(1, s * 1.6), '#5a0a0a'); A.ell(c, x - flip * L * .1, gy - .5, L * .2, Math.max(1, s * .6), '#8a1a14');
    if (o.sheet) { P.fill(c, [[X(-L * .5), gy], [X(-L * .45), gy - 3 * s], [X(L * .4), gy - 3.5 * s], [X(L * .55), gy]], '#d8d4cc'); r(c, X(-L * .1), gy - 2 * s, s * 3, s, '#7a1a18'); r(c, X(L * .4) - s, gy - 1, s * 2, 1, '#6a1010'); return; }
    // body lying
    r(c, Math.min(X(-L * .45), X(L * .05)), gy - 3 * s, L * .5, 3 * s, top); r(c, Math.min(X(-L * .45), X(L * .05)), gy - 3 * s, L * .5, s, U.shade(top, .2));
    r(c, Math.min(X(L * .05), X(L * .4)), gy - 2.2 * s, L * .35, 2.2 * s, U.shade(top, -.3));
    A.ell(c, X(-L * .55), gy - 1.8 * s, 1.8 * s, 1.6 * s, skin); r(c, X(-L * .55) - s, gy - 3.2 * s, 2.4 * s, 1.2 * s, hair);
    // a limb apart from the body, with a trail
    if (o.limb !== false && rng() < .65) { const lx = X(L * (.65 + rng() * .4)), ly = gy - rng() * 2 * s; r(c, lx, ly - s, 4 * s, Math.max(1, s * 1.2), rng() < .5 ? skin : top); r(c, lx + (flip > 0 ? 4 * s : -s), ly - s, s, Math.max(1, s * 1.2), skin); P.line(c, X(L * .4), gy - s, lx, ly, '#5a0808'); A.ell(c, lx + 2 * s, ly, 2 * s, Math.max(1, s * .8), '#4a0606'); }
    r(c, X(L * .4), gy - s, 2 * s, s, '#1a1214');
    P.px(c, X(-L * .2), gy - 3 * s, '#7a1010');
  };

  // ---------- flames (animated, used dynamically) ----------
  P.fire = (c, x, y, s, t) => {
    const rng = U.rng(((t * 10) | 0) + (x | 0));
    for (let i = 0; i < s * 2.4; i++) { const ox = (rng() - .5) * s * 1.1, hh = s * (.4 + rng() * .9) * (1 - Math.abs(ox) / s); const col = i < s * .8 ? '#c8301a' : i < s * 1.6 ? '#ff8a2a' : '#ffe070'; r(c, x + ox, y - hh, 1, hh, col); }
  };
  return P;
})();
