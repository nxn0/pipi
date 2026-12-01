/* pixel runtime — same architecture as room-bg.js:
   indexed base/frame/shown buffers, every logical pixel painted as a solid B x B block (B integer),
   full repaint merges runs of equal colour, blit() repaints only changed blocks, a 10 FPS loop copies
   base -> frame and runs small animation programs through set(), and lighting is css glow divs on top.
   extras for the game: palette remap for sky stage / time of day, quantised sprites for people. */
G.PX = (() => {
'use strict';
const K = PXK, W = 320, H = 180, FPS = 10, MAXPX = 2600;
const view = document.getElementById('view'), cv = document.getElementById('px'), ctx = cv.getContext('2d', { alpha: false });
const N = K.KEYS.length, BASE_RGB = K.KEYS.map(k => G.U.h2r(K.PAL[k]));
let CSS = K.KEYS.map(k => K.PAL[k]);
const frame = new Uint8Array(W * H), shown = new Uint8Array(W * H).fill(255);
const F = K.surface(W, H, frame);
const X = { W, H, B: 1, cur: null, meta: null, base: null, t0: performance.now(), last: 0, dirtyAll: true, palKey: '', glows: [] };
const cache = new Map();
const set = (x, y, ch) => F.put(x, y, ch);
const SKYSET = new Set('stuvwSW'.split('').map(k => K.IDX[k]));
let skyOnly = false; F.mask = null;

/* ---------------- painter: every pixel is a solid square block ---------------- */
X.layout = function () {
  const r = view.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 3);
  X.B = Math.max(1, Math.min(Math.floor(MAXPX / W), Math.ceil((r.width || W) * dpr / W)));
  cv.width = W * X.B; cv.height = H * X.B;
  view.style.setProperty('--px', ((r.width || W) / W).toFixed(3) + 'px');
  X.dirtyAll = true;
};
function repaint() { // full repaint, merging runs of equal colour into one block strip
  const B = X.B;
  for (let y = 0; y < H; y++) { let x = 0; while (x < W) { const c = frame[y * W + x]; let e = x + 1; while (e < W && frame[y * W + e] === c) e++; ctx.fillStyle = CSS[c]; ctx.fillRect(x * B, y * B, (e - x) * B, B); x = e; } }
  shown.set(frame); X.dirtyAll = false;
}
function blit() { // repaint only the blocks that changed since last frame
  if (X.dirtyAll) return repaint();
  const B = X.B;
  for (let i = 0; i < frame.length; i++) { const c = frame[i]; if (c !== shown[i]) { shown[i] = c; ctx.fillStyle = CSS[c]; ctx.fillRect((i % W) * B, ((i / W) | 0) * B, B, B); } }
}

/* ---------------- palette remap: sky stage + time of day + story tint ---------------- */
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hex = c => G.U.r2h(c[0], c[1], c[2]);
X.remap = function (force) {
  if (!G.state || !G.world.scene) return;
  const s = G.env.skyCols(), amb = G.env.ambient(G.world.scene), df = G.env.dayFactor(), si = G.story.skyIndex();
  const key = [s.top, s.hor, s.cloud, amb.map(v => v | 0).join(), (df * 8) | 0, si].join('|');
  if (key === X.palKey && !force) return; X.palKey = key;
  const top = G.U.h2r(s.top), hor = G.U.h2r(s.hor), cl = G.U.h2r(s.cloud), m = amb.map(v => Math.min(1.08, v / 255));
  CSS = K.KEYS.map((k, i) => {
    if ('stuvw'.includes(k)) return hex(mixc(top, hor, 'stuvw'.indexOf(k) / 4));
    if (k === 'W') return hex(mixc(cl, [255, 252, 240], .35).map((v, j) => v * Math.max(m[j], .25)));
    if (k === 'S') return hex(mixc(cl, top, .45).map((v, j) => v * Math.max(m[j], .25)));
    if (k === 'G') return df < .45 && si < 7 ? '#e8a456' : hex(mixc(BASE_RGB[i], top, .35));
    const c = BASE_RGB[i];
    if (K.EMIT.has(k)) return hex(mixc(c, c.map((v, j) => v * m[j]), .25));
    return hex(c.map((v, j) => v * m[j]));
  });
  X.dirtyAll = true;
  for (const g of X.glows) g.el.style.opacity = g.when === 'night' ? Math.max(0, 1 - df * 1.4) : g.when === 'day' ? df : 1;
};

/* ---------------- scene build (cached per view + damage + state key) ---------------- */
function build(v) {
  const d = G.world.dmg, k = v.id + '|' + d + '|' + (v.key ? v.key() : '');
  let e = cache.get(k); if (e) return e;
  const buf = new Uint8Array(W * H), S = K.surface(W, H, buf), meta = { glows: [], tufts: [], vines: [], motes: [], leds: [], fires: [], water: [], screens: [] };
  K.cam(v.cam || {}); K.setSkyH(v.hy || (v.cam && v.cam.hy) || 92);
  v.build(S, d, meta);
  e = { buf, meta }; cache.set(k, e); if (cache.size > 40) cache.delete(cache.keys().next().value);
  return e;
}
X.clear = () => cache.clear();
X.start = function (v) {
  const e = build(v); X.cur = v; X.base = e.buf; X.meta = e.meta;
  view.querySelectorAll('.g').forEach(g => g.remove()); X.glows = [];
  for (const [kind, x, y, w, h, when] of e.meta.glows) {
    const pad = Math.max(w, h) * (kind === 'sun' ? .2 : .6), d = document.createElement('div');
    d.className = 'g g-' + kind;
    Object.assign(d.style, { left: (x - pad) / W * 100 + '%', top: (y - pad) / H * 100 + '%', width: (w + pad * 2) / W * 100 + '%', height: (h + pad * 2) / H * 100 + '%', animationDelay: (-Math.random() * 9).toFixed(2) + 's' });
    view.appendChild(d); X.glows.push({ el: d, when: when || 'always' });
  }
  X.palKey = ''; X.remap(true); X.render(X.now());
};
X.rebuild = function () { if (X.cur) { cache.forEach((_, k) => { if (k.startsWith(X.cur.id + '|')) cache.delete(k); }); X.start(X.cur); } };
X.now = () => (performance.now() - X.t0) / 1000 + 20;

/* ---------------- people: sprite frames quantised to the palette ---------------- */
const qcache = new Map(), QKEYS = K.KEYS.filter(k => !'stuvwSWG'.includes(k));
function nearest(r, g, b) { let best = 0, bd = 1e9; for (const k of QKEYS) { const c = BASE_RGB[K.IDX[k]], dd = (c[0] - r) ** 2 * .3 + (c[1] - g) ** 2 * .59 + (c[2] - b) ** 2 * .11; if (dd < bd) { bd = dd; best = K.IDX[k]; } } return best; }
function qsprite(cvs, key) {
  let q = qcache.get(key); if (q) return q;
  const c2 = cvs.getContext('2d'), d = c2.getImageData(0, 0, cvs.width, cvs.height).data; q = [];
  for (let y = 0; y < cvs.height; y++) for (let x = 0; x < cvs.width; x++) { const i = (y * cvs.width + x) * 4; if (d[i + 3] > 100) q.push(x, y, nearest(d[i], d[i + 1], d[i + 2])); }
  qcache.set(key, q); return q;
}
X.quantizeCanvas = function (cvs) { // used for portraits / phone pictures so the UI matches the palette
  const c2 = cvs.getContext('2d'), id = c2.getImageData(0, 0, cvs.width, cvs.height), d = id.data;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 0) { const c = BASE_RGB[nearest(d[i], d[i + 1], d[i + 2])]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
  c2.putImageData(id, 0, 0); return cvs;
};
X.figure = function (L, x, gy, k, dir, pose, f) {
  const q = qsprite(G.CH.frame(L, dir, pose, f), (L._k || L.name) + dir + pose + f);
  K.ell(F, x, gy, 4 * k, Math.max(1, k), '1');
  for (let i = 0; i < q.length; i += 3) { const px = x - 8 * k + q[i] * k, py = gy - 25 * k + q[i + 1] * k; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) { const X2 = Math.round(px + a), Y2 = Math.round(py + b); if (X2 >= 0 && Y2 >= 0 && X2 < W && Y2 < H) frame[Y2 * W + X2] = q[i + 2]; } }
  return [x - 7 * k, gy - 25 * k, 14 * k, 25 * k];
};
X.cat = function (x, gy, k, t) {
  const P = (dx, dy, w, h, ch) => K.rect(F, x + dx * k, gy + dy * k, w * k, h * k, ch);
  K.ell(F, x, gy, 5 * k, k, '1'); P(-5, -6, 9, 4, '9'); P(-4, -6, 3, 2, 'o'); P(-5, -2, 2, 2, '9'); P(2, -2, 2, 2, '9'); P(3, -9, 5, 4, '9'); P(3, -10, 1, 1, '9'); P(7, -10, 1, 1, '9'); P(4, -8, 1, 1, '0'); P(6, -8, 1, 1, '0'); P(5, -7, 1, 1, 'j'); P(-7, -9 + (Math.sin(t * 3) > 0 ? 1 : 0), 2, 4, 'o');
  return [x - 6 * k, gy - 10 * k, 13 * k, 10 * k];
};

