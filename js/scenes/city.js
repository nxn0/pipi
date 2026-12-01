/* scene module: Central Crossing, Old Bridge, Market Street, Mart 24, the alley — front-on at 640x360 */
(function () {
const K = PXK, { rect, hl, vl, px, box, rbox, inset, dfill, shade, ground, line, poly, ell, slats, text, hash, win, wall, door } = K, R = Math.round, V = G.V;
const F = k => G.state.flags[k], cd = () => G.state.chapterDay;

// a city block facade: material wall, window grid per floor, cornice, optional shop front with awning + sign
function bldg(S, x, gy, w, h, o, d, m) {
  const mt = o.mt || '45678', fh = o.fh || 34, sd = o.seed || x, y0 = Math.max(0, gy - h - 16), snap = new Map();
  if (d >= 3) for (let yy = y0; yy < gy; yy++) for (let xx = x; xx < x + w; xx++) snap.set(yy * 1024 + xx, S.key(xx, yy)); // what stood behind, revealed when it collapses
  wall(S, x, gy - h, w, h, mt, o.kind || 'brick', sd);
  K.cornice(S, x, gy - h - 4, w, o.cn || '2456');
  const top = o.shop ? 50 : 0, floors = Math.floor((h - top - 8) / fh);
  for (let f = 0; f < floors; f++) { const y = gy - top - (f + 1) * fh + 6; box(S, x, y + fh - 7, w, 3, mt.slice(0, 4), { grad: false }); for (let wx = x + 10; wx < x + w - 24; wx += o.ws || 34) { const br = d >= 2 && hash(wx, f, sd) < .18 + d * .14; win(S, wx, y, o.ww || 22, fh - 14, { broken: br, blind: hash(wx, f, sd + 1) < .3 ? .5 : 0, cur: hash(wx, f, sd + 2) < .25 ? ['h', 'j'] : null, sill: false, nomull: (o.ww || 22) < 20 }); if (!br && hash(wx, f, sd + 3) < .35) m.glows.push(['win', wx, y, o.ww || 22, fh - 14, 'night']); if (o.ac && hash(wx, f, sd + 4) < .25) { box(S, wx + 2, y + fh - 14, 18, 10, '5789'); vl(S, wx + 10, y + fh - 12, 6, '5'); } } }
  if (o.shop) {
    const sy = gy - 50; box(S, x, sy, w, 50, '1234', { grad: false });
    inset(S, x + 6, sy + 12, w - 50, 36, d >= 2 ? '0001' : '1TGJ'); if (d < 2) { for (let k = 0; k < (w - 60) / 10; k++) box(S, x + 10 + k * 10, sy + 36, 7, 10, ['1nop', '1ijk', '1TUV', '1def'][k & 3], { grad: false }); line(S, x + 12, sy + 44, x + 30, sy + 16, 'J'); m.glows.push(['win', x + 6, sy + 12, w - 50, 36, 'night']); } else line(S, x + 10, sy + 16, x + w - 60, sy + 44, '3');
    door(S, x + w - 38, sy + 10, 30, 40, d >= 3 ? '0012' : '1lmn', { glass: d < 2 });
    if (d < 3) K.awning(S, x + 2, sy, w - 4, 10, o.aw[0], o.aw[1]); else { for (let i = 0; i < w - 20; i++) vl(S, x + 4 + i, sy + R(i / 6), 3, (i >> 3) & 1 ? o.aw[0] : '3'); }
    if (o.sign) { const sw = K.textW(o.sign, 2) + 14; K.sign(S, x + R((w - sw) / 2), sy - 22, sw, 18, o.sb || '1TUV', 'O', o.sign, { sc: 2 }); m.glows.push(['neon', x + R((w - sw) / 2), sy - 22, sw, 18, 'night']); }
  }
  if (o.vsign) { K.sign(S, x + w - 18, gy - h + 20, 16, K.textW(o.vsign) + 30, o.sb || '1ijk', 'O', o.vsign, { vert: true }); }
  for (const f2 of K.ruin(S, x, gy - h, w, h, d, { seed: sd, fh, under: (xx, yy) => snap.get(yy * 1024 + xx) || K.skyAt(xx, yy) })) m.fires.push(f2);
  if (d >= 2) K.rubble(S, x + 6, gy + 4, R(w * .6), 14 + d * 6, { seed: sd + 1, beam: d >= 3 });
}
// distant towers band (behind everything)
function towers(S, base, d, sd, m) { let x = -10; while (x < 650) { const w = 24 + R(hash(x, 1, sd) * 40), h = 60 + R(hash(x, 2, sd) * 90) + (hash(x, 3, sd) < .3 ? 50 : 0); box(S, x, base - h, w, h + 2, 'xyzY', { grad: false }); for (let yy = base - h + 6; yy < base - 4; yy += 7) for (let xx = x + 4; xx < x + w - 4; xx += 6) { const lit = hash(xx, yy, sd) < .25; rect(S, xx, yy, 3, 4, lit ? 'G' : 'y'); } if (hash(x, 4, sd) < .4) { vl(S, x + (w >> 1), base - h - 14, 14, 'y'); px(S, x + (w >> 1), base - h - 15, 'Z'); m.leds.push([x + (w >> 1), base - h - 15, 'Z', 1]); } if (d >= 2 && hash(x, 5, sd) < .2 + d * .15) K.ruin(S, x, base - h, w, h, Math.min(4, d + 1), { seed: x + sd, fh: 7 }); x += w + 2 + R(hash(x, 6, sd) * 6); } }
function traffic(S, x, gy, h, m, d) { box(S, x - 2, gy - h, 5, h, '1345', { grad: false }); box(S, x - 7, gy - h - 28, 15, 30, '0123'); for (let k = 0; k < 3; k++) { ell(S, x, gy - h - 22 + k * 9, 3, 3, '0'); m.leds.push([x, gy - h - 22 + k * 9, d >= 2 ? (k === 1 ? 'P' : '1') : ['Z', '1', 'e'][k], d >= 2 ? 1 : 0]); } box(S, x - 6, gy - 3, 13, 3, '1234', { grad: false }); }
function roadband(S, y, h, d, sd) { rect(S, 0, y, 640, h, '3'); dfill(S, 0, y, 640, h, '3', '2', .12); for (let k = 0; k < h * 6; k++) px(S, hash(k, 1, sd) * 640, y + hash(k, 2, sd) * h, hash(k, 3, sd) < .5 ? '4' : '2'); if (d) for (let i = 0; i < d * 3; i++) K.crack(S, R(hash(i, 4, sd) * 640), y + R(hash(i, 5, sd) * h * .6), 8 + d * 4, i); }
function sidewalk(S, y, h, sd) { rect(S, 0, y, 640, h, '7'); for (let x = 0; x < 640; x += 20) vl(S, x, y, h, '6'); for (let yy = y + 10; yy < y + h; yy += 10) hl(S, 0, yy, 640, '6'); hl(S, 0, y, 640, '8'); }
const curb = (S, y) => box(S, -2, y, 644, 5, '4789', { grad: false });

/* ---------------- Central Crossing ---------------- */
V.junction = {
  scene: 'city', sky: true, hy: 200, key: () => (F('dadLost') && cd() >= 5 ? 'd' : '') + (G.story.northOpen() ? 'n' : ''),
  build(S, d, m) {
    K.sky(S, 200); K.range(S, 186, K.ridge(640, 150, 12, 61, [[320, 26, 90]]), 'xyzY', { snow: 152 });
    towers(S, 190, d, 62, m);
    // the avenue gap in the middle leading north
    bldg(S, -10, 236, 250, 150, { mt: '45678', shop: true, aw: ['d', '8'], sign: 'PHARMACY', sb: '1cde', ac: true, seed: 63, vsign: 'OPEN 24' }, d, m);
    bldg(S, 400, 236, 250, 170, { mt: 'TUVIJ', kind: 'concrete', shop: true, aw: ['n', '9'], sign: 'CAFE', sb: '1lmn', seed: 64, ws: 30 }, d, m);
    // north road through the gap: receding avenue drawn as layered smaller facades
    for (const [x, w, h, mt] of [[244, 50, 70, '56789'], [346, 52, 78, '3456789']]) bldg(S, x, 210, w, h, { mt, kind: 'plaster', fh: 20, ws: 16, ww: 10, seed: x }, d, m);
    rect(S, 236, 210, 170, 28, '3'); dfill(S, 236, 210, 170, 28, '3', '2', .15); for (let x = 250; x < 400; x += 30) box(S, x, 222, 14, 2, 'nopP', { grad: false }); rect(S, 294, 196, 52, 14, '4'); for (let x = 296; x < 344; x += 4) vl(S, x, 182, 14, G.story.northOpen() && x > 310 && x < 330 ? '3' : '6'); if (G.story.northOpen()) line(S, 312, 196, 328, 186, '6'); else K.sign(S, 306, 186, 28, 8, '1oP', '0', 'X');
    // billboard
    box(S, 20, 40, 120, 50, '0123'); if (d < 3) { K.bands(S, 24, 44, 112, 42, ['n', 'p', 'P']); text(S, 36, 56, 'SUMMER', 'B', { scale: 2, sh: 'n' }); text(S, 40, 74, 'SALE 50%', 'B'); m.glows.push(['neon', 20, 40, 120, 50, 'night']); } else { rect(S, 24, 44, 112, 42, '1'); line(S, 24, 44, 136, 86, '4'); } vl(S, 60, 90, 60, '2'); vl(S, 100, 90, 60, '2');
    sidewalk(S, 236, 14, 1); curb(S, 248);
    roadband(S, 253, 74, d, 65);
    for (let y = 258; y < 322; y += 9) box(S, 170, y, 300, 5, '789A', { grad: false });
    for (let x = 8; x < 640; x += 46) if (x < 150 || x > 490) box(S, x, 288, 26, 3, 'nopP', { grad: false });
    curb(S, 327); sidewalk(S, 332, 28, 2);
    traffic(S, 150, 250, 70, m, d); traffic(S, 492, 250, 70, m, d); traffic(S, 600, 334, 96, m, d);
    for (const lx of [40, 560]) { const L = K.lamppost(S, lx, 248, 120, d >= 3); if (d < 3) m.glows.push(['lamp', L[0] - 26, L[1] - 6, 52, 70, 'night']); }
    box(S, 22, 268, 4, 66, '2345', { grad: false }); box(S, 0, 262, 80, 8, '1TUV', { grad: false }); K.sign(S, 30, 276, 32, 20, '6AB', 'T', '12');
    K.vending(S, 92, 334, '1nop', d); if (d < 2) m.glows.push(['fridge', 90, 270, 34, 40, 'always']);
    if (d >= 2) { K.crater(S, 320, 300, 120); K.car(S, 470, 318, 120, { burnt: d >= 3, m: '1TUV' }); K.rubble(S, 180, 356, 160, 26, { seed: 66, beam: true }); }
    if (F('dadLost') && cd() >= 5) { K.car(S, 230, 316, 118, { m: '1TUV', dir: -1 }); box(S, 254, 286, 22, 26, '0QTU', { grad: false }); }
    for (let i = 0; i < Math.max(0, (d - 1) * 3); i++) K.corpse(S, 80 + i * 96 + R(hash(i, 1, 6) * 30), 300 + (i % 3) * 14, 2, { seed: 610 + i, sheet: i % 3 === 1 });
    m.motes.push([0, 0, 640, 260, 14]);
  },
  hot: () => [{ id: 'pharmacy', x: 0, y: 160, w: 200, h: 80 }, { id: 'busstop_c', x: 0, y: 262, w: 80, h: 70 }, { id: 'vending_c', x: 92, y: 274, w: 30, h: 60 }, { id: 'dadcar', x: 226, y: 274, w: 124, h: 46, when: () => F('dadLost') && cd() >= 5 }, { id: 'northgate', x: 294, y: 180, w: 52, h: 30 }],
  crowd: [{ y: 246, h: 64, x0: 0, x1: 640 }, { y: 300, h: 84, x0: 150, x1: 490 }, { y: 356, h: 112, x0: 0, x1: 640 }],
  cars: [{ y: 280, len: 104, dir: 1, x0: -120, x1: 760, sp: 110 }, { y: 318, len: 112, dir: -1, x0: -120, x1: 760, sp: 110 }],
  slots: [{ npc: 'rescuer1', x: 520, y: 352, h: 108, dir: 'left' }],
  nav: { up: { to: 'station_road', label: 'North Line road' }, left: { to: 'market', label: 'Market Street' }, right: { to: 'bridge', label: 'Old Bridge' }, down: { to: 'res_park', label: 'Hillside' } },
};

/* ---------------- Old Bridge ---------------- */
V.bridge = {
  scene: 'bridge', sky: true, hy: 190,
  build(S, d, m) {
    K.sky(S, 190); K.range(S, 160, K.ridge(640, 112, 16, 71, [[140, 30, 60], [430, 48, 80]]), 'xyzY', { snow: 116, snowDepth: 12 });
    towers(S, 196, d, 72, m);
    // river: bands + mirrored towers (checker) + glints
    for (let y = 196; y < 286; y++) { const t = (y - 196) / 90; hl(S, 0, y, 640, t < .2 ? 'V' : t < .5 ? 'U' : t < .8 ? 'T' : 'R'); }
    for (let y = 197; y < 280; y++) for (let x = 0; x < 640; x++) { const k = S.key(x, 196 - (y - 196) * 1.3); if (k && 'xyzY'.includes(k) && K.chk(x, y)) px(S, x + R(Math.sin(y * .7) * 2), y, y < 230 ? 'T' : 'R'); }
    for (let k = 0; k < 90; k++) hl(S, hash(k, 1, 7) * 640, 198 + hash(k, 2, 7) * 86, 4 + R(hash(k, 3, 7) * 10), 'I');
    m.water.push([0, 198, 640, 84]);
    rect(S, 0, 284, 640, 8, 'c'); K.grass(S, 0, 284, 640, 292, { seed: 73, dmg: d, fl: false }); for (let i = 0; i < 7; i++) K.tree(S, 30 + i * 100, 290, 46, { leaf: i & 1 ? 'green' : 'rose', seed: 74 + i, dmg: d });
    // bridge deck + railing foreground
    rect(S, 0, 300, 640, 60, '6'); for (let y = 304; y < 360; y += 8) hl(S, 0, y, 640, '5'); for (let y = 304; y < 360; y += 8) for (let x = ((y / 8 | 0) & 1) * 24; x < 640; x += 48) { vl(S, x, y, 8, '5'); if (hash(x, y, 3) < .3) hl(S, x + 4, y + 3, 12, '7'); } hl(S, 0, 300, 640, '8'); K.vshade(S, 0, 330, 640, 30, 1);
    K.railing(S, 0, 640, 262, 40, '2345');
    for (const lx of [100, 330, 560]) { const L = K.lamppost(S, lx, 302, 120, d >= 3); if (d < 3) m.glows.push(['lamp', L[0] - 26, L[1] - 6, 52, 70, 'night']); }
    if (d >= 2) { K.rubble(S, 380, 350, 130, 22, { seed: 75 }); K.car(S, 60, 352, 130, { burnt: d >= 3, m: '1TUV' }); for (let i = 0; i < d; i++) K.corpse(S, 230 + i * 110, 340 + (i & 1) * 6, 2, { seed: 760 + i, sheet: i === 1 }); }
    if (d >= 3) { for (let x = 520; x < 640; x++) for (let y = 258; y < 304; y++) if (y > 258 + (x - 520) * .2) px(S, x, y, K.skyAt(x, y)); }
    m.motes.push([0, 0, 640, 300, 14]);
  },
  hot: () => [{ id: 'railing', x: 0, y: 250, w: 640, h: 50 }],
  crowd: [{ y: 352, h: 108, x0: 0, x1: 640 }],
  nav: { down: { to: 'junction', label: 'Central Crossing' } },
};

/* ---------------- Market Street ---------------- */
V.market = {
  scene: 'shops', sky: true, hy: 200,
  build(S, d, m) {
    K.sky(S, 200); towers(S, 160, d, 81, m);
    const gy = 262;
    bldg(S, 0, gy, 150, 190, { mt: '45678', shop: true, aw: ['n', '9'], sign: 'BAKERY', sb: '1lmn', seed: 82 }, d, m);
    bldg(S, 150, gy, 72, 200, { mt: 'ghijk', kind: 'brick', seed: 83, ws: 26, ww: 16 }, d, m);
    // the alley mouth between buildings
    rect(S, 222, gy - 180, 46, 180, '0'); dfill(S, 222, gy - 180, 46, 180, '0', '1', .1); for (let y = gy - 170; y < gy; y += 6) hl(S, 226, y, 38, '1'); vl(S, 222, gy - 180, 180, '2'); box(S, 236, gy - 120, 18, 4, '1234', { grad: false }); rect(S, 240, gy - 116, 10, 2, 'J'); m.leds.push([244, gy - 116, 'J', 1]); m.glows.push(['lamp', 226, gy - 124, 40, 40, 'always']);
    bldg(S, 268, gy, 130, 180, { mt: 'TUVIJ', kind: 'concrete', shop: true, aw: ['T', '9'], sign: 'MART 24', sb: '1RTU', seed: 84 }, d, m);
    bldg(S, 398, gy, 120, 170, { mt: 'ghijk', shop: true, aw: ['k', '9'], sign: 'FLOWERS', sb: '1cde', seed: 85 }, d, m);
    bldg(S, 518, gy, 130, 196, { mt: 'xyzYD', kind: 'concrete', shop: true, aw: ['Y', 'z'], sign: 'ARCADE', sb: '0xyz', seed: 86, vsign: 'GAMES' }, d, m);
    if (d < 2) for (let i = 0; i < 12; i++) { const x = 404 + i * 9; box(S, x, gy - 14, 7, 10, 'lmno', { grad: false }); K.clump(S, x + 3, gy - 18, 4, ['d', 'e', 'k', 'H'], i); }
    // string lights
    for (const y of [26, 50]) { const a = [0, y], b = [640, y + 6]; K.wire(S, a, b, 14); if (d < 3) for (let k = 8; k < 640; k += 22) { const yy = R(K.lerp(y, y + 6, k / 640) + Math.sin(k / 640 * Math.PI) * 14) + 2; px(S, k, yy, 'O'); m.leds.push([k, yy, 'OP'[k & 1], 1]); } }
    sidewalk(S, gy, 16, 3); curb(S, gy + 14);
    roadband(S, gy + 19, 50, d, 87); for (let x = 0; x < 640; x += 46) box(S, x + 10, gy + 42, 26, 3, '789A', { grad: false });
    curb(S, gy + 69); sidewalk(S, gy + 74, 360 - gy - 74, 4);
    for (const [x, leaf] of [[60, 'green'], [330, 'rose'], [580, 'green']]) { box(S, x - 20, 346, 40, 14, 'lmno'); K.tree(S, x, 346, 100, { leaf, seed: x, dmg: d, fl: leaf === 'rose' ? 'H' : null }); }
    K.vending(S, 470, 352, '1def', d); if (d < 2) m.glows.push(['fridge', 468, 288, 34, 40, 'always']);
    K.bench(S, 150, 350, 70);
    if (d >= 2) { K.crater(S, 300, gy + 44, 90); K.car(S, 110, gy + 66, 120, { burnt: d >= 3, m: '6789' }); for (let i = 0; i < (d - 1) * 2; i++) K.corpse(S, 200 + i * 120, gy + 86 + (i & 1) * 10, 2, { seed: 811 + i, sheet: i === 1 }); }
    m.motes.push([0, 0, 640, 260, 12]);
  },
  hot: () => [{ id: 'bakery', x: 0, y: 190, w: 150, h: 72 }, { id: 'alley_in', x: 222, y: 90, w: 46, h: 172, go: 'alley' }, { id: 'store_in', x: 268, y: 190, w: 130, h: 72, go: 'store' }, { id: 'florist', x: 398, y: 190, w: 120, h: 72 }, { id: 'arcade', x: 518, y: 190, w: 122, h: 72 }, { id: 'vending_m', x: 470, y: 290, w: 30, h: 62 }],
  slots: [{ npc: 'baker', x: 90, y: 276, h: 96, dir: 'down' }],
  crowd: [{ y: 276, h: 84, x0: 0, x1: 640 }, { y: 356, h: 112, x0: 0, x1: 640 }],
  cars: [{ y: 308, len: 104, dir: 1, x0: -120, x1: 760, sp: 80 }],
  nav: { down: { to: 'junction', label: 'Central Crossing' }, left: { to: 'alley', label: 'Alley', check: true }, right: { to: 'store', label: 'Mart 24' } },
};

/* ---------------- Mart 24 ---------------- */
V.store = {
  scene: 'store', hy: 200,
  build(S, d, m) {
    const fy = 250, empty = cd() >= 6 ? .92 : cd() >= 5 ? .7 : cd() >= 4 ? .45 : 0, dead = cd() >= 6;
    rect(S, 0, 0, 640, fy, '8'); wall(S, 0, 24, 640, fy - 24, '6789A', 'plaster'); rect(S, 0, 0, 640, 18, '3'); box(S, 0, 18, 640, 6, 'QTUV', { grad: false });
    for (const x of [80, 260, 440]) { box(S, x, 22, 120, 4, '89AB', { grad: false }); if (!dead) m.glows.push(['lamp', x - 10, 10, 140, 60, 'always']); }
    for (let i = 0; i < 4; i++) { const x = 20 + i * 104; box(S, x, 40, 100, 150, '0TUVI'); rect(S, x + 4, 44, 92, 142, dead ? '1' : 'V'); for (let s = 0; s < 4; s++) { hl(S, x + 4, 76 + s * 34, 92, '7'); for (let k = 0; k < 13; k++) if (hash(k, s, i * 9) > empty) box(S, x + 7 + k * 7, 52 + s * 34, 5, 22, ['1TUV', '1ijk', '6AB', '1def', '1nop'][(k + s + i) % 5], { grad: false }); } vl(S, x + 50, 44, 142, 'I'); if (!dead) m.glows.push(['fridge', x, 40, 100, 150, 'always']); }
    box(S, 450, 60, 80, 150, 'QTUV'); K.sign(S, 456, 70, 68, 14, '6AB', 'r', 'STAFF'); rect(S, 518, 140, 4, 10, 'P');
    rect(S, 0, fy, 640, 110, '8'); for (let y = fy; y < 360; y += 16) hl(S, 0, y, 640, '7'); for (let y = fy; y < 360; y += 16) for (let x = ((y - fy) / 16 & 1) * 16; x < 640; x += 32) { vl(S, x, y, 16, '7'); dfill(S, x + 1, y + 1, 15, 15, '8', '9', .5); } K.vshade(S, 0, fy + 40, 640, 70, 1.4);
    box(S, 0, fy - 10, 640, 11, 'QTUV', { grad: false });
    for (const [x, y, w, h] of [[30, 250, 180, 70], [230, 262, 180, 80]]) { box(S, x, y - h, w, h, '56789'); for (let s = 0; s < 3; s++) { const sy = y - h + 6 + s * R(h / 3); hl(S, x + 2, sy + R(h / 3) - 3, w - 4, '6'); for (let k = 0; k < (w - 8) / 7; k++) if (hash(k, s, x) > empty) { box(S, x + 5 + k * 7, sy + 2, 6, R(h / 3) - 7, ['1ijk', '1nop', '1TUV', '1def', '6AB'][(k * 3 + s) % 5], { grad: false }); } } ground(S, x, y + 1, w, 3); }
    box(S, 440, 236, 200, 70, 'lmnop'); inset(S, 450, 248, 180, 48, 'lmno'); box(S, 440, 228, 200, 10, '789A', { grad: false }); box(S, 520, 196, 44, 32, '0123'); rect(S, 526, 202, 32, 10, 'e'); text(S, 528, 204, '24H', '0'); ground(S, 440, 307, 200, 3);
    if (d >= 2 || cd() >= 5) { for (let i = 0; i < 6; i++) box(S, R(40 + hash(i, 1, 5) * 560), 320 + R(hash(i, 2, 5) * 30), 8, 5, ['1ijk', '1nop', '6AB'][i % 3], { grad: false }); for (let i = 0; i < 5; i++) K.crack(S, R(60 + hash(i, 3, 5) * 520), 30, 40, i); }
  },
  hot: () => [{ id: 'register', x: 440, y: 196, w: 200, h: 110 }, { id: 'shelf1', x: 30, y: 180, w: 180, h: 70 }, { id: 'shelf2', x: 230, y: 182, w: 180, h: 80 }, { id: 'fridgecase', x: 20, y: 40, w: 416, h: 150 }, { id: 'backroom', x: 450, y: 60, w: 80, h: 150 }],
  slots: [{ npc: 'park', x: 590, y: 240, h: 106, dir: 'down' }],
  nav: { down: { to: 'market', label: 'Market Street' } },
};

/* ---------------- the alley ---------------- */
V.alley = {
  scene: 'alley', sky: true, hy: 120, key: () => (G.story.doorVisible() ? 'd' : '') + (G.state.meadow.gone ? 'g' : ''),
  build(S, d, m) {
    K.sky(S, 120);
    // end wall (where the door appears), side walls as tall brick slabs with pipes, ground of wet asphalt
    wall(S, 150, 40, 340, 230, 'ghijk', 'brick', 91); box(S, 146, 36, 348, 6, '1234', { grad: false });
    if (G.state.meadow.gone) { wall(S, 272, 140, 96, 128, 'hijkH', 'brick', 92); }
    for (const [x, w] of [[0, 150], [490, 150]]) { wall(S, x, 0, w, 280, 'ghij' + 'k', 'brick', x + 93); shade(S, x, 0, w, 280, -1, .5); vl(S, x === 0 ? 149 : 490, 0, 280, '0'); }
    box(S, 120, 0, 10, 280, '2345', { grad: false }); for (let y = 30; y < 280; y += 50) box(S, 116, y, 18, 5, '1234', { grad: false });
    box(S, 520, 80, 70, 46, '5789'); for (let k = 0; k < 6; k++) hl(S, 526, 88 + k * 6, 46, '6'); ell(S, 576, 103, 10, 10, '5'); box(S, 540, 180, 60, 40, '5789'); ell(S, 570, 200, 12, 12, '5');
    for (let k = 0; k < 7; k++) hl(S, 500, 150 + k * 4, 120, '1'); vl(S, 500, 150, 26, '1'); vl(S, 618, 150, 26, '1');
    K.wire(S, [0, 40], [640, 60], 30, '0'); K.wire(S, [0, 70], [640, 50], 24, '0');
    rect(S, 0, 268, 640, 92, '2'); dfill(S, 0, 268, 640, 92, '2', '1', .2); for (let k = 0; k < 600; k++) px(S, hash(k, 1, 9) * 640, 268 + hash(k, 2, 9) * 92, hash(k, 3, 9) < .5 ? '3' : '1');
    for (const [x, y, w] of [[200, 300, 120], [430, 330, 90], [60, 340, 70]]) { ell(S, x, y, w >> 1, 5, 'R'); ell(S, x - 6, y - 1, (w >> 1) - 14, 2, 'T'); m.water.push([x - (w >> 1) + 6, y - 2, w - 12, 4]); }
    box(S, 40, 196, 120, 80, 'abcde'); box(S, 34, 188, 132, 12, 'abcd', { grad: false }); for (let x = 50; x < 150; x += 16) vl(S, x, 204, 64, 'b'); ground(S, 40, 277, 122, 3);
    for (const [x, y] of [[480, 290], [540, 300]]) { rbox(S, x, y - 30, 44, 30, '0123', 8); hl(S, x + 10, y - 26, 14, '3'); }
    const lx = 470, ly = 120; box(S, lx - 16, ly, 18, 6, '1234', { grad: false }); rect(S, lx - 14, ly + 6, 14, 2, 'J'); m.leds.push([lx - 8, ly + 7, 'J', 1], [lx - 12, ly + 7, 'J', 1]); m.glows.push(['lamp', lx - 50, ly, 80, 90, 'always']);
    m.vines.push([150, 40, 30, 1.2, 1, 3], [168, 40, 20, 1, 2.2, 2], [470, 40, 34, 1.2, 4, 3], [452, 40, 16, 1, 5.1, 2], [6, 0, 50, 1.4, 2.6, 3], [620, 0, 60, 1.5, 3.3, 3]);
    if (G.story.doorVisible()) { box(S, 276, 134, 88, 136, 'xyzY'); box(S, 284, 142, 72, 128, 'xyzYD'); inset(S, 292, 152, 56, 48, 'xyzY'); inset(S, 292, 208, 56, 54, 'xyzY'); ell(S, 344, 208, 3, 3, 'P'); for (let i = 0; i < 24; i++) px(S, 284 + hash(i, 1, 3) * 72, 266 + hash(i, 2, 3) * 4, 'fkBE'[i % 4]); m.glows.push(['door', 240, 110, 160, 180, 'always']); }
    if (d >= 2) K.corpse(S, 380, 316, 2, { seed: 1601 });
    m.motes.push([150, 40, 340, 230, 10]);
  },
  hot: () => [{ id: 'dumpster', x: 34, y: 188, w: 132, h: 90 }, { id: 'mdoor', x: 276, y: 134, w: 88, h: 136, when: () => G.story.doorVisible() }],
  nav: { down: { to: 'market', label: 'Market Street' } },
};
})();
