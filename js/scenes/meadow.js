/* scene module: the meadow behind the door — the one place where the palette stays bright */
(function () {
const K = PXK, { rect, hl, vl, line, poly, ell, bevel, speck, text, hash } = K, R = Math.round, V = G.V;
function back(S, m, o = {}) {
  K.sky(S, o.hy || 98);
  K.mtn(S, 98, 60, 66, ['x', 'y', 'z', '9'], { seed: o.seed || 1, snow: 72, rough: 30, peaks: o.peaks || [[110, 40, 70], [240, 28, 60]] });
  K.mtn(S, 106, 92, 88, ['b', 'c', 'd', 'e'], { seed: (o.seed || 1) + 4, rough: 12 });
  for (let i = 0; i < 14; i++) K.pine(S, 6 + i * 23 + (i % 3) * 4, 106 + (i & 1) * 2, 16 + (i % 4) * 4);
  m.motes.push([0, 40, 320, 140, 14]);
}
const gr = (S, m, y0, sd, tall) => m.tufts.push(...K.grass(S, 0, y0, 320, 180, { seed: sd, fl: .03, tufts: 30, tall }));
V.meadow_door = {
  scene: 'meadow', cam: { hy: 98 }, hy: 98, sky: true,
  build(S, d, m) {
    back(S, m, { seed: 3 }); gr(S, m, 104, 7, 7);
    poly(S, [[150, 180], [190, 180], [184, 150], [196, 128], [190, 116], [182, 116], [184, 128], [170, 150]], '8'); speck(S, 150, 116, 46, 64, '7', .1, 3);
    for (let k = 0; k < 6; k++) ell(S, 230, 117 - k, 72 - k * 6, R(12 - k * 1.5), 'cdde'[Math.min(3, k >> 1)]);
    K.tree(S, 228, 116, 92, { seed: 9, wide: .6, trunk: .45 }); K.tree(S, 40, 140, 64, { leaf: 'rose', seed: 11 }); K.tree(S, 300, 150, 50, { leaf: 'amber', seed: 12 });
    K.bush(S, 90, 160, 30, 16, { fl: 'j' }); K.bush(S, 260, 170, 34, 18, { fl: '9' });
    gr(S, m, 168, 8, 10); m.glows.push(['sun', 220, 0, 100, 60, 'always']);
  },
  hot: () => [{ id: 'hill', x: 170, y: 40, w: 120, h: 80, go: 'meadow_tree' }],
  nav: { up: { to: 'meadow_tree', label: 'The tree' }, down: { to: 'meadow_back', label: 'The door' }, right: { to: 'meadow_pond', label: 'The pond' } },
};
V.meadow_tree = {
  scene: 'meadow', cam: { hy: 104 }, hy: 104, sky: true, key: () => G.story.graveState(),
  build(S, d, m) {
    back(S, m, { seed: 5, peaks: [[60, 30, 60], [280, 40, 80]], hy: 104 }); gr(S, m, 108, 21, 7);
    for (let y = 40; y < 150; y++) { const w = R(22 + Math.max(0, y - 120) * .9); hl(S, 112 - (w >> 1), y, w, '4'); hl(S, 112 - (w >> 1), y, R(w * .3), '2'); hl(S, 112 + R(w * .15), y, R(w * .2), '6'); }
    for (const [x0, y0, x1, y1] of [[112, 70, 76, 40], [112, 60, 150, 34], [112, 84, 168, 52], [112, 80, 70, 56]]) line(S, x0, y0, x1, y1, '4', 3);
    for (let i = 0; i < 46; i++) K.blob(S, R(hash(i, 1, 31) * 320), R(hash(i, 2, 31) * 50 - 6), R(10 + hash(i, 3, 31) * 14), K.LEAF.green, i);
    for (let k = 0; k < 5; k++) line(S, 112, 146, 70 + k * 20, 152 + (k & 1) * 3, '3', 2);
    const gs = G.story.graveState();
    if (gs === 'dug') { ell(S, 170, 156, 26, 7, '2'); ell(S, 170, 157, 22, 5, '0'); ell(S, 206, 150, 12, 5, '5'); }
    if (gs === 'filled' || gs === 'flowers') { ell(S, 170, 156, 26, 7, '4'); ell(S, 170, 154, 22, 5, '5'); bevel(S, 166, 134, 8, 20, '8', '5', '9'); hl(S, 168, 140, 4, '6');
      if (gs === 'flowers') for (let k = 0; k < 18; k++) { S.put(152 + k * 2, 151 + (k % 3), 'o9jz'[k % 4]); S.put(152 + k * 2, 153 + (k % 3), 'c'); } }
    if (gs === 'none') hl(S, 160, 154, 22, '5');
    gr(S, m, 168, 22, 10);
  },
  dyn(S, t) { for (let i = 0; i < 9; i++) { const x = R((i * 41 + Math.sin(t * .6 + i) * 6) % 320), y = 120 + (i * 13) % 50; for (let k = -6; k < 6; k += 2) if (S.key(x + k, y) && 'bcde'.includes(S.key(x + k, y))) S.put(x + k, y, 'f'); } },
  hot: () => [{ id: 'grave', x: 140, y: 130, w: 64, h: 34 }, { id: 'bigtree', x: 80, y: 50, w: 56, h: 96 }, { id: 'flowers_m', x: 236, y: 140, w: 70, h: 30 }],
  nav: { down: { to: 'meadow_door', label: 'The meadow' }, right: { to: 'meadow_pond', label: 'The pond' } },
};
V.meadow_pond = {
  scene: 'meadow', cam: { hy: 96 }, hy: 96, sky: true,
  build(S, d, m) {
    back(S, m, { seed: 9, peaks: [[160, 46, 90]] }); gr(S, m, 104, 31, 6);
    const top = 112, bot = 150;
    K.bands(S, 0, top, 320, bot - top, ['U', 'T', 'R']);
    for (let y = top; y < bot; y++) for (let x = 0; x < 320; x++) { const src = R(top - (y - top) * 1.4 - 6), k = S.key(x, src); if (src > 50 && k && 'xyz9WS'.includes(k) && K.chk(x, y)) S.put(x + R(Math.sin(y * 1.3) * 1.5), y, k === '9' || k === 'W' ? 'V' : 'z'); }
    m.water.push([0, top, 320, bot - top]);
    for (let x = 0; x < 320; x += 3) if (hash(x, 1, 3) < .5) line(S, x, top + 1, x + R((hash(x, 2, 3) - .5) * 2), top - 6 - R(hash(x, 3, 3) * 6), 'c');
    K.bush(S, 20, 170, 50, 22, { leaf: 'spring' }); for (let i = 0; i < 20; i++) { ell(S, R(24 + hash(i, 4, 3) * 42), R(150 + hash(i, 5, 3) * 18), 1, 1, 'y'); S.put(24 + hash(i, 4, 3) * 42, 150 + hash(i, 5, 3) * 18, 'z'); }
    K.tree(S, 290, 150, 70, { leaf: 'rose', seed: 33 });
    gr(S, m, 166, 32, 10);
  },
  hot: () => [{ id: 'pond_m', x: 60, y: 112, w: 200, h: 38 }, { id: 'berries', x: 10, y: 140, w: 70, h: 34 }],
  nav: { left: { to: 'meadow_tree', label: 'The tree' }, down: { to: 'meadow_door', label: 'The meadow' } },
};
V.meadow_back = {
  scene: 'meadow', cam: { hy: 100 }, hy: 100, sky: true, key: () => G.state.meadow.gone ? 'g' : '',
  build(S, d, m) {
    back(S, m, { seed: 13, peaks: [[200, 30, 80]] }); gr(S, m, 106, 41, 7);
    if (!G.state.meadow.gone) {
      K.wall(S, 112, 58, 96, 92, { ks: ['5', '6', '7', '8'], brick: true, moss: true });
      poly(S, [[110, 58], [118, 52], [130, 56], [150, 50], [170, 54], [188, 50], [210, 58], [210, 60], [110, 60]], '8');
      bevel(S, 144, 82, 32, 66, 'y', 'x', 'z'); bevel(S, 148, 88, 24, 24, 'x', 'x', 'y'); bevel(S, 148, 116, 24, 28, 'x', 'x', 'y'); rect(S, 170, 114, 2, 3, 'o');
      for (let i = 0; i < 120; i++) { const x = 112 + hash(i, 1, 55) * 96, y = 56 + hash(i, 2, 55) * 92; if (x > 142 && x < 178 && y > 80) continue; S.put(x, y, i & 1 ? 'c' : 'd'); if (i % 10 === 0) S.put(x + 1, y, 'k'); }
      m.vines.push([116, 58, 22, 1, 1.1, 3], [126, 56, 14, 1, 2.6, 2], [196, 56, 26, 1.2, 4.2, 3], [204, 58, 12, 1, .4, 2], [150, 80, 8, .6, 3.3, 2]);
      m.glows.push(['sun', 140, 78, 40, 74, 'always']);
    }
    K.tree(S, 40, 150, 66, { seed: 41 }); K.tree(S, 286, 146, 56, { leaf: 'rose', seed: 42 });
    gr(S, m, 166, 42, 10);
  },
  hot: () => [{ id: 'mdoor_exit', x: 140, y: 78, w: 40, h: 74, when: () => !G.state.meadow.gone }],
  nav: { up: { to: 'meadow_door', label: 'The meadow' } },
};
})();