/* ---------------- animation programs (all through set / sky-masked set) ---------------- */
const skyPut = (x, y, ch) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; if (SKYSET.has(X.base[i])) frame[i] = K.IDX[ch]; };
const SKYS = { put: skyPut, w: W, h: H, get: F.get, key: F.key };
function clouds(t) {
  if (G.story.skyIndex() >= 7 || !X.cur.sky) return;
  for (let c = 0; c < 6; c++) {
    const sd = c * 37 + 5, y = 4 + (c * 13) % Math.max(10, (X.cur.hy || 90) - 40), x = K.frac(K.hash(c, 1, 3) + t * (.004 + c * .0012)) * 420 - 60, w = 22 + K.hash(c, 2, 3) * 30;
    for (let b = 0; b < 5; b++) { const bx = x + (b - 2) * w * .18, by = y - (b === 2 ? 4 : b % 2 ? 2 : 0), r = Math.round(w * (.16 + K.hash(c, 10 + b, 3) * .08)); K.ell(SKYS, Math.round(bx), Math.round(by), r, Math.round(r * .7), 'S'); K.ell(SKYS, Math.round(bx + 1), Math.round(by - 1), r - 1, Math.round(r * .55), 'W'); }
    K.hl(SKYS, x - w * .45, y + 3, w * .9, 'S');
  }
}
function birds(t) {
  if (!X.cur.sky || G.story.skyIndex() >= 6) return;
  const crow = G.story.skyIndex() >= 2;
  for (let b = 0; b < 4; b++) { const p = K.frac(t * .03 + b * .21), x = p * 380 - 30, y = 14 + b * 6 + Math.sin(t * .7 + b) * 3, up = Math.sin(t * 9 + b) > 0, ch = crow ? '0' : '3'; skyPut(x, y, ch); skyPut(x - 1, y + (up ? -1 : 1), ch); skyPut(x + 1, y + (up ? -1 : 1), ch); }
}
function tuft(g, t) { const [x, y, h, lean, ph, d] = g, ks = d >= 3 ? ['2', '3', '4'] : d >= 2 ? ['5', '6', '7'] : ['c', 'd', 'e']; for (let b = 0; b < 2; b++) { const hh = b ? h - 2 : h, sw = (b ? -lean : lean) + Math.sin(t * .9 + ph + b) * .9; for (let j = 0; j < hh; j++) { const s = j / Math.max(1, hh - 1); set(x + b + Math.round(sw * s * s * hh * .3), y - j, s > .8 ? ks[2] : s > .4 ? ks[1] : ks[0]); } } }
function vine(v, t) {
  const [x, y, len, amp, ph, gap] = v, sway = Math.sin(t * .55 + ph) * amp + Math.sin(t * 1.3 + ph * 2) * amp * .3; let px = x;
  for (let j = 0; j <= len; j++) { const s = j / len, X2 = Math.round(x + sway * Math.pow(s, 1.5)), Y = y + j; if (Math.abs(X2 - px) > 1) set((X2 + px) >> 1, Y, 'b'); set(X2, Y, j === len ? 'd' : 'b'); px = X2; if (j >= 1 && j % gap === 0) { const side = ((j / gap) & 1) ? 1 : -1; set(X2 + side, Y, 'c'); set(X2 + side * 2, Y + 1, 'd'); if (K.hash(j, x, y) > .5) set(X2 + side * 2, Y - 1, 'e'); } }
}
function motes(t) {
  const si = G.story.skyIndex(), meadow = G.world.scene.meadow, ash = !meadow && si >= 3, ember = !meadow && si >= 4;
  X.meta.motes.forEach(([rx, ry, rw, rh, n], m) => { for (let k = 0; k < (n || 7); k++) { const s = m * 50 + k, glow = Math.sin(t * .7 + s * 1.7); if (glow < .2) continue;
    const fall = ash ? t * .03 : -t * .012; const x = rx + K.frac(K.hash(s, 1, 9) + t * .006 * (1 + k % 3) + (ash ? t * .01 : 0)) * rw, y = ry + K.frac(K.hash(s, 2, 9) + fall) * rh;
    set(x, y, ember && k % 3 === 0 ? (glow > .75 ? 'p' : 'n') : ash ? (glow > .75 ? '6' : '4') : meadow ? (glow > .75 ? 'p' : 'k') : (glow > .75 ? '9' : '8')); } });
}
function leds(t) { X.meta.leds.forEach(([x, y, ch, blink], i) => set(x, y, !blink || K.hash(Math.floor(t * (2 + i % 5)), i, 4) > .4 ? ch : '1')); }
function fires(t) {
  for (const [fx, fy, s] of X.meta.fires) {
    for (let i = 0; i < s * 2.4; i++) { const ox = (K.hash(i, Math.floor(t * 10), fx | 0) - .5) * s * 1.1, hh = s * (.4 + K.hash(i, Math.floor(t * 10) + 1, fy | 0) * .9) * (1 - Math.abs(ox) / s); for (let j = 0; j < hh; j++) set(fx + ox, fy - j, j > hh * .7 ? 'p' : j > hh * .35 ? 'o' : 'n'); }
    for (let k = 0; k < 6; k++) { const p = K.frac(t * .25 + k / 6), y = fy - s - p * 30, x = fx + Math.sin(t + k * 2) * 3 + p * 8; K.ell(F, Math.round(x), Math.round(y), Math.round(1 + p * 3), Math.round(1 + p * 2), p > .6 ? '3' : '2'); }
  }
}
function water(t) { for (const [wx, wy, ww, wh] of X.meta.water) for (let i = 0; i < ww * wh / 50; i++) { const x = wx + ((i * 97 + Math.floor(t * 8) * (1 + i % 3)) % ww), y = wy + ((i * 53) % wh); if (Math.sin(t * 2 + i) > .2) { set(x, y, 'V'); set(x + 1, y, 'V'); if (i % 3 === 0) set(x + 2, y, 'U'); } } }
function screens(t) { for (const [x, y, w, h, kind] of X.meta.screens) { if (kind === 'tv') { const fr = Math.floor(t * 6); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, K.hash(i + j * w, fr, 3) > .6 ? 'V' : (j & 1 ? 'R' : 'T')); } } }

X.render = function (t) {
  if (!X.cur) return;
  frame.set(X.base);
  clouds(t); birds(t);
  for (const v of X.meta.vines) vine(v, t);
  for (const g of X.meta.tufts) tuft(g, t);
  water(t); screens(t); leds(t);
  if (X.cur.dyn) X.cur.dyn(F, t, G.world.dmg, X);
  G.world.drawPeople(t);
  fires(t); motes(t);
  if (X.cur.fg) X.cur.fg(F, t, G.world.dmg, X);
  G.world.drawOverlay(F, t);
};
X.F = F; X.set = set; X.frame = frame;
X.tick = function () {
  if (!X.cur) return;
  const ms = performance.now();
  if (ms - X.last < 1000 / FPS) return;
  X.last = ms; X.remap(); X.render(X.now()); blit();
};
window.addEventListener('resize', () => { X.layout(); });
return X;
})();
