/* scene module: garden, hillside road, park, school — front-on at 640x360 */
(function () {
const K = PXK, { rect, hl, vl, px, box, rbox, inset, dfill, shade, ground, line, poly, ell, slats, text, hash, win, wall, gable, door } = K, R = Math.round, V = G.V;
const F = k => G.state.flags[k], cd = () => G.state.chapterDay;

/* ---------------- shared outdoor layers ---------------- */
// sky + distant mountains + hills. returns horizon y.
function vista(S, o, d, m) {
  const hz = o.hz || 200; K.sky(S, hz);
  K.range(S, hz, K.ridge(640, hz - 46, 16, o.seed || 3, o.peaks || [[150, 34, 60], [470, 26, 70]]), 'xyzY', { snow: hz - 44, snowDepth: 9 });
  K.range(S, hz + 6, K.ridge(640, hz - 14, 8, (o.seed || 3) + 5), d >= 3 ? '1234' : 'bcde');
  m.motes.push([0, 0, 640, hz + 60, 14]);
  return hz;
}
// distant town silhouette (roofs / towers) on the horizon, damage aware
function skyline(S, hz, d, sd = 5, x0 = 0, x1 = 640) { let x = x0; while (x < x1) { const w = 14 + R(hash(x, 1, sd) * 26), h = 10 + R(hash(x, 2, sd) * 26) + (hash(x, 3, sd) < .25 ? 22 : 0), hb = d >= 2 && hash(x, 4, sd) < .2 + d * .15 ? R(h * .45) : h; box(S, x, hz + 2 - hb, w, hb + 2, 'xyzY', { grad: false }); for (let yy = hz + 6 - hb; yy < hz - 1; yy += 5) for (let xx = x + 3; xx < x + w - 3; xx += 4) if (hash(xx, yy, sd) < .3) rect(S, xx, yy, 2, 2, d >= 3 ? 'x' : 'G'); x += w + 1 + R(hash(x, 5, sd) * 3); } }
// a little family house front: siding, gable, windows with flower boxes, door with porch light
function house(S, x, gy, w, h, d, m, o = {}) {
  const wl = o.wall || '45789', rf = o.roof || 'lmnop', rh = R(w * .34);
  gable(S, x - 6, gy - h - rh, w + 12, rh, rf);
  box(S, x + R(w * .68), gy - h - rh + 6, 14, R(rh * .6), 'lmno', { grad: false }); box(S, x + R(w * .68) - 2, gy - h - rh + 4, 18, 4, '1234', { grad: false });
  win(S, x + (w >> 1) - 14, gy - h - rh + R(rh * .42), 28, 22, { cur: ['h', 'j'], broken: d >= 3, nomull: true, sill: false });
  wall(S, x, gy - h, w, h, wl, 'siding', x);
  for (const wx of [x + 14, x + w - 56]) { win(S, wx, gy - h + 16, 42, 34, { cur: ['n', 'o'], box: d < 2 ? 'kHOB' : null, broken: d >= 2 }); if (d < 2) m.glows.push(['win', wx, gy - h + 16, 42, 34, 'night']); }
  const dx = x + (w >> 1) - 14;
  box(S, dx - 14, gy - R(h * .66), 56, 5, rf, { grad: false }); box(S, dx - 12, gy - R(h * .66) + 5, 4, R(h * .66) - 5, '6789', { grad: false }); box(S, dx + 36, gy - R(h * .66) + 5, 4, R(h * .66) - 5, '6789', { grad: false });
  door(S, dx, gy - R(h * .55), 28, R(h * .55), o.door || '1TUV', { glass: true });
  box(S, dx - 6, gy - 4, 40, 4, '5789', { grad: false }); box(S, dx - 10, gy, 48, 4, '4678', { grad: false });
  rect(S, dx + 32, gy - R(h * .6), 3, 4, 'O'); m.glows.push(['lamp', dx + 22, gy - R(h * .6) - 10, 24, 24, 'night']);
  for (const f of K.ruin(S, x, gy - h, w, h, d, { seed: x + 5, fh: 24 })) m.fires.push(f);
  if (d >= 3) { K.rubble(S, x - 10, gy + 4, R(w * .5), 26, { seed: x, beam: true }); K.rubble(S, x + R(w * .55), gy + 6, R(w * .45), 18, { seed: x + 1 }); }
}
const flowerbed = (S, x, gy, w, cs, d) => { box(S, x, gy - 6, w, 7, 'lmno', { grad: false }); for (let i = 2; i < w - 2; i += 3) { vl(S, x + i, gy - 9, 3, d >= 2 ? '5' : 'd'); if (d < 2) { px(S, x + i, gy - 10, cs[(i / 3 | 0) % cs.length]); px(S, x + i + 1, gy - 10, cs[(i / 3 | 0) % cs.length]); px(S, x + i, gy - 11, cs[(i / 3 | 0) % cs.length]); } } };
function swing(S, x, gy) { line(S, x, gy, x + 18, gy - 80, 'Z', 3); line(S, x + 66, gy, x + 48, gy - 80, 'Z', 3); box(S, x + 12, gy - 84, 44, 6, 'rZkZ', { grad: false }); vl(S, x + 26, gy - 78, 46, '6'); vl(S, x + 40, gy - 78, 46, '6'); box(S, x + 22, gy - 32, 22, 5, '1234', { grad: false }); ground(S, x, gy + 1, 70, 2); }
function shed(S, x, gy, open) { gable(S, x - 4, gy - 84, 92, 26, 'ghij'); wall(S, x, gy - 58, 84, 58, '23456', 'siding', 2); box(S, x + 30, gy - 46, 26, 46, open ? '0012' : 'lmno', { grad: false }); if (!open) { inset(S, x + 33, gy - 42, 20, 18, 'lmno'); rect(S, x + 50, gy - 22, 2, 3, 'P'); } ground(S, x, gy + 1, 86, 3); }
function mailbox(S, x, gy, d) { box(S, x - 2, gy - 40, 5, 40, '2345', { grad: false }); rbox(S, x - 14, gy - 58, 30, 20, d >= 3 ? '0123' : 'rZkH', 4); rect(S, x + 12, gy - 66, 3, 12, 'P'); hl(S, x - 8, gy - 48, 18, d >= 3 ? '1' : 'r'); }

/* ---------------- garden ---------------- */
V.garden = {
  scene: 'exterior', sky: true, hy: 200, key: () => (F('wateredOh') ? 'w' : '') + (F('shovel') ? 's' : ''),
  build(S, d, m) {
    const hz = vista(S, { seed: 21, peaks: [[120, 40, 60], [520, 30, 70]] }, d, m);
    skyline(S, hz, d, 21, 0, 140); skyline(S, hz, d, 22, 500, 640);
    m.tufts.push(...K.grass(S, 0, hz + 6, 640, 360, { seed: 22, dmg: d, tufts: 40, tall: 8 }));
    K.tree(S, 70, 290, 170, { seed: 3, dmg: d, wide: .4 }); K.tree(S, 580, 292, 150, { leaf: 'rose', seed: 5, dmg: d, fl: 'H' });
    house(S, 200, 290, 240, 112, d, m);
    for (let j = 0; j < 70; j++) { const w = 40 + R(j * .9) * 2; hl(S, 320 - (w >> 1), 290 + j, w, '7'); px(S, 320 - (w >> 1), 290 + j, '5'); px(S, 320 + (w >> 1) - 1, 290 + j, '5'); if ((j % 9) === 8) hl(S, 320 - (w >> 1) + 1, 290 + j, w - 2, '6'); }
    for (let j = 4; j < 70; j += 9) for (let i = -40; i < 40; i += 14) vl(S, 320 + i + ((j / 9 | 0) & 1) * 7, 290 + j - 8, 8, '6');
    flowerbed(S, 200, 296, 96, 'kHOB', d); flowerbed(S, 344, 296, 96, 'DjBO', d);
    K.bush(S, 168, 298, 40, 26, { fl: 'H', leaf: 'green' }); K.bush(S, 440, 298, 40, 26, { leaf: 'green' });
    shed(S, 40, 300, F('shovel')); if (d >= 3) K.rubble(S, 30, 306, 90, 18, { seed: 9 });
    swing(S, 110, 336);
    K.fence(S, 470, 640, 318, 34);
    box(S, 478, 312, 160, 8, 'lmno', { grad: false });
    for (let i = 0; i < 52; i++) { const x = 482 + i * 3, alive = d < 2 || F('wateredOh'); vl(S, x, 306, 6, alive ? 'd' : '5'); if (alive) { px(S, x, 305, 'kBOHj'[i % 5]); px(S, x + 1, 305, 'kBOHj'[i % 5]); px(S, x, 304, 'kBOHj'[i % 5]); } }
    box(S, 452, 252, 5, 12, '5678', { grad: false }); box(S, 450, 250, 9, 4, 'rZkZ', { grad: false });
    m.tufts.push(...K.grass(S, 0, 346, 640, 360, { seed: 23, dmg: d, tufts: 30, tall: 10, fl: false }));
  },
  hot: () => [{ id: 'housedoor', x: 292, y: 226, w: 40, h: 66, go: 'entry' }, { id: 'shed', x: 36, y: 216, w: 92, h: 86 }, { id: 'tap', x: 444, y: 244, w: 20, h: 24 }, { id: 'gflowers', x: 478, y: 296, w: 160, h: 26 }, { id: 'swing', x: 108, y: 250, w: 74, h: 88 }],
  slots: [{ npc: 'grandma', x: 560, y: 330, h: 92, dir: 'left' }, { npc: 'dad', x: 250, y: 340, h: 112, dir: 'up' }],
  nav: { up: { to: 'entry', label: 'Inside' }, down: { to: 'res_home', label: 'The street' } },
};

/* ---------------- hillside road: across the street ---------------- */
function street(S, d, m, o) {
  const hz = vista(S, { seed: o.seed, peaks: o.peaks }, d, m); skyline(S, hz, d, o.seed + 1);
  const gy = 228; // far curb
  rect(S, 0, hz + 6, 640, gy - hz - 6, 'c'); K.grass(S, 0, hz + 6, 640, gy - 10, { seed: o.seed + 2, dmg: d, fl: false });
  const cols = [['45789', 'lmnop', '1TUV'], ['QTUVI', 'ghijk', 'lmno'], ['6789A', 'xyzYD', '1ijk'], ['3cdef', 'lmnop', '1TUV'], ['56789', 'ghijk', 'lmno']];
  let x = -30; let i = 0;
  while (x < 640) { const w = 130 + R(hash(i, 1, o.seed) * 30), c = cols[(i + o.seed) % cols.length]; house(S, x + 12, gy - 14, w - 24, 76, d, m, { wall: c[0], roof: c[1], door: c[2] }); K.hedge(S, x, gy - 10, 30, 14, { dmg: d }); K.hedge(S, x + w - 34, gy - 10, 30, 14, { dmg: d }); x += w; i++; }
  // pavement, curb, road, near pavement
  rect(S, 0, gy - 10, 640, 14, '7'); for (let xx = 0; xx < 640; xx += 16) vl(S, xx, gy - 10, 14, '6'); hl(S, 0, gy - 10, 640, '8');
  box(S, -2, gy + 4, 644, 5, '4789', { grad: false });
  rect(S, 0, gy + 9, 640, 66, '3'); dfill(S, 0, gy + 9, 640, 66, '3', '2', .12); for (let k = 0; k < 400; k++) px(S, hash(k, 1, o.seed) * 640, gy + 9 + hash(k, 2, o.seed) * 66, hash(k, 3, 1) < .5 ? '4' : '2');
  for (let xx = 8; xx < 640; xx += 40) box(S, xx, gy + 40, 22, 3, 'nopP', { grad: false });
  box(S, -2, gy + 75, 644, 5, '4789', { grad: false }); rect(S, 0, gy + 80, 640, 360 - gy - 80, '6'); for (let xx = 0; xx < 640; xx += 24) vl(S, xx, gy + 80, 52, '5'); hl(S, 0, gy + 80, 640, '7');
  if (d) { K.ruin(S, 0, gy + 9, 640, 60, Math.min(1, d)); if (d >= 2) { K.crater(S, 200 + o.seed * 7 % 200, gy + 46, 70); K.rubble(S, 420, gy + 70, 120, 22, { seed: 31, beam: true }); } }
  // poles + wires, lamps, trees on the far pavement
  const poles = []; for (let px2 = 60; px2 < 640; px2 += 190) poles.push(K.pole(S, px2, gy - 4, 150));
  for (let k = 0; k < poles.length - 1; k++) for (const off of [0, 4]) K.wire(S, [poles[k][0], poles[k][1] + off], [poles[k + 1][0], poles[k + 1][1] + off], 12);
  for (const lx of [150, 470]) { const L = K.lamppost(S, lx, gy - 4, 110, d >= 3); if (d < 3) m.glows.push(['lamp', L[0] - 20, L[1] - 6, 40, 60, 'night']); }
  for (const tx of [300, 590]) K.tree(S, tx, gy - 8, 120, { leaf: o.leaf || 'green', seed: tx, dmg: d, fl: o.leaf === 'rose' ? 'H' : null });
  return gy;
}
V.res_home = {
  scene: 'residential', sky: true, hy: 200,
  build(S, d, m) {
    const gy = street(S, d, m, { seed: 31, leaf: 'rose' });
    if (d >= 2) K.car(S, 380, gy + 60, 110, { burnt: d >= 3, m: '1def' });
    K.bodies && null;
    for (const [xx, s] of [[120, 1], [470, 2], [330, 3]].slice(0, Math.max(0, (d - 1) * 2))) K.corpse(S, xx, gy + 66 + s * 3, 2, { seed: xx + s, sheet: s === 2 });
    // our gate (foreground left): pillar, hedge, mailbox
    box(S, 0, 236, 26, 124, '5789A'); box(S, -2, 230, 30, 8, '6789A', { grad: false }); K.hedge(S, 26, 360, 64, 64, { dmg: d }); mailbox(S, 112, 352, d);
  },
  hot: () => [{ id: 'mailbox', x: 96, y: 286, w: 34, h: 40 }, { id: 'gate', x: 0, y: 230, w: 30, h: 130, go: 'garden' }],
  crowd: [{ y: 224, h: 56, x0: 0, x1: 640 }, { y: 350, h: 110, x0: 140, x1: 640 }],
  cars: [{ y: 268, len: 96, dir: 1, x0: -110, x1: 760, sp: 90 }, { y: 292, len: 104, dir: -1, x0: -120, x1: 760, sp: 90 }],
  nav: { up: { to: 'res_park', label: 'Up the road' }, left: { to: 'garden', label: 'Home' } },
};
V.res_park = {
  scene: 'residential', sky: true, hy: 200, name: 'Hillside Park',
  build(S, d, m) {
    const hz = vista(S, { seed: 41, peaks: [[240, 44, 80]] }, d, m); skyline(S, hz, d, 42, 380, 640);
    m.tufts.push(...K.grass(S, 0, hz + 6, 640, 360, { seed: 42, dmg: d, tufts: 40, tall: 8 }));
    // pond with reflected sky + trees
    const py = 262; for (let j = 0; j < 36; j++) { const w = R(300 * Math.sqrt(1 - ((j - 18) / 19) ** 2)); hl(S, 220 - (w >> 1), py + j, w, j < 3 ? '6' : d >= 2 ? '2' : (j < 14 ? 'U' : 'T')); }
    if (d < 2) for (let k = 0; k < 40; k++) hl(S, 120 + hash(k, 1, 4) * 200, py + 6 + hash(k, 2, 4) * 26, 4 + R(hash(k, 3, 4) * 8), 'I');
    m.water.push([90, py + 4, 260, 28]);
    for (const [x, g, s] of [[60, 'rose', 160], [330, 'green', 150], [430, 'spring', 110]]) K.tree(S, x, py - 2, s, { leaf: g, seed: x, dmg: d, fl: g === 'rose' ? 'H' : null });
    K.pine(S, 18, 262, 120, { dmg: d });
    K.bench(S, 210, 332, 70);
    // playground
    line(S, 470, 330, 488, 250, 'Z', 3); line(S, 546, 330, 528, 250, 'Z', 3); box(S, 482, 246, 52, 6, 'rZkZ', { grad: false }); vl(S, 498, 252, 46, '6'); vl(S, 516, 252, 46, '6'); box(S, 494, 298, 26, 5, '1234', { grad: false });
    for (let j = 0; j < 70; j++) box(S, 560 + j * .8, 260 + j, 4, 3, 'nopP', { grad: false }); box(S, 556, 256, 18, 74, 'QTUV'); for (let j = 262; j < 330; j += 10) hl(S, 558, j, 14, 'I');
    // vending + bus stop
    K.vending(S, 590, 340, '1TUV', d); if (d < 2) m.glows.push(['fridge', 588, 276, 34, 40, 'always']);
    box(S, 140, 280, 4, 60, '3456', { grad: false }); K.sign(S, 104, 276, 40, 14, '1def', 'B', 'CITY'); K.sign(S, 144, 290, 50, 14, '1TUV', 'B', 'SCHOOL');
    if (d >= 2) { K.crater(S, 400, 330, 80); K.rubble(S, 0, 350, 120, 22, { seed: 44 }); for (let i = 0; i < (d - 1) * 2; i++) K.corpse(S, 300 + i * 90, 340 + (i & 1) * 8, 2, { seed: 450 + i, sheet: i === 1 }); }
  },
  hot: () => [{ id: 'bench_r', x: 206, y: 314, w: 78, h: 22 }, { id: 'pond_r', x: 90, y: 262, w: 260, h: 36 }, { id: 'vending_r', x: 590, y: 280, w: 30, h: 60 }, { id: 'busstop', x: 100, y: 270, w: 96, h: 70 }],
  crowd: [{ y: 300, h: 70, x0: 0, x1: 640 }, { y: 352, h: 104, x0: 0, x1: 640 }],
  nav: { left: { to: 'junction', label: 'To Central Crossing' }, right: { to: 'school_front', label: 'To Haneul High' }, down: { to: 'res_home', label: 'Home' } },
};

/* ---------------- school ---------------- */
V.school_front = {
  scene: 'schoolyard', sky: true, hy: 200, key: () => (F('meiAftermath') ? 'a' : '') + (F('foundClip') ? 'c' : ''),
  build(S, d, m) {
    const hz = vista(S, { seed: 51, peaks: [[320, 50, 90]] }, d, m);
    const by = 262, bx = 40, bw = 560;
    wall(S, bx, by - 150, bw, 150, '6789A', 'panel', 51); K.cornice(S, bx, by - 154, bw, 'lmno');
    for (let f = 0; f < 3; f++) { box(S, bx, by - 150 + f * 50 + 46, bw, 4, '6789', { grad: false }); for (let x = bx + 14; x < bx + bw - 30; x += 40) { if (x > 270 && x < 370) continue; const br = d >= 2 && hash(x, f, 52) < .2 + d * .12; win(S, x, by - 140 + f * 50, 28, 34, { broken: br, blind: f === 1 ? .4 : 0, sill: false }); if (!br && hash(x, f, 53) < .3) m.glows.push(['win', x, by - 140 + f * 50, 28, 34, 'night']); } }
    wall(S, 270, by - 198, 100, 198, '789AB', 'plaster', 54); K.cornice(S, 270, by - 202, 100, 'lmno'); gable(S, 262, by - 232, 116, 30, 'lmnop');
    ell(S, 320, by - 170, 18, 18, '3'); ell(S, 320, by - 170, 15, 15, 'A'); ell(S, 319, by - 171, 13, 13, 'B'); vl(S, 320, by - 182, 12, '1'); hl(S, 320, by - 170, 9, '1');
    K.sign(S, 284, by - 138, 72, 16, '1TUV', 'B', 'HANEUL HIGH');
    box(S, 290, by - 92, 60, 92, '1345'); rect(S, 294, by - 88, 25, 88, d >= 2 ? '0' : 'G'); rect(S, 321, by - 88, 25, 88, d >= 2 ? '0' : 'G'); if (d < 2) { line(S, 298, by - 20, 312, by - 80, 'J'); line(S, 325, by - 20, 339, by - 80, 'J'); } m.glows.push(['win', 290, by - 92, 60, 92, 'night']);
    for (let k = 0; k < 3; k++) box(S, 280 - k * 6, by + k * 3, 80 + k * 12, 3, '5789', { grad: false });
    if (d >= 2) for (const f of K.ruin(S, 400, by - 150, 200, 150, Math.min(4, d + 1), { seed: 55, fh: 50 })) m.fires.push(f);
    if (d >= 3) for (const f of K.ruin(S, 40, by - 150, 200, 150, d, { seed: 56, fh: 50 })) m.fires.push(f);
    rect(S, 0, by, 640, 360 - by, '7'); for (let y = by; y < 360; y += 10) hl(S, 0, y, 640, '6'); for (let y = by; y < 360; y += 10) for (let x = ((y - by) / 10 & 1) * 16; x < 640; x += 32) vl(S, x, y, 10, '6'); K.vshade(S, 0, by + 50, 640, 48, 1.2);
    if (d >= 2) { K.rubble(S, 400, by + 14, 220, 40, { seed: 57, beam: true }); K.crater(S, 470, 330, 100); }
    K.tree(S, 40, 330, 190, { leaf: 'rose', seed: 58, dmg: d, fl: 'H' }); K.tree(S, 600, 330, 180, { leaf: 'rose', seed: 59, dmg: d, fl: 'H' });
    box(S, 150, 150, 4, by - 150, '6789', { grad: false }); if (d < 3) { box(S, 154, 152, 34, 22, 'B9AB', { grad: false }); rect(S, 155, 163, 32, 10, 'U'); K.ell(S, 170, 162, 4, 4, 'Z'); }
    for (let k = 0; k < 3; k++) { const x = 70 + k * 34, c = ['rZk', 'TUV', 'def'][k]; ell(S, x, by + 16, 8, 8, '0'); ell(S, x, by + 16, 6, 6, '6'); ell(S, x + 24, by + 16, 8, 8, '0'); ell(S, x + 24, by + 16, 6, 6, '6'); line(S, x, by + 16, x + 10, by + 2, c[1], 2); line(S, x + 10, by + 2, x + 24, by + 16, c[1], 2); hl(S, x + 8, by, 10, '1'); }
    K.vending(S, 520, by + 4, 'rZkH', d); if (d < 2) m.glows.push(['fridge', 518, by - 60, 34, 40, 'always']);
    K.bush(S, 440, by + 30, 70, 30, { fl: 'B' });
    if (F('meiAftermath')) { for (let x = 380; x < 620; x++) { const y = R(by + 34 + Math.sin(x / 14) * 3); rect(S, x, y, 1, 3, (x >> 3) & 1 ? 'P' : '0'); } box(S, 378, by + 18, 4, 30, '3456', { grad: false }); box(S, 618, by + 18, 4, 30, '3456', { grad: false }); if (!F('foundClip')) { rbox(S, 400, by + 58, 26, 18, 'hijk', 4); rect(S, 432, by + 68, 6, 6, 'P'); } }
    box(S, 0, 196, 30, 164, '5789A'); box(S, 610, 196, 30, 164, '5789A'); K.sign(S, 2, 214, 26, 34, '1TUV', 'B', 'HHS', { vert: true });
    m.motes.push([0, 80, 640, 200, 14]);
  },
  hot: () => [{ id: 'entrance', x: 290, y: 170, w: 60, h: 92, go: 'corridor' }, { id: 'bikes', x: 60, y: 254, w: 110, h: 30 }, { id: 'vending_s', x: 520, y: 206, w: 30, h: 60 }, { id: 'meibag', x: 396, y: 316, w: 46, h: 30, when: () => F('meiAftermath') && !F('foundClip') }],
  slots: [{ npc: 'jiwoo', x: 220, y: 318, h: 100, dir: 'right' }, { npc: 'minjun', x: 262, y: 320, h: 106, dir: 'left' }, { npc: 'mei', x: 470, y: 336, h: 92, dir: 'right' }, { npc: 'mochi', x: 510, y: 340, k: 3 }, { npc: 'rescuer1', x: 440, y: 308, h: 104, dir: 'down' }, { npc: 'rescuer2', x: 560, y: 316, h: 104, dir: 'left' }],
  crowd: [{ y: 290, h: 74, x0: 30, x1: 610 }, { y: 356, h: 112, x0: 0, x1: 640 }],
  nav: { up: { to: 'corridor', label: 'Inside' }, down: { to: 'res_park', label: 'Hillside Park' } },
};
// interior helper (shared with home: simple back-wall room)
function hallroom(S, fy, wallKind) {
  rect(S, 0, 0, 640, fy, '7'); K.wall(S, 0, 22, 640, fy - 22, '6789A', wallKind, 13);
  rect(S, 0, 0, 640, 18, '3'); box(S, 0, 18, 640, 6, '5789', { grad: false });
  rect(S, 0, fy, 640, 360 - fy, '8'); for (let y = fy; y < 360; y += 16) hl(S, 0, y, 640, '6'); for (let y = fy; y < 360; y += 16) for (let x = ((y - fy) / 16 & 1) * 16; x < 640; x += 32) { vl(S, x, y, 16, '6'); dfill(S, x + 1, y + 1, 15, 15, '7', '8', .5); } K.vshade(S, 0, fy + 40, 640, 360 - fy - 40, 1.6);
  box(S, 0, fy - 10, 640, 11, 'QTUV', { grad: false });
}
V.corridor = {
  scene: 'school', hy: 200, key: () => (G.story.shelter() ? 's' : '') + (F('cartTaken') ? 'c' : ''),
  build(S, d, m) {
    const sh = G.story.shelter(), fy = 262; hallroom(S, fy, 'plaster');
    for (let x = 20; x < 300; x += 28) { box(S, x, 110, 26, fy - 120, 'QTUVI'); slats(S, x + 6, 120, 14, 12, 'R', 'V', 3, 1); rect(S, x + 20, 170, 2, 10, 'J'); if (d >= 2 && hash(x, 1, 3) < .3) { rect(S, x + 2, 112, 22, fy - 124, '0'); box(S, x - 4, 112, 8, fy - 124, 'QTUV', { grad: false }); } }
    for (let x = 340; x < 620; x += 92) { win(S, x, 44, 76, 80, { sky: true, broken: d >= 3, fr: '5789' }); } m.glows.push(['sun', 330, 40, 300, 120, 'day']);
    box(S, 330, 140, 96, 66, 'lmno'); inset(S, 334, 144, 88, 58, 'mnop'); for (let i = 0; i < 6; i++) box(S, 340 + (i % 3) * 28, 148 + (i / 3 | 0) * 26, 22, 20, '6' + 'BOJH'[i % 4] + 'BOJH'[i % 4] + 'BOJH'[i % 4], { grad: false });
    door(S, 460, 140, 70, fy - 142, '1lmn'); K.sign(S, 470, 120, 50, 16, '1TUV', 'B', '2-B');
    if (sh) {
      K.sign(S, 120, 50, 120, 20, 'rZkH', 'B', 'SHELTER', { sc: 2 });
      for (const [x, y, c, bl] of [[30, 300, 'QTUV', 'TUVI'], [150, 286, 'yzYD', null], [300, 304, 'cdef', 'lmno'], [430, 290, '5678', 'yzYD'], [520, 320, 'QTUV', null]]) { rbox(S, x, y, 110, 26, c, 4); if (bl) rbox(S, x + 40, y - 4, 70, 30, bl, 4); }
      for (const [x, y] of [[140, 320], [280, 296], [410, 330], [600, 300]]) { box(S, x, y - 12, 6, 12, '789A', { grad: false }); px(S, x + 2, y - 14, 'O'); px(S, x + 3, y - 15, 'P'); m.leds.push([x + 3, y - 14, 'O', 1]); m.glows.push(['candle', x - 22, y - 40, 50, 44, 'always']); }
      box(S, 560, 228, 60, 34, 'lnopP'); rect(S, 566, 236, 26, 18, '1'); m.leds.push([604, 240, 'Z', 1]); ground(S, 560, 263, 62, 2);
      box(S, 250, 236, 40, 20, 'lmno'); rect(S, 268, 240, 14, 6, 'P'); box(S, 270, 226, 2, 10, '4', { grad: false });
      rbox(S, 600, 196, 26, 40, 'TUVIJ', 4); box(S, 606, 188, 14, 10, 'QTUV', { grad: false });
      if (!F('cartTaken')) { box(S, 160, 220, 140, 26, 'lnop'); hl(S, 164, 232, 132, 'm'); ell(S, 182, 248, 10, 10, '0'); ell(S, 182, 248, 5, 5, '5'); ell(S, 278, 248, 10, 10, '0'); ell(S, 278, 248, 5, 5, '5'); line(S, 300, 226, 330, 210, 'n', 3); }
    } else for (const x of [160, 480]) { box(S, x - 30, 24, 60, 6, '789A', { grad: false }); m.glows.push(['lamp', x - 60, 24, 120, 60, 'night']); }
    if (d >= 2) { for (let i = 0; i < d * 3; i++) K.crack(S, R(40 + hash(i, 1, 8) * 560), R(30 + hash(i, 2, 8) * 120), 20 + i * 3, i); K.rubble(S, 330, fy + 4, 100, 18, { seed: 132 }); }
  },
  hot: () => { const L = [{ id: 'locker', x: 20, y: 110, w: 280, h: 150 }, { id: 'notice', x: 330, y: 140, w: 96, h: 66 }, { id: 'class_door', x: 460, y: 140, w: 70, h: 122, go: 'classroom' }];
    if (G.story.shelter()) L.push({ id: 'mommat', x: 30, y: 290, w: 110, h: 40 }, { id: 'mymat', x: 150, y: 280, w: 110, h: 34 }, { id: 'radio', x: 250, y: 226, w: 40, h: 30 }, { id: 'jug', x: 600, y: 188, w: 26, h: 50 }, { id: 'generator', x: 560, y: 228, w: 60, h: 36 }, { id: 'cart', x: 160, y: 210, w: 170, h: 50, when: () => !F('cartTaken') });
    return L; },
  slots: [{ npc: 'mom', x: 80, y: 318, h: 100, pose: 'sleep' }, { npc: 'grandma', x: 480, y: 318, h: 92, dir: 'left', pose: 'sit' }, { npc: 'refugee1', x: 380, y: 300, h: 84, dir: 'down', pose: 'sit' }, { npc: 'refugee2', x: 200, y: 296, h: 80, dir: 'right', pose: 'sit' }, { npc: 'kang', x: 380, y: 262, h: 104, dir: 'down' }],
  nav: { up: { to: 'classroom', label: 'Class 2-B' }, down: { to: 'school_front', label: 'Outside' } },
};
V.classroom = {
  scene: 'school', hy: 200,
  build(S, d, m) {
    const fy = 220; hallroom(S, fy, 'panel');
    box(S, 140, 40, 300, 120, 'lmno', { grad: false }); rect(S, 146, 46, 288, 108, 'b'); dfill(S, 146, 46, 288, 108, 'b', 'c', .06); box(S, 140, 158, 300, 6, 'lmno', { grad: false }); rect(S, 170, 160, 14, 2, 'B'); rect(S, 200, 160, 10, 2, 'P');
    if (G.story.shelter()) { text(S, 170, 66, 'WE WERE HERE', 'B', { scale: 3 }); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) hl(S, 160 + i * 34, 110 + j * 14, 26, '8'); }
    else { text(S, 160, 60, 'CH.4 METAPHOR', 'B', { scale: 2 }); for (let i = 0; i < 4; i++) hl(S, 160, 86 + i * 12, 90 + i * 30, '8'); line(S, 360, 120, 410, 70, 'B'); }
    for (const x of [470, 560]) win(S, x, 44, 70, 110, { sky: true, broken: d >= 3 }); m.glows.push(['sun', 460, 40, 180, 160, 'day']);
    box(S, 236, 166, 170, 14, 'lnopP'); box(S, 242, 180, 158, 40, 'lmno'); ground(S, 236, fy + 1, 172, 3);
    // three rows of desks (layered, nearer = bigger)
    const rows = [[236, 90, 24, 58], [276, 110, 30, 66], [326, 140, 40, 80]];
    for (const [ry, dw, dh, gap] of rows) for (let x = 40 + (ry === 276 ? 30 : 0); x < 620; x += dw + gap) {
      if (d >= 3 && hash(x, ry, 9) < .3) { box(S, x, ry - 8, dw, 8, '5678', { grad: false }); continue; }
      box(S, x + R(dw * .15), ry - dh - 22, R(dw * .7), 20, '45678'); box(S, x, ry - dh, dw, 6, '6789A'); box(S, x + 4, ry - dh + 6, dw - 8, dh - 6, '3456', { grad: false }); ground(S, x, ry + 1, dw, 2);
      if (hash(x, ry, 3) < .4) box(S, x + 8, ry - dh - 3, 16, 3, 'B9AB', { grad: false });
    }
    if (d >= 2) for (let i = 0; i < d * 3; i++) K.crack(S, R(40 + hash(i, 1, 9) * 560), R(30 + hash(i, 2, 9) * 120), 20 + i * 3, i + 9);
  },
  hot: () => [{ id: 'mydesk', x: 160, y: 270, w: 120, h: 70 }, { id: 'blackboard', x: 140, y: 40, w: 300, h: 124 }, { id: 'tdesk', x: 236, y: 166, w: 170, h: 54 }],
  slots: [{ npc: 'kang', x: 452, y: 220, h: 112, dir: 'down' }, { npc: 'jiwoo', x: 420, y: 300, h: 100, dir: 'up', pose: 'sit' }, { npc: 'minjun', x: 250, y: 360, h: 130, dir: 'up', pose: 'sit' }],
  nav: { down: { to: 'corridor', label: 'Corridor' } },
};
})();
