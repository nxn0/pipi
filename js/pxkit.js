/* pixel kit — palette + procedural primitives that write palette keys into an indexed surface.
   same idea as the room-*.js scene data (one char per pixel, colours in pal), but generated, never hardcoded.
   every helper takes a surface S = { w, h, put(x,y,ch), get(x,y) } so the same code paints the static base
   and the animated frame. */
(function () {
'use strict';
// warm 48-colour palette, organised in ramps (dark -> light), single-char keys like the reference
const PAL = {
  '0': '#0f0b12', '1': '#19121b', '2': '#251a24', '3': '#352530', '4': '#48333b', '5': '#604646', '6': '#7e5e56', '7': '#a07c6a', '8': '#c6a486', '9': '#ead2ae', // warm neutrals
  s: '#3c6ea8', t: '#5a8ec0', u: '#7eaed2', v: '#a8cce0', w: '#d6e8e8', S: '#a8b4cc', W: '#f4f0e8',                                                       // sky + cloud (remapped live)
  a: '#10201a', b: '#1a3424', c: '#2a4e2e', d: '#44703a', e: '#78984a', f: '#b8c068',                                                                    // foliage
  g: '#2e1424', h: '#5c2a3c', i: '#9a4a5a', j: '#d47e84', k: '#f6c0b4',                                                                                  // rose
  l: '#4a1e14', m: '#8e3a1e', n: '#d06a2a', o: '#f0a444', p: '#fbe39a',                                                                                  // ember / lamp
  Q: '#121a2e', R: '#20304e', T: '#34507a', U: '#5c86ac', V: '#a6cede', G: '#8fb6cc',                                                                    // cool blue, glass (G remapped at night)
  x: '#241c34', y: '#3e3456', z: '#6a5e86',                                                                                                              // dusk purple
  X: '#2e0608', Y: '#6e1214', Z: '#b02a26',                                                                                                              // blood
  K: '#7a4a3c', L: '#c88a6a', M: '#f2c6a2',                                                                                                              // skin
};
const KEYS = Object.keys(PAL), IDX = {}; KEYS.forEach((k, i) => { IDX[k] = i; });
const SKY = 'stuvw', EMIT = new Set(['n', 'o', 'p', 'G', 'Z']); // emissive keys keep their colour at night
const hash = (x, y, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((s | 0) + 1, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const frac = v => v - Math.floor(v), lerp = (a, b, t) => a + (b - a) * t, R = Math.round;
const chk = (x, y) => ((x ^ y) & 1) === 0;                       // checkerboard dither
const bay2 = (x, y) => [0, 2, 3, 1][(y & 1) * 2 + (x & 1)] / 4 + .125; // 2x2 ordered dither threshold

/* ---------------- surface ---------------- */
function surface(w, h, buf) {
  buf = buf || new Uint8Array(w * h);
  const S = { w, h, buf, mask: null };
  S.put = (x, y, ch) => { x = R(x); y = R(y); if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; if (S.mask && !S.mask(buf[i])) return; buf[i] = IDX[ch]; };
  S.get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? -1 : buf[y * w + x];
  S.key = (x, y) => KEYS[S.get(R(x), R(y))];
  return S;
}

/* ---------------- primitives ---------------- */
const px = (S, x, y, ch) => S.put(x, y, ch);
const rect = (S, x, y, w, h, ch) => { x = R(x); y = R(y); w = R(w); h = R(h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) S.put(x + i, y + j, ch); };
const hl = (S, x, y, w, ch) => rect(S, x, y, w, 1, ch), vl = (S, x, y, h, ch) => rect(S, x, y, 1, h, ch);
function line(S, x0, y0, x1, y1, ch, wd = 1) {
  x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (let n = 0; n < 4000; n++) { for (let k = 0; k < wd; k++) S.put(x0 + k, y0, ch); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
}
function poly(S, pts, ch) { // even-odd scanline, crisp
  let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  y0 = Math.max(0, R(y0)); y1 = Math.min(S.h - 1, R(y1)); const xs = [];
  for (let y = y0; y <= y1; y++) {
    const sy = y + .5; xs.length = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
    xs.sort((p, q) => p - q);
    const fn = typeof ch === 'function';
    for (let k = 0; k + 1 < xs.length; k += 2) for (let x = R(xs[k]); x < R(xs[k + 1]); x++) S.put(x, y, fn ? ch(x, y) : ch);
  }
}
function ell(S, cx, cy, rx, ry, ch) { for (let y = -ry; y <= ry; y++) { const w = R(rx * Math.sqrt(Math.max(0, 1 - y * y / (ry * ry || 1)))); for (let x = -w; x < w; x++) S.put(cx + x, cy + y, ch); } }
// dithered fill: a over b with coverage (0..1) using 2x2 ordered pattern (.5 == checker)
function dith(S, x, y, w, h, a, b, cov = .5) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = R(x) + i, Y = R(y) + j; S.put(X, Y, bay2(X, Y) < cov ? a : b); } }
// vertical bands with one checker row at each seam (the reference's "3232" seams)
function bands(S, x, y, w, h, ks) {
  const n = ks.length;
  for (let j = 0; j < h; j++) { const t = j / Math.max(1, h - 1) * (n - 1), k = Math.min(n - 1, Math.floor(t)), seam = k < n - 1 && t - k > .82; for (let i = 0; i < w; i++) S.put(x + i, y + j, seam && chk(x + i, y + j) ? ks[k + 1] : ks[k]); }
}
// grime / moss / glints: hash-driven sparse dots
function speck(S, x, y, w, h, ch, dens, seed = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (hash(x + i, y + j, seed) < dens) S.put(x + i, y + j, ch); }
function texture(S, x, y, w, h, ks, seed = 1, sc = 3) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = hash(((x + i) / sc) | 0, ((y + j) / sc) | 0, seed) * .7 + hash(x + i, y + j, seed + 9) * .3; S.put(x + i, y + j, ks[Math.min(ks.length - 1, (v * ks.length) | 0)]); } }
// bevelled box: 1px outline, light rim top/left, shade bottom/right (the reference's opo/ppp columns)
function bevel(S, x, y, w, h, f, o = '1', l, d) {
  x = R(x); y = R(y); w = R(w); h = R(h); if (w < 1 || h < 1) return;
  rect(S, x, y, w, h, o); if (w < 3 || h < 3) return;
  rect(S, x + 1, y + 1, w - 2, h - 2, f);
  if (l) { hl(S, x + 1, y + 1, w - 2, l); vl(S, x + 1, y + 1, h - 2, l); }
  if (d) { hl(S, x + 1, y + h - 2, w - 2, d); vl(S, x + w - 2, y + 1, h - 2, d); }
}
// rim light on the right / top edge of whatever already sits in a rect (key -> lit key)
function rim(S, x, y, w, h, from, to) { for (let j = 0; j < h; j++) for (let i = w - 1; i >= 0; i--) { const k = S.key(x + i, y + j); if (k === from) { const r = S.key(x + i + 1, y + j), u = S.key(x + i, y + j - 1); if (r !== from || u !== from) S.put(x + i, y + j, to); } } }

/* ---------------- 3x5 font (from the reference) ---------------- */
const FONT = { A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247', 0: '75557', 1: '26227', 2: '61247', 3: '61216', 4: '55711', 5: '74616', 6: '34757', 7: '71222', 8: '75757', 9: '75716', '.': '00002', '-': '00700', '/': '11244', ':': '02020', '!': '22202', "'": '22000', '&': '25356', '#': '57575', '%': '51245', ' ': '00000' };
function text(S, x, y, str, ch, vert) { str = String(str).toUpperCase(); for (let c = 0; c < str.length; c++) { const g = FONT[str[c]]; if (!g) continue; for (let r = 0; r < 5; r++) { const bits = g.charCodeAt(r) - 48; for (let k = 0; k < 3; k++) if (bits & (4 >> k)) S.put(vert ? x + k : x + c * 4 + k, vert ? y + c * 6 + r : y + r, ch); } } }

/* ---------------- sky / land ---------------- */
let SKYH = 92; // sky band height of the view being built; skyAt() reproduces the band key for any pixel
const skyAt = (x, y) => { const n = 5, t = Math.min(1, Math.max(0, y / Math.max(1, SKYH - 1))) * (n - 1), k = Math.min(n - 1, Math.floor(t)); return SKY[k < n - 1 && t - k > .82 && chk(x, y) ? k + 1 : k]; };
const sky = (S, h) => { SKYH = h; for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) S.put(x, y, skyAt(x, y)); };
function ridge(w, y0, y1, rough, seed, peaks = []) {
  let arr = [y0, y1], r = rough, k = 0;
  while (arr.length < 129) { const nx = []; for (let i = 0; i < arr.length - 1; i++) nx.push(arr[i], (arr[i] + arr[i + 1]) / 2 + (hash(i, k, seed) - .5) * r); nx.push(arr[arr.length - 1]); arr = nx; r *= .55; k++; }
  const out = new Float32Array(w + 1);
  for (let x = 0; x <= w; x++) { const f = x / w * (arr.length - 1), i = Math.floor(f); out[x] = lerp(arr[i], arr[Math.min(arr.length - 1, i + 1)], f - i); for (const [px2, ph, pw] of peaks) { const q = Math.max(0, 1 - Math.abs(x - px2) / pw); out[x] -= ph * q * q * (3 - 2 * q); } }
  return out;
}
// mountain range: lit faces fall to the right, checker seam between lit/shade, optional snow caps
function mtn(S, base, y0, y1, ks, o = {}) {
  const rg = ridge(S.w, y0, y1, o.rough || 30, o.seed || 3, o.peaks), [dk, md, lt, hi] = ks;
  for (let x = 0; x < S.w; x++) {
    const top = R(rg[x]), sl = rg[Math.min(S.w, x + 3)] - rg[Math.max(0, x - 3)], lit = sl > 0, edge = Math.abs(sl) < 1.2;
    const snowY = o.snow && top < o.snow ? Math.min(o.snow + 6, top + 6 + R(hash(x >> 2, 1, o.seed) * 5)) : -1;
    for (let y = top; y < base; y++) {
      const dep = (y - top) / Math.max(1, base - top); let k;
      if (y < snowY) k = lit ? (y === top ? 'W' : '9') : 'S';
      else if (y < snowY + 2 && chk(x, y)) k = lit ? '8' : 'z';
      else k = lit ? (dep < .3 ? lt : md) : (dep < .5 ? dk : md);
      if (edge && chk(x, y) && y > snowY) k = md;
      S.put(x, y, k);
    }
    if (top >= snowY) S.put(x, top, lit ? hi : md);
  }
  // gullies
  for (let g = 0; g < S.w / 12; g++) { let x = hash(g, 2, o.seed) * S.w, y = rg[x | 0] + 3; const dir = rg[Math.min(S.w, (x | 0) + 3)] > rg[Math.max(0, (x | 0) - 3)] ? 1 : -1; for (let k = 0; k < 6 + hash(g, 3, o.seed) * 16 && y < base; k++) { S.put(x, y, y < (o.snow || -9) + 6 ? 'z' : dk); x += dir * (k & 1); y++; } }
  return rg;
}
// foliage blob with rim light (top-right lit) + leafy ragged edge
function blob(S, cx, cy, r, ks, seed) {
  const [k0, k1, k2, k3, k4] = ks;
  ell(S, cx, cy + r * .1, r, r * .85, k1);
  ell(S, cx + r * .18, cy - r * .12, r * .78, r * .62, k2);
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = (x * x) / (r * r) + (y * y) / (r * r * .72); if (d < .25 && x - y > r * .3 && chk(cx + x, cy + y)) S.put(cx + x + r * .1, cy + y - r * .3, k3); }
  ell(S, cx + r * .32, cy - r * .32, r * .38, r * .3, k3);
  for (let k = 0; k < r * 5; k++) { const a = hash(k, 1, seed) * 6.283, rr = r * (.85 + hash(k, 2, seed) * .3), X = cx + Math.cos(a) * rr, Y = cy + Math.sin(a) * rr * .85; S.put(X, Y, Math.sin(a) < -.3 && Math.cos(a) > 0 ? k3 : (hash(k, 3, seed) < .5 ? k1 : k2)); }
  for (let k = 0; k < r * 1.6; k++) { const a = -1.4 + hash(k, 4, seed) * 1.2, rr = hash(k, 5, seed) * r * .7; S.put(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .7 - r * .1, k4); }
  for (let k = 0; k < r; k++) { const a = hash(k, 6, seed) * 3.14, rr = hash(k, 7, seed) * r * .8; S.put(cx - Math.cos(a) * rr * .6, cy + Math.sin(a) * rr * .6, k0); }
}
const LEAF = { green: ['a', 'b', 'c', 'd', 'e'], spring: ['b', 'c', 'd', 'e', 'f'], rose: ['g', 'h', 'i', 'j', 'k'], amber: ['l', 'm', 'n', 'o', 'p'], dead: ['0', '2', '3', '4', '5'], dry: ['3', '5', '6', '7', '8'] };
function tree(S, x, gy, size, o = {}) {
  const sd = o.seed || (x * 31 + gy), d = o.dmg || 0, ks = d >= 3 ? null : d >= 2 ? LEAF.dry : LEAF[o.leaf || 'green'];
  const tw = Math.max(1, R(size * .07)), th = size * (o.trunk || .5), lean = (hash(sd, 1, 9) - .5) * size * .12;
  for (let i = 0; i < th; i++) { const t = i / th, xx = x + lean * t * t, w = Math.max(1, R(tw * (1.4 - t * .5))); hl(S, xx - w / 2, gy - i, w, '4'); S.put(xx - w / 2, gy - i, '2'); if (w > 2) S.put(xx + w / 2 - 1, gy - i, '6'); }
  hl(S, x - tw, gy, tw * 2 + 1, '2');
  const nb = 2 + (hash(sd, 2, 9) * 3 | 0);
  for (let i = 0; i < nb + (d >= 3 ? 5 : 0); i++) { const a = -1.57 + (hash(sd, 10 + i, 9) - .5) * 2.4, len = size * (.15 + hash(sd, 20 + i, 9) * .22), sy = gy - th * (.45 + hash(sd, 30 + i, 9) * .5); line(S, x + lean * .6, sy, x + lean * .6 + Math.cos(a) * len, sy + Math.sin(a) * len, d >= 3 ? '1' : '3'); }
  if (!ks) return;
  const cx = x + lean, cy = gy - size * (o.cy || .66), RX = size * (o.wide || .44), RY = size * .36, n = R(6 + size / 3.5), bl = [];
  for (let i = 0; i < n; i++) { const a = hash(sd, 40 + i, 9) * 6.283, rr = Math.sqrt(hash(sd, 60 + i, 9)); bl.push([cx + Math.cos(a) * RX * rr, cy + Math.sin(a) * RY * rr, size * (.12 + hash(sd, 80 + i, 9) * .1)]); }
  bl.sort((p, q) => p[1] - q[1]);
  for (const [bx, by, br] of bl) { if (d >= 2 && hash(bx | 0, by | 0, 3) < .45) continue; blob(S, bx, by, R(br), by < cy - RY * .2 ? [ks[0], ks[0], ks[1], ks[2], ks[3]] : ks, (bx * 7 + by) | 0); }
}
function pine(S, x, gy, size, o = {}) {
  const d = o.dmg || 0, ks = d >= 3 ? LEAF.dead : ['a', 'a', 'b', 'c', 'd'];
  vl(S, x, gy - size * .22, size * .22, '2');
  const tiers = Math.max(3, size / 6 | 0);
  for (let t = 0; t < tiers; t++) {
    const k = t / tiers, ty = gy - size * .16 - k * size * .82, hw = size * .3 * (1 - k * .85), hh = size * .82 / tiers * 1.6;
    for (let j = 0; j < hh; j++) { const w = hw * j / hh, jit = R((hash(t, j, x) - .5) * 2); hl(S, x - w + jit, ty - hh + j, w * 2, j < hh * .3 ? ks[2] : ks[1]); hl(S, x + jit, ty - hh + j, w * .7, j < hh * .5 ? ks[3] : ks[2]); }
    for (let i = 0; i < hw; i++) S.put(x + hash(t, i, 5) * hw * .9, ty - hash(i, t, 6) * hh * .8, ks[4]);
  }
}
function bush(S, x, gy, w, h, o = {}) { const d = o.dmg || 0, ks = d >= 3 ? LEAF.dead : d >= 2 ? LEAF.dry : LEAF[o.leaf || 'spring'], n = Math.max(2, w / 5 | 0); for (let i = 0; i < n; i++) { const r = R(h * (.45 + hash(x, i, 3) * .25)); blob(S, x + (i + .5) / n * w, gy - r, r, ks, x * 9 + i); } if (o.fl && d < 2) speck(S, x, gy - h, w, h, o.fl, .05, x); }
// meadow / lawn: banded base + hash blades; returns animated tuft anchors like the reference
function grass(S, x0, y0, x1, y1, o = {}) {
  const d = o.dmg || 0, ks = d >= 3 ? ['1', '2', '3', '4', '5'] : d >= 2 ? ['3', '5', '6', '7', '8'] : ['b', 'c', 'd', 'e', 'f'], sd = o.seed || 7, tufts = [];
  bands(S, x0, y0, x1 - x0, y1 - y0, [ks[3], ks[2], ks[2], ks[1]]);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const t = (y - y0) / Math.max(1, y1 - y0), v = hash(x, y, sd);
    if (v < .08 + t * .06) { const h = 1 + R(hash(x, y, sd + 1) * (1 + t * (o.tall || 5))); for (let j = 0; j < h; j++) S.put(x, y - j, j === h - 1 ? ks[4] : (v < .05 ? ks[1] : ks[3])); }
    else if (v > .995 - (o.fl || 0) && d < 2) S.put(x, y, ['k', 'p', '9', 'j', 'o'][(hash(x, y, 3) * 5) | 0]);
  }
  if (o.tufts) for (let i = 0; i < o.tufts; i++) { const x = x0 + hash(i, 1, sd) * (x1 - x0), y = y0 + (.5 + hash(i, 2, sd) * .5) * (y1 - y0); tufts.push([R(x), R(y), 3 + R(hash(i, 3, sd) * (4 + (y - y0) / 6)), (hash(i, 4, sd) - .5) * 2.4, hash(i, 5, sd) * 6.28, d]); }
  return tufts;
}
function hedge(S, x, gy, w, h, o = {}) { const ks = (o.dmg || 0) >= 3 ? LEAF.dead : LEAF.green; rect(S, x, gy - h, w, h, ks[2]); texture(S, x, gy - h, w, h, [ks[1], ks[2], ks[2], ks[3]], x, 2); for (let i = 0; i < w; i++) { S.put(x + i, gy - h, ks[3]); if (hash(x + i, gy, 4) < .4) S.put(x + i, gy - h - 1, ks[4]); } hl(S, x, gy - 1, w, ks[0]); }
function fence(S, x0, x1, gy, h, ks = ['5', '7', '8', '9']) { for (let x = x0; x < x1; x += 4) { vl(S, x, gy - h, h, ks[2]); vl(S, x + 1, gy - h, h, ks[1]); S.put(x, gy - h - 1, ks[3]); } hl(S, x0, gy - R(h * .75), x1 - x0, ks[1]); hl(S, x0, gy - R(h * .3), x1 - x0, ks[1]); }

