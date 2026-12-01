/* pixel runtime — same architecture as room-bg.js:
   indexed base/frame/shown buffers, every logical pixel painted as a solid B x B block (B integer),
   full repaint merges runs of equal colour, blit() repaints only changed blocks, a 10 FPS loop copies
   base -> frame and runs small animation programs through set(), and lighting is css glow divs on top.
   extras for the game: palette remap for sky stage / time of day, quantised sprites for people. */
G.PX = (() => {
'use strict';
const K = PXK, W = K.W, H = K.H, FPS = 10, MAXPX = 2600;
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
    if (K.EMIT.has(k)) return hex(mixc(c, c.map((v, j) => v * m[j]), .2));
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
  K.setSkyH(v.hy || 180);
  v.build(S, d, meta);
  // fires must sit on something solid, and a few big ones read better than a swarm
  meta.fires = meta.fires.filter(([x, y]) => { const k = S.key(x, y + 2); return k && !'stuvwSW'.includes(k); }).sort((a, b) => b[1] - a[1]).slice(0, 7);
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
  if (cv.width !== W * X.B) X.layout();
  X.palKey = ''; X.remap(true); X.render(X.now());
};
X.rebuild = function () { if (X.cur) { cache.forEach((_, k) => { if (k.startsWith(X.cur.id + '|')) cache.delete(k); }); X.start(X.cur); } };
X.now = () => (performance.now() - X.t0) / 1000 + 20;

/* ---------------- people (native resolution, same ramps) ---------------- */
const QKEYS = K.KEYS.filter(k => !'stuvwSWG'.includes(k));
function nearest(r, g, b) { let best = 0, bd = 1e9; for (const k of QKEYS) { const c = BASE_RGB[K.IDX[k]], dd = (c[0] - r) ** 2 * .3 + (c[1] - g) ** 2 * .59 + (c[2] - b) ** 2 * .11; if (dd < bd) { bd = dd; best = K.IDX[k]; } } return best; }
X.quantizeCanvas = function (cvs) { const c2 = cvs.getContext('2d'), id = c2.getImageData(0, 0, cvs.width, cvs.height), d = id.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 0) { const c = BASE_RGB[nearest(d[i], d[i + 1], d[i + 2])]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; } c2.putImageData(id, 0, 0); return cvs; };
X.figure = (L, x, gy, h, dir, pose, f) => { PXP.figure(F, L, x, gy, h, pose, dir, f); const hh = L.small ? h * .8 : h; return [x - R(hh * .2), gy - R(hh * (pose === 'sit' ? .74 : 1)), R(hh * .4), R(hh * (pose === 'sit' ? .74 : 1))]; };
X.cat = (x, gy, k, t) => PXP.cat(F, x, gy, k, t);
const R = Math.round;
/* ---------------- animation programs (all through set / sky-masked set) ---------------- */
const skyPut = (x, y, ch) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; if (SKYSET.has(X.base[i])) frame[i] = K.IDX[ch]; };
const SKYS = { put: skyPut, w: W, h: H, get: F.get, key: F.key };
function clouds(t) {
  if (G.story.skyIndex() >= 7 || !X.cur.sky) return;
  for (let c = 0; c < 7; c++) {
    const y = R(10 + (c * 23) % Math.max(20, (X.cur.hy || 180) - 90)), x = R(K.frac(K.hash(c, 1, 3) + t * (.002 + c * .0006)) * 820 - 90), w = R(44 + K.hash(c, 2, 3) * 60);
    for (let b = 0; b < 5; b++) { const bx = x + R((b - 2) * w * .17), by = y - (b === 2 ? 6 : b & 1 ? 3 : 0), r = R(w * (.15 + K.hash(c, 10 + b, 3) * .06)); K.ell(SKYS, bx, by, r, R(r * .62), 'S'); K.ell(SKYS, bx - 1, by - 2, r - 2, R(r * .48), 'W'); }
    K.rect(SKYS, x - R(w * .46), y + 4, R(w * .92), 3, 'S');
  }
}
function birds(t) {
  if (!X.cur.sky || G.story.skyIndex() >= 6) return;
  const crow = G.story.skyIndex() >= 2;
  for (let b = 0; b < 5; b++) { const p = K.frac(t * .02 + b * .19), x = p * 760 - 60, y = 30 + b * 9 + Math.sin(t * .7 + b) * 4, up = Math.sin(t * 9 + b) > 0, ch = crow ? '0' : '3'; skyPut(x, y, ch); skyPut(x + 1, y, ch); skyPut(x - 1, y + (up ? -1 : 1), ch); skyPut(x + 2, y + (up ? -1 : 1), ch); skyPut(x - 2, y + (up ? -2 : 1), ch); skyPut(x + 3, y + (up ? -2 : 1), ch); }
}
function tuft(g, t) { const [x, y, h, lean, ph, d] = g, ks = d >= 3 ? ['2', '3', '4'] : d >= 2 ? ['5', '6', '7'] : ['d', 'e', 'F']; for (let b = 0; b < 3; b++) { const hh = h - (b === 1 ? 0 : 2), sw = (b - 1) * .6 + lean * .5 + Math.sin(t * .9 + ph + b * .7) * .9; for (let j = 0; j < hh; j++) { const s = j / Math.max(1, hh - 1); set(x + b * 2 - 2 + Math.round(sw * s * s * hh * .25), y - j, s > .75 ? ks[2] : s > .35 ? ks[1] : ks[0]); } } }
function vine(v, t) {
  const [x, y, len, amp, ph, gap] = v, sway = Math.sin(t * .55 + ph) * amp + Math.sin(t * 1.3 + ph * 2) * amp * .3; let px = x;
  for (let j = 0; j <= len; j++) { const s = j / len, X2 = Math.round(x + sway * Math.pow(s, 1.5)), Y = y + j; if (Math.abs(X2 - px) > 1) set((X2 + px) >> 1, Y, 'b'); set(X2, Y, j === len ? 'e' : 'c'); px = X2; if (j >= 1 && j % gap === 0) { const side = ((j / gap) & 1) ? 1 : -1; set(X2 + side, Y, 'd'); set(X2 + side * 2, Y, 'e'); set(X2 + side, Y + 1, 'c'); if (K.hash(j, x, y) > .5) { set(X2 + side * 2, Y - 1, 'f'); set(X2 + side * 3, Y, 'd'); } } }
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
    const fr = Math.floor(t * 10);
    for (let q = 0; q < 3; q++) { // three licking tongues
      const cx = fx + (q - 1) * s * .55 + Math.sin(t * 3 + q * 2) * 1.5, tw = s * (q === 1 ? .9 : .6), th = s * (q === 1 ? 2.2 : 1.5) * (.8 + Math.sin(t * 7 + q * 5 + fx) * .2);
      for (let j = 0; j < th; j++) { const k = j / th, w = R(tw * (1 - k * k) * (1 + Math.sin(t * 9 + j * .7 + q) * .15)), sway = R(Math.sin(t * 5 + j * .3 + q) * k * 2); for (let i = -w; i <= w; i++) { const e = Math.abs(i) / (w + 1); set(cx + i + sway, fy - j, k > .7 || e > .75 ? (k > .85 ? 'n' : 'p') : k > .4 ? 'P' : 'O'); } }
    }
    for (let i = -s; i <= s; i++) set(fx + i, fy + 1, 'm');
    for (let k = 0; k < 8; k++) { const p = K.frac(t * .2 + k / 8), y = fy - s * 1.6 - p * 60, x = fx + Math.sin(t * .8 + k * 2) * 4 + p * 16; const rx = R(2 + p * 7), ry = R(2 + p * 5), c = p > .55 ? '4' : '2'; for (let yy = -ry; yy <= ry; yy++) { const ww = R(rx * Math.sqrt(1 - yy * yy / (ry * ry || 1))); for (let xx = -ww; xx < ww; xx++) if (p < .35 || K.bay(x + xx, y + yy) < 1.1 - p) set(x + xx, y + yy, yy < -ry * .4 && xx < 0 ? K.LT[c] : c); } }
    for (let k = 0; k < 3; k++) { const p = K.frac(t * .6 + k / 3); set(fx + Math.sin(t * 3 + k) * s, fy - s * 2 - p * 30, p < .5 ? 'P' : 'p'); }
  }
}
function water(t) { for (const [wx, wy, ww, wh] of X.meta.water) for (let i = 0; i < ww * wh / 70; i++) { const x = wx + ((i * 97 + Math.floor(t * 6) * (1 + i % 3)) % ww), y = wy + ((i * 53) % wh); if (Math.sin(t * 2 + i) > .3) { const k = F.key(x, y), l = k ? K.LT[k] : 'I'; set(x, y, l); set(x + 1, y, l); set(x + 2, y, l); } } }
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
X.layout();
return X;
})();
