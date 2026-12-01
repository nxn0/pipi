/* people at native resolution: built from shaded boxes in the same palette ramps as the scenery.
   figure(S, look, x, groundY, height, pose, dir, frame). dir: down (facing us) | up (back) | left | right */
(function () {
'use strict';
const K = PXK, R = Math.round, { box, rect, hl, vl, px, ell, DK, LT } = K;
const RGB = K.KEYS.map(k => G.U.h2r(K.PAL[k])), SKIP = new Set('stuvwSWG'.split(''));
const near = new Map();
function key(hex, only) { const nk = hex + (only || ''); if (near.has(nk)) return near.get(nk); const c = G.U.h2r(hex); let b = '5', bd = 1e9; K.KEYS.forEach((k, i) => { if (SKIP.has(k) || (only && !only.includes(k))) return; const q = RGB[i], d = (q[0] - c[0]) ** 2 * .3 + (q[1] - c[1]) ** 2 * .59 + (q[2] - c[2]) ** 2 * .11; if (d < bd) { bd = d; b = k; } }); near.set(nk, b); return b; }
const ramp = k => DK[DK[k]] + DK[k] + k + LT[k];
function mats(L) {
  if (L._m) return L._m;
  const m = { skin: ramp(key(L.skin, 'LMN')), hair: ramp(key(L.hair, '1234567lmnoghij')), top: ramp(key(L.top || '#888888')), top2: ramp(key(L.top2 || '#dddddd')), bot: ramp(key(L.bottom || '#444444')), shoe: ramp(key(L.shoes || '#222222')), sock: ramp(key(L.sock || L.skin)) };
  Object.defineProperty(L, '_m', { value: m, enumerable: false }); return m;
}

function figure(S, L, x, gy, h, pose = 'idle', dir = 'down', f = 0) {
  const m = mats(L), acc = L.acc || [], small = !!L.small;
  if (small) h = R(h * .8);
  x = R(x); gy = R(gy);
  if (pose === 'sleep') return sleeper(S, L, m, x, gy, h);
  const side = dir === 'left' || dir === 'right', sgn = dir === 'left' ? -1 : 1, walk = pose === 'walk' || pose === 'run', run = pose === 'run', sit = pose === 'sit' || pose === 'eat';
  const hh = R(h * (small ? .24 : .2)), hw = R(h * (small ? .22 : .19)) | 1, tw = R(h * (side ? .15 : .22)), th = R(h * .25), lw = Math.max(2, R(h * .065)), aw = Math.max(2, R(h * .055));
  const bob = walk && (f & 1) ? -1 : (pose === 'idle' && f === 2 ? 1 : 0);
  const legH = sit ? R(h * .16) : R(h * .38), topY = gy - legH - th - hh - 2 + bob + (sit ? R(h * .26) : 0);
  const headY = topY, torsoY = headY + hh + 2, hipY = torsoY + th;
  // shadow
  K.ground(S, x - R(h * .2), gy + 1, R(h * .4), 2);
  if (L.hs === 'long' && dir === 'down') K.rbox(S, x - (hw >> 1) - 3, headY + 3, hw + 6, R(hh * 1.9), m.hair, 3);
  if (L.hs === 'long' && side) K.rbox(S, x - sgn * R(hw * .35) - (hw >> 1), headY + 3, R(hw * .8), R(hh * 1.7), m.hair, 3);
  // legs
  const sk = L.btype === 'skirt' || L.btype === 'dress', lg = L.btype === 'pants' ? m.bot : m.sock;
  if (sit) {
    if (side) { box(S, x, hipY - 2, sgn * R(h * .2) || 1, lw + 1, lg, { grad: false }); box(S, x + sgn * R(h * .18) - (sgn < 0 ? lw : 0), hipY - 1, lw, R(h * .16), lg, { grad: false }); }
    else { for (const s of [-1, 1]) { box(S, x + s * (lw >> 1) - (s < 0 ? lw : 0) + (s < 0 ? -1 : 1), hipY - 2, lw, R(h * .17), lg, { grad: false }); box(S, x + s * (lw >> 1) - (s < 0 ? lw : 0) + (s < 0 ? -2 : 1), hipY + R(h * .15) - 2, lw + 1, 3, m.shoe, { grad: false }); } }
  } else if (side) {
    const st = walk ? [0, 1, 0, -1][f & 3] * R(h * (run ? .12 : .07)) : 0;
    for (const [o, back] of [[-st, true], [st, false]]) { const lx = x - (lw >> 1) + o; box(S, lx, hipY, lw, legH - 3, back ? DK[lg[0]] + lg.slice(0, 3) : lg, { grad: false }); box(S, lx + (sgn > 0 ? 0 : -2), gy - 3, lw + 2, 3, m.shoe, { grad: false }); }
  } else {
    for (const s of [-1, 1]) { const up = walk && ((f === 1 && s < 0) || (f === 3 && s > 0)) ? R(h * (run ? .05 : .03)) : 0, lx = x + (s < 0 ? -lw - 1 : 1); box(S, lx, hipY, lw, legH - 3 - up, lg, { grad: false }); if (sk && !small) hl(S, lx + 1, hipY + 1, lw - 2, m.skin[2]); box(S, lx - (s < 0 ? 1 : 0), gy - 3 - up, lw + 1, 3, m.shoe, { grad: false }); }
  }
  // lower garment
  if (sk) { const sw2 = side ? tw + 4 : tw + 4, sh2 = R(h * .13); for (let j = 0; j < sh2; j++) { const w2 = sw2 + R(j * .5) * 2; hl(S, x - (w2 >> 1), hipY - 2 + j, w2, j === 0 ? m.bot[3] : (j === sh2 - 1 ? m.bot[0] : (((j + (x >> 1)) & 3) ? m.bot[2] : m.bot[1]))); } }
  else if (L.btype === 'long') { const sh2 = gy - hipY - 2; for (let j = 0; j < sh2; j++) { const w2 = tw + 2 + R(j * .25) * 2; hl(S, x - (w2 >> 1), hipY - 2 + j, w2, j === 0 ? m.bot[3] : (((x + j) % 7) ? m.bot[2] : m.bot[1])); px(S, x - (w2 >> 1), hipY - 2 + j, m.bot[0]); px(S, x + (w2 >> 1) - 1, hipY - 2 + j, m.bot[0]); } }
  else if (!sit) box(S, x - (tw >> 1), hipY - 2, tw, R(h * .05) + 2, m.bot, { grad: false });
  // torso
  box(S, x - (tw >> 1), torsoY, tw, th + 1, m.top, { grad: false });
  if (dir === 'down') {
    if (L.top2 && !L.dots) { for (let j = 0; j < R(th * .45); j++) hl(S, x - Math.max(1, R(tw * .22) - j), torsoY + 1 + j, Math.max(1, (R(tw * .22) - j) * 2), m.top2[3]); }
    if (acc.includes('ribbon')) { rect(S, x - 3, torsoY + 2, 6, 3, 'j'); rect(S, x - 1, torsoY + 5, 2, 3, 'i'); px(S, x - 3, torsoY + 2, 'k'); }
    if (acc.includes('tie')) { rect(S, x - 1, torsoY + 2, 2, R(th * .7), key(L.top === '#e6ecf2' ? '#3e5a8a' : '#a83a3a')); }
    if (acc.includes('apron') || acc.includes('apronG')) box(S, x - R(tw * .32), torsoY + R(th * .35), R(tw * .64), R(th * .65) + R(h * .1), acc.includes('apronG') ? '1cde' : '89AB', { grad: false });
    if (L.dots) for (let j = 2; j < th; j += 4) for (let i = -(tw >> 1) + 2 + ((j >> 2) & 1) * 2; i < (tw >> 1) - 1; i += 4) px(S, x + i, torsoY + j, m.top[3]);
    if (L.top === '#f07a20') hl(S, x - (tw >> 1) + 1, torsoY + R(th * .5), tw - 2, 'O');
  }
  if (dir === 'up' && acc.includes('backpack')) box(S, x - R(tw * .35), torsoY + 2, R(tw * .7), R(th * .7), '1TUV');
  // arms
  const arm = (ax, ay, len, lift = 0) => { box(S, ax, ay + lift, aw, len - lift, m.top, { grad: false }); box(S, ax, ay + len, aw, Math.max(2, R(aw * .9)), m.skin, { grad: false }); };
  if (side) {
    const sw = walk ? [0, 1, 0, -1][f & 3] * R(h * (run ? .06 : .035)) : 0;
    if (pose === 'interact') { box(S, x + (sgn > 0 ? 0 : -R(h * .2)), torsoY + 3, R(h * .2), aw, m.top, { grad: false }); box(S, x + sgn * R(h * .2) - (sgn < 0 ? 2 : 0), torsoY + 3, 3, aw, m.skin, { grad: false }); }
    else if (pose === 'phone') { box(S, x + (sgn > 0 ? 0 : -R(h * .12)), torsoY + R(th * .4), R(h * .12), aw, m.top, { grad: false }); box(S, x + sgn * R(h * .12) - (sgn < 0 ? 3 : 0), torsoY + R(th * .25), 3, 5, '0QTG', { grad: false }); }
    else arm(x - (aw >> 1) - sw, torsoY + 2, th - 2);
  } else {
    const lx = x - (tw >> 1) - aw + 1, rx = x + (tw >> 1) - 1;
    if (pose === 'phone' && dir === 'down') { box(S, lx, torsoY + 2, aw, R(th * .5), m.top, { grad: false }); box(S, rx, torsoY + 2, aw, R(th * .5), m.top, { grad: false }); box(S, x - 4, torsoY + R(th * .45), 8, 6, '0QTG', { grad: false }); rect(S, x - 3, torsoY + R(th * .45) + 1, 6, 2, 'J'); box(S, x - 6, torsoY + R(th * .55) + 3, 4, 3, m.skin, { grad: false }); box(S, x + 2, torsoY + R(th * .55) + 3, 4, 3, m.skin, { grad: false }); }
    else if (pose === 'interact') { arm(lx, torsoY + 2, th - 2); box(S, rx, torsoY - 4, aw, R(th * .6), m.top, { grad: false }); box(S, rx, torsoY - 7, aw, 3, m.skin, { grad: false }); }
    else if (pose === 'eat' && (f & 1)) { arm(lx, torsoY + 2, th - 2); box(S, rx - 2, torsoY - 2, aw, R(th * .55), m.top, { grad: false }); box(S, rx - 3, torsoY - 4, aw, 3, m.skin, { grad: false }); }
    else if (sit) { box(S, lx, torsoY + 2, aw, R(th * .6), m.top, { grad: false }); box(S, rx, torsoY + 2, aw, R(th * .6), m.top, { grad: false }); box(S, lx + 2, torsoY + R(th * .6), aw + 2, 3, m.skin, { grad: false }); box(S, rx - 2, torsoY + R(th * .6), aw + 2, 3, m.skin, { grad: false }); }
    else { const sw = walk ? (f === 1 ? 1 : f === 3 ? -1 : 0) * R(h * (run ? .05 : .03)) : 0; arm(lx, torsoY + 2, th - 2, Math.max(0, sw)); arm(rx, torsoY + 2, th - 2, Math.max(0, -sw)); }
  }
  head(S, L, m, x, headY, hw, hh, dir, pose, f, acc);
}
function head(S, L, m, x, y, w, h, dir, pose, f, acc) {
  const hx = x - (w >> 1), side = dir === 'left' || dir === 'right', sgn = dir === 'left' ? -1 : 1, H = m.hair;
  rect(S, x - 1, y + h, 3, 2, m.skin[1]);
  if (L.hs === 'pigtails' && !side && dir !== 'up') for (const s2 of [-1, 1]) K.rbox(S, x + s2 * ((w >> 1) + 2) - (s2 < 0 ? 4 : 0), y + R(h * .3), 5, R(h * .75), H, 2);
  K.rbox(S, hx, y, w, h, m.skin, 2);
  if (dir === 'up') {
    K.rbox(S, hx - 1, y - 2, w + 2, h + 2, H, 3); hl(S, hx + 2, y, R(w * .5), H[3]); hl(S, hx + 2, y + h - 2, w - 4, H[1]);
    if (L.hs === 'long') { K.rbox(S, hx - 2, y + 2, w + 4, R(h * 1.9), H, 3); hl(S, hx + 1, y + 3, R(w * .5), H[3]); }
    if (L.hs === 'bun') { K.rbox(S, x - 5, y + 1, 11, 9, H, 3); hl(S, x - 3, y + 2, 6, H[3]); }
    if (L.hs === 'pigtails') for (const s2 of [-1, 1]) K.rbox(S, x + s2 * ((w >> 1) + 2) - (s2 < 0 ? 4 : 0), y + R(h * .3), 5, R(h * .75), H, 2);
  } else if (side) {
    const back = sgn > 0 ? hx - 1 : x + 1, bw = R(w * .62);
    K.rbox(S, hx - 1, y - 2, w + 2, R(h * .42), H, 3);                         // crown
    K.rbox(S, sgn > 0 ? hx - 1 : x + R(w * .5) - bw + (w >> 1) + 1, y, bw, R(h * (L.hs === 'short' || L.hs === 'spiky' ? .62 : .82)), H, 2);  // back of head
    for (let i = 0; i < R(w * .4); i++) vl(S, x + sgn * (i + 1), y + R(h * .35), 1 + ((i * 5) % 3), H[1 + (i & 1)]);   // fringe toward the face
    px(S, x + sgn * ((w >> 1) - 0) + (sgn > 0 ? 0 : -1), y + R(h * .58), m.skin[2]);   // nose
    const ex = x + sgn * R(w * .22) - (sgn < 0 ? 1 : 0), ey = y + R(h * .5) + (pose === 'phone' ? 1 : 0);
    rect(S, ex, ey, Math.max(1, R(w * .12)), Math.max(2, R(h * .16)), '0'); px(S, ex, ey, 'B');
    px(S, x - sgn * R(w * .05), y + R(h * .55), m.skin[1]);                     // ear shade
    px(S, ex - sgn * 1, ey + R(h * .24), 'k');
    hl(S, x + sgn * R(w * .1) - (sgn < 0 ? 2 : 0), y + R(h * .8), 2, m.skin[1]);
    if (L.hs === 'bun') K.rbox(S, x - sgn * (w >> 1) - (sgn > 0 ? 4 : 0), y - 2, 6, 7, H, 2);
    if (L.hs === 'pigtails') K.rbox(S, x - sgn * ((w >> 1) + 2) - (sgn > 0 ? 3 : 0), y + R(h * .35), 4, R(h * .7), H, 2);
  } else {
    K.rbox(S, hx - 1, y - 2, w + 2, R(h * .42), H, 3);
    for (let i = 1; i < w - 1; i += 2) vl(S, hx + i, y + R(h * .3), 2 + ((i * 7) % 3), H[1 + ((i >> 1) & 1)]);
    vl(S, hx - 1, y + 1, R(h * .62), H[1]); vl(S, hx + w, y + 1, R(h * .62), H[1]); vl(S, hx, y + 2, R(h * .4), H[2]); vl(S, hx + w - 1, y + 2, R(h * .4), H[2]);
    hl(S, hx + 2, y - 1, R(w * .45), H[3]);
    if (L.hs === 'bun') { K.rbox(S, x - 4, y - 6, 9, 6, H, 2); hl(S, x - 2, y - 5, 4, H[3]); }
    if (L.hs === 'spiky') for (let i = 1; i < w; i += 3) { px(S, hx + i, y - 3, H[2]); px(S, hx + i + 1, y - 4, H[2]); }
    const blink = pose === 'idle' && f === 3, ey = y + R(h * .52) + (pose === 'phone' ? 1 : 0), es = Math.max(1, R(w * .14)), gap = R(w * .2);
    for (const s2 of [-1, 1]) { const ex = x + s2 * gap - (s2 < 0 ? es : 0); if (blink) hl(S, ex, ey + es, es, '1'); else { rect(S, ex, ey, es, Math.max(2, es + 1), '0'); if (es > 1) px(S, ex, ey, 'B'); } px(S, ex + (s2 < 0 ? -1 : es), ey + es + 2, 'k'); }
    hl(S, x - 1, y + R(h * .8), 2, pose === 'eat' && (f & 1) ? 'j' : m.skin[1]);
    if (acc.includes('glasses')) { hl(S, hx + 1, ey - 1, w - 2, '1'); rect(S, hx + 1, ey - 1, 1, es + 3, '1'); rect(S, hx + w - 2, ey - 1, 1, es + 3, '1'); }
  }
  if (acc.includes('cap')) box(S, hx - 1, y - 3, w + 2, 5, '1cde', { grad: false });
  if (acc.includes('helmet')) K.rbox(S, hx - 2, y - 4, w + 4, 7, '1oPO', 2);
  if (acc.includes('chef')) K.rbox(S, hx, y - 8, w, 8, '789B', 2);
  if (acc.includes('hood')) K.rbox(S, hx - 2, y - 3, w + 4, h + 3, '0234', 3);
  if (acc.includes('star') && dir !== 'up') { px(S, x + (w >> 1), y + 1, 'P'); px(S, x + (w >> 1) - 1, y + 2, 'O'); px(S, x + (w >> 1) + 1, y + 2, 'O'); }
  if (acc.includes('hairpin') && dir !== 'up') hl(S, x + (side ? -sgn * 2 : 2), y + 1, 3, 'k');
}
// lying in bed seen from the foot: head on the pillow, hair spread, blanket to the chin
function sleeper(S, L, m, x, gy, h) { const w = R(h * .16) | 1, hh = R(h * .15); ell(S, x, gy - hh, R(w * .9), R(hh * .8), m.hair[2]); box(S, x - (w >> 1), gy - hh - 2, w, hh, m.skin, { grad: false }); hl(S, x - (w >> 1), gy - hh - 2, w, m.hair[2]); hl(S, x - R(w * .3), gy - R(hh * .5), 2, '1'); hl(S, x + R(w * .1), gy - R(hh * .5), 2, '1'); }
// the school cat
function cat(S, x, gy, k, t) { const P = (dx, dy, w, h, ch) => rect(S, x + dx * k, gy + dy * k, w * k, h * k, ch); K.ground(S, x - 6 * k, gy + 1, 12 * k, 2); P(-5, -6, 9, 4, 'A'); P(-5, -6, 9, 1, 'B'); P(-4, -6, 3, 2, 'p'); P(-5, -2, 2, 2, '9'); P(2, -2, 2, 2, '9'); P(3, -9, 5, 4, 'A'); P(3, -10, 1, 1, 'A'); P(7, -10, 1, 1, 'A'); P(4, -8, 1, 1, '0'); P(6, -8, 1, 1, '0'); P(5, -7, 1, 1, 'k'); P(-7, -9 + (Math.sin(t * 3) > 0 ? 1 : 0), 2, 4, 'p'); return [x - 7 * k, gy - 11 * k, 15 * k, 11 * k]; }
window.PXP = { figure, cat, mats, key };
})();
