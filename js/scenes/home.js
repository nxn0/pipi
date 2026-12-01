/* scene module: home interiors. like room-desktop.js, a scene = palette keys + layout + animation anchors,
   but the layout is built with the kit instead of hardcoded rows. */
(function () {
const K = PXK, { rect, hl, vl, line, poly, ell, bevel, speck, dith, text, hash } = K, R = Math.round;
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
const ROSE = ['h', 'i', 'j', 'k'], CREAM = ['5', '6', '7', '8'], WOOD = ['3', '4', '5', '6'], WOODL = ['4', '5', '6', '7'], TILE = ['R', 'T', 'U', 'V'];
const lampGlow = (m, x, y, s = 1) => m.glows.push(['lamp', x - 8 * s, y - 6 * s, 16 * s, 16 * s, 'night']);
const pic = (S, x, y, w, h) => K.picture(S, x, y, w, h, (px, py, pw, ph) => { rect(S, px, py + R(ph * .6), pw, ph - R(ph * .6), 'd'); for (let k = 0; k < 4; k++) rect(S, px + 2 + k * R(pw / 5), py + R(ph * .35), 2, R(ph * .3), ['2', 'i', 'R', 'o'][k]); });
const bedState = () => F('bedMade' + cd()) || cd() >= 5 ? 'made' : 'unmade';

V.bedroom_bed = {
  scene: 'bedroom', hy: 60, key: () => bedState(),
  build(S, d, m) {
    const rm = K.room(S, { b: [62, 24, 258, 118], vy: 80, wall: ROSE, floor: WOOD, pat: 'dots' });
    K.cut(S, 132, 36, 56, 42, { cur: ['h', 'j'], broken: d >= 2 }); m.glows.push(['sun', 132, 36, 56, 60, 'day']);
    pic(S, 78, 40, 24, 30);
    hl(S, 206, 52, 40, '4'); hl(S, 206, 53, 40, '2'); rect(S, 228, 46, 4, 6, 'Z'); rect(S, 234, 47, 4, 5, 'T'); rect(S, 240, 45, 3, 7, 'd'); ell(S, 216, 48, 4, 4, 'k'); S.put(215, 47, '0'); S.put(217, 47, '0');
    K.rbox(S, rm, .3, .7, 0, .42, 1, 1.04, WOODL);
    K.rbox(S, rm, .3, .7, 0, .1, 1.04, 2.15, WOOD);
    K.rbox(S, rm, .31, .69, .1, .19, 1.04, 2.12, ['6', '7', '8', '9'], { shadow: false });
    K.rbox(S, rm, .35, .65, .19, .26, 1.06, 1.28, ['7', '8', '9', '9'], { shadow: false });
    if (bedState() === 'made') { const f = K.rbox(S, rm, .3, .7, .17, .22, 1.3, 2.16, ['h', 'i', 'j', 'k'], { shadow: false }); for (let x = f[0] + 4; x < f[0] + f[2]; x += 8) hl(S, x, f[1] + 2, 3, 'k'); ell(S, 185, 104, 4, 4, '8'); ell(S, 185, 99, 3, 3, '8'); S.put(184, 98, '0'); S.put(186, 98, '0'); }
    else { K.rbox(S, rm, .3, .7, .17, .22, 1.7, 2.16, ['h', 'i', 'j', 'k'], { shadow: false }); const [x, y] = K.rp(rm, .4, .2, 1.5); poly(S, [[x - 16, y], [x + 30, y - 4], [x + 40, y + 6], [x - 10, y + 10]], 'i'); line(S, x - 10, y + 4, x + 30, y + 2, 'h'); }
    K.rbox(S, rm, .74, .88, 0, .2, 1, 1.25, WOODL); const [lx, ly] = K.rp(rm, .81, .2, 1.12), L = K.tlamp(S, R(lx), R(ly), 2); lampGlow(m, L[0], L[1], 2);
    K.rfloor(S, rm, .2, .8, 2.3, 3.6, 'T'); K.rfloor(S, rm, .24, .76, 2.4, 3.4, 'U');
    K.plant(S, 40, 170, 3); K.indamage(S, rm, d, 41);
    m.motes.push([132, 60, 60, 110, 8]);
  },
  hot: () => [{ id: 'bed', x: 104, y: 70, w: 112, h: 70 }, { id: 'bwin', x: 132, y: 36, w: 56, h: 42 }, { id: 'plush_b', x: 176, y: 92, w: 18, h: 16, when: () => bedState() === 'made' }],
  nav: { left: { to: 'bedroom_door', label: 'Door' }, right: { to: 'bedroom_desk', label: 'Desk' } },
  fg(S) { if (G.story.awaitGetUp) { poly(S, [[0, 180], [0, 150], [60, 138], [130, 146], [200, 136], [270, 144], [320, 140], [320, 180]], 'j'); poly(S, [[0, 180], [0, 160], [80, 150], [160, 158], [240, 150], [320, 156], [320, 180]], 'i'); for (let x = 10; x < 320; x += 22) hl(S, x, 152 + (x % 3), 6, 'k'); } },
};
V.bedroom_desk = {
  scene: 'bedroom', hy: 60, key: () => (F('bagPacked' + cd()) ? 'b' : '') + (F('hw' + cd()) ? 'h' : ''),
  build(S, d, m) {
    const rm = K.room(S, { b: [56, 24, 264, 118], vy: 80, wall: ROSE, floor: WOOD, pat: 'dots' });
    const wq = K.rside(rm, 0, 1.15, 1.8, .38, .82); K.cutPoly(S, wq); for (let k = 0; k < 4; k++) line(S, wq[k][0], wq[k][1], wq[(k + 1) % 4][0], wq[(k + 1) % 4][1], '8'); m.glows.push(['sun', 0, 40, 50, 80, 'day']);
    bevel(S, 92, 34, 74, 34, '6', '3', '7', '5'); for (let i = 0; i < 9; i++) { const x = 96 + (i % 5) * 14 + R(hash(i, 1, 4) * 2), y = 38 + (i / 5 | 0) * 14; bevel(S, x, y, 10, 9, '9pVk'[i % 4], '4'); rect(S, x + 2, y + 2, 6, 4, 'UjeT'[i % 4]); S.put(x + 4, y, 'Z'); }
    K.rbox(S, rm, .12, .62, 0, .3, 1, 1.5, WOODL, { legs: true });
    K.rbox(S, rm, .45, .6, 0, .27, 1.02, 1.47, WOOD, { shadow: false });
    const df = K.rwall(rm, .45, .6, .05, .25); for (let k = 0; k < 3; k++) { hl(S, df[0] + 2, df[1] + 6 + k * 10, df[2] - 4, '3'); hl(S, df[0] + df[2] / 2 - 2, df[1] + 2 + k * 10, 4, 'o'); }
    const [ex, ey] = K.rp(rm, .25, .3, 1.15); bevel(S, ex - 12, ey - 14, 26, 14, 'T', '1', 'U'); rect(S, ex - 9, ey - 11, 20, 8, 'R'); rect(S, ex - 9, ey - 11, 20, 2, 'U'); bevel(S, ex - 14, ey, 30, 3, '4', '1', '6'); m.screens.push([R(ex) - 9, R(ey) - 9, 20, 6, 'lap']);
    const [bx, by] = K.rp(rm, .52, .3, 1.15); for (let k = 0; k < 5; k++) rect(S, bx + k * 3, by - 12 + (k & 1), 3, 12 - (k & 1), 'ZTdoy'[k]);
    const [qx, qy] = K.rp(rm, .16, .3, 1.15), L = K.tlamp(S, R(qx), R(qy), 2); lampGlow(m, L[0], L[1], 2);
    if (F('hw' + cd())) { const [px, py] = K.rp(rm, .38, .3, 1.35); rect(S, px - 8, py - 3, 16, 6, '9'); hl(S, px - 6, py - 1, 10, 'U'); }
    const bf = K.rbox(S, rm, .68, .95, 0, .78, 1, 1.18, WOOD);
    for (let s = 0; s < 5; s++) { const sh = (bf[3] - 6) / 5, y = bf[1] + 4 + s * sh; hl(S, bf[0] + 2, y + sh - 2, bf[2] - 4, '2'); let x = bf[0] + 3; while (x < bf[0] + bf[2] - 4) { const w = 2 + R(hash(x, s, 9) * 2), hh = R(sh - 4 - hash(s, x, 9) * 3); if (!(d >= 3 && hash(x, s, 3) < .4)) { rect(S, x, y + sh - 2 - hh, w, hh, 'ZTdoyi9m'[R(hash(x, s, 7) * 7)]); S.put(x, y + sh - 2 - hh, '9'); } x += w + 1; } }
    K.rbox(S, rm, .3, .5, 0, .24, 1.7, 1.95, WOODL); const cb = K.rbox(S, rm, .31, .49, .24, .58, 1.93, 2, WOODL); bevel(S, cb[0] + 3, cb[1] + 3, cb[2] - 6, cb[3] - 6, '5', '4', '6');
    if (!F('bagPacked' + cd()) && cd() < 3) { const [gx, gy] = K.rp(rm, .78, 0, 1.6); bevel(S, gx - 10, gy - 16, 20, 16, 'R', '0', 'T'); rect(S, gx - 4, gy - 20, 8, 4, 'Q'); rect(S, gx + 4, gy - 10, 3, 4, 'j'); }
    K.indamage(S, rm, d, 51);
  },
  dyn(S, t, d, X) { for (const [x, y, w, h] of X.meta.screens) for (let i = 0; i < w; i += 3) if (K.hash(i, Math.floor(t * 2), 1) < .6) hl(S, x + i, y + (i % 4), 2, 'V'); },
  hot: () => [{ id: 'desk', x: 70, y: 60, w: 110, h: 60 }, { id: 'bookshelf_b', x: 196, y: 28, w: 54, h: 96 }],
  nav: { left: { to: 'bedroom_bed', label: 'Bed' }, right: { to: 'bedroom_door', label: 'Door' } },
};
V.bedroom_door = {
  scene: 'bedroom', hy: 60,
  build(S, d, m) {
    const rm = K.room(S, { b: [58, 24, 262, 118], vy: 80, wall: ROSE, floor: WOOD, pat: 'dots' });
    const wf = K.rbox(S, rm, .04, .36, 0, .86, 1, 1.22, WOODL); vl(S, wf[0] + wf[2] / 2, wf[1] + 3, wf[3] - 6, '3');
    for (const x of [wf[0] + 4, wf[0] + wf[2] / 2 + 3]) bevel(S, x, wf[1] + 6, wf[2] / 2 - 7, wf[3] * .5, '6', '4', '7', '5');
    rect(S, wf[0] + wf[2] / 2 - 3, wf[1] + wf[3] * .45, 2, 4, 'o'); rect(S, wf[0] + wf[2] / 2 + 2, wf[1] + wf[3] * .45, 2, 4, 'o');
    const dr = K.rwall(rm, .5, .74, 0, .76); bevel(S, dr[0] - 3, dr[1] - 3, dr[2] + 6, dr[3] + 3, '9', '4', '9', '8'); bevel(S, dr[0], dr[1], dr[2], dr[3], '5', '2', '6', '4');
    for (let k = 0; k < 2; k++) bevel(S, dr[0] + 4, dr[1] + 5 + k * dr[3] / 2, dr[2] - 8, dr[3] / 2 - 9, '4', '3', '5'); rect(S, dr[0] + dr[2] - 6, dr[1] + dr[3] / 2, 3, 3, 'o');
    bevel(S, dr[0] + 5, dr[1] + 9, 22, 9, '9', '4'); text(S, dr[0] + 7, dr[1] + 11, 'KNOCK', 'i');
    bevel(S, 232, 40, 14, 22, 'V', '4', 'w'); line(S, 234, 58, 243, 43, '9');
    bevel(S, 204, 38, 14, 16, '9', '4'); rect(S, 205, 39, 12, 3, 'Z'); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) S.put(206 + i * 3, 45 + j * 3, '6');
    K.plant(S, 280, 150, 3); K.rfloor(S, rm, .3, .9, 1.4, 2.4, 'i'); K.indamage(S, rm, d, 61);
  },
  hot: () => [{ id: 'wardrobe', x: 40, y: 20, w: 80, h: 110 }, { id: 'door_b', x: 164, y: 44, w: 50, h: 76, go: 'hall' }],
  nav: { left: { to: 'bedroom_desk', label: 'Desk' }, right: { to: 'bedroom_bed', label: 'Bed' }, up: { to: 'hall', label: 'Hallway' } },
};
V.hall = {
  scene: 'home', hy: 70, name: 'Hallway',
  build(S, d, m) {
    const rm = K.room(S, { b: [128, 40, 192, 104], vy: 72, wall: CREAM, floor: WOOD, pat: 'panel' });
    K.cut(S, 146, 52, 28, 28, { cur: ['m', 'o'] });
    K.rfloor(S, rm, .3, .7, 1.05, 14, 'h'); K.rfloor(S, rm, .34, .66, 1.1, 14, 'i');
    const door = (side, s0, s1, col, label) => { poly(S, K.rside(rm, side, s0, s1, 0, .78), '9'); poly(S, K.rside(rm, side, s0 + .05, s1 - .05, 0, .74), col); const kn = K.rp(rm, side, .38, s1 - .12); rect(S, kn[0], kn[1], 2, 2, 'o'); const lb = K.rp(rm, side, .66, (s0 + s1) / 2); text(S, R(lb[0] - label.length * 2), R(lb[1]), label, '1'); };
    door(0, 1.25, 1.75, 'j', 'MEI'); door(0, 2.2, 3.1, 'U', 'BATH'); door(1, 1.4, 2.0, '5', 'MOM DAD');
    for (const s of [2.5, 3.1]) { poly(S, K.rside(rm, 1, s, s + .3, .45, .62), '3'); poly(S, K.rside(rm, 1, s + .04, s + .26, .48, .6), 'u'); }
    const [lx, ly] = K.rp(rm, .5, 1, 1.6); bevel(S, lx - 6, ly, 12, 3, 'p', '4'); lampGlow(m, R(lx), R(ly) + 4, 3);
    K.indamage(S, rm, d, 71);
  },
  hot: () => [{ id: 'd_mei', x: 0, y: 30, w: 70, h: 130, go: 'mei_room' }, { id: 'd_bath', x: 74, y: 44, w: 44, h: 76, go: 'bathroom' }, { id: 'd_parents', x: 236, y: 22, w: 84, h: 140, go: 'parents' }],
  nav: { up: { to: 'living', label: 'Living room' }, down: { to: 'bedroom_door', label: 'Your room' } },
};
const livingKey = () => [cd() < 3 && !F('ate' + cd()) && G.clock.hour() < 12 ? 'f' : '', G.npcs.isAt('mom', 'home') && G.clock.hour() < 10 && cd() < 3 ? 'c' : '', cd() >= 3 && cd() < 5 ? 't' : ''].join('');
V.living = {
  scene: 'home', hy: 70, name: 'Living room', key: livingKey,
  build(S, d, m) {
    const k = livingKey(), rm = K.room(S, { b: [36, 34, 284, 116], vy: 74, wall: CREAM, floor: WOOD, pat: 'panel' });
    for (let i = 0; i < 4; i++) { const f = K.rwall(rm, .03 + i * .1, .12 + i * .1, .58, .82); bevel(S, f[0], f[1], f[2], f[3], '8', '5', '9', '7'); hl(S, f[0] + f[2] / 2 - 1, f[1] + f[3] - 4, 2, '4'); }
    const tl = K.rwall(rm, .02, .43, .32, .44); dith(S, tl[0], tl[1], tl[2], tl[3], '9', '8', .5);
    const ct = K.rbox(S, rm, .02, .43, 0, .32, 1, 1.3, ['5', '6', '7', '8']); for (let i = 0; i < 4; i++) { bevel(S, ct[0] + 2 + i * ct[2] / 4, ct[1] + 4, ct[2] / 4 - 3, ct[3] - 6, '6', '4', '7'); hl(S, ct[0] + ct[2] / 8 + i * ct[2] / 4 - 2, ct[1] + 6, 4, '9'); }
    const [sx, sy] = K.rp(rm, .32, .32, 1.15); rect(S, sx - 10, sy - 3, 20, 4, '1'); ell(S, sx - 4, sy - 1, 3, 1, '3'); ell(S, sx + 5, sy - 1, 3, 1, '3');
    if (k.includes('c')) { bevel(S, sx - 1, sy - 9, 9, 6, '5', '1', '7'); m.glows.push(['fire', R(sx), R(sy) - 6, 10, 6, 'always']); }
    const fr = K.rbox(S, rm, .45, .57, 0, .78, 1, 1.18, ['6', '8', '9', '9']); hl(S, fr[0] + 1, fr[1] + R(fr[3] * .35), fr[2] - 2, '6'); vl(S, fr[0] + fr[2] - 4, fr[1] + 6, 8, '7'); rect(S, fr[0] + 4, fr[1] + 6, 4, 4, 'Z'); rect(S, fr[0] + 9, fr[1] + 10, 5, 6, 'p');
    K.cut(S, 196, 42, 58, 34, { cur: ['m', 'o'], broken: d >= 3 }); m.glows.push(['sun', 196, 42, 58, 60, 'day']);
    pic(S, 136, 42, 22, 18);
    ell(S, 166, 46, 5, 5, '3'); ell(S, 166, 46, 4, 4, '9'); vl(S, 166, 43, 3, '1'); hl(S, 166, 46, 3, '1');
    for (const a of [.6, .78]) K.rbox(S, rm, a, a + .1, 0, .42, 1.42, 1.48, WOOD);
    K.rbox(S, rm, .55, .95, 0, .24, 1.5, 2.15, WOODL, { legs: true });
    const [tx, ty] = K.rp(rm, .75, .24, 1.8); rect(S, tx - 26, ty - 3, 52, 6, '9');
    if (k.includes('f')) { for (const [ox, ch] of [[-16, 'o'], [0, 'Z'], [16, 'n']]) { ell(S, tx + ox, ty, 6, 2, '9'); ell(S, tx + ox, ty - 1, 3, 1, ch); } bevel(S, tx - 3, ty - 9, 6, 6, 'm', '1', 'n'); }
    else if (d < 3) { ell(S, tx, ty, 4, 2, '9'); vl(S, tx, ty - 8, 6, 'c'); ell(S, tx, ty - 9, 3, 2, 'j'); }
    for (const a of [.6, .8]) K.rbox(S, rm, a, a + .1, 0, .2, 2.2, 2.5, WOOD);
    K.rbox(S, rm, -.25, .3, 0, .22, 2.9, 3.6, TILE); K.rbox(S, rm, -.25, .3, .22, .36, 3.45, 3.6, ['T', 'U', 'V', 'V']);
    const tv = K.rside(rm, 0, 1.3, 1.9, .35, .6); poly(S, tv, '0'); poly(S, K.rside(rm, 0, 1.35, 1.85, .38, .57), d >= 3 ? '0' : '1');
    if (k.includes('t')) { const q = K.rside(rm, 0, 1.35, 1.85, .38, .57); m.screens.push([R(q[1][0]), R(q[1][1]) + 2, 10, 12, 'tv']); m.glows.push(['tv', R(q[1][0]) - 6, R(q[1][1]), 30, 24, 'always']); }
    const [lx, ly] = K.rp(rm, .7, 1, 1.7); bevel(S, lx - 8, ly, 16, 3, 'p', '4'); lampGlow(m, R(lx), R(ly) + 6, 3);
    K.indamage(S, rm, d, 81);
  },
  hot: () => [{ id: 'counter', x: 40, y: 64, w: 104, h: 44 }, { id: 'fridge', x: 146, y: 36, w: 28, h: 74 }, { id: 'table', x: 196, y: 92, w: 110, h: 44 }, { id: 'photo_h', x: 134, y: 40, w: 26, h: 22 }, { id: 'tv', x: 4, y: 64, w: 32, h: 46 }, { id: 'sofa', x: 0, y: 134, w: 120, h: 46 }],
  slots: [{ npc: 'mom', x: 92, y: 120, k: 2, dir: 'up' }, { npc: 'mei', x: 214, y: 132, k: 2, dir: 'up' }, { npc: 'dad', x: 262, y: 134, k: 2, dir: 'down' }],
  nav: { down: { to: 'hall', label: 'Hallway' }, right: { to: 'entry', label: 'Front door' } },
};
V.entry = {
  scene: 'home', hy: 70, name: 'Front door',
  build(S, d, m) {
    const rm = K.room(S, { b: [70, 30, 250, 118], vy: 76, wall: CREAM, floor: ['5', '6', '7', '8'], ftype: 'tile', pat: 'stripe' });
    const dr = K.rwall(rm, .36, .64, 0, .8); bevel(S, dr[0] - 4, dr[1] - 4, dr[2] + 8, dr[3] + 4, '9', '4', '9', '8'); bevel(S, dr[0], dr[1], dr[2], dr[3], 'R', 'Q', 'T', 'Q');
    for (let k = 0; k < 2; k++) K.cut(S, dr[0] + 6 + k * (dr[2] / 2 - 2), dr[1] + 7, R(dr[2] / 2 - 10), R(dr[3] * .3), { nomull: true, view: false });
    rect(S, dr[0] + dr[2] - 7, dr[1] + R(dr[3] * .55), 3, 3, 'o');
    const sr = K.rbox(S, rm, .04, .3, 0, .22, 1, 1.35, WOODL); hl(S, sr[0] + 2, sr[1] + sr[3] / 2, sr[2] - 4, '3');
    (cd() >= 5 ? 'Z9' : '0Z9T4').split('').forEach((ch, i) => rect(S, sr[0] + 4 + i * 8, sr[1] + 3, 6, 3, ch));
    for (let k = 0; k < 4; k++) { const [hx, hy] = K.rp(rm, .72 + k * .06, .7, 1); rect(S, hx, hy, 2, 2, '3'); if (k < (cd() >= 5 ? 2 : 4)) poly(S, [[hx - 3, hy + 2], [hx + 5, hy + 2], [hx + 6, hy + 26], [hx - 4, hy + 26]], '5Tjo'[k]); }
    pic(S, 94, 38, 30, 24);
    K.plant(S, 286, 160, 3); const [lx, ly] = K.rp(rm, .5, 1, 1.3); bevel(S, lx - 5, ly, 10, 3, 'p', '4'); lampGlow(m, R(lx), R(ly) + 6, 3);
    K.indamage(S, rm, d, 91);
  },
  hot: () => [{ id: 'frontdoor', x: 128, y: 40, w: 64, h: 82, go: 'garden' }, { id: 'shoerack', x: 70, y: 84, w: 46, h: 30 }, { id: 'photo_h', x: 94, y: 38, w: 30, h: 24 }],
  nav: { left: { to: 'living', label: 'Living room' }, up: { to: 'garden', label: 'Outside', check: true } },
};
V.bathroom = {
  scene: 'bathroom', hy: 64,
  build(S, d, m) {
    const rm = K.room(S, { b: [70, 26, 250, 118], vy: 78, wall: TILE, floor: ['7', '8', '9', '9'], ftype: 'tile', pat: 'tile', skirt: 'V' });
    K.cut(S, 210, 34, 24, 16, { nomull: true, view: false });
    const mr = K.rwall(rm, .32, .6, .5, .86); bevel(S, mr[0] - 2, mr[1] - 2, mr[2] + 4, mr[3] + 4, '6', '3', '7'); K.bands(S, mr[0], mr[1], mr[2], mr[3], ['V', 'V', 'U']); line(S, mr[0] + 4, mr[1] + mr[3] - 4, mr[0] + 14, mr[1] + 4, '9');
    if (d >= 2) { line(S, mr[0] + 6, mr[1] + 2, mr[0] + mr[2] - 4, mr[1] + mr[3] - 2, '2'); line(S, mr[0] + mr[2] - 6, mr[1] + 3, mr[0] + 10, mr[1] + mr[3] - 6, '2'); }
    const sk = K.rbox(S, rm, .3, .62, 0, .36, 1, 1.28, ['7', '8', '9', '9']); ell(S, sk[0] + sk[2] / 2, sk[1] + 3, R(sk[2] * .35), 2, 'U'); vl(S, sk[0] + sk[2] / 2, sk[1] - 6, 6, '7'); rect(S, sk[0] + 4, sk[1] - 7, 3, 7, 'j'); rect(S, sk[0] + sk[2] - 8, sk[1] - 7, 3, 7, 'U');
    K.rbox(S, rm, .66, 1, 0, .22, 1, 1.8, ['7', '8', '9', '9']); poly(S, [K.rp(rm, .7, .22, 1.06), K.rp(rm, .97, .22, 1.06), K.rp(rm, .97, .22, 1.7), K.rp(rm, .7, .22, 1.7)], d >= 3 ? '6' : 'V');
    const [wx, wy] = K.rp(rm, .84, .22, 1.4); m.water.push([R(wx) - 14, R(wy) - 3, 28, 5]);
    K.rbox(S, rm, .06, .2, 0, .2, 1, 1.25, ['7', '8', '9', '9']);
    for (const [x, ch] of [[86, 'j'], [102, 'U']]) { hl(S, x, 50, 12, '6'); rect(S, x + 1, 51, 10, 20, ch); hl(S, x + 1, 67, 10, '9'); }
    const [lx, ly] = K.rp(rm, .5, 1, 1.3); bevel(S, lx - 5, ly, 10, 3, 'p', '4'); lampGlow(m, R(lx), R(ly) + 6, 3);
    K.indamage(S, rm, d, 101);
  },
  hot: () => [{ id: 'sink', x: 120, y: 50, w: 64, h: 70 }, { id: 'tub', x: 214, y: 82, w: 106, h: 60 }, { id: 'washer', x: 66, y: 82, w: 34, h: 40 }],
  nav: { down: { to: 'hall', label: 'Hallway' } },
};
V.parents = {
  scene: 'parents', hy: 60,
  build(S, d, m) {
    const rm = K.room(S, { b: [60, 24, 260, 120], vy: 80, wall: ['4', '5', '6', '7'], floor: WOOD, pat: 'stripe' });
    const wq = K.rside(rm, 0, 1.2, 1.9, .36, .8); K.cutPoly(S, wq); for (let k = 0; k < 4; k++) line(S, wq[k][0], wq[k][1], wq[(k + 1) % 4][0], wq[(k + 1) % 4][1], '8'); m.glows.push(['sun', 0, 40, 50, 80, 'day']);
    pic(S, 138, 32, 44, 28);
    K.rbox(S, rm, .22, .78, 0, .44, 1, 1.04, ['2', '3', '4', '5']);
    K.rbox(S, rm, .22, .78, 0, .12, 1.04, 2.2, ['2', '3', '4', '5']); K.rbox(S, rm, .23, .77, .12, .2, 1.04, 2.18, ['7', '8', '9', '9'], { shadow: false });
    for (const a of [.27, .52]) K.rbox(S, rm, a, a + .21, .2, .27, 1.06, 1.26, ['8', '9', '9', '9'], { shadow: false });
    const qf = K.rbox(S, rm, .22, .78, .18, .23, cd() >= 4 ? 1.7 : 1.3, 2.22, TILE, { shadow: false }); for (let x = qf[0] + 3; x < qf[0] + qf[2]; x += 10) hl(S, x, qf[1] + 2, 5, 'V');
    for (const a of [.08, .82]) { K.rbox(S, rm, a, a + .12, 0, .2, 1, 1.22, WOOD); const [lx, ly] = K.rp(rm, a + .06, .2, 1.1), L = K.tlamp(S, R(lx), R(ly), 2); lampGlow(m, L[0], L[1], 2); }
    poly(S, K.rside(rm, 1, 1.15, 1.9, 0, .85), cd() >= 5 ? '2' : '5'); if (cd() >= 5) poly(S, K.rside(rm, 1, 1.2, 1.5, .05, .8), '0');
    K.indamage(S, rm, d, 111);
  },
  hot: () => [{ id: 'pbed', x: 100, y: 70, w: 120, h: 70 }, { id: 'pphoto', x: 136, y: 30, w: 48, h: 32 }, { id: 'pwardrobe', x: 268, y: 20, w: 52, h: 140 }, { id: 'vanity', x: 62, y: 64, w: 30, h: 40 }],
  slots: [{ npc: 'mom', x: 146, y: 92, k: 2, pose: 'sleep' }, { npc: 'dad', x: 176, y: 92, k: 2, pose: 'sleep' }],
  nav: { down: { to: 'hall', label: 'Hallway' } },
};
V.mei_room = {
  scene: 'mei', hy: 60, key: () => (cd() === 4 && !G.quests.stepDone('mei4', 'note')) ? 'n' : '',
  build(S, d, m) {
    const rm = K.room(S, { b: [64, 24, 256, 120], vy: 80, wall: ['6', '7', '8', '9'], floor: WOODL, pat: 'dots' });
    K.cut(S, 98, 32, 40, 32, { cur: ['m', 'o'], broken: d >= 3 }); m.glows.push(['sun', 98, 32, 40, 50, 'day']);
    [[150, 34, 'j'], [168, 40, 'U'], [186, 32, 'o'], [204, 42, 'e']].forEach(([x, y, ch]) => { bevel(S, x, y, 14, 12, '9', '7'); ell(S, x + 4, y + 4, 2, 2, 'o'); rect(S, x + 1, y + 8, 12, 2, 'd'); rect(S, x + 8, y + 4, 3, 4, ch); });
    text(S, 150, 26, 'MY FAMILY', 'i');
    K.rbox(S, rm, .02, .3, 0, .3, 1, 1.03, ['h', 'i', 'j', 'k']); K.rbox(S, rm, .02, .3, 0, .1, 1.03, 1.9, ['h', 'i', 'j', 'k']); K.rbox(S, rm, .03, .29, .1, .17, 1.03, 1.88, cd() === 4 ? ['7', '8', '9', '9'] : ['m', 'n', 'o', 'p'], { shadow: false });
    for (let i = 0; i < 4; i++) { const [px, py] = K.rp(rm, .06 + i * .055, .19, 1.15); ell(S, px, py - 3, 3, 3, '8UjL'[i]); S.put(px - 1, py - 4, '0'); S.put(px + 1, py - 4, '0'); }
    K.rbox(S, rm, .42, .7, 0, .26, 1, 1.35, ['h', 'i', 'j', 'k'], { legs: true }); const [nx, ny] = K.rp(rm, .56, .26, 1.2);
    if (cd() === 4 && !G.quests.stepDone('mei4', 'note')) { rect(S, nx - 6, ny - 3, 12, 6, '9'); hl(S, nx - 5, ny - 2, 9, 'y'); hl(S, nx - 5, ny, 7, 'y'); rect(S, nx + 4, ny - 4, 2, 6, 'j'); }
    else for (let i = 0; i < 6; i++) rect(S, nx - 10 + i * 3, ny - 4, 2, 4, 'ZoTdin'[i]);
    const ez = K.rp(rm, .86, 0, 1.6); line(S, ez[0] - 12, ez[1], ez[0], ez[1] - 50, '5'); line(S, ez[0] + 12, ez[1], ez[0], ez[1] - 50, '5'); bevel(S, ez[0] - 14, ez[1] - 44, 28, 22, '9', '5'); rect(S, ez[0] - 12, ez[1] - 42, 24, 11, 'u'); ell(S, ez[0] + 6, ez[1] - 39, 2, 2, 'o'); rect(S, ez[0] - 12, ez[1] - 31, 24, 8, 'd');
    K.rbox(S, rm, .72, .9, 0, .16, 1, 1.25, ['l', 'm', 'n', 'o']); K.rfloor(S, rm, .2, .8, 2, 3.2, 'j');
    K.indamage(S, rm, d, 121);
  },
  hot: () => [{ id: 'meibed', x: 20, y: 60, w: 90, h: 80 }, { id: 'meidesk', x: 140, y: 70, w: 60, h: 40 }, { id: 'easel', x: 236, y: 70, w: 40, h: 70 }, { id: 'drawing', x: 148, y: 26, w: 74, h: 30 }, { id: 'toybox', x: 200, y: 84, w: 34, h: 30 }],
  slots: [{ npc: 'mei', x: 196, y: 140, k: 2, dir: 'down' }],
  nav: { down: { to: 'hall', label: 'Hallway' } },
};
})();
