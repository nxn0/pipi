/* scene module: garden, hillside road, park, school (outside + inside) */
(function () {
const K = PXK, { rect, hl, vl, line, poly, ell, bevel, speck, dith, text, hash } = K, R = Math.round, V = G.V;
const F = k => G.state.flags[k], cd = () => G.state.chapterDay;
const CREAM = ['5', '6', '7', '8'], WOOD = ['3', '4', '5', '6'];

// two-storey family house seen front-on: pitched roof, siding, dormer, porch; drawn ruin by damage
function house(S, x, gy, w, h, d, m, o = {}) {
  const ry = gy - h - R(h * .55), rk = o.roof || ['l', 'm', 'n', 'i'];
  poly(S, [[x - 8, gy - h + 2], [x + w / 2, ry], [x + w + 8, gy - h + 2]], rk[1]);
  for (let j = 0; j < gy - h - ry; j += 3) { const k = j / (gy - h - ry), hw = (w / 2 + 8) * k; hl(S, x + w / 2 - hw, ry + j, hw * 2, rk[0]); }
  poly(S, [[x + w / 2, ry], [x + w + 8, gy - h + 2], [x + w + 3, gy - h + 2], [x + w / 2, ry + 3]], rk[2]);
  bevel(S, x - 9, gy - h, w + 18, 4, rk[1], '1', rk[3]);
  bevel(S, x + R(w * .7), ry + R((gy - h - ry) * .2), 8, R((gy - h - ry) * .5), 'm', '1', 'n');
  K.wall(S, x, gy - h, w, h, { ks: o.ks || CREAM, siding: true });
  K.win(S, x + w / 2 - 8, ry + R((gy - h - ry) * .45), 16, 12, { cur: 'j', broken: d >= 3 });
  for (const wx of [x + 10, x + w - 32]) { K.win(S, wx, gy - h + 8, 22, 16, { cur: 'o', sill: true, broken: d >= 2 }); if (d < 2) { bevel(S, wx - 1, gy - h + 26, 24, 3, '4', '2', '5'); for (let k = 1; k < 22; k += 3) S.put(wx + k, gy - h + 25, 'jp9'[k % 3]); } m.glows.push(['win', wx, gy - h + 8, 22, 16, 'night']); }
  const dx = x + w / 2 - 9; bevel(S, dx - 8, gy - R(h * .62), 34, 2, rk[0], '1'); vl(S, dx - 6, gy - R(h * .62), R(h * .62), '9'); vl(S, dx + 22, gy - R(h * .62), R(h * .62), '9');
  bevel(S, dx, gy - R(h * .55), 18, R(h * .55), 'R', 'Q', 'T'); rect(S, dx + 2, gy - R(h * .5), 6, 8, 'G'); rect(S, dx + 10, gy - R(h * .5), 6, 8, 'G'); rect(S, dx + 14, gy - R(h * .25), 2, 2, 'o'); bevel(S, dx - 4, gy - 2, 26, 3, '7', '4', '8');
  S.put(dx + 20, gy - R(h * .58), 'p'); m.glows.push(['lamp', dx + 16, gy - R(h * .58) - 2, 8, 10, 'night']);
  for (const f of K.ruin(S, (u, v) => [K.lerp(x, x + w, u), K.lerp(gy, ry + 6, v)], d, { seed: 5, floors: 2, big: true })) m.fires.push(f);
  if (d >= 3) { K.rubble(S, x - 10, gy + 2, w * .55, 14, { seed: 4, beam: true }); K.rubble(S, x + w * .55, gy + 3, w * .5, 10, { seed: 6 }); }
}

V.garden = {
  scene: 'exterior', hy: 92, cam: { hy: 92 }, sky: true, key: () => (F('wateredOh') ? 'w' : '') + (F('shovel') ? 's' : ''),
  build(S, d, m) {
    K.backdrop(S, { seed: 21, peaks: [[60, 30, 70], [260, 22, 70]] }, d, m);
    K.wall(S, 0, 72, 54, 24, { ks: ['R', 'T', 'U', 'V'], siding: true, win: [2, 1, 10, 8] }); poly(S, [[-4, 72], [27, 58], [58, 72]], 'R');
    K.wall(S, 270, 70, 60, 26, { ks: CREAM, siding: true, win: [2, 1, 10, 8] }); poly(S, [[266, 70], [300, 56], [334, 70]], 'm');
    K.tree(S, 20, 110, 70, { seed: 3, dmg: d }); K.tree(S, 292, 112, 64, { leaf: 'rose', seed: 5, dmg: d });
    m.tufts.push(...K.grass(S, 0, 92, 320, 180, { seed: 22, dmg: d, fl: .02, tufts: 26, tall: 6 }));
    house(S, 96, 126, 128, 40, d, m);
    poly(S, [[150, 128], [170, 128], [196, 180], [124, 180]], '7'); for (let y = 130; y < 180; y += 5) { const k = (y - 128) / 52; hl(S, 150 - k * 26, y, 20 + k * 52, '5'); for (let x = 150 - k * 26 + ((y / 5 | 0) & 1) * 6; x < 170 + k * 26; x += 12 + k * 6) vl(S, x, y - 4, 4, '5'); }
    for (const [x0, cs] of [[98, 'jp9'], [176, 'zk9']]) { bevel(S, x0, 125, 46, 5, '3', '1', '4'); if (d < 2) for (let k = 0; k < 15; k++) { S.put(x0 + 2 + k * 3, 123 + (k & 1), cs[k % 3]); S.put(x0 + 2 + k * 3, 125, 'c'); } }
    K.bush(S, 76, 132, 22, 14, { fl: 'j', dmg: d }); K.bush(S, 224, 132, 22, 14, { dmg: d });
    K.wall(S, 30, 108, 38, 26, { ks: WOOD, siding: true }); poly(S, [[26, 110], [49, 96], [72, 110]], 'h'); bevel(S, 43, 116, 12, 18, F('shovel') ? '0' : '3', '1', '4');
    if (d >= 3) K.rubble(S, 26, 136, 46, 10, { seed: 9 });
    K.fence(S, 238, 320, 140, 16); bevel(S, 246, 141, 70, 6, '3', '1', '4');
    for (let k = 0; k < 22; k++) { const x = 248 + k * 3; if (d < 2 || F('wateredOh')) S.put(x, 141 + (k & 1), 'j9pk'[k % 4]); S.put(x, 143, d >= 2 && !F('wateredOh') ? '4' : 'c'); }
    line(S, 40, 176, 54, 140, 'Z', 2); line(S, 82, 176, 68, 140, 'Z', 2); bevel(S, 52, 139, 18, 3, 'Z', '1'); vl(S, 57, 142, 20, '6'); vl(S, 65, 142, 20, '6'); rect(S, 55, 162, 12, 2, '3');
    rect(S, 230, 116, 3, 6, '6'); rect(S, 229, 115, 5, 2, 'Z');
    m.tufts.push(...K.grass(S, 0, 170, 320, 180, { seed: 23, dmg: d, tufts: 30, tall: 8 }));
  },
  hot: () => [{ id: 'housedoor', x: 148, y: 100, w: 26, h: 28, go: 'entry' }, { id: 'shed', x: 26, y: 96, w: 46, h: 40 }, { id: 'tap', x: 226, y: 112, w: 10, h: 12 }, { id: 'gflowers', x: 244, y: 130, w: 74, h: 18 }, { id: 'swing', x: 40, y: 138, w: 44, h: 38 }],
  slots: [{ npc: 'grandma', x: 290, y: 156, k: 2, dir: 'left' }, { npc: 'dad', x: 116, y: 160, k: 2, dir: 'up' }],
  nav: { up: { to: 'entry', label: 'Inside' }, down: { to: 'res_home', label: 'The street' } },
};
function resStreet(S, d, m, o) {
  K.backdrop(S, { seed: o.seed, city: true, peaks: o.peaks }, d, m);
  K.road(S, { hw: 3.2, sw: 2, dmg: d });
  const cols = [CREAM, ['R', 'T', 'U', 'V'], ['6', '7', '8', '9'], ['b', 'c', 'd', 'e'], ['h', 'i', 'j', 'k'], ['4', '5', '6', '7']], roofs = ['m', 'R', 'l', 'b', 'h', '3'];
  for (let i = 7; i >= 0; i--) for (const side of [-1, 1]) {
    const z0 = 5 + i * 11, z1 = z0 + 8, X = 9 + hash(i, side + 2, o.seed) * 2, k = (i * 2 + (side > 0 ? 1 : 0)) % 6;
    K.side(S, side, X, z0, z1, 6.5, { ks: cols[k], front: true, dep: 7, bay: 3 }, d, m);
    if (d < 4) { const a = K.pr(side * X, 6.5, z0), b = K.pr(side * X, 6.5, z1), t1 = K.pr(side * X, 9.5, z1 - 2), t0 = K.pr(side * X, 9.5, z0 + 4), e = K.pr(side * (X + 7), 6.5, z0); poly(S, [a, b, t1, t0], roofs[k]); poly(S, [a, e, K.pr(side * (X + 3.5), 9.5, z0)], '2'); }
    const h0 = K.pr(side * 5.4, 0, z0 - 2), h1 = K.pr(side * 5.4, 0, z1 + 2), s = K.scl(z0);
    if (s > 2) K.hedge(S, R(Math.min(h0[0], h1[0])), R(Math.max(h0[1], h1[1])), R(Math.abs(h1[0] - h0[0]) * .6), R(s * 1.1), { dmg: d });
  }
  K.street(S, { hw: 3.2, sw: 2, z0: 7, z1: 80, step: 12, trees: true, leaf: o.leaf || 'green' }, d, m);
  if (d >= 2) { K.carRear(S, 128, 142, 30, { burnt: d >= 3, ks: ['b', 'c', 'd', 'e'] }); K.rubble(S, 200, 160, 50, 14, { seed: 31, beam: true }); }
  if (d >= 3) K.car(S, 210, 130, 44, { burnt: true });
  K.bodies(S, [[-3.4, 9], [2.6, 14], [-1.5, 22], [3.8, 7]], d, o.seed + 50);
}
V.res_home = {
  scene: 'residential', cam: { hy: 92 }, sky: true,
  build(S, d, m) {
    resStreet(S, d, m, { seed: 31, leaf: 'rose', peaks: [[160, 30, 80]] });
    bevel(S, 0, 92, 10, 88, '8', '4', '9', '6'); bevel(S, 22, 120, 6, 60, '8', '4', '9'); K.hedge(S, 0, 180, 24, 40, { dmg: d });
    vl(S, 40, 132, 40, '3'); bevel(S, 32, 120, 20, 14, 'Y', '1', 'Z'); rect(S, 48, 116, 2, 8, 'o');
  },
  hot: () => [{ id: 'mailbox', x: 30, y: 114, w: 24, h: 22 }, { id: 'gate', x: 0, y: 90, w: 28, h: 90, go: 'garden' }],
  crowd: [{ y: 128, k: 1, x0: 80, x1: 240 }, { y: 150, k: 2, x0: 40, x1: 280 }],
  nav: { up: { to: 'res_park', label: 'Up the road' }, left: { to: 'garden', label: 'Home' } },
};
V.res_park = {
  scene: 'residential', cam: { hy: 92 }, name: 'Hillside Park', sky: true,
  build(S, d, m) {
    K.backdrop(S, { seed: 41, city: true, cx0: 120, peaks: [[70, 34, 80], [230, 20, 60]] }, d, m);
    m.tufts.push(...K.grass(S, 0, 94, 320, 180, { seed: 42, dmg: d, fl: .015, tufts: 24, tall: 6 }));
    ell(S, 110, 122, 70, 14, '4'); ell(S, 110, 122, 67, 12, d >= 2 ? '2' : 'T'); ell(S, 110, 120, 60, 8, d >= 2 ? '3' : 'U'); m.water.push([50, 114, 120, 16]);
    K.tree(S, 40, 112, 60, { leaf: 'rose', seed: 41, dmg: d }); K.tree(S, 170, 108, 54, { seed: 42, dmg: d }); K.tree(S, 210, 104, 40, { leaf: 'spring', seed: 43, dmg: d }); K.pine(S, 8, 106, 50, { dmg: d });
    line(S, 236, 140, 248, 104, 'Z', 2); line(S, 270, 140, 258, 104, 'Z', 2); bevel(S, 246, 102, 16, 3, 'Z', '1'); vl(S, 250, 106, 18, '6'); vl(S, 256, 106, 18, '6'); rect(S, 248, 124, 10, 2, '3');
    poly(S, [[276, 140], [280, 108], [290, 108], [312, 140], [306, 140], [288, 116], [282, 140]], 'o'); bevel(S, 278, 106, 14, 3, 'Z', '1');
    bevel(S, 150, 132, 40, 3, '6', '3', '7'); bevel(S, 150, 137, 40, 3, '5', '3', '6'); vl(S, 152, 140, 6, '2'); vl(S, 186, 140, 6, '2');
    vl(S, 290, 120, 50, '3'); bevel(S, 280, 116, 40, 5, 'R', 'Q', 'T'); bevel(S, 294, 128, 24, 16, '9', '4'); text(S, 298, 133, 'BUS', 'R');
    bevel(S, 210, 128, 26, 44, d >= 2 ? '2' : 'R', '0', d >= 2 ? '3' : 'T'); rect(S, 212, 132, 22, 20, d >= 2 ? '0' : 'V'); if (d < 2) { for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) rect(S, 213 + i * 4, 133 + j * 6, 3, 5, 'ToeZ'[(i + j) % 4]); m.glows.push(['fridge', 210, 128, 26, 30, 'always']); } rect(S, 215, 158, 16, 5, '1');
    vl(S, 136, 150, 30, '6'); bevel(S, 110, 147, 28, 8, 'c', '1', 'd'); text(S, 114, 149, 'CITY', '9'); bevel(S, 138, 155, 32, 8, 'R', '1', 'T'); text(S, 140, 157, 'SCHOOL', '9');
    if (d >= 2) { K.crater(S, -2, 9, 2.2); K.rubble(S, 0, 172, 60, 12, { seed: 44 }); }
    K.bodies(S, [[-1, 6], [2.5, 9], [-3, 12]], d, 451);
    m.tufts.push(...K.grass(S, 0, 172, 320, 180, { seed: 45, dmg: d, tufts: 30, tall: 8 }));
  },
  hot: () => [{ id: 'bench_r', x: 148, y: 128, w: 44, h: 20 }, { id: 'pond_r', x: 50, y: 110, w: 120, h: 24 }, { id: 'vending_r', x: 208, y: 126, w: 30, h: 48 }, { id: 'busstop', x: 280, y: 114, w: 40, h: 60 }],
  crowd: [{ y: 140, k: 1, x0: 0, x1: 320 }, { y: 166, k: 2, x0: 0, x1: 320 }],
  nav: { left: { to: 'junction', label: 'To Central Crossing' }, right: { to: 'school_front', label: 'To Haneul High' }, down: { to: 'res_home', label: 'Home' } },
};
V.school_front = {
  scene: 'schoolyard', cam: { hy: 92 }, sky: true, key: () => (F('meiAftermath') ? 'a' : '') + (F('foundClip') ? 'c' : ''),
  build(S, d, m) {
    K.backdrop(S, { seed: 51, peaks: [[160, 34, 90]] }, d, m);
    const ws = K.wall(S, 20, 52, 280, 52, { ks: CREAM, floors: 3, win: [14, 3, 12, 10], wf: (i, j) => ({ broken: d >= 2 && hash(i, j, 52) < .2 + d * .12 }) });
    for (const [x, y, w, h, st] of ws) if (!st.broken && hash(x, y, 1) < .3) m.glows.push(['win', x, y, w, h, 'night']);
    bevel(S, 18, 48, 284, 5, 'l', '1', 'm');
    K.wall(S, 136, 30, 48, 74, { ks: ['6', '7', '8', '9'] }); bevel(S, 132, 26, 56, 5, 'l', '1', 'm'); poly(S, [[134, 26], [160, 12], [186, 26]], 'm');
    ell(S, 160, 42, 9, 9, '3'); ell(S, 160, 42, 7, 7, '9'); vl(S, 160, 37, 5, '1'); hl(S, 160, 42, 4, '1');
    bevel(S, 140, 56, 40, 8, 'R', 'Q', 'T'); text(S, 148, 58, 'HANEUL', '9');
    bevel(S, 146, 76, 28, 28, '4', '1', '5'); rect(S, 148, 78, 11, 26, d >= 2 ? '0' : 'G'); rect(S, 161, 78, 11, 26, d >= 2 ? '0' : 'G');
    m.glows.push(['win', 146, 76, 28, 28, 'night']);
    if (d >= 2) for (const f of K.ruin(S, (u, v) => [K.lerp(200, 300, u), K.lerp(104, 48, v)], Math.min(4, d + 1), { seed: 52, floors: 3, big: true })) m.fires.push(f);
    if (d >= 3) for (const f of K.ruin(S, (u, v) => [K.lerp(20, 120, u), K.lerp(104, 48, v)], d, { seed: 53, floors: 3 })) m.fires.push(f);
    rect(S, 0, 104, 320, 76, '7'); for (let y = 106; y < 180; y += 4 + R((y - 104) / 10)) hl(S, 0, y, 320, '6'); for (let i = -20; i < 30; i++) line(S, 160 + i * 6, 104, 160 + i * 30, 180, '6');
    if (d >= 2) { K.rubble(S, 196, 108, 110, 18, { seed: 54, beam: true }); K.crater(S, 3, 16, 2.6); }
    K.tree(S, 18, 140, 74, { leaf: 'rose', seed: 55, dmg: d }); K.tree(S, 300, 142, 70, { leaf: 'rose', seed: 56, dmg: d });
    vl(S, 66, 70, 66, '8'); if (d < 3) { rect(S, 68, 72, 14, 5, '9'); rect(S, 68, 77, 14, 4, 'T'); ell(S, 74, 75, 2, 2, 'Z'); }
    for (let k = 0; k < 3; k++) { const bx = 34 + k * 14, ch = 'ZTd'[k]; ell(S, bx, 130, 4, 4, '1'); ell(S, bx + 9, 130, 4, 4, '1'); line(S, bx, 130, bx + 5, 124, ch); line(S, bx + 5, 124, bx + 9, 130, ch); }
    bevel(S, 262, 104, 24, 36, d >= 2 ? '2' : 'Y', '0', d >= 2 ? '3' : 'Z'); rect(S, 264, 107, 20, 16, d >= 2 ? '0' : 'V'); if (d < 2) m.glows.push(['fridge', 262, 104, 24, 24, 'always']);
    K.bush(S, 226, 148, 34, 16, { fl: '9', dmg: d });
    if (F('meiAftermath')) { for (let x = 180; x < 300; x++) { const y = 134 + R(Math.sin(x / 9) * 2); rect(S, x, y, 1, 2, (x >> 2) & 1 ? 'o' : '0'); } vl(S, 180, 128, 16, '5'); vl(S, 298, 128, 16, '5'); if (!F('foundClip')) { bevel(S, 196, 146, 12, 8, 'i', '1', 'j'); rect(S, 210, 151, 3, 3, 'o'); } }
    bevel(S, 0, 90, 14, 90, '7', '4', '8', '6'); bevel(S, 306, 90, 14, 90, '7', '4', '8', '6'); bevel(S, 2, 100, 10, 20, 'R', '1', 'T'); text(S, 2, 108, 'HHS', '9');
    m.motes.push([0, 40, 320, 100, 10]);
  },
  hot: () => [{ id: 'entrance', x: 144, y: 74, w: 32, h: 32, go: 'corridor' }, { id: 'bikes', x: 28, y: 118, w: 50, h: 18 }, { id: 'vending_s', x: 260, y: 102, w: 28, h: 40 }, { id: 'meibag', x: 192, y: 140, w: 24, h: 18, when: () => F('meiAftermath') && !F('foundClip') }],
  slots: [{ npc: 'jiwoo', x: 120, y: 150, k: 2, dir: 'right' }, { npc: 'minjun', x: 146, y: 150, k: 2, dir: 'left' }, { npc: 'mei', x: 236, y: 160, k: 2, dir: 'right' }, { npc: 'mochi', x: 256, y: 162, k: 2 }, { npc: 'rescuer1', x: 230, y: 140, k: 2, dir: 'down' }, { npc: 'rescuer2', x: 270, y: 146, k: 2, dir: 'left' }],
  crowd: [{ y: 120, k: 1, x0: 20, x1: 300 }, { y: 172, k: 2, x0: 0, x1: 320 }],
  nav: { up: { to: 'corridor', label: 'Inside' }, down: { to: 'res_park', label: 'Hillside Park' } },
};
V.corridor = {
  scene: 'school', hy: 70, key: () => (G.story.shelter() ? 's' : '') + (F('cartTaken') ? 'c' : ''),
  build(S, d, m) {
    const sh = G.story.shelter(), rm = K.room(S, { b: [132, 42, 188, 102], vy: 72, wall: CREAM, floor: ['5', '6', '7', '8'], ftype: 'tile', pat: 'panel', skirt: 'T' });
    for (let s = 1.05; s < 14; s *= 1.12) { const q = K.rside(rm, 0, s, s * 1.12, 0, .75); poly(S, q, ((s * 10) | 0) & 1 ? 'T' : 'R'); line(S, q[1][0], q[1][1], q[2][0], q[2][1], 'Q'); const v = K.rp(rm, 0, .6, s * 1.06); rect(S, v[0], v[1], 1, 2, 'Q'); if (d >= 2 && ((s * 7) | 0) % 3 === 0) poly(S, K.rside(rm, 0, s, s * 1.1, .02, .72), '0'); }
    for (let s = 1.15; s < 14; s *= 1.35) { const q = K.rside(rm, 1, s, s * 1.22, .38, .85); K.cutPoly(S, q); for (let k = 0; k < 4; k++) line(S, q[k][0], q[k][1], q[(k + 1) % 4][0], q[(k + 1) % 4][1], '8'); }
    m.glows.push(['sun', 220, 0, 100, 120, 'day']);
    poly(S, K.rside(rm, 0, 1.4, 1.75, 0, .8), '5'); const lb = K.rp(rm, 0, .86, 1.55); bevel(S, lb[0] - 4, lb[1] - 2, 18, 9, '9', '4'); text(S, R(lb[0] - 2), R(lb[1]), '2-B', 'R');
    bevel(S, 140, 54, 40, 24, '6', '3', '7'); for (let i = 0; i < 6; i++) bevel(S, 143 + (i % 3) * 12, 57 + (i / 3 | 0) * 10, 9, 8, '9pVk'[i % 4], '5');
    if (sh) {
      text(S, 144, 46, 'SHELTER', 'Y');
      for (const [a, s, c1, c2] of [[.08, 1.5, 'T', 'R'], [.08, 2.1, 'y', 0], [.6, 1.6, 'c', '5'], [.62, 2.3, '5', 'y'], [.1, 3, 'T', 0]]) { K.rfloor(S, rm, a, a + .3, s, s + .45, c1); if (c2) K.rfloor(S, rm, a, a + .3, s + .15, s + .45, c2); }
      for (const [a, s] of [[.45, 1.4], [.4, 2.2], [.55, 3.1]]) { const [x, y] = K.rp(rm, a, 0, s); rect(S, x - 1, y - 6, 3, 6, '9'); m.leds.push([R(x), R(y) - 7, 'p', 1]); m.glows.push(['candle', R(x) - 8, R(y) - 14, 16, 14, 'always']); }
      const [gx, gy] = K.rp(rm, .78, 0, 2.6); bevel(S, gx - 14, gy - 16, 28, 16, 'o', 'l', 'p', 'n'); rect(S, gx - 10, gy - 12, 12, 8, '1'); m.leds.push([R(gx) + 7, R(gy) - 11, 'Z', 1]);
      const [rx, ry] = K.rp(rm, .5, 0, 1.25); bevel(S, rx - 6, ry - 6, 12, 6, '4', '1', '5'); rect(S, rx + 1, ry - 5, 4, 2, 'o');
      const [jx, jy] = K.rp(rm, .9, 0, 1.4); bevel(S, jx - 5, jy - 14, 10, 14, 'V', 'R', 'w'); rect(S, jx - 3, jy - 17, 6, 3, 'T');
      if (!F('cartTaken')) { const [cx, cy] = K.rp(rm, .4, 0, 3.3); bevel(S, cx - 30, cy - 16, 60, 12, '5', '2', '6', '4'); ell(S, cx - 20, cy - 3, 4, 4, '1'); ell(S, cx + 20, cy - 3, 4, 4, '1'); }
    } else { const [lx, ly] = K.rp(rm, .5, 1, 1.5); bevel(S, lx - 10, ly, 20, 2, '9', '6'); m.glows.push(['lamp', R(lx) - 20, R(ly), 40, 20, 'night']); }
    K.indamage(S, rm, Math.max(0, d - 1), 131);
  },
  hot: () => { const L = [{ id: 'locker', x: 0, y: 40, w: 60, h: 110 }, { id: 'notice', x: 138, y: 52, w: 44, h: 28 }, { id: 'class_door', x: 62, y: 50, w: 34, h: 84, go: 'classroom' }];
    if (G.story.shelter()) L.push({ id: 'mommat', x: 30, y: 128, w: 100, h: 30 }, { id: 'mymat', x: 22, y: 112, w: 60, h: 14 }, { id: 'radio', x: 150, y: 140, w: 26, h: 16 }, { id: 'jug', x: 270, y: 120, w: 24, h: 30 }, { id: 'generator', x: 220, y: 92, w: 40, h: 26 }, { id: 'cart', x: 120, y: 74, w: 70, h: 20, when: () => !F('cartTaken') });
    return L; },
  slots: [{ npc: 'mom', x: 74, y: 152, k: 2, pose: 'sleep' }, { npc: 'grandma', x: 238, y: 150, k: 2, dir: 'left', pose: 'sit' }, { npc: 'refugee1', x: 196, y: 120, k: 1, dir: 'down', pose: 'sit' }, { npc: 'refugee2', x: 120, y: 112, k: 1, dir: 'right', pose: 'sit' }, { npc: 'kang', x: 176, y: 108, k: 1, dir: 'down' }],
  nav: { up: { to: 'classroom', label: 'Class 2-B' }, down: { to: 'school_front', label: 'Outside' } },
};
V.classroom = {
  scene: 'school', hy: 64,
  build(S, d, m) {
    const rm = K.room(S, { b: [56, 24, 264, 104], vy: 70, wall: CREAM, floor: WOOD, pat: 'panel' });
    const bb = K.rwall(rm, .2, .8, .38, .82); bevel(S, bb[0] - 3, bb[1] - 3, bb[2] + 6, bb[3] + 6, '4', '2', '5'); rect(S, bb[0], bb[1], bb[2], bb[3], 'b'); speck(S, bb[0], bb[1], bb[2], bb[3], 'c', .1, 3);
    if (G.story.shelter()) { text(S, bb[0] + 10, bb[1] + 8, 'WE WERE HERE', '9'); for (let i = 0; i < 6; i++) hl(S, bb[0] + 10 + i * 18, bb[1] + 20, 14, '8'); } else { text(S, bb[0] + 8, bb[1] + 6, 'CH. 4 METAPHOR', '9'); for (let i = 0; i < 4; i++) hl(S, bb[0] + 8, bb[1] + 16 + i * 5, 40 + i * 9, '7'); }
    bevel(S, bb[0], bb[1] + bb[3] + 3, bb[2], 2, '6', '3');
    for (let s = 1.1; s < 14; s *= 1.3) { const q = K.rside(rm, 0, s, s * 1.2, .35, .9); K.cutPoly(S, q); for (let k = 0; k < 4; k++) line(S, q[k][0], q[k][1], q[(k + 1) % 4][0], q[(k + 1) % 4][1], '8'); }
    m.glows.push(['sun', 0, 0, 90, 140, 'day']);
    K.rbox(S, rm, .38, .62, 0, .28, 1.2, 1.45, WOOD);
    for (let row = 3; row >= 0; row--) for (let col = 0; col < 4; col++) {
      const s = 1.7 + row * .55, a = .08 + col * .23;
      if (d >= 3 && (row + col) % 3 === 0) { K.rbox(S, rm, a, a + .14, 0, .08, s, s + .2, ['5', '6', '7', '8']); continue; }
      K.rbox(S, rm, a, a + .14, 0, .25, s, s + .18, ['5', '6', '7', '8'], { legs: true }); K.rbox(S, rm, a + .02, a + .12, 0, .16, s + .26, s + .38, WOOD, { legs: true }); K.rbox(S, rm, a + .02, a + .12, .16, .34, s + .36, s + .38, WOOD, { shadow: false });
    }
    const [lx, ly] = K.rp(rm, .5, 1, 1.6); bevel(S, lx - 14, ly, 28, 2, '9', '6'); m.glows.push(['lamp', R(lx) - 30, R(ly), 60, 30, 'night']);
    K.indamage(S, rm, Math.max(0, d - 1), 141);
  },
  hot: () => [{ id: 'mydesk', x: 104, y: 112, w: 56, h: 30 }, { id: 'blackboard', x: 96, y: 38, w: 128, h: 36 }, { id: 'tdesk', x: 136, y: 74, w: 48, h: 24 }],
  slots: [{ npc: 'kang', x: 214, y: 92, k: 1, dir: 'down' }, { npc: 'jiwoo', x: 196, y: 118, k: 2, dir: 'up', pose: 'sit' }, { npc: 'minjun', x: 120, y: 160, k: 3, dir: 'up', pose: 'sit' }],
  nav: { down: { to: 'corridor', label: 'Corridor' } },
};
})();
