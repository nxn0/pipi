/* pixel kit v2 — palette + procedural primitives for front-on (elevation) pixel art at 640x360.
   rules taken from the reference room: axis-aligned shapes, 1px darkest outline, 1px lit top/left inner edge,
   1px shaded bottom/right, flat surfaces textured with a checker between two neighbouring values,
   shading done by stepping values along ramps (shade()) rather than by tinting. */
(function () {
'use strict';
const PAL = {
  '0': '#0e0b10', '1': '#16111a', '2': '#1f1823', '3': '#2a202c', '4': '#382a35', '5': '#4a3840', '6': '#5f4a4e', '7': '#7a605e', '8': '#977b72', '9': '#b79a88', A: '#d4b9a2', B: '#ecd8bf',
  Q: '#111522', R: '#1a2033', T: '#262e46', U: '#36425e', V: '#4f5f80', I: '#7586a6', J: '#a6b4c8',
  a: '#0e1915', b: '#152620', c: '#1d3528', d: '#294833', e: '#3a5f3e', f: '#527a4a', F: '#76985a', E: '#a0b872',
  g: '#22121a', h: '#3a1b27', i: '#582938', j: '#7d3d48', k: '#a65d62', H: '#cc8a82',
  l: '#2a1812', m: '#43261a', n: '#653a22', o: '#8c532d', p: '#b57439', P: '#e0a24e', O: '#f6d88e',
  x: '#1a1626', y: '#29233b', z: '#3f3756', Y: '#5e5379', D: '#8a7ea0',
  X: '#26080a', r: '#4a0e11', Z: '#86201c',
  K: '#6a4335', L: '#9e6a55', M: '#cc9a7e', N: '#ecc4a4',
  s: '#3a6aa2', t: '#5486ba', u: '#77a4cc', v: '#9fc2db', w: '#cfe2e6', S: '#a4b0c6', W: '#eef0ea', G: '#7fa6be',
};
const KEYS = Object.keys(PAL), IDX = {}; KEYS.forEach((k, i) => { IDX[k] = i; });
const SKY = 'stuvw', EMIT = new Set(['O', 'P', 'G', 'Z']);
const RAMPS = ['0123456789AB', 'QRTUVIJ', 'abcdefFE', 'ghijkH', 'lmnopPO', 'xyzYD', 'XrZ', 'KLMN'];
const DK = {}, LT = {};
for (const rp of RAMPS) for (let i = 0; i < rp.length; i++) { DK[rp[i]] = rp[Math.max(0, i - 1)]; LT[rp[i]] = rp[Math.min(rp.length - 1, i + 1)]; }
'stuvwSWG'.split('').forEach(k => { DK[k] = k; LT[k] = k; });
const hash = (x, y, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((s | 0) + 1, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const frac = v => v - Math.floor(v), lerp = (a, b, t) => a + (b - a) * t, R = Math.round, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const chk = (x, y) => ((x ^ y) & 1) === 0, bay = (x, y) => [0, 2, 3, 1][(y & 1) * 2 + (x & 1)] / 4 + .125;

/* ---------------- surface ---------------- */
function surface(w, h, buf) {
  buf = buf || new Uint8Array(w * h);
  const S = { w, h, buf };
  S.put = (x, y, ch) => { x = R(x); y = R(y); if (x < 0 || y < 0 || x >= w || y >= h) return; buf[y * w + x] = IDX[ch]; };
  S.get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? -1 : buf[y * w + x];
  S.key = (x, y) => { const v = S.get(R(x), R(y)); return v < 0 ? null : KEYS[v]; };
  return S;
}
/* ---------------- primitives ---------------- */
const rect = (S, x, y, w, h, ch) => { x = R(x); y = R(y); w = R(w); h = R(h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) S.put(x + i, y + j, ch); };
const hl = (S, x, y, w, ch) => rect(S, x, y, w, 1, ch), vl = (S, x, y, h, ch) => rect(S, x, y, 1, h, ch);
const px = (S, x, y, ch) => S.put(x, y, ch);
function dfill(S, x, y, w, h, a, b, cov = .5) { x = R(x); y = R(y); for (let j = 0; j < R(h); j++) for (let i = 0; i < R(w); i++) S.put(x + i, y + j, bay(x + i, y + j) < cov ? a : b); }
// value-step a region along each pixel's own ramp (n<0 darker); cov<1 dithers the step
function shade(S, x, y, w, h, n = -1, cov = 1) { x = R(x); y = R(y); for (let j = 0; j < R(h); j++) for (let i = 0; i < R(w); i++) { if (cov < 1 && bay(x + i, y + j) >= cov) continue; let k = S.key(x + i, y + j); if (!k) continue; for (let s = 0; s < Math.abs(n); s++) k = n < 0 ? DK[k] : LT[k]; S.put(x + i, y + j, k); } }
function vshade(S, x, y, w, h, steps) { for (let j = 0; j < h; j++) { const t = j / Math.max(1, h - 1) * steps, k = Math.floor(t), f = t - k; if (k) shade(S, x, y + j, w, 1, -k); if (f > .5) shade(S, x, y + j, w, 1, -1, (f - .5) * 2); } }
// solid object: outline m[0], fill m[2], lit top/left m[3], shaded bottom/right m[1], softly darker lower third
function box(S, x, y, w, h, m, o = {}) {
  x = R(x); y = R(y); w = R(w); h = R(h); if (w < 1 || h < 1) return;
  const ol = m[0], f = m[2] || m[1], hi = m[3] || f, lo = m[1];
  rect(S, x, y, w, h, ol); if (w < 3 || h < 3) return;
  rect(S, x + 1, y + 1, w - 2, h - 2, f);
  if (o.tex) dfill(S, x + 1, y + 1, w - 2, h - 2, f, lo, o.tex);
  if (o.grad !== false && h > 8) dfill(S, x + 1, y + 1 + R((h - 2) * .66), w - 2, h - 2 - R((h - 2) * .66), lo, f, .25);
  hl(S, x + 1, y + 1, w - 2, hi); vl(S, x + 1, y + 1, h - 2, hi);
  if (h > 3) hl(S, x + 2, y + h - 2, w - 3, lo); if (w > 3) vl(S, x + w - 2, y + 2, h - 3, lo);
  if (m[4]) px(S, x + 1, y + 1, m[4]);
}
// rounded (chamfered) box: same shading rules as box, corners cut by r
function rbox(S, x, y, w, h, m, r = 2, o = {}) {
  x = R(x); y = R(y); w = R(w); h = R(h);
  const ins = j => Math.max(0, r - Math.min(j, h - 1 - j));
  for (let j = 0; j < h; j++) { const k = ins(j); hl(S, x + k, y + j, w - k * 2, m[0]); }
  for (let j = 1; j < h - 1; j++) { const k = ins(j) + 1, low = j > (h - 2) * .66 && bay(x, y + j) < .25; hl(S, x + k, y + j, w - k * 2, low ? m[1] : m[2]); px(S, x + k, y + j, m[3] || m[2]); px(S, x + w - 1 - k, y + j, m[1]); }
  const k1 = ins(1) + 1; hl(S, x + k1, y + 1, w - k1 * 2, m[3] || m[2]); const k2 = ins(h - 2) + 1; hl(S, x + k2, y + h - 2, w - k2 * 2, m[1]);
  if (o.tex) for (let j = 2; j < h - 2; j++) { const k = ins(j) + 2; for (let i = k; i < w - k; i++) if (bay(x + i, y + j) < o.tex) px(S, x + i, y + j, m[1]); }
}
function inset(S, x, y, w, h, m) { x = R(x); y = R(y); w = R(w); h = R(h); rect(S, x, y, w, h, m[0]); if (w < 3 || h < 3) return; rect(S, x + 1, y + 1, w - 2, h - 2, m[2]); hl(S, x + 1, y + 1, w - 2, m[1]); vl(S, x + 1, y + 1, h - 2, m[1]); hl(S, x + 2, y + h - 2, w - 3, m[3] || m[2]); vl(S, x + w - 2, y + 2, h - 3, m[3] || m[2]); }
const ground = (S, x, y, w, rows = 2) => { for (let r = 0; r < rows; r++) shade(S, x + r * 2, y + r, w - r * 4, 1, -(rows - r)); };
function line(S, x0, y0, x1, y1, ch, wd = 1) {
  x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (let n = 0; n < 6000; n++) { for (let k = 0; k < wd; k++) S.put(x0 + k, y0, ch); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
}
// tapered limb as a shaded quad: dark underside, lit top edge, outline
function limb(S, x0, y0, x1, y1, w0, w1, m = '12345') {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const q = (a, b) => [[x0 + nx * w0 * a, y0 + ny * w0 * a], [x1 + nx * w1 * a, y1 + ny * w1 * a], [x1 + nx * w1 * b, y1 + ny * w1 * b], [x0 + nx * w0 * b, y0 + ny * w0 * b]];
  poly(S, q(-.5, .5), m[0]); poly(S, q(-.4, .4), m[2]); poly(S, q(-.4, -.1), (x, y) => chk(x, y) ? m[3] : m[2]); poly(S, q(-.4, -.25), m[3]); poly(S, q(.2, .4), m[1]);
}
function poly(S, pts, ch) {
  let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  y0 = Math.max(0, R(y0)); y1 = Math.min(S.h - 1, R(y1)); const xs = [], fn = typeof ch === 'function';
  for (let y = y0; y <= y1; y++) { const sy = y + .5; xs.length = 0; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((p, q) => p - q); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = R(xs[k]); x < R(xs[k + 1]); x++) S.put(x, y, fn ? ch(x, y) : ch); }
}
function ell(S, cx, cy, rx, ry, ch) { cx = R(cx); cy = R(cy); for (let y = -ry; y <= ry; y++) { const w = R(rx * Math.sqrt(Math.max(0, 1 - y * y / (ry * ry || 1)))); for (let x = -w; x < w; x++) S.put(cx + x, cy + y, ch); } }
// vertical colour bands with a dithered seam between neighbours
function bands(S, x, y, w, h, ks) { const n = ks.length; for (let j = 0; j < h; j++) { const t = j / Math.max(1, h - 1) * (n - 1), k = Math.min(n - 1, Math.floor(t)), f = t - k; for (let i = 0; i < w; i++) S.put(x + i, y + j, k < n - 1 && f > .7 && bay(x + i, y + j) < (f - .7) / .3 ? ks[k + 1] : ks[k]); } }
function slats(S, x, y, w, h, a, b, per = 3, gap = 1) { for (let j = 0; j < h; j++) hl(S, x, y + j, w, (j % per) < per - gap ? a : b); }

/* ---------------- 3x5 font (reference) ---------------- */
const FONT = { A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247', 0: '75557', 1: '26227', 2: '61247', 3: '61216', 4: '55711', 5: '74616', 6: '34757', 7: '71222', 8: '75757', 9: '75716', '.': '00002', '-': '00700', '/': '11244', ':': '02020', '!': '22202', "'": '22000', '&': '25356', '#': '57575', ' ': '00000' };
function text(S, x, y, str, ch, o = {}) { str = String(str).toUpperCase(); const sc = o.scale || 1; for (let c = 0; c < str.length; c++) { const g = FONT[str[c]]; if (!g) continue; for (let r = 0; r < 5; r++) { const bits = g.charCodeAt(r) - 48; for (let k = 0; k < 3; k++) if (bits & (4 >> k)) { const X = o.vert ? x + k * sc : x + (c * 4 + k) * sc, Y = o.vert ? y + (c * 6 + r) * sc : y + r * sc; if (o.sh) rect(S, X + sc, Y + sc, sc, sc, o.sh); rect(S, X, Y, sc, sc, ch); } } } }
const textW = (str, sc = 1) => String(str).length * 4 * sc - sc;

/* ---------------- sky ---------------- */
let SKYH = 180;
const skyAt = (x, y) => { const n = 5, t = clamp(y / Math.max(1, SKYH - 1), 0, 1) * (n - 1), k = Math.min(n - 1, Math.floor(t)), f = t - k; return SKY[k < n - 1 && f > .7 && bay(x, y) < (f - .7) / .3 ? k + 1 : k]; };
function sky(S, h) { SKYH = h; for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) S.put(x, y, skyAt(x, y)); }
const cutSky = (S, x, y, w, h) => { for (let j = 0; j < R(h); j++) for (let i = 0; i < R(w); i++) S.put(x + i, y + j, skyAt(x + i, y + j)); };

/* ---------------- land ---------------- */
function ridge(w, base, amp, sd, peaks = []) { const out = new Float32Array(w + 1), p1 = hash(1, 1, sd) * 6, p2 = hash(2, 1, sd) * 6; for (let x = 0; x <= w; x++) { let y = base + Math.sin(x * .011 + p1) * amp * .5 + Math.sin(x * .029 + p2) * amp * .22 + Math.sin(x * .07 + p1) * amp * .05; for (const [px2, ph, pw] of peaks) y -= ph * Math.exp(-((x - px2) ** 2) / (2 * pw * pw)); out[x] = y; } return out; }
// mountain range: smoothed sun-facing slopes + diagonal crag facets, snow caps, darker foot (aerial depth)
function range(S, base, rg, m, o = {}) {
  const sm = x => rg[Math.min(S.w, Math.max(0, x))];
  for (let x = 0; x < S.w; x++) {
    const top = R(rg[x]), sl = (sm(x + 10) - sm(x - 10)) / 20, ht = base - top;
    const snowD = o.snow && top < o.snow ? Math.min(o.snow - top + 4, (o.snowDepth || 9) + R(hash(x >> 3, 2, 7) * 5)) : 0;
    for (let y = top; y < base; y++) {
      const dep = y - top, bi = Math.floor((x + dep * (sl > 0 ? -.9 : .9)) / 11), f = sl * 3 + (hash(bi, 3, 7) - .5) * .7 * Math.min(1, dep / 12);
      let k = f > .35 ? m[2] : f > .1 ? (chk(x, y) ? m[2] : m[1]) : m[1];
      if (f > .9 && dep < ht * .5) k = m[3];
      const low = (dep - ht * .55) / (ht * .45); if (low > 0 && bay(x, y) < low * .8) k = m[0];
      if (dep < snowD) k = f > .1 ? (dep < 2 || f > .9 ? 'W' : 'J') : (chk(x, y) && dep > snowD - 3 ? m[2] : 'I');
      S.put(x, y, k);
    }
    S.put(x, top, snowD ? 'W' : sl > 0 ? m[3] : m[2]);
  }
}
function band(S, y, h, a, b) { rect(S, 0, y, S.w, h, a); if (b) dfill(S, 0, y + R(h * .5), S.w, h - R(h * .5), b, a, .25); }

/* ---------------- foliage ---------------- */
const LEAF = { moss: 'abcdef', green: 'bcdefF', spring: 'cdefFE', rose: 'ghijkH', amber: 'lmnopP', dry: '345678', dead: '012345' };
// leaf clump lit from the upper-left: values chosen by facing, ragged edge, darker rim
function clump(S, cx, cy, r, ks, sd) {
  cx = R(cx); cy = R(cy); const n = ks.length;
  for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
    const d = Math.sqrt(x * x + (y * 1.2) ** 2) / r + (hash(cx + x, cy + y, sd) - .5) * .3;
    if (d > 1) continue;
    const l = (-x * .5 - y * .9) / r + (hash((cx + x) >> 1, (cy + y) >> 1, sd + 3) - .5) * .45;
    let i = l > .6 ? n - 1 : l > .15 ? n - 2 : l > -.35 ? n - 3 : n - 4;
    if (d > .85) i--;
    S.put(cx + x, cy + y, ks[clamp(i, 0, n - 1)]);
  }
}
function tree(S, x, gy, h, o = {}) {
  const sd = o.seed || (x * 31 + gy), d = o.dmg || 0, ks = LEAF[o.leaf || 'green'], tw = Math.max(3, R(h * .08)), th = R(h * (o.trunk || .45));
  ground(S, x - tw * 2, gy, tw * 4 + 2, 2);
  box(S, x - (tw >> 1), gy - th, tw, th, d >= 3 ? '0123' : '2345', { grad: false });
  for (let j = 4; j < th - 2; j += 5) hl(S, x - (tw >> 1) + 2, gy - j, Math.max(1, tw - 4), d >= 3 ? '1' : '3');
  const nb = 3 + (hash(sd, 1, 2) * 3 | 0);
  for (let i = 0; i < nb; i++) { const dir = i & 1 ? 1 : -1, by = R(gy - th * (.55 + hash(sd, i, 3) * .45)), len = R(h * (.1 + hash(sd, i, 4) * .14)); for (let k = 0; k < len; k++) rect(S, x + dir * k, by - (k >> 1), 2, 2, d >= 3 ? '1' : '3'); }
  if (d >= 3) return;
  const lk = d >= 2 ? LEAF.dry : ks, cy = gy - th - h * .18, RX = h * (o.wide || .34), RY = h * .28, nc = R(8 + h / 6), bl = [];
  for (let i = 0; i < nc; i++) { const a = hash(sd, 10 + i, 5) * 6.283, rr = Math.sqrt(hash(sd, 30 + i, 5)); bl.push([x + Math.cos(a) * RX * rr, cy + Math.sin(a) * RY * rr, R(h * (.11 + hash(sd, 50 + i, 5) * .08))]); }
  bl.sort((p, q) => p[1] - q[1]);
  for (const [bx, by, br] of bl) clump(S, bx, by - 2, br + 1, lk.slice(0, -2), sd + 9);
  for (const [bx, by, br] of bl) if (d < 2 || hash(bx | 0, by | 0, 7) > .45) clump(S, bx, by, br, lk, sd + R(bx));
  if (o.fl) for (let i = 0; i < nc * 3; i++) { const fx = x + (hash(i, 1, sd) - .5) * RX * 1.6, fy = cy + (hash(i, 2, sd) - .5) * RY * 1.4; if (lk.includes(S.key(fx, fy))) px(S, fx, fy, o.fl); }
}
function pine(S, x, gy, h, o = {}) { const ks = (o.dmg || 0) >= 3 ? '01234' : 'abcde'; rect(S, x - 1, gy - R(h * .16), 3, R(h * .16), '3'); const tiers = Math.max(3, R(h / 10)); for (let t = 0; t < tiers; t++) { const k = t / tiers, hw = h * .26 * (1 - k * .8), hh = R(h * .84 / tiers * 1.45), ty = R(gy - h * .12 - k * h * .82); for (let j = 0; j < hh; j++) { const w = R(hw * (j + 1) / hh); hl(S, x - w, ty - hh + j, w * 2 + 1, ks[1]); hl(S, x - w, ty - hh + j, R(w * .8), ks[2]); px(S, x - w, ty - hh + j, ks[3]); } hl(S, x - R(hw), ty - 1, R(hw) * 2 + 1, ks[0]); } }
function bush(S, x, gy, w, h, o = {}) { const ks = LEAF[o.leaf || 'green'], n = Math.max(2, R(w / (h * .8))); ground(S, x, gy, w, 2); for (let i = 0; i < n; i++) clump(S, x + (i + .5) * w / n, gy - h * .5, R(h * .55), ks.slice(0, -1), x * 3 + i); if (o.fl) for (let i = 0; i < w / 2; i++) { const fx = x + hash(i, 1, x) * w, fy = gy - h * (.2 + hash(i, 2, x) * .7); if (ks.includes(S.key(fx, fy))) px(S, fx, fy, o.fl); } }
function hedge(S, x, gy, w, h, o = {}) { const ks = LEAF[o.leaf || 'moss']; ground(S, x, gy, w, 2); box(S, x, gy - h, w, h, ks[0] + ks[2] + ks[3] + ks[4], { tex: .25 }); for (let i = 0; i < w - 2; i += 6) clump(S, x + i + 3, gy - h + 1, 4, ks.slice(1), x + i); }
function grass(S, x0, y0, x1, y1, o = {}) {
  const d = o.dmg || 0, ks = d >= 3 ? '234567' : d >= 2 ? '456789' : (o.ks || 'cdefFE'), sd = o.seed || 7, tufts = [];
  for (let y = y0; y < y1; y++) { const t = (y - y0) / Math.max(1, y1 - y0); for (let x = x0; x < x1; x++) S.put(x, y, t < .3 ? (bay(x, y) < .25 ? ks[3] : ks[4]) : t < .65 ? (chk(x, y) ? ks[3] : ks[2]) : (bay(x, y) < .25 ? ks[3] : ks[2])); }
  for (let y = y0 + 3; y < y1 + 2; y += 3) for (let x = x0; x < x1; x += 2) { const v = hash(x, y, sd), t = (y - y0) / (y1 - y0); if (v < .25 + t * .2) { const h = 2 + R(hash(x, y, sd + 1) * (2 + t * (o.tall || 6))), lean = v < .12 ? -1 : 1; for (let j = 0; j < h; j++) px(S, x + (j > h * .55 ? lean : 0), y - j, j === h - 1 ? ks[5] : j === 0 ? ks[1] : ks[4]); } else if (v > .982 && d < 2 && o.fl !== false) { px(S, x, y - 3, 'HOBkAD'[R(hash(x, y, 3) * 5)]); px(S, x + 1, y - 3, 'HOBkAD'[R(hash(x, y, 3) * 5)]); vl(S, x, y - 2, 2, ks[2]); } }
  if (o.tufts) for (let i = 0; i < o.tufts; i++) { const x = R(x0 + hash(i, 1, sd) * (x1 - x0)), y = R(y0 + (.4 + hash(i, 2, sd) * .6) * (y1 - y0)); tufts.push([x, y, 5 + R(hash(i, 3, sd) * (5 + (y - y0) / 8)), (hash(i, 4, sd) - .5) * 2, hash(i, 5, sd) * 6.28, d]); }
  return tufts;
}

/* ---------------- architecture (elevations) ---------------- */
function win(S, x, y, w, h, o = {}) {
  const fr = o.fr || '6789';
  box(S, x, y, w, h, fr, { grad: false });
  const ix = x + 2, iy = y + 2, iw = w - 4, ih = h - 4;
  if (o.broken) { rect(S, ix, iy, iw, ih, '0'); hl(S, ix, iy + ih - 1, iw, '2'); for (let k = 0; k < 3; k++) { const sx = ix + R(hash(x, k, y) * (iw - 3)); poly(S, [[sx, iy], [sx + 3, iy], [sx + 1, iy + R(ih * (.25 + hash(k, x, y) * .35))]], 'I'); } }
  else if (o.board) { rect(S, ix, iy, iw, ih, '1'); for (let k = 0; k < 3; k++) box(S, ix - 1, iy + 1 + R(k * ih / 3), iw + 2, 4, 'lmno', { grad: false }); }
  else {
    if (o.sky) cutSky(S, ix, iy, iw, ih); else { rect(S, ix, iy, iw, ih, 'G'); dfill(S, ix, iy + R(ih * .55), iw, ih - R(ih * .55), 'V', 'G', .25); }
    if (iw > 5) { line(S, ix + 1, iy + Math.min(ih - 2, 5), ix + Math.min(5, iw - 2), iy + 1, 'J'); line(S, ix + 3, iy + Math.min(ih - 2, 6), ix + Math.min(6, iw - 2), iy + 3, 'J'); }
    if (o.blind) slats(S, ix, iy, iw, R(ih * o.blind), fr[3], fr[2], 3, 1);
    if (o.cur) { const cw = Math.max(2, R(iw * .22)); for (const cx of [ix, ix + iw - cw]) { rect(S, cx, iy, cw, ih, o.cur[1]); for (let i = 1; i < cw; i += 2) vl(S, cx + i, iy, ih, o.cur[0]); hl(S, cx, iy, cw, o.cur[0]); } }
    if (!o.nomull) { if (iw > 12) vl(S, x + (w >> 1), iy, ih, fr[2]); if (ih > 14) hl(S, ix, y + (h >> 1), iw, fr[2]); }
  }
  if (o.sill !== false) box(S, x - 2, y + h - 1, w + 4, 3, fr, { grad: false });
  if (o.box && !o.broken) { box(S, x - 1, y + h + 2, w + 2, 5, 'lmno', { grad: false }); for (let k = 1; k < w; k += 2) { px(S, x + k, y + h + 1, o.box[(k >> 1) % o.box.length]); if (k % 4 === 1) px(S, x + k, y + h, o.box[(k >> 2) % o.box.length]); } }
}
function wall(S, x, y, w, h, m, kind = 'plaster', sd = 1) {
  rect(S, x, y, w, h, m[2]);
  if (kind === 'siding') for (let j = 0; j < h; j += 5) { hl(S, x, y + j + 4, w, m[1]); hl(S, x, y + j, w, m[3]); }
  else if (kind === 'brick') for (let j = 0; j < h; j += 4) { hl(S, x, y + j + 3, w, m[1]); for (let i = ((j >> 2) & 1) * 4; i < w; i += 8) { vl(S, x + i, y + j, 3, m[1]); const q = hash(x + i, y + j, sd); if (q < .14) rect(S, x + i + 1, y + j, 6, 3, m[3]); else if (q > .9) rect(S, x + i + 1, y + j, 6, 3, m[1]); } }
  else if (kind === 'panel') { for (let i = 0; i < w; i += 32) { vl(S, x + i, y, h, m[1]); vl(S, x + i + 1, y, h, m[3]); } for (let j = 0; j < h; j += 24) hl(S, x, y + j, w, m[1]); }
  else if (kind === 'concrete') { dfill(S, x, y, w, h, m[2], m[1], .1); for (let i = 0; i < w; i += 40) vl(S, x + i, y, h, m[1]); for (let j = 0; j < h; j += 26) hl(S, x, y + j, w, m[1]); }
  else dfill(S, x, y, w, h, m[2], m[1], .06);
  vl(S, x, y, h, m[1]); vl(S, x + w - 1, y, h, m[0]); hl(S, x, y, w, m[3]);
}
function gable(S, x, y, w, h, m) {
  for (let j = 0; j < h; j++) { const hw = R((w / 2) * (j + 1) / h); hl(S, R(x + w / 2 - hw), y + j, hw * 2, j % 5 === 4 ? m[1] : m[2]); if (j % 5 === 4) for (let i = -hw + ((j / 5 | 0) & 1) * 4; i < hw; i += 8) px(S, R(x + w / 2 + i), y + j - 1, m[1]); px(S, R(x + w / 2 - hw), y + j, m[0]); px(S, R(x + w / 2 - hw) + 1, y + j, m[3]); px(S, R(x + w / 2 + hw) - 1, y + j, m[0]); }
  box(S, x - 4, y + h, w + 8, 5, m, { grad: false });
}
const cornice = (S, x, y, w, m) => { box(S, x - 3, y, w + 6, 5, m, { grad: false }); shade(S, x, y + 5, w, 2, -1); };
function door(S, x, y, w, h, m = '1TUV', o = {}) { box(S, x - 3, y - 3, w + 6, h + 3, '2789', { grad: false }); box(S, x, y, w, h, m, { grad: false }); inset(S, x + 3, y + 4, w - 6, R(h * .4) - 4, m); inset(S, x + 3, y + R(h * .4) + 3, w - 6, h - R(h * .4) - 7, m); if (o.glass) { rect(S, x + 5, y + 6, w - 10, R(h * .4) - 8, 'G'); px(S, x + 6, y + 7, 'J'); } rect(S, x + w - 6, y + R(h * .55), 2, 2, 'P'); }
function awning(S, x, y, w, h, a, b) { for (let i = 0; i < w; i++) vl(S, x + i, y, h, (i >> 3) & 1 ? a : b); hl(S, x, y, w, '1'); hl(S, x, y + 1, w, LT[a] || a); for (let i = 0; i < w; i += 8) { const c = (i >> 3) & 1 ? a : b; rect(S, x + i + 1, y + h, 6, 1, c); rect(S, x + i + 2, y + h + 1, 4, 1, c); } shade(S, x, y + h - 2, w, 2, -1); shade(S, x, y + h + 2, w, 3, -1); }
function sign(S, x, y, w, h, bg, fg, str, o = {}) { box(S, x, y, w, h, bg, { grad: false }); const sc = o.sc || 1; if (o.vert) text(S, x + R((w - 3 * sc) / 2), y + 4, str, fg, { scale: sc, vert: true, sh: bg[0] }); else text(S, x + R((w - textW(str, sc)) / 2), y + R((h - 5 * sc) / 2), str, fg, { scale: sc, sh: bg[0] }); }

/* ---------------- destruction (elevation) ---------------- */
function crack(S, x, y, len, sd) { for (let k = 0; k < len; k++) { const kk = S.key(x, y); if (!kk) return; px(S, x, y, '0'); px(S, x + 1, y, DK[S.key(x + 1, y)] || '1'); if (hash(k, x, sd) < .45) x += hash(k, y, sd) < .5 ? -1 : 1; y++; } }
function soot(S, x, y, w, h) { for (let j = 0; j < h; j++) { const t = 1 - j / h, ww = w * (.6 + j / h * .5); shade(S, x - ww / 2, y - j, ww, 1, -2, t * .85); } }
function hole(S, cx, cy, rx, ry, fh, sd) {
  const pts = [], n = 22; for (let k = 0; k < n; k++) { const a = k / n * 6.283, rr = (k & 1 ? .5 + hash(k, 1, sd) * .3 : .82 + hash(k, 1, sd) * .3) * (Math.sin(a) > .3 ? .8 : 1); pts.push([cx + Math.cos(a) * rx * rr, cy + Math.sin(a) * ry * rr]); }
  poly(S, pts, (x, y) => { const f = ((y - R(cy - ry)) % fh + fh) % fh; return f === 0 ? '5' : f === 1 ? '3' : f < 5 ? '0' : (x % 23 < 2 ? '2' : y > cy && chk(x, y) ? '2' : '1'); });
  for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; line(S, a[0], a[1], b[0], b[1], a[1] + b[1] < cy * 2 ? '2' : '8'); if (hash(k, 4, sd) < .4) rect(S, R(a[0]) - 1, R(a[1]) - 1, 3, 2, a[1] < cy ? '6' : '9'); }
  for (let k = 0; k < 4; k++) { const x = R(cx - rx * .6 + hash(k, 2, sd) * rx * 1.2), y0 = R(cy - ry * .5); for (let j = 0; j < 4 + R(hash(k, 3, sd) * 6); j++) px(S, x + (j > 3 ? 1 : 0), y0 + j, 'n'); }
}
function ruin(S, x, y, w, h, d, o = {}) {
  if (d <= 0) return []; const sd = o.seed || (x * 7 + y), fh = o.fh || 18, fires = [];
  for (let i = 0; i < d * 2 + w / 80; i++) crack(S, R(x + hash(i, 1, sd) * w), R(y + 4 + hash(i, 2, sd) * h * .7), 8 + R(hash(i, 3, sd) * 10 * d), sd + i);
  if (d >= 2) for (let i = 0; i < d + w / 120; i++) soot(S, x + hash(i, 4, sd) * w, y + h * (.4 + hash(i, 5, sd) * .5), 16 + hash(i, 6, sd) * 18, 26 + hash(i, 7, sd) * 30);
  if (d >= 2) for (let i = 0; i < d - 1 + (w > 160 ? 1 : 0); i++) { const cx = x + w * (.15 + hash(i, 8, sd) * .7), cy = y + h * (.28 + hash(i, 9, sd) * .4), rx = Math.min(w * .22, 10 + hash(i, 10, sd) * 22), ry = Math.min(h * .2, 8 + hash(i, 11, sd) * 16); hole(S, cx, cy, rx, ry, fh, sd + i); if (d >= 3 && hash(i, 12, sd) < .6) fires.push([R(cx), R(cy + ry * .55), 5 + R(hash(i, 13, sd) * 4)]); }
  if (d >= 3) {
    const keep = d >= 4 ? .38 + hash(1, 1, sd) * .18 : .62 + hash(1, 2, sd) * .2, sl = (hash(1, 3, sd) - .5) * .3; let off = 0;
    for (let i = 0; i < w; i++) {
      if ((i & 3) === 0) off = R((hash(i >> 2, 4, sd) - .5) * 10);
      const top = R(y + h * (1 - (keep + sl * (i / w - .5)))) + off;
      for (let yy = Math.max(0, y - 16); yy < top; yy++) S.put(x + i, yy, o.under ? o.under(x + i, yy) : skyAt(x + i, yy));
      px(S, x + i, top, '9'); px(S, x + i, top + 1, '6');
      for (let yy = top + 2; yy < top + 8; yy++) S.put(x + i, yy, ((yy - y) % fh) < 2 ? '4' : '1');
      if ((i % 6) === 0 && hash(i, 5, sd) < .5) for (let j = 1; j < 4 + R(hash(i, 6, sd) * 5); j++) px(S, x + i, top - j, 'n');
    }
    if (d >= 4) for (let k = 0; k < 3; k++) { const cx = R(x + w * (.15 + hash(k, 7, sd) * .7)), base = R(y + h * (1 - keep)); box(S, cx, base - 28, 6, 30, '2678', { grad: false }); for (let j = 1; j < 5; j++) px(S, cx + 2, base - 28 - j, 'n'); }
    fires.push([R(x + w * (.3 + hash(2, 1, sd) * .4)), R(y + h * (1 - keep)) + 10, 6 + R(hash(2, 2, sd) * 4)]);
  }
  return fires;
}
function rubble(S, x, gy, w, h, o = {}) {
  const sd = o.seed || (x * 5 + gy);
  ground(S, x - 2, gy + 1, w + 4, 2);
  const n = R(w * h / 14);
  for (let k = 0; k < n; k++) {
    const t = hash(k, 1, sd), cx = x + t * w, top = gy - Math.sin(t * Math.PI) * h, cy = R(lerp(gy - 2, top, Math.pow(k / n, .7))), s = 3 + R(hash(k, 3, sd) * Math.max(2, h * .3)), q = hash(k, 4, sd);
    if (q < .55) box(S, cx - s / 2, cy - s * .6, s, Math.max(3, R(s * .7)), q < .28 ? '3789' : '2567', { grad: false });
    else if (q < .78) box(S, cx - s / 2, cy - 2, R(s * 1.2), 4, 'hijk', { grad: false });
    else if (q < .9) line(S, cx, cy, cx + (hash(k, 5, sd) - .5) * s * 3, cy - s * 1.4, 'n');
    else { px(S, cx, cy, 'J'); px(S, cx + 1, cy, 'I'); }
  }
  if (o.beam) box(S, x + w * .15, R(gy - h * .75), w * .7, 5, '2567', { grad: false });
}
function crater(S, cx, gy, w) { ell(S, cx, gy, R(w / 2), Math.max(3, R(w / 9)), '1'); ell(S, cx, gy + 1, R(w * .38), Math.max(2, R(w / 13)), '0'); for (let i = 0; i < w / 2; i++) { const a = hash(i, 1, cx) * 6.28; box(S, cx + Math.cos(a) * w * .55, gy + Math.sin(a) * w / 8, 3, 3, '3567', { grad: false }); } }
// civilian casualty lying on its side: pool, legs, torso, head, an arm (sometimes severed); sheet = covered body
function corpse(S, x, gy, sc, o = {}) {
  const sd = o.seed || (x * 7 + gy), fp = hash(1, 4, sd) < .5 ? 1 : -1, u = v => R(v * sc), X = v => R(x + v * fp * sc), span = (a, b) => [Math.min(X(a), X(b)), Math.abs(X(b) - X(a))];
  const cloth = ['0TUVI', '0hijk', '0cdef', '04567', '0mnop', '0yzYD'][R(hash(1, 1, sd) * 5)], pants = ['0QRTU', '01234', '0lmno'][R(hash(1, 2, sd) * 2)], skin = ['0KLM', '0LMN', '0KLMN'][R(hash(1, 3, sd) * 2)], hair = ['01234', '0lmno', '01234'][R(hash(1, 7, sd) * 2)];
  ell(S, X(0), gy, u(17), Math.max(2, u(2.6)), 'X'); ell(S, X(-3), gy, u(10), Math.max(1, u(1.6)), 'r'); for (let i = 0; i < 4; i++) px(S, X(-8 + i * 4), gy - (i & 1), 'Z');
  for (let i = 0; i < 8; i++) px(S, X(-20 + hash(i, 1, sd) * 40), gy + R((hash(i, 2, sd) - .5) * 4 * sc), 'r');
  if (o.sheet) { const [x0, w] = span(-15, 15); rbox(S, x0, gy - u(6), w, u(6) + 1, '06789A', u(2.5), { tex: .12 }); for (let i = 0; i < 3; i++) vl(S, x0 + R(w * (.3 + i * .2)), gy - u(5), u(4), '8'); const [bx, bw] = span(-4, 3); dfill(S, bx, gy - u(3), bw, u(2), 'Z', 'r', .5); const [fx] = span(15, 17); box(S, fx, gy - u(2), u(2), u(2), '0234', { grad: false }); return; }
  let [x0, w] = span(4, 15); rbox(S, x0, gy - u(4.2), w, u(2.2), pants, u(.8)); [x0, w] = span(4, 14); rbox(S, x0, gy - u(2.2), w, u(2.2), pants, u(.8));
  [x0, w] = span(15, 18); box(S, x0, gy - u(4.4), w, u(2.2), '0123', { grad: false }); box(S, x0, gy - u(2.2), w, u(2.2), '0123', { grad: false });
  [x0, w] = span(-8, 6); rbox(S, x0, gy - u(5.5), w, u(5.5), cloth, u(1.5)); [x0, w] = span(-5, 3); dfill(S, x0, gy - u(3), w, u(2.2), 'r', 'Z', .4);
  [x0, w] = span(-14, -7.5); rbox(S, x0, gy - u(5.2), w, u(5.2), skin, u(2)); const [hx, hw] = span(fp > 0 ? -14 : -9.5, fp > 0 ? -9.5 : -14); rbox(S, hx, gy - u(5.4), hw, u(3.4), hair, u(1.5));
  px(S, X(-12), gy - u(2), '1'); px(S, X(-13.5), gy - u(1.2), 'r');
  if (hash(1, 5, sd) < .55) { const lx = X(-22 - hash(1, 6, sd) * 6); line(S, X(-5), gy - u(3), X(-10), gy - u(1.4), skin[2], u(1.3)); px(S, X(-10), gy - u(1.4), 'Z'); px(S, X(-10.5), gy - u(1), 'X');
    const ax = lx, aw = u(7); rbox(S, fp > 0 ? ax - aw : ax, gy - u(1.6), aw, u(1.6) + 1, skin, 1); px(S, fp > 0 ? ax : ax - 1, gy - u(1), 'Z'); ell(S, ax, gy, u(3), Math.max(1, u(.9)), 'X'); line(S, X(-15), gy - 1, ax, gy - 1, 'r'); }
  else { line(S, X(-4), gy - u(3), X(-12), gy - 1, skin[2], u(1.4)); line(S, X(-4), gy - u(3), X(-12), gy - 1, skin[3]); }
}
function car(S, x, gy, len, o = {}) {
  const b = o.burnt, m = b ? '0123' : (o.m || '1ijk'), h = R(len * .34), c0 = R(len * .25), c1 = R(len * .76);
  ground(S, x + 2, gy + 1, len - 4, 2);
  poly(S, [[x + c0, gy - R(h * .6)], [x + c0 + R(len * .09), gy - h], [x + c1 - R(len * .07), gy - h], [x + c1, gy - R(h * .6)]], m[0]);
  poly(S, [[x + c0 + 1, gy - R(h * .6)], [x + c0 + R(len * .09) + 1, gy - h + 1], [x + c1 - R(len * .07) - 1, gy - h + 1], [x + c1 - 1, gy - R(h * .6)]], m[2]);
  const mid = x + R((c0 + c1) / 2);
  poly(S, [[x + c0 + 4, gy - R(h * .62)], [x + c0 + R(len * .09) + 3, gy - h + 3], [mid - 1, gy - h + 3], [mid - 1, gy - R(h * .62)]], b ? '0' : 'G');
  poly(S, [[mid + 2, gy - R(h * .62)], [mid + 2, gy - h + 3], [x + c1 - R(len * .07) - 2, gy - h + 3], [x + c1 - 4, gy - R(h * .62)]], b ? '0' : 'G');
  box(S, x, gy - R(h * .62), len, R(h * .52), m);
  hl(S, x + 3, gy - R(h * .45), len - 6, m[3]);
  for (const wx of [x + R(len * .2), x + R(len * .8)]) { ell(S, wx, gy - 3, R(len * .08) + 1, R(len * .08) + 1, '0'); ell(S, wx, gy - 3, R(len * .04), R(len * .04), b ? '2' : '6'); }
  if (!b) { rect(S, (o.dir || 1) > 0 ? x + len - 2 : x, gy - R(h * .5), 2, 2, 'O'); rect(S, (o.dir || 1) > 0 ? x : x + len - 2, gy - R(h * .5), 2, 2, 'Z'); }
  else for (let i = 0; i < len * h / 10; i++) px(S, x + hash(i, 1, x) * len, gy - hash(i, 2, x) * h, i & 1 ? 'm' : '0');
}
function lamppost(S, x, gy, h, broken) { box(S, x - 1, gy - h, 3, h, '1345', { grad: false }); box(S, x - 3, gy - 3, 7, 3, '1234', { grad: false }); box(S, x - 10, gy - h - 2, 14, 4, '1345', { grad: false }); rect(S, x - 8, gy - h + 2, 8, 1, broken ? '1' : 'O'); return [x - 4, gy - h + 2]; }
function pole(S, x, gy, h) { box(S, x - 2, gy - h, 4, h, '1345', { grad: false }); box(S, x - 12, gy - h + 6, 24, 3, '0234', { grad: false }); px(S, x - 10, gy - h + 5, 'A'); px(S, x + 9, gy - h + 5, 'A'); return [x, gy - h + 5]; }
function wire(S, a, b, sag, ch = '1') { const n = Math.max(2, Math.abs(b[0] - a[0])); for (let i = 0; i <= n; i++) { const t = i / n; px(S, lerp(a[0], b[0], t), lerp(a[1], b[1], t) + Math.sin(t * Math.PI) * sag, ch); } }
function fence(S, x0, x1, gy, h, m = '5789') { ground(S, x0, gy, x1 - x0, 2); box(S, x0, gy - R(h * .78), x1 - x0, 3, m, { grad: false }); box(S, x0, gy - R(h * .32), x1 - x0, 3, m, { grad: false }); for (let x = x0; x < x1 - 3; x += 7) { box(S, x, gy - h, 5, h, m, { grad: false }); px(S, x + 2, gy - h - 1, m[2]); } }
function railing(S, x0, x1, y, h, m = '2345') { for (let x = x0; x < x1; x += 12) box(S, x, y, 3, h, m, { grad: false }); box(S, x0, y - 3, x1 - x0, 4, m, { grad: false }); box(S, x0, y + R(h * .5), x1 - x0, 2, m, { grad: false }); }
function vending(S, x, gy, m, d) { ground(S, x, gy, 30, 2); box(S, x, gy - 60, 30, 60, m); if (d >= 2) { rect(S, x + 4, gy - 55, 22, 28, '0'); line(S, x + 5, gy - 54, x + 20, gy - 30, 'I'); } else { inset(S, x + 4, gy - 55, 22, 28, 'TIJJ'); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) box(S, x + 6 + i * 5, gy - 53 + j * 6, 4, 5, ['1TUV', '1nop', '1def', '1ijk'][(i + j) & 3], { grad: false }); } inset(S, x + 7, gy - 20, 16, 7, '0122'); rect(S, x + 24, gy - 25, 3, 2, 'P'); }
function bench(S, x, gy, w) { ground(S, x, gy, w, 2); box(S, x, gy - 16, w, 4, 'lmno', { grad: false }); box(S, x, gy - 10, w, 4, 'lmno', { grad: false }); box(S, x + 3, gy - 6, 3, 6, '1234', { grad: false }); box(S, x + w - 6, gy - 6, 3, 6, '1234', { grad: false }); }

window.PXK = { W: 640, H: 360, PAL, KEYS, IDX, SKY, EMIT, DK, LT, RAMPS, LEAF, hash, frac, lerp, clamp, chk, bay, surface, rect, hl, vl, px, limb, dfill, shade, vshade, box, rbox, inset, ground, line, poly, ell, slats, bands, text, textW, FONT,
  skyAt, sky, cutSky, setSkyH: h => { SKYH = h; }, ridge, range, band, clump, tree, pine, bush, hedge, grass, win, wall, gable, cornice, door, awning, sign, crack, soot, hole, ruin, rubble, crater, corpse, car, lamppost, pole, wire, fence, railing, vending, bench };
})();