/* ---------------- architecture ---------------- */
// window: bevel frame, glass 'G' (lit at night via palette), reflection, mullions, curtains, broken / boarded
function win(S, x, y, w, h, o = {}) {
  const fr = o.fr || '8';
  bevel(S, x - 1, y - 1, w + 2, h + 2, fr, '2', '9', '6');
  const ix = x + 1, iy = y + 1, iw = w - 2, ih = h - 2; if (iw < 1 || ih < 1) return;
  if (o.broken) { rect(S, ix, iy, iw, ih, '0'); for (let i = 0; i < 2; i++) { const sx = ix + R(hash(x, i, y) * iw); poly(S, [[sx, iy], [sx + 2, iy], [sx + 1, iy + R(ih * .5)]], 'V'); } if (o.soot !== false) soot(S, x + w / 2, y - 1, w, h * 1.6, x + y); return; }
  if (o.boarded) { rect(S, ix, iy, iw, ih, '1'); for (let k = 0; k < 3; k++) line(S, ix - 1, iy + 1 + R(k * ih / 3), ix + iw, iy + R(k * ih / 3) + 2, '6'); return; }
  rect(S, ix, iy, iw, ih, 'G'); dith(S, ix, iy + R(ih * .55), iw, ih - R(ih * .55), 'T', 'G', .5);
  if (iw > 3) line(S, ix + 1, iy + ih - 2, ix + Math.min(iw - 1, 3), iy + 1, 'V');
  if (o.cur) { vl(S, ix, iy, ih, o.cur); if (iw > 3) vl(S, ix + iw - 1, iy, ih, o.cur); }
  if (w >= 7 && !o.nomull) vl(S, x + (w >> 1), iy, ih, fr); if (h >= 8 && !o.nomull) hl(S, ix, y + (h >> 1), iw, fr);
  if (o.sill) hl(S, x - 2, y + h + 1, w + 4, '6');
}
function soot(S, x, y, w, h, sd) { for (let j = 0; j < h; j++) { const a = 1 - j / h, ww = w * (.5 + j / h * .6); for (let i = 0; i < ww; i++) { const X = R(x - ww / 2 + i), Y = R(y - j); if (bay2(X, Y) < a * (1 - Math.abs(i / ww - .5) * 1.8) * .9) S.put(X, Y, '1'); } } }
// flat wall with materials; light from the right (rim on the right edge)
function wall(S, x, y, w, h, o = {}) {
  const ks = o.ks || ['4', '6', '7', '8'], sd = o.seed || (x * 3 + y);
  rect(S, x, y, w, h, ks[2]);
  if (o.brick) for (let j = 0; j < h; j += 3) for (let i = (j / 3 & 1) * 3; i < w; i += 6) { hl(S, x + i, y + j + 2, 5, ks[1]); if (hash(x + i, y + j, sd) < .25) hl(S, x + i, y + j, 5, ks[3]); }
  else if (o.siding) for (let j = 2; j < h; j += 3) hl(S, x, y + j, w, ks[1]);
  else { speck(S, x, y, w, h, ks[1], .05, sd); speck(S, x, y, w, h, ks[3], .03, sd + 1); }
  vl(S, x, y, h, ks[0]); vl(S, x + w - 1, y, h, ks[3]); hl(S, x, y, w, ks[3]); hl(S, x, y + h - 1, w, ks[0]);
  if (o.floors) for (let f = 1; f < o.floors; f++) hl(S, x, y + R(f * h / o.floors), w, ks[1]);
  if (o.moss) speck(S, x, y + h * .6, w, h * .4, 'c', .06, sd + 3);
  const out = [];
  if (o.win) { const [cols, rows, ww, wh] = o.win, gx = w / cols, gy = (h - (o.ground || 0)) / rows; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const wx = R(x + i * gx + (gx - ww) / 2), wy = R(y + j * gy + (gy - wh) / 2 + 1), st = o.wf ? o.wf(i, j) : {}; win(S, wx, wy, ww, wh, { fr: o.fr, sill: o.sill, ...st }); out.push([wx, wy, ww, wh, st]); } }
  return out;
}

