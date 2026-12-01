// Procedural pixel-art primitives: ground textures, walls, facades, damage overlays.
G.A = (() => {
  const U = G.U;
  const cache = new Map();
  const A = {};
  A.cached = (key, w, h, fn) => {
    let c = cache.get(key); if (c) return c;
    const [cv, x] = G.R.mk(w, h); fn(x, w, h); cache.set(key, cv); return cv;
  };
  A.clearCache = prefix => { for (const k of [...cache.keys()]) if (!prefix || k.startsWith(prefix)) cache.delete(k); };
  const r = A.r = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, w | 0, h | 0); };
  A.p = (c, x, y, col) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, 1, 1); };
  A.box = (c, x, y, w, h, fill, line, hi, lo) => {
    r(c, x, y, w, h, line); r(c, x + 1, y + 1, w - 2, h - 2, fill);
    if (hi) { r(c, x + 1, y + 1, w - 2, 1, hi); r(c, x + 1, y + 1, 1, h - 2, hi); }
    if (lo) { r(c, x + 1, y + h - 2, w - 2, 1, lo); r(c, x + w - 2, y + 1, 1, h - 2, lo); }
  };
  A.ell = (c, cx, cy, rx, ry, col) => {
    c.fillStyle = col;
    for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); c.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1); }
  };
  A.shadow = (c, cx, cy, rx, ry, a = 0.25) => A.ell(c, cx, cy, rx, ry, `rgba(10,8,20,${a})`);
  A.dither = (c, x, y, w, h, col, density, rng) => { c.fillStyle = col; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (rng() < density) c.fillRect(x + i, y + j, 1, 1); };
  A.line = (c, x0, y0, x1, y1, col) => {
    c.fillStyle = col; x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (let n = 0; n < 2000; n++) { c.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  };

  // ---------- grounds ----------
  A.grass = (c, x, y, w, h, seed, o = {}) => {
    const rng = U.rng(seed);
    const base = o.base || '#5aa64a', dk = o.dk || '#4a9040', lt = o.lt || '#74bf58', tuft = o.tuft || '#3d7d36';
    r(c, x, y, w, h, base);
    // large soft patches
    for (let i = 0; i < w * h / 500; i++) { const px = x + rng() * w, py = y + rng() * h; A.ell(c, px, py, 6 + rng() * 14, 3 + rng() * 6, rng() < 0.5 ? dk : U.mix(base, lt, 0.5)); }
    A.dither(c, x, y, w, h, dk, 0.06, rng); A.dither(c, x, y, w, h, lt, 0.05, rng);
    for (let i = 0; i < w * h / 40; i++) { const px = (x + rng() * w) | 0, py = (y + rng() * h) | 0; r(c, px, py, 1, 2, tuft); r(c, px + 1, py + 1, 1, 1, tuft); r(c, px - 1, py + 1, 1, 1, lt); }
    if (o.flowers) for (let i = 0; i < w * h / (o.flowers); i++) {
      const px = (x + rng() * w) | 0, py = (y + rng() * h) | 0; const col = U.pick(o.fcols || ['#ffffff', '#ffe066', '#ff9ec7', '#b6a6ff'], rng);
      r(c, px, py + 1, 1, 2, '#3a7a30'); r(c, px - 1, py, 3, 1, col); r(c, px, py - 1, 1, 3, col); r(c, px, py, 1, 1, '#fff6a0');
    }
  };
  A.dirt = (c, x, y, w, h, seed, base = '#9b7653') => {
    const rng = U.rng(seed); r(c, x, y, w, h, base);
    A.dither(c, x, y, w, h, U.shade(base, -0.15), 0.12, rng); A.dither(c, x, y, w, h, U.shade(base, 0.12), 0.08, rng);
    for (let i = 0; i < w * h / 60; i++) r(c, x + rng() * w, y + rng() * h, 2, 1, U.shade(base, -0.3));
  };
  A.stonePath = (c, x, y, w, h, seed, base = '#b8b2a6') => {
    const rng = U.rng(seed);
    for (let j = 0; j < h; j += 8) for (let i = (j / 8 % 2) * 4 - 4; i < w; i += 9) {
      const sw = 7 + (rng() * 2 | 0), sh = 6; const col = U.shade(base, (rng() - 0.5) * 0.15);
      const ix = Math.max(x, x + i), iw = Math.min(sw, x + w - ix); if (iw <= 0) continue;
      r(c, ix, y + j, iw, sh, U.shade(col, -0.25)); r(c, ix, y + j, iw - 1, sh - 1, col); r(c, ix, y + j, iw - 1, 1, U.shade(col, 0.2));
    }
  };
  A.asphalt = (c, x, y, w, h, seed, o = {}) => {
    const rng = U.rng(seed); const base = o.base || '#4b4f5a';
    r(c, x, y, w, h, base);
    A.dither(c, x, y, w, h, U.shade(base, -0.18), 0.1, rng); A.dither(c, x, y, w, h, U.shade(base, 0.12), 0.06, rng);
    for (let i = 0; i < w * h / 900; i++) A.ell(c, x + rng() * w, y + rng() * h, 4 + rng() * 10, 2 + rng() * 3, U.rgba('#000', 0.05));
  };
  A.sidewalk = (c, x, y, w, h, seed, base = '#c9c2b4') => {
    const rng = U.rng(seed); r(c, x, y, w, h, base);
    for (let j = 0; j < h; j += 8) for (let i = 0; i < w; i += 8) {
      const col = U.shade(base, (rng() - 0.5) * 0.08); r(c, x + i, y + j, 7, 7, col); r(c, x + i, y + j, 7, 1, U.shade(col, 0.1));
      r(c, x + i + 7, y + j, 1, 8, U.shade(base, -0.18)); r(c, x + i, y + j + 7, 8, 1, U.shade(base, -0.18));
    }
    A.dither(c, x, y, w, h, U.shade(base, -0.2), 0.02, rng);
  };
  A.curb = (c, x, y, w, horiz = true) => { if (horiz) { r(c, x, y, w, 2, '#e0dbd0'); r(c, x, y + 2, w, 1, '#8c877e'); } else { r(c, x, y, 2, w, '#e0dbd0'); r(c, x + 2, y, 1, w, '#8c877e'); } };
  A.wood = (c, x, y, w, h, seed, base = '#b07a4a', plank = 5) => {
    const rng = U.rng(seed);
    for (let j = 0; j < h; j += plank) {
      let i = -(rng() * 24 | 0);
      while (i < w) {
        const len = 18 + (rng() * 22 | 0); const col = U.shade(base, (rng() - 0.5) * 0.14);
        const ix = Math.max(0, i), iw = Math.min(i + len, w) - ix; const ph = Math.min(plank, h - j);
        r(c, x + ix, y + j, iw, ph, col); r(c, x + ix, y + j, iw, 1, U.shade(col, 0.12));
        r(c, x + ix, y + j + ph - 1, iw, 1, U.shade(base, -0.28));
        if (i + len < w) r(c, x + i + len - 1, y + j, 1, ph, U.shade(base, -0.3));
        for (let k = 0; k < 2; k++) r(c, x + ix + rng() * iw, y + j + 1 + (rng() * (ph - 2) | 0), 3, 1, U.shade(col, -0.08));
        i += len;
      }
    }
  };
  A.tiles = (c, x, y, w, h, a = '#e8e4dc', b = '#d0cabe', s = 8) => {
    for (let j = 0; j < h; j += s) for (let i = 0; i < w; i += s) { const col = ((i + j) / s) % 2 ? a : b; r(c, x + i, y + j, s, s, col); r(c, x + i, y + j, s, 1, U.shade(col, 0.1)); r(c, x + i, y + j + s - 1, s, 1, U.shade(col, -0.12)); }
  };
  A.carpet = (c, x, y, w, h, base, border, seed) => {
    const rng = U.rng(seed); r(c, x, y, w, h, border); r(c, x + 2, y + 2, w - 4, h - 4, base);
    A.dither(c, x + 2, y + 2, w - 4, h - 4, U.shade(base, -0.1), 0.2, rng);
    r(c, x + 4, y + 4, w - 8, 1, U.shade(border, 0.2)); r(c, x + 4, y + h - 5, w - 8, 1, U.shade(border, 0.2));
    r(c, x + 4, y + 4, 1, h - 8, U.shade(border, 0.2)); r(c, x + w - 5, y + 4, 1, h - 8, U.shade(border, 0.2));
    r(c, x, y + h, w, 1, 'rgba(0,0,0,0.2)');
  };
  A.brick = (c, x, y, w, h, seed, base = '#8e4a3c', mortar = '#5a342c') => {
    const rng = U.rng(seed); r(c, x, y, w, h, mortar);
    for (let j = 0; j < h; j += 4) for (let i = ((j / 4) % 2) * -4; i < w; i += 8) {
      const col = U.shade(base, (rng() - 0.5) * 0.2); const ix = Math.max(0, i), iw = Math.min(i + 7, w) - ix;
      r(c, x + ix, y + j, iw, 3, col); r(c, x + ix, y + j, iw, 1, U.shade(col, 0.12));
    }
  };
  A.concrete = (c, x, y, w, h, seed, base = '#8d8a84') => {
    const rng = U.rng(seed); r(c, x, y, w, h, base);
    A.dither(c, x, y, w, h, U.shade(base, -0.12), 0.12, rng); A.dither(c, x, y, w, h, U.shade(base, 0.1), 0.06, rng);
    for (let j = 0; j < h; j += 24) r(c, x, y + j, w, 1, U.shade(base, -0.2));
    for (let i = 0; i < w; i += 32) r(c, x + i, y, 1, h, U.shade(base, -0.15));
  };
  A.water = (c, x, y, w, h, seed, t = 0, base = '#4a9ad0') => {
    const rng = U.rng(seed); r(c, x, y, w, h, base);
    for (let i = 0; i < w * h / 30; i++) { const px = x + rng() * w, py = y + rng() * h; const ph = Math.sin(t * 2 + px * 0.3 + py) > 0.3; if (ph) r(c, px, py, 3, 1, U.shade(base, 0.35)); }
  };

  // ---------- interior room shell ----------
  // floor (whole), back wall band at top with 2.5D depth, side wall caps, front lip.
  A.room = (c, w, h, o) => {
    const wallH = o.wallH || 40;
    const floorFn = o.floor || ((c2, x, y, ww, hh) => A.wood(c2, x, y, ww, hh, 11));
    floorFn(c, 0, wallH, w, h - wallH);
    // floor shadow under back wall
    for (let i = 0; i < 6; i++) r(c, 0, wallH + i, w, 1, `rgba(20,10,20,${0.22 - i * 0.035})`);
    // back wall
    const paper = o.paper || '#e9dcc4';
    r(c, 0, 0, w, wallH, paper);
    const rng = U.rng(o.seed || 3);
    if (o.pattern === 'stripe') for (let i = 0; i < w; i += 6) r(c, i, 6, 2, wallH - 6, U.shade(paper, -0.06));
    else if (o.pattern === 'dots') for (let j = 8; j < wallH - 6; j += 6) for (let i = (j % 12 ? 3 : 0); i < w; i += 6) A.p(c, i, j, U.shade(paper, -0.12));
    else if (o.pattern === 'tile') { for (let j = 6; j < wallH - 4; j += 5) for (let i = (j % 10 ? 0 : 3); i < w; i += 6) { r(c, i, j, 5, 4, U.shade(paper, (rng() - 0.5) * 0.05)); r(c, i, j, 5, 1, U.shade(paper, 0.08)); } }
    else if (o.pattern === 'flower') for (let j = 9; j < wallH - 8; j += 9) for (let i = (j % 18 ? 4 : 0); i < w; i += 9) { A.p(c, i, j, U.shade(paper, -0.15)); A.p(c, i + 1, j, U.shade(paper, -0.1)); A.p(c, i, j + 1, U.shade(paper, -0.1)); }
    else if (o.pattern === 'panel') { r(c, 0, wallH - 16, w, 16, U.shade(paper, -0.1)); for (let i = 4; i < w; i += 14) A.box(c, i, wallH - 14, 11, 10, U.shade(paper, -0.12), U.shade(paper, -0.22), U.shade(paper, -0.02)); }
    A.dither(c, 0, 4, w, wallH - 6, U.shade(paper, -0.05), 0.04, rng);
    // crown + top dark (ceiling cut)
    r(c, 0, 0, w, 3, '#2a2230'); r(c, 0, 3, w, 2, U.shade(paper, -0.25)); r(c, 0, 5, w, 1, U.shade(paper, 0.15));
    // baseboard
    const bb = o.base || '#f4efe6';
    r(c, 0, wallH - 4, w, 4, bb); r(c, 0, wallH - 4, w, 1, U.shade(bb, 0.2)); r(c, 0, wallH - 1, w, 1, U.shade(bb, -0.35));
    // side walls (thin top-caps with depth)
    const sw = 5;
    r(c, 0, 0, sw, h, '#2a2230'); r(c, sw, wallH, 1, h - wallH, 'rgba(0,0,0,0.25)');
    r(c, w - sw, 0, sw, h, '#2a2230'); r(c, w - sw - 1, wallH, 1, h - wallH, 'rgba(0,0,0,0.25)');
    r(c, 1, 0, sw - 2, h, '#3a3040'); r(c, w - sw + 1, 0, sw - 2, h, '#3a3040');
    // front lip (cut-away front wall)
    r(c, 0, h - 5, w, 5, '#2a2230'); r(c, 0, h - 5, w, 1, '#4a3e52');
    // door gaps
    (o.gaps || []).forEach(g => {
      if (g.side === 'bottom') { r(c, g.x, h - 5, g.w, 5, U.shade(o.gapFloor || '#8a6a4a', -0.2)); r(c, g.x - 1, h - 6, 1, 6, '#5a4a3a'); r(c, g.x + g.w, h - 6, 1, 6, '#5a4a3a'); }
      if (g.side === 'left') { r(c, 0, g.y, sw, g.h, U.shade(o.gapFloor || '#8a6a4a', -0.2)); }
      if (g.side === 'right') { r(c, w - sw, g.y, sw, g.h, U.shade(o.gapFloor || '#8a6a4a', -0.2)); }
    });
  };
  // An interior door on back wall (closed, with frame)
  A.wallDoor = (c, x, y, w, h, col = '#9a6a42', open = false) => {
    r(c, x - 2, y - 2, w + 4, h + 2, '#e8e0d0'); r(c, x - 2, y - 2, w + 4, 1, '#fffaf0'); r(c, x - 2, y - 2, 1, h + 2, '#c8bfae'); r(c, x + w + 1, y - 2, 1, h + 2, '#a89f8e');
    if (open) { r(c, x, y, w, h, '#2a2026'); r(c, x, y + h - 4, w, 4, '#3a2e30'); return; }
    r(c, x, y, w, h, col); r(c, x + 1, y + 1, w - 2, 1, U.shade(col, 0.2));
    A.box(c, x + 2, y + 3, w - 4, (h - 8) / 2 | 0, U.shade(col, -0.05), U.shade(col, -0.2), U.shade(col, 0.1));
    A.box(c, x + 2, y + 4 + (h - 8) / 2 | 0, w - 4, (h - 8) / 2 | 0, U.shade(col, -0.05), U.shade(col, -0.2), U.shade(col, 0.1));
    r(c, x + w - 4, y + h / 2, 2, 2, '#e8c860'); r(c, x, y + h - 1, w, 1, U.shade(col, -0.4));
  };

  // ---------- damage ----------
  A.crack = (c, x, y, len, rng, col = 'rgba(20,14,18,0.8)') => {
    let cx = x, cy = y; for (let i = 0; i < len; i++) { r(c, cx, cy, 1, 1, col); cx += (rng() * 3 | 0) - 1; cy += rng() < 0.6 ? 1 : 0; if (rng() < 0.08) A.crack(c, cx, cy, len / 3 | 0, rng, col); }
  };
  A.scorch = (c, x, y, rx, ry, rng, a = 0.6) => {
    for (let k = 0; k < 3; k++) A.ell(c, x + (rng() - 0.5) * rx * 0.5, y + (rng() - 0.5) * ry * 0.5, rx * (1 - k * 0.25), ry * (1 - k * 0.25), `rgba(18,12,10,${a * 0.35})`);
    A.dither(c, x - rx, y - ry, rx * 2, ry * 2, 'rgba(10,6,6,0.4)', 0.08, rng);
  };
  A.rubble = (c, x, y, w, h, rng, pal = ['#7a726a', '#9a9288', '#5e5650', '#b0a698', '#6a4a3a']) => {
    A.shadow(c, x + w / 2, y + h * 0.75, w / 2, h / 3, 0.3);
    for (let i = 0; i < w * h / 6; i++) {
      const px = x + rng() * w, py = y + h * 0.3 + rng() * h * 0.6, s = 1 + (rng() * 4 | 0); const col = U.pick(pal, rng);
      r(c, px, py - s, s + 1, s, col); r(c, px, py - s, s + 1, 1, U.shade(col, 0.2)); r(c, px, py - 1, s + 1, 1, U.shade(col, -0.3));
    }
    if (rng() < 0.6) { const px = x + rng() * w * 0.6, py = y + rng() * h * 0.4 + h * 0.3; A.line(c, px, py, px + 8 + rng() * 6, py - 3 - rng() * 4, '#6a4a2a'); A.line(c, px, py + 1, px + 8 + rng() * 6, py - 2 - rng() * 4, '#4a3020'); }
  };
  // Generic damage overlay on any region (level 0..4)
  A.damage = (c, x, y, w, h, lvl, seed, o = {}) => {
    if (lvl <= 0) return; const rng = U.rng(seed);
    for (let i = 0; i < lvl * 2 * Math.max(1, w * h / 4000); i++) A.crack(c, x + rng() * w, y + rng() * h * 0.7, 6 + rng() * 14 * lvl, rng);
    if (lvl >= 2) for (let i = 0; i < lvl * Math.max(1, w * h / 6000); i++) A.scorch(c, x + rng() * w, y + rng() * h, 5 + rng() * 10, 3 + rng() * 6, rng, 0.5);
    if (lvl >= 2 && !o.noRubble) for (let i = 0; i < (lvl - 1) * Math.max(1, w * h / 9000); i++) A.rubble(c, x + rng() * (w - 16), y + rng() * (h - 10), 10 + rng() * 14, 6 + rng() * 6, rng);
    if (lvl >= 3) A.dither(c, x, y, w, h, 'rgba(30,24,24,0.25)', 0.05 * lvl, rng);
  };

  // ---------- facades ----------
  // Window with frame; sky reflection; lit flag; damage
  A.win = (c, x, y, w, h, o = {}) => {
    const fr = o.frame || '#f2efe8', glass = o.glass || '#7fb6d8';
    r(c, x - 1, y - 1, w + 2, h + 2, U.shade(fr, -0.35)); r(c, x, y, w, h, fr);
    if (o.broken) {
      r(c, x + 1, y + 1, w - 2, h - 2, '#141018');
      const rng = U.rng(x * 7 + y); for (let i = 0; i < 3; i++) { const px = x + 1 + rng() * (w - 3); A.line(c, px, y + 1, px + (rng() - 0.5) * 4, y + 1 + rng() * (h / 2), U.rgba(glass, 0.8)); }
      r(c, x + 1, y + h - 3, w - 2, 2, U.shade(glass, -0.3));
    } else {
      r(c, x + 1, y + 1, w - 2, h - 2, glass);
      r(c, x + 1, y + 1, w - 2, (h - 2) / 2 | 0, U.shade(glass, 0.15));
      A.line(c, x + 2, y + h - 3, x + Math.min(w - 3, 5), y + 2, U.shade(glass, 0.45));
      if (o.curtain) { r(c, x + 1, y + 1, 2, h - 2, o.curtain); r(c, x + w - 3, y + 1, 2, h - 2, o.curtain); r(c, x + 1, y + 1, w - 2, 1, U.shade(o.curtain, -0.2)); }
      if (w > 7 && !o.noMull) r(c, x + (w / 2 | 0), y + 1, 1, h - 2, fr);
      if (h > 7 && !o.noMull) r(c, x + 1, y + (h / 2 | 0), w - 2, 1, fr);
    }
    if (o.sill) r(c, x - 2, y + h + 1, w + 4, 2, U.shade(fr, -0.1));
  };
  // jagged collapse of top part of a facade for heavy damage
  A.collapse = (c, x, y, w, h, depth, rng, back = '#2a2224') => {
    c.save(); c.globalCompositeOperation = 'destination-out';
    let px = x; c.beginPath(); c.moveTo(x, y - 1);
    while (px < x + w) { const d = depth * (0.3 + rng() * 0.7); c.lineTo(px, y + d); px += 3 + rng() * 6; }
    c.lineTo(x + w, y - 1); c.closePath(); c.fill(); c.restore();
    // exposed broken edge
    px = x; while (px < x + w) { const d = depth * (0.3 + rng() * 0.7); r(c, px, y + d - 1, 4, 2, back); px += 3 + rng() * 5; }
  };

  // ---------- skyline (distant silhouettes for sky band) ----------
  A.skyline = (c, x, y, w, h, seed, dmg = 0, col = '#6f8db0') => {
    const rng = U.rng(seed);
    let px = x;
    while (px < x + w) {
      const bw = 10 + rng() * 26 | 0, bh = h * (0.3 + rng() * 0.7) | 0;
      const bh2 = dmg >= 3 && rng() < 0.6 ? bh * (0.4 + rng() * 0.4) | 0 : bh;
      r(c, px, y + h - bh2, bw, bh2, col);
      if (dmg >= 2) for (let k = 0; k < 4; k++) r(c, px + rng() * bw, y + h - bh2, 2 + rng() * 4, 2 + rng() * 3, 'rgba(0,0,0,0)');
      for (let wy = y + h - bh2 + 3; wy < y + h - 2; wy += 4) for (let wx = px + 2; wx < px + bw - 2; wx += 3) if (rng() < 0.25) r(c, wx, wy, 1, 2, U.shade(col, dmg >= 3 ? -0.4 : 0.18));
      if (rng() < 0.2 && dmg < 3) r(c, px + bw / 2, y + h - bh2 - 6, 1, 6, col);
      px += bw + (rng() * 3 | 0);
    }
  };

  // ---------- small icons for UI (inventory/phone), drawn on 16x16 ----------
  A.icon = (id) => A.cached('icon_' + id, 16, 16, (c) => {
    const I = G.A.icons[id]; if (I) I(c); else { A.box(c, 3, 3, 10, 10, '#ccc', '#555'); }
  });
  A.iconURL = (id) => { const k = 'iconurl_' + id; if (!A[k]) A[k] = A.icon(id).toDataURL(); return A[k]; };
  A.icons = {};
  return A;
})();
