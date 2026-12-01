// First-person viewpoints. Each view paints a 320x180 pixel picture (cached per damage level),
// declares hotspots, navigation, NPC slots, crowd bands and traffic lanes.
(() => {
  const P = G.PT, U = G.U, A = G.A, r = P.r;
  const F = k => G.state.flags[k], cd = () => G.state.chapterDay;
  const W = 320, H = 180;

  // ---------------- scenes (story/audio level) ----------------
  G.SCN = {
    bedroom: { id: 'bedroom', name: "Haneul's room", indoor: true, amb: 'indoor' },
    home: { id: 'home', name: 'Home', indoor: true, amb: 'indoor' },
    bathroom: { id: 'bathroom', name: 'Bathroom', indoor: true, amb: 'indoor' },
    parents: { id: 'parents', name: "Mom & Dad's room", indoor: true, amb: 'indoor' },
    mei: { id: 'mei', name: "Mei's room", indoor: true, amb: 'indoor' },
    exterior: { id: 'exterior', name: 'Home — garden', outdoor: true, amb: () => G.story.outdoorAmb() },
    residential: { id: 'residential', name: 'Hillside Road', outdoor: true, amb: () => G.story.outdoorAmb() },
    schoolyard: { id: 'schoolyard', name: 'Haneul High', outdoor: true, amb: () => G.story.outdoorAmb() },
    school: { id: 'school', name: 'Haneul High — inside', indoor: true, amb: () => G.story.shelter() ? 'tense' : 'school' },
    city: { id: 'city', name: 'Central Crossing', outdoor: true, amb: () => G.story.outdoorAmb() },
    bridge: { id: 'bridge', name: 'Old Bridge', outdoor: true, amb: () => G.story.outdoorAmb() },
    shops: { id: 'shops', name: 'Market Street', outdoor: true, amb: () => G.story.outdoorAmb() },
    store: { id: 'store', name: 'Mart 24', indoor: true, amb: 'indoor' },
    alley: { id: 'alley', name: 'Back alley', outdoor: true, amb: 'alley' },
    meadow: { id: 'meadow', name: '', outdoor: true, meadow: true, amb: 'meadow' },
    train: { id: 'train', name: '', indoor: true, amb: 'void' },
    station: { id: 'station', name: 'North Line', outdoor: true, amb: () => G.story.skyIndex() >= 7 ? 'void' : 'ruin' },
  };
  G.VDEF = { bedroom: 'bedroom_bed', home: 'living', bathroom: 'bathroom', parents: 'parents', mei: 'mei_room', exterior: 'garden', residential: 'res_home', schoolyard: 'school_front', school: 'corridor', city: 'junction', bridge: 'bridge', shops: 'market', store: 'store', alley: 'alley', meadow: 'meadow_door', station: 'station_front' };

  // ---------------- shared helpers ----------------
  const MT = ['#262848', '#383c66', '#525a88', '#7682ac', '#aab2d0', '#e2e0ee'];
  const HILL = ['#18282a', '#203c38', '#2a5440', '#447048', '#6e9452', '#a8bc68'];
  function backdrop(c, o = {}) {
    const hy = o.hy ?? P.HY, d = o.dmg || 0;
    if (!o.noMount) P.mountains(c, { base: hy + 2, y0: hy - 34, y1: hy - 26, seed: o.seed || 3, R: MT, snow: hy - 30, rough: 26, peaks: o.peaks || [[90, 26, 70], [230, 18, 60]], haze: '#b8bcd8', hazeTop: .02, hazeBot: .6 });
    if (o.hills !== false) P.mountains(c, { base: hy + 4, y0: hy - 10, y1: hy - 14, seed: (o.seed || 3) + 9, R: d >= 3 ? P.R.dead : HILL, rough: 14, haze: '#9ab0b8', hazeTop: .25, hazeBot: .05 });
    if (o.city) return P.skyline(c, { base: hy + 3, seed: o.seed || 5, dmg: d, col: '#6a7898', minH: 6, varH: 16, tallP: .3, x0: o.cx0 ?? 0, x1: o.cx1 ?? W });
  }
  // perspective-correct ruin on a face given map(u,v)->screen
  P.ruinM = (c, map, d, o = {}) => {
    if (d <= 0) return [];
    const rng = U.rng(o.seed || 9), fires = [], floors = o.floors || 4;
    for (let i = 0; i < d * 3; i++) { let u = rng(), v = .2 + rng() * .75; for (let k = 0; k < 10 + d * 4; k++) { const [x, y] = map(u, v); P.px(c, x, y, '#2a2024'); u += (rng() - .5) * .012; v -= .012 + rng() * .01; } }
    if (d >= 2) for (let i = 0; i < d + 1; i++) { const [x, y] = map(rng(), .3 + rng() * .6), s = Math.max(4, Math.abs(map(1, 1)[1] - map(1, 0)[1]) * .25); P.soot(c, x, y, s, s * 1.6); }
    if (d >= 2) for (let i = 0; i < d - 1 + (o.big ? 1 : 0); i++) {
      const uc = .15 + rng() * .7, vc = .25 + rng() * .5, ru = .06 + rng() * .08, rv = .08 + rng() * .1, pts = [];
      for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283, rr = .6 + rng() * .55; pts.push(map(uc + Math.cos(a) * ru * rr, vc + Math.sin(a) * rv * rr)); }
      const top = Math.min(...pts.map(p => p[1])), fh = Math.max(4, Math.abs(map(uc, 1)[1] - map(uc, 0)[1]) / floors);
      P.interior(c, pts, top + 2, fh, rng);
      for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; P.line(c, a[0], a[1], b[0], b[1], a[1] < b[1] + 1 ? '#c4b8a2' : '#5a4e48'); }
      for (let k = 0; k < 3; k++) { const [x, y] = map(uc + (rng() - .5) * ru, vc + rv * .6); P.line(c, x, y, x + (rng() - .5) * 3, y + 3 + rng() * 5, '#6a3a2a'); }
      if (d >= 3 && rng() < .6) { const [x, y] = map(uc, vc - rv * .5); fires.push([x, y, 3 + rng() * 4]); }
    }
    if (d >= 3) {
      const keep = d >= 4 ? .35 + rng() * .2 : .58 + rng() * .22, slope = (rng() - .5) * .35;
      const jag = [], N = 22; for (let k = 0; k <= N; k++) { const u = k / N; jag.push([u, keep + slope * (u - .5) + (rng() - .5) * .09]); }
      const scr = jag.map(([u, v]) => map(u, v));
      const above = [...scr, map(1, 2.5), map(0, 2.5)];
      P.clearPoly(c, above);
      const band = jag.map(([u, v]) => map(u, v - .05 - rng() * .03));
      const fh = Math.max(4, Math.abs(map(.5, 1)[1] - map(.5, 0)[1]) / floors);
      P.interior(c, [...scr, ...band.slice().reverse()], Math.min(...scr.map(p => p[1])) + fh * .5, fh, rng);
      for (let k = 0; k < scr.length - 1; k++) P.line(c, scr[k][0], scr[k][1], scr[k + 1][0], scr[k + 1][1], '#cfc2aa');
      for (let k = 0; k < scr.length; k += 2) { const p = scr[k]; P.line(c, p[0], p[1], p[0] + (rng() - .5) * 4, p[1] - 2 - rng() * 5, '#5a3a2e'); }
      for (let f = 1; f < floors; f++) { const v = f / floors; const pk = jag.find(j => Math.abs(j[1] - v) < .08); if (pk) { const [x, y] = map(pk[0], v); r(c, x - 3, y, 7, 2, '#a89c8a'); r(c, x - 3, y + 2, 7, 1, '#2e2628'); } }
      if (d >= 4) for (let k = 0; k < 3; k++) { const u = .1 + rng() * .8, v0 = keep + slope * (u - .5); const [x0, y0] = map(u, v0), [x1, y1] = map(u, v0 + .25 + rng() * .25); r(c, x0, y1, 2, y0 - y1, '#8a7e70'); r(c, x0, y1, 1, y0 - y1, '#5a5048'); P.line(c, x0, y1, x0 + 2, y1 - 3, '#5a3a2e'); }
      const [fx, fy] = map(.3 + rng() * .4, keep - .05); fires.push([fx, fy, 4 + rng() * 4]);
    }
    return fires;
  };
  // building along the street (side facade faces the road; optional front face toward camera)
  function sideBld(c, side, X, z0, z1, h, o, d, meta) {
    const Xs = side * X, [tc, tx] = G.R.mk(W, H), R6 = P.ramp(o.col || '#c8b49a');
    const map = (u, v) => P.pr(Xs, v * h, z0 + (z1 - z0) * u);
    const lit = side < 0; // light from the right: left-side facades face right (lit)
    P.fill(tx, [map(0, 0), map(1, 0), map(1, 1), map(0, 1)], lit ? R6[3] : R6[2]);
    const rng = U.rng(o.seed || (z0 * 13 + X) | 0);
    for (let i = 0; i < 40; i++) { const [x, y] = map(rng(), rng()); P.px(tx, x, y, lit ? R6[2] : R6[1]); }
    const floors = Math.max(1, Math.round(h / 3.2)), cols = Math.max(1, Math.round((z1 - z0) / (o.bay || 3.4)));
    for (let f = 1; f < floors; f++) { const a = map(0, f / floors), b = map(1, f / floors); P.line(tx, a[0], a[1], b[0], b[1], lit ? R6[2] : R6[1]); }
    const shopH = o.shop ? 3.4 / h : 0;
    for (let f = o.shop ? 1 : 0; f < floors; f++) for (let k = 0; k < cols; k++) {
      const u0 = (k + .22) / cols, u1 = (k + .78) / cols, v0 = Math.max(shopH + .02, f / floors + .28 / floors), v1 = f / floors + .78 / floors;
      if (v0 >= v1) continue;
      const q = [map(u0, v0), map(u1, v0), map(u1, v1), map(u0, v1)];
      const brk = d >= 2 && rng() < .2 + d * .14, litW = !brk && rng() < .35;
      P.fill(tx, q, brk ? '#120c10' : litW ? '#e8b870' : (o.glass || '#6c8ea8'));
      if (!brk && !litW) { const m = map((u0 + u1) / 2, (v0 + v1) / 2); P.px(tx, m[0], m[1] - 1, '#b8d0dc'); }
      const e0 = map(u0, v0), e1 = map(u1, v0); P.line(tx, e0[0], e0[1], e1[0], e1[1], R6[4]);
      if (litW) { const m = map((u0 + u1) / 2, (v0 + v1) / 2); meta.lights.push({ x: m[0], y: m[1], r: 6, col: '#ffcf80', a: .6, night: true, bloom: 2 }); }
    }
    if (o.shop) {
      const g = [map(.05, .02), map(.95, .02), map(.95, shopH * .85), map(.05, shopH * .85)];
      P.fill(tx, g, d >= 2 ? '#14100e' : '#9cc4d4');
      if (d < 2) { for (let k = 0; k < 8; k++) { const [x, y] = map(.1 + k * .1, shopH * .3); P.px(tx, x, y, U.pick(['#e05a4a', '#f0c040', '#4a8ae0', '#fff'], rng)); } const m = map(.5, shopH * .4); meta.lights.push({ x: m[0], y: m[1], r: 14, col: '#ffe0a0', a: .7, night: true, bloom: 5 }); }
      // awning sticking out from the wall
      if (d < 3) { const aw = o.awning || '#c84a42'; for (let k = 0; k < 10; k++) { const za = z0 + (z1 - z0) * k / 10, zb = z0 + (z1 - z0) * (k + 1) / 10; P.fill(tx, [P.pr(Xs, 3.3, za), P.pr(Xs, 3.3, zb), P.pr(Xs - side * 1.3, 2.7, zb), P.pr(Xs - side * 1.3, 2.7, za)], k % 2 ? aw : '#f2ece0'); } }
    }
    const cn0 = map(0, 1), cn1 = map(1, 1); P.line(tx, cn0[0], cn0[1], cn1[0], cn1[1], R6[5]);
    // front face toward the camera
    if (o.front) { const dep = o.dep || 8; const fa = P.pr(Xs, 0, z0), fb = P.pr(Xs + side * dep, h, z0); const x0 = Math.min(fa[0], fb[0]), x1 = Math.max(fa[0], fb[0]); P.wall(tx, x0, fb[1], x1 - x0, fa[1] - fb[1], { col: o.col, seed: o.seed, win: [Math.max(1, Math.round(dep / 3)), floors, Math.max(2, (x1 - x0) / dep * 1.4 | 0), Math.max(2, (fa[1] - fb[1]) / floors * .5 | 0)], winFn: (i, j, rg) => ({ broken: d >= 2 && rg() < .3 + d * .1, lit: rg() < .3 }) });
      for (const f of P.ruinM(tx, (u, v) => [U.lerp(x0, x1, u), U.lerp(fa[1], fb[1], v)], d, { seed: (o.seed || 1) + 7, floors })) meta.fires.push(f); }
    for (const f of P.ruinM(tx, map, d, { seed: o.seed || (z0 | 0), floors, big: o.big })) meta.fires.push(f);
    // projecting sign (faces camera)
    if (o.sign && d < 4) { const zs = z0 + (z1 - z0) * .15, [sx, sy] = P.pr(Xs - side * .5, 4.8, zs), s = P.sc(zs); const sw = Math.max(3, .9 * s), sh = Math.max(5, 2.6 * s); r(tx, sx - sw / 2, sy - sh / 2, sw, sh, o.signBg || '#2a3a6a'); r(tx, sx - sw / 2, sy - sh / 2, sw, 1, '#fff6d8'); if (sw >= 5) { let ty = sy - sh / 2 + 2; for (const ch of o.sign.slice(0, Math.floor((sh - 3) / 6))) { A.glyph(tx, ch, sx - 1, ty, o.signCol || '#ffe890'); ty += 6; } } meta.lights.push({ x: sx, y: sy, r: 10, col: o.signCol || '#ffe890', a: .6, night: true, bloom: Math.max(4, sw), always: G.story.skyIndex() >= 5 ? false : undefined }); }
    c.drawImage(tc, 0, 0);
    if (d >= 2) { const [bx, by] = P.pr(Xs - side * 1.2, 0, z0 + (z1 - z0) * .4), s = P.sc(z0 + (z1 - z0) * .4); P.rubble(c, bx - 4 * s, by, 8 * s, (1 + d * .6) * s, { seed: o.seed, beam: d >= 3 }); }
  }
  function streetDecor(c, o, d, meta) {
    // poles + wires, lamps, trees along both sides
    const poles = [];
    for (let z = o.z0 || 6; z < (o.z1 || 70); z += o.poleStep || 11) {
      for (const side of [-1, 1]) {
        const X = side * (o.hw + o.sw - .4), [x, y] = P.pr(X, 0, z), s = P.sc(z);
        if (o.trees && ((z / (o.poleStep || 11)) | 0) % 2 === (side > 0 ? 1 : 0)) { const [tx, ty] = P.pr(side * (o.hw + o.sw * .5), 0, z + 3); P.tree(c, tx, ty, 6.5 * P.sc(z + 3), { type: o.treeType || 'leaf', seed: z * 7 + side, dmg: d >= 3 ? 3 : d }); }
        if (side < 0 && o.poles !== false) poles.push(P.pole(c, x, y, 9 * s));
        if (side > 0 && o.lamps !== false) { const t = P.lamp(c, x, y, 7 * s, { broken: d >= 3 }); if (d < 3) meta.lights.push({ x: t[0], y: y - 1, r: 3 * s + 6, col: '#ffd890', a: .8, night: true, bloom: Math.max(3, s * .6), bx: t[0], by: t[1] }); }
      }
    }
    for (let i = 0; i < poles.length - 1; i++) for (const k of [0, 2]) P.wire(c, [poles[i][0], poles[i][1] + k], [poles[i + 1][0], poles[i + 1][1] + k * .3], Math.max(1, (poles[i][1] - P.HY) * .08), d >= 3 && i === 1 ? 'rgba(0,0,0,0)' : '#1a181e');
  }
  function bodies(c, list, d, seed) { if (d < 2) return; const rng = U.rng(seed); const n = Math.min(list.length, (d - 1) * 2 + 1); for (let i = 0; i < n; i++) { const [X, Z] = list[i]; const [x, y] = P.pr(X, 0, Z), s = Math.max(1, Math.round(P.sc(Z) / 8)); P.corpse(c, x, y, s, { seed: seed + i * 11, sheet: rng() < .3 }); } }
  const sky = (hy) => ({ hy });

  // =====================================================================
  //                              HOME
  // =====================================================================
  const V = {};
  const bedState = () => F('bedMade' + cd()) || cd() >= 5 ? 'made' : 'unmade';
  V.bedroom_bed = {
    scene: 'bedroom', hy: 60, key: () => bedState(),
    paint(c, d, m) {
      const rm = P.room(c, { b: [62, 24, 258, 118], vy: 80, wall: '#efd2d6', pattern: 'flower', floor: '#b07a4c', seed: 4 });
      P.cutWindow(c, 132, 36, 56, 42, { curtain: '#f2a8bc', broken: d >= 2 });
      m.beams.push([[132, 78], [188, 78], [236, 178], [128, 178]]);
      P.frame(c, 78, 40, 24, 30, { bg: '#f8e6c8', paint: (cc, x, y, w, h) => { P.grad(cc, x, y, w, h * .6, ['#7ab8e0', '#cfe8f4']); A.ell(cc, x + w * .65, y + h * .25, 3, 3, '#fff2c0'); r(cc, x, y + h * .6, w, h * .4, '#5a9a4a'); r(cc, x + 4, y + h * .45, 6, h * .2, '#3a6a3a'); } });
      r(c, 206, 52, 40, 2, '#8a5a38'); P.figure(c, { name: '', skin: '#f0d8b8', hair: '#c8a080', hs: 'short', top: '#f0c8a0', bottom: '#f0c8a0', btype: 'pants', shoes: '#e8b890', small: true }, 214, 52, 1, 'down', 'sit', 0); r(c, 228, 46, 4, 6, '#e05a5a'); r(c, 234, 47, 4, 5, '#5a8ae0'); r(c, 240, 45, 3, 7, '#7ac07a');
      // headboard + bed
      P.rbox(c, rm, .3, .7, 0, .42, 1, 1.04, '#9a6a44');
      P.rbox(c, rm, .3, .7, 0, .1, 1.04, 2.15, '#7a5034');
      P.rbox(c, rm, .31, .69, .1, .19, 1.04, 2.12, '#f2ece4', { shadow: false });
      P.rbox(c, rm, .35, .65, .19, .26, 1.06, 1.28, '#ffffff', { shadow: false });
      const q = '#e88aa8';
      if (bedState() === 'made') { const f = P.rbox(c, rm, .3, .7, .17, .22, 1.3, 2.16, q, { shadow: false }); for (let x = f[0] + 4; x < f[0] + f[2]; x += 8) r(c, x, f[1] + 2, 3, 1, '#ffd0e0'); P.figure(c, { name: '', skin: '#f8d8b0', hair: '#f8d8b0', hs: 'short', top: '#f8d8b0', bottom: '#f8d8b0', btype: 'pants', shoes: '#f8d8b0', small: true }, 185, 112, 1, 'down', 'sit', 0); }
      else { P.rbox(c, rm, .3, .7, .17, .22, 1.7, 2.16, q, { shadow: false }); const [x, y] = P.rp(rm, .4, .2, 1.5); P.fill(c, [[x - 16, y], [x + 30, y - 4], [x + 40, y + 6], [x - 10, y + 10]], U.shade(q, -.15)); P.line(c, x - 10, y + 4, x + 30, y + 2, '#c86a8a'); }
      // nightstand + lamp
      P.rbox(c, rm, .74, .88, 0, .2, 1, 1.25, '#a8784e'); const [lx, ly] = P.rp(rm, .81, .2, 1.12); const L = P.lampTable(c, lx, ly, 2); m.lights.push({ x: L[0], y: L[1], r: 50, col: '#ffcf8a', a: .9, night: true, bloom: 8 });
      P.rfloor(c, rm, .2, .8, 2.3, 3.6, '#7aa0c8'); P.rfloor(c, rm, .23, .77, 2.4, 3.4, '#9abce0');
      P.plant(c, 40, 170, 3);
      P.indamage(c, rm, d, 41);
    },
    hot: () => [{ id: 'bed', x: 104, y: 70, w: 112, h: 70 }, { id: 'bwin', x: 132, y: 36, w: 56, h: 42 }, { id: 'plush_b', x: 176, y: 96, w: 18, h: 16, when: () => bedState() === 'made' }],
    nav: { left: { to: 'bedroom_door', label: 'Door' }, right: { to: 'bedroom_desk', label: 'Desk' } },
    fg(ctx, t) {
      if (G.story.sleeping) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(255,200,170,.06)'; ctx.fillRect(0, H / 2 - 4 + Math.sin(t) * 2, W, 8); }
      else if (G.story.awaitGetUp) { P.fill(ctx, [[0, 180], [0, 150], [60, 138], [130, 146], [200, 136], [270, 144], [320, 140], [320, 180]], '#e88aa8'); P.fill(ctx, [[0, 180], [0, 160], [80, 150], [160, 158], [240, 150], [320, 156], [320, 180]], '#d0708e'); for (let x = 10; x < 320; x += 22) r(ctx, x, 152 + (x % 3), 6, 1, '#ffd0e0'); }
    },
  };
  V.bedroom_desk = {
    scene: 'bedroom', hy: 60, key: () => (F('bagPacked' + cd()) ? 'b' : '') + (F('hw' + cd()) ? 'h' : ''),
    paint(c, d, m) {
      const rm = P.room(c, { b: [56, 24, 264, 118], vy: 80, wall: '#efd2d6', pattern: 'flower', floor: '#b07a4c', seed: 5 });
      // side window on left wall
      const wq = P.rside(rm, 0, 1.15, 1.8, .38, .82); P.clearPoly(c, wq); for (let k = 0; k < 4; k++) P.line(c, wq[k][0], wq[k][1], wq[(k + 1) % 4][0], wq[(k + 1) % 4][1], '#f2ece0'); m.beams.push([wq[2], wq[3], [140, 178], [60, 178]]);
      // corkboard + photos
      r(c, 92, 34, 74, 34, '#b88a5a'); r(c, 93, 35, 72, 32, '#c89a68'); const rng = U.rng(4);
      for (let i = 0; i < 9; i++) { const x = 96 + (i % 5) * 14 + rng() * 2, y = 38 + (i / 5 | 0) * 14 + rng() * 2; r(c, x, y, 10, 9, U.pick(['#fff', '#ffe890', '#a8e0ff', '#ffc0d0'], rng)); r(c, x + 1, y + 1, 8, 5, U.pick(['#7ab8e0', '#e8a8b8', '#9ad08a'], rng)); P.px(c, x + 4, y, '#e04040'); }
      // desk
      P.rbox(c, rm, .12, .62, 0, .3, 1, 1.5, '#b88a5c', { legs: true });
      P.rbox(c, rm, .45, .6, 0, .27, 1.02, 1.47, '#a07448', { shadow: false });
      const df = P.rwall(rm, .45, .6, .05, .25); for (let k = 0; k < 3; k++) { r(c, df[0] + 2, df[1] + 6 + k * 10, df[2] - 4, 1, '#6a4a30'); r(c, df[0] + df[2] / 2 - 2, df[1] + 2 + k * 10, 4, 1, '#e8c860'); }
      const [ex, ey] = P.rp(rm, .25, .3, 1.15);
      r(c, ex - 12, ey - 14, 26, 14, '#2a2a34'); r(c, ex - 10, ey - 12, 22, 10, '#6aa8d8'); r(c, ex - 10, ey - 12, 22, 3, '#9ad0f0'); r(c, ex - 14, ey, 30, 3, '#3a3a44'); // laptop
      const [bx, by] = P.rp(rm, .52, .3, 1.15); for (let k = 0; k < 5; k++) r(c, bx + k * 3, by - 12 + (k % 2), 3, 12 - (k % 2), ['#c84848', '#4870c8', '#48a868', '#e0b040', '#8848a8'][k]);
      const L = P.lampTable(c, P.rp(rm, .16, .3, 1.15)[0], P.rp(rm, .16, .3, 1.15)[1], 2); m.lights.push({ x: L[0], y: L[1], r: 54, col: '#ffcf8a', a: .9, night: true, bloom: 8 });
      if (F('hw' + cd())) { const [px, py] = P.rp(rm, .38, .3, 1.35); r(c, px - 8, py - 3, 16, 6, '#fafafa'); r(c, px - 6, py - 1, 10, 1, '#8898c8'); }
      // bookshelf
      const bf = P.rbox(c, rm, .68, .95, 0, .78, 1, 1.18, '#8a5a3a');
      for (let s = 0; s < 5; s++) { const y = bf[1] + 4 + s * (bf[3] - 6) / 5; r(c, bf[0] + 2, y + (bf[3] - 6) / 5 - 2, bf[2] - 4, 2, '#5a3a24'); let x = bf[0] + 3; const rg = U.rng(s + 9); while (x < bf[0] + bf[2] - 4) { const w = 2 + (rg() * 3 | 0), hh = (bf[3] - 6) / 5 - 4 - (rg() * 3 | 0); if (!(d >= 3 && rg() < .4)) r(c, x, y + (bf[3] - 6) / 5 - 2 - hh, w, hh, U.pick(['#c84848', '#4870c8', '#48a868', '#e0b040', '#8848a8', '#e8e0d0', '#d07838'], rg)); x += w + 1; } }
      // chair back (foreground)
      P.rbox(c, rm, .3, .5, 0, .24, 1.7, 1.95, '#c09068');
      const cb = P.rbox(c, rm, .31, .49, .24, .58, 1.93, 2, '#c09068'); r(c, cb[0] + 3, cb[1] + 3, cb[2] - 6, cb[3] - 6, '#a87a54');
      if (!F('bagPacked' + cd()) && cd() < 3) { const [gx, gy] = P.rp(rm, .78, 0, 1.6); r(c, gx - 10, gy - 16, 20, 16, '#2a3a6a'); r(c, gx - 10, gy - 16, 20, 2, '#3a4a8a'); r(c, gx - 4, gy - 20, 8, 4, '#141c34'); r(c, gx + 4, gy - 10, 3, 4, '#ff8ab0'); }
      P.indamage(c, rm, d, 51);
    },
    hot: () => [{ id: 'desk', x: 70, y: 60, w: 110, h: 60 }, { id: 'bookshelf_b', x: 196, y: 28, w: 54, h: 96 }],
    nav: { left: { to: 'bedroom_bed', label: 'Bed' }, right: { to: 'bedroom_door', label: 'Door' } },
  };
  V.bedroom_door = {
    scene: 'bedroom', hy: 60,
    paint(c, d, m) {
      const rm = P.room(c, { b: [58, 24, 262, 118], vy: 80, wall: '#efd2d6', pattern: 'flower', floor: '#b07a4c', seed: 6 });
      const wf = P.rbox(c, rm, .04, .36, 0, .86, 1, 1.22, '#c8a07a');
      r(c, wf[0] + wf[2] / 2, wf[1] + 3, 1, wf[3] - 6, '#7a5a3a'); for (const x of [wf[0] + 4, wf[0] + wf[2] / 2 + 3]) { r(c, x, wf[1] + 6, wf[2] / 2 - 7, wf[3] * .5, '#b89068'); r(c, x, wf[1] + 6, wf[2] / 2 - 7, 1, '#d8b088'); } r(c, wf[0] + wf[2] / 2 - 3, wf[1] + wf[3] * .45, 2, 4, '#e8c860'); r(c, wf[0] + wf[2] / 2 + 2, wf[1] + wf[3] * .45, 2, 4, '#e8c860');
      // door
      const dr = P.rwall(rm, .5, .74, 0, .76); r(c, dr[0] - 3, dr[1] - 3, dr[2] + 6, dr[3] + 3, '#f4ece0'); r(c, dr[0], dr[1], dr[2], dr[3], '#9a6a42'); for (let k = 0; k < 2; k++) { r(c, dr[0] + 4, dr[1] + 5 + k * dr[3] / 2, dr[2] - 8, dr[3] / 2 - 9, '#8a5a36'); r(c, dr[0] + 4, dr[1] + 5 + k * dr[3] / 2, dr[2] - 8, 1, '#b88a5c'); } r(c, dr[0] + dr[2] - 6, dr[1] + dr[3] / 2, 3, 3, '#e8c860');
      r(c, dr[0] + 6, dr[1] + 10, 14, 8, '#fff6e8'); A.text(c, 'KNOCK', dr[0] + 7, dr[1] + 12, '#e05a7a');
      P.frame(c, 232, 40, 14, 22, { bg: '#cfe8f4', frame: '#a8805a', paint: (cc, x, y, w, h) => P.line(cc, x + 2, y + h - 3, x + w - 3, y + 2, '#fff') });
      r(c, 204, 38, 14, 16, '#fff'); r(c, 204, 38, 14, 4, '#e05050'); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) P.px(c, 206 + i * 3, 45 + j * 3, '#999');
      P.plant(c, 280, 150, 3); P.rfloor(c, rm, .3, .9, 1.4, 2.4, '#e8a0b0');
      P.indamage(c, rm, d, 61);
    },
    hot: () => [{ id: 'wardrobe', x: 40, y: 20, w: 80, h: 110 }, { id: 'door_b', x: 164, y: 44, w: 50, h: 76, go: 'hall' }],
    nav: { left: { to: 'bedroom_desk', label: 'Desk' }, right: { to: 'bedroom_bed', label: 'Bed' }, up: { to: 'hall', label: 'Hallway' } },
  };
  V.hall = {
    scene: 'home', hy: 70, name: 'Hallway',
    paint(c, d, m) {
      const rm = P.room(c, { b: [128, 40, 192, 104], vy: 72, wall: '#efe4cc', pattern: 'panel', floor: '#a87a50', seed: 7 });
      P.cutWindow(c, 146, 52, 28, 28, { curtain: '#f0d8a0' });
      // runner rug
      P.rfloor(c, rm, .3, .7, 1.05, 4, '#a84a3a'); P.rfloor(c, rm, .34, .66, 1.1, 4, '#c86a4a');
      const door = (side, s0, s1, col, label) => { const q = P.rside(rm, side, s0, s1, 0, .78); r(c, 0, 0, 0, 0, '#000'); P.fill(c, q, '#f4ece0'); const q2 = P.rside(rm, side, s0 + .05, s1 - .05, 0, .74); P.fill(c, q2, col); const kn = P.rp(rm, side, .38, s1 - .12); r(c, kn[0], kn[1], 2, 2, '#e8c860'); const lb = P.rp(rm, side, .66, (s0 + s1) / 2); A.text(c, label, lb[0] - label.length * 2, lb[1], U.shade(col, -.45)); return q; };
      door(0, 1.25, 1.75, '#e898b0', 'MEI'); door(0, 2.2, 3.1, '#8ab0c8', 'BATH'); door(1, 1.4, 2.0, '#9a6a42', 'MOM DAD');
      for (const [side, s] of [[1, 2.5], [1, 3.1]]) { const q = P.rside(rm, side, s, s + .3, .45, .62); P.fill(c, q, '#6a4a30'); const q2 = P.rside(rm, side, s + .04, s + .26, .48, .6); P.fill(c, q2, '#8ac0e0'); }
      const [lx, ly] = P.rp(rm, .5, 1, 1.6); r(c, lx - 6, ly, 12, 3, '#f8e8c0'); m.lights.push({ x: lx, y: ly + 6, r: 60, col: '#ffe0a8', a: .7, night: true, bloom: 6 });
      P.indamage(c, rm, d, 71);
    },
    hot: () => [{ id: 'd_mei', x: 0, y: 30, w: 70, h: 130, go: 'mei_room' }, { id: 'd_bath', x: 74, y: 44, w: 44, h: 76, go: 'bathroom' }, { id: 'd_parents', x: 236, y: 22, w: 84, h: 140, go: 'parents' }],
    nav: { up: { to: 'living', label: 'Living room' }, down: { to: 'bedroom_door', label: 'Your room' } },
  };
  V.living = {
    scene: 'home', hy: 70, name: 'Living room', key: () => [cd() < 3 && !F('ate' + cd()) && G.clock.hour() < 12 ? 'f' : '', G.npcs.isAt('mom', 'home') && G.clock.hour() < 10 && cd() < 3 ? 'c' : '', cd() >= 3 && cd() < 5 ? 't' : ''].join(''),
    paint(c, d, m) {
      const rm = P.room(c, { b: [36, 34, 284, 116], vy: 74, wall: '#efe2c8', pattern: 'panel', floor: '#a87a50', seed: 8 });
      // kitchen run
      for (let k = 0; k < 4; k++) { const f = P.rwall(rm, .03 + k * .1, .12 + k * .1, .58, .82); r(c, f[0], f[1], f[2], f[3], '#d8c4a0'); r(c, f[0] + 1, f[1] + 1, f[2] - 2, f[3] - 2, '#e8d8b8'); r(c, f[0] + f[2] / 2 - 1, f[1] + f[3] - 4, 2, 1, '#8a6a48'); }
      const ct = P.rbox(c, rm, .02, .43, 0, .32, 1, 1.3, '#c8b090');
      for (let k = 0; k < 4; k++) { r(c, ct[0] + 2 + k * ct[2] / 4, ct[1] + 4, ct[2] / 4 - 3, ct[3] - 6, '#b89c78'); r(c, ct[0] + ct[2] / 8 + k * ct[2] / 4 - 2, ct[1] + 6, 4, 1, '#ddd'); }
      const tl = P.rwall(rm, .02, .43, .32, .44); for (let x = tl[0]; x < tl[0] + tl[2]; x += 4) for (let y = tl[1]; y < tl[1] + tl[3]; y += 4) { r(c, x, y, 3, 3, '#f0f4f4'); }
      const [sx, sy] = P.rp(rm, .32, .32, 1.15); r(c, sx - 10, sy - 3, 20, 4, '#3a3a40'); A.ell(c, sx - 4, sy - 1, 3, 1, '#5a5a62'); A.ell(c, sx + 5, sy - 1, 3, 1, '#5a5a62');
      if ((this.key && this.key()).includes('c')) { r(c, sx - 1, sy - 9, 9, 6, '#6a6a72'); m.lights.push({ x: sx + 4, y: sy - 2, r: 16, col: '#ff8040', a: .5, flicker: .1, always: true }); }
      const fr = P.rbox(c, rm, .45, .57, 0, .78, 1, 1.18, '#e8eef0'); r(c, fr[0] + 1, fr[1] + fr[3] * .35, fr[2] - 2, 1, '#8a9298'); r(c, fr[0] + fr[2] - 4, fr[1] + 6, 1, 8, '#a8b0b8'); r(c, fr[0] + 4, fr[1] + 6, 4, 4, '#ff8080'); r(c, fr[0] + 9, fr[1] + 10, 5, 6, '#fff'); if (d >= 3) P.line(c, fr[0] + 2, fr[1] + 2, fr[0] + 10, fr[1] + 30, '#4a4a50');
      P.cutWindow(c, 196, 42, 58, 34, { curtain: '#f0d8a0', broken: d >= 3 }); m.beams.push([[196, 76], [254, 76], [300, 170], [170, 170]]);
      P.frame(c, 138, 44, 18, 14, { id: 'photo_h', paint: (cc, x, y, w, h) => { P.grad(cc, x, y, w, h * .6, ['#7ab8e0', '#cfe8f4']); r(cc, x, y + h * .6, w, h * .4, '#5a9a4a'); for (let k = 0; k < 4; k++) r(cc, x + 2 + k * 4, y + h * .45, 2, 4, ['#3a3a5a', '#d98a72', '#28305a', '#ffd04a'][k]); } });
      A.ell(c, 166, 46, 5, 5, '#5a4030'); A.ell(c, 166, 46, 4, 4, '#fbf6ea'); r(c, 166, 43, 1, 3, '#333'); r(c, 166, 46, 3, 1, '#333');
      // dining table + chairs
      for (const a of [.6, .78]) P.rbox(c, rm, a, a + .1, 0, .42, 1.42, 1.48, '#a07448');
      const tb = P.rbox(c, rm, .55, .95, 0, .24, 1.5, 2.15, '#c99466', { legs: true });
      const [tx, ty] = P.rp(rm, .75, .24, 1.8); r(c, tx - 26, ty - 3, 52, 6, '#f6f2ea');
      const k = this.key ? this.key() : '';
      if (k.includes('f')) { for (const [ox, col] of [[-16, '#f8e070'], [0, '#c84838'], [16, '#e8a050']]) { A.ell(c, tx + ox, ty, 6, 2, '#ffffff'); A.ell(c, tx + ox, ty - 1, 3, 1, col); } r(c, tx - 3, ty - 9, 6, 6, '#a85030'); }
      else if (d < 3) { A.ell(c, tx, ty, 4, 2, '#fff'); r(c, tx - 1, ty - 8, 2, 6, '#3a8a3a'); A.ell(c, tx, ty - 9, 3, 2, '#e8a0c0'); }
      for (const a of [.6, .8]) { P.rbox(c, rm, a, a + .1, 0, .2, 2.2, 2.5, '#a07448'); }
      // sofa back in foreground (left)
      P.rbox(c, rm, -.25, .3, 0, .22, 2.9, 3.6, '#4a6a98'); P.rbox(c, rm, -.25, .3, .22, .36, 3.45, 3.6, '#5a7aa8');
      if (k.includes('t')) { const tv = P.rside(rm, 0, 1.3, 1.9, .35, .6); P.fill(c, tv, '#1a1a22'); const tv2 = P.rside(rm, 0, 1.35, 1.85, .38, .57); P.fill(c, tv2, '#6ac0f0'); m.lights.push({ x: tv2[0][0] + 6, y: (tv2[0][1] + tv2[2][1]) / 2, r: 40, col: '#9ad0ff', a: .5, flicker: .15, always: true }); }
      else { const tv = P.rside(rm, 0, 1.3, 1.9, .35, .6); P.fill(c, tv, '#1a1a22'); const tv2 = P.rside(rm, 0, 1.35, 1.85, .38, .57); P.fill(c, tv2, d >= 3 ? '#0e0e12' : '#22262e'); }
      const [lx, ly] = P.rp(rm, .7, 1, 1.7); r(c, lx - 8, ly, 16, 3, '#f8e8c0'); m.lights.push({ x: lx, y: ly + 8, r: 80, col: '#ffe0a8', a: .75, night: true, bloom: 6 });
      P.indamage(c, rm, d, 81);
    },
    hot: () => [{ id: 'counter', x: 40, y: 64, w: 104, h: 44 }, { id: 'fridge', x: 146, y: 36, w: 28, h: 74 }, { id: 'table', x: 196, y: 92, w: 110, h: 44 }, { id: 'photo_h', x: 136, y: 42, w: 22, h: 18 }, { id: 'tv', x: 4, y: 64, w: 32, h: 46 }, { id: 'sofa', x: 0, y: 134, w: 120, h: 46 }],
    slots: [{ npc: 'mom', x: 92, y: 120, k: 2, dir: 'up' }, { npc: 'mei', x: 214, y: 132, k: 2, dir: 'up' }, { npc: 'dad', x: 262, y: 134, k: 2, dir: 'down' }],
    nav: { down: { to: 'hall', label: 'Hallway' }, right: { to: 'entry', label: 'Front door' } },
  };
  V.entry = {
    scene: 'home', hy: 70, name: 'Front door',
    paint(c, d, m) {
      const rm = P.room(c, { b: [70, 30, 250, 118], vy: 76, wall: '#e8dcc4', pattern: 'stripe', floor: '#b8a890', floorType: 'tile', seed: 9 });
      const dr = P.rwall(rm, .36, .64, 0, .8); r(c, dr[0] - 4, dr[1] - 4, dr[2] + 8, dr[3] + 4, '#f4ece0'); r(c, dr[0], dr[1], dr[2], dr[3], '#3a5a8a');
      for (let k = 0; k < 2; k++) { r(c, dr[0] + 4 + k * (dr[2] / 2 - 2), dr[1] + 5, dr[2] / 2 - 6, dr[3] * .38, '#2e4a74'); c.clearRect(dr[0] + 6 + k * (dr[2] / 2 - 2), dr[1] + 7, dr[2] / 2 - 10, dr[3] * .3); }
      r(c, dr[0] + dr[2] - 7, dr[1] + dr[3] * .55, 3, 3, '#e8c860');
      const sr = P.rbox(c, rm, .04, .3, 0, .22, 1, 1.35, '#a8784e'); r(c, sr[0] + 2, sr[1] + sr[3] / 2, sr[2] - 4, 1, '#6a4a30');
      const shoes = cd() >= 5 ? ['#e05050', '#f0f0f0'] : ['#2a2a2a', '#e05050', '#f0f0f0', '#4a6ab0', '#5a3a2a']; shoes.forEach((col, i) => r(c, sr[0] + 4 + i * 8, sr[1] + 3, 6, 3, col));
      for (let k = 0; k < 4; k++) { const [hx, hy] = P.rp(rm, .72 + k * .06, .7, 1); r(c, hx, hy, 2, 2, '#6a4a30'); if (k < (cd() >= 5 ? 2 : 4)) P.fill(c, [[hx - 3, hy + 2], [hx + 5, hy + 2], [hx + 6, hy + 26], [hx - 4, hy + 26]], ['#7a5a4a', '#4a6ab0', '#d88aa8', '#e8b040'][k]); }
      P.frame(c, 96, 40, 26, 20, { paint: (cc, x, y, w, h) => { P.grad(cc, x, y, w, h * .55, ['#7ab8e0', '#d8f0ff']); r(cc, x, y + h * .55, w, h * .45, '#4a8ac0'); for (let k = 0; k < 4; k++) r(cc, x + 3 + k * 5, y + h * .38, 3, 6, ['#3a3a5a', '#d98a72', '#28305a', '#ffd04a'][k]); } });
      P.plant(c, 286, 160, 3); const [lx, ly] = P.rp(rm, .5, 1, 1.3); r(c, lx - 5, ly, 10, 3, '#fff0c8'); m.lights.push({ x: lx, y: ly + 10, r: 60, col: '#ffe0a8', a: .7, night: true, bloom: 5 });
      P.indamage(c, rm, d, 91);
    },
    hot: () => [{ id: 'frontdoor', x: 128, y: 40, w: 64, h: 82, go: 'garden' }, { id: 'shoerack', x: 70, y: 84, w: 46, h: 30 }, { id: 'photo_h', x: 94, y: 38, w: 30, h: 24 }],
    nav: { left: { to: 'living', label: 'Living room' }, up: { to: 'garden', label: 'Outside', check: true } },
  };
  V.bathroom = {
    scene: 'bathroom', hy: 64,
    paint(c, d, m) {
      const rm = P.room(c, { b: [70, 26, 250, 118], vy: 78, wall: '#cfe3e8', pattern: 'tile', floor: '#dde6ea', floorType: 'tile', skirt: '#e8f0f0', seed: 10 });
      P.cutWindow(c, 210, 34, 24, 16, { noMull: true });
      const mr = P.rwall(rm, .32, .6, .5, .86); r(c, mr[0] - 2, mr[1] - 2, mr[2] + 4, mr[3] + 4, '#8a7a6a'); P.grad(c, mr[0], mr[1], mr[2], mr[3], ['#e8f4f8', '#b8d4e0']); P.line(c, mr[0] + 4, mr[1] + mr[3] - 4, mr[0] + 14, mr[1] + 4, '#fff'); if (d >= 2) { P.line(c, mr[0] + 6, mr[1] + 2, mr[0] + mr[2] - 4, mr[1] + mr[3] - 2, '#5a6a72'); P.line(c, mr[0] + mr[2] - 6, mr[1] + 3, mr[0] + 10, mr[1] + mr[3] - 6, '#5a6a72'); }
      const sk = P.rbox(c, rm, .3, .62, 0, .36, 1, 1.28, '#f6f6f2'); A.ell(c, sk[0] + sk[2] / 2, sk[1] + 3, sk[2] * .35, 2, '#c8d4dc'); r(c, sk[0] + sk[2] / 2 - 1, sk[1] - 6, 2, 6, '#b0b8c0'); r(c, sk[0] + 4, sk[1] - 7, 3, 7, '#f080a0'); r(c, sk[0] + sk[2] - 8, sk[1] - 7, 3, 7, '#58b0e8');
      P.rbox(c, rm, .66, 1, 0, .22, 1, 1.8, '#f2f2ee'); const tf = P.rp(rm, .7, .22, 1.06), tg = P.rp(rm, .97, .22, 1.7); P.fill(c, [P.rp(rm, .7, .22, 1.06), P.rp(rm, .97, .22, 1.06), P.rp(rm, .97, .22, 1.7), P.rp(rm, .7, .22, 1.7)], d >= 3 ? '#9a9a8a' : '#a8d8ec');
      P.rbox(c, rm, .06, .2, 0, .2, 1, 1.25, '#f6f6f2');
      for (const [x, col] of [[86, '#ffb0c8'], [102, '#a8d0f0']]) { r(c, x, 50, 12, 1, '#999'); r(c, x + 1, 51, 10, 20, col); r(c, x + 1, 67, 10, 1, '#fff'); }
      const [lx, ly] = P.rp(rm, .5, 1, 1.3); r(c, lx - 5, ly, 10, 3, '#fff8e8'); m.lights.push({ x: lx, y: ly + 10, r: 60, col: '#fff4d8', a: .7, night: true, bloom: 5 });
      P.indamage(c, rm, d, 101);
    },
    hot: () => [{ id: 'sink', x: 120, y: 50, w: 64, h: 70 }, { id: 'tub', x: 214, y: 82, w: 106, h: 60 }, { id: 'washer', x: 66, y: 82, w: 34, h: 40 }],
    nav: { down: { to: 'hall', label: 'Hallway' } },
  };
  V.parents = {
    scene: 'parents', hy: 60,
    paint(c, d, m) {
      const rm = P.room(c, { b: [60, 24, 260, 118], vy: 80, wall: '#e6e0cc', pattern: 'stripe', floor: '#9a6a44', seed: 11 });
      const wq = P.rside(rm, 0, 1.2, 1.9, .36, .8); P.clearPoly(c, wq); for (let k = 0; k < 4; k++) P.line(c, wq[k][0], wq[k][1], wq[(k + 1) % 4][0], wq[(k + 1) % 4][1], '#f2ece0'); m.beams.push([wq[2], wq[3], [120, 178], [40, 178]]);
      P.frame(c, 140, 34, 40, 24, { paint: (cc, x, y, w, h) => { P.grad(cc, x, y, w, h * .55, ['#7ab8e0', '#d8f0ff']); r(cc, x, y + h * .55, w, h * .45, '#4a8ac0'); for (let k = 0; k < 4; k++) r(cc, x + 6 + k * 7, y + h * .35, 4, 8, ['#3a3a5a', '#d98a72', '#28305a', '#ffd04a'][k]); } });
      P.rbox(c, rm, .22, .78, 0, .44, 1, 1.04, '#7a5034');
      P.rbox(c, rm, .22, .78, 0, .12, 1.04, 2.2, '#6a4430'); P.rbox(c, rm, .23, .77, .12, .2, 1.04, 2.18, '#f2ece4', { shadow: false });
      for (const a of [.27, .52]) P.rbox(c, rm, a, a + .21, .2, .27, 1.06, 1.26, '#ffffff', { shadow: false });
      const qf = P.rbox(c, rm, .22, .78, .18, .23, cd() >= 4 ? 1.7 : 1.3, 2.22, '#8aa0c8', { shadow: false }); for (let x = qf[0] + 3; x < qf[0] + qf[2]; x += 10) r(c, x, qf[1] + 2, 5, 1, '#b8c8f0');
      for (const a of [.08, .82]) { P.rbox(c, rm, a, a + .12, 0, .2, 1, 1.22, '#8a5a3a'); const [lx, ly] = P.rp(rm, a + .06, .2, 1.1); const L = P.lampTable(c, lx, ly, 2); m.lights.push({ x: L[0], y: L[1], r: 40, col: '#ffcf8a', a: .8, night: true, bloom: 6 }); }
      const wr = P.rside(rm, 1, 1.15, 1.9, 0, .85); P.fill(c, wr, cd() >= 5 ? '#4a3626' : '#a8805a'); if (cd() >= 5) { const in2 = P.rside(rm, 1, 1.2, 1.5, .05, .8); P.fill(c, in2, '#2a1e18'); }
      P.indamage(c, rm, d, 111);
    },
    hot: () => [{ id: 'pbed', x: 100, y: 70, w: 120, h: 70 }, { id: 'pphoto', x: 138, y: 32, w: 44, h: 28 }, { id: 'pwardrobe', x: 268, y: 20, w: 52, h: 140 }, { id: 'vanity', x: 62, y: 64, w: 30, h: 40 }],
    slots: [{ npc: 'mom', x: 146, y: 92, k: 2, pose: 'sleep' }, { npc: 'dad', x: 176, y: 92, k: 2, pose: 'sleep' }],
    nav: { down: { to: 'hall', label: 'Hallway' } },
  };
  V.mei_room = {
    scene: 'mei', hy: 60,
    paint(c, d, m) {
      const rm = P.room(c, { b: [64, 24, 256, 118], vy: 80, wall: '#fbeab8', pattern: 'dots', floor: '#c8946a', seed: 12 });
      P.cutWindow(c, 98, 32, 40, 32, { curtain: '#ffd070', broken: d >= 3 }); m.beams.push([[98, 64], [138, 64], [170, 178], [90, 178]]);
      [[150, 34, '#ff7aa8'], [168, 40, '#7ab8ff'], [186, 32, '#ffd040'], [204, 42, '#9ae08a']].forEach(([x, y, col]) => { r(c, x, y, 14, 12, '#fffef4'); A.ell(c, x + 4, y + 4, 2, 2, '#ffd040'); r(c, x + 1, y + 8, 12, 2, '#4ab04a'); r(c, x + 8, y + 4, 3, 4, col); });
      A.text(c, 'MY FAMILY', 150, 26, '#c86a8a');
      P.rbox(c, rm, .02, .3, 0, .3, 1, 1.03, '#f0a8c0'); P.rbox(c, rm, .02, .3, 0, .1, 1.03, 1.9, '#d8a0b8'); P.rbox(c, rm, .03, .29, .1, .17, 1.03, 1.88, cd() === 4 ? '#f4eee4' : '#ffd04a', { shadow: false });
      if (cd() !== 4) { const qf = P.rbox(c, rm, .03, .29, .14, .19, 1.3, 1.9, '#ffd04a', { shadow: false }); for (let x = qf[0] + 3; x < qf[0] + qf[2]; x += 6) P.px(c, x, qf[1] + 2, '#fff4c0'); }
      for (let k = 0; k < 4; k++) { const [px, py] = P.rp(rm, .06 + k * .055, .19, 1.15); A.ell(c, px, py - 3, 3, 3, ['#c8a080', '#a0c8f0', '#f0a0c0', '#f0d0b0'][k]); P.px(c, px - 1, py - 4, '#222'); P.px(c, px + 1, py - 4, '#222'); }
      const dk = P.rbox(c, rm, .42, .7, 0, .26, 1, 1.35, '#e8b8c8'); const [nx, ny] = P.rp(rm, .56, .26, 1.2);
      if (cd() === 4 && !(G.quests.stepDone('mei4', 'note'))) { r(c, nx - 6, ny - 3, 12, 6, '#fff'); r(c, nx - 5, ny - 2, 9, 1, '#a050c0'); r(c, nx - 5, ny, 7, 1, '#a050c0'); r(c, nx + 4, ny - 4, 2, 6, '#ff70b0'); }
      else for (let k = 0; k < 6; k++) r(c, nx - 10 + k * 3, ny - 4, 2, 4, ['#e04040', '#f0c040', '#40a0e0', '#60c060', '#c060c0', '#f08040'][k]);
      const ez = P.rp(rm, .86, 0, 1.6); P.line(c, ez[0] - 12, ez[1], ez[0], ez[1] - 50, '#8a6a48'); P.line(c, ez[0] + 12, ez[1], ez[0], ez[1] - 50, '#8a6a48'); r(c, ez[0] - 14, ez[1] - 44, 28, 22, '#fffef4'); P.grad(c, ez[0] - 13, ez[1] - 43, 26, 12, ['#5ab0f0', '#a8e0ff']); A.ell(c, ez[0] + 6, ez[1] - 40, 2, 2, '#ffe060'); r(c, ez[0] - 13, ez[1] - 31, 26, 9, '#6ac05a'); for (let k = 0; k < 4; k++) r(c, ez[0] - 10 + k * 5, ez[1] - 36, 2, 5, ['#3a3a5a', '#d98a72', '#28305a', '#ffd04a'][k]);
      P.rbox(c, rm, .72, .9, 0, .16, 1, 1.25, '#f0a050'); P.rfloor(c, rm, .2, .8, 2, 3.2, '#ffb0c8');
      P.indamage(c, rm, d, 121);
    },
    hot: () => [{ id: 'meibed', x: 20, y: 60, w: 90, h: 80 }, { id: 'meidesk', x: 140, y: 70, w: 60, h: 40 }, { id: 'easel', x: 236, y: 70, w: 40, h: 70 }, { id: 'drawing', x: 148, y: 26, w: 74, h: 30 }, { id: 'toybox', x: 200, y: 84, w: 34, h: 30 }],
    slots: [{ npc: 'mei', x: 196, y: 140, k: 2, dir: 'down' }],
    nav: { down: { to: 'hall', label: 'Hallway' } },
  };

  // =====================================================================
  //                        GARDEN & HILLSIDE ROAD
  // =====================================================================
  function houseFront(c, x, gy, w, h, o, d, m) {
    const wall = o.wall || '#f0e2c6', roof = o.roof || '#a84a3a', R = P.ramp(wall), RR = P.ramp(roof);
    const [tc, tx] = G.R.mk(W, H);
    // roof (pitched, seen from front-below)
    const rh = h * .55, ry = gy - h - rh;
    P.fill(tx, [[x - 8, gy - h + 2], [x + w / 2, ry], [x + w + 8, gy - h + 2]], RR[2]);
    for (let j = 0; j < rh; j += 3) { const k = j / rh, hw2 = (w / 2 + 8) * k; r(tx, x + w / 2 - hw2, ry + j, hw2 * 2, 1, RR[1]); }
    P.fill(tx, [[x + w / 2, ry], [x + w + 8, gy - h + 2], [x + w + 3, gy - h + 2], [x + w / 2, ry + 3]], RR[4]);
    r(tx, x - 9, gy - h + 1, w + 18, 3, RR[0]); r(tx, x - 9, gy - h + 1, w + 18, 1, RR[3]);
    // chimney
    r(tx, x + w * .7, ry + rh * .2, 8, rh * .5, '#9a5a4a'); r(tx, x + w * .7 - 1, ry + rh * .2, 10, 2, '#6a3a2a');
    // wall
    P.wall(tx, x, gy - h, w, h, { col: wall, siding: true });
    // dormer + windows
    P.win(tx, x + w / 2 - 8, ry + rh * .45, 16, 12, { curtain: '#e8b0c0', broken: d >= 3 });
    const ws = [[x + 10, gy - h + 8, 22, 16], [x + w - 32, gy - h + 8, 22, 16]];
    for (const [wx, wy, ww, wh] of ws) { P.win(tx, wx, wy, ww, wh, { curtain: '#f0d8a0', sill: true, broken: d >= 2 }); if (d < 2) { r(tx, wx - 1, wy + wh + 2, ww + 2, 3, '#8a5a3a'); for (let k = 1; k < ww; k += 3) P.px(tx, wx + k, wy + wh + 1, ['#ff6a8a', '#ffd040', '#fff'][k % 3]); } m.lights.push({ x: wx + ww / 2, y: wy + wh / 2, r: 14, col: '#ffcf80', a: .6, night: true, bloom: 6 }); }
    // porch + door
    const dx = x + w / 2 - 9; r(tx, dx - 8, gy - h * .62, 34, 2, RR[1]); r(tx, dx - 6, gy - h * .62, 2, h * .62, '#fffaf0'); r(tx, dx + 22, gy - h * .62, 2, h * .62, '#fffaf0');
    r(tx, dx, gy - h * .55, 18, h * .55, '#3a5a8a'); r(tx, dx + 2, gy - h * .5, 6, 8, '#ffe8a0'); r(tx, dx + 10, gy - h * .5, 6, 8, '#ffe8a0'); r(tx, dx + 14, gy - h * .25, 2, 2, '#e8c860'); r(tx, dx - 4, gy - 2, 26, 2, '#b8b0a4');
    m.lights.push({ x: dx + 20, y: gy - h * .58, r: 26, col: '#ffd890', a: .8, night: true, bloom: 5 });
    for (const f of P.ruinM(tx, (u, v) => [U.lerp(x, x + w, u), U.lerp(gy, gy - h - rh * .8, v)], d, { seed: 5, floors: 2, big: true })) m.fires.push(f);
    c.drawImage(tc, 0, 0);
    if (d >= 3) { P.rubble(c, x - 10, gy + 2, w * .55, 14, { seed: 4, beam: true }); P.rubble(c, x + w * .55, gy + 3, w * .5, 10, { seed: 6 }); }
  }
  V.garden = {
    scene: 'exterior', hy: 92, cam: { hy: 92 }, key: () => (F('wateredOh') ? 'w' : '') + (F('shovel') ? 's' : ''),
    paint(c, d, m) {
      backdrop(c, { seed: 21, dmg: d, peaks: [[60, 30, 70], [260, 22, 70]] });
      // neighbour houses far
      P.wall(c, 0, 72, 54, 24, { col: '#d8e0e8', siding: true, win: [2, 1, 10, 8] }); P.fill(c, [[-4, 72], [27, 58], [58, 72]], '#4a6a9a');
      P.wall(c, 270, 70, 60, 26, { col: '#f0dcc8', siding: true, win: [2, 1, 10, 8] }); P.fill(c, [[266, 70], [300, 56], [334, 70]], '#7a4a3a');
      P.tree(c, 20, 110, 70, { type: 'leaf', seed: 3, dmg: d });
      P.tree(c, 292, 112, 64, { type: 'cherry', seed: 5, dmg: d });
      P.grass(c, 0, 92, W, 180, { seed: 22, dmg: d, flowers: d < 2 ? .02 : 0, dens: .25, tall: 8 });
      houseFront(c, 96, 126, 128, 40, { wall: '#f2e6cc', roof: '#b84a3a' }, d, m);
      // path to door
      P.fill(c, [[150, 128], [170, 128], [196, 180], [124, 180]], '#b8b0a2'); for (let y = 130; y < 180; y += 5) { const k = (y - 128) / 52; r(c, 150 - k * 26, y, 20 + k * 52, 1, '#8a8478'); for (let x = 150 - k * 26 + ((y / 5 | 0) % 2) * 6; x < 170 + k * 26; x += 12 + k * 6) r(c, x, y - 4, 1, 4, '#8a8478'); }
      // flowerbeds + hedges
      for (const [x0, cols] of [[98, ['#ff6a8a', '#ffd040', '#fff']], [176, ['#b07aff', '#ff9ac0', '#fff']]]) { r(c, x0, 126, 46, 4, '#6a4428'); if (d < 2) for (let k = 0; k < 15; k++) { P.px(c, x0 + 2 + k * 3, 124 + (k % 2), cols[k % 3]); P.px(c, x0 + 2 + k * 3, 126, '#3a8a3a'); } }
      P.bush(c, 76, 132, 22, 14, { flowers: '#ff8ab0', dmg: d, seed: 2 }); P.bush(c, 224, 132, 22, 14, { dmg: d, seed: 3 });
      // shed (left)
      r(c, 30, 108, 38, 26, '#8a6a4a'); for (let x = 32; x < 68; x += 4) r(c, x, 108, 1, 26, '#6a4a30'); P.fill(c, [[26, 110], [49, 96], [72, 110]], '#6a3a3a'); r(c, 43, 116, 12, 18, F('shovel') ? '#1a1414' : '#5a3a26');
      if (d >= 3) P.rubble(c, 26, 136, 46, 10, { seed: 9 });
      // grandma's fence + her flowers (right)
      P.fence(c, 238, 320, 140, 16); r(c, 246, 142, 70, 6, '#6a4428');
      if (d < 2 || F('wateredOh')) for (let k = 0; k < 22; k++) { const x = 248 + k * 3; P.px(c, x, 141 + (k % 2), ['#ff6a8a', '#fff', '#ffd040', '#ff9ac0'][k % 4]); P.px(c, x, 143, '#3a8a3a'); } else for (let k = 0; k < 22; k++) P.px(c, 248 + k * 3, 143, '#5a4a30');
      // swing (left foreground)
      P.line(c, 40, 176, 54, 140, '#c84a3a', 2); P.line(c, 82, 176, 68, 140, '#c84a3a', 2); r(c, 52, 139, 18, 3, '#e05a4a'); P.line(c, 57, 142, 57, 162, '#999'); P.line(c, 65, 142, 65, 162, '#999'); r(c, 55, 162, 12, 2, '#4a4a4a');
      // tap on house wall
      r(c, 230, 116, 3, 6, '#8a8a92'); r(c, 229, 115, 5, 2, '#c84a3a');
      // foreground grass blades
      P.grass(c, 0, 168, W, 180, { seed: 23, dmg: d, dens: .5, tall: 10, flowers: d < 2 ? .04 : 0 });
    },
    hot: () => [{ id: 'housedoor', x: 148, y: 100, w: 26, h: 28, go: 'entry' }, { id: 'shed', x: 26, y: 96, w: 46, h: 40 }, { id: 'tap', x: 226, y: 112, w: 10, h: 12 }, { id: 'gflowers', x: 244, y: 130, w: 74, h: 18 }, { id: 'swing', x: 40, y: 138, w: 44, h: 38 }],
    slots: [{ npc: 'grandma', x: 290, y: 156, k: 2, dir: 'left' }, { npc: 'dad', x: 116, y: 160, k: 2, dir: 'up' }],
    nav: { up: { to: 'entry', label: 'Inside' }, down: { to: 'res_home', label: 'The street' } },
  };
  // generic residential street view
  function resStreet(c, d, m, o) {
    backdrop(c, { seed: o.seed, dmg: d, city: true, peaks: o.peaks });
    P.road(c, { hw: 3.2, sw: 2, dmg: d, seed: o.seed });
    const cols = ['#f2e6cc', '#dfe8f0', '#f0dcc8', '#e8f0d8', '#f4e4e4', '#e0dcd0'], roofs = ['#b84a3a', '#4a6a9a', '#7a4a3a', '#4a7a4a', '#8a5a6a', '#5a5a6a'];
    const rng = U.rng(o.seed);
    for (let i = 7; i >= 0; i--) for (const side of [-1, 1]) {
      const z0 = 5 + i * 11, z1 = z0 + 8, X = 9 + rng() * 2;
      const k = (i * 2 + (side > 0 ? 1 : 0)) % 6;
      sideBld(c, side, X, z0, z1, 6.5, { col: cols[k], seed: o.seed + i * 3 + side, front: true, dep: 7, bay: 3 }, d, m);
      // pitched roof edge on the side facade
      const a = P.pr(side * X, 6.5, z0), b = P.pr(side * X, 6.5, z1), tA = P.pr(side * X, 9.5, z0 + 4), e = P.pr(side * (X + 7), 6.5, z0);
      if (d < 4) { P.fill(c, [a, b, P.pr(side * X, 9.5, z1 - 4 < z0 + 4 ? z0 + 4 : z1 - 2), tA], roofs[k]); P.fill(c, [a, e, P.pr(side * (X + 3.5), 9.5, z0)], U.shade(roofs[k], -.2)); }
      // garden hedge + gate in front
      const h0 = P.pr(side * 5.4, 0, z0 - 2), h1 = P.pr(side * 5.4, 0, z1 + 2), s = P.sc(z0);
      if (s > 2) P.hedge(c, Math.min(h0[0], h1[0]), Math.max(h0[1], h1[1]), Math.abs(h1[0] - h0[0]) * .6, s * 1.1, { dmg: d, seed: i * 7 + side });
    }
    streetDecor(c, { hw: 3.2, sw: 2, z0: 7, z1: 80, poleStep: 12, trees: true, treeType: o.cherry ? 'cherry' : 'leaf' }, d, m);
    if (d >= 2) { P.carRear(c, 128, 142, 30, { col: '#5a8a5a', burnt: d >= 3 }); P.rubble(c, 200, 160, 50, 14, { seed: 31, beam: true }); }
    if (d >= 3) P.carSide(c, 210, 130, 44, { burnt: true });
    bodies(c, [[-3.4, 9], [2.6, 14], [-1.5, 22], [3.8, 7]], d, o.seed + 50);
  }
  V.res_home = {
    scene: 'residential', cam: { hy: 92 },
    paint(c, d, m) {
      resStreet(c, d, m, { seed: 31, cherry: true, peaks: [[160, 30, 80]] });
      // our gate posts + mailbox (foreground left)
      r(c, 0, 92, 10, 88, '#d8d0c0'); r(c, 0, 92, 10, 3, '#f0e8d8'); r(c, 22, 120, 6, 60, '#d8d0c0'); P.hedge(c, 0, 180, 24, 40, { dmg: d, seed: 2 });
      r(c, 40, 132, 3, 40, '#5a4030'); r(c, 32, 120, 20, 14, '#d84a3a'); r(c, 32, 120, 20, 2, '#f06a5a'); r(c, 48, 116, 2, 8, '#ffd040');
    },
    hot: () => [{ id: 'mailbox', x: 30, y: 114, w: 24, h: 22 }, { id: 'gate', x: 0, y: 90, w: 28, h: 90, go: 'garden' }],
    crowd: [{ y: 128, k: 1, x0: 80, x1: 240 }, { y: 150, k: 2, x0: 40, x1: 280 }],
    nav: { up: { to: 'res_park', label: 'Up the road' }, left: { to: 'garden', label: 'Home' } },
  };
  V.res_park = {
    scene: 'residential', cam: { hy: 92 }, name: 'Hillside Park',
    paint(c, d, m) {
      backdrop(c, { seed: 41, dmg: d, city: true, cx0: 120, cx1: 320, peaks: [[70, 34, 80], [230, 20, 60]] });
      P.grass(c, 0, 94, W, 180, { seed: 42, dmg: d, flowers: d < 2 ? .02 : 0, dens: .25, tall: 7 });
      // pond with reflection
      const py = 122; A.ell(c, 110, py, 70, 14, '#6a5a3a'); A.ell(c, 110, py, 67, 12, P.R.water[2]); A.ell(c, 110, py - 2, 60, 8, P.R.water[3]); for (let i = 0; i < 30; i++) { const rg = U.rng(i); r(c, 60 + rg() * 100, py - 8 + rg() * 16, 3 + rg() * 5, 1, P.R.water[5]); } m.water = [50, py - 9, 120, 18];
      if (d >= 2) { A.ell(c, 110, py, 60, 9, '#3a3430'); for (let i = 0; i < 20; i++) P.px(c, 60 + i * 5, py - 3 + (i % 3), '#6a5a50'); }
      // trees behind pond
      P.tree(c, 40, 112, 60, { type: 'cherry', seed: 41, dmg: d }); P.tree(c, 170, 108, 54, { type: 'leaf', seed: 42, dmg: d }); P.tree(c, 210, 104, 40, { type: 'leaf2', seed: 43, dmg: d }); P.pine(c, 8, 106, 50, { dmg: d });
      // playground (right)
      P.line(c, 236, 140, 248, 104, '#c84a3a', 2); P.line(c, 270, 140, 258, 104, '#c84a3a', 2); r(c, 246, 103, 16, 3, '#e05a4a'); P.line(c, 250, 106, 250, 124, '#888'); P.line(c, 256, 106, 256, 124, '#888'); r(c, 248, 124, 10, 2, '#444');
      P.fill(c, [[276, 140], [280, 108], [290, 108], [312, 140], [306, 140], [288, 116], [282, 140]], '#f0c040'); r(c, 278, 106, 14, 3, '#e05a4a');
      // bench
      r(c, 150, 138, 40, 3, '#b07a4a'); r(c, 150, 132, 40, 3, '#c08a5a'); r(c, 152, 141, 2, 6, '#3a3a40'); r(c, 186, 141, 2, 6, '#3a3a40');
      // bus stop + vending (right foreground)
      r(c, 290, 120, 2, 50, '#5a6068'); r(c, 280, 116, 40, 5, '#3a6aa0'); r(c, 294, 128, 24, 16, '#fff'); r(c, 296, 131, 20, 2, '#2a6ac0'); A.text(c, 'BUS', 298, 135, '#2a6ac0');
      const vx = 210, vy = 172; r(c, vx, vy - 44, 26, 44, d >= 2 ? '#5a2a2a' : '#3a8ad8'); r(c, vx + 2, vy - 40, 22, 20, d >= 2 ? '#141418' : '#e8f4f8'); if (d < 2) { for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) r(c, vx + 3 + i * 4, vy - 39 + j * 6, 3, 5, ['#4a8ae0', '#f0c040', '#5ac06a', '#e05a8a'][(i + j) % 4]); m.lights.push({ x: vx + 13, y: vy - 30, r: 30, col: '#e0f4ff', a: .7, always: true, bloom: 10 }); } r(c, vx + 5, vy - 14, 16, 5, '#2a2a2a');
      // path signs to school / city
      r(c, 136, 150, 2, 30, '#7a7e86'); r(c, 112, 148, 26, 7, '#2a6a3a'); A.text(c, 'CITY', 116, 150, '#fff'); r(c, 138, 156, 30, 7, '#2a4a8a'); A.text(c, 'SCHOOL', 140, 158, '#fff');
      if (d >= 2) { P.crater(c, -2, 9, 2.2, U.rng(5)); P.rubble(c, 0, 172, 60, 12, { seed: 44 }); }
      bodies(c, [[-1, 6], [2.5, 9], [-3, 12]], d, 451);
      P.grass(c, 0, 170, W, 180, { seed: 45, dmg: d, dens: .5, tall: 10 });
    },
    hot: () => [{ id: 'bench_r', x: 148, y: 128, w: 44, h: 20 }, { id: 'pond_r', x: 50, y: 110, w: 120, h: 24 }, { id: 'vending_r', x: 208, y: 126, w: 30, h: 48 }, { id: 'busstop', x: 280, y: 114, w: 40, h: 60 }],
    crowd: [{ y: 140, k: 1, x0: 0, x1: 320 }, { y: 166, k: 2, x0: 0, x1: 320 }],
    nav: { left: { to: 'junction', label: 'To Central Crossing' }, right: { to: 'school_front', label: 'To Haneul High' }, down: { to: 'res_home', label: 'Home' } },
  };

  // =====================================================================
  //                              SCHOOL
  // =====================================================================
  V.school_front = {
    scene: 'schoolyard', cam: { hy: 92 }, key: () => (F('meiAftermath') ? 'a' : '') + (F('foundClip') ? 'c' : ''),
    paint(c, d, m) {
      backdrop(c, { seed: 51, dmg: d, peaks: [[160, 34, 90]] });
      // building: wings + clock tower
      const [tc, tx] = G.R.mk(W, H);
      P.wall(tx, 20, 52, 280, 52, { col: '#efe6d6', floors: 3, win: [14, 3, 12, 10], winFn: (i, j, rg) => ({ broken: d >= 2 && rg() < .2 + d * .12, lit: rg() < .2 }) });
      r(tx, 18, 48, 284, 5, '#7a4a3a'); r(tx, 18, 48, 284, 1, '#9a6a5a');
      P.wall(tx, 136, 30, 48, 74, { col: '#f4ece0' }); r(tx, 132, 26, 56, 5, '#6a3a2a'); P.fill(tx, [[134, 26], [160, 12], [186, 26]], '#7a4a3a');
      A.ell(tx, 160, 42, 9, 9, '#5a3a2a'); A.ell(tx, 160, 42, 7, 7, '#fbf6ea'); r(tx, 160, 37, 1, 5, '#2a2a2a'); r(tx, 160, 42, 4, 1, '#2a2a2a');
      r(tx, 140, 56, 40, 7, '#2a4a7a'); A.text(tx, 'HANEUL', 148, 57, '#fff');
      r(tx, 146, 76, 28, 28, '#4a5a6a'); P.grad(tx, 148, 78, 11, 26, ['#a8d0e8', '#6a9ab8']); P.grad(tx, 161, 78, 11, 26, ['#a8d0e8', '#6a9ab8']); if (d >= 2) { r(tx, 148, 78, 24, 26, '#14181e'); }
      m.lights.push({ x: 160, y: 96, r: 40, col: '#ffe8b0', a: .7, night: true, bloom: 8, bx: 160, by: 42 });
      if (d >= 2) for (const f of P.ruinM(tx, (u, v) => [U.lerp(200, 300, u), U.lerp(104, 48, v)], Math.min(4, d + 1), { seed: 52, floors: 3, big: true })) m.fires.push(f);
      if (d >= 3) for (const f of P.ruinM(tx, (u, v) => [U.lerp(20, 120, u), U.lerp(104, 48, v)], d, { seed: 53, floors: 3 })) m.fires.push(f);
      c.drawImage(tc, 0, 0);
      // courtyard paving
      P.fill(c, [[0, 104], [320, 104], [320, 180], [0, 180]], '#b8b0a2'); for (let y = 106; y < 180; y += 4 + (y - 104) / 10) { r(c, 0, y, W, 1, '#a49a8c'); } for (let i = -20; i < 30; i++) { const a = [160 + i * 6, 104], b = [160 + i * 30, 180]; P.line(c, a[0], a[1], b[0], b[1], '#a49a8c'); }
      if (d >= 2) { P.rubble(c, 196, 108, 110, 18, { seed: 54, beam: true }); P.crater(c, 3, 16, 2.6, U.rng(4)); }
      // cherry trees + petals, bike rack, flagpole
      P.tree(c, 18, 140, 74, { type: 'cherry', seed: 55, dmg: d }); P.tree(c, 300, 142, 70, { type: 'cherry', seed: 56, dmg: d });
      r(c, 66, 70, 2, 66, '#c8ccd0'); if (d < 3) { r(c, 68, 72, 14, 9, '#f4f4f4'); r(c, 68, 77, 14, 4, '#2a6ac0'); A.ell(c, 74, 75, 2, 2, '#e04040'); }
      for (let k = 0; k < 3; k++) { const bx = 34 + k * 14; A.ell(c, bx, 130, 4, 4, '#2a2a2a'); A.ell(c, bx + 9, 130, 4, 4, '#2a2a2a'); P.line(c, bx, 130, bx + 5, 124, ['#e04a4a', '#4a8ae0', '#5ac06a'][k]); P.line(c, bx + 5, 124, bx + 9, 130, ['#e04a4a', '#4a8ae0', '#5ac06a'][k]); }
      const vx = 262; r(c, vx, 104, 24, 36, d >= 2 ? '#5a2a2a' : '#d84a4a'); r(c, vx + 2, 107, 20, 16, d >= 2 ? '#141418' : '#e8f4f8'); if (d < 2) m.lights.push({ x: vx + 12, y: 114, r: 26, col: '#e0f4ff', a: .7, always: true, bloom: 9 });
      P.bush(c, 226, 148, 34, 16, { flowers: '#ffffff', dmg: d, seed: 57 });
      if (F('meiAftermath')) { // police tape, rescue scene (no bodies of family shown)
        for (let x = 180; x < 300; x++) { const y = 134 + Math.sin(x / 9) * 2; r(c, x, y, 1, 2, (x / 4 | 0) % 2 ? '#ffd020' : '#1a1a1a'); } r(c, 180, 128, 2, 16, '#6a6a6a'); r(c, 298, 128, 2, 16, '#6a6a6a');
        if (!F('foundClip')) { r(c, 196, 146, 12, 8, '#e05a6a'); r(c, 196, 146, 12, 2, '#f07a8a'); r(c, 210, 151, 3, 3, '#ffd040'); }
      }
      // gate pillars (foreground)
      r(c, 0, 90, 14, 90, '#c8c0b0'); r(c, 0, 90, 14, 4, '#e8e0d0'); r(c, 306, 90, 14, 90, '#c8c0b0'); r(c, 306, 90, 14, 4, '#e8e0d0'); r(c, 2, 100, 10, 20, '#2a4a7a'); A.text(c, 'HHS', 2, 108, '#fff');
    },
    hot: () => [{ id: 'entrance', x: 144, y: 74, w: 32, h: 32, go: 'corridor' }, { id: 'bikes', x: 28, y: 118, w: 50, h: 18 }, { id: 'vending_s', x: 260, y: 102, w: 28, h: 40 }, { id: 'meibag', x: 192, y: 140, w: 24, h: 18, when: () => F('meiAftermath') && !F('foundClip') }],
    slots: [{ npc: 'jiwoo', x: 120, y: 150, k: 2, dir: 'right' }, { npc: 'minjun', x: 146, y: 150, k: 2, dir: 'left' }, { npc: 'mei', x: 236, y: 160, k: 2, dir: 'right' }, { npc: 'mochi', x: 256, y: 162, k: 2 }, { npc: 'rescuer1', x: 230, y: 140, k: 2, dir: 'down' }, { npc: 'rescuer2', x: 270, y: 146, k: 2, dir: 'left' }],
    crowd: [{ y: 120, k: 1, x0: 20, x1: 300 }, { y: 172, k: 2, x0: 0, x1: 320 }],
    nav: { up: { to: 'corridor', label: 'Inside' }, down: { to: 'res_park', label: 'Hillside Park' } },
  };
  V.corridor = {
    scene: 'school', hy: 70, key: () => (G.story.shelter() ? 's' : '') + (F('cartTaken') ? 'c' : ''),
    paint(c, d, m) {
      const sh = G.story.shelter();
      const rm = P.room(c, { b: [132, 42, 188, 102], vy: 72, wall: '#e8e4d4', pattern: 'panel', floor: '#d0ccc0', floorType: 'tile', skirt: '#8a9aa8', seed: 13 });
      // lockers along left wall
      for (let s = 1.05; s < 3.6; s *= 1.12) { const q = P.rside(rm, 0, s, s * 1.12, 0, .75); P.fill(c, q, ((s * 10) | 0) % 2 ? '#6a88b0' : '#6280a8'); P.line(c, q[1][0], q[1][1], q[2][0], q[2][1], '#2a3a58'); const v = P.rp(rm, 0, .6, s * 1.06); r(c, v[0], v[1], 1, 2, '#2a3a58'); if (d >= 2 && ((s * 7) | 0) % 3 === 0) P.fill(c, P.rside(rm, 0, s, s * 1.1, .02, .72), '#1a1a24'); }
      // windows along right wall (sky shows)
      for (let s = 1.15; s < 3.4; s *= 1.35) { const q = P.rside(rm, 1, s, s * 1.22, .38, .85); P.clearPoly(c, q); for (let k = 0; k < 4; k++) P.line(c, q[k][0], q[k][1], q[(k + 1) % 4][0], q[(k + 1) % 4][1], '#e8e4d4'); m.beams.push([q[2], q[3], [q[3][0] - 60, 178], [q[2][0] - 60, 178]]); }
      // classroom door (left near)
      const dq = P.rside(rm, 0, 1.4, 1.75, 0, .8); P.fill(c, dq, '#9a7a5a'); const lb = P.rp(rm, 0, .86, 1.55); r(c, lb[0] - 4, lb[1] - 2, 18, 8, '#fff'); A.text(c, '2-B', lb[0] - 2, lb[1], '#2a4a7a');
      // notice board at end
      r(c, 140, 54, 40, 24, '#c89a68'); for (let i = 0; i < 6; i++) r(c, 143 + (i % 3) * 12, 57 + (i / 3 | 0) * 10, 9, 8, ['#fff', '#ffe890', '#a8e0ff', '#ffc0d0'][i % 4]);
      if (sh) { A.text(c, 'SHELTER', 144, 46, '#a83a3a'); for (const [a, s, col, bl] of [[.08, 1.5, '#6a7aa0', '#4a6ab0'], [.08, 2.1, '#7a6a90', null], [.6, 1.6, '#6a8a7a', '#8a6a4a'], [.62, 2.3, '#8a7a6a', '#5a5a7a'], [.1, 3, '#6a7aa0', null]]) { const q = [P.rp(rm, a, 0, s), P.rp(rm, a + .3, 0, s), P.rp(rm, a + .3, 0, s + .45), P.rp(rm, a, 0, s + .45)]; P.fill(c, q, col); if (bl) { const q2 = [P.rp(rm, a, .01, s + .15), P.rp(rm, a + .3, .01, s + .15), P.rp(rm, a + .3, .01, s + .45), P.rp(rm, a, .01, s + .45)]; P.fill(c, q2, bl); } }
        for (const [a, s] of [[.45, 1.4], [.4, 2.2], [.55, 3.1]]) { const [x, y] = P.rp(rm, a, 0, s); r(c, x - 1, y - 6, 3, 6, '#f4ecd8'); m.lights.push({ x, y: y - 7, r: 40, col: '#ffb060', a: .9, flicker: .18, always: true, bloom: 6 }); }
        const [gx, gy] = P.rp(rm, .78, 0, 2.6); r(c, gx - 14, gy - 16, 28, 16, '#d8a030'); r(c, gx - 10, gy - 12, 12, 8, '#3a3a3a'); r(c, gx + 6, gy - 12, 4, 4, '#e04040'); m.lights.push({ x: gx + 8, y: gy - 10, r: 12, col: '#ff6040', a: .6, always: true });
        const [rx, ry] = P.rp(rm, .5, 0, 1.25); r(c, rx - 6, ry - 6, 12, 6, '#5a4a3a'); r(c, rx + 1, ry - 5, 4, 2, '#e8d070');
        const [jx, jy] = P.rp(rm, .9, 0, 1.4); r(c, jx - 5, jy - 14, 10, 14, '#a8d8f8'); r(c, jx - 3, jy - 17, 6, 3, '#2a5aa0');
        if (!F('cartTaken')) { const [cx2, cy2] = P.rp(rm, .4, 0, 3.3); r(c, cx2 - 30, cy2 - 16, 60, 12, '#9a7048'); r(c, cx2 - 30, cy2 - 16, 60, 2, '#b88a5a'); A.ell(c, cx2 - 20, cy2 - 3, 4, 4, '#2a2a2a'); A.ell(c, cx2 + 20, cy2 - 3, 4, 4, '#2a2a2a'); }
      } else { const [lx, ly] = P.rp(rm, .5, 1, 1.5); r(c, lx - 10, ly, 20, 2, '#f8f8f0'); m.lights.push({ x: lx, y: ly + 10, r: 70, col: '#f0f4ff', a: .6, night: true, bloom: 5 }); }
      P.indamage(c, rm, Math.max(0, d - 1), 131);
    },
    hot: () => { const sh = G.story.shelter(); const L = [{ id: 'locker', x: 0, y: 40, w: 60, h: 110 }, { id: 'notice', x: 138, y: 52, w: 44, h: 28 }, { id: 'class_door', x: 62, y: 50, w: 34, h: 84, go: 'classroom' }];
      if (sh) L.push({ id: 'mommat', x: 30, y: 128, w: 100, h: 30 }, { id: 'mymat', x: 22, y: 112, w: 60, h: 14 }, { id: 'radio', x: 150, y: 140, w: 26, h: 16 }, { id: 'jug', x: 270, y: 120, w: 24, h: 30 }, { id: 'generator', x: 220, y: 92, w: 40, h: 26 }, { id: 'cart', x: 120, y: 74, w: 70, h: 20, when: () => !F('cartTaken') });
      return L; },
    slots: [{ npc: 'mom', x: 74, y: 152, k: 2, pose: 'sleep' }, { npc: 'grandma', x: 238, y: 150, k: 2, dir: 'left', pose: 'sit' }, { npc: 'refugee1', x: 196, y: 120, k: 1, dir: 'down', pose: 'sit' }, { npc: 'refugee2', x: 120, y: 112, k: 1, dir: 'right', pose: 'sit' }, { npc: 'kang', x: 176, y: 108, k: 1, dir: 'down' }],
    nav: { up: { to: 'classroom', label: 'Class 2-B' }, down: { to: 'school_front', label: 'Outside' } },
  };
  V.classroom = {
    scene: 'school', hy: 64,
    paint(c, d, m) {
      const rm = P.room(c, { b: [56, 24, 264, 104], vy: 70, wall: '#ece6d4', pattern: 'panel', floor: '#b08a5e', seed: 14 });
      const bb = P.rwall(rm, .2, .8, .38, .82); r(c, bb[0] - 3, bb[1] - 3, bb[2] + 6, bb[3] + 6, '#6a4a30'); r(c, bb[0], bb[1], bb[2], bb[3], '#2e5a44'); P.speck(c, bb[0], bb[1], bb[2], bb[3], '#3e6a54', .1, U.rng(3));
      if (G.story.shelter()) { A.text(c, 'WE WERE HERE', bb[0] + 10, bb[1] + 8, '#f0f0e0'); for (let i = 0; i < 6; i++) r(c, bb[0] + 10 + i * 18, bb[1] + 20, 14, 1, 'rgba(240,240,230,.6)'); } else { A.text(c, 'CH. 4 METAPHOR', bb[0] + 8, bb[1] + 6, '#f0f0e0'); for (let i = 0; i < 4; i++) r(c, bb[0] + 8, bb[1] + 16 + i * 5, 40 + i * 9, 1, 'rgba(240,240,230,.6)'); }
      r(c, bb[0], bb[1] + bb[3] + 3, bb[2], 2, '#8a6a48');
      for (let s = 1.1; s < 3.4; s *= 1.3) { const q = P.rside(rm, 0, s, s * 1.2, .35, .9); P.clearPoly(c, q); for (let k = 0; k < 4; k++) P.line(c, q[k][0], q[k][1], q[(k + 1) % 4][0], q[(k + 1) % 4][1], '#ece6d4'); m.beams.push([q[2], q[3], [q[3][0] + 80, 178], [q[2][0] + 80, 178]]); }
      P.rbox(c, rm, .38, .62, 0, .28, 1.2, 1.45, '#8a6a48');
      for (let row = 3; row >= 0; row--) for (let col = 0; col < 4; col++) {
        const s = 1.7 + row * .55, a = .08 + col * .23, tip = d >= 3 && (row + col) % 3 === 0;
        if (tip) { P.rbox(c, rm, a, a + .14, 0, .08, s, s + .2, '#d8b088'); continue; }
        P.rbox(c, rm, a, a + .14, 0, .25, s, s + .18, '#d8b088', { legs: true }); P.rbox(c, rm, a + .02, a + .12, 0, .16, s + .26, s + .38, '#c8a078', { legs: true }); P.rbox(c, rm, a + .02, a + .12, .16, .34, s + .36, s + .38, '#c8a078', { shadow: false });
      }
      const [lx, ly] = P.rp(rm, .5, 1, 1.6); r(c, lx - 14, ly, 28, 2, '#f8f8f0'); m.lights.push({ x: lx, y: ly + 10, r: 90, col: '#f0f4ff', a: .55, night: true, bloom: 5 });
      P.indamage(c, rm, Math.max(0, d - 1), 141);
    },
    hot: () => [{ id: 'mydesk', x: 104, y: 112, w: 56, h: 30 }, { id: 'blackboard', x: 96, y: 38, w: 128, h: 36 }, { id: 'tdesk', x: 136, y: 74, w: 48, h: 24 }],
    slots: [{ npc: 'kang', x: 214, y: 92, k: 1, dir: 'down' }, { npc: 'jiwoo', x: 196, y: 118, k: 2, dir: 'up', pose: 'sit' }, { npc: 'minjun', x: 120, y: 160, k: 3, dir: 'up', pose: 'sit' }],
    nav: { down: { to: 'corridor', label: 'Corridor' } },
  };

  // =====================================================================
  //                       CENTRAL CROSSING (junction)
  // =====================================================================
  V.junction = {
    scene: 'city', cam: { hy: 88, f: 140 }, key: () => (F('dadLost') && cd() >= 5 ? 'd' : '') + (G.story.northOpen() ? 'n' : ''),
    paint(c, d, m) {
      backdrop(c, { seed: 61, dmg: d, noMount: false, peaks: [[160, 20, 100]], hills: false });
      P.skyline(c, { base: P.HY + 2, seed: 62, dmg: d, col: '#7484a4', minH: 18, varH: 34, tallP: .5, minW: 10, varW: 16 });
      // ground: whole plaza in asphalt, then sidewalks
      P.road(c, { hw: 7, sw: 3, dmg: d, seed: 63, zf: 200 });
      P.groundQuad(c, -80, 80, 26, 42, '#43444f');
      for (let x = -6.5; x < 7; x += 1.2) { P.groundQuad(c, x, x + .6, 23, 25.5, '#e8e4d8'); P.groundQuad(c, x, x + .6, 42.5, 45, '#e8e4d8'); }
      for (let z = 27; z < 41; z += 1.6) { P.groundQuad(c, -10.5, -8.5, z, z + .8, '#e8e4d8'); P.groundQuad(c, 8.5, 10.5, z, z + .8, '#e8e4d8'); }
      // far blocks (beyond the crossing)
      const fcols = ['#a8a0b4', '#98a8a0', '#b4a898', '#8a98a8', '#c4b4a0'];
      for (let i = 4; i >= 0; i--) for (const side of [-1, 1]) sideBld(c, side, 10, 44 + i * 16, 58 + i * 16, 14 + ((i * 7 + side * 3 + 11) % 5) * 5, { col: fcols[(i + (side > 0 ? 2 : 0)) % 5], seed: 70 + i * 2 + side, front: i === 0, dep: 12, bay: 3.2 }, d, m);
      // cross-street facades seen face-on beyond the junction sides
      for (const side of [-1, 1]) { const a = P.pr(side * 12, 0, 42), b = P.pr(side * 40, 22, 42); P.wall(c, Math.min(a[0], b[0]), b[1], Math.abs(b[0] - a[0]), a[1] - b[1], { col: side < 0 ? '#9aa4b8' : '#b8aca0', floors: 6, win: [6, 6, 4, 3], winFn: (i, j, rg) => ({ broken: d >= 2 && rg() < .3 + d * .1, lit: rg() < .3, noMull: true }) }); }
      // near blocks with shops
      sideBld(c, -1, 10, 6, 24, 20, { col: '#c8b49a', seed: 81, shop: true, awning: '#3a9a5a', sign: 'PHARMACY', signBg: '#1a5a3a', front: false, bay: 3, big: true }, d, m);
      sideBld(c, 1, 10, 6, 24, 26, { col: '#b0b8c8', seed: 82, shop: true, awning: '#2a6a8a', sign: 'CAFE', signBg: '#4a3020', bay: 3, big: true }, d, m);
      // traffic lights, lamps
      for (const [X, Z] of [[-8, 24], [8, 24], [-8, 42], [8, 42]]) { const [x, y] = P.pr(X, 0, Z); P.trafficLight(c, x, y, 3.2 * P.sc(Z), d >= 2 ? -1 : 0); }
      streetDecor(c, { hw: 7, sw: 3, z0: 8, z1: 24, poleStep: 7, poles: false }, d, m);
      // billboard
      const [bx, by] = P.pr(-11, 26, 56); r(c, bx - 26, by - 4, 40, 18, '#1a1a22'); if (d < 3) { P.grad(c, bx - 25, by - 3, 38, 16, ['#ff8a5a', '#ffd06a']); A.text(c, 'SUMMER', bx - 20, by + 2, '#fff'); m.lights.push({ x: bx - 6, y: by + 5, r: 20, col: '#ffc070', a: .6, night: true, bloom: 10 }); } else P.line(c, bx - 25, by - 3, bx + 12, by + 13, '#4a4a52');
      // bus stop + vending on right
      const [sx, sy] = P.pr(8.8, 0, 12); r(c, sx + 6, sy - 40, 2, 40, '#5a6068'); r(c, sx - 4, sy - 42, 30, 3, '#3a6aa0'); r(c, sx, sy - 34, 18, 14, '#fff'); A.text(c, '12', sx + 4, sy - 30, '#2a6ac0');
      const [vx, vy] = P.pr(-8.6, 0, 9.5); r(c, vx - 10, vy - 30, 18, 30, d >= 2 ? '#5a3a2a' : '#e08a30'); r(c, vx - 8, vy - 27, 14, 12, d >= 2 ? '#14100e' : '#e8f4f8'); if (d < 2) m.lights.push({ x: vx - 1, y: vy - 20, r: 20, col: '#e0f4ff', a: .6, always: true, bloom: 7 });
      // north road fence far ahead
      const [nx, ny] = P.pr(0, 0, 70), ns = P.sc(70);
      if (!G.story.northOpen()) { for (let x = -7; x < 7; x += .6) { const [px, py] = P.pr(x, 0, 70); r(c, px, py - 2.2 * ns, 1, 2.2 * ns, '#6a7078'); } r(c, nx - 7 * ns, ny - 1.8 * ns, 14 * ns, 1, '#7a8088'); r(c, nx - 6, ny - 2 * ns - 1, 12, 5, '#f0d040'); }
      else { for (let x = -7; x < 7; x += .6) { const [px, py] = P.pr(x, 0, 70); if (Math.abs(x) > 3) r(c, px, py - 2.2 * ns, 1, 2.2 * ns, '#6a7078'); else P.line(c, px, py, px + 2, py - ns, '#6a7078'); } }
      // stopped cars / wrecks
      if (d < 2) { P.carRear(c, 120, 128, 34, { col: '#e8e4dc' }); P.carRear(c, 182, 118, 22, { col: '#2a2a30' }); }
      else { P.carRear(c, 112, 132, 36, { col: '#e8e4dc', burnt: d >= 3 }); P.carSide(c, 220, 102, 30, { burnt: true }); P.rubble(c, 30, 170, 80, 16, { seed: 91, beam: true }); P.rubble(c, 240, 160, 70, 12, { seed: 92 }); }
      if (F('dadLost') && cd() >= 5) { P.carSide(c, 150, 104, 34, { col: '#5a6a8a', dir: -1 }); const dx = 166, dy = 98; P.fill(c, [[dx, dy - 8], [dx + 8, dy - 12], [dx + 8, dy - 2], [dx, dy]], '#4a5a7a'); }
      bodies(c, [[-2, 10], [4, 14], [-5, 18], [1, 30], [5.5, 8], [-4, 33], [3, 20]], d, 611);
    },
    hot: () => [{ id: 'pharmacy', x: 0, y: 70, w: 70, h: 80 }, { id: 'busstop_c', x: 226, y: 110, w: 40, h: 50 }, { id: 'vending_c', x: 72, y: 110, w: 24, h: 34 }, { id: 'dadcar', x: 146, y: 88, w: 46, h: 20, when: () => F('dadLost') && cd() >= 5 }, { id: 'northgate', x: 120, y: 86, w: 80, h: 12 }],
    crowd: [{ y: 102, k: 1, x0: 40, x1: 290, h: 8 }, { y: 140, k: 1, x0: 0, x1: 320 }, { y: 170, k: 2, x0: 0, x1: 320 }],
    cars: [{ y: 99, len: 22, dir: 1, x0: -30, x1: 350, sp: 60 }, { y: 104, len: 24, dir: -1, x0: -30, x1: 350, sp: 60 }],
    slots: [{ npc: 'rescuer1', x: 250, y: 152, k: 2, dir: 'left' }],
    nav: { up: { to: 'station_road', label: 'North Line road' }, left: { to: 'market', label: 'Market Street' }, right: { to: 'bridge', label: 'Old Bridge' }, down: { to: 'res_park', label: 'Hillside' } },
  };
  V.bridge = {
    scene: 'bridge', cam: { hy: 84 },
    paint(c, d, m) {
      backdrop(c, { hy: 84, seed: 71, dmg: d, peaks: [[60, 34, 70], [200, 44, 90], [290, 24, 60]], hills: false });
      // far bank skyline (detailed towers)
      const R1 = P.ramp('#7a88a8'); const rng = U.rng(72); let x = -4; const towers = [];
      while (x < W) { const w = 8 + rng() * 14 | 0, h = 14 + rng() * 40 + (rng() < .25 ? 30 : 0) | 0; towers.push([x, w, h]); x += w + 1 + (rng() * 3 | 0); }
      for (const [tx0, w, h] of towers) {
        const base = 98, top = base - h;
        r(c, tx0, top, w, h, R1[2]); r(c, tx0, top, 1, h, R1[1]); r(c, tx0 + w - 2, top, 2, h, R1[3]); r(c, tx0, top, w, 1, R1[4]);
        for (let wy = top + 3; wy < base - 2; wy += 3) for (let wx = tx0 + 2; wx < tx0 + w - 2; wx += 3) if (rng() < .45) { const lit = rng() < .4; P.px(c, wx, wy, lit ? '#ffd890' : R1[1]); if (lit) m.lights.push({ x: wx, y: wy, r: 3, col: '#ffcf80', a: .5, night: true }); }
        if (d >= 2 && rng() < .2 + d * .17) { const keep = h * (d >= 4 ? .3 : .55 + rng() * .3); const jag = P.jag(tx0 - 1, tx0 + w + 1, () => base - keep, 2, rng); P.clearPoly(c, [[tx0 - 1, top - 2], [tx0 + w + 1, top - 2], ...jag.slice().reverse()]); for (const p of jag) P.px(c, p[0], p[1], '#c8b8a0'); if (d >= 3 && rng() < .6) m.fires.push([tx0 + w / 2, base - keep + 2, 3 + rng() * 3]); }
      }
      // river with reflections
      P.grad(c, 0, 98, W, 50, [P.R.water[3], P.R.water[2], P.R.water[1]]);
      for (let y = 99; y < 146; y++) { const off = Math.round(Math.sin(y * .9) * 2); for (const [tx0, w, h] of towers) { const ry = 98 + (98 - y); if (98 - h < ry && (y - 98) < h * .6) if (P.bay(tx0, y) < .45) r(c, tx0 + off, y, w, 1, U.rgba('#3a4a6a', .5)); } }
      for (let i = 0; i < 60; i++) { const rg = U.rng(i + 5); r(c, rg() * W, 100 + rg() * 44, 2 + rg() * 6, 1, P.R.water[5]); }
      m.water = [0, 100, W, 46];
      // near bank greenery
      P.grass(c, 0, 146, W, 156, { seed: 73, dmg: d, dens: .2, R: d >= 3 ? P.R.dead : P.R.leaf2 });
      for (let i = 0; i < 6; i++) P.tree(c, 20 + i * 56, 152, 26, { type: i % 2 ? 'leaf2' : 'cherry', seed: 74 + i, dmg: d });
      // bridge deck + railing (foreground, receding to the right)
      P.fill(c, [[0, 160], [320, 140], [320, 180], [0, 180]], '#7a7268'); P.fill(c, [[0, 158], [320, 138], [320, 141], [0, 161]], '#a49a8c');
      for (let k = 0; k <= 16; k++) { const t = k / 16, x0 = t * W, y0 = 158 - t * 20, hh = 22 - t * 10; r(c, x0, y0 - hh, 2, hh, '#5a5450'); }
      P.line(c, 0, 136, 320, 128, '#6a6460', 2); P.line(c, 0, 146, 320, 134, '#5a5450');
      for (const t of [.15, .55, .9]) { const x0 = t * W, y0 = 158 - t * 20; r(c, x0, y0 - 54 + t * 20, 2, 54 - t * 20, '#3a3e48'); r(c, x0 - 6, y0 - 54 + t * 20, 8, 2, '#3a3e48'); if (d < 3) m.lights.push({ x: x0 - 4, y: y0 - 50 + t * 20, r: 30, col: '#ffd890', a: .8, night: true, bloom: 6 }); }
      if (d >= 2) { P.rubble(c, 180, 170, 70, 10, { seed: 75 }); P.carSide(c, 40, 176, 60, { burnt: d >= 3, col: '#4a6ab0' }); }
      if (d >= 3) { P.clearPoly(c, [[250, 141], [320, 137], [320, 150], [262, 152]]); }
      if (d >= 2) for (let i = 0; i < d; i++) P.corpse(c, 110 + i * 52, 172 - i * 3, 2, { seed: 760 + i, sheet: i === 1 });
    },
    hot: () => [{ id: 'railing', x: 60, y: 118, w: 200, h: 30 }],
    crowd: [{ y: 168, k: 2, x0: 0, x1: 320 }],
    nav: { down: { to: 'junction', label: 'Central Crossing' } },
  };

  // =====================================================================
  //                          MARKET STREET
  // =====================================================================
  V.market = {
    scene: 'shops', cam: { hy: 92, f: 140 },
    paint(c, d, m) {
      backdrop(c, { seed: 81, dmg: d, city: true, peaks: [[160, 26, 80]] });
      P.road(c, { hw: 3, sw: 2.6, dmg: d, seed: 82, zf: 150, noDash: true });
      const shops = [['BAKERY', '#e0a040', '#6a3a1a', '#f2d8b4'], ['MART 24', '#3a8ad8', '#1a4a8a', '#e8eef0'], ['FLOWERS', '#ff8ab0', '#3a6a3a', '#f4e8e0'], ['ARCADE', '#b04ae0', '#2a1a4a', '#d8d0e8'], ['BOOKS', '#6a8a4a', '#4a3a2a', '#c8a888'], ['TOYS', '#ffd040', '#e05a4a', '#f0e0d0'], ['LAUNDRY', '#8ac0e0', '#4a6a8a', '#e0e8f0'], ['NOODLES', '#e0a030', '#7a1a1a', '#e8d8c0']];
      // left: bakery (near), [alley gap], books, toys ; right: mart (near), florist, arcade, laundry
      const L = [[0, 5, 13], [4, 22, 32], [5, 32, 42], [7, 42, 54]], Rt = [[1, 5, 14], [2, 14, 23], [3, 23, 33], [6, 33, 44]];
      for (const side of [-1, 1]) for (const [i, z0, z1] of (side < 0 ? L : Rt).slice().reverse()) { const s = shops[i]; sideBld(c, side, 5.6, z0, z1, 9 + (i % 3) * 2.5, { col: s[3], shop: true, awning: s[1], sign: s[0], signBg: s[2], seed: 90 + i, bay: 3, front: z0 === 42 || z0 === 33 }, d, m); }
      // the alley: dark gap on the left between z 13..22
      const a0 = P.pr(-5.6, 0, 13), a1 = P.pr(-5.6, 0, 22), t0 = P.pr(-5.6, 12, 13), t1 = P.pr(-5.6, 12, 22);
      P.fill(c, [a0, a1, t1, t0], '#141016'); for (let i = 0; i < 30; i++) { const rg = U.rng(i); const t = rg(); P.px(c, U.lerp(a0[0], a1[0], t), U.lerp(t0[1], a0[1], rg()), '#2a2028'); }
      const al = P.pr(-5.6, 3.2, 17.5); r(c, al[0] - 2, al[1], 4, 2, '#c8d8ff'); m.lights.push({ x: al[0], y: al[1] + 6, r: 16, col: '#c8d8ff', a: .5, flicker: .5, always: true, bloom: 4 });
      // string lights across the street
      for (const z of [10, 18, 28]) { const a = P.pr(-5.6, 6, z), b = P.pr(5.6, 6, z); const sag = (b[0] - a[0]) * .08; P.wire(c, a, b, sag); if (d < 3) for (let k = 1; k < 10; k++) { const t = k / 10, x = U.lerp(a[0], b[0], t), y = U.lerp(a[1], b[1], t) + Math.sin(t * Math.PI) * sag + 1; P.px(c, x, y, '#ffe8a0'); m.lights.push({ x, y, r: 4, col: '#ffd890', a: .7, night: true, bloom: 2 }); } }
      // planters with trees
      for (const [X, Z] of [[-4.2, 9], [4.2, 19], [-4.2, 28]]) { const [x, y] = P.pr(X, 0, Z), s = P.sc(Z); r(c, x - s * .6, y - s * .6, s * 1.2, s * .6, '#8a6a4a'); P.tree(c, x, y - s * .55, 4.5 * s, { type: Z === 19 ? 'cherry' : 'leaf', seed: Z, dmg: d }); }
      const [vx, vy] = P.pr(4.6, 0, 7.5); r(c, vx - 8, vy - 34, 20, 34, d >= 2 ? '#2a4a3a' : '#2a9a5a'); r(c, vx - 6, vy - 31, 16, 14, d >= 2 ? '#141418' : '#e8f4f8'); if (d < 2) m.lights.push({ x: vx + 2, y: vy - 24, r: 22, col: '#e0f4ff', a: .7, always: true, bloom: 8 });
      if (d >= 2) { P.rubble(c, 200, 176, 90, 18, { seed: 83, beam: true }); P.carRear(c, 140, 130, 30, { col: '#d8d0c0', burnt: d >= 3 }); }
      bodies(c, [[1.5, 8], [-2, 12], [2.4, 18], [-1, 26], [0, 6]], d, 811);
    },
    hot: () => [{ id: 'bakery', x: 0, y: 70, w: 64, h: 90 }, { id: 'alley_in', x: 68, y: 74, w: 34, h: 50, go: 'alley' }, { id: 'store_in', x: 244, y: 70, w: 76, h: 90, go: 'store' }, { id: 'florist', x: 204, y: 84, w: 36, h: 40 }, { id: 'arcade', x: 186, y: 88, w: 18, h: 26 }, { id: 'books', x: 104, y: 86, w: 22, h: 26 }, { id: 'vending_m', x: 228, y: 136, w: 24, h: 40 }],
    slots: [{ npc: 'baker', x: 44, y: 172, k: 2, dir: 'right' }],
    crowd: [{ y: 118, k: 1, x0: 110, x1: 210 }, { y: 150, k: 2, x0: 60, x1: 260 }],
    nav: { down: { to: 'junction', label: 'Central Crossing' }, left: { to: 'alley', label: 'Alley', check: true }, right: { to: 'store', label: 'Mart 24' } },
  };
  V.store = {
    scene: 'store', hy: 60,
    paint(c, d, m) {
      const rm = P.room(c, { b: [60, 30, 260, 112], vy: 76, wall: '#e8eef0', pattern: 'stripe', floor: '#e4e4dc', floorType: 'tile', skirt: '#3a8ad8', seed: 15 });
      const empty = cd() >= 6 ? .92 : cd() >= 5 ? .7 : cd() >= 4 ? .45 : 0;
      for (const a of [.02, .3, .58]) { const f = P.rbox(c, rm, a, a + .26, 0, .72, 1, 1.15, '#e8eef0'); r(c, f[0] + 2, f[1] + 2, f[2] - 4, f[3] - 4, cd() >= 6 ? '#2a3038' : '#bfe4f4'); const rg = U.rng(a * 100 | 0); for (let s = 0; s < 4; s++) for (let x = f[0] + 3; x < f[0] + f[2] - 3; x += 3) if (rg() > empty) r(c, x, f[1] + 4 + s * f[3] / 4.4, 2, 6, U.pick(['#4aa0e0', '#e04a4a', '#f0f0f0', '#5ac06a', '#f0a030'], rg)); if (cd() < 6) m.lights.push({ x: f[0] + f[2] / 2, y: f[1] + f[3] / 2, r: 30, col: '#c8f0ff', a: .5, always: true, bloom: 10 }); }
      const bd = P.rwall(rm, .87, .98, 0, .7); r(c, bd[0], bd[1], bd[2], bd[3], '#6a7a8a'); r(c, bd[0] + 2, bd[1] + 6, bd[2] - 4, 6, '#fff'); A.text(c, 'STAFF', bd[0] + 2, bd[1] + 7, '#a83a3a');
      for (const [a0, a1] of [[.06, .26], [.36, .56]]) for (let s = 2.4; s >= 1.4; s -= 1) { const sf = P.rbox(c, rm, a0, a1, 0, .5, s, s + .4, '#d8dcde'); const rg = U.rng(s * 10 + a0 * 100 | 0); for (let k = 0; k < 3; k++) { r(c, sf[0] + 1, sf[1] + 2 + k * sf[3] / 3 + sf[3] / 3 - 3, sf[2] - 2, 1, '#8a9298'); for (let x = sf[0] + 2; x < sf[0] + sf[2] - 2; x += 3) if (rg() > empty) r(c, x, sf[1] + 2 + k * sf[3] / 3 + 1, 2, sf[3] / 3 - 4, U.pick(['#e05a4a', '#f0c040', '#4a8ae0', '#5ac06a', '#f08ab0', '#ffffff', '#a86a3a'], rg)); } }
      const ct = P.rbox(c, rm, .68, 1.05, 0, .32, 1.8, 2.3, '#c8a07a'); r(c, ct[0] + ct[2] * .5, ct[1] - 12, 16, 12, '#3a3a44'); r(c, ct[0] + ct[2] * .5 + 2, ct[1] - 10, 12, 4, '#6ae08a');
      const [lx, ly] = P.rp(rm, .5, 1, 1.5); r(c, lx - 20, ly, 40, 2, '#f8fff8'); if (cd() < 6) m.lights.push({ x: lx, y: ly + 10, r: 110, col: '#f0fff4', a: .55, always: true, bloom: 6 });
      if (d >= 2 || cd() >= 5) P.indamage(c, rm, Math.max(1, d - 1), 151);
    },
    hot: () => [{ id: 'register', x: 220, y: 100, w: 100, h: 50 }, { id: 'shelf1', x: 40, y: 90, w: 70, h: 60 }, { id: 'shelf2', x: 120, y: 90, w: 60, h: 60 }, { id: 'fridgecase', x: 66, y: 34, w: 156, h: 54 }, { id: 'backroom', x: 232, y: 52, w: 26, h: 58 }],
    slots: [{ npc: 'park', x: 262, y: 118, k: 2, dir: 'left' }],
    nav: { down: { to: 'market', label: 'Market Street' } },
  };
  V.alley = {
    scene: 'alley', hy: 70, key: () => (G.story.doorVisible() ? 'd' : '') + (G.state.meadow.gone ? 'g' : ''),
    paint(c, d, m) {
      const rm = P.room(c, { b: [130, 36, 190, 112], vy: 76, wall: '#6a3a34', floor: '#3a3a42', floorType: 'tile', skirt: '#2a2026', ceil: 'rgba(0,0,0,0)', seed: 16 });
      // open sky: clear ceiling
      P.clearPoly(c, [P.rp(rm, 0, 1, 4), P.rp(rm, 1, 1, 4), P.rp(rm, 1, 1, 1), P.rp(rm, 0, 1, 1)]);
      // brick textures on all walls
      const brick = (pts, col) => { c.save(); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.clip(); for (let y = 0; y < H; y += 3) for (let x = ((y / 3) % 2) * 3; x < W; x += 6) r(c, x, y, 5, 2, U.shade(col, (Math.sin(x * 3.1 + y * 1.7) * .08))); c.restore(); };
      brick(P.rside(rm, 0, 1, 4, 0, 1), '#5a302a'); brick(P.rside(rm, 1, 1, 4, 0, 1), '#4a2a2a'); brick([[130, 36], [190, 36], [190, 112], [130, 112]], '#6a3a34');
      if (G.state.meadow.gone) { r(c, 150, 70, 20, 40, '#7a443c'); P.speck(c, 150, 70, 20, 40, '#5a302a', .2, U.rng(8)); }
      // pipes, AC units, fire escape, cables
      const pq = P.rside(rm, 0, 1.2, 1.25, 0, 1); P.fill(c, pq, '#6a6e74'); for (const s of [1.5, 2.4]) { const q = P.rside(rm, 1, s, s + .25, .55, .7); P.fill(c, q, '#b8bcc0'); }
      for (let k = 0; k < 6; k++) { const q = P.rside(rm, 1, 1.3, 2.6, .72 + k * .04, .73 + k * .04); P.fill(c, q, '#1a161a'); }
      P.wire(c, P.rp(rm, 0, .95, 1.6), P.rp(rm, 1, .9, 2.2), 8, '#141014'); P.wire(c, P.rp(rm, 0, .85, 2.6), P.rp(rm, 1, .92, 1.4), 10, '#141014');
      // dumpster + bags + puddles
      P.rbox(c, rm, .02, .4, 0, .28, 1.5, 2.1, '#3a6a4a'); P.rbox(c, rm, 0, .42, .28, .32, 1.48, 2.12, '#2a5a3a');
      for (const [a, s] of [[.7, 1.6], [.8, 2.4]]) { const [x, y] = P.rp(rm, a, 0, s); A.ell(c, x, y - 4 * s, 6 * s, 4 * s, '#2a2a30'); A.ell(c, x - 2 * s, y - 6 * s, 2 * s, 1 * s, '#4a4a54'); }
      for (const [a, s] of [[.5, 2.6], [.3, 1.3]]) { const [x, y] = P.rp(rm, a, 0, s); A.ell(c, x, y, 14 * s, 2 * s, '#2a3a4e'); A.ell(c, x - 3 * s, y, 6 * s, 1, '#6a7a9a'); }
      const [lx, ly] = P.rp(rm, 1, .78, 1.9); r(c, lx - 6, ly, 6, 3, '#3a3a40'); r(c, lx - 5, ly + 3, 4, 1, '#e8f0ff'); m.lights.push({ x: lx - 4, y: ly + 12, r: 50, col: '#c8d8ff', a: .75, flicker: .45, always: true, bloom: 6, bx: lx - 3, by: ly + 3 });
      if (G.story.doorVisible()) { // the door
        r(c, 148, 66, 24, 46, '#24142a'); r(c, 150, 68, 20, 44, '#5a3a6a'); r(c, 152, 71, 16, 17, '#4a2a5a'); r(c, 152, 91, 16, 18, '#4a2a5a'); r(c, 166, 90, 2, 2, '#e8c860'); r(c, 147, 64, 26, 3, '#3a2026');
        for (let i = 0; i < 12; i++) { const rg = U.rng(i + 3); P.px(c, 150 + rg() * 20, 108 + rg() * 3, U.pick(['#6ab84a', '#ffd0e0', '#fff'], rg)); }
        m.lights.push({ x: 160, y: 96, r: 70, col: '#c8a8ff', a: .7, always: true, bloom: 14, flicker: .05 });
      }
      bodies(c, [], d, 1);
      if (d >= 2) { const [x, y] = P.rp(rm, .7, 0, 1.3); P.corpse(c, x, y, 2, { seed: 1601 }); }
    },
    hot: () => [{ id: 'dumpster', x: 0, y: 92, w: 110, h: 52 }, { id: 'mdoor', x: 146, y: 62, w: 28, h: 52, when: () => G.story.doorVisible() }],
    nav: { down: { to: 'market', label: 'Market Street' } },
  };

  // =====================================================================
  //                              MEADOW
  // =====================================================================
  const MEAD = { leaf: ['#173a2a', '#225a36', '#357a3e', '#5a9e44', '#94c454', '#d6e47a'] };
  function meadowBack(c, o = {}) {
    P.mountains(c, { base: 98, y0: 60, y1: 66, seed: o.seed || 1, R: ['#2c3a6a', '#3e5288', '#5a74a8', '#86a0cc', '#b8cce4', '#eef4ff'], snow: 72, rough: 30, peaks: o.peaks || [[110, 40, 70], [240, 28, 60]], haze: '#cfe6ff', hazeTop: .02, hazeBot: .55 });
    P.mountains(c, { base: 106, y0: 92, y1: 88, seed: (o.seed || 1) + 4, R: ['#1e4a3a', '#2a6644', '#3e8a4c', '#62aa54', '#94c868', '#d0e898'], rough: 12, haze: '#b8e0d8', hazeTop: .3, hazeBot: .05 });
    for (let i = 0; i < 14; i++) P.pine(c, 6 + i * 23 + (i % 3) * 4, 106 + (i % 2) * 2, 16 + (i % 4) * 4, { seed: i });
  }
  V.meadow_door = {
    scene: 'meadow', cam: { hy: 98 }, hy: 98,
    paint(c, d, m) {
      meadowBack(c, { seed: 3 });
      P.grass(c, 0, 104, W, 180, { seed: 7, R: MEAD.leaf, flowers: .03, dens: .4, tall: 9, fcols: ['#fff', '#ffd86a', '#f4a0b8', '#c8a8ff', '#ff9a6a', '#9ad8ff'] });
      // path winding to the hill
      P.fill(c, [[150, 180], [190, 180], [184, 150], [196, 128], [190, 116], [182, 116], [184, 128], [170, 150]], '#c8a878'); for (let i = 0; i < 40; i++) { const rg = U.rng(i); P.px(c, 160 + rg() * 30, 120 + rg() * 60, '#a8885a'); }
      // the great tree on the hill
      for (let k = 0; k < 6; k++) A.ell(c, 230, 117 - k, 72 - k * 6, 12 - k * 1.5, MEAD.leaf[2 + (k > 2 ? 1 : 0) + (k > 4 ? 1 : 0)]);
      P.tree(c, 228, 116, 92, { type: 'leaf', seed: 9, wide: .6, trunk: .45 });
      P.tree(c, 40, 140, 64, { type: 'cherry', seed: 11 }); P.tree(c, 300, 150, 50, { type: 'autumn', seed: 12 });
      P.bush(c, 90, 160, 30, 16, { flowers: '#ff9ac0', seed: 4, type: 'leaf2' }); P.bush(c, 260, 170, 34, 18, { flowers: '#ffffff', seed: 5, type: 'leaf2' });
      P.grass(c, 0, 168, W, 180, { seed: 8, R: MEAD.leaf, dens: .6, tall: 12, flowers: .05 });
      m.lights.push({ x: 260, y: 30, r: 160, col: '#fff6d0', a: .35, always: true });
    },
    hot: () => [{ id: 'hill', x: 170, y: 40, w: 120, h: 80, go: 'meadow_tree' }],
    nav: { up: { to: 'meadow_tree', label: 'The tree' }, down: { to: 'meadow_back', label: 'The door' }, right: { to: 'meadow_pond', label: 'The pond' } },
  };
  V.meadow_tree = {
    scene: 'meadow', cam: { hy: 104 }, hy: 104, key: () => G.story.graveState(),
    paint(c, d, m) {
      meadowBack(c, { seed: 5, peaks: [[60, 30, 60], [280, 40, 80]] });
      P.grass(c, 0, 108, W, 180, { seed: 21, R: MEAD.leaf, flowers: .035, dens: .45, tall: 9 });
      // giant canopy fills the top; trunk at left-centre
      const B = P.R.bark; for (let y = 40; y < 150; y++) { const w = 22 + Math.max(0, (y - 120)) * .9; r(c, 112 - w / 2, y, w, 1, B[2]); r(c, 112 - w / 2, y, w * .3, 1, B[1]); r(c, 112 + w * .15, y, w * .2, 1, B[4]); }
      for (const [x0, y0, x1, y1] of [[112, 70, 76, 40], [112, 60, 150, 34], [112, 84, 168, 52], [112, 80, 70, 56]]) P.line(c, x0, y0, x1, y1, B[2], 3);
      const rng = U.rng(31); for (let i = 0; i < 46; i++) P.blob(c, rng() * W, rng() * 50 - 6, 10 + rng() * 14, MEAD.leaf, rng);
      for (let i = 0; i < 160; i++) P.px(c, rng() * W, 50 + rng() * 6, MEAD.leaf[1]);
      // roots
      for (let k = 0; k < 5; k++) P.line(c, 112, 146, 70 + k * 20, 152 + (k % 2) * 3, B[1], 2);
      // grave
      const gs = G.story.graveState();
      if (gs === 'dug') { A.ell(c, 170, 156, 26, 7, '#3a2414'); A.ell(c, 170, 157, 22, 5, '#1a0e08'); A.ell(c, 206, 150, 12, 5, '#7a5a3a'); }
      if (gs === 'filled' || gs === 'flowers') { A.ell(c, 170, 156, 26, 7, '#6a4a2a'); A.ell(c, 170, 154, 22, 5, '#8a6a42'); r(c, 166, 134, 8, 20, '#d8d0c4'); r(c, 166, 134, 8, 2, '#f4ece0'); r(c, 168, 140, 4, 1, '#9a9288');
        if (gs === 'flowers') for (let k = 0; k < 18; k++) { const x = 152 + k * 2, col = ['#ffd040', '#fff', '#ff9ac0', '#b07aff'][k % 4]; P.px(c, x, 151 + (k % 3), col); P.px(c, x, 153 + (k % 3), '#3a8a3a'); } }
      if (gs === 'none') { r(c, 160, 154, 22, 1, '#7a6a4a'); }
      P.grass(c, 0, 168, W, 180, { seed: 22, R: MEAD.leaf, dens: .6, tall: 12, flowers: .05 });
      m.lights.push({ x: 250, y: 90, r: 140, col: '#fff6d0', a: .3, always: true });
    },
    dyn(ctx, t) { // dappled light shifting under the canopy
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .12; for (let i = 0; i < 9; i++) { const x = (i * 41 + Math.sin(t * .6 + i) * 6) % W, y = 120 + (i * 13) % 50; A.ell(ctx, x, y, 8, 2, '#fff2b0'); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    },
    hot: () => [{ id: 'grave', x: 140, y: 130, w: 64, h: 34 }, { id: 'bigtree', x: 80, y: 50, w: 56, h: 96 }, { id: 'flowers_m', x: 236, y: 140, w: 70, h: 30 }],
    nav: { down: { to: 'meadow_door', label: 'The meadow' }, right: { to: 'meadow_pond', label: 'The pond' } },
  };
  V.meadow_pond = {
    scene: 'meadow', cam: { hy: 96 }, hy: 96,
    paint(c, d, m) {
      meadowBack(c, { seed: 9, peaks: [[160, 46, 90]] });
      P.grass(c, 0, 104, W, 180, { seed: 31, R: MEAD.leaf, flowers: .02, dens: .35, tall: 8 });
      // lake with mirrored mountains
      const top = 112, bot = 150;
      P.grad(c, 0, top, W, bot - top, ['#5a9ad0', '#3a78b0', '#2a5a90']);
      const img = c.getImageData(0, 0, W, H).data;
      for (let y = top; y < bot; y++) { const src = (top - (y - top) * 1.4 - 6) | 0, off = Math.round(Math.sin(y * 1.3) * 1.5); if (src < 50) continue; for (let x = 0; x < W; x += 1) { const i = (src * W + x) * 4; if (!img[i + 3]) continue; if (P.bay(x, y) < .55) { c.fillStyle = `rgba(${img[i] * .7 + 30 | 0},${img[i + 1] * .75 + 40 | 0},${img[i + 2] * .8 + 50 | 0},.55)`; c.fillRect(x + off, y, 1, 1); } } }
      for (let i = 0; i < 50; i++) { const rg = U.rng(i); r(c, rg() * W, top + rg() * (bot - top), 2 + rg() * 6, 1, '#d8f0ff'); }
      m.water = [0, top, W, bot - top];
      for (let x = 0; x < W; x += 3) { const rg = U.rng(x); if (rg() < .5) P.line(c, x, top + 1, x + (rg() - .5) * 2, top - 6 - rg() * 6, '#3a7a3a'); }
      P.bush(c, 20, 170, 50, 22, { flowers: '#8a4ac0', seed: 3, type: 'leaf2' }); for (let i = 0; i < 20; i++) { const rg = U.rng(i + 40); A.ell(c, 24 + rg() * 42, 150 + rg() * 18, 1.5, 1.5, '#5a2a8a'); P.px(c, 24 + rg() * 42, 150 + rg() * 18, '#b88ae0'); }
      P.tree(c, 290, 150, 70, { type: 'cherry', seed: 33 });
      for (let i = 0; i < 6; i++) P.line(c, 120 + i * 8, 156, 118 + i * 8 + (i % 2) * 3, 138 - (i % 3) * 4, '#4a8a3a');
      P.grass(c, 0, 166, W, 180, { seed: 32, R: MEAD.leaf, dens: .6, tall: 12, flowers: .05 });
    },
    hot: () => [{ id: 'pond_m', x: 60, y: 112, w: 200, h: 38 }, { id: 'berries', x: 10, y: 140, w: 70, h: 34 }],
    nav: { left: { to: 'meadow_tree', label: 'The tree' }, down: { to: 'meadow_door', label: 'The meadow' } },
  };
  V.meadow_back = {
    scene: 'meadow', cam: { hy: 100 }, hy: 100, key: () => G.state.meadow.gone ? 'g' : '',
    paint(c, d, m) {
      meadowBack(c, { seed: 13, peaks: [[200, 30, 80]] });
      P.grass(c, 0, 106, W, 180, { seed: 41, R: MEAD.leaf, flowers: .03, dens: .4, tall: 9 });
      if (!G.state.meadow.gone) {
        // wall fragment with the door, ivy
        for (let y = 58; y < 150; y += 4) for (let x = 112 + ((y / 4) % 2) * 4; x < 208; x += 8) r(c, x, y, 7, 3, U.pick(['#a89a88', '#9a8c7a', '#b4a694'], U.rng(x * y)));
        P.fill(c, [[110, 58], [118, 52], [130, 56], [150, 50], [170, 54], [188, 50], [210, 58], [210, 60], [110, 60]], '#c8baa8');
        r(c, 144, 82, 32, 66, '#24142a'); r(c, 146, 84, 28, 64, '#5a3a6a'); r(c, 149, 88, 22, 24, '#4a2a5a'); r(c, 149, 116, 22, 28, '#4a2a5a'); r(c, 170, 114, 2, 3, '#e8c860');
        const rng = U.rng(55); for (let i = 0; i < 120; i++) { const x = 112 + rng() * 96, y = 56 + rng() * 92; if (x > 142 && x < 178 && y > 80) continue; P.px(c, x, y, rng() < .5 ? '#4a9a3a' : '#6ab84a'); if (rng() < .1) P.px(c, x + 1, y, '#ffb0d0'); }
        m.lights.push({ x: 160, y: 114, r: 50, col: '#fff6d0', a: .5, always: true, bloom: 10 });
      }
      P.tree(c, 40, 150, 66, { type: 'leaf', seed: 41 }); P.tree(c, 286, 146, 56, { type: 'cherry', seed: 42 });
      P.grass(c, 0, 166, W, 180, { seed: 42, R: MEAD.leaf, dens: .6, tall: 12, flowers: .05 });
    },
    hot: () => [{ id: 'mdoor_exit', x: 140, y: 78, w: 40, h: 74, when: () => !G.state.meadow.gone }],
    nav: { up: { to: 'meadow_door', label: 'The meadow' } },
  };

  // =====================================================================
  //                         NORTH LINE STATION
  // =====================================================================
  V.station_road = {
    scene: 'station', cam: { hy: 90 }, name: 'North Line road',
    paint(c, d, m) {
      backdrop(c, { seed: 101, dmg: Math.max(2, d), peaks: [[80, 30, 80], [240, 36, 70]] });
      P.road(c, { hw: 3.5, sw: 1.5, dmg: Math.max(2, d), seed: 102 });
      P.grass(c, 0, 92, 120, 180, { seed: 103, dmg: 2, dens: .3, tall: 9 }); P.grass(c, 200, 92, W, 180, { seed: 104, dmg: 2, dens: .3, tall: 9 });
      // weeds creeping onto the road
      for (let i = 0; i < 200; i++) { const rg = U.rng(i); const y = 100 + rg() * 80, x = 160 + (rg() - .5) * (y - 90) * 1.6; r(c, x, y - 2, 1, 2 + rg() * 3, P.R.dry[2 + (rg() * 3 | 0)]); }
      // station roof far ahead + rail crossing
      P.wall(c, 128, 70, 64, 20, { col: '#8a5a48', brick: true }); r(c, 124, 66, 72, 5, '#3a3a40'); A.ell(c, 160, 64, 4, 4, '#d8d0c0');
      for (let x = 0; x < W; x += 3) { const y = 96; r(c, x, y, 2, 1, '#5a3a24'); } r(c, 0, 95, W, 1, '#9a9aa0'); r(c, 0, 98, W, 1, '#9a9aa0');
      // broken fence
      for (let X = -3.4; X < 3.4; X += .5) { const [x, y] = P.pr(X, 0, 9), s = P.sc(9); if (Math.abs(X) < 1.6) P.line(c, x, y, x + s * .8, y - s * .6, '#6a7078'); else r(c, x, y - 2 * s, 1, 2 * s, '#6a7078'); }
      P.tree(c, 40, 120, 60, { type: 'leaf', seed: 105, dmg: Math.max(2, d) }); P.pine(c, 280, 122, 60, { dmg: d }); P.tree(c, 250, 104, 30, { dmg: 3 });
      P.carSide(c, 210, 140, 60, { burnt: true }); P.carRear(c, 120, 122, 26, { burnt: true });
      P.rubble(c, 20, 170, 70, 12, { seed: 106 });
      bodies(c, [[-1.5, 7], [2, 11], [-2.5, 15], [1, 20]], Math.max(2, d), 1011);
      for (let x = 0; x < 20; x++) { const [px, py] = P.pr(-3.4, 0, 9); }
    },
    hot: () => [],
    nav: { up: { to: 'station_front', label: 'The station' }, down: { to: 'junction', label: 'Central Crossing' } },
  };
  V.station_front = {
    scene: 'station', cam: { hy: 96 }, key: () => (F('vendSt') ? 'v' : ''),
    paint(c, d, m) {
      backdrop(c, { hy: 96, seed: 111, dmg: 3, hills: true });
      P.fill(c, [[0, 128], [320, 128], [320, 180], [0, 180]], '#8a8680'); for (let y = 130; y < 180; y += 3 + (y - 128) / 8) r(c, 0, y, W, 1, '#7a7670');
      const [tc, tx] = G.R.mk(W, H);
      P.wall(tx, 30, 58, 260, 70, { col: '#8a5a48', brick: true });
      r(tx, 26, 46, 268, 14, '#3a3a40'); for (let x = 28; x < 292; x += 5) r(tx, x, 46, 3, 14, '#4a4a52');
      P.fill(tx, [[110, 46], [160, 30], [210, 46]], '#4a4a52'); A.ell(tx, 160, 40, 7, 7, '#2a2a30'); A.ell(tx, 160, 40, 6, 6, '#d8d0c0'); P.line(tx, 160, 40, 163, 37, '#222'); P.line(tx, 160, 40, 159, 35, '#222');
      r(tx, 108, 62, 104, 9, '#1a2a24'); A.text(tx, 'NORTH LINE STATION', 118, 64, '#c8d8b0');
      for (let x = 44; x < 280; x += 34) { if (Math.abs(x + 9 - 160) < 30) continue; r(tx, x, 80, 18, 34, '#1a1418'); A.ell(tx, x + 9, 80, 9, 6, '#1a1418'); for (let k = 0; k < 3; k++) { P.line(tx, x - 1, 86 + k * 9, x + 19, 88 + k * 9, '#8a6a48'); P.line(tx, x - 1, 87 + k * 9, x + 19, 89 + k * 9, '#6a4a30'); } }
      r(tx, 140, 78, 40, 50, '#120e10'); A.ell(tx, 160, 78, 20, 10, '#120e10'); r(tx, 138, 74, 2, 54, '#6a4a3a'); r(tx, 180, 74, 2, 54, '#6a4a3a');
      const rng = U.rng(112); for (let i = 0; i < 14; i++) { const x = 30 + rng() * 260; P.line(tx, x, 60, x + (rng() - .5) * 6, 60 + 14 + rng() * 40, '#3a5a2a'); }
      P.ruinM(tx, (u, v) => [U.lerp(30, 290, u), U.lerp(128, 58, v)], Math.max(2, d), { seed: 113, floors: 2 }).forEach(f => m.fires.push(f));
      c.drawImage(tc, 0, 0);
      m.lights.push({ x: 160, y: 110, r: 40, col: '#ffd890', a: .4, always: true });
      // vending + lamps + wrecks
      r(c, 52, 110, 22, 38, '#8a3a3a'); r(c, 54, 114, 18, 16, '#141418'); if (!F('vendSt')) { P.line(c, 55, 115, 70, 128, '#8ac'); r(c, 58, 124, 4, 5, '#4a8ae0'); r(c, 64, 125, 4, 4, '#f0a030'); } r(c, 56, 134, 14, 4, '#2a2a2a');
      for (const x of [100, 220]) { P.lamp(c, x, 150, 44, { broken: x === 220 }); if (x === 100) m.lights.push({ x: 96, y: 112, r: 40, col: '#d8e0ff', a: .7, flicker: .5, always: true, bloom: 6 }); }
      P.pine(c, 10, 160, 70, { dmg: 2 }); P.tree(c, 300, 160, 66, { dmg: 3 });
      P.carSide(c, 230, 172, 70, { burnt: true }); P.rubble(c, 0, 178, 90, 14, { seed: 114 });
      P.corpse(c, 170, 166, 2, { seed: 1121 }); if (d >= 3) P.corpse(c, 110, 176, 2, { seed: 1122, sheet: true });
    },
    hot: () => [{ id: 'vending_st', x: 50, y: 108, w: 26, h: 42 }, { id: 'arch', x: 138, y: 74, w: 44, h: 54, go: 'platform' }],
    nav: { up: { to: 'platform', label: 'Platform' }, down: { to: 'station_road', label: 'The road' } },
  };
  V.platform = {
    scene: 'station', cam: { hy: 84 }, key: () => '',
    paint(c, d, m) {
      backdrop(c, { hy: 84, seed: 121, dmg: 3, peaks: [[120, 30, 90]] });
      // platform surface (left) and tracks (right) receding
      const VXp = 160;
      P.fill(c, [[0, 180], [0, 86], [VXp - 6, 86], [150, 180]], '#9a948a');
      for (let y = 88; y < 180; y += 2 + (y - 86) / 10) { const k = (y - 86) / 94; r(c, 0, y, (VXp - 6) - k * ((VXp - 6) - 150) + k * 0, 1, '#8a847a'); }
      P.fill(c, [[150, 180], [VXp - 6, 86], [VXp - 3, 86], [170, 180]], '#e8c040');
      P.fill(c, [[170, 180], [VXp - 3, 86], [W, 86], [W, 180]], '#4a4038');
      for (let k = 0; k < 30; k++) { const z = 2.4 * Math.pow(1.13, k), y = 84 + 1.6 * 150 / z; if (y > 180) continue; r(c, 172 + (180 - y) * .02, y, W, Math.max(1, 6 / z), '#5a3a24'); }
      for (const off of [.18, .42]) P.line(c, 160 + 4, 86, 160 + 4 + off * 900, 180 + off * 900 * .5, '#b8b8c0');
      // canopy roof + pillars over the platform
      P.fill(c, [[0, 0], [VXp - 6, 70], [VXp - 6, 74], [0, 30]], '#3a3a42'); for (let k = 0; k < 12; k++) { const t = k / 12, x = t * (VXp - 8); P.line(c, x, 30 * (1 - t) + 74 * t - 2, x, 0, '#2a2a30'); }
      for (const z of [3, 5, 8, 13, 22]) { const x = 160 - 6 * 150 / z * .6, ytop = 84 - 2 * 150 / z, ybot = 84 + 1.6 * 150 / z; r(c, x, ytop, Math.max(1, 6 / z * 2), ybot - ytop, '#5a5e68'); }
      // benches, timetable, lamps
      r(c, 40, 150, 50, 4, '#b07a4a'); r(c, 40, 144, 50, 3, '#c08a5a'); r(c, 44, 154, 2, 8, '#3a3a40'); r(c, 84, 154, 2, 8, '#3a3a40');
      r(c, 100, 100, 26, 16, '#1a3a2a'); r(c, 104, 104, 18, 1, '#c8d8b0'); r(c, 104, 108, 12, 1, '#c8d8b0'); r(c, 112, 116, 2, 20, '#4a4a52');
      for (const [x, y] of [[20, 40], [90, 64]]) { r(c, x - 3, y, 6, 2, '#2a2a30'); r(c, x - 2, y + 2, 4, 1, '#e8f0ff'); m.lights.push({ x, y: y + 18, r: 46, col: '#d8e0ff', a: .7, flicker: .3, always: true, bloom: 5 }); }
      P.corpse(c, 70, 172, 2, { seed: 1211, sheet: true });
      P.rubble(c, 0, 178, 40, 10, { seed: 122 });
    },
    dyn(ctx, t) { drawTrain(ctx, t); },
    lightsDyn(L) { const z = 4 + (G.story.trainZ || 0); const x = 184 + 160 * 1.2 / z; L.push({ x: x + 30, y: 120, r: 90, col: '#ffd890', a: .7, always: true }); },
    hot: () => [{ id: 'board', x: 186, y: 90, w: 60, h: 80, when: () => !G.state.ending }, { id: 'timetable', x: 98, y: 98, w: 30, h: 20 }, { id: 'bench_st', x: 36, y: 140, w: 58, h: 24 }],
    slots: [{ npc: 'mochi', x: 66, y: 146, k: 2 }],
    nav: { down: { to: 'station_front', label: 'Station hall' } },
  };
  // old train on the right track, drawn as receding carriages (moves on departure)
  function drawTrain(ctx, t) {
    const z0 = 3.2 + (G.story.trainZ || 0);
    const X = 2.2, wv = 2.6, hgt = 3.6;
    const cars = [[z0 + 30, z0 + 44, '#3a4a3e', 'loco'], [z0 + 15, z0 + 29, '#5a2a2a'], [z0, z0 + 14, '#5a2a2a', 'door']];
    for (const [za, zb, col, kind] of cars) {
      if (zb < 1.5) continue; const zA = Math.max(za, 1.6);
      const pr = (x, y, z) => [160 + x * 150 / z, 84 + (1.6 - y) * 150 / z];
      const s0 = pr(X, 0, zA), s1 = pr(X, 0, zb), s2 = pr(X, hgt, zb), s3 = pr(X, hgt, zA);
      const R6 = P.ramp(col);
      P.fill(ctx, [s0, s1, s2, s3], R6[2]);
      const f0 = pr(X, 0, zA), f1 = pr(X + wv, hgt, zA); r(ctx, f0[0], f1[1], f1[0] - f0[0], f0[1] - f1[1], R6[3]);
      // windows along the side
      for (let k = 0; k < 6; k++) { const zz0 = U.lerp(zA, zb, (k + .2) / 6), zz1 = U.lerp(zA, zb, (k + .75) / 6); if (zz0 < 1.7) continue; P.fill(ctx, [pr(X, 1.7, zz0), pr(X, 1.7, zz1), pr(X, 2.8, zz1), pr(X, 2.8, zz0)], kind === 'loco' ? '#1a1a1a' : '#ffe0a0'); }
      const ln0 = pr(X, 1.2, zA), ln1 = pr(X, 1.2, zb); P.line(ctx, ln0[0], ln0[1], ln1[0], ln1[1], '#c8a84a');
      const rf0 = pr(X, hgt, zA), rf1 = pr(X, hgt, zb); P.line(ctx, rf0[0], rf0[1], rf1[0], rf1[1], R6[4]);
      if (kind === 'door') { const d0 = pr(X, .3, zA + 5), d1 = pr(X, .3, zA + 7), d2 = pr(X, 2.9, zA + 7), d3 = pr(X, 2.9, zA + 5); P.fill(ctx, [d0, d1, d2, d3], '#ffe8b0'); }
      if (kind === 'loco') { const fx = pr(X + wv / 2, 1.6, zA); A.ell(ctx, fx[0], fx[1], 3, 3, '#fff0c0'); if (Math.random() < .3) G.R.spawn({ x: fx[0], y: fx[1] - 20, type: 'smoke', col: '#6a6060', vx: 2, vy: -6, life: 3, s: 2 }); }
      for (let k = 0; k < 4; k++) { const w0 = pr(X + .2, 0, U.lerp(zA, zb, k / 3)); A.ell(ctx, w0[0], w0[1] - 2, Math.max(1, 6 / w0[1] * 30), Math.max(1, 6 / w0[1] * 30), '#1a1a1a'); }
    }
  }
  // inside the old carriage, looking out of the window as the train leaves
  let strips = null;
  function makeStrips() {
    const far = G.R.mk(640, 60), mid = G.R.mk(640, 50);
    const fc = far[1]; P.cam({ hy: 50 });
    const save = P.W; P.W = 640; P.mountains(fc, { base: 58, y0: 20, y1: 26, seed: 7, R: ['#1c1420', '#2a1e2a', '#3a2834', '#4e3440', '#6a4450', '#8a5a60'], rough: 30, peaks: [[160, 18, 90], [480, 22, 100]] }); P.W = save;
    const mc = mid[1]; const rng = U.rng(9); let x = 0; while (x < 640) { const w = 10 + rng() * 26 | 0, h = 8 + rng() * 34 | 0, ruined = rng() < .6; const hh = ruined ? h * (.3 + rng() * .4) : h; r(mc, x, 50 - hh, w, hh, '#120c10'); if (ruined) for (let i = 0; i < w; i++) { mc.clearRect(x + i, 50 - hh, 1, (rng() * 4) | 0); } if (rng() < .3) for (let k = 0; k < 3; k++) P.px(mc, x + rng() * w, 50 - hh + 2 + rng() * hh * .5, '#ff7a30'); x += w + (rng() * 8 | 0); }
    strips = { far: far[0], mid: mid[0], x: 0 };
  }
  V.train_window = {
    scene: 'train', hy: 110,
    paint(c, d, m) {
      r(c, 0, 0, W, H, '#3a2a22');
      for (let y = 0; y < H; y += 4) r(c, 0, y, W, 1, '#4a3428');
      c.clearRect(36, 26, 248, 86);
      r(c, 32, 22, 256, 4, '#8a6a48'); r(c, 32, 112, 256, 6, '#8a6a48'); r(c, 32, 22, 4, 96, '#7a5a3a'); r(c, 284, 22, 4, 96, '#7a5a3a'); r(c, 158, 26, 4, 86, '#7a5a3a'); r(c, 32, 112, 256, 1, '#c8a070');
      r(c, 0, 4, W, 6, '#5a4030'); for (let x = 4; x < W; x += 10) r(c, x, 10, 1, 8, '#6a5040');
      // seats
      P.fill(c, [[0, 180], [0, 132], [20, 124], [140, 124], [150, 132], [150, 180]], '#2e5a3e'); P.fill(c, [[170, 180], [170, 132], [180, 124], [300, 124], [320, 132], [320, 180]], '#2e5a3e');
      for (let x = 6; x < 150; x += 6) r(c, x, 128, 1, 50, '#3a6a4a'); for (let x = 176; x < 320; x += 6) r(c, x, 128, 1, 50, '#3a6a4a');
      r(c, 0, 122, 150, 3, '#4a7a56'); r(c, 170, 122, 150, 3, '#4a7a56');
      for (const x of [60, 236]) { r(c, x, 16, 10, 4, '#d8c890'); m.lights.push({ x: x + 5, y: 30, r: 90, col: '#ffd890', a: .8, always: true, bloom: 6 }); }
    },
    dyn(ctx, t) {
      if (!strips) makeStrips();
      const tm = G.story.trainMoving, sp = tm ? tm.speed : 0; strips.x += sp * 2.5;
      ctx.save(); ctx.beginPath(); ctx.rect(36, 26, 248, 86); ctx.clip();
      const fx = -(strips.x * .15) % 640, mx = -(strips.x * .6) % 640;
      ctx.drawImage(strips.far, fx, 40); ctx.drawImage(strips.far, fx + 640, 40);
      ctx.drawImage(strips.mid, mx, 62); ctx.drawImage(strips.mid, mx + 640, 62);
      r(ctx, 36, 108, 248, 4, '#0e0a0c');
      for (let k = 0; k < 4; k++) { const px = ((k * 90 - strips.x * 3) % 360 + 360) % 360 - 20; r(ctx, px, 26, 3, 86, '#0a0808'); }
      ctx.restore();
      r(ctx, 158, 26, 4, 86, '#7a5a3a');
      if (G.state.flags.mochiBoard) { const P2 = (dx, dy, w, h, col) => r(ctx, 240 + dx * 3, 136 + dy * 3, w * 3, h * 3, col); P2(-5, -2, 9, 4, '#f0ece4'); P2(-4, -2, 3, 2, '#d8a060'); P2(3, -4, 5, 3, '#f0ece4'); P2(3, -5, 1, 1, '#f0ece4'); P2(7, -5, 1, 1, '#f0ece4'); P2(4, -3, 1, 1, '#2a2a2a'); P2(6, -3, 1, 1, '#2a2a2a'); }
      if (G.inv.has('photo')) { r(ctx, 60, 140, 20, 15, '#f8f4e8'); r(ctx, 62, 142, 16, 9, '#7ab8e0'); r(ctx, 62, 148, 16, 3, '#5a9a4a'); }
    },
    hot: () => [],
    nav: {},
  };
  G.V = V; for (const id in V) V[id].id = id;
})();