/* ---------------- perspective ---------------- */
const C = { vx: 160, hy: 92, f: 150, ch: 1.6 };
const cam = (o = {}) => Object.assign(C, { vx: 160, hy: 92, f: 150, ch: 1.6 }, o);
const pr = (X, Y, Z) => [C.vx + X * C.f / Z, C.hy + (C.ch - Y) * C.f / Z], scl = Z => C.f / Z;
const gquad = (S, X0, X1, Z0, Z1, ch) => poly(S, [pr(X0, 0, Z0), pr(X1, 0, Z0), pr(X1, 0, Z1), pr(X0, 0, Z1)], ch);
function road(S, o) {
  const zn = o.zn || 2.2, zf = o.zf || 300, hw = o.hw || 4, sw = o.sw || 2.5, d = o.dmg || 0;
  for (let i = 0; i < 40; i++) { const z0 = zn * Math.pow(zf / zn, i / 40), z1 = zn * Math.pow(zf / zn, (i + 1) / 40); gquad(S, -hw, hw, z0, z1, i < 6 ? '3' : '4'); }
  const top = R(pr(0, 0, zf)[1]);
  for (let y = top; y < S.h; y++) { const Z = C.f * C.ch / Math.max(.5, y - C.hy), hp = hw * C.f / Z; for (let k = 0; k < hp * .3; k++) S.put(C.vx + (hash(k, y, 3) - .5) * hp * 2, y, hash(y, k, 4) < .5 ? '2' : '5'); }
  for (const s of [-1, 1]) { gquad(S, s * hw, s * (hw + sw), zn, zf, '6'); for (let z = zn; z < zf; z *= 1.12) { const a = pr(s * hw, 0, z), b = pr(s * (hw + sw), 0, z); line(S, a[0], a[1], b[0], b[1], '5'); } const a = pr(s * hw, 0, zn), b = pr(s * hw, 0, zf); line(S, a[0], a[1], b[0], b[1], '8'); }
  if (!o.nodash) for (let z = zn + 1; z < zf; z += 6) gquad(S, -.08, .08, z, z + 3, 'o');
  if (d) for (let i = 0; i < d * 5; i++) { const [x, y] = pr((hash(i, 1, 7) - .5) * hw * 2, 0, 3 + hash(i, 2, 7) * 40); let cx = x, cy = y; for (let k = 0; k < 10 + d * 3; k++) { S.put(cx, cy, '1'); cx += hash(i, k, 8) * 3 - 1.5; cy += hash(k, i, 9) * .9; } }
  if (d >= 2) for (let i = 0; i < d - 1; i++) crater(S, (hash(i, 3, 7) - .5) * hw * 1.4, 7 + hash(i, 4, 7) * 22, 1.5 + hash(i, 5, 7) * 2);
}
function crater(S, X, Z, r) { const [x, y] = pr(X, 0, Z), s = scl(Z), rx = r * s, ry = Math.max(2, r * s * C.ch / Z); ell(S, x, y, R(rx * 1.3), R(ry * 1.3), '2'); ell(S, x, y, R(rx), R(ry), '1'); ell(S, x, y + 1, R(rx * .7), R(ry * .6), '0'); for (let i = 0; i < rx * 3; i++) { const a = hash(i, 1, x) * 6.28; S.put(x + Math.cos(a) * rx * 1.25, y + Math.sin(a) * ry * 1.25, ['5', '6', '7'][i % 3]); } }

