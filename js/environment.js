// Sky, time-of-day ambient light, clouds, birds, weather/ambient particles.
G.env = (() => {
  const U = G.U, A = G.A;
  const E = { clouds: [], birds: [], spawnT: 0, flash: 0 };
  for (let i = 0; i < 8; i++) E.clouds.push({ x: Math.random() * 1200, y: Math.random() * 30, w: 30 + Math.random() * 50, s: 3 + Math.random() * 4, seed: i * 7 + 3 });

  E.stageName = () => (G.world.scene && G.world.scene.meadow) ? 'meadow' : G.story.skyStage();
  E.blend = () => { const sb = G.story.skyBlend(); return sb; }; // {a,b,k}
  E.dayFactor = () => {
    if (G.world.scene && G.world.scene.meadow) return 1;
    const h = G.clock.hourF();
    if (h < 5) return 0; if (h < 7) return U.smooth((h - 5) / 2); if (h < 18) return 1; if (h < 20) return 1 - U.smooth((h - 18) / 2); return 0;
  };
  E.dusk = () => { const h = G.clock.hourF(); const a = Math.max(0, 1 - Math.abs(h - 18.7) / 1.3), b = Math.max(0, 1 - Math.abs(h - 6.2) / 1.1); return Math.max(a, b); };
  function stageCols(name) { return G.cfg.sky[name] || G.cfg.sky.blue; }
  function blended(field) {
    const sb = E.stageName() === 'meadow' ? { a: 'meadow', b: 'meadow', k: 0 } : E.blend();
    const A1 = stageCols(sb.a)[field], B1 = stageCols(sb.b)[field];
    if (Array.isArray(A1)) return U.mixRGB(A1, B1, sb.k);
    return U.mix(A1, B1, sb.k);
  }
  E.skyCols = () => {
    const df = E.dayFactor(), dk = E.dusk() * (E.stageName() === 'blue' ? 1 : .4);
    let top = U.mix(blended('nTop'), blended('top'), df), hor = U.mix(blended('nHor'), blended('hor'), df);
    if (dk > 0) { hor = U.mix(hor, '#ff9a6a', dk * .6); top = U.mix(top, '#7a5aa0', dk * .35); }
    return { top, hor, sun: blended('sun'), cloud: blended('cloud') };
  };
  E.ambient = (sc) => {
    const df = E.dayFactor();
    let a = U.mixRGB(blended('nAmb'), blended('amb'), df);
    const dk = E.dusk();
    if (dk > 0 && E.stageName() === 'blue') a = U.mixRGB(a, [255, 190, 150], dk * .35);
    if (sc && !sc.outdoor) a = U.mixRGB(a, [a[0] * .78, a[1] * .76, a[2] * .8], 1);
    if (sc && sc.ambMul) a = a.map((v, i) => v * sc.ambMul[i]);
    if (E.flash > 0) a = U.mixRGB(a, [255, 240, 220], Math.min(1, E.flash));
    return a;
  };
  E.lightOn = (L) => {
    const df = E.dayFactor();
    if (L.always) return 1;
    if (L.night) return U.clamp(1.15 - df * 1.3, 0, 1) || (G.world.scene && !G.world.scene.outdoor && G.story.skyIndex() >= 5 ? .6 : 0);
    if (L.day) return df * (G.story.skyIndex() >= 6 ? .3 : 1);
    return 1;
  };

  E.update = (dt, sc) => {
    if (E.flash > 0) E.flash -= dt * 1.5;
    for (const c of E.clouds) { c.x += c.s * dt; if (c.x > 1400) { c.x = -100; c.y = Math.random() * 30; } }
    // birds
    const si = G.story.skyIndex(), meadow = sc && sc.meadow;
    if (sc && sc.outdoor && (si < 3 || meadow) && Math.random() < dt * (meadow ? .25 : .08) && E.birds.length < 6) {
      const ltr = Math.random() < .5; const y = 10 + Math.random() * 60;
      const n = 2 + (Math.random() * 4 | 0);
      for (let i = 0; i < n; i++) E.birds.push({ x: ltr ? G.cam.x - 20 - i * 10 : G.cam.x + G.R.W + 20 + i * 10, y: y + (i % 2) * 6 + i * 3, vx: (ltr ? 1 : -1) * (40 + Math.random() * 10), t: Math.random() * 6, h: 30 + Math.random() * 20, crow: si >= 3 });
    }
    if (sc && sc.outdoor && si >= 3 && si < 7 && !meadow && Math.random() < dt * .03 && E.birds.length < 3) {
      const ltr = Math.random() < .5; E.birds.push({ x: ltr ? G.cam.x - 20 : G.cam.x + G.R.W + 20, y: 10 + Math.random() * 50, vx: (ltr ? 1 : -1) * 34, t: 0, h: 40, crow: true });
    }
    for (let i = E.birds.length - 1; i >= 0; i--) { const b = E.birds[i]; b.x += b.vx * dt; b.t += dt; if (b.x < G.cam.x - 80 || b.x > G.cam.x + G.R.W + 80) E.birds.splice(i, 1); }
    // ambient particles
    E.spawnT -= dt; if (E.spawnT > 0 || !sc) return; E.spawnT = 0.08;
    const cx = G.cam.x, cy = G.cam.y, W = G.R.W, H = G.R.H, R = G.R;
    const rx = () => cx + Math.random() * W, ry = () => cy + Math.random() * H;
    if (!sc.outdoor) { if (Math.random() < .5 && E.dayFactor() > .3) R.spawn({ x: Math.random() * 320, y: Math.random() * 180, type: 'mote', col: 'rgba(255,248,220,.9)', vx: 2, vy: -1, life: 4, add: true }); }
    if (meadow) {
      if (Math.random() < .8) R.spawn({ x: rx(), y: ry(), type: 'petal', col: U.pick(['#ffffff', '#ffd0e0', '#fff6a0']), vx: 14 + Math.random() * 8, vy: 4, life: 5, fg: true });
      if (Math.random() < .6) R.spawn({ x: rx(), y: ry(), type: 'mote', col: '#fffbe0', vx: 3, vy: -3, life: 3, add: true, fg: true });
      return;
    }
    if (sc.outdoor) {
      if (si < 2 && sc.petals && Math.random() < .7) R.spawn({ x: rx(), y: cy - 4, type: 'petal', col: U.pick(['#ffc0d4', '#ffd8e4', '#fff']), vx: 10, vy: 12, life: 7, fg: true });
      if (si < 3 && Math.random() < .15) R.spawn({ x: rx(), y: cy - 4, type: 'leaf', col: U.pick(['#6ab04a', '#8ac04a', '#c8a040']), vx: 12, vy: 14, life: 7, fg: true });
      if (si >= 2) { const n = si - 1; for (let i = 0; i < n; i++) if (Math.random() < .5) R.spawn({ x: rx() - 20, y: cy - 4, type: 'dust', col: si >= 5 ? '#6a5a5a' : '#b8a898', vx: 8, vy: 10 + Math.random() * 6, life: 8, fg: true, s: 1 }); }
      if (si >= 4 && Math.random() < .4) R.spawn({ x: rx(), y: cy + H + 4, type: 'ember', col: U.pick(['#ff8a3a', '#ffc04a', '#ff5a2a']), vx: 0, vy: -16, life: 5, add: true, fg: true });
      if (E.dayFactor() < .3 && si < 2 && sc.fireflies && Math.random() < .3) R.spawn({ x: rx(), y: ry(), type: 'mote', col: '#e8ff8a', vx: 0, vy: 0, life: 3, add: true, s: 1 });
    }
  };

  // Sky band at top of outdoor maps (world coords y in [0, sc.sky])
  E.drawSky = (ctx, sc, cx, cy) => {
    if (!sc.sky) return;
    const top = -cy, h = sc.sky; if (top + h < 0) return;
    const s = E.skyCols();
    const g = ctx.createLinearGradient(0, top, 0, top + h); g.addColorStop(0, s.top); g.addColorStop(1, s.hor);
    ctx.fillStyle = g; ctx.fillRect(0, top, G.R.W, h);
    const df = E.dayFactor(), st = E.stageName();
    // sun / moon
    const hf = G.clock.hourF();
    if (df > 0.05) {
      const sx = ((hf - 6) / 12) * G.R.W, sy = top + h * .55 - Math.sin(Math.max(0, Math.min(1, (hf - 6) / 12)) * Math.PI) * h * .4;
      if (st !== 'black') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .6 * df; ctx.drawImage(G.R.glow(s.sun, 32), sx - 18, sy - 18, 36, 36); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; A.ell(ctx, sx, sy, 4, 4, s.sun); }
    } else if (st !== 'black') {
      const mx = G.R.W * .7, my = top + h * .3; A.ell(ctx, mx, my, 3, 3, '#e8e8f0'); A.ell(ctx, mx + 1, my - 1, 2, 2, s.top);
      const rng = U.rng(5); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) { ctx.globalAlpha = .3 + rng() * .5 * (Math.sin(G.time * 2 + i) * .5 + .5); ctx.fillRect(rng() * G.R.W | 0, top + rng() * h * .8 | 0, 1, 1); } ctx.globalAlpha = 1;
    }
    // clouds
    if (st !== 'black') for (const c of E.clouds) {
      const x = ((c.x - cx * .2) % (G.R.W + 200)) - 100, y = top + 4 + c.y * (h / 60);
      ctx.globalAlpha = .75 * (st === 'maroon' ? .5 : 1);
      A.ell(ctx, x, y + 3, c.w * .5, 4, U.mix(s.cloud, s.top, .35)); A.ell(ctx, x - c.w * .2, y, c.w * .25, 4, s.cloud); A.ell(ctx, x + c.w * .15, y - 1, c.w * .3, 5, s.cloud);
      ctx.globalAlpha = 1;
    }
    // smoke columns in late stages
    if (G.story.skyIndex() >= 3 && !sc.meadow) {
      const n = Math.min(5, G.story.skyIndex() - 1);
      for (let i = 0; i < n; i++) { const x = ((i * 137 + 60) % (sc.w)) - cx * .5; for (let k = 0; k < 8; k++) { ctx.globalAlpha = .25; A.ell(ctx, x + k * 3 + Math.sin(G.time + k) * 2, top + h - k * 6, 5 + k, 4 + k / 2, '#2a2224'); } ctx.globalAlpha = 1; }
    }
    // skyline (cached per damage)
    if (sc.skyline) {
      const d = G.world.cellDamageFor('B2'); const key = 'sky_' + sc.id + d;
      const cv = A.cached(key, sc.w, 30, (c, w) => A.skyline(c, 0, 0, w, 30, U.hash(sc.id), d, '#000'));
      ctx.globalAlpha = .38; ctx.drawImage(cv, -cx * .6 % 1 - Math.round(cx * .4), top + h - 30); ctx.globalAlpha = 1;
    }
  };
  // first-person sky: dithered gradient (cached), sun/moon/stars, pixel clouds, smoke plumes
  const skyCache = new Map(), cloudCache = new Map();
  function cloudSprite(seed, col, top) {
    const k = seed + col + top; if (cloudCache.has(k)) return cloudCache.get(k);
    const P = G.PT, rng = U.rng(seed), w = 70, h = 26; const [cv, c] = G.R.mk(w, h);
    const R = [U.mix(col, top, .55), U.mix(col, top, .4), U.mix(col, top, .22), col, U.mix(col, '#fff8e8', .5), '#fffaf0'];
    for (let i = 0; i < 7; i++) { const x = 12 + rng() * 46, y = 12 + rng() * 6 - (Math.abs(x - 35) < 15 ? 5 : 0); P.blob(c, x, y, 6 + rng() * 6, R, rng); }
    c.globalCompositeOperation = 'destination-out'; c.fillRect(0, 21, w, 5); c.globalCompositeOperation = 'source-over';
    for (let x = 4; x < w - 4; x++) if (rng() < .6) P.px(c, x, 20, R[1]);
    cloudCache.set(k, cv); if (cloudCache.size > 80) cloudCache.delete(cloudCache.keys().next().value); return cv;
  }
  E.drawSkyFP = (ctx, v, t) => {
    const P = G.PT, hy = (v.hy ?? (v.cam && v.cam.hy) ?? 92) + 14, s = E.skyCols(), st = E.stageName(), df = E.dayFactor();
    const key = s.top + s.hor + hy;
    let g = skyCache.get(key);
    if (!g) { const [cv, c] = G.R.mk(320, hy); const mid = U.mix(s.top, s.hor, .55); P.grad(c, 0, 0, 320, hy, [s.top, U.mix(s.top, mid, .5), mid, U.mix(mid, s.hor, .6), s.hor]); g = cv; skyCache.set(key, g); if (skyCache.size > 40) skyCache.delete(skyCache.keys().next().value); }
    ctx.fillStyle = s.hor; ctx.fillRect(0, 0, 320, 180); ctx.drawImage(g, 0, 0);
    const hf = G.clock.hourF();
    if (df > .05 && st !== 'black') {
      const sx = 30 + ((hf - 6) / 12) * 260, sy = hy - 10 - Math.sin(Math.max(0, Math.min(1, (hf - 6) / 12)) * Math.PI) * (hy - 30);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .55 * df; ctx.drawImage(G.R.glow(s.sun, 64), sx - 40, sy - 40, 80, 80); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      A.ell(ctx, sx, sy, 5, 5, U.mix(s.sun, '#ffffff', .4)); A.ell(ctx, sx, sy, 4, 4, '#fffbe8');
    } else if (st !== 'black') {
      A.ell(ctx, 250, 26, 5, 5, '#eef0f8'); A.ell(ctx, 252, 24, 4, 4, s.top);
      const rng = U.rng(5); for (let i = 0; i < 70; i++) { ctx.globalAlpha = (.3 + rng() * .7) * (Math.sin(t * 2 + i) * .3 + .7) * (1 - df); ctx.fillStyle = '#fff'; ctx.fillRect(rng() * 320 | 0, rng() * hy * .8 | 0, 1, 1); } ctx.globalAlpha = 1;
    }
    if (st !== 'black') { const cc = U.mix(s.cloud, '#2a2a40', (1 - df) * .6);
      for (const c of E.clouds) { const x = ((c.x * .5 + t * c.s * .4) % 460) - 70, y = 4 + c.y * (hy - 40) / 30; ctx.globalAlpha = st === 'maroon' ? .6 : .95; ctx.drawImage(cloudSprite(c.seed, cc, s.top), Math.round(x), Math.round(y)); ctx.globalAlpha = 1; } }
    const si = G.story.skyIndex();
    if (si >= 2 && !(G.world.scene && G.world.scene.meadow)) { const n = Math.min(5, si); for (let i = 0; i < n; i++) { const bx = (i * 83 + 40) % 320; for (let k = 0; k < 14; k++) { const yy = hy - 14 - k * 5, ww = 3 + k * 1.2, xx = bx + Math.sin(t * .4 + k * .5 + i) * k * .6 + k * 1.5; ctx.globalAlpha = .55 - k * .03; A.ell(ctx, xx, yy, ww, 3 + k * .3, si >= 5 ? '#120c0e' : '#3a3036'); } } ctx.globalAlpha = 1; }
  };
  E.drawCloudShadows = (ctx, sc, cx, cy) => {
    if (!sc.outdoor || E.stageName() === 'black') return;
    const a = sc.meadow ? .1 : .08 * E.dayFactor(); if (a <= .01) return;
    ctx.globalAlpha = a;
    for (const c of E.clouds) { const x = ((c.x * 2 - cx) % (G.R.W + 300)) - 150, y = ((c.seed * 53) % 300) - (cy % 300); if (y < -40 || y > G.R.H + 40) continue; A.ell(ctx, x, y, c.w, c.w * .45, '#0a1020'); }
    ctx.globalAlpha = 1;
  };
  E.drawBirds = (ctx, cx, cy) => {
    for (const b of E.birds) {
      const x = Math.round(b.x - cx), y = Math.round(b.y - cy), up = Math.sin(b.t * 12) > 0;
      ctx.fillStyle = 'rgba(10,10,20,.15)'; ctx.fillRect(x + 6, y + b.h * .4, 3, 1);
      const col = b.crow ? '#141016' : '#3a3440';
      ctx.fillStyle = col; ctx.fillRect(x, y, 2, 1);
      if (up) { ctx.fillRect(x - 2, y - 1, 2, 1); ctx.fillRect(x + 2, y - 1, 2, 1); } else { ctx.fillRect(x - 2, y + 1, 2, 1); ctx.fillRect(x + 2, y + 1, 2, 1); }
    }
  };
  return E;
})();
