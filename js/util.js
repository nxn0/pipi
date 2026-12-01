// Small math / color / random helpers.
G.U = (() => {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s |= 0; s = s + 0x6D2B79F5 | 0;
      let t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  const h2r = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const r2h = (r, g, b) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = h2r(a), B = h2r(b); return r2h(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)); };
  const shade = (c, f) => { const A = h2r(c); return f >= 0 ? r2h(A[0] + (255 - A[0]) * f, A[1] + (255 - A[1]) * f, A[2] + (255 - A[2]) * f) : r2h(A[0] * (1 + f), A[1] * (1 + f), A[2] * (1 + f)); };
  const mixRGB = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const rgba = (c, a) => { const A = Array.isArray(c) ? c : h2r(c); return `rgba(${A[0] | 0},${A[1] | 0},${A[2] | 0},${a})`; };
  const fmtTime = m => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mm = Math.floor(m % 60); return String(h).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); };
  const fmtCd = m => { if (m < 0) m = 0; const s = Math.floor(m * 60); const h = Math.floor(s / 3600), mm = Math.floor(s / 60) % 60, ss = s % 60; return [h, mm, ss].map(v => String(v).padStart(2, '0')).join(':'); };
  const dist = (a, b, c, d) => Math.hypot(c - a, d - b);
  const pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length)];
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const el = id => document.getElementById(id);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  return { clamp, lerp, smooth, rng, hash, h2r, r2h, mix, shade, mixRGB, rgba, fmtTime, fmtCd, dist, pick, overlap, el, wait };
})();