/* ---------------- destruction ---------------- */
// interior seen through a hole: dark rooms, floor slabs every fh
function inside(S, pts, top, fh) { poly(S, pts, '1'); let x0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } const m = S.mask, inPoly = (x, y) => S.key(x, y) === '1'; for (let y = R(top); y < y1 + fh; y += fh) for (let x = R(x0); x < x1; x++) { if (inPoly(x, y)) S.put(x, y, '5'); if (inPoly(x, y + 1)) S.put(x, y + 1, '2'); } S.mask = m; }
// ruin a face given map(u,v)->screen, u along face, v up. returns fire anchors.
function ruin(S, map, d, o = {}) {
  if (d <= 0) return [];
  const sd = o.seed || 9, fl = o.floors || 4, fires = [];
  const fh = () => Math.max(4, Math.abs(map(.5, 1)[1] - map(.5, 0)[1]) / fl);
  for (let i = 0; i < d * 3; i++) { let u = hash(i, 1, sd), v = .2 + hash(i, 2, sd) * .75; for (let k = 0; k < 10 + d * 4; k++) { const [x, y] = map(u, v); S.put(x, y, '1'); u += (hash(i, k, sd) - .5) * .012; v -= .014; } }
  if (d >= 2) for (let i = 0; i < d + 1; i++) { const [x, y] = map(hash(i, 3, sd), .3 + hash(i, 4, sd) * .6), s = Math.max(4, fh() * 1.2); soot(S, x, y, s, s * 1.6, sd + i); }
  if (d >= 2) for (let i = 0; i < d - 1 + (o.big ? 1 : 0); i++) {
    const uc = .15 + hash(i, 5, sd) * .7, vc = .25 + hash(i, 6, sd) * .5, ru = .06 + hash(i, 7, sd) * .08, rv = .08 + hash(i, 8, sd) * .1, pts = [];
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283, rr = .6 + hash(i, 20 + k, sd) * .55; pts.push(map(uc + Math.cos(a) * ru * rr, vc + Math.sin(a) * rv * rr)); }
    inside(S, pts, Math.min(...pts.map(p => p[1])) + 2, fh());
    for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; line(S, a[0], a[1], b[0], b[1], a[1] <= b[1] ? '8' : '4'); }
    for (let k = 0; k < 3; k++) { const [x, y] = map(uc + (hash(i, 40 + k, sd) - .5) * ru, vc + rv * .5); line(S, x, y, x + R((hash(k, i, sd) - .5) * 3), y + 3 + R(hash(i, k, sd) * 5), 'l'); }
    if (d >= 3 && hash(i, 9, sd) < .6) fires.push(map(uc, vc - rv * .5).concat(3 + R(hash(i, 10, sd) * 3)));
  }
  if (d >= 3) {
    const keep = d >= 4 ? .35 + hash(1, 1, sd) * .2 : .58 + hash(1, 2, sd) * .22, sl = (hash(1, 3, sd) - .5) * .35, N = 22, jag = [];
    for (let k = 0; k <= N; k++) { const u = k / N; jag.push([u, keep + sl * (u - .5) + (hash(k, 4, sd) - .5) * .09]); }
    const scr = jag.map(([u, v]) => map(u, v));
    const sm = S.mask; S.mask = null; poly(S, [...scr, map(1, 3), map(0, 3)], o.under || skyAt); S.mask = sm; // what was behind (sky by default) shows where the building was
    const band = jag.map(([u, v], k) => map(u, v - .05 - hash(k, 5, sd) * .03));
    inside(S, [...scr, ...band.slice().reverse()], Math.min(...scr.map(p => p[1])) + fh() * .5, fh());
    for (let k = 0; k < scr.length - 1; k++) line(S, scr[k][0], scr[k][1], scr[k + 1][0], scr[k + 1][1], '9');
    for (let k = 0; k < scr.length; k += 2) { const p = scr[k]; line(S, p[0], p[1], p[0] + R((hash(k, 6, sd) - .5) * 4), p[1] - 2 - R(hash(k, 7, sd) * 5), 'l'); }
    if (d >= 4) for (let k = 0; k < 3; k++) { const u = .1 + hash(k, 8, sd) * .8, v0 = keep + sl * (u - .5), [x0, y0] = map(u, v0), [, y1] = map(u, v0 + .25 + hash(k, 9, sd) * .25); bevel(S, x0, y1, 3, y0 - y1, '6', '2', '8'); }
    fires.push(map(.3 + hash(2, 1, sd) * .4, keep - .05).concat(4 + R(hash(2, 2, sd) * 3)));
  }
  return fires;
}
// rubble mound: concrete chunks with lit tops, bricks, rebar, beam, glass glints
function rubble(S, x, gy, w, h, o = {}) {
  const sd = o.seed || (x * 5 + gy), pts = [];
  for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push([x + t * w, gy - Math.sin(t * Math.PI) * h * (.7 + hash(k, 1, sd) * .4)]); }
  poly(S, [...pts, [x + w, gy + 1], [x, gy + 1]], '4');
  for (let i = 0; i < w * h * .2; i++) {
    const t = hash(i, 2, sd), X = x + t * w, top = gy - Math.sin(t * Math.PI) * h * .9, Y = top + hash(i, 3, sd) * (gy - top), s = 1 + R(hash(i, 4, sd) * Math.max(1, h * .18)), q = hash(i, 5, sd);
    if (q < .55) { rect(S, X, Y, s + 1, s, ['5', '6', '7'][i % 3]); hl(S, X, Y, s + 1, '8'); }
    else if (q < .72) rect(S, X, Y, s + 2, Math.max(1, s >> 1), q < .64 ? 'm' : 'l');
    else if (q < .82) line(S, X, Y, X + R((hash(i, 6, sd) - .5) * s * 4), Y - s * 2, 'l');
    else if (q < .86) S.put(X, Y, 'V');
    else hl(S, X, Y, s * 3, '3');
  }
  if (o.beam) { line(S, x + w * .3, gy - h * .6, x + w * .75, gy - h * 1.1, '7', 2); line(S, x + w * .3, gy - h * .6 + 2, x + w * .75, gy - h * 1.1 + 2, '2'); }
  hl(S, x, gy + 1, w, '1');
}
// civilian casualty (never used for family / friends)
function corpse(S, x, gy, s, o = {}) {
  const sd = o.seed || (x * 7 + gy), top = 'TiedU5'[R(hash(1, 1, sd) * 5)], skin = 'LMK'[R(hash(1, 2, sd) * 2)], hair = '0215'[R(hash(1, 3, sd) * 3)], L = 14 * s, fp = hash(1, 4, sd) < .5 ? 1 : -1, X = v => x + v * fp;
  ell(S, x + fp * L * .1, gy, R(L * .75), Math.max(1, R(s * 2)), 'X'); ell(S, x + fp * L * .05, gy, R(L * .55), Math.max(1, R(s * 1.5)), 'Y'); hl(S, x - fp * L * .1, gy - 1, R(L * .2), 'Z');
  if (o.sheet) { poly(S, [[X(-L * .5), gy], [X(-L * .45), gy - 3 * s], [X(L * .4), gy - 3.5 * s], [X(L * .55), gy]], '9'); rect(S, X(-L * .1), gy - 2 * s, s * 3, s, 'Y'); return; }
  rect(S, Math.min(X(-L * .45), X(L * .05)), gy - 3 * s, L * .5, 3 * s, top); hl(S, Math.min(X(-L * .45), X(L * .05)), gy - 3 * s, L * .5, '8');
  rect(S, Math.min(X(L * .05), X(L * .4)), gy - 2 * s, L * .35, 2 * s, '2');
  ell(S, X(-L * .55), gy - 2 * s, R(1.8 * s), R(1.5 * s), skin); rect(S, X(-L * .55) - s, gy - 3 * s, 2.4 * s, s, hair);
  if (hash(1, 5, sd) < .65) { const lx = X(L * (.65 + hash(1, 6, sd) * .4)), ly = gy - R(hash(1, 7, sd) * 2 * s); rect(S, lx, ly - s, 4 * s, Math.max(1, s), hash(1, 8, sd) < .5 ? skin : top); line(S, X(L * .4), gy - s, lx, ly, 'Y'); ell(S, lx + 2 * s, ly, 2 * s, Math.max(1, R(s * .7)), 'X'); }
}
// side-view car and rear-view car (static or animated)
function car(S, x, gy, len, o = {}) {
  const b = o.burnt, k = b ? ['0', '1', '2', '3'] : o.ks || ['h', 'i', 'j', 'k'], h = R(len * .3), dir = o.dir || 1, c0 = len * (dir > 0 ? .28 : .22), c1 = len * (dir > 0 ? .78 : .72);
  hl(S, x + 1, gy, len - 2, '0');
  bevel(S, x, gy - R(h * .62), len, R(h * .5), k[2], '1', k[3], k[1]);
  poly(S, [[x + c0, gy - h * .62], [x + c0 + len * .08, gy - h], [x + c1 - len * .06, gy - h], [x + c1, gy - h * .62]], k[1]);
  poly(S, [[x + c0 + 2, gy - h * .64], [x + c0 + len * .08 + 1, gy - h * .92], [x + c1 - len * .06 - 1, gy - h * .92], [x + c1 - 2, gy - h * .64]], b ? '0' : 'G');
  if (!b) vl(S, x + (c0 + c1) / 2, gy - h * .92, h * .3, k[1]);
  for (const wx of [x + len * .2, x + len * .8]) { ell(S, R(wx), gy - R(h * .12), Math.max(1, R(len * .09)), Math.max(1, R(len * .09)), '0'); S.put(wx, gy - h * .12, b ? '2' : '6'); }
  if (!b) { S.put(dir > 0 ? x + len - 1 : x, gy - h * .45, 'p'); S.put(dir > 0 ? x : x + len - 1, gy - h * .45, 'Z'); } else speck(S, x, gy - h, len, h, 'l', .1, x);
}
function carRear(S, x, gy, w, o = {}) {
  const b = o.burnt, k = b ? ['0', '1', '2', '3'] : o.ks || ['R', 'T', 'U', 'V'], h = R(w * .62);
  hl(S, x, gy, w, '0'); bevel(S, x, gy - R(h * .55), w, R(h * .5), k[2], '1', k[3], k[1]); bevel(S, x + R(w * .1), gy - h, R(w * .8), R(h * .48), k[1], '1', k[2]);
  rect(S, x + R(w * .18), gy - h + 2, R(w * .64), R(h * .28), b ? '0' : 'G');
  rect(S, x + 1, gy - R(h * .42), R(w * .16), 1, b ? '2' : 'Z'); rect(S, x + w - 1 - R(w * .16), gy - R(h * .42), R(w * .16), 1, b ? '2' : 'Z');
  if (b) speck(S, x, gy - h, w, h, 'l', .12, x);
}
function lamp(S, x, gy, h, broken) { vl(S, x, gy - h, h, '3'); vl(S, x + 1, gy - h, h, '5'); hl(S, x - 1, gy, 4, '2'); hl(S, x - R(h * .15), gy - h, R(h * .15) + 2, '3'); hl(S, x - R(h * .15), gy - h + 1, Math.max(2, R(h * .1)), broken ? '1' : 'p'); return [x - R(h * .1), gy - h + 1]; }
function pole(S, x, gy, h) { vl(S, x, gy - h, Math.max(1, R(h * .04)), '4'); hl(S, x - R(h * .12), gy - h + 2, R(h * .24), '3'); return [x, gy - h + 2]; }
function wire(S, a, b, sag, ch = '1') { const n = Math.max(2, Math.abs(b[0] - a[0])); for (let i = 0; i <= n; i++) { const t = i / n; S.put(lerp(a[0], b[0], t), lerp(a[1], b[1], t) + Math.sin(t * Math.PI) * sag, ch); } }

