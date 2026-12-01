/* scene module: home interiors, front-on at 640x360. */
(function () {
const K = PXK, { rect, hl, vl, px, box, inset, dfill, shade, ground, line, poly, ell, slats, text, hash, win, door } = K, R = Math.round;
const F = k => G.state.flags[k], cd = () => G.state.chapterDay;
G.SCN = {
  bedroom: { id: 'bedroom', name: "Haneul's room", indoor: true, amb: 'indoor' }, home: { id: 'home', name: 'Home', indoor: true, amb: 'indoor' },
  bathroom: { id: 'bathroom', name: 'Bathroom', indoor: true, amb: 'indoor' }, parents: { id: 'parents', name: "Mom & Dad's room", indoor: true, amb: 'indoor' },
  mei: { id: 'mei', name: "Mei's room", indoor: true, amb: 'indoor' },
  exterior: { id: 'exterior', name: 'Home — garden', outdoor: true, amb: () => G.story.outdoorAmb() }, residential: { id: 'residential', name: 'Hillside Road', outdoor: true, amb: () => G.story.outdoorAmb() },
  schoolyard: { id: 'schoolyard', name: 'Haneul High', outdoor: true, amb: () => G.story.outdoorAmb() }, school: { id: 'school', name: 'Haneul High — inside', indoor: true, amb: () => G.story.shelter() ? 'tense' : 'school' },
  city: { id: 'city', name: 'Central Crossing', outdoor: true, amb: () => G.story.outdoorAmb() }, bridge: { id: 'bridge', name: 'Old Bridge', outdoor: true, amb: () => G.story.outdoorAmb() },
  shops: { id: 'shops', name: 'Market Street', outdoor: true, amb: () => G.story.outdoorAmb() }, store: { id: 'store', name: 'Mart 24', indoor: true, amb: 'indoor' },
  alley: { id: 'alley', name: 'Back alley', outdoor: true, amb: 'alley' }, meadow: { id: 'meadow', name: '', outdoor: true, meadow: true, amb: 'meadow' },
  train: { id: 'train', name: '', indoor: true, amb: 'void' }, station: { id: 'station', name: 'North Line', outdoor: true, amb: () => G.story.skyIndex() >= 7 ? 'void' : 'ruin' },
};
G.VDEF = { bedroom: 'bedroom_bed', home: 'living', bathroom: 'bathroom', parents: 'parents', mei: 'mei_room', exterior: 'garden', residential: 'res_home', schoolyard: 'school_front', school: 'corridor', city: 'junction', bridge: 'bridge', shops: 'market', store: 'store', alley: 'alley', meadow: 'meadow_door', station: 'station_front' };
const V = G.V = G.V || {};

/* ---------------- shared interior pieces ---------------- */
// back wall + ceiling + side-wall corners + baseboard + floor. returns floor y.
function room(S, o) {
  const fy = o.fy || 256, w = o.wall, f = o.floor || '23456';
  rect(S, 0, 0, 640, fy, w[2]);
  const pat = o.pat;
  if (pat === 'flower') for (let y = 30; y < fy - 20; y += 18) for (let x = ((y / 18 | 0) & 1) * 12; x < 640; x += 24) { px(S, x, y, w[3]); px(S, x - 1, y + 1, w[3]); px(S, x + 1, y + 1, w[3]); px(S, x, y + 2, w[3]); px(S, x, y + 1, w[4]); px(S, x + 3, y + 7, w[1]); }
  if (pat === 'stripe') for (let x = 0; x < 640; x += 12) { rect(S, x, 20, 3, fy - 20, w[3]); vl(S, x + 3, 20, fy - 20, w[1]); }
  if (pat === 'dots') for (let y = 28; y < fy - 20; y += 12) for (let x = ((y / 12 | 0) & 1) * 6; x < 640; x += 12) { px(S, x, y, w[3]); px(S, x + 1, y, w[1]); }
  if (pat === 'tile') { for (let y = 20; y < fy; y += 12) hl(S, 0, y, 640, w[1]); for (let y = 20; y < fy; y += 12) for (let x = ((y / 12 | 0) & 1) * 6; x < 640; x += 12) vl(S, x, y, 12, w[1]); for (let y = 21; y < fy; y += 12) for (let x = ((y / 12 | 0) & 1) * 6 + 1; x < 640; x += 12) hl(S, x, y, 10, w[3]); }
  if (pat === 'panel' || o.wains) { const top = fy - (o.wains || 92); box(S, 0, top - 4, 640, 6, w.slice(0, 4), { grad: false }); rect(S, 0, top + 2, 640, fy - top - 2, w[1]); for (let x = 14; x < 630; x += 58) inset(S, x, top + 10, 46, fy - top - 24, w[0] + w[1] + w[2] + w[3]); }
  dfill(S, 0, 20, 640, fy - 20, w[2], w[1], .04);
  // ceiling + crown
  rect(S, 0, 0, 640, 16, w[0]); dfill(S, 0, 10, 640, 6, w[1], w[0], .5); box(S, 0, 16, 640, 6, w.slice(0, 4), { grad: false }); shade(S, 0, 22, 640, 4, -1, .5);
  // side wall corners
  for (const [x, dir] of [[0, 1], [620, -1]]) { rect(S, x, 0, 20, fy, w[1]); dfill(S, x, 0, 20, fy, w[1], w[0], .25); vl(S, dir > 0 ? 20 : 619, 0, fy, w[0]); vl(S, dir > 0 ? 21 : 618, 22, fy - 22, w[3]); }
  shade(S, 22, fy - 18, 596, 10, -1, .25);
  // floor
  if (o.ftile) { rect(S, 0, fy, 640, 360 - fy, f[3]); for (let y = fy; y < 360; y += 14) hl(S, 0, y, 640, f[1]); for (let y = fy; y < 360; y += 14) for (let x = ((y - fy) / 14 & 1) * 14; x < 640; x += 28) { vl(S, x, y, 14, f[1]); dfill(S, x + 1, y + 1, 13, 13, f[2], f[3], .5); } }
  else { rect(S, 0, fy, 640, 360 - fy, f[3]); for (let y = fy; y < 360; y += 8) { hl(S, 0, y, 640, f[1]); hl(S, 0, y + 1, 640, f[4] || f[3]); const off = R(hash(y, 1, 9) * 90); for (let x = off; x < 640; x += 90 + R(hash(x, y, 9) * 60)) vl(S, x, y, 8, f[1]); for (let x = 0; x < 640; x += 3) if (hash(x, y, 7) < .07) hl(S, x, y + 3 + R(hash(x, y, 8) * 3), 5, f[2]); } }
  vshade_(S, fy, 360 - fy);
  box(S, 0, fy - 9, 640, 10, o.base || '5789', { grad: false });
  shade(S, 0, fy + 1, 640, 3, -1);
  return fy;
}
const vshade_ = (S, y, h) => K.vshade(S, 0, y + R(h * .55), 640, h - R(h * .55), 1.4);
// light pouring from a window onto the floor (dithered value step, clean 1:2 slope)
function sunpatch(S, x, w, fy, len = 70, slope = .5) { for (let j = 0; j < len; j++) shade(S, R(x + j * slope), fy + j, w, 1, 1, j < len * .7 ? .5 : .25); }
function lamp(S, x, by, m) { box(S, x - 2, by - 22, 4, 22, '2345', { grad: false }); box(S, x - 8, by - 3, 16, 4, '2345', { grad: false }); for (let j = 0; j < 14; j++) { const w = 10 + R(j * .6) * 2; hl(S, x - (w >> 1), by - 36 + j, w, j < 2 ? 'O' : j > 11 ? 'p' : 'P'); px(S, x - (w >> 1), by - 36 + j, 'o'); } m.glows.push(['lamp', x - 26, by - 52, 52, 52, 'night']); }
function plant(S, x, gy, s = 1) { box(S, x - 9 * s, gy - 16 * s, 18 * s, 16 * s, 'lnop'); hl(S, x - 9 * s + 1, gy - 14 * s, 18 * s - 2, 'm'); for (let i = 0; i < 6; i++) K.clump(S, x + (hash(i, 1, x) - .5) * 18 * s, gy - 20 * s - hash(i, 2, x) * 16 * s, R(6 * s), 'bcdefF', x + i); ground(S, x - 10 * s, gy, 20 * s, 2); }
function frame(S, x, y, w, h, kind) {
  box(S, x, y, w, h, 'lnop', { grad: false }); const ix = x + 3, iy = y + 3, iw = w - 6, ih = h - 6;
  if (kind === 'family') { rect(S, ix, iy, iw, ih, 'u'); rect(S, ix, iy + R(ih * .62), iw, ih - R(ih * .62), 'e'); hl(S, ix, iy + R(ih * .62), iw, 'f'); const fig = ['2', 'k', 'T', 'P']; for (let k = 0; k < 4; k++) { const fx = ix + R(iw * (.2 + k * .18)); box(S, fx - 2, iy + R(ih * .4), 5, R(ih * .32), '1' + fig[k] + fig[k] + fig[k], { grad: false }); rect(S, fx - 1, iy + R(ih * .3), 3, 3, 'M'); } }
  else if (kind === 'poster') { rect(S, ix, iy, iw, ih, 'B'); rect(S, ix + 3, iy + 3, iw - 6, R(ih * .55), 'u'); ell(S, ix + R(iw * .65), iy + R(ih * .25), 4, 4, 'O'); rect(S, ix + 3, iy + 3 + R(ih * .4), iw - 6, R(ih * .15), 'e'); hl(S, ix + 4, iy + R(ih * .72), iw - 8, '7'); hl(S, ix + 4, iy + R(ih * .82), R(iw * .5), '8'); }
  else { rect(S, ix, iy, iw, ih, 'u'); rect(S, ix, iy + R(ih * .6), iw, ih - R(ih * .6), 'd'); }
  shade(S, x + 2, y + h, w - 2, 2, -1);
}
function shelfBooks(S, x, y, w, sd, sparse = 0) { box(S, x, y, w, 5, 'lnop', { grad: false }); let i = x + 3; while (i < x + w - 4) { const bw = 4 + R(hash(i, 1, sd) * 3), bh = 16 + R(hash(i, 2, sd) * 9), c = ['1ijk', '1TUV', '1def', '1nop', '1yzY', '6789'][R(hash(i, 3, sd) * 5)]; if (hash(i, 4, sd) >= sparse) { box(S, i, y - bh, bw, bh, c, { grad: false }); hl(S, i + 1, y - bh + 4, bw - 2, c[3]); } i += bw + (hash(i, 5, sd) < .15 ? 6 : 0); } }
function damageRoom(S, d, sd, fy) {
  if (d <= 0) return;
  for (let i = 0; i < d * 4; i++) K.crack(S, R(40 + hash(i, 1, sd) * 560), R(30 + hash(i, 2, sd) * 120), 10 + R(hash(i, 3, sd) * 14 * d), sd + i);
  if (d >= 2) { for (let i = 0; i < d * 3; i++) { const x = R(40 + hash(i, 4, sd) * 560), y = R(26 + hash(i, 5, sd) * 150); box(S, x, y, 8 + R(hash(i, 6, sd) * 10), 5, '5789', { grad: false }); } for (let i = 0; i < d * 2; i++) K.rubble(S, R(30 + hash(i, 7, sd) * 540), fy + 30 + R(hash(i, 8, sd) * 60), 50 + R(hash(i, 9, sd) * 60), 14 + d * 3, { seed: sd + i }); }
  if (d >= 3) { // ceiling breach: the sky shows through, beams hang down
    const x0 = R(160 + hash(1, 1, sd) * 200), w = 160; for (let i = 0; i < w; i++) { const top = 0, bot = R(14 + Math.sin(i / w * Math.PI) * 30 + (hash(i >> 2, 2, sd) - .5) * 10); for (let y = top; y < bot; y++) S.put(x0 + i, y, K.skyAt(x0 + i, y + 40)); px(S, x0 + i, bot, '8'); px(S, x0 + i, bot + 1, '5'); }
    line(S, x0 + 20, 20, x0 + 70, 120, 'n', 4); line(S, x0 + 24, 20, x0 + 74, 120, 'l'); line(S, x0 + 120, 26, x0 + 150, 96, 'n', 3);
    K.rubble(S, x0 - 20, fy + 70, 220, 40, { seed: sd + 9, beam: true });
  }
}
const lampGlowAt = (m, x, y, r = 30) => m.glows.push(['lamp', x - r, y - r, r * 2, r * 2, 'night']);
const ROSE = '0hijkH', CREAM = '45789A', SAGE = '3cdefF', BLUE = 'QTUVIJ', WOOD = '23456';
const bedState = () => F('bedMade' + cd()) || cd() >= 5 ? 'made' : 'unmade';

/* ---------------- Haneul's room ---------------- */
// bed seen side-on along the back wall, head to the left
function bed(S, x, fy, w, q, state, m) {
  const mt = fy - 44;
  K.rbox(S, x, fy - 104, 18, 104, 'lmnop', 3); for (let j = 0; j < 3; j++) inset(S, x + 4, fy - 94 + j * 28, 10, 24, 'lmno');
  K.rbox(S, x + w - 16, fy - 66, 16, 66, 'lmnop', 3); inset(S, x + w - 12, fy - 58, 8, 34, 'lmno');
  box(S, x + 14, fy - 24, w - 28, 14, 'lmno', { grad: false }); for (const lx of [x + 22, x + w - 30]) box(S, lx, fy - 10, 7, 10, 'lmno', { grad: false });
  K.rbox(S, x + 16, mt, w - 32, 22, '6789A', 2); hl(S, x + 18, mt + 12, w - 36, '7');
  K.rbox(S, x + 22, mt - 16, 54, 22, '789AB', 5); hl(S, x + 30, mt - 6, 38, '9'); px(S, x + 48, mt - 10, '9');
  if (state === 'made') {
    K.rbox(S, x + 72, mt - 8, w - 88, 44, q, 4, { tex: .1 });
    for (let i = x + 96; i < x + w - 22; i += 14) for (let j = mt + 2; j < mt + 30; j += 10) { px(S, i, j, q[4] || q[3]); px(S, i + 1, j, q[4] || q[3]); px(S, i, j + 1, q[1]); }
    K.rbox(S, x + 72, mt - 8, 20, 44, '789AB', 3);
  } else {
    K.rbox(S, x + 150, mt - 2, w - 166, 40, q, 4, { tex: .1 }); K.ell(S, x + 170, mt + 2, 22, 10, q[2]); K.ell(S, x + 214, mt - 2, 26, 12, q[2]); K.ell(S, x + 214, mt - 6, 22, 7, q[3]); K.ell(S, x + 170, mt - 1, 18, 6, q[3]);
    line(S, x + 150, mt + 10, x + 236, mt + 6, q[1]); K.rbox(S, x + w - 40, mt + 20, 26, 34, q, 3);
    for (let i = 0; i < 40; i += 3) px(S, x + 96 + i, mt + 8 + (i & 1), '8');
  }
  ground(S, x, fy + 1, w + 4, 3);
}
function rug(S, cx, y, w, h, m) { box(S, cx - (w >> 1), y, w, h, m, { grad: false }); inset(S, cx - (w >> 1) + 5, y + 4, w - 10, h - 8, m); for (let i = 8; i < w - 8; i += 12) { px(S, cx - (w >> 1) + i, y + (h >> 1), m[3]); px(S, cx - (w >> 1) + i + 1, y + (h >> 1) - 1, m[3]); px(S, cx - (w >> 1) + i + 1, y + (h >> 1) + 1, m[3]); } for (let i = 2; i < w - 2; i += 3) { vl(S, cx - (w >> 1) + i, y - 3, 3, m[3]); vl(S, cx - (w >> 1) + i, y + h, 3, m[3]); } }
function hangPlant(S, m, x, y, n = 3) { vl(S, x, 22, y - 22, '3'); K.rbox(S, x - 10, y, 20, 14, 'lnop', 3); for (let i = 0; i < 4; i++) K.clump(S, x - 8 + i * 5, y - 2, 5, 'bcdef', x + i); for (let i = 0; i < n; i++) m.vines.push([x - 8 + i * 8, y + 12, 14 + R(hash(i, x, 3) * 20), 1.1, x * .1 + i * 2, 3]); }
function clock(S, x, y) { K.ell(S, x, y, 12, 12, '3'); K.ell(S, x, y, 10, 10, 'A'); K.ell(S, x - 1, y - 1, 9, 9, 'B'); vl(S, x, y - 7, 7, '1'); hl(S, x, y, 6, '1'); px(S, x, y, 'Z'); }
function calendar(S, x, y) { box(S, x, y, 34, 40, '6AB', { grad: false }); rect(S, x + 2, y + 2, 30, 8, 'Z'); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) rect(S, x + 4 + i * 6, y + 14 + j * 6, 3, 3, i === 2 && j === 1 ? 'j' : '8'); }
V.bedroom_bed = {
  scene: 'bedroom', hy: 200, key: () => bedState(),
  build(S, d, m) {
    const fy = room(S, { wall: ROSE, pat: 'flower', fy: 262 });
    win(S, 286, 60, 128, 98, { sky: true, cur: ['h', 'j'], broken: d >= 2, fr: '6789' }); m.glows.push(['sun', 270, 50, 160, 190, 'day']);
    for (let x = 268; x < 434; x += 2) px(S, x, 52 + R(Math.sin((x - 268) / 166 * Math.PI) * 6), '1');
    for (let k = 0; k < 9; k++) { const x = 272 + k * 19, y = 53 + R(Math.sin((x - 268) / 166 * Math.PI) * 6); px(S, x, y + 1, 'O'); m.leds.push([x, y + 1, 'OPO'[k % 3], 1]); }
    frame(S, 110, 70, 50, 64, 'poster'); frame(S, 176, 88, 36, 28, 'family');
    box(S, 470, 98, 92, 6, 'lnop', { grad: false }); box(S, 476, 72, 16, 26, '1ijk'); box(S, 496, 78, 14, 20, '1TUV'); box(S, 514, 66, 12, 32, '1def'); ell(S, 540, 88, 10, 10, '7'); ell(S, 540, 86, 9, 9, 'A'); px(S, 536, 84, '0'); px(S, 543, 84, '0'); px(S, 540, 89, 'k');
    bed(S, 200, fy, 300, '1ijkH', bedState(), m);
    box(S, 140, fy - 54, 48, 54, 'lmno'); inset(S, 146, fy - 46, 36, 18, 'lmno'); inset(S, 146, fy - 24, 36, 18, 'lmno'); rect(S, 162, fy - 38, 4, 2, 'P'); rect(S, 162, fy - 16, 4, 2, 'P'); ground(S, 140, fy + 1, 50, 3);
    lamp(S, 164, fy - 54, m);
    box(S, 520, fy - 50, 70, 50, 'lmno'); for (let j = 0; j < 3; j++) { inset(S, 526, fy - 44 + j * 14, 58, 12, 'lmno'); rect(S, 553, fy - 39 + j * 14, 4, 2, 'P'); } ground(S, 520, fy + 1, 72, 3);
    if (bedState() === 'made') { ell(S, 330, fy - 52, 8, 8, 'A'); ell(S, 330, fy - 64, 7, 6, 'A'); px(S, 327, fy - 66, '0'); px(S, 333, fy - 66, '0'); ell(S, 324, fy - 72, 2, 3, 'A'); ell(S, 336, fy - 72, 2, 3, 'A'); }
    rug(S, 340, fy + 30, 260, 52, 'hijk');
    hangPlant(S, m, 470, 150, 3); clock(S, 238, 58); calendar(S, 560, 120);
    sunpatch(S, 300, 100, fy + 1, 50);
    plant(S, 600, fy + 2, 1.2);
    damageRoom(S, d, 41, fy);
    m.motes.push([280, 70, 150, 200, 12]);
  },
  hot: () => [{ id: 'bed', x: 200, y: 160, w: 300, h: 110 }, { id: 'bwin', x: 286, y: 60, w: 128, h: 98 }, { id: 'plush_b', x: 316, y: 186, w: 30, h: 30, when: () => bedState() === 'made' }],
  nav: { left: { to: 'bedroom_door', label: 'Door' }, right: { to: 'bedroom_desk', label: 'Desk' } },
  fg(S) { if (G.story.awaitGetUp) { for (let y = 290; y < 360; y++) { const off = R(Math.sin(y * .12) * 6); hl(S, 0, y, 640, (y + off) % 9 === 0 ? 'j' : y < 300 ? 'k' : 'j'); } for (let x = 0; x < 640; x++) { const y = 290 + R(Math.sin(x * .02) * 6 + Math.sin(x * .07) * 3); for (let k = 0; k < 2; k++) px(S, x, y - k, 'H'); } } },
};
V.bedroom_desk = {
  scene: 'bedroom', hy: 200, key: () => (F('bagPacked' + cd()) ? 'b' : '') + (F('hw' + cd()) ? 'h' : ''),
  build(S, d, m) {
    const fy = room(S, { wall: ROSE, pat: 'flower', fy: 262 });
    win(S, 40, 54, 86, 112, { sky: true, cur: ['h', 'j'], broken: d >= 2 }); m.glows.push(['sun', 30, 40, 110, 200, 'day']);
    box(S, 170, 64, 160, 84, 'lnop'); inset(S, 175, 69, 150, 74, 'mnop'); dfill(S, 177, 71, 146, 70, 'o', 'n', .5);
    const notes = [[182, 76, 'B'], [212, 80, 'O'], [246, 74, 'J'], [280, 78, 'H'], [190, 108, 'J'], [226, 110, 'B'], [262, 104, 'O'], [298, 112, 'B']];
    for (const [x, y, c] of notes) { box(S, x, y, 22, 20, '6' + c + c + c, { grad: false }); hl(S, x + 3, y + 8, 14, '7'); hl(S, x + 3, y + 12, 10, '7'); px(S, x + 10, y + 2, 'Z'); }
    box(S, 150, fy - 70, 280, 10, 'lnopP'); box(S, 156, fy - 60, 268, 16, 'lmno', { grad: false }); for (const x of [170, 260, 350]) { inset(S, x, fy - 58, 72, 12, 'lmno'); rect(S, x + 34, fy - 53, 6, 2, 'P'); }
    box(S, 158, fy - 44, 8, 44, 'lmno', { grad: false }); box(S, 414, fy - 44, 8, 44, 'lmno', { grad: false }); ground(S, 150, fy + 1, 282, 3);
    box(S, 214, fy - 112, 92, 42, '0QTU'); inset(S, 218, fy - 108, 84, 34, '0RTU'); m.screens.push([220, fy - 106, 80, 30, 'lap']); m.glows.push(['tv', 200, fy - 130, 120, 70, 'always']); box(S, 206, fy - 72, 108, 4, '1345', { grad: false });
    lamp(S, 180, fy - 70, m);
    for (let k = 0; k < 6; k++) { const c = ['1ijk', '1TUV', '1def', '1nop', '1yzY', '6789'][k]; box(S, 340 + k * 7, fy - 98, 6, 28, c, { grad: false }); hl(S, 341 + k * 7, fy - 92, 4, c[3]); }
    box(S, 392, fy - 84, 12, 14, '6789'); vl(S, 394, fy - 92, 8, 'i'); vl(S, 398, fy - 94, 10, 'T'); vl(S, 401, fy - 90, 6, 'd');
    if (F('hw' + cd())) { box(S, 316, fy - 76, 34, 6, '89AB', { grad: false }); hl(S, 320, fy - 74, 24, 'U'); }
    // bookshelf
    box(S, 470, 70, 120, fy - 70, 'lmno'); for (let s = 0; s < 5; s++) { const y = 70 + 32 + s * 34; inset(S, 476, y - 30, 108, 30, 'lmno'); shelfBooks(S, 478, y, 104, s * 7 + 1, d >= 3 ? .4 : 0); } ground(S, 470, fy + 1, 122, 3);
    // chair back in the foreground
    box(S, 262, 238, 80, 70, 'lmnop'); inset(S, 270, 246, 64, 40, 'lmno'); box(S, 270, 308, 8, 52, 'lmno', { grad: false }); box(S, 326, 308, 8, 52, 'lmno', { grad: false });
    if (!F('bagPacked' + cd()) && cd() < 3) { box(S, 90, fy + 2 - 44, 46, 44, '0RTU'); box(S, 96, fy - 54, 34, 12, '0QRT', { grad: false }); inset(S, 98, fy - 28, 30, 16, '0RTU'); box(S, 122, fy - 30, 6, 8, '1ijk', { grad: false }); ground(S, 88, fy + 1, 50, 3); }
    damageRoom(S, d, 51, fy);
  },
  dyn(S, t, d, X) { for (const [x, y, w, h] of X.meta.screens) { for (let j = 0; j < h; j += 4) { const len = R(K.hash(j, Math.floor(t * 1.5) + j, 3) * (w - 10)); hl(S, x + 3, y + 2 + j, len, j % 8 ? 'J' : 'I'); } if (Math.floor(t * 2) & 1) rect(S, x + 3, y + h - 4, 4, 2, 'J'); } },
  hot: () => [{ id: 'desk', x: 150, y: 140, w: 280, h: 120 }, { id: 'bookshelf_b', x: 470, y: 70, w: 120, h: 190 }],
  nav: { left: { to: 'bedroom_bed', label: 'Bed' }, right: { to: 'bedroom_door', label: 'Door' } },
};
V.bedroom_door = {
  scene: 'bedroom', hy: 200,
  build(S, d, m) {
    const fy = room(S, { wall: ROSE, pat: 'flower', fy: 262 });
    box(S, 60, 40, 170, fy - 40, 'lmnop'); vl(S, 145, 46, fy - 52, 'l'); for (const x of [68, 152]) { inset(S, x, 50, 70, 120, 'lmno'); inset(S, x, 178, 70, fy - 196, 'lmno'); } rect(S, 138, 140, 3, 14, 'P'); rect(S, 150, 140, 3, 14, 'P'); box(S, 52, 32, 186, 10, 'lmnop', { grad: false }); ground(S, 60, fy + 1, 172, 3);
    door(S, 340, 70, 104, fy - 72, 'lmno'); box(S, 352, 94, 80, 24, '6AB', { grad: false }); text(S, 370, 103, 'KNOCK!', 'j', { sh: '9' });
    box(S, 480, 70, 44, 80, 'lnop'); rect(S, 484, 74, 36, 72, 'v'); dfill(S, 484, 110, 36, 36, 'u', 'v', .5); line(S, 488, 130, 512, 80, 'B'); line(S, 492, 134, 516, 84, 'w');
    box(S, 540, 80, 50, 60, '6AB'); rect(S, 542, 82, 46, 10, 'Z'); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) rect(S, 545 + i * 7, 98 + j * 9, 4, 4, i === 3 && j === 1 ? 'j' : '8');
    rug(S, 392, fy + 26, 200, 44, 'hijk'); hangPlant(S, m, 290, 120, 2);
    plant(S, 590, fy + 2, 1.4);
    damageRoom(S, d, 61, fy);
  },
  hot: () => [{ id: 'wardrobe', x: 60, y: 40, w: 170, h: 220 }, { id: 'door_b', x: 340, y: 70, w: 104, h: 190, go: 'hall' }],
  nav: { left: { to: 'bedroom_desk', label: 'Desk' }, right: { to: 'bedroom_bed', label: 'Bed' }, up: { to: 'hall', label: 'Hallway' } },
};

