/* scene module: the North Line road, station, platform with the old train, and the carriage window */
(function () {
const K = PXK, { rect, hl, vl, line, poly, ell, bevel, speck, text, hash } = K, R = Math.round, V = G.V;
const F = k => G.state.flags[k];
V.station_road = {
  scene: 'station', cam: { hy: 90 }, name: 'North Line road', sky: true,
  build(S, d, m) {
    const D = Math.max(2, d); K.backdrop(S, { seed: 101, peaks: [[80, 30, 80], [240, 36, 70]] }, D, m);
    K.road(S, { hw: 3.5, sw: 1.5, dmg: D });
    m.tufts.push(...K.grass(S, 0, 92, 120, 180, { seed: 103, dmg: 2, tufts: 16, tall: 7 }), ...K.grass(S, 200, 92, 320, 180, { seed: 104, dmg: 2, tufts: 16, tall: 7 }));
    for (let i = 0; i < 200; i++) { const y = 100 + hash(i, 1, 9) * 80, x = 160 + (hash(i, 2, 9) - .5) * (y - 90) * 1.6; vl(S, x, y - 2, 2 + R(hash(i, 3, 9) * 3), '567'[i % 3]); }
    K.wall(S, 128, 70, 64, 20, { ks: ['h', 'i', '6', '7'], brick: true }); bevel(S, 124, 66, 72, 5, '2', '0', '3'); ell(S, 160, 64, 4, 4, '8');
    for (let x = 0; x < 320; x += 3) hl(S, x, 96, 2, 'l'); hl(S, 0, 95, 320, '7'); hl(S, 0, 98, 320, '7');
    for (let X = -3.4; X < 3.4; X += .5) { const [x, y] = K.pr(X, 0, 9), s = K.scl(9); if (Math.abs(X) < 1.6) line(S, x, y, x + s * .8, y - s * .6, '5'); else vl(S, R(x), R(y - 2 * s), R(2 * s), '5'); }
    K.tree(S, 40, 120, 60, { seed: 105, dmg: D }); K.pine(S, 280, 122, 60, { dmg: d }); K.tree(S, 250, 104, 30, { dmg: 3 });
    K.car(S, 210, 140, 60, { burnt: true }); K.carRear(S, 120, 122, 26, { burnt: true }); K.rubble(S, 20, 170, 70, 12, { seed: 106 });
    K.bodies(S, [[-1.5, 7], [2, 11], [-2.5, 15], [1, 20]], D, 1011);
  },
  hot: () => [],
  nav: { up: { to: 'station_front', label: 'The station' }, down: { to: 'junction', label: 'Central Crossing' } },
};
V.station_front = {
  scene: 'station', cam: { hy: 96 }, sky: true, key: () => (F('vendSt') ? 'v' : ''),
  build(S, d, m) {
    K.backdrop(S, { hy: 96, seed: 111 }, 3, m);
    rect(S, 0, 128, 320, 52, '6'); for (let y = 130; y < 180; y += 3 + R((y - 128) / 8)) hl(S, 0, y, 320, '5');
    K.wall(S, 30, 58, 260, 70, { ks: ['h', 'i', '6', '7'], brick: true, moss: true });
    bevel(S, 26, 46, 268, 14, '2', '0', '3'); for (let x = 28; x < 292; x += 5) rect(S, x, 47, 3, 12, '3');
    poly(S, [[110, 46], [160, 30], [210, 46]], '3'); ell(S, 160, 40, 7, 7, '1'); ell(S, 160, 40, 6, 6, '8'); line(S, 160, 40, 163, 37, '0'); line(S, 160, 40, 159, 35, '0');
    bevel(S, 108, 62, 104, 9, 'b', 'a', 'c'); text(S, 118, 64, 'NORTH LINE STATION', 'f');
    for (let x = 44; x < 280; x += 34) { if (Math.abs(x + 9 - 160) < 30) continue; rect(S, x, 80, 18, 34, '0'); ell(S, x + 9, 80, 9, 6, '0'); for (let k = 0; k < 3; k++) { line(S, x - 1, 86 + k * 9, x + 19, 88 + k * 9, '6'); line(S, x - 1, 87 + k * 9, x + 19, 89 + k * 9, '4'); } }
    rect(S, 140, 78, 40, 50, '0'); ell(S, 160, 78, 20, 10, '0'); vl(S, 138, 74, 54, '4'); vl(S, 180, 74, 54, '4');
    m.vines.push([36, 60, 18, 1, 1, 3], [70, 60, 12, 1, 2, 2], [230, 60, 22, 1.2, 3, 3], [268, 60, 14, 1, 4, 2], [120, 72, 9, 1, 5, 2]);
    for (const f of K.ruin(S, (u, v) => [K.lerp(30, 290, u), K.lerp(128, 58, v)], Math.max(2, d), { seed: 113, floors: 2 })) m.fires.push(f);
    m.glows.push(['lamp', 140, 90, 40, 38, 'always']);
    bevel(S, 52, 110, 22, 38, 'Y', '0', 'Z'); rect(S, 54, 114, 18, 16, '0'); if (!F('vendSt')) { line(S, 55, 115, 70, 128, 'U'); rect(S, 58, 124, 4, 5, 'T'); rect(S, 64, 125, 4, 4, 'o'); } rect(S, 56, 134, 14, 4, '1');
    const L = K.lamp(S, 100, 150, 44); m.leds.push([L[0], L[1], 'p', 1], [L[0] + 1, L[1], 'p', 1]); m.glows.push(['lamp', L[0] - 8, L[1], 16, 30, 'always']); K.lamp(S, 220, 150, 44, true);
    K.pine(S, 10, 160, 70, { dmg: 2 }); K.tree(S, 300, 160, 66, { dmg: 3 });
    K.car(S, 230, 172, 70, { burnt: true }); K.rubble(S, 0, 178, 90, 14, { seed: 114 });
    K.corpse(S, 170, 166, 2, { seed: 1121 }); if (d >= 3) K.corpse(S, 110, 176, 2, { seed: 1122, sheet: true });
  },
  hot: () => [{ id: 'vending_st', x: 50, y: 108, w: 26, h: 42 }, { id: 'arch', x: 138, y: 74, w: 44, h: 54, go: 'platform' }],
  nav: { up: { to: 'platform', label: 'Platform' }, down: { to: 'station_road', label: 'The road' } },
};
// the train is drawn every frame so it can pull away
const tp = (x, y, z) => [160 + x * 150 / z, 84 + (1.6 - y) * 150 / z];
function train(S, z0) {
  const X = 2.2, wv = 2.6, hgt = 3.6;
  for (const [za, zb, ks, kind] of [[z0 + 30, z0 + 44, ['a', 'b', 'c', 'd'], 'loco'], [z0 + 15, z0 + 29, ['g', 'h', 'i', 'j']], [z0, z0 + 14, ['g', 'h', 'i', 'j'], 'door']]) {
    if (zb < 1.5) continue; const zA = Math.max(za, 1.6);
    poly(S, [tp(X, 0, zA), tp(X, 0, zb), tp(X, hgt, zb), tp(X, hgt, zA)], ks[1]);
    const f0 = tp(X, 0, zA), f1 = tp(X + wv, hgt, zA); bevel(S, f0[0], f1[1], f1[0] - f0[0], f0[1] - f1[1], ks[2], '0', ks[3], ks[0]);
    for (let k = 0; k < 6; k++) { const a = K.lerp(zA, zb, (k + .2) / 6), b = K.lerp(zA, zb, (k + .75) / 6); if (a < 1.7) continue; poly(S, [tp(X, 1.7, a), tp(X, 1.7, b), tp(X, 2.8, b), tp(X, 2.8, a)], kind === 'loco' ? '0' : 'o'); }
    const l0 = tp(X, 1.2, zA), l1 = tp(X, 1.2, zb); line(S, l0[0], l0[1], l1[0], l1[1], 'o');
    const r0 = tp(X, hgt, zA), r1 = tp(X, hgt, zb); line(S, r0[0], r0[1], r1[0], r1[1], ks[3]);
    if (kind === 'door') poly(S, [tp(X, .3, zA + 5), tp(X, .3, zA + 7), tp(X, 2.9, zA + 7), tp(X, 2.9, zA + 5)], 'p');
    if (kind === 'loco') { const fx = tp(X + wv / 2, 1.6, zA); ell(S, R(fx[0]), R(fx[1]), 3, 3, 'p'); }
    for (let k = 0; k < 4; k++) { const w = tp(X + .2, 0, K.lerp(zA, zb, k / 3)), r = Math.max(1, R(30 * 6 / Math.max(90, w[1]))); ell(S, R(w[0]), R(w[1]) - 2, r, r, '0'); }
  }
}
V.platform = {
  scene: 'station', cam: { hy: 84 }, hy: 84, sky: true,
  build(S, d, m) {
    K.backdrop(S, { hy: 84, seed: 121, peaks: [[120, 30, 90]] }, 3, m);
    poly(S, [[0, 180], [0, 86], [154, 86], [150, 180]], '6'); for (let y = 88; y < 180; y += 2 + R((y - 86) / 10)) hl(S, 0, y, R(154 - (y - 86) * .04), '5');
    poly(S, [[150, 180], [154, 86], [157, 86], [170, 180]], 'o'); for (let y = 88; y < 180; y += 4) hl(S, 150 + R((180 - y) * .04), y, 4, '0');
    poly(S, [[170, 180], [157, 86], [320, 86], [320, 180]], '2');
    for (let k = 0; k < 30; k++) { const z = 2.4 * Math.pow(1.13, k), y = R(84 + 240 / z); if (y > 180) continue; rect(S, 172, y, 148, Math.max(1, R(6 / z)), 'l'); }
    for (const off of [.18, .42]) line(S, 164, 86, 164 + off * 900, 180 + off * 450, '7');
    poly(S, [[0, 0], [154, 70], [154, 74], [0, 30]], '2'); for (let k = 0; k < 12; k++) { const t = k / 12, x = t * 152; line(S, x, 30 * (1 - t) + 74 * t - 2, x, 0, '1'); }
    for (const z of [3, 5, 8, 13, 22]) { const x = R(160 - 6 * 150 / z * .6), yt = R(84 - 300 / z), yb = R(84 + 240 / z); bevel(S, x, yt, Math.max(2, R(12 / z)), yb - yt, '5', '2', '6'); }
    bevel(S, 40, 144, 50, 3, '6', '3', '7'); bevel(S, 40, 149, 50, 4, '5', '3', '6'); vl(S, 44, 153, 8, '2'); vl(S, 84, 153, 8, '2');
    bevel(S, 100, 100, 26, 16, 'b', 'a', 'c'); hl(S, 104, 104, 18, 'f'); hl(S, 104, 108, 12, 'f'); vl(S, 112, 116, 20, '3');
    for (const [x, y] of [[20, 40], [90, 64]]) { rect(S, x - 3, y, 6, 2, '1'); m.leds.push([x - 1, y + 2, 'V', 1], [x, y + 2, 'V', 1]); m.glows.push(['lamp', x - 10, y, 20, 30, 'always']); }
    K.corpse(S, 70, 172, 2, { seed: 1211, sheet: true }); K.rubble(S, 0, 178, 40, 10, { seed: 122 });
    m.glows.push(['win', 190, 90, 90, 60, 'always']);
  },
  dyn(S) { train(S, 3.2 + (G.story.trainZ || 0)); },
  hot: () => [{ id: 'board', x: 186, y: 90, w: 60, h: 80, when: () => !G.state.ending }, { id: 'timetable', x: 98, y: 98, w: 30, h: 20 }, { id: 'bench_st', x: 36, y: 140, w: 58, h: 24 }],
  slots: [{ npc: 'mochi', x: 66, y: 146, k: 2 }],
  nav: { down: { to: 'station_front', label: 'Station hall' } },
};
// carriage window: the far ridge and broken city scroll past (parallax layers drawn in dyn)
let strips = null;
function makeStrips() {
  const far = K.surface(640, 60), mid = K.surface(640, 50); far.buf.fill(255); mid.buf.fill(255);
  const sw = K.C; const keep = Object.assign({}, sw); K.cam({ hy: 50 });
  const rg = K.ridge(640, 24, 30, 30, 7, [[160, 18, 90], [480, 22, 100]]); for (let x = 0; x < 640; x++) for (let y = R(rg[x]); y < 60; y++) far.put(x, y, y < rg[x] + 2 ? 'h' : y < rg[x] + 10 ? 'g' : 'x');
  let x = 0; while (x < 640) { const w = 10 + R(hash(x, 1, 9) * 26), h = 8 + R(hash(x, 2, 9) * 34), hb = hash(x, 3, 9) < .6 ? R(h * (.3 + hash(x, 4, 9) * .4)) : h; rect(mid, x, 50 - hb, w, hb, '0'); for (let i = 0; i < w; i++) if (hash(x + i, 5, 9) < .3) mid.buf[(50 - hb) * 640 + x + i] = 255; if (hash(x, 6, 9) < .3) for (let k = 0; k < 3; k++) mid.put(x + hash(x, k, 7) * w, 50 - hb + 2 + hash(k, x, 7) * hb * .5, 'n'); x += w + R(hash(x, 7, 9) * 8); }
  Object.assign(K.C, keep);
  strips = { far, mid, x: 0 };
}
V.train_window = {
  scene: 'train', hy: 110, sky: true,
  build(S, d, m) {
    K.sky(S, 112); for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) if (!(x >= 36 && x < 284 && y >= 26 && y < 112)) S.put(x, y, (y & 3) ? '3' : '4');
    bevel(S, 32, 22, 256, 4, '6', '2', '7'); bevel(S, 32, 112, 256, 6, '6', '2', '7'); rect(S, 32, 22, 4, 96, '5'); rect(S, 284, 22, 4, 96, '5'); rect(S, 158, 26, 4, 86, '5');
    bevel(S, 0, 4, 320, 6, '4', '2', '5'); for (let x = 4; x < 320; x += 10) vl(S, x, 10, 8, '5');
    poly(S, [[0, 180], [0, 132], [20, 124], [140, 124], [150, 132], [150, 180]], 'b'); poly(S, [[170, 180], [170, 132], [180, 124], [300, 124], [320, 132], [320, 180]], 'b');
    for (let x = 6; x < 150; x += 6) vl(S, x, 128, 50, 'c'); for (let x = 176; x < 320; x += 6) vl(S, x, 128, 50, 'c'); hl(S, 0, 122, 150, 'd'); hl(S, 170, 122, 150, 'd');
    for (const x of [60, 236]) { bevel(S, x, 16, 10, 4, 'p', '4'); m.glows.push(['lamp', x - 20, 16, 50, 60, 'always']); }
  },
  dyn(S, t) {
    if (!strips) makeStrips();
    const tm = G.story.trainMoving, sp = tm ? tm.speed : 0; strips.x += sp * 2.5;
    const blit = (src, sx0, oy, h) => { for (let y = 0; y < h; y++) for (let x = 36; x < 284; x++) { const v = src.buf[y * 640 + ((((x + sx0) % 640) + 640) % 640)], Y = oy + y; if (v !== 255 && Y >= 26 && Y < 112) S.put(x, Y, K.KEYS[v]); } };
    blit(strips.far, R(strips.x * .15), 40, 60); blit(strips.mid, R(strips.x * .6), 62, 50);
    for (let k = 0; k < 4; k++) { const px = ((k * 90 - strips.x * 3) % 360 + 360) % 360 - 20; rect(S, R(px), 26, 3, 86, '0'); }
    rect(S, 158, 26, 4, 86, '5');
    if (F('mochiBoard')) { const P = (dx, dy, w, h, ch) => rect(S, 240 + dx * 3, 136 + dy * 3, w * 3, h * 3, ch); P(-5, -2, 9, 4, '9'); P(-4, -2, 3, 2, 'o'); P(3, -4, 5, 3, '9'); P(3, -5, 1, 1, '9'); P(7, -5, 1, 1, '9'); P(4, -3, 1, 1, '0'); P(6, -3, 1, 1, '0'); }
    if (G.inv.has('photo')) { bevel(S, 60, 140, 20, 15, '9', '5'); rect(S, 62, 142, 16, 9, 'u'); rect(S, 62, 148, 16, 3, 'd'); }
  },
  hot: () => [], nav: {},
};
for (const id in V) V[id].id = id;
})();