window.PXK = { skyAt, setSkyH: h => { SKYH = h; }, PAL, KEYS, IDX, SKY, EMIT, LEAF, hash, frac, lerp, chk, bay2, surface, px, rect, hl, vl, line, poly, ell, dith, bands, speck, texture, bevel, rim, text, FONT, sky, ridge, mtn, blob, tree, pine, bush, grass, hedge, fence, win, soot, wall, C, cam, pr, scl, gquad, road, crater, inside, ruin, rubble, corpse, car, carRear, lamp, pole, wire };
})();

/* ---------------- interiors: one-point rooms + bevelled furniture boxes ---------------- */
(function () {
const K = window.PXK, { rect, hl, vl, line, poly, ell, bevel, speck, dith, hash, chk } = K, R = Math.round;
const mix2 = (a, b, t) => a + (b - a) * t;
// rm: back wall rect + vanishing point. rp(a: 0 left..1 right, h: 0 floor..1 ceiling, s: depth scale, 1 = back wall)
K.rp = (rm, a, h, s) => { const bx = mix2(rm.b[0], rm.b[2], a), by = mix2(rm.b[3], rm.b[1], h); return [rm.vx + (bx - rm.vx) * s, rm.vy + (by - rm.vy) * s]; };
K.room = (S, o) => {
  const rm = { b: o.b, vx: o.vx ?? 160, vy: o.vy ?? 80 }, p = (a, h, s) => K.rp(rm, a, h, s), S2 = 14, [w0, w1, w2, w3] = o.wall || ['5', '6', '7', '8'], [f0, f1, f2, f3] = o.floor || ['3', '4', '5', '6'];
  poly(S, [p(0, 1, S2), p(1, 1, S2), p(1, 1, 1), p(0, 1, 1)], o.ceil || w0);
  poly(S, [p(0, 1, S2), p(0, 1, 1), p(0, 0, 1), p(0, 0, S2)], w1);
  poly(S, [p(1, 1, S2), p(1, 1, 1), p(1, 0, 1), p(1, 0, S2)], w0);
  const [bx0, by0, bx1, by1] = o.b; rect(S, bx0, by0, bx1 - bx0, by1 - by0, w2);
  const pat = o.pat;
  if (pat === 'stripe') for (let x = bx0 + 2; x < bx1; x += 6) vl(S, x, by0, by1 - by0, w1);
  if (pat === 'dots') for (let y = by0 + 4; y < by1 - 4; y += 6) for (let x = bx0 + ((y / 6 | 0) & 1) * 3 + 1; x < bx1; x += 6) S.put(x, y, w3);
  if (pat === 'tile') { for (let y = by0; y < by1; y += 5) hl(S, bx0, y, bx1 - bx0, w1); for (let y = by0; y < by1; y += 5) for (let x = bx0 + ((y / 5 | 0) & 1) * 3; x < bx1; x += 6) vl(S, x, y, 5, w1); }
  if (pat === 'panel') { const ph = R((by1 - by0) * .4); rect(S, bx0, by1 - ph, bx1 - bx0, ph, w1); hl(S, bx0, by1 - ph, bx1 - bx0, w3); for (let x = bx0 + 4; x < bx1 - 8; x += 14) bevel(S, x, by1 - ph + 3, 11, ph - 6, w1, w0, w2); }
  if (pat === 'brick') for (let y = by0; y < by1; y += 3) for (let x = bx0 + ((y / 3) & 1) * 3; x < bx1; x += 6) hl(S, x, y + 2, 5, w1);
  speck(S, bx0, by0, bx1 - bx0, by1 - by0, w1, .03, 3);
  poly(S, [p(0, 0, 1), p(1, 0, 1), p(1, 0, S2), p(0, 0, S2)], f2);
  if (o.ftype === 'tile') { for (let a = 0; a <= 1.01; a += .1) { const q = p(a, 0, 1), e = p(a, 0, S2); line(S, q[0], q[1], e[0], e[1], f1); } for (let s = 1; s < S2; s *= 1.2) { const q = p(0, 0, s), e = p(1, 0, s); line(S, q[0], q[1], e[0], e[1], f1); } }
  else { for (let a = -1; a <= 2; a += 1 / 14) { const q = p(a, 0, 1), e = p(a, 0, S2); line(S, q[0], q[1], e[0], e[1], f1); } for (let i = 0; i < 110; i++) { const a = hash(i, 1, 4) * 1.2 - .1, s = 1 + hash(i, 2, 4) * 3, q = p(a, 0, s), e = p(a + .07, 0, s); line(S, q[0], q[1], e[0], e[1], i & 1 ? f1 : f3); } }
  hl(S, bx0, by1 - 2, bx1 - bx0, o.skirt || '9'); hl(S, bx0, by1 - 1, bx1 - bx0, '4'); hl(S, bx0, by0, bx1 - bx0, w0);
  for (const a of [0, 1]) { const q = p(a, 0, 1), e = p(a, 0, S2); line(S, q[0], q[1], e[0], e[1], '1'); }
  vl(S, bx0, by0, by1 - by0, w1); vl(S, bx1, by0, by1 - by0, w0);
  return rm;
};
// furniture: bevelled box with visible top / inner side / front, optional legs
K.rbox = (S, rm, a0, a1, h0, h1, s0, s1, ks, o = {}) => {
  const p = (a, h, s) => K.rp(rm, a, h, s), [k0, k1, k2, k3] = ks;
  if (o.legs) { const lw = (a1 - a0) * .07, ld = (s1 - s0) * .1; for (const [la, ls] of [[a0 + lw, s0 + ld], [a1 - lw * 2, s0 + ld], [a0 + lw, s1 - ld * 2], [a1 - lw * 2, s1 - ld * 2]]) K.rbox(S, rm, la, la + lw, h0, h1 - .03, ls, ls + ld, [k0, k0, k1, k1]); return K.rbox(S, rm, a0, a1, h1 - .035, h1, s0, s1, ks); }
  if (p(a0, h1, s1)[1] > rm.vy) poly(S, [p(a0, h1, s0), p(a1, h1, s0), p(a1, h1, s1), p(a0, h1, s1)], k3);
  if (p(a0, 0, s1)[0] > rm.vx) poly(S, [p(a0, h0, s0), p(a0, h1, s0), p(a0, h1, s1), p(a0, h0, s1)], k1);
  if (p(a1, 0, s1)[0] < rm.vx) poly(S, [p(a1, h0, s0), p(a1, h1, s0), p(a1, h1, s1), p(a1, h0, s1)], k1);
  const q0 = p(a0, h1, s1), q1 = p(a1, h0, s1), f = [R(q0[0]), R(q0[1]), R(q1[0] - q0[0]), R(q1[1] - q0[1])];
  bevel(S, f[0], f[1], f[2], f[3], k2, k0, k3, k1);
  if (o.shadow !== false) { const g0 = p(a0, 0, s1 + .03), g1 = p(a1, 0, s1 + .03); hl(S, g0[0], g0[1], g1[0] - g0[0], '1'); }
  return f;
};
K.rfloor = (S, rm, a0, a1, s0, s1, ch) => poly(S, [K.rp(rm, a0, 0, s0), K.rp(rm, a1, 0, s0), K.rp(rm, a1, 0, s1), K.rp(rm, a0, 0, s1)], ch);
K.rwall = (rm, a0, a1, h0, h1) => { const q0 = K.rp(rm, a0, h1, 1), q1 = K.rp(rm, a1, h0, 1); return [R(q0[0]), R(q0[1]), R(q1[0] - q0[0]), R(q1[1] - q0[1])]; };
K.rside = (rm, side, s0, s1, h0, h1) => [K.rp(rm, side, h1, s0), K.rp(rm, side, h1, s1), K.rp(rm, side, h0, s1), K.rp(rm, side, h0, s0)];
// window cut into a wall: the live sky shows through (palette-remapped sky keys)
K.cut = (S, x, y, w, h, o = {}) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) S.put(x + i, y + j, K.skyAt(x + i, R(y + j * 60 / h)));
  if (o.view !== false) { const hz = y + R(h * .62); for (let i = 0; i < w; i++) { const t = hash(i >> 2, 1, x) ; rect(S, x + i, hz - R(t * 5), 1, h - (hz - y) + R(t * 5), i % 7 < 3 ? 'c' : 'b'); } hl(S, x, hz, w, 'd'); }
  bevel(S, x - 2, y - 2, w + 4, 2, '8', '2'); bevel(S, x - 3, y + h, w + 6, 3, '8', '2', '9'); rect(S, x - 2, y, 2, h, '8'); rect(S, x + w, y, 2, h, '7');
  if (!o.nomull) { vl(S, x + (w >> 1), y, h, '8'); hl(S, x, y + (h >> 1), w, '8'); }
  if (o.broken) for (let i = 0; i < 5; i++) { const sx = x + R(hash(i, 1, x) * w); poly(S, [[sx, y], [sx + 3, y], [sx + 1, y + 3 + R(hash(i, 2, x) * h * .3)]], 'V'); }
  if (o.cur) { const cw = Math.max(3, R(w * .22)); for (const cx of [x - 3, x + w + 3 - cw]) { rect(S, cx, y - 4, cw, h + 8, o.cur[1]); for (let i = 1; i < cw; i += 2) vl(S, cx + i, y - 4, h + 8, o.cur[0]); hl(S, cx, y + h + 3, cw, o.cur[0]); } hl(S, x - 6, y - 5, w + 12, '3'); }
};
K.cutPoly = (S, pts) => poly(S, pts, (x, y) => K.skyAt(x, y));
K.picture = (S, x, y, w, h, fn) => { bevel(S, x, y, w, h, '7', '2', '8', '5'); rect(S, x + 2, y + 2, w - 4, h - 4, 'u'); if (fn) fn(x + 2, y + 2, w - 4, h - 4); };
K.plant = (S, x, gy, s) => { bevel(S, x - 3 * s, gy - 5 * s, 6 * s, 5 * s, 'm', '1', 'n', 'l'); for (let i = 0; i < 5; i++) K.blob(S, x + (hash(i, 1, x) - .5) * 6 * s, gy - 7 * s - hash(i, 2, x) * 5 * s, R(2.5 * s), K.LEAF.spring, x + i); };
K.tlamp = (S, x, gy, s) => { rect(S, x - s, gy - 6 * s, 2 * s, 6 * s, '5'); poly(S, [[x - 4 * s, gy - 6 * s], [x + 4 * s, gy - 6 * s], [x + 2.5 * s, gy - 11 * s], [x - 2.5 * s, gy - 11 * s]], 'p'); hl(S, x - 4 * s, gy - 6 * s, 8 * s, 'o'); return [x, gy - 8 * s]; };
// interior damage: cracks, plaster chunks, dust piles, ceiling breach that shows the sky
K.indamage = (S, rm, d, sd) => {
  if (d <= 0) return; const [bx0, by0, bx1, by1] = rm.b;
  for (let i = 0; i < d * 4; i++) { let x = mix2(bx0, bx1, hash(i, 1, sd)), y = mix2(by0, by1, hash(i, 2, sd) * .7); for (let k = 0; k < 8 + d * 5; k++) { S.put(x, y, '1'); x += R(hash(i, k, sd) * 2 - 1); y += hash(k, i, sd) < .7 ? 1 : 0; } }
  if (d >= 2) for (let i = 0; i < d * 2; i++) { const s = 1.2 + hash(i, 3, sd) * 2, [x, y] = K.rp(rm, hash(i, 4, sd), 0, s); K.rubble(S, x - 6 * s, y + 1, 12 * s, 3 * s, { seed: sd + i }); }
  if (d >= 2) for (let i = 0; i < d * 3; i++) { const x = mix2(bx0, bx1, hash(i, 5, sd)), y = mix2(by0, by1, hash(i, 6, sd)); poly(S, [[x, y], [x + 4, y + 1], [x + 3, y + 5]], '7'); }
  if (d >= 3) {
    const a0 = .2 + hash(1, 7, sd) * .3, a1 = a0 + .3, pts = [];
    for (let k = 0; k <= 8; k++) pts.push(K.rp(rm, mix2(a0, a1, k / 8), 1, 1.3 + (hash(k, 8, sd) - .5) * .2));
    for (let k = 8; k >= 0; k--) pts.push(K.rp(rm, mix2(a0, a1, k / 8), 1, 2.2 + (hash(k, 9, sd) - .5) * .3));
    K.cutPoly(S, pts); for (let k = 0; k < pts.length - 1; k++) line(S, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], '7');
    for (let k = 0; k < 3; k++) { const q = K.rp(rm, mix2(a0, a1, hash(k, 10, sd)), 1, 1.5 + hash(k, 11, sd) * .5), e = K.rp(rm, mix2(a0, a1, hash(k, 12, sd)), .4 + hash(k, 13, sd) * .3, 1.6 + hash(k, 14, sd)); line(S, q[0], q[1], e[0], e[1], 'l', 2); line(S, q[0] + 2, q[1], e[0] + 2, e[1], '2'); }
    const [fx, fy] = K.rp(rm, (a0 + a1) / 2, 0, 1.8); K.rubble(S, fx - 30, fy + 2, 60, 16, { seed: sd + 9, beam: true });
  }
};

