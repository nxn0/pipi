/* scene module: the meadow behind the door — front-on at 640x360. the only place the palette stays bright. */
(function () {
const SKYK = 'stuvwSW', K = PXK, chk = PXK.chk, { rect, hl, vl, px, box, rbox, inset, dfill, shade, ground, line, poly, ell, text, hash, wall } = K, R = Math.round, V = G.V;
// layered valley: far snowy range, mid violet range, forest line, rolling meadow
function valley(S, m, o = {}) {
  const hz = o.hz || 210; K.sky(S, hz);
  K.range(S, hz - 10, K.ridge(640, hz - 96, 22, o.seed || 1, o.peaks || [[200, 60, 70], [470, 44, 60]]), 'zYDI', { snow: hz - 84, snowDepth: 18 });
  K.range(S, hz, K.ridge(640, hz - 44, 12, (o.seed || 1) + 3), 'yzYD');
  for (let x = -6; x < 650; x += 9) K.pine(S, x + R(hash(x, 1, 5) * 5), hz + 8 + R(hash(x, 2, 5) * 4), 26 + R(hash(x, 3, 5) * 18));
  m.motes.push([0, 40, 640, 300, 18]);
  return hz;
}
const meadowGrass = (S, m, y0, sd, tall) => m.tufts.push(...K.grass(S, 0, y0, 640, 360, { seed: sd, tufts: 50, tall, ks: 'defFEE' }));
function wildflowers(S, x0, y0, x1, y1, sd) { for (let i = 0; i < (x1 - x0) * (y1 - y0) / 90; i++) { const x = R(x0 + hash(i, 1, sd) * (x1 - x0)), y = R(y0 + hash(i, 2, sd) * (y1 - y0)), c = 'BHOkDP'[R(hash(i, 3, sd) * 5)]; vl(S, x, y - 2, 3, 'e'); px(S, x, y - 3, c); px(S, x - 1, y - 3, c); px(S, x + 1, y - 3, c); px(S, x, y - 4, c); px(S, x, y - 3, 'O'); } }

V.meadow_door = {
  scene: 'meadow', sky: true, hy: 210,
  build(S, d, m) {
    const hz = valley(S, m, { seed: 3 });
    meadowGrass(S, m, hz + 10, 7, 7);
    // hill with the great tree, path winding up
    for (let j = 0; j < 40; j++) { const w = R(260 * Math.sqrt(1 - ((j - 40) / 40) ** 2)); hl(S, 450 - (w >> 1), hz + 22 - 40 + j + 20, w, j < 4 ? 'F' : j < 14 ? 'f' : 'e'); }
    K.tree(S, 450, hz + 20, 190, { seed: 9, wide: .5, trunk: .42, leaf: 'spring', fl: 'H' });
    for (let j = 0; j < 130; j++) { const y = 360 - j, x = R(320 + Math.sin(j * .03) * 40 + j * .9), w = R(46 - j * .3); hl(S, x - (w >> 1), y, w, j % 9 === 0 ? '8' : '9'); px(S, x - (w >> 1), y, '7'); px(S, x + (w >> 1) - 1, y, '7'); }
    K.tree(S, 90, 300, 150, { leaf: 'rose', seed: 11, fl: 'H' }); K.tree(S, 610, 320, 110, { leaf: 'amber', seed: 12 });
    K.bush(S, 180, 330, 70, 30, { leaf: 'spring', fl: 'H' }); K.bush(S, 530, 344, 70, 28, { leaf: 'spring', fl: 'B' });
    wildflowers(S, 0, hz + 20, 640, 360, 4);
    m.glows.push(['sun', 300, 0, 300, 160, 'always']);
  },
  hot: () => [{ id: 'hill', x: 330, y: 60, w: 240, h: 170, go: 'meadow_tree' }],
  nav: { up: { to: 'meadow_tree', label: 'The tree' }, down: { to: 'meadow_back', label: 'The door' }, right: { to: 'meadow_pond', label: 'The pond' } },
};
V.meadow_tree = {
  scene: 'meadow', sky: true, hy: 220, key: () => G.story.graveState(),
  build(S, d, m) {
    const hz = valley(S, m, { seed: 5, hz: 220, peaks: [[100, 50, 60], [540, 60, 70]] });
    meadowGrass(S, m, hz + 10, 21, 7);
    // enormous trunk and canopy filling the top of the frame
    for (const [x1, y1, w0, w1] of [[60, 40, 22, 8], [330, 30, 26, 10], [420, 96, 16, 6], [20, 120, 16, 6], [250, 20, 18, 8]]) K.limb(S, 182, 150 - w0, x1, y1, w0, w1, '12345');
    K.poly(S, [[146, 70], [218, 70], [224, 250], [250, 302], [116, 302], [140, 250]], '1');
    K.poly(S, [[148, 70], [216, 70], [222, 250], [244, 300], [122, 300], [142, 250]], (x, y) => { const u = (x - 120) / 124, g = Math.sin(x * .55 + Math.sin(y * .07) * 2); return u < .28 ? (g > .3 ? '5' : '4') : u > .72 ? (g > .5 ? '3' : '2') : g > .75 ? '2' : g > .2 ? '4' : '3'; });
    for (let i = 0; i < 18; i++) { const x = 156 + hash(i, 1, 8) * 50, y = 90 + hash(i, 2, 8) * 180; ell(S, x, y, 3, 5, '2'); px(S, x - 1, y - 3, '5'); }
    for (const [x1, y1] of [[96, 316], [140, 320], [232, 318], [270, 312]]) K.limb(S, x1 < 182 ? 150 : 214, 294, x1, y1, 12, 3, '12345');
    for (let i = 0; i < 70; i++) K.clump(S, R(hash(i, 1, 31) * 680 - 20), R(hash(i, 2, 31) * 110 - 30), R(18 + hash(i, 3, 31) * 20), i < 30 ? 'bcdef' : 'cdefFE', i);
    for (let i = 0; i < 40; i++) px(S, hash(i, 4, 31) * 640, 60 + hash(i, 5, 31) * 30, 'H');
    const gs = G.story.graveState();
    if (gs === 'dug') { ell(S, 330, 318, 50, 10, '2'); ell(S, 330, 320, 42, 7, '0'); rbox(S, 390, 296, 46, 22, '3456', 6); }
    if (gs === 'filled' || gs === 'flowers') { rbox(S, 280, 304, 100, 24, '3456', 8, { tex: .15 }); rbox(S, 318, 256, 24, 52, '6789A', 4); hl(S, 324, 270, 12, '7'); hl(S, 324, 276, 12, '7');
      if (gs === 'flowers') for (let k = 0; k < 28; k++) { const x = 290 + k * 3, y = 312 + (k * 7) % 11; vl(S, x, y, 4, 'e'); px(S, x, y - 1, 'OBkH'[k % 4]); px(S, x + 1, y - 1, 'OBkH'[k % 4]); px(S, x, y - 2, 'OBkH'[k % 4]); } }
    if (gs !== 'none') m.tufts = m.tufts.filter(t => !(t[0] > 270 && t[0] < 390 && t[1] > 290 && t[1] < 336));
    if (gs === 'none') { for (let x = 290; x < 370; x += 3) px(S, x, 314 + (x & 1), '6'); }
    wildflowers(S, 380, hz + 20, 640, 360, 6); wildflowers(S, 0, 320, 280, 360, 7);
  },
  dyn(S, t) { for (let i = 0; i < 14; i++) { const x = R((i * 47 + Math.sin(t * .5 + i) * 8) % 640), y = 230 + (i * 23) % 120; for (let k = -6; k < 6; k += 2) { const kk = S.key(x + k, y); if (kk && 'defF'.includes(kk)) S.put(x + k, y, K.LT[kk]); } } },
  hot: () => [{ id: 'grave', x: 270, y: 250, w: 120, h: 80 }, { id: 'bigtree', x: 150, y: 70, w: 64, h: 230 }, { id: 'flowers_m', x: 440, y: 290, w: 160, h: 60 }],
  nav: { down: { to: 'meadow_door', label: 'The meadow' }, right: { to: 'meadow_pond', label: 'The pond' } },
};
V.meadow_pond = {
  scene: 'meadow', sky: true, hy: 200,
  build(S, d, m) {
    const hz = valley(S, m, { seed: 9, hz: 200, peaks: [[320, 74, 90]] });
    meadowGrass(S, m, hz + 10, 31, 6);
    const top = hz + 14, bot = 304;
    const shore = x => R(bot - 18 * ((x - 320) / 320) ** 2);
    for (let x = 0; x < 640; x++) for (let y = top; y < shore(x); y++) {
      const d2 = y - top, wob = R(Math.sin(y * .9 + x * .02) * (1 + d2 * .04)), k = S.key(x + wob, top - d2 * 1.2 - 2) || 'u';
      let c = SKYK.includes(k) ? k : 'abcdefFE'.includes(k) ? (chk(x, y) ? 'b' : 'c') : k === 'W' || k === 'J' ? 'I' : K.DK[k] || 'U';
      if (d2 > 40 && K.bay(x, y) < (d2 - 40) / 60) c = 'U';
      px(S, x, y, c);
    }
    for (let x = 0; x < 640; x++) { px(S, x, shore(x), 'd'); px(S, x, shore(x) + 1, 'c'); px(S, x, shore(x) - 1, 'T'); }
    for (let k = 0; k < 70; k++) { const y = R(top + 3 + hash(k, 2, 5) * (bot - top - 8)), x = R(hash(k, 1, 5) * 640); if (y < shore(x) - 2) { hl(S, x, y, 3 + R(hash(k, 3, 5) * 9), 'w'); hl(S, x + 2, y + 1, 4, 'v'); } }
    m.tufts = m.tufts.filter(t => t[1] < top - 2 || t[1] > bot + 4);
    hl(S, 0, top, 640, 'f'); m.water.push([0, top + 2, 640, bot - top - 24]);
    for (let x = 0; x < 640; x += 4) if (hash(x, 1, 3) < .45) { const h = 8 + R(hash(x, 2, 3) * 14); line(S, x, top + 2, x + R((hash(x, 3, 3) - .5) * 4), top - h, 'd'); if (hash(x, 4, 3) < .3) rect(S, x, top - h - 3, 2, 4, 'n'); }
    K.bush(S, 30, 350, 120, 46, { leaf: 'spring' }); for (let i = 0; i < 40; i++) { const x = 40 + hash(i, 4, 3) * 100, y = 312 + hash(i, 5, 3) * 32; ell(S, x, y, 2, 2, 'y'); px(S, x - 1, y - 1, 'D'); }
    K.tree(S, 580, 330, 150, { leaf: 'rose', seed: 33, fl: 'H' });
    wildflowers(S, 160, 306, 540, 360, 8);
  },
  hot: () => [{ id: 'pond_m', x: 160, y: 236, w: 380, h: 64 }, { id: 'berries', x: 20, y: 300, w: 140, h: 60 }],
  nav: { left: { to: 'meadow_tree', label: 'The tree' }, down: { to: 'meadow_door', label: 'The meadow' } },
};
V.meadow_back = {
  scene: 'meadow', sky: true, hy: 210, key: () => G.state.meadow.gone ? 'g' : '',
  build(S, d, m) {
    const hz = valley(S, m, { seed: 13, peaks: [[420, 60, 80]] });
    meadowGrass(S, m, hz + 10, 41, 7);
    if (!G.state.meadow.gone) {
      wall(S, 220, 110, 200, 210, '56789', 'brick', 55);
      for (let x = 220; x < 420; x++) { const top = 110 - R(Math.abs(Math.sin(x * .07)) * 10 + hash(x >> 3, 1, 4) * 6); for (let y = top; y < 110; y++) px(S, x, y, y === top ? '9' : '7'); }
      box(S, 276, 150, 88, 170, 'xyzY'); box(S, 284, 158, 72, 162, 'xyzYD'); K.inset(S, 292, 170, 56, 60, 'xyzY'); K.inset(S, 292, 238, 56, 72, 'xyzY'); ell(S, 344, 238, 3, 3, 'P');
      for (let i = 0; i < 260; i++) { const x = R(220 + hash(i, 1, 55) * 200), y = R(110 + hash(i, 2, 55) * 210); if (x > 270 && x < 370 && y > 146) continue; K.clump(S, x, y, 2 + R(hash(i, 3, 55) * 3), 'cdefF', i); if (i % 9 === 0) px(S, x + 1, y, 'H'); }
      m.vines.push([228, 112, 40, 1, 1.1, 3], [252, 108, 26, 1, 2.6, 2], [396, 108, 50, 1.2, 4.2, 3], [410, 112, 30, 1, .4, 2], [300, 146, 14, .6, 3.3, 2]);
      m.glows.push(['sun', 260, 140, 120, 190, 'always']);
    }
    K.tree(S, 80, 320, 170, { seed: 41, leaf: 'spring' }); K.tree(S, 570, 316, 150, { leaf: 'rose', seed: 42, fl: 'H' });
    wildflowers(S, 0, 300, 640, 360, 9);
  },
  hot: () => [{ id: 'mdoor_exit', x: 276, y: 150, w: 88, h: 170, when: () => !G.state.meadow.gone }],
  nav: { up: { to: 'meadow_door', label: 'The meadow' } },
};
})();