/* ---------------- hallway / living / entry ---------------- */
V.hall = {
  scene: 'home', hy: 200, name: 'Hallway',
  build(S, d, m) {
    const fy = room(S, { wall: CREAM, pat: 'panel', fy: 270, wains: 96 });
    const doors = [[60, 'hijk', 'MEI'], [230, 'TUVI', 'BATH'], [420, 'lmno', 'MOM DAD']];
    for (const [x, c, l] of doors) { door(S, x, 70, 100, fy - 72, '1' + c.slice(0, 3)); box(S, x + 20, 84, 60, 14, '6AB', { grad: false }); text(S, x + 50 - (K.textW(l) >> 1), 88, l, c[1]); }
    for (const x of [176, 352, 540]) { frame(S, x, 96, 40, 30, 'family'); }
    for (const x of [190, 380, 560]) { box(S, x - 14, 22, 28, 6, '5789', { grad: false }); ell(S, x, 32, 10, 5, 'P'); hl(S, x - 8, 30, 16, 'O'); lampGlowAt(m, x, 34, 40); }
    for (let y = fy + 4; y < 360; y++) { const w = 120 + (y - fy) * 1.2; hl(S, 320 - R(w / 2), y, R(w), (y & 3) ? 'i' : 'j'); px(S, 320 - R(w / 2), y, 'h'); px(S, 320 + R(w / 2) - 1, y, 'h'); }
    damageRoom(S, d, 71, fy);
  },
  hot: () => [{ id: 'd_mei', x: 60, y: 70, w: 100, h: 200, go: 'mei_room' }, { id: 'd_bath', x: 230, y: 70, w: 100, h: 200, go: 'bathroom' }, { id: 'd_parents', x: 420, y: 70, w: 100, h: 200, go: 'parents' }],
  nav: { up: { to: 'living', label: 'Living room' }, down: { to: 'bedroom_door', label: 'Your room' } },
};
const livingKey = () => [cd() < 3 && !F('ate' + cd()) && G.clock.hour() < 12 ? 'f' : '', G.npcs.isAt('mom', 'home') && G.clock.hour() < 10 && cd() < 3 ? 'c' : '', cd() >= 3 && cd() < 5 ? 't' : ''].join('');
V.living = {
  scene: 'home', hy: 200, name: 'Living room', key: livingKey,
  build(S, d, m) {
    const k = livingKey(), fy = room(S, { wall: CREAM, pat: 'stripe', fy: 266 });
    // kitchen: upper cabinets, tiled splash, counter, stove, fridge
    for (let i = 0; i < 4; i++) { box(S, 40 + i * 52, 46, 50, 54, '4789A'); inset(S, 46 + i * 52, 52, 38, 42, '5789'); rect(S, 76 + i * 52, 86, 2, 6, 'P'); }
    for (let y = 110; y < fy - 60; y += 8) for (let x = 40; x < 248; x += 8) { box(S, x, y, 8, 8, '6899', { grad: false }); }
    box(S, 36, fy - 62, 216, 10, '6789AB'); box(S, 40, fy - 52, 208, 52, '4678'); for (let i = 0; i < 4; i++) { inset(S, 44 + i * 51, fy - 46, 46, 42, '4678'); rect(S, 64 + i * 51, fy - 42, 6, 2, 'A'); }
    box(S, 150, fy - 70, 56, 9, '0123'); for (const x of [162, 190]) { ell(S, x, fy - 66, 7, 2, '3'); ell(S, x, fy - 66, 4, 1, '1'); }
    if (k.includes('c')) { box(S, 178, fy - 84, 26, 14, '2345'); hl(S, 178, fy - 84, 26, '6'); m.glows.push(['fire', 170, fy - 90, 40, 26, 'always']); }
    box(S, 92, fy - 70, 34, 8, 'TUVI'); vl(S, 108, fy - 82, 12, '7'); hl(S, 108, fy - 82, 8, '7');
    box(S, 262, 40, 66, fy - 40, '6789A'); hl(S, 266, 122, 58, '6'); vl(S, 316, 56, 30, '7'); vl(S, 316, 132, 50, '7'); box(S, 272, 60, 12, 12, '1ijk', { grad: false }); box(S, 290, 70, 14, 18, '89AB', { grad: false }); ground(S, 262, fy + 1, 68, 3);
    // window + clock + photo
    win(S, 380, 56, 140, 92, { sky: true, cur: ['o', 'p'], broken: d >= 3 }); m.glows.push(['sun', 370, 50, 160, 180, 'day']);
    frame(S, 540, 70, 56, 42, 'family'); ell(S, 350, 70, 12, 12, '3'); ell(S, 350, 70, 10, 10, 'A'); vl(S, 350, 63, 7, '1'); hl(S, 350, 70, 6, '1');
    // dining table + chairs
    for (const x of [390, 470, 550]) { box(S, x, fy - 70, 34, 50, 'lmno'); inset(S, x + 5, fy - 64, 24, 26, 'lmno'); box(S, x - 2, fy - 22, 38, 6, 'lmno', { grad: false }); box(S, x + 2, fy - 16, 4, 16, 'lmno', { grad: false }); box(S, x + 28, fy - 16, 4, 16, 'lmno', { grad: false }); }
    box(S, 370, fy - 46, 236, 8, 'lnopP'); box(S, 380, fy - 38, 8, 38, 'lmno', { grad: false }); box(S, 588, fy - 38, 8, 38, 'lmno', { grad: false }); ground(S, 370, fy + 1, 238, 3);
    box(S, 410, fy - 47, 160, 4, '89AB', { grad: false });
    if (k.includes('f')) for (const [x, c] of [[430, 'P'], [480, 'Z'], [530, 'p']]) { ell(S, x, fy - 50, 14, 4, 'A'); ell(S, x, fy - 51, 8, 2, c); }
    else if (d < 3) { box(S, 482, fy - 66, 12, 18, 'TUVI'); for (let i = 0; i < 4; i++) K.clump(S, 482 + i * 4, fy - 74 - (i & 1) * 4, 4, 'ghijkH', i); }
    // sofa back (foreground) + tv glow
    for (let x = -10; x < 230; x += 78) K.rbox(S, x, 270, 76, 44, 'ghijk', 6); K.rbox(S, -24, 300, 268, 70, 'ghijk', 6, { tex: .1 }); hl(S, 0, 306, 236, 'k'); K.rbox(S, 224, 282, 34, 86, 'ghijk', 7); hl(S, 228, 290, 26, 'k');
    if (k.includes('t')) { m.glows.push(['tv', 20, 160, 140, 120, 'always']); }
    damageRoom(S, d, 81, fy);
  },
  hot: () => [{ id: 'counter', x: 36, y: 140, w: 216, h: 126 }, { id: 'fridge', x: 262, y: 40, w: 66, h: 226 }, { id: 'table', x: 370, y: 190, w: 238, h: 76 }, { id: 'photo_h', x: 540, y: 70, w: 56, h: 42 }, { id: 'sofa', x: 0, y: 270, w: 236, h: 90 }],
  slots: [{ npc: 'mom', x: 120, y: 268, h: 112, dir: 'up' }, { npc: 'mei', x: 340, y: 290, h: 96, dir: 'down' }, { npc: 'dad', x: 548, y: 266, h: 110, dir: 'down', pose: 'sit' }],
  nav: { down: { to: 'hall', label: 'Hallway' }, right: { to: 'entry', label: 'Front door' } },
};
V.entry = {
  scene: 'home', hy: 200, name: 'Front door',
  build(S, d, m) {
    const fy = room(S, { wall: CREAM, pat: 'panel', fy: 270, ftile: true, floor: '3456789' });
    door(S, 266, 54, 108, fy - 56, '1TUV', { glass: true });
    box(S, 60, fy - 56, 120, 56, 'lmno'); inset(S, 66, fy - 50, 108, 20, 'lmno'); inset(S, 66, fy - 26, 108, 20, 'lmno');
    (cd() >= 5 ? ['1ijk', '6789'] : ['0123', '1ijk', '6789', '1TUV', 'lmno']).forEach((c, i) => box(S, 72 + i * 20, fy - 46, 16, 10, c, { grad: false })); ground(S, 60, fy + 1, 122, 3);
    box(S, 420, 70, 150, 8, 'lnop', { grad: false }); for (let i = 0; i < (cd() >= 5 ? 2 : 4); i++) { const x = 432 + i * 34, c = ['lmno', '1TUV', '1ijk', 'lnoP'][i]; px(S, x + 10, 78, 'P'); poly(S, [[x, 82], [x + 22, 82], [x + 26, 150], [x - 4, 150]], c[2]); line(S, x, 82, x - 4, 150, c[1]); line(S, x + 22, 82, x + 26, 150, c[3]); }
    frame(S, 90, 80, 90, 64, 'family');
    for (let y = fy + 6; y < fy + 40; y++) hl(S, 250, y, 140, (y & 3) ? 'n' : 'o');
    plant(S, 600, fy + 2, 1.4); box(S, 312, 22, 16, 6, '5789', { grad: false }); ell(S, 320, 32, 9, 5, 'P'); lampGlowAt(m, 320, 36, 44);
    damageRoom(S, d, 91, fy);
  },
  hot: () => [{ id: 'frontdoor', x: 266, y: 54, w: 108, h: 214, go: 'garden' }, { id: 'shoerack', x: 60, y: 210, w: 120, h: 56 }, { id: 'photo_h', x: 90, y: 80, w: 90, h: 64 }],
  nav: { left: { to: 'living', label: 'Living room' }, up: { to: 'garden', label: 'Outside', check: true } },
};
V.bathroom = {
  scene: 'bathroom', hy: 200,
  build(S, d, m) {
    const fy = room(S, { wall: BLUE, pat: 'tile', fy: 270, ftile: true, floor: '56789A', base: 'UVIJ' });
    win(S, 470, 50, 70, 50, { sky: true, nomull: true });
    box(S, 236, 60, 112, 96, 'lnop'); rect(S, 240, 64, 104, 88, 'v'); dfill(S, 240, 110, 104, 42, 'u', 'v', .5); line(S, 250, 140, 290, 70, 'w'); line(S, 256, 144, 296, 74, 'B'); if (d >= 2) { line(S, 244, 70, 330, 150, '3'); line(S, 330, 70, 260, 148, '3'); }
    box(S, 236, fy - 80, 112, 14, '6789AB'); ell(S, 292, fy - 76, 30, 4, 'I'); box(S, 288, fy - 92, 6, 14, '789A', { grad: false }); box(S, 248, fy - 66, 88, 66, '56789'); inset(S, 256, fy - 58, 72, 50, '5678'); box(S, 244, fy - 94, 8, 14, '1ijk', { grad: false }); box(S, 330, fy - 94, 8, 14, '1TUV', { grad: false }); ground(S, 236, fy + 1, 114, 3);
    box(S, 390, fy - 60, 230, 60, '56789A'); box(S, 396, fy - 66, 224, 10, '6789AB'); ell(S, 600, fy - 70, 4, 3, '7'); if (d < 3) { rect(S, 400, fy - 62, 212, 4, 'v'); m.water.push([400, fy - 62, 212, 4]); } ground(S, 390, fy + 1, 232, 3);
    box(S, 60, fy - 70, 64, 70, '6789A'); ell(S, 92, fy - 40, 22, 14, '6'); ell(S, 92, fy - 40, 18, 11, 'I'); rect(S, 70, fy - 66, 44, 4, '7'); ground(S, 60, fy + 1, 66, 3);
    for (const [x, c] of [[150, '1ijk'], [180, '1TUV']]) { hl(S, x - 2, 120, 26, '7'); box(S, x, 122, 22, 60, c); hl(S, x + 1, 170, 20, 'A'); }
    box(S, 312, 22, 16, 6, '5789', { grad: false }); ell(S, 320, 32, 9, 5, 'P'); lampGlowAt(m, 320, 36, 44);
    damageRoom(S, d, 101, fy);
  },
  hot: () => [{ id: 'sink', x: 236, y: 60, w: 112, h: 210 }, { id: 'tub', x: 390, y: 200, w: 230, h: 70 }, { id: 'washer', x: 60, y: 200, w: 64, h: 70 }],
  nav: { down: { to: 'hall', label: 'Hallway' } },
};
V.parents = {
  scene: 'parents', hy: 200,
  build(S, d, m) {
    const fy = room(S, { wall: SAGE, pat: 'stripe', fy: 266 });
    win(S, 40, 54, 80, 110, { sky: true, cur: ['T', 'U'] }); m.glows.push(['sun', 30, 40, 100, 200, 'day']);
    frame(S, 270, 60, 100, 64, 'family');
    // double bed seen from the foot
    box(S, 210, fy - 120, 220, 70, 'lmno'); for (let i = 0; i < 4; i++) inset(S, 218 + i * 52, fy - 112, 46, 54, 'lmno');
    box(S, 214, fy - 64, 212, 30, '6789A'); box(S, 230, fy - 76, 80, 22, '789AB'); box(S, 330, fy - 76, 80, 22, '789AB');
    box(S, 206, fy - 50, 228, 50, cd() >= 4 ? 'QTUVI' : 'QTUVI'); for (let x = 216; x < 426; x += 14) px(S, x, fy - 40, 'J'); if (cd() >= 4) { line(S, 260, fy - 50, 300, fy - 30, 'T'); }
    box(S, 206, fy - 50, 228, 8, '89AB', { grad: false }); ground(S, 206, fy + 1, 230, 3);
    for (const x of [150, 448]) { box(S, x, fy - 56, 44, 56, 'lmno'); inset(S, x + 5, fy - 48, 34, 18, 'lmno'); inset(S, x + 5, fy - 26, 34, 18, 'lmno'); lamp(S, x + 22, fy - 56, m); ground(S, x, fy + 1, 46, 3); }
    box(S, 520, 60, 92, fy - 60, cd() >= 5 ? 'lmno' : 'lmnop'); if (cd() >= 5) { rect(S, 526, 66, 40, fy - 72, '1'); vl(S, 530, 80, 30, '5'); hl(S, 528, 80, 30, '6'); } else { vl(S, 566, 66, fy - 72, 'l'); inset(S, 526, 70, 36, 180, 'lmno'); inset(S, 570, 70, 36, 180, 'lmno'); } ground(S, 520, fy + 1, 94, 3);
    damageRoom(S, d, 111, fy);
  },
  hot: () => [{ id: 'pbed', x: 206, y: 146, w: 228, h: 120 }, { id: 'pphoto', x: 270, y: 60, w: 100, h: 64 }, { id: 'pwardrobe', x: 520, y: 60, w: 92, h: 206 }, { id: 'vanity', x: 150, y: 150, w: 44, h: 60 }],
  slots: [{ npc: 'mom', x: 270, y: 196, h: 96, pose: 'sleep' }, { npc: 'dad', x: 370, y: 196, h: 104, pose: 'sleep' }],
  nav: { down: { to: 'hall', label: 'Hallway' } },
};
V.mei_room = {
  scene: 'mei', hy: 200, key: () => (cd() === 4 && !G.quests.stepDone('mei4', 'note')) ? 'n' : '',
  build(S, d, m) {
    const fy = room(S, { wall: '56789A', pat: 'dots', fy: 262 });
    win(S, 230, 54, 110, 84, { sky: true, cur: ['o', 'P'], broken: d >= 3 }); m.glows.push(['sun', 220, 48, 130, 180, 'day']);
    text(S, 400, 52, 'MY FAMILY', 'j', { sh: '7' });
    [[400, 64, 'j'], [440, 70, 'U'], [480, 62, 'P'], [520, 72, 'f']].forEach(([x, y, c], i) => { box(S, x, y, 34, 28, '6AB', { grad: false }); ell(S, x + 9, y + 8, 3, 3, 'P'); rect(S, x + 3, y + 19, 28, 6, 'e'); for (let f = 0; f < 3; f++) rect(S, x + 12 + f * 6, y + 10, 3, 9, ['2', c, 'T'][f]); });
    bed(S, 30, fy, 190, cd() === 4 ? '6789A' : 'lnopP', cd() === 4 ? 'unmade' : 'made', m);
    for (let i = 0; i < 4; i++) { const x = 150 + i * 14, c = ['A', 'I', 'k', 'M'][i]; ell(S, x, fy - 52, 6, 6, c); px(S, x - 2, fy - 54, '0'); px(S, x + 2, fy - 54, '0'); }
    box(S, 380, fy - 70, 150, 8, 'hijkH'); box(S, 386, fy - 62, 8, 62, 'hijk', { grad: false }); box(S, 516, fy - 62, 8, 62, 'hijk', { grad: false }); ground(S, 380, fy + 1, 152, 3);
    if (cd() === 4 && !G.quests.stepDone('mei4', 'note')) { box(S, 438, fy - 82, 28, 14, '6AB', { grad: false }); hl(S, 442, fy - 78, 18, 'Y'); hl(S, 442, fy - 75, 14, 'Y'); box(S, 462, fy - 84, 4, 16, '1ijk', { grad: false }); }
    else for (let i = 0; i < 7; i++) box(S, 420 + i * 6, fy - 84, 4, 14, ['1Z', '1oP', '1TV', '1ef', '1jk', '1np', '1yY'][i] + 'k', { grad: false });
    line(S, 580, fy, 560, fy - 120, 'n', 2); line(S, 600, fy, 620, fy - 120, 'n', 2); box(S, 550, fy - 116, 80, 64, '6AB'); rect(S, 554, fy - 112, 72, 34, 'u'); ell(S, 610, fy - 104, 5, 5, 'P'); rect(S, 554, fy - 78, 72, 22, 'e'); for (let f = 0; f < 4; f++) rect(S, 566 + f * 12, fy - 92, 5, 16, ['2', 'k', 'T', 'P'][f]);
    box(S, 300, fy - 40, 64, 40, 'lnopP'); inset(S, 306, fy - 30, 52, 24, 'lnop'); ground(S, 300, fy + 1, 66, 3);
    rug(S, 330, fy + 28, 220, 48, 'ijkH');
    damageRoom(S, d, 121, fy);
  },
  hot: () => [{ id: 'meibed', x: 30, y: 170, w: 190, h: 92 }, { id: 'meidesk', x: 380, y: 170, w: 150, h: 92 }, { id: 'easel', x: 550, y: 140, w: 80, h: 122 }, { id: 'drawing', x: 400, y: 50, w: 154, h: 50 }, { id: 'toybox', x: 300, y: 222, w: 64, h: 40 }],
  slots: [{ npc: 'mei', x: 470, y: 300, h: 100, dir: 'down' }],
  nav: { down: { to: 'hall', label: 'Hallway' } },
};
})();