/* ---------------- streets ---------------- */
// a building along the road: side facade faces the road (perspective windows, shop front, awning, projecting sign)
K.side = (S, side, X, z0, z1, h, o, d, meta) => {
  const Xs = side * X, map = (u, v) => K.pr(Xs, v * h, z0 + (z1 - z0) * u), ks = o.ks || ['4', '6', '7', '8'], lit = side < 0;
  poly(S, [map(0, 0), map(1, 0), map(1, 1), map(0, 1)], lit ? ks[2] : ks[1]);
  for (let i = 0; i < 60; i++) { const [x, y] = map(hash(i, 1, z0), hash(i, 2, z0)); S.put(x, y, lit ? ks[1] : ks[0]); }
  const fl = Math.max(1, R(h / 3.2)), cols = Math.max(1, R((z1 - z0) / (o.bay || 3.4))), shopH = o.shop ? 3.4 / h : 0;
  for (let f = 1; f < fl; f++) { const a = map(0, f / fl), b = map(1, f / fl); line(S, a[0], a[1], b[0], b[1], lit ? ks[3] : ks[2]); }
  for (let f = o.shop ? 1 : 0; f < fl; f++) for (let k = 0; k < cols; k++) {
    const u0 = (k + .22) / cols, u1 = (k + .78) / cols, v0 = Math.max(shopH + .02, f / fl + .28 / fl), v1 = f / fl + .78 / fl; if (v0 >= v1) continue;
    const q = [map(u0, v0), map(u1, v0), map(u1, v1), map(u0, v1)], brk = d >= 2 && hash(f, k, z0 * 7) < .2 + d * .14;
    poly(S, q, brk ? '0' : 'G'); if (!brk) { const m = map((u0 + u1) / 2, v0 + .02); S.put(m[0], m[1], 'T'); }
    const e0 = map(u0, v0), e1 = map(u1, v0); line(S, e0[0], e0[1], e1[0], e1[1], ks[3]);
  }
  if (o.shop) {
    poly(S, [map(.05, .02), map(.95, .02), map(.95, shopH * .85), map(.05, shopH * .85)], d >= 2 ? '0' : 'G');
    if (d < 2) { for (let k = 0; k < 8; k++) { const [x, y] = map(.1 + k * .1, shopH * .3); S.put(x, y, 'ZoUp'[k % 4]); } const m = map(.5, shopH * .4); meta.glows.push(['win', R(m[0]) - 6, R(m[1]) - 6, 12, 12, 'night']); }
    if (d < 3) { const aw = o.aw || ['m', 'n']; for (let k = 0; k < 10; k++) { const za = z0 + (z1 - z0) * k / 10, zb = z0 + (z1 - z0) * (k + 1) / 10; poly(S, [K.pr(Xs, 3.3, za), K.pr(Xs, 3.3, zb), K.pr(Xs - side * 1.3, 2.7, zb), K.pr(Xs - side * 1.3, 2.7, za)], k & 1 ? aw[0] : '9'); } }
  }
  const c0 = map(0, 1), c1 = map(1, 1); line(S, c0[0], c0[1], c1[0], c1[1], ks[3]);
  if (o.front) { const fa = K.pr(Xs, 0, z0), fb = K.pr(Xs + side * (o.dep || 8), h, z0), x0 = R(Math.min(fa[0], fb[0])), x1 = R(Math.max(fa[0], fb[0])), y0 = R(fb[1]), y1 = R(fa[1]);
    K.wall(S, x0, y0, x1 - x0, y1 - y0, { ks, seed: z0, win: [Math.max(1, R((o.dep || 8) / 3)), fl, Math.max(2, R((x1 - x0) / (o.dep || 8) * 1.4)), Math.max(2, R((y1 - y0) / fl * .5))], wf: (i, j) => ({ broken: d >= 2 && hash(i, j, z0) < .3 + d * .1, nomull: true }) });
    for (const f of K.ruin(S, (u, v) => [mix2(x0, x1, u), mix2(y1, y0, v)], d, { seed: z0 + 7, floors: fl })) meta.fires.push(f); }
  for (const f of K.ruin(S, map, d, { seed: R(z0 * 13 + X), floors: fl, big: o.big })) meta.fires.push(f);
  if (o.sign && d < 4) { const zs = z0 + (z1 - z0) * .15, [sx, sy] = K.pr(Xs - side * .5, 4.8, zs), s = K.scl(zs), sw = Math.max(5, R(.9 * s)), sh = Math.max(7, R(2.6 * s)); bevel(S, sx - sw / 2, sy - sh / 2, sw, sh, o.sbg || 'R', '0', o.sfg || 'p'); if (sw >= 7) K.text(S, R(sx - 1), R(sy - sh / 2 + 3), o.sign.slice(0, Math.floor((sh - 4) / 6)), o.sfg || 'p', true); meta.glows.push(['neon', R(sx - sw / 2), R(sy - sh / 2), sw, sh, 'night']); }
  if (d >= 2) { const [bx, by] = K.pr(Xs - side * 1.2, 0, z0 + (z1 - z0) * .4), s = K.scl(z0 + (z1 - z0) * .4); K.rubble(S, bx - 4 * s, by, 8 * s, (1 + d * .6) * s, { seed: z0 | 0, beam: d >= 3 }); }
};
// poles + sagging wires, lamps, street trees on both sides
K.street = (S, o, d, meta) => {
  const poles = [];
  for (let z = o.z0 || 6; z < (o.z1 || 70); z += o.step || 11) for (const side of [-1, 1]) {
    const X = side * (o.hw + o.sw - .4), [x, y] = K.pr(X, 0, z), s = K.scl(z);
    if (o.trees && ((z / (o.step || 11)) | 0) % 2 === (side > 0 ? 1 : 0)) { const [tx, ty] = K.pr(side * (o.hw + o.sw * .5), 0, z + 3); K.tree(S, R(tx), R(ty), 6.5 * K.scl(z + 3), { leaf: o.leaf || 'green', seed: z * 7 + side, dmg: d >= 3 ? 3 : d }); }
    if (side < 0 && o.poles !== false) poles.push(K.pole(S, R(x), R(y), R(9 * s)));
    if (side > 0 && o.lamps !== false) { const t = K.lamp(S, R(x), R(y), R(7 * s), d >= 3); if (d < 3) meta.glows.push(['lamp', t[0] - 3, t[1], 6, R(s * 2.5), 'night']); }
  }
  for (let i = 0; i < poles.length - 1; i++) for (const k of [0, 2]) K.wire(S, [poles[i][0], poles[i][1] + k], [poles[i + 1][0], poles[i + 1][1] + k * .3], Math.max(1, (poles[i][1] - K.C.hy) * .08));
};
K.bodies = (S, list, d, sd) => { if (d < 2) return; const n = Math.min(list.length, (d - 1) * 2 + 1); for (let i = 0; i < n; i++) { const [X, Z] = list[i], [x, y] = K.pr(X, 0, Z); K.corpse(S, R(x), R(y), Math.max(1, R(K.scl(Z) / 8)), { seed: sd + i * 11, sheet: hash(i, 1, sd) < .3 }); } };
// standard outdoor backdrop: mountains + hills (+ distant city), with tufts/motes anchors
K.backdrop = (S, o, d, meta) => {
  const hy = o.hy ?? K.C.hy; K.sky(S, hy + 14);
  if (o.mount !== false) K.mtn(S, hy + 2, hy - 30, hy - 24, ['x', 'y', 'z', '9'], { seed: o.seed || 3, snow: hy - 26, rough: 24, peaks: o.peaks || [[90, 26, 70], [230, 18, 60]] });
  if (o.hills !== false) K.mtn(S, hy + 4, hy - 9, hy - 13, d >= 3 ? ['1', '2', '3', '4'] : ['a', 'b', 'c', 'd'], { seed: (o.seed || 3) + 9, rough: 12 });
  if (o.city) { let x = o.cx0 || 0; while (x < (o.cx1 || 320)) { const w = 6 + R(hash(x, 1, 5) * 12), h = 6 + R(hash(x, 2, 5) * 16) + (hash(x, 3, 5) < .3 ? 14 : 0), hb = d >= 2 && hash(x, 4, 5) < .2 + d * .15 ? R(h * .5) : h; rect(S, x, hy + 3 - hb, w, hb, 'y'); vl(S, x + w - 1, hy + 3 - hb, hb, 'z'); for (let yy = hy + 5 - hb; yy < hy + 2; yy += 3) for (let xx = x + 1; xx < x + w - 1; xx += 2) if (hash(xx, yy, 6) < .25) S.put(xx, yy, d >= 3 ? 'x' : 'G'); x += w + R(hash(x, 5, 5) * 2); } }
  meta.motes.push([0, 0, 320, hy + 40, 9]);
};
})();
