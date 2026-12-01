/* scene module: Central Crossing, Old Bridge, Market Street, Mart 24, the alley */
(function () {
const K = PXK, { rect, hl, vl, line, poly, ell, bevel, speck, dith, text, hash } = K, R = Math.round, V = G.V;
const F = k => G.state.flags[k], cd = () => G.state.chapterDay;
const STONE = [['4', '6', '7', '8'], ['R', 'T', 'U', 'V'], ['5', '6', '7', '9'], ['x', 'y', 'z', '8'], ['3', '5', '6', '7'], ['h', 'i', '7', '8']];

V.junction = {
  scene: 'city', cam: { hy: 88, f: 140 }, sky: true, key: () => (F('dadLost') && cd() >= 5 ? 'd' : '') + (G.story.northOpen() ? 'n' : ''),
  build(S, d, m) {
    K.backdrop(S, { seed: 61, hills: false, peaks: [[160, 20, 100]] }, d, m);
    let x = 0; while (x < 320) { const w = 10 + R(hash(x, 1, 62) * 16), h = 18 + R(hash(x, 2, 62) * 34) + (hash(x, 3, 62) < .5 ? 20 : 0), ruined = d >= 2 && hash(x, 4, 62) < .2 + d * .15, hb = ruined ? R(h * .5) : h; K.wall(S, x, K.C.hy + 2 - hb, w, hb, { ks: ['x', 'y', 'z', '8'], win: [Math.max(1, w / 3 | 0), Math.max(1, hb / 4 | 0), 1, 1], wf: () => ({ nomull: true }) }); x += w + 1; }
    K.road(S, { hw: 7, sw: 3, dmg: d, zf: 200 });
    K.gquad(S, -80, 80, 26, 42, '4');
    for (let X = -6.5; X < 7; X += 1.2) { K.gquad(S, X, X + .6, 23, 25.5, '8'); K.gquad(S, X, X + .6, 42.5, 45, '8'); }
    for (let z = 27; z < 41; z += 1.6) { K.gquad(S, -10.5, -8.5, z, z + .8, '8'); K.gquad(S, 8.5, 10.5, z, z + .8, '8'); }
    for (let i = 4; i >= 0; i--) for (const side of [-1, 1]) K.side(S, side, 10, 44 + i * 16, 58 + i * 16, 14 + ((i * 7 + side * 3 + 11) % 5) * 5, { ks: STONE[(i + (side > 0 ? 2 : 0)) % 6], front: i === 0, dep: 12, bay: 3.2 }, d, m);
    for (const side of [-1, 1]) { const a = K.pr(side * 12, 0, 42), b = K.pr(side * 40, 22, 42), x0 = R(Math.min(a[0], b[0])); K.wall(S, x0, R(b[1]), R(Math.abs(b[0] - a[0])), R(a[1] - b[1]), { ks: side < 0 ? STONE[1] : STONE[5], floors: 6, win: [6, 6, 4, 3], wf: (i, j) => ({ broken: d >= 2 && hash(i, j, side + 9) < .3 + d * .1, nomull: true }) }); }
    K.side(S, -1, 10, 6, 24, 20, { ks: STONE[0], shop: true, aw: ['c', 'd'], sign: 'PHARMACY', sbg: 'b', bay: 3, big: true }, d, m);
    K.side(S, 1, 10, 6, 24, 26, { ks: STONE[2], shop: true, aw: ['T', 'U'], sign: 'CAFE', sbg: '3', bay: 3, big: true }, d, m);
    for (const [X, Z] of [[-8, 24], [8, 24], [-8, 42], [8, 42]]) { const [x, y] = K.pr(X, 0, Z), hh = R(3.2 * K.scl(Z)); vl(S, R(x), R(y) - hh, hh, '2'); bevel(S, R(x) - 2, R(y) - hh - 9, 5, 10, '1', '0'); m.leds.push([R(x), R(y) - hh - 7, d >= 2 ? 'o' : 'Z', d >= 2 ? 1 : 0], [R(x), R(y) - hh - 4, '3', 0], [R(x), R(y) - hh - 1, d >= 2 ? '1' : 'e', 0]); }
    K.street(S, { hw: 7, sw: 3, z0: 8, z1: 24, step: 7, poles: false }, d, m);
    const [bx, by] = K.pr(-11, 26, 56); bevel(S, R(bx) - 26, R(by) - 4, 40, 18, '1', '0'); if (d < 3) { K.bands(S, R(bx) - 25, R(by) - 3, 38, 16, ['n', 'o', 'p']); text(S, R(bx) - 20, R(by) + 2, 'SUMMER', '9'); m.glows.push(['neon', R(bx) - 26, R(by) - 4, 40, 18, 'night']); } else line(S, bx - 25, by - 3, bx + 12, by + 13, '3');
    const [sx, sy] = K.pr(8.8, 0, 12); vl(S, R(sx) + 6, R(sy) - 40, 40, '3'); bevel(S, R(sx) - 4, R(sy) - 42, 30, 3, 'R', 'Q'); bevel(S, R(sx), R(sy) - 34, 18, 14, '9', '4'); text(S, R(sx) + 4, R(sy) - 30, '12', 'R');
    const [vx, vy] = K.pr(-8.6, 0, 9.5); bevel(S, R(vx) - 10, R(vy) - 30, 18, 30, d >= 2 ? '2' : 'n', '0', d >= 2 ? '3' : 'o'); rect(S, R(vx) - 8, R(vy) - 27, 14, 12, d >= 2 ? '0' : 'V'); if (d < 2) m.glows.push(['fridge', R(vx) - 10, R(vy) - 30, 18, 18, 'always']);
    const ns = K.scl(70);
    for (let X = -7; X < 7; X += .6) { const [px, py] = K.pr(X, 0, 70); if (!G.story.northOpen() || Math.abs(X) > 3) vl(S, R(px), R(py - 2.2 * ns), R(2.2 * ns), '5'); else line(S, px, py, px + 2, py - ns, '5'); }
    if (!G.story.northOpen()) { const [nx, ny] = K.pr(0, 0, 70); bevel(S, R(nx) - 6, R(ny - 2 * ns) - 1, 12, 5, 'o', '1'); }
    if (d < 2) { K.carRear(S, 120, 128, 34, { ks: ['6', '7', '8', '9'] }); K.carRear(S, 182, 118, 22, { ks: ['0', '2', '3', '4'] }); }
    else { K.carRear(S, 112, 132, 36, { burnt: d >= 3, ks: ['6', '7', '8', '9'] }); K.car(S, 220, 102, 30, { burnt: true }); K.rubble(S, 30, 170, 80, 16, { seed: 91, beam: true }); K.rubble(S, 240, 160, 70, 12, { seed: 92 }); }
    if (F('dadLost') && cd() >= 5) { K.car(S, 150, 104, 34, { ks: ['R', 'T', 'U', 'V'], dir: -1 }); poly(S, [[166, 90], [174, 86], [174, 96], [166, 98]], 'T'); }
    K.bodies(S, [[-2, 10], [4, 14], [-5, 18], [1, 30], [5.5, 8], [-4, 33], [3, 20]], d, 611);
  },
  hot: () => [{ id: 'pharmacy', x: 0, y: 70, w: 70, h: 80 }, { id: 'busstop_c', x: 226, y: 110, w: 40, h: 50 }, { id: 'vending_c', x: 72, y: 110, w: 24, h: 34 }, { id: 'dadcar', x: 146, y: 86, w: 46, h: 22, when: () => F('dadLost') && cd() >= 5 }, { id: 'northgate', x: 120, y: 80, w: 80, h: 14 }],
  crowd: [{ y: 102, k: 0, h: 8, x0: 40, x1: 290 }, { y: 140, k: 1, x0: 0, x1: 320 }, { y: 170, k: 2, x0: 0, x1: 320 }],
  cars: [{ y: 99, len: 22, dir: 1, x0: -30, x1: 350, sp: 60 }, { y: 104, len: 24, dir: -1, x0: -30, x1: 350, sp: 60 }],
  slots: [{ npc: 'rescuer1', x: 250, y: 152, k: 2, dir: 'left' }],
  nav: { up: { to: 'station_road', label: 'North Line road' }, left: { to: 'market', label: 'Market Street' }, right: { to: 'bridge', label: 'Old Bridge' }, down: { to: 'res_park', label: 'Hillside' } },
};
V.bridge = {
  scene: 'bridge', cam: { hy: 84 }, hy: 84, sky: true,
  build(S, d, m) {
    K.sky(S, 98); K.mtn(S, 86, 52, 60, ['x', 'y', 'z', '9'], { seed: 71, snow: 58, rough: 28, peaks: [[60, 34, 70], [200, 44, 90], [290, 24, 60]] });
    let x = -4; while (x < 320) { const w = 8 + R(hash(x, 1, 72) * 14), h = 14 + R(hash(x, 2, 72) * 40) + (hash(x, 3, 72) < .25 ? 30 : 0), top = 98 - h;
      const ws = K.wall(S, x, top, w, h, { ks: ['x', 'y', 'z', 'z'], win: [Math.max(1, (w - 2) / 3 | 0), Math.max(1, h / 4 | 0), 1, 1], wf: () => ({ nomull: true }) });
      for (const [wx, wy] of ws) if (hash(wx, wy, 2) < .2) m.leds.push([wx, wy, 'G', 0]);
      if (d >= 2 && hash(x, 4, 72) < .2 + d * .17) for (const f of K.ruin(S, (u, v) => [K.lerp(x, x + w, u), K.lerp(98, top, v)], Math.min(4, d + 1), { seed: x + 3, floors: Math.max(2, h / 6 | 0) })) m.fires.push(f);
      x += w + 1 + R(hash(x, 5, 72) * 3); }
    K.bands(S, 0, 98, 320, 48, ['U', 'T', 'R', 'Q']);
    for (let y = 99; y < 146; y++) for (let xx = 0; xx < 320; xx++) { const src = 98 - (y - 98) - 1, k = S.key(xx, src); if (src > 50 && k && 'xyzG0'.includes(k) && K.chk(xx, y)) S.put(xx + R(Math.sin(y * .9) * 1.5), y, k === 'G' ? 'p' : 'y'); }
    m.water.push([0, 100, 320, 46]);
    m.tufts.push(...K.grass(S, 0, 146, 320, 156, { seed: 73, dmg: d, tufts: 10, tall: 3 }));
    for (let i = 0; i < 6; i++) K.tree(S, 20 + i * 56, 152, 26, { leaf: i & 1 ? 'spring' : 'rose', seed: 74 + i, dmg: d });
    poly(S, [[0, 160], [320, 140], [320, 180], [0, 180]], '5'); poly(S, [[0, 158], [320, 138], [320, 141], [0, 161]], '7');
    for (let k = 0; k <= 16; k++) { const t = k / 16, x0 = R(t * 320), y0 = R(158 - t * 20), hh = R(22 - t * 10); bevel(S, x0, y0 - hh, 2, hh, '4', '2'); }
    line(S, 0, 136, 320, 128, '4', 2); line(S, 0, 146, 320, 134, '3');
    for (const t of [.15, .55, .9]) { const x0 = R(t * 320), y0 = R(158 - t * 20), hh = R(54 - t * 20); vl(S, x0, y0 - hh, hh, '2'); hl(S, x0 - 6, y0 - hh, 8, '2'); if (d < 3) { S.put(x0 - 4, y0 - hh + 1, 'p'); m.glows.push(['lamp', x0 - 10, y0 - hh, 12, 16, 'night']); } }
    if (d >= 2) { K.rubble(S, 180, 170, 70, 10, { seed: 75 }); K.car(S, 40, 176, 60, { burnt: d >= 3, ks: ['R', 'T', 'U', 'V'] }); }
    if (d >= 3) poly(S, [[250, 141], [320, 137], [320, 150], [262, 152]], 'Q');
    if (d >= 2) for (let i = 0; i < d; i++) K.corpse(S, 110 + i * 52, 172 - i * 3, 2, { seed: 760 + i, sheet: i === 1 });
    m.motes.push([0, 20, 320, 120, 10]);
  },
  hot: () => [{ id: 'railing', x: 60, y: 118, w: 200, h: 30 }],
  crowd: [{ y: 168, k: 2, x0: 0, x1: 320 }],
  nav: { down: { to: 'junction', label: 'Central Crossing' } },
};
V.market = {
  scene: 'shops', cam: { hy: 92, f: 140 }, sky: true,
  build(S, d, m) {
    K.backdrop(S, { seed: 81, city: true, peaks: [[160, 26, 80]] }, d, m);
    K.road(S, { hw: 3, sw: 2.6, dmg: d, zf: 150, nodash: true });
    const shops = [['BAKERY', ['m', 'n'], 'l', STONE[2]], ['MART 24', ['T', 'U'], 'R', STONE[1]], ['FLOWERS', ['i', 'j'], 'b', STONE[5]], ['ARCADE', ['y', 'z'], 'x', STONE[3]], ['BOOKS', ['c', 'd'], '3', STONE[4]], ['TOYS', ['o', 'n'], 'Y', STONE[2]], ['LAUNDRY', ['U', 'V'], 'R', STONE[1]], ['NOODLES', ['n', 'o'], 'Y', STONE[0]]];
    const L = [[0, 5, 13], [4, 22, 32], [5, 32, 42], [7, 42, 54]], Rt = [[1, 5, 14], [2, 14, 23], [3, 23, 33], [6, 33, 44]];
    for (const side of [-1, 1]) for (const [i, z0, z1] of (side < 0 ? L : Rt).slice().reverse()) { const s = shops[i]; K.side(S, side, 5.6, z0, z1, 9 + (i % 3) * 2.5, { ks: s[3], shop: true, aw: s[1], sign: s[0], sbg: s[2], bay: 3, front: z0 === 42 || z0 === 33 }, d, m); }
    const a0 = K.pr(-5.6, 0, 13), a1 = K.pr(-5.6, 0, 22), t0 = K.pr(-5.6, 12, 13), t1 = K.pr(-5.6, 12, 22);
    poly(S, [a0, a1, t1, t0], '0'); speck(S, R(a0[0]), R(t0[1]), R(a1[0] - a0[0]), R(a0[1] - t0[1]), '2', .04, 3);
    const al = K.pr(-5.6, 3.2, 17.5); rect(S, al[0] - 2, al[1], 4, 2, 'V'); m.leds.push([R(al[0]), R(al[1]) + 1, 'w', 1]); m.glows.push(['lamp', R(al[0]) - 6, R(al[1]), 12, 14, 'always']);
    for (const z of [10, 18, 28]) { const a = K.pr(-5.6, 6, z), b = K.pr(5.6, 6, z), sag = (b[0] - a[0]) * .08; K.wire(S, a, b, sag); if (d < 3) for (let k = 1; k < 10; k++) { const t = k / 10, x = R(K.lerp(a[0], b[0], t)), y = R(K.lerp(a[1], b[1], t) + Math.sin(t * Math.PI) * sag + 1); m.leds.push([x, y, 'p', 0]); } m.glows.push(['neon', R(a[0]), R(a[1]), R(b[0] - a[0]), R(sag) + 4, 'night']); }
    for (const [X, Z] of [[-4.2, 9], [4.2, 19], [-4.2, 28]]) { const [x, y] = K.pr(X, 0, Z), s = K.scl(Z); bevel(S, R(x - s * .6), R(y - s * .6), R(s * 1.2), R(s * .6), '4', '2', '5'); K.tree(S, R(x), R(y - s * .55), 4.5 * s, { leaf: Z === 19 ? 'rose' : 'green', seed: Z, dmg: d }); }
    const [vx, vy] = K.pr(4.6, 0, 7.5); bevel(S, R(vx) - 8, R(vy) - 34, 20, 34, d >= 2 ? '2' : 'c', '0', d >= 2 ? '3' : 'd'); rect(S, R(vx) - 6, R(vy) - 31, 16, 14, d >= 2 ? '0' : 'V'); if (d < 2) m.glows.push(['fridge', R(vx) - 8, R(vy) - 34, 20, 20, 'always']);
    if (d >= 2) { K.rubble(S, 200, 176, 90, 18, { seed: 83, beam: true }); K.carRear(S, 140, 130, 30, { burnt: d >= 3 }); }
    K.bodies(S, [[1.5, 8], [-2, 12], [2.4, 18], [-1, 26], [0, 6]], d, 811);
  },
  hot: () => [{ id: 'bakery', x: 0, y: 70, w: 64, h: 90 }, { id: 'alley_in', x: 68, y: 74, w: 34, h: 50, go: 'alley' }, { id: 'store_in', x: 244, y: 70, w: 76, h: 90, go: 'store' }, { id: 'florist', x: 204, y: 84, w: 36, h: 40 }, { id: 'arcade', x: 186, y: 88, w: 18, h: 26 }, { id: 'books', x: 104, y: 86, w: 22, h: 26 }, { id: 'vending_m', x: 228, y: 136, w: 24, h: 40 }],
  slots: [{ npc: 'baker', x: 44, y: 172, k: 2, dir: 'right' }],
  crowd: [{ y: 118, k: 1, x0: 110, x1: 210 }, { y: 150, k: 2, x0: 60, x1: 260 }],
  nav: { down: { to: 'junction', label: 'Central Crossing' }, left: { to: 'alley', label: 'Alley', check: true }, right: { to: 'store', label: 'Mart 24' } },
};
V.store = {
  scene: 'store', hy: 60,
  build(S, d, m) {
    const rm = K.room(S, { b: [60, 30, 260, 112], vy: 76, wall: ['6', '7', '8', '9'], floor: ['6', '7', '8', '9'], ftype: 'tile', pat: 'stripe', skirt: 'T' }), empty = cd() >= 6 ? .92 : cd() >= 5 ? .7 : cd() >= 4 ? .45 : 0, dead = cd() >= 6;
    for (const a of [.02, .3, .58]) { const f = K.rbox(S, rm, a, a + .26, 0, .72, 1, 1.15, ['7', '8', '9', '9']); rect(S, f[0] + 2, f[1] + 2, f[2] - 4, f[3] - 4, dead ? '1' : 'V'); for (let s = 0; s < 4; s++) for (let x = f[0] + 3; x < f[0] + f[2] - 3; x += 3) if (hash(x, s, a * 99) > empty) { rect(S, x, f[1] + 4 + R(s * f[3] / 4.4), 2, 6, 'TZ9do'[R(hash(s, x, 3) * 4)]); S.put(x, f[1] + 4 + R(s * f[3] / 4.4), '9'); } if (!dead) m.glows.push(['fridge', f[0], f[1], f[2], f[3], 'always']); }
    const bd = K.rwall(rm, .87, .98, 0, .7); bevel(S, bd[0], bd[1], bd[2], bd[3], 'T', 'R', 'U'); bevel(S, bd[0] + 1, bd[1] + 5, bd[2] - 2, 8, '9', '4'); text(S, bd[0] + 2, bd[1] + 7, 'STAFF', 'Y');
    for (const [a0, a1] of [[.06, .26], [.36, .56]]) for (let s = 2.4; s >= 1.4; s -= 1) { const sf = K.rbox(S, rm, a0, a1, 0, .5, s, s + .4, ['5', '7', '8', '9']); for (let k = 0; k < 3; k++) { const y = sf[1] + 2 + R(k * sf[3] / 3); hl(S, sf[0] + 1, y + R(sf[3] / 3) - 2, sf[2] - 2, '5'); for (let x = sf[0] + 2; x < sf[0] + sf[2] - 2; x += 3) if (hash(x, k, s * 9) > empty) { rect(S, x, y + 1, 2, R(sf[3] / 3) - 4, 'ZodTj9m'[R(hash(x, k, s) * 6)]); S.put(x, y + 1, '9'); } } }
    const ct = K.rbox(S, rm, .68, 1.05, 0, .32, 1.8, 2.3, WOODISH()); bevel(S, ct[0] + ct[2] * .5, ct[1] - 12, 16, 12, '2', '0', '3'); rect(S, ct[0] + ct[2] * .5 + 3, ct[1] - 9, 10, 4, 'e');
    const [lx, ly] = K.rp(rm, .5, 1, 1.5); bevel(S, lx - 20, ly, 40, 2, '9', '6'); if (!dead) m.glows.push(['lamp', R(lx) - 50, R(ly), 100, 40, 'always']);
    if (d >= 2 || cd() >= 5) K.indamage(S, rm, Math.max(1, d - 1), 151);
  },
  hot: () => [{ id: 'register', x: 220, y: 100, w: 100, h: 50 }, { id: 'shelf1', x: 40, y: 90, w: 70, h: 60 }, { id: 'shelf2', x: 120, y: 90, w: 60, h: 60 }, { id: 'fridgecase', x: 66, y: 34, w: 156, h: 54 }, { id: 'backroom', x: 232, y: 52, w: 26, h: 58 }],
  slots: [{ npc: 'park', x: 262, y: 118, k: 2, dir: 'left' }],
  nav: { down: { to: 'market', label: 'Market Street' } },
};
function WOODISH() { return ['3', '4', '5', '6']; }
V.alley = {
  scene: 'alley', hy: 70, sky: true, key: () => (G.story.doorVisible() ? 'd' : '') + (G.state.meadow.gone ? 'g' : ''),
  build(S, d, m) {
    K.sky(S, 60);
    const rm = K.room(S, { b: [130, 36, 190, 112], vy: 76, wall: ['g', 'h', 'h', 'i'], floor: ['1', '2', '3', '4'], ftype: 'tile', pat: 'brick', skirt: '2' });
    K.cutPoly(S, [K.rp(rm, 0, 1, 14), K.rp(rm, 1, 1, 14), K.rp(rm, 1, 1, 1), K.rp(rm, 0, 1, 1)]);
    for (const [side, ch, dk] of [[0, 'h', 'g'], [1, 'g', '2']]) { const q = K.rside(rm, side, 1, 14, 0, 1); poly(S, q, ch); for (let y = 0; y < 180; y += 3) for (let x = 0; x < 320; x += 6) { const X = x + ((y / 3) & 1) * 3; if (S.key(X, y) === ch) hl(S, X, y + 2, 5, dk); } }
    if (G.state.meadow.gone) { rect(S, 150, 70, 20, 40, 'i'); speck(S, 150, 70, 20, 40, 'h', .2, 8); }
    poly(S, K.rside(rm, 0, 1.2, 1.25, 0, 1), '5'); for (const s of [1.5, 2.4]) poly(S, K.rside(rm, 1, s, s + .25, .55, .7), '7');
    for (let k = 0; k < 6; k++) poly(S, K.rside(rm, 1, 1.3, 2.6, .72 + k * .04, .73 + k * .04), '0');
    K.wire(S, K.rp(rm, 0, .95, 1.6), K.rp(rm, 1, .9, 2.2), 8, '0'); K.wire(S, K.rp(rm, 0, .85, 2.6), K.rp(rm, 1, .92, 1.4), 10, '0');
    K.rbox(S, rm, .02, .4, 0, .28, 1.5, 2.1, ['a', 'b', 'c', 'd']); K.rbox(S, rm, 0, .42, .28, .32, 1.48, 2.12, ['a', 'b', 'c', 'c']);
    for (const [a, s] of [[.7, 1.6], [.8, 2.4]]) { const [x, y] = K.rp(rm, a, 0, s); ell(S, R(x), R(y - 4 * s), R(6 * s), R(4 * s), '1'); ell(S, R(x - 2 * s), R(y - 6 * s), R(2 * s), R(s), '3'); }
    for (const [a, s] of [[.5, 2.6], [.3, 1.3]]) { const [x, y] = K.rp(rm, a, 0, s); ell(S, R(x), R(y), R(14 * s), R(2 * s), 'R'); hl(S, R(x - 3 * s), R(y), R(6 * s), 'T'); m.water.push([R(x - 12 * s), R(y - 1), R(24 * s), 2]); }
    const [lx, ly] = K.rp(rm, 1, .78, 1.9); rect(S, lx - 6, ly, 6, 3, '2'); m.leds.push([R(lx) - 4, R(ly) + 3, 'V', 1], [R(lx) - 3, R(ly) + 3, 'V', 1]); m.glows.push(['lamp', R(lx) - 20, R(ly), 30, 40, 'always']);
    m.vines.push([132, 36, 14, 1.1, 1.2, 3], [138, 36, 9, 1, 3.1, 2], [184, 36, 16, 1.2, .4, 3], [176, 36, 7, 1, 4.4, 2], [20, 0, 26, 1.4, 2.2, 3], [300, 0, 30, 1.5, 5.1, 3]);
    if (G.story.doorVisible()) { bevel(S, 148, 66, 24, 46, 'y', 'x', 'z'); bevel(S, 151, 70, 18, 18, 'x', 'x', 'y'); bevel(S, 151, 90, 18, 19, 'x', 'x', 'y'); rect(S, 166, 90, 2, 2, 'o'); hl(S, 147, 64, 26, 'g'); for (let i = 0; i < 12; i++) S.put(150 + hash(i, 1, 3) * 20, 108 + hash(i, 2, 3) * 3, 'ek9'[i % 3]); m.glows.push(['door', 140, 60, 40, 56, 'always']); }
    if (d >= 2) { const [x, y] = K.rp(rm, .7, 0, 1.3); K.corpse(S, R(x), R(y), 2, { seed: 1601 }); }
    m.motes.push([130, 40, 60, 70, 6]);
  },
  hot: () => [{ id: 'dumpster', x: 0, y: 92, w: 110, h: 52 }, { id: 'mdoor', x: 146, y: 62, w: 28, h: 52, when: () => G.story.doorVisible() }],
  nav: { down: { to: 'market', label: 'Market Street' } },
};
})();
