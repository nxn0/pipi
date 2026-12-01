/* scene module: the North Line road, the old station, the platform with the train, the carriage window */
(function () {
const K = PXK, { rect, hl, vl, px, box, rbox, inset, dfill, shade, ground, line, poly, ell, text, hash, win, wall, door } = K, R = Math.round, V = G.V;
const F = k => G.state.flags[k];
function wasteland(S, m, d, o = {}) {
  const hz = o.hz || 200; K.sky(S, hz);
  K.range(S, hz, K.ridge(640, hz - 40, 14, o.seed || 101, [[160, 30, 70], [500, 40, 80]]), 'xyzY', { snow: hz - 38 });
  K.range(S, hz + 6, K.ridge(640, hz - 12, 6, (o.seed || 101) + 4), '1234');
  m.motes.push([0, 0, 640, 300, 16]); return hz;
}
V.station_road = {
  scene: 'station', sky: true, hy: 200, name: 'North Line road',
  build(S, d, m) {
    const D = Math.max(2, d), hz = wasteland(S, m, D);
    m.tufts.push(...K.grass(S, 0, hz + 6, 640, 360, { seed: 103, dmg: 2, tufts: 40, tall: 9 }).filter(t => Math.abs(t[0] - 320) > (60 + (t[1] - hz - 30) * 3) / 2 + 6));
    // rail line crossing, the station roof far ahead
    wall(S, 250, hz - 34, 140, 40, 'ghijk', 'brick', 5); box(S, 244, hz - 42, 152, 10, '1234', { grad: false }); ell(S, 320, hz - 50, 8, 8, '3'); ell(S, 320, hz - 50, 6, 6, '8');
    rect(S, 0, hz + 14, 640, 10, '3'); for (let x = 0; x < 640; x += 10) box(S, x, hz + 15, 6, 8, 'lmn', { grad: false }); hl(S, 0, hz + 16, 640, '7'); hl(S, 0, hz + 21, 640, '7');
    // the road straight ahead as a widening band (stair-stepped, clean)
    for (let j = 0; j < 130; j++) { const y = hz + 30 + j, w = 60 + j * 3; hl(S, 320 - (w >> 1), y, w, (j & 7) ? '3' : '2'); px(S, 320 - (w >> 1), y, '6'); px(S, 320 + (w >> 1) - 1, y, '6'); }
    for (let j = 6; j < 130; j += 14) box(S, 318, hz + 30 + j, 4, 6, 'nopP', { grad: false });
    for (let i = 0; i < 300; i++) { const y = hz + 34 + hash(i, 1, 9) * 126, x = 320 + (hash(i, 2, 9) - .5) * (60 + (y - hz - 30) * 3); vl(S, x, y - 3, 3 + R(hash(i, 3, 9) * 4), '5678'[i % 4]); }
    // broken fence across the road
    for (let x = 200; x < 440; x += 8) { if (x > 290 && x < 360) { line(S, x, 300, x + 14, 284, '5'); continue; } box(S, x, 270, 3, 32, '3456', { grad: false }); } box(S, 200, 278, 90, 3, '3456', { grad: false }); box(S, 360, 278, 80, 3, '3456', { grad: false });
    K.tree(S, 70, 300, 170, { seed: 105, dmg: D }); K.pine(S, 590, 304, 160, { dmg: d }); K.tree(S, 520, 230, 60, { dmg: 3 });
    K.car(S, 430, 330, 150, { burnt: true }); K.car(S, 80, 352, 140, { burnt: true });
    K.rubble(S, 230, 356, 120, 22, { seed: 106 });
    for (let i = 0; i < 4; i++) K.corpse(S, 260 + i * 46, 318 + (i & 1) * 18, 2, { seed: 1011 + i, sheet: i === 2 });
  },
  hot: () => [],
  nav: { up: { to: 'station_front', label: 'The station' }, down: { to: 'junction', label: 'Central Crossing' } },
};
V.station_front = {
  scene: 'station', sky: true, hy: 200, key: () => (F('vendSt') ? 'v' : ''),
  build(S, d, m) {
    const hz = wasteland(S, m, 3, { seed: 111 }); m.tufts.push(...K.grass(S, 0, hz + 6, 640, 270, { seed: 112, dmg: 2, tufts: 20 }));
    rect(S, 0, 270, 640, 90, '6'); for (let y = 274; y < 360; y += 10) hl(S, 0, y, 640, '5'); for (let y = 274; y < 360; y += 10) for (let x = ((y / 10 | 0) & 1) * 20; x < 640; x += 40) vl(S, x, y, 10, '5'); K.vshade(S, 0, 310, 640, 50, 1.2);
    // brick station: twin wings, clock gable, arched entrance, boarded windows
    wall(S, 60, 120, 520, 150, 'ghijk', 'brick', 31); K.cornice(S, 60, 114, 520, '2345');
    box(S, 50, 100, 540, 16, '1234'); for (let x = 54; x < 586; x += 8) box(S, x, 102, 6, 12, '2345', { grad: false });
    K.gable(S, 230, 52, 180, 48, '1234'); ell(S, 320, 82, 18, 18, '2'); ell(S, 320, 82, 15, 15, '8'); ell(S, 319, 81, 13, 13, '9'); line(S, 320, 82, 328, 76, '0'); line(S, 320, 82, 318, 70, '0'); line(S, 306, 72, 330, 94, '5');
    K.sign(S, 220, 126, 200, 18, '0abc', 'E', 'NORTH LINE STATION', { sc: 1 });
    for (let x = 84; x < 560; x += 64) { if (Math.abs(x + 20 - 320) < 70) continue; box(S, x, 160, 40, 70, '1234'); ell(S, x + 20, 160, 20, 10, '1'); rect(S, x + 3, 160, 34, 68, '0'); for (let k = 0; k < 4; k++) box(S, x - 2, 168 + k * 15, 44, 5, 'lmno', { grad: false }); }
    box(S, 270, 160, 100, 110, '1234'); ell(S, 320, 160, 50, 26, '1'); rect(S, 276, 160, 88, 110, '0'); ell(S, 320, 162, 44, 22, '0'); m.glows.push(['lamp', 270, 160, 100, 110, 'always']);
    for (const [x, y, l] of [[140, 130, 40], [470, 124, 50], [240, 210, 30], [520, 220, 36]]) K.crack(S, x, y, l, x);
    K.soot(S, 360, 160, 50, 40); K.soot(S, 556, 160, 60, 56);
    K.poly(S, [[520, 100], [590, 100], [590, 200], [556, 150]], (x, y) => K.skyAt(x, y)); K.line(S, 520, 100, 556, 150, '1', 2); K.line(S, 556, 150, 590, 200, '1', 2); K.rubble(S, 540, 272, 60, 18, { seed: 115 });
    m.vines.push([66, 120, 40, 1, 1, 3], [120, 120, 26, 1, 2, 2], [470, 120, 50, 1.2, 3, 3], [540, 120, 30, 1, 4, 2], [250, 146, 18, 1, 5, 2], [400, 146, 22, 1, 1.5, 3]);
    K.vending(S, 120, 330, 'rZkH', 2); if (!F('vendSt')) { box(S, 128, 296, 6, 8, '1TUV', { grad: false }); box(S, 138, 298, 6, 6, '1nop', { grad: false }); }
    for (const [lx, br] of [[210, false], [440, true]]) { const L = K.lamppost(S, lx, 330, 130, br); if (!br) { m.leds.push([L[0], L[1], 'O', 1], [L[0] + 2, L[1], 'O', 1]); m.glows.push(['lamp', L[0] - 26, L[1] - 6, 52, 70, 'always']); } }
    K.pine(S, 24, 330, 170, { dmg: 2 }); K.tree(S, 610, 330, 160, { dmg: 3 });
    K.car(S, 470, 356, 150, { burnt: true }); K.rubble(S, 0, 360, 160, 26, { seed: 114 });
    K.corpse(S, 330, 340, 2, { seed: 1121 }); if (d >= 3) K.corpse(S, 240, 354, 2, { seed: 1122, sheet: true });
  },
  hot: () => [{ id: 'vending_st', x: 120, y: 270, w: 30, h: 62 }, { id: 'arch', x: 276, y: 150, w: 88, h: 120, go: 'platform' }],
  nav: { up: { to: 'platform', label: 'Platform' }, down: { to: 'station_road', label: 'The road' } },
};
// the old train, side elevation; drawn every frame so it can pull out (dyn)
function train(S, ox) {
  const gy = 262, cars = [[ox - 560, 'g', 'carriage'], [ox - 280, 'g', 'door'], [ox, 'a', 'loco']];
  for (const [x, c, kind] of cars) {
    if (x > 660 || x + 270 < -20) continue;
    const m = c === 'a' ? '0abcd' : '0hijk';
    if (kind === 'loco') {
      box(S, x, gy - 140, 74, 120, m); rbox(S, x - 4, gy - 148, 82, 12, '01234', 4); win(S, x + 12, gy - 126, 22, 26, { fr: '1234', sill: false }); win(S, x + 42, gy - 126, 22, 26, { fr: '1234', sill: false });
      for (let j = 0; j < 62; j++) { const u = j / 61, c = u < .12 ? m[4] : u < .35 ? m[3] : u < .7 ? m[2] : u < .9 ? m[1] : m[0]; hl(S, x + 74, gy - 92 + j, 170, (u > .3 && u < .4 && K.chk(x + j, j)) ? m[3] : c); }
      hl(S, x + 74, gy - 93, 170, '0'); hl(S, x + 74, gy - 30, 170, '0'); for (const bx of [110, 160, 210]) { vl(S, x + bx, gy - 92, 62, 'p'); vl(S, x + bx + 1, gy - 92, 62, 'n'); }
      rbox(S, x + 236, gy - 96, 14, 70, '01234', 4); ell(S, x + 243, gy - 62, 5, 5, 'O'); px(S, x + 241, gy - 64, 'W');
      box(S, x + 200, gy - 132, 18, 42, '01234'); rbox(S, x + 194, gy - 138, 30, 10, '01234', 3); rbox(S, x + 140, gy - 108, 26, 18, m, 6);
      K.poly(S, [[x + 244, gy - 26], [x + 266, gy - 6], [x + 244, gy - 6]], '2'); for (let k = 0; k < 4; k++) K.line(S, x + 246 + k * 4, gy - 22 + k * 3, x + 246 + k * 4, gy - 7, '4');
    }
    else { box(S, x, gy - 130, 270, 110, m); box(S, x - 4, gy - 136, 278, 10, '1234', { grad: false }); for (let k = 0; k < 7; k++) { const wx = x + 14 + k * 36; if (kind === 'door' && k === 3) { box(S, wx, gy - 112, 28, 90, '0OPO'); continue; } box(S, wx, gy - 112, 26, 34, '0OPO', { grad: false }); hl(S, wx + 2, gy - 108, 22, 'O'); } hl(S, x + 2, gy - 66, 266, 'P'); }
    rect(S, x, gy - 20, 270, 8, '1'); if (kind === 'loco') rect(S, x + 74, gy - 30, 176, 10, '1'); for (const wx of [x + 34, x + 74, x + 196, x + 236]) { ell(S, wx, gy - 10, 14, 14, '0'); ell(S, wx, gy - 10, 10, 10, '3'); ell(S, wx, gy - 10, 4, 4, '6'); }
    box(S, x + 270, gy - 50, 10, 6, '1234', { grad: false });
  }
}
V.platform = {
  scene: 'station', sky: true, hy: 160,
  build(S, d, m) {
    const hz = wasteland(S, m, 3, { seed: 121, hz: 160 });
    rect(S, 0, 252, 640, 20, '2'); for (let x = 0; x < 640; x += 10) box(S, x, 254, 6, 12, 'lmn', { grad: false }); hl(S, 0, 256, 640, '8'); hl(S, 0, 264, 640, '8');
    rect(S, 0, 272, 640, 88, '6'); box(S, -2, 272, 644, 8, 'oPOP', { grad: false }); for (let x = 0; x < 640; x += 16) rect(S, x, 274, 8, 4, '0'); for (let y = 290; y < 360; y += 12) hl(S, 0, y, 640, '5'); for (let y = 290; y < 360; y += 12) for (let x = ((y / 12 | 0) & 1) * 24; x < 640; x += 48) vl(S, x, y, 12, '5'); K.vshade(S, 0, 320, 640, 40, 1.2);
    // canopy overhead with pillars
    box(S, -4, 0, 648, 24, '1234'); for (let x = 0; x < 640; x += 12) vl(S, x, 4, 16, '3'); for (const x of [60, 300, 560]) { box(S, x, 24, 12, 250, '1345'); box(S, x - 6, 24, 24, 8, '1345', { grad: false }); }
    for (const [x, y] of [[180, 24], [440, 24]]) { box(S, x - 14, y, 28, 6, '1234', { grad: false }); rect(S, x - 10, y + 6, 20, 2, 'J'); m.leds.push([x - 6, y + 7, 'J', 1], [x + 4, y + 7, 'J', 1]); m.glows.push(['lamp', x - 40, y, 80, 90, 'always']); }
    K.bench(S, 100, 330, 90); box(S, 360, 296, 70, 40, '0abc'); hl(S, 366, 304, 58, 'E'); hl(S, 366, 312, 42, 'E'); hl(S, 366, 320, 50, 'E'); box(S, 392, 336, 6, 24, '2345', { grad: false });
    K.corpse(S, 520, 344, 2, { seed: 1211, sheet: true }); K.rubble(S, 0, 360, 90, 18, { seed: 122 });
    m.glows.push(['win', 0, 120, 640, 140, 'always']);
  },
  dyn(S) { train(S, R(370 + (G.story.trainZ || 0))); for (const x of [60, 300, 560]) { box(S, x, 24, 12, 248, '1345'); box(S, x - 6, 24, 24, 8, '1345', { grad: false }); } },
  hot: () => [{ id: 'board', x: 140, y: 140, w: 120, h: 130, when: () => !G.state.ending }, { id: 'timetable', x: 360, y: 296, w: 70, h: 40 }, { id: 'bench_st', x: 96, y: 310, w: 98, h: 26 }],
  slots: [{ npc: 'mochi', x: 160, y: 318, k: 3 }],
  nav: { down: { to: 'station_front', label: 'Station hall' } },
};
// carriage window: far ridge + broken skyline scroll past (parallax)
let strips = null;
function makeStrips() {
  const far = K.surface(1280, 120), mid = K.surface(1280, 100); far.buf.fill(255); mid.buf.fill(255);
  const rg = K.ridge(1280, 50, 18, 7, [[300, 30, 120], [900, 40, 140]]); for (let x = 0; x < 1280; x++) for (let y = R(rg[x]); y < 120; y++) far.put(x, y, y < rg[x] + 3 ? 'z' : y < rg[x] + 20 ? 'y' : 'x');
  let x = 0; while (x < 1280) { const w = 20 + R(hash(x, 1, 9) * 50), h = 16 + R(hash(x, 2, 9) * 70), hb = hash(x, 3, 9) < .6 ? R(h * (.3 + hash(x, 4, 9) * .4)) : h; rect(mid, x, 100 - hb, w, hb, '0'); for (let i = 0; i < w; i += 3) if (hash(x + i, 5, 9) < .4) { mid.buf[(100 - hb) * 1280 + x + i] = 255; mid.buf[(101 - hb) * 1280 + x + i] = 255; } if (hash(x, 6, 9) < .3) for (let k = 0; k < 4; k++) rect(mid, x + hash(x, k, 7) * w, 100 - hb + 4 + hash(k, x, 7) * hb * .5, 2, 2, 'P'); x += w + R(hash(x, 7, 9) * 16); }
  strips = { far, mid, x: 0 };
}
V.train_window = {
  scene: 'train', sky: true, hy: 220,
  build(S, d, m) {
    K.sky(S, 230);
    for (let y = 0; y < 360; y++) for (let x = 0; x < 640; x++) if (!(x >= 72 && x < 568 && y >= 52 && y < 224)) S.put(x, y, (y % 6) ? '3' : '4');
    box(S, 64, 44, 512, 10, 'lmno', { grad: false }); box(S, 64, 222, 512, 12, 'lmnop', { grad: false }); box(S, 64, 44, 10, 190, 'lmno', { grad: false }); box(S, 566, 44, 10, 190, 'lmno', { grad: false }); box(S, 314, 52, 10, 172, 'lmno', { grad: false });
    box(S, 0, 8, 640, 12, '2345', { grad: false }); for (let x = 8; x < 640; x += 20) vl(S, x, 20, 16, '5');
    for (const x0 of [0, 340]) { rbox(S, x0, 246, 300, 120, 'abcde', 8, { tex: .1 }); for (let x = x0 + 12; x < x0 + 290; x += 12) vl(S, x, 256, 100, 'c'); rbox(S, x0, 240, 300, 18, 'bcdef', 6); }
    for (const x of [120, 470]) { box(S, x, 30, 20, 8, 'oPO', { grad: false }); m.glows.push(['lamp', x - 40, 30, 100, 120, 'always']); }
  },
  dyn(S, t) {
    if (!strips) makeStrips();
    const tm = G.story.trainMoving, sp = tm ? tm.speed : 0; strips.x += sp * 5;
    const blit = (src, sx0, oy, h) => { for (let y = 0; y < h; y++) for (let x = 72; x < 568; x++) { const v = src.buf[y * 1280 + ((((x + sx0) % 1280) + 1280) % 1280)], Y = oy + y; if (v !== 255 && Y >= 52 && Y < 224) S.put(x, Y, K.KEYS[v]); } };
    blit(strips.far, R(strips.x * .15), 80, 120); blit(strips.mid, R(strips.x * .6), 124, 100);
    const gx = R(strips.x * 1.6); for (let y = 204; y < 224; y++) for (let x = 72; x < 568; x++) { const u = x + gx * (1 + (y - 204) / 20), c = y < 206 ? '3' : (hash((u >> 3) & 255, y >> 2, 4) < .3 ? '1' : K.chk(x, y) ? '2' : '3'); S.put(x, y, c); }
    for (let k = 0; k < 4; k++) { const px2 = ((k * 180 - strips.x * 3) % 720 + 720) % 720 - 40; rect(S, R(px2), 52, 5, 172, '0'); rect(S, R(px2) - 8, 70, 21, 3, '0'); }
    box(S, 314, 52, 10, 172, 'lmno', { grad: false });
    if (F('mochiBoard')) PXP.cat(S, 470, 252, 4, t);
    if (G.inv.has('photo')) { box(S, 120, 270, 40, 30, '6AB'); rect(S, 124, 274, 32, 18, 'u'); rect(S, 124, 286, 32, 6, 'e'); for (let k = 0; k < 4; k++) rect(S, 128 + k * 7, 280, 3, 8, ['2', 'k', 'T', 'P'][k]); }
  },
  hot: () => [], nav: {},
};
for (const id in V) V[id].id = id;
})();
