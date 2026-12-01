// Prop library: furniture, buildings, nature, vehicles. Each def draws into a cached sprite.
// def: {w,h, draw(c,w,h,v,d,f), col:[x,y,w,h] (collision rel.), base (sort y rel.), flat, fg, dyn, frames, light(p,v,d)}
G.P = (() => {
  const A = G.A, U = G.U, r = A.r, box = A.box, p = A.p;
  const D = {};
  const wood = '#a8724a', woodD = '#7a4e30', woodL = '#c99466';

  // ====================== INTERIOR ======================
  D.bed = {
    w: 26, h: 40, col: [0, 6, 26, 32],
    draw(c, w, h, v = {}, d) {
      const q = v.quilt || '#e88aa8', made = v.state !== 'unmade';
      A.shadow(c, 13, 37, 13, 3);
      box(c, 0, 0, 26, 12, woodL, woodD, U.shade(woodL, .2)); r(c, 2, 2, 22, 2, U.shade(woodL, .3)); // headboard
      box(c, 1, 10, 24, 26, '#f4f0ea', '#9a8a7a'); // mattress
      // pillow
      box(c, 4, 11, 18, 7, '#ffffff', '#b8b0a8', '#ffffff', '#e0d8d0');
      if (made) {
        box(c, 1, 18, 24, 18, q, U.shade(q, -.35), U.shade(q, .2), U.shade(q, -.15));
        r(c, 1, 18, 24, 3, '#fff8f4'); r(c, 1, 21, 24, 1, U.shade(q, -.2));
        for (let i = 4; i < 24; i += 6) for (let j = 25; j < 34; j += 5) p(c, i, j, U.shade(q, .35));
      } else {
        // rumpled quilt pushed down
        c.fillStyle = U.shade(q, -.35);
        box(c, 1, 22, 24, 14, q, U.shade(q, -.35), U.shade(q, .2));
        r(c, 3, 24, 7, 2, U.shade(q, -.15)); r(c, 12, 27, 9, 2, U.shade(q, -.15)); r(c, 6, 30, 12, 1, U.shade(q, .25));
        r(c, 18, 20, 6, 4, q); r(c, 2, 19, 5, 3, '#ece6de');
      }
      r(c, 0, 36, 2, 4, woodD); r(c, 24, 36, 2, 4, woodD);
      if (d >= 2) { const rng = U.rng(9); A.dither(c, 0, 10, 26, 28, 'rgba(90,80,70,.5)', .15, rng); }
    }
  };
  D.bedDouble = {
    w: 38, h: 42, col: [0, 6, 38, 34],
    draw(c, w, h, v = {}, d) {
      const q = v.quilt || '#8aa0c8';
      A.shadow(c, 19, 39, 19, 3);
      box(c, 0, 0, 38, 12, '#8a5a3a', '#5a3a24', '#a87a52'); r(c, 3, 3, 32, 1, '#b88a62');
      box(c, 1, 10, 36, 28, '#f4f0ea', '#9a8a7a');
      box(c, 3, 11, 15, 7, '#fff', '#b8b0a8', '#fff', '#e0d8d0'); box(c, 20, 11, 15, 7, '#fff', '#b8b0a8', '#fff', '#e0d8d0');
      box(c, 1, 18, 36, 20, q, U.shade(q, -.35), U.shade(q, .2), U.shade(q, -.15)); r(c, 1, 18, 36, 3, '#f8f4ee');
      for (let i = 4; i < 36; i += 8) r(c, i, 24, 4, 1, U.shade(q, .2));
      if (v.state === 'unmade') { r(c, 6, 26, 14, 3, U.shade(q, -.2)); r(c, 22, 30, 10, 2, U.shade(q, -.2)); }
      r(c, 0, 38, 2, 4, '#5a3a24'); r(c, 36, 38, 2, 4, '#5a3a24');
      if (d >= 2) A.dither(c, 0, 8, 38, 30, 'rgba(90,80,70,.55)', .2, U.rng(4));
    }
  };
  D.desk = {
    w: 30, h: 26, col: [0, 8, 30, 16],
    draw(c, w, h, v = {}, d) {
      A.shadow(c, 15, 24, 15, 2);
      box(c, 0, 6, 30, 8, woodL, woodD, U.shade(woodL, .25)); // top
      r(c, 1, 14, 28, 9, wood); r(c, 1, 14, 28, 1, woodD); box(c, 18, 15, 10, 4, U.shade(wood, .05), woodD, woodL); r(c, 22, 16, 2, 1, '#e8c860');
      box(c, 18, 19, 10, 4, U.shade(wood, .05), woodD, woodL); r(c, 22, 20, 2, 1, '#e8c860');
      r(c, 1, 23, 2, 3, woodD); r(c, 27, 23, 2, 3, woodD);
      // lamp
      r(c, 3, 5, 5, 2, '#444'); r(c, 5, 0, 1, 6, '#555'); box(c, 2, -1 + 1, 7, 4, '#ffd88a', '#a07020', '#fff0c0');
      // books + items
      const books = ['#c84848', '#4870c8', '#48a868', '#e0b040'];
      books.forEach((b, i) => { r(c, 22 + i * 2, 1, 2, 6, b); r(c, 22 + i * 2, 1, 2, 1, U.shade(b, .3)); });
      if (v.papers) { r(c, 10, 7, 9, 6, '#fafafa'); r(c, 11, 8, 6, 1, '#88a'); r(c, 11, 10, 7, 1, '#88a'); r(c, 15, 9, 3, 3, '#3060c0'); }
      else { r(c, 11, 8, 8, 5, '#3a3a48'); r(c, 12, 9, 6, 3, '#6a8ab0'); }
      if (v.bag) { box(c, 12, 2, 8, 6, '#2a3a6a', '#141c34', '#3a4a8a'); r(c, 14, 1, 4, 1, '#141c34'); }
    }
  };
  D.chair = {
    w: 12, h: 18, col: [1, 12, 10, 5],
    draw(c, w, h, v = {}) {
      const cl = v.col || wood; A.shadow(c, 6, 16, 6, 2);
      if (v.back !== false) { box(c, 1, 0, 10, 9, cl, U.shade(cl, -.35), U.shade(cl, .2)); r(c, 3, 3, 6, 1, U.shade(cl, -.15)); }
      box(c, 0, 8, 12, 5, U.shade(cl, .15), U.shade(cl, -.35), U.shade(cl, .3)); r(c, 1, 13, 2, 5, U.shade(cl, -.3)); r(c, 9, 13, 2, 5, U.shade(cl, -.3));
    }
  };
  D.wardrobe = {
    w: 26, h: 40, col: [0, 26, 26, 12],
    draw(c, w, h, v = {}, d) {
      const cl = v.col || '#c8a07a'; A.shadow(c, 13, 38, 13, 2);
      box(c, 0, 0, 26, 38, cl, U.shade(cl, -.4), U.shade(cl, .2), U.shade(cl, -.2)); r(c, 0, 0, 26, 3, U.shade(cl, -.15));
      r(c, 13, 4, 1, 32, U.shade(cl, -.35));
      box(c, 3, 5, 8, 14, U.shade(cl, .05), U.shade(cl, -.2), U.shade(cl, .15)); box(c, 15, 5, 8, 14, U.shade(cl, .05), U.shade(cl, -.2), U.shade(cl, .15));
      r(c, 11, 18, 1, 3, '#e8c860'); r(c, 15, 18, 1, 3, '#e8c860');
      box(c, 2, 30, 22, 6, U.shade(cl, -.05), U.shade(cl, -.3), U.shade(cl, .1)); r(c, 12, 32, 3, 1, '#e8c860');
      if (v.open) { r(c, 14, 4, 11, 26, '#2e2430'); r(c, 15, 6, 9, 1, '#888'); r(c, 16, 7, 3, 12, '#28305a'); r(c, 20, 7, 3, 10, '#f4f4f4'); }
    }
  };
  D.bookshelf = {
    w: 24, h: 36, col: [0, 24, 24, 10],
    draw(c, w, h, v = {}, d) {
      A.shadow(c, 12, 34, 12, 2);
      box(c, 0, 0, 24, 34, wood, woodD, woodL); const rng = U.rng(v.seed || 5);
      for (let s = 0; s < 4; s++) {
        const y = 3 + s * 8; r(c, 2, y, 20, 6, '#3a2418');
        let x = 2; while (x < 21) { const bw = 1 + (rng() * 3 | 0), bh = 4 + (rng() * 2 | 0); const col = U.pick(['#c84848', '#4870c8', '#48a868', '#e0b040', '#8848a8', '#e8e0d0', '#d07838'], rng); if (d >= 3 && rng() < .4) { x += bw; continue; } r(c, x, y + 6 - bh, bw, bh, col); r(c, x, y + 6 - bh, bw, 1, U.shade(col, .3)); x += bw; }
        r(c, 1, y + 6, 22, 2, woodL);
      }
      if (d >= 3) { const rng2 = U.rng(3); for (let i = 0; i < 6; i++) r(c, rng2() * 22, 30 + rng2() * 4, 3, 2, U.pick(['#c84848', '#4870c8', '#e0b040'], rng2)); }
    }
  };
  D.nightstand = {
    w: 12, h: 18, col: [0, 8, 12, 8],
    draw(c) { A.shadow(c, 6, 16, 6, 2); box(c, 0, 6, 12, 10, wood, woodD, woodL); r(c, 5, 10, 2, 1, '#e8c860'); r(c, 3, 3, 6, 3, '#f0e0c0'); box(c, 2, 0, 8, 4, '#ffe0a0', '#b08040', '#fff4d0'); r(c, 5, 4, 2, 2, '#666'); },
    light: (P) => [{ x: P.x + 6, y: P.y + 2, r: 34, col: '#ffcf8a', a: .8, bloom: 6, night: true }]
  };
  D.lampFloor = {
    w: 10, h: 30, col: [2, 26, 6, 3],
    draw(c) { A.shadow(c, 5, 29, 4, 1); r(c, 2, 27, 6, 2, '#444'); r(c, 4, 8, 2, 20, '#555'); box(c, 0, 0, 10, 9, '#f8e6c0', '#b08a50', '#fff8e0'); },
    light: (P) => [{ x: P.x + 5, y: P.y + 6, r: 46, col: '#ffcf8a', a: .85, bloom: 8, night: true }]
  };
  D.plant = {
    w: 12, h: 20, col: [2, 15, 8, 4],
    draw(c, w, h, v = {}, d) {
      A.shadow(c, 6, 19, 5, 1.5); r(c, 5, 6, 2, 8, '#3a6a3a'); box(c, 2, 13, 8, 7, '#c86a4a', '#7a3a2a', '#e08a68');
      const lv = d >= 3 ? '#6a5a3a' : '#3a8a4a';
      [[6, 2, 3], [3, 6, 3], [9, 6, 3], [5, 9, 3], [8, 10, 2]].forEach(([x, y, s]) => { A.ell(c, x, y, s, s - 1, U.shade(lv, -.2)); A.ell(c, x, y - 1, s - 1, s - 2, lv); p(c, x - 1, y - 2, U.shade(lv, .3)); });
    }
  };
  D.rug = { flat: true, w: 40, h: 26, draw(c, w, h, v = {}) { A.carpet(c, 0, 0, w, h, v.col || '#c86a7a', v.border || '#7a3a4a', 3); } };
  D.poster = { flat: true, w: 14, h: 18, draw(c, w, h, v = {}) { box(c, 0, 0, 14, 18, v.bg || '#fdf3d8', '#444'); r(c, 2, 2, 10, 9, v.col || '#6ab0e0'); A.ell(c, 7, 8, 3, 3, '#ffe070'); r(c, 2, 9, 10, 2, '#5aa65a'); r(c, 3, 13, 8, 1, '#666'); r(c, 3, 15, 6, 1, '#999'); } };
  D.drawing = { flat: true, w: 10, h: 9, draw(c, w, h, v = {}) { r(c, 0, 0, 10, 9, '#fffef4'); r(c, 0, 8, 10, 1, '#ccc'); A.ell(c, 3, 3, 2, 2, '#ffd040'); r(c, 1, 6, 8, 1, '#4ab04a'); r(c, 6, 3, 2, 3, v.col || '#ff7aa8'); p(c, 6, 2, '#333'); } };
  D.photo = { flat: true, w: 10, h: 8, draw(c, w, h, v = {}) { box(c, 0, 0, 10, 8, '#f8f4e8', '#6a4a30'); r(c, 2, 2, 6, 4, '#9ad0f0'); r(c, 2, 5, 6, 1, '#6ab06a'); p(c, 3, 4, '#5a3a2a'); p(c, 5, 4, '#2a2a2a'); p(c, 6, 4, '#3a2a1a'); p(c, 4, 4, '#2a2a2a'); } };
  D.clock = { flat: true, w: 10, h: 10, draw(c) { A.ell(c, 5, 5, 5, 5, '#5a4030'); A.ell(c, 5, 5, 4, 4, '#fbf6ea'); r(c, 5, 2, 1, 4, '#333'); r(c, 5, 5, 3, 1, '#333'); } };
  D.shelfWall = { flat: true, w: 22, h: 10, draw(c) { r(c, 0, 7, 22, 2, woodL); r(c, 0, 9, 22, 1, woodD); r(c, 2, 2, 3, 5, '#e05a5a'); r(c, 6, 3, 3, 4, '#5a8ae0'); A.ell(c, 14, 5, 2, 2, '#f8d0e0'); p(c, 13, 4, '#333'); p(c, 15, 4, '#333'); r(c, 18, 1, 2, 6, '#7ac07a'); } };
  D.mirror = { flat: true, w: 12, h: 14, draw(c) { box(c, 0, 0, 12, 14, '#cfe8f4', '#8a7a6a', '#ffffff'); A.line(c, 3, 10, 8, 3, '#ffffff'); } };
  D.calendar = { flat: true, w: 10, h: 12, draw(c) { r(c, 0, 0, 10, 12, '#fff'); r(c, 0, 0, 10, 3, '#e05050'); for (let j = 4; j < 11; j += 2) for (let i = 1; i < 9; i += 2) p(c, i, j, '#999'); p(c, 5, 6, '#e05050'); } };
  D.blackboard = { flat: true, w: 96, h: 30, draw(c, w, h, v = {}) { box(c, 0, 0, w, 26, '#2e5a44', '#6a4a30', '#3e6a54'); r(c, 0, 25, w, 3, '#8a6a48'); const rng = U.rng(4); for (let i = 0; i < 5; i++) r(c, 6 + rng() * 40, 5 + i * 4, 12 + rng() * 30, 1, 'rgba(240,240,230,.7)'); r(c, 70, 6, 16, 10, 'rgba(240,240,230,.35)'); A.line(c, 72, 15, 84, 7, '#f0f0e0'); r(c, 10, 26, 4, 1, '#fff'); r(c, 20, 26, 3, 1, '#f8e070'); if (v.msg) { r(c, 10, 18, 60, 1, '#f0a0a0'); } } };
  D.notice = { flat: true, w: 30, h: 20, draw(c) { box(c, 0, 0, 30, 20, '#c89a68', '#6a4a30'); const cols = ['#fff', '#ffe890', '#a8e0ff', '#ffc0d0']; for (let i = 0; i < 6; i++) { const x = 2 + (i % 3) * 9, y = 2 + (i / 3 | 0) * 9; r(c, x, y, 7, 7, cols[i % 4]); r(c, x + 1, y + 2, 5, 1, '#999'); p(c, x + 3, y, '#e04040'); } } };
  D.iwin = { // interior window on back wall, dynamic sky
    dyn: true, flat: true, w: 22, h: 20,
    draw(c, w, h, v = {}, d) {
      const s = G.env.skyCols();
      r(c, 0, 0, w, h, '#f4efe6'); r(c, 0, h - 1, w, 1, '#a89e8c');
      const g = c.createLinearGradient(0, 2, 0, h - 3); g.addColorStop(0, s.top); g.addColorStop(1, s.hor); c.fillStyle = g; c.fillRect(2, 2, w - 4, h - 5);
      // distant roofs / trees
      if (!v.noView) { r(c, 2, h - 8, w - 4, 5, U.mix(s.hor, '#3a5a3a', .55)); r(c, 4, h - 10, 5, 3, U.mix(s.hor, '#6a3a3a', .5)); r(c, 13, h - 11, 6, 4, U.mix(s.hor, '#3a4a6a', .5)); }
      if (d >= 2) { r(c, 2, 2, w - 4, h - 5, 'rgba(20,10,10,.25)'); A.line(c, 3, 3, w - 6, h - 6, '#ddd'); A.line(c, w - 4, 3, 6, h - 5, '#ccc'); }
      r(c, (w / 2 | 0), 2, 1, h - 5, '#f4efe6'); r(c, 2, (h / 2 | 0), w - 4, 1, '#f4efe6');
      const cur = v.curtain || '#e8b0c0'; r(c, 0, 0, 4, h + 2, cur); r(c, w - 4, 0, 4, h + 2, cur); r(c, 1, 0, 1, h + 2, U.shade(cur, -.2)); r(c, w - 2, 0, 1, h + 2, U.shade(cur, -.2));
      r(c, -2, -2, w + 4, 2, '#8a6a48');
    },
    light: (P, v) => [{ x: P.x + 11, y: P.y + 40, r: 40, col: '#fff4d8', a: .5, day: true, rect: [30, 46] }]
  };
  D.sink = {
    w: 18, h: 26, col: [0, 14, 18, 10],
    draw(c) { box(c, 2, 0, 14, 12, '#d8eef8', '#7a8a96', '#ffffff'); A.line(c, 5, 9, 12, 2, '#fff'); A.shadow(c, 9, 25, 8, 1.5); box(c, 0, 12, 18, 12, '#f6f6f2', '#9aa0a4', '#ffffff'); A.ell(c, 9, 15, 5, 2, '#c8d4dc'); r(c, 8, 12, 2, 2, '#b0b8c0'); r(c, 3, 19, 12, 4, '#e6e6e0'); r(c, 13, 10, 2, 3, '#58b0e8'); r(c, 3, 10, 2, 3, '#f080a0'); }
  };
  D.toilet = { w: 12, h: 18, col: [1, 6, 10, 10], draw(c) { A.shadow(c, 6, 17, 6, 1.5); box(c, 1, 0, 10, 7, '#f6f6f2', '#9aa0a4', '#fff'); A.ell(c, 6, 11, 5, 5, '#9aa0a4'); A.ell(c, 6, 11, 4, 4, '#f6f6f2'); A.ell(c, 6, 11, 2, 2, '#d0dce4'); } };
  D.tub = { w: 40, h: 22, col: [0, 2, 40, 18], draw(c) { A.shadow(c, 20, 21, 20, 2); box(c, 0, 0, 40, 20, '#f6f6f2', '#9aa0a4', '#ffffff', '#d8dcd8'); box(c, 3, 3, 34, 12, '#cfe6f2', '#a8b8c4'); r(c, 5, 5, 20, 1, '#eef8ff'); r(c, 34, 1, 3, 2, '#b0b8c0'); } };
  D.washer = { w: 16, h: 20, col: [0, 6, 16, 12], draw(c) { A.shadow(c, 8, 19, 8, 1.5); box(c, 0, 2, 16, 17, '#eef0f0', '#8a9298', '#fff'); r(c, 1, 3, 14, 3, '#d0d6da'); A.ell(c, 8, 12, 5, 5, '#8a9298'); A.ell(c, 8, 12, 4, 4, '#3a5a7a'); r(c, 6, 10, 3, 1, '#8ab0d0'); p(c, 12, 4, '#4ad04a'); } };
  D.towel = { flat: true, w: 12, h: 12, draw(c, w, h, v = {}) { r(c, 0, 0, 12, 1, '#999'); r(c, 1, 1, 10, 10, v.col || '#ffb0c8'); r(c, 1, 9, 10, 1, '#fff'); } };
  D.diningTable = {
    w: 44, h: 26, col: [1, 4, 42, 16],
    draw(c, w, h, v = {}, d) {
      A.shadow(c, 22, 24, 22, 3);
      box(c, 0, 0, 44, 16, '#c99466', '#7a4e30', '#e0b080'); r(c, 1, 16, 42, 4, '#9a6a44'); r(c, 2, 20, 3, 6, '#7a4e30'); r(c, 39, 20, 3, 6, '#7a4e30');
      r(c, 6, 2, 32, 12, '#f6f2ea'); r(c, 6, 13, 32, 1, '#d8d0c4'); // tablecloth runner
      if (v.food) {
        const plate = (x, y) => { A.ell(c, x, y, 4, 3, '#ffffff'); A.ell(c, x, y, 3, 2, '#f0e8d8'); };
        plate(12, 6); plate(32, 6); plate(22, 10);
        r(c, 10, 5, 4, 2, '#f8e070'); r(c, 31, 5, 3, 2, '#e8a050'); A.ell(c, 22, 9, 2, 1, '#c84838');
        r(c, 20, 3, 4, 3, '#a85030'); r(c, 18, 4, 1, 1, '#fff');
      } else if (v.empty) { } else { A.ell(c, 22, 7, 4, 3, '#ffffff'); r(c, 21, 5, 2, 2, '#e8a0c0'); r(c, 22, 3, 1, 3, '#3a8a3a'); }
    }
  };
  D.counter = {
    w: 56, h: 30, col: [0, 6, 56, 20],
    draw(c, w, h, v = {}, d) {
      // backsplash
      A.tiles(c, 0, 0, 56, 8, '#f0f4f4', '#d8e4e4', 4);
      box(c, 0, 8, 56, 8, '#e8e4dc', '#8a8a80', '#fff'); // top
      r(c, 0, 16, 56, 12, '#9a7a5a'); for (let i = 0; i < 56; i += 14) { box(c, i + 1, 17, 12, 10, '#b08a64', '#6a4e34', '#c8a07a'); r(c, i + 6, 21, 3, 1, '#ddd'); }
      // sink
      box(c, 6, 9, 14, 6, '#c8d4dc', '#7a8a96'); r(c, 12, 7, 2, 3, '#b0b8c0');
      // stove
      box(c, 34, 9, 18, 6, '#3a3a40', '#1a1a20'); A.ell(c, 38, 12, 2, 1, '#6a6a70'); A.ell(c, 47, 12, 2, 1, '#6a6a70');
      if (v.cooking) { r(c, 44, 8, 7, 4, '#5a5a62'); r(c, 45, 7, 5, 1, '#8a8a90'); }
      r(c, 24, 9, 6, 3, '#e8c870'); r(c, 25, 8, 4, 1, '#d8a850'); // bread board
      r(c, 0, 28, 56, 2, 'rgba(0,0,0,.25)');
    },
    light: (P, v) => v && v.cooking ? [{ x: P.x + 47, y: P.y + 12, r: 14, col: '#ff8040', a: .5, flicker: .1 }] : []
  };
  D.fridge = { w: 18, h: 36, col: [0, 24, 18, 10], draw(c, w, h, v, d) { A.shadow(c, 9, 35, 9, 2); box(c, 0, 0, 18, 34, '#eef2f2', '#8a9298', '#ffffff', '#c8d0d4'); r(c, 1, 12, 16, 1, '#8a9298'); r(c, 14, 4, 1, 6, '#b0b8c0'); r(c, 14, 15, 1, 10, '#b0b8c0'); r(c, 3, 5, 3, 3, '#ff8080'); r(c, 7, 17, 4, 5, '#ffffff'); r(c, 8, 18, 2, 1, '#888'); if (d >= 3) A.crack(c, 4, 2, 20, U.rng(2)); } };
  D.sofa = {
    w: 44, h: 26, col: [0, 8, 44, 16],
    draw(c, w, h, v = {}, d) {
      const cl = v.col || '#5a7aa8'; A.shadow(c, 22, 24, 22, 3);
      box(c, 0, 0, 44, 12, cl, U.shade(cl, -.4), U.shade(cl, .2)); // back
      box(c, 0, 8, 6, 16, U.shade(cl, -.05), U.shade(cl, -.4), U.shade(cl, .15)); box(c, 38, 8, 6, 16, U.shade(cl, -.05), U.shade(cl, -.4), U.shade(cl, .15));
      box(c, 5, 10, 17, 10, U.shade(cl, .1), U.shade(cl, -.35), U.shade(cl, .25)); box(c, 22, 10, 17, 10, U.shade(cl, .1), U.shade(cl, -.35), U.shade(cl, .25));
      r(c, 5, 20, 34, 3, U.shade(cl, -.25)); box(c, 8, 3, 7, 6, '#f0c860', '#a08030', '#ffe090');
      if (d >= 3) A.dither(c, 0, 0, 44, 24, 'rgba(120,110,100,.6)', .18, U.rng(7));
    }
  };
  D.tv = {
    w: 34, h: 28, col: [0, 16, 34, 10],
    draw(c, w, h, v = {}, d) {
      A.shadow(c, 17, 27, 17, 2); box(c, 0, 16, 34, 10, '#6a4a34', '#3a2418', '#8a6a4a'); r(c, 4, 19, 8, 4, '#2a1a10'); r(c, 22, 19, 8, 4, '#2a1a10');
      box(c, 3, 0, 28, 16, '#1a1a22', '#0a0a10'); r(c, 15, 15, 4, 2, '#2a2a30');
      if (d >= 3) { r(c, 5, 2, 24, 12, '#0e0e12'); A.line(c, 6, 3, 20, 12, '#5a5a6a'); A.line(c, 14, 3, 26, 10, '#4a4a5a'); }
      else if (v.on) { r(c, 5, 2, 24, 12, '#6ac0f0'); r(c, 5, 10, 24, 4, '#5aa060'); A.ell(c, 24, 5, 2, 2, '#fff070'); }
      else { r(c, 5, 2, 24, 12, '#22262e'); r(c, 6, 3, 6, 1, '#3a3e48'); }
    },
    light: (P, v) => v && v.on ? [{ x: P.x + 17, y: P.y + 14, r: 26, col: '#9ad0ff', a: .5, flicker: .15 }] : []
  };
  D.coffeeTable = { w: 22, h: 14, col: [0, 2, 22, 10], draw(c) { A.shadow(c, 11, 13, 11, 2); box(c, 0, 0, 22, 9, woodL, woodD, U.shade(woodL, .2)); r(c, 1, 9, 2, 4, woodD); r(c, 19, 9, 2, 4, woodD); r(c, 4, 2, 6, 4, '#f8f4ea'); r(c, 14, 3, 3, 3, '#e05a5a'); } };
  D.shoeRack = { w: 18, h: 12, col: [0, 2, 18, 10], draw(c, w, h, v = {}) { box(c, 0, 0, 18, 11, woodL, woodD); r(c, 1, 5, 16, 1, woodD); r(c, 2, 2, 4, 2, '#2a2a2a'); r(c, 8, 2, 3, 2, '#e05050'); r(c, 12, 2, 4, 2, '#f0f0f0'); if (!v.noShoes) { r(c, 2, 7, 4, 2, '#5a3a2a'); r(c, 9, 7, 4, 2, '#4a6ab0'); } } };
  D.dresser = { w: 26, h: 22, col: [0, 6, 26, 14], draw(c, w, h, v, d) { A.shadow(c, 13, 21, 13, 2); box(c, 0, 4, 26, 16, '#c8a07a', '#6a4a30', '#e0b890'); for (let i = 0; i < 3; i++) { r(c, 2, 8 + i * 4, 22, 1, '#8a6a48'); r(c, 12, 9 + i * 4, 3, 1, '#e8c860'); } r(c, 3, 0, 4, 5, '#d0e8f0'); r(c, 18, 1, 5, 4, '#f0c0d0'); r(c, 10, 2, 5, 3, '#fff8e0'); } };
  D.vanity = { w: 20, h: 28, col: [0, 16, 20, 10], draw(c) { A.shadow(c, 10, 27, 10, 2); A.ell(c, 10, 7, 7, 7, '#c8a07a'); A.ell(c, 10, 7, 6, 6, '#d8eef8'); A.line(c, 7, 10, 12, 3, '#fff'); box(c, 0, 14, 20, 12, '#c8a07a', '#6a4a30', '#e0b890'); r(c, 3, 13, 2, 2, '#f080a0'); r(c, 7, 12, 2, 3, '#a080e0'); r(c, 13, 13, 3, 2, '#fff'); } };
  D.toyBox = { w: 20, h: 16, col: [0, 4, 20, 12], draw(c) { A.shadow(c, 10, 15, 10, 2); box(c, 0, 4, 20, 11, '#f0a050', '#a05a20', '#ffc070'); r(c, 2, 2, 5, 4, '#ff6a8a'); A.ell(c, 12, 3, 3, 3, '#6ac0ff'); r(c, 15, 0, 3, 5, '#ffe050'); r(c, 5, 8, 10, 2, '#ffe0b0'); } };
  D.plush = { w: 12, h: 12, col: [2, 6, 8, 5], draw(c, w, h, v = {}) { const cl = v.col || '#f0d0b0'; A.shadow(c, 6, 11, 5, 1.5); A.ell(c, 6, 8, 4, 3, cl); A.ell(c, 6, 4, 4, 3, cl); A.ell(c, 3, 1, 1, 1, cl); A.ell(c, 9, 1, 1, 1, cl); p(c, 4, 4, '#222'); p(c, 8, 4, '#222'); p(c, 6, 5, '#c06060'); } };
  D.easel = { w: 14, h: 24, col: [2, 20, 10, 3], draw(c) { A.line(c, 2, 23, 7, 0, '#8a6a48'); A.line(c, 12, 23, 7, 0, '#8a6a48'); box(c, 1, 4, 12, 11, '#fffef4', '#8a6a48'); A.ell(c, 5, 8, 2, 2, '#ffd040'); r(c, 3, 11, 8, 2, '#5ab05a'); r(c, 8, 8, 3, 3, '#ff7aa8'); } };
  D.stairs = { w: 24, h: 40, col: [0, 0, 24, 30], draw(c) { for (let i = 0; i < 8; i++) { box(c, 0, i * 5, 24, 5, U.shade('#b08a64', -i * .04), '#5a4030', '#d0aa80'); } r(c, 0, 0, 2, 40, '#6a4a30'); r(c, 22, 0, 2, 40, '#6a4a30'); } };

  // school
  D.sdesk = { w: 16, h: 18, col: [1, 4, 14, 8], draw(c, w, h, v = {}, d) { A.shadow(c, 8, 17, 8, 2); box(c, 0, 0, 16, 9, '#d8b088', '#7a5a3a', '#f0c8a0'); r(c, 1, 9, 14, 3, '#9aa0a8'); r(c, 1, 12, 1, 6, '#7a8088'); r(c, 14, 12, 1, 6, '#7a8088'); if (v.book) { r(c, 3, 2, 6, 5, '#f8f8f0'); r(c, 6, 2, 1, 5, '#ccc'); } if (d >= 3 && v.tip) { c.clearRect(0, 0, 16, 18); A.shadow(c, 8, 15, 8, 2); r(c, 0, 8, 16, 7, '#d8b088'); r(c, 0, 8, 16, 1, '#7a5a3a'); r(c, 3, 3, 1, 6, '#7a8088'); r(c, 12, 4, 1, 5, '#7a8088'); } } };
  D.schair = { w: 12, h: 14, col: [1, 8, 10, 5], draw(c) { A.shadow(c, 6, 13, 5, 1.5); box(c, 1, 0, 10, 6, '#d8b088', '#7a5a3a', '#f0c8a0'); box(c, 0, 6, 12, 4, '#d8b088', '#7a5a3a', '#f0c8a0'); r(c, 1, 10, 1, 4, '#7a8088'); r(c, 10, 10, 1, 4, '#7a8088'); } };
  D.tdesk = { w: 34, h: 20, col: [0, 4, 34, 14], draw(c) { A.shadow(c, 17, 19, 17, 2); box(c, 0, 0, 34, 10, '#8a6a48', '#4a3020', '#a8885e'); r(c, 1, 10, 32, 8, '#6a4a30'); r(c, 4, 2, 8, 6, '#f8f8f0'); r(c, 22, 2, 3, 6, '#3060c0'); r(c, 26, 3, 4, 4, '#e8e070'); } };
  D.lockers = { w: 48, h: 34, col: [0, 24, 48, 10], draw(c, w, h, v, d) { for (let i = 0; i < 6; i++) { box(c, i * 8, 0, 8, 32, '#6a88b0', '#2a3a58', '#8aa8d0'); r(c, i * 8 + 2, 4, 4, 1, '#2a3a58'); r(c, i * 8 + 2, 6, 4, 1, '#2a3a58'); r(c, i * 8 + 5, 15, 1, 3, '#d0d8e0'); if (d >= 2 && i % 3 === 1) { r(c, i * 8 + 1, 1, 6, 30, '#1a1a24'); } } A.shadow(c, 24, 33, 24, 2); } };
  D.mat = { flat: true, w: 18, h: 30, draw(c, w, h, v = {}) { const cl = v.col || '#6a7aa0'; box(c, 0, 0, 18, 30, cl, U.shade(cl, -.4), U.shade(cl, .2)); r(c, 2, 2, 14, 6, '#e8e4dc'); if (v.blanket) { box(c, 1, 12, 16, 17, v.blanket, U.shade(v.blanket, -.35), U.shade(v.blanket, .2)); } } };
  D.candle = { w: 6, h: 10, col: [0, 6, 6, 3], draw(c) { r(c, 1, 3, 4, 6, '#f4ecd8'); r(c, 1, 3, 4, 1, '#fff'); r(c, 2, 1, 2, 2, '#ffd070'); p(c, 2, 0, '#fff8d0'); A.shadow(c, 3, 9, 3, 1); }, light: P => [{ x: P.x + 3, y: P.y + 2, r: 38, col: '#ffb060', a: .9, flicker: .18, bloom: 6, always: true }] };
  D.generator = { w: 22, h: 18, col: [0, 6, 22, 12], draw(c) { A.shadow(c, 11, 17, 11, 2); box(c, 0, 4, 22, 13, '#d8a030', '#7a5010', '#f0c050'); r(c, 3, 7, 10, 6, '#3a3a3a'); for (let i = 0; i < 4; i++) r(c, 4, 8 + i * 1.5, 8, 1, '#5a5a5a'); r(c, 16, 7, 3, 3, '#e04040'); r(c, 15, 0, 2, 5, '#5a5a5a'); }, light: P => [{ x: P.x + 17, y: P.y + 8, r: 10, col: '#ff6040', a: .6, always: true }] };
  D.radio = { w: 12, h: 9, col: [0, 3, 12, 5], draw(c) { box(c, 0, 2, 12, 7, '#5a4a3a', '#2a1a10', '#7a6a5a'); A.ell(c, 4, 5, 2, 2, '#2a2a2a'); r(c, 7, 4, 4, 2, '#e8d070'); r(c, 9, 0, 1, 3, '#888'); } };
  D.boxes = { w: 20, h: 18, col: [0, 6, 20, 12], draw(c) { A.shadow(c, 10, 17, 10, 2); box(c, 0, 6, 12, 11, '#c89a60', '#6a4a20', '#e0b878'); r(c, 0, 10, 12, 1, '#a07840'); box(c, 9, 0, 11, 10, '#b88a50', '#6a4a20', '#d8a870'); r(c, 14, 0, 1, 10, '#d8b080'); box(c, 10, 9, 10, 8, '#d0a468', '#6a4a20'); } };
  D.waterJug = { w: 10, h: 14, col: [1, 8, 8, 5], draw(c) { A.shadow(c, 5, 13, 5, 1.5); box(c, 1, 2, 8, 11, '#a8d8f8', '#4a7aa0', '#d8f0ff'); r(c, 3, 0, 4, 3, '#2a5aa0'); r(c, 2, 8, 6, 4, '#7ab8e8'); } };
  D.cart = { w: 26, h: 16, col: [0, 6, 26, 8], draw(c, w, h, v = {}) { A.shadow(c, 13, 15, 13, 2); box(c, 1, 3, 22, 9, '#9a7048', '#4a3018', '#b88a5a'); r(c, 2, 6, 20, 1, '#7a5030'); A.ell(c, 6, 13, 3, 3, '#2a2a2a'); A.ell(c, 18, 13, 3, 3, '#2a2a2a'); p(c, 6, 13, '#8a8a8a'); p(c, 18, 13, '#8a8a8a'); r(c, 23, 5, 3, 2, '#4a3018'); if (v.load) { A.ell(c, 12, 4, 10, 4, '#4a6ab0'); A.ell(c, 12, 3, 9, 3, '#6a8ad0'); for (let i = 5; i < 20; i += 4) p(c, i, 3, '#b8c8f0'); } } };

  // store
  D.shelf = {
    w: 30, h: 26, col: [0, 12, 30, 12],
    draw(c, w, h, v = {}, d) {
      A.shadow(c, 15, 25, 15, 2); box(c, 0, 0, 30, 24, '#d8dcde', '#6a7278', '#f4f6f6');
      const rng = U.rng(v.seed || 7); const empty = v.empty || 0;
      for (let s = 0; s < 3; s++) {
        const y = 2 + s * 7; r(c, 1, y + 6, 28, 1, '#8a9298');
        for (let x = 2; x < 28; x += 3) { if (rng() < empty) continue; const col = U.pick(['#e05a4a', '#f0c040', '#4a8ae0', '#5ac06a', '#f08ab0', '#ffffff', '#a86a3a'], rng); const hh = 3 + (rng() * 3 | 0); r(c, x, y + 6 - hh, 2, hh, col); r(c, x, y + 6 - hh, 2, 1, U.shade(col, .3)); }
      }
      if (empty > .5) { for (let i = 0; i < 4; i++) r(c, rng() * 26, 22 + rng() * 2, 3, 1, U.pick(['#e05a4a', '#f0c040', '#fff'], rng)); }
    }
  };
  D.fridgeCase = { w: 32, h: 30, col: [0, 14, 32, 14], draw(c, w, h, v = {}, d) { A.shadow(c, 16, 29, 16, 2); box(c, 0, 0, 32, 28, '#e8eef0', '#6a7278', '#fff'); r(c, 2, 2, 28, 22, v.dead ? '#2a3038' : '#bfe4f4'); const rng = U.rng(3); for (let s = 0; s < 3; s++) for (let x = 3; x < 29; x += 3) if (!v.empty || rng() < .15) { const col = U.pick(['#4aa0e0', '#e04a4a', '#f0f0f0', '#5ac06a', '#f0a030'], rng); r(c, x, 4 + s * 7, 2, 5, col); r(c, x, 4 + s * 7, 2, 1, '#fff'); } r(c, 16, 2, 1, 22, '#9aa8b0'); if (d >= 2) A.line(c, 4, 4, 14, 20, '#fff'); }, light: (P, v) => v && v.dead ? [] : [{ x: P.x + 16, y: P.y + 14, r: 24, col: '#c8f0ff', a: .5, always: true, bloom: 10 }] };
  D.register = { w: 34, h: 22, col: [0, 6, 34, 14], draw(c) { A.shadow(c, 17, 21, 17, 2); box(c, 0, 6, 34, 14, '#c8a07a', '#5a3a20', '#e0b890'); box(c, 2, 4, 30, 4, '#e8e4dc', '#8a8a80', '#fff'); box(c, 20, 0, 10, 7, '#3a3a44', '#1a1a20'); r(c, 22, 1, 6, 2, '#6ae08a'); r(c, 4, 1, 6, 4, '#f0d060'); r(c, 11, 2, 5, 3, '#e05a5a'); } };

  // ====================== EXTERIOR ======================
  const treeDraw = (pal) => (c, w, h, v = {}, d, f = 0) => {
    const burnt = d >= 3 || v.burnt, sx = [0, 1, 0, -1][f % 4];
    A.shadow(c, w / 2, h - 3, w * .38, 4, .3);
    // trunk
    const tx = w / 2 - 3; r(c, tx, h - 22, 6, 20, burnt ? '#2a2020' : '#6a4a30'); r(c, tx, h - 22, 2, 20, burnt ? '#3a2a2a' : '#8a6a48'); r(c, tx - 2, h - 4, 10, 2, burnt ? '#2a2020' : '#5a3a24');
    if (burnt) { A.line(c, w / 2, h - 20, w / 2 - 12, h - 34, '#2a2020'); A.line(c, w / 2, h - 24, w / 2 + 10, h - 38, '#2a2020'); A.line(c, w / 2 - 6, h - 30, w / 2 - 9, h - 38, '#2a2020'); A.line(c, w / 2 + 5, h - 33, w / 2 + 12, h - 32, '#241a1a'); return; }
    const leaf = d >= 2 ? U.mix(pal[1], '#8a7a3a', .5) : pal[1], dk = d >= 2 ? U.mix(pal[0], '#5a4a2a', .5) : pal[0], lt = pal[2];
    const cy = h - 30, R = w * .42;
    const blobs = [[0, 0, 1], [-.5, .2, .7], [.5, .2, .7], [-.3, -.45, .65], [.3, -.45, .65], [0, -.7, .5]];
    blobs.forEach(([bx, by, s]) => A.ell(c, w / 2 + bx * R + sx * (by < 0 ? 1 : 0), cy + by * R * .9 + 2, R * s, R * s * .8, dk));
    blobs.forEach(([bx, by, s]) => A.ell(c, w / 2 + bx * R + sx * (by < 0 ? 1 : 0), cy + by * R * .9, R * s * .9, R * s * .72, leaf));
    const rng = U.rng(w * 3 + h);
    for (let i = 0; i < R * 3; i++) { const a = rng() * 6.28, rr = rng() * R * .9; const x = w / 2 + Math.cos(a) * rr + (rr > R * .5 ? sx : 0), y = cy + Math.sin(a) * rr * .7 - 2; r(c, x, y, 2, 1, lt); if (pal[3] && rng() < .4) r(c, x + 1, y + 1, 1, 1, pal[3]); }
    for (let i = 0; i < R; i++) { const a = rng() * 6.28, rr = rng() * R; r(c, w / 2 + Math.cos(a) * rr, cy + Math.sin(a) * rr * .7 + 3, 2, 1, U.shade(dk, -.15)); }
  };
  D.tree = { w: 44, h: 56, col: [17, 50, 10, 5], frames: 4, draw: treeDraw(['#2f6e34', '#47944a', '#6cba5a']) };
  D.cherry = { w: 44, h: 56, col: [17, 50, 10, 5], frames: 4, draw: treeDraw(['#c86a8a', '#f0a0bc', '#ffd0e0', '#ffffff']) };
  D.bigtree = { w: 96, h: 104, col: [40, 92, 16, 8], frames: 4, draw: treeDraw(['#2a7a34', '#4aa84a', '#8ad46a', '#c8f080']) };
  D.pine = { w: 28, h: 48, col: [10, 42, 8, 5], frames: 1, draw(c, w, h, v, d) { A.shadow(c, 14, 45, 10, 3); r(c, 12, 36, 4, 10, '#5a3a24'); const g = d >= 3 ? '#2a2420' : '#2a6a4a'; for (let i = 0; i < 4; i++) { const y = 4 + i * 9, hw = 4 + i * 3; for (let j = 0; j < 12; j++) r(c, 14 - hw * j / 12, y + j, hw * 2 * j / 12 + 1, 1, j < 2 ? U.shade(g, .2) : g); } } };
  D.bush = { w: 20, h: 14, col: [2, 6, 16, 7], draw(c, w, h, v = {}, d) { A.shadow(c, 10, 12, 9, 2); const g = d >= 3 ? '#4a4030' : (v.col || '#3f8a44'); A.ell(c, 6, 8, 6, 5, U.shade(g, -.2)); A.ell(c, 14, 8, 6, 5, U.shade(g, -.2)); A.ell(c, 10, 6, 7, 5, g); A.ell(c, 6, 7, 5, 4, g); A.ell(c, 14, 7, 5, 4, g); const rng = U.rng(w); for (let i = 0; i < 10; i++) r(c, 3 + rng() * 14, 3 + rng() * 6, 2, 1, U.shade(g, .3)); if (v.flowers && d < 2) for (let i = 0; i < 6; i++) { const x = 3 + rng() * 14, y = 3 + rng() * 6; r(c, x, y, 2, 2, v.flowers); p(c, x, y, '#fff'); } } };
  D.hedge = { w: 32, h: 16, col: [0, 6, 32, 9], draw(c, w, h, v, d) { const g = d >= 3 ? '#4a4030' : '#3a7a40'; A.shadow(c, 16, 14, 16, 2); box(c, 0, 2, 32, 12, g, U.shade(g, -.35), U.shade(g, .2)); const rng = U.rng(5); for (let i = 0; i < 24; i++) r(c, 1 + rng() * 30, 3 + rng() * 9, 2, 1, U.shade(g, rng() < .5 ? .25 : -.2)); } };
  D.flowerbed = { w: 32, h: 12, col: [0, 4, 32, 7], draw(c, w, h, v = {}, d) { box(c, 0, 2, 32, 10, '#7a5030', '#4a3018'); A.dirt(c, 1, 3, 30, 8, 4, '#6a4428'); if (d >= 2 && !v.alive) { for (let i = 2; i < 30; i += 4) r(c, i, 5, 1, 4, '#5a4a30'); return; } const cols = v.cols || ['#ff6a8a', '#ffd040', '#ffffff', '#b07aff']; for (let i = 2; i < 30; i += 3) { const col = cols[(i / 3 | 0) % cols.length]; r(c, i + 1, 5, 1, 5, '#3a8a3a'); r(c, i, 3 + (i % 2), 3, 2, col); p(c, i + 1, 3 + (i % 2), '#fff6a0'); } } };
  D.fenceH = { w: 16, h: 16, col: [0, 11, 16, 4], draw(c, w, h, v = {}, d) { const cl = v.col || '#f0ece4'; r(c, 0, 6, 16, 2, U.shade(cl, -.15)); r(c, 0, 11, 16, 2, U.shade(cl, -.15)); for (let i = 1; i < 16; i += 5) { if (d >= 3 && (i * 7) % 3 === 0) continue; box(c, i, 1, 4, 14, cl, U.shade(cl, -.4)); r(c, i + 1, 0, 2, 1, cl); } } };
  D.fenceV = { w: 6, h: 16, col: [1, 0, 4, 16], draw(c, w, h, v = {}) { const cl = v.col || '#f0ece4'; box(c, 1, 0, 4, 16, cl, U.shade(cl, -.4), U.shade(cl, .1)); r(c, 0, 4, 6, 2, U.shade(cl, -.2)); } };
  D.wallH = { w: 16, h: 18, col: [0, 10, 16, 6], draw(c, w, h, v, d) { A.brick(c, 0, 4, 16, 12, 3, '#a8a49a', '#787468'); r(c, 0, 2, 16, 3, '#c8c4ba'); r(c, 0, 16, 16, 2, 'rgba(0,0,0,.25)'); if (d >= 3) { c.clearRect(4, 0, 6, 8); A.rubble(c, 0, 10, 16, 8, U.rng(w)); } } };
  D.mailbox = { w: 10, h: 18, col: [3, 14, 4, 3], draw(c) { A.shadow(c, 5, 17, 4, 1.5); r(c, 4, 7, 2, 10, '#5a4030'); box(c, 0, 1, 10, 7, '#d84a3a', '#7a2018', '#f06a5a'); r(c, 8, 0, 1, 4, '#ffd040'); r(c, 2, 4, 5, 1, '#7a2018'); } };
  D.shed = { w: 40, h: 40, col: [0, 18, 40, 20], draw(c, w, h, v = {}, d) {
    A.shadow(c, 20, 38, 20, 3);
    box(c, 2, 14, 36, 24, '#8a6a4a', '#4a3020', '#a8885e'); for (let i = 4; i < 38; i += 4) r(c, i, 15, 1, 22, '#7a5a3a');
    c.fillStyle = '#6a3a3a'; for (let y = 0; y < 16; y++) { const ins = Math.max(0, 8 - y); c.fillRect(ins, y, 40 - ins * 2, 1); } for (let y = 2; y < 16; y += 3) r(c, 8 - Math.min(8, y) + 1, y, 38 - 2 * (8 - Math.min(8, y)), 1, '#8a4a4a');
    box(c, 14, 22, 12, 16, v.open ? '#2a2020' : '#6a4a30', '#3a2010', '#8a6a48'); r(c, 23, 30, 2, 1, '#e8c860');
    if (d >= 3) { A.collapse(c, 0, 0, 40, 12, 8, U.rng(3)); A.rubble(c, 26, 28, 14, 10, U.rng(2)); A.damage(c, 2, 14, 36, 24, 2, 5, { noRubble: 1 }); }
  } };
  D.lamppost = { w: 14, h: 52, col: [5, 47, 4, 4], draw(c, w, h, v, d) { A.shadow(c, 7, 50, 5, 1.5); r(c, 5, 48, 5, 3, '#3a3e48'); r(c, 6, 8, 3, 42, '#4a4e5a'); r(c, 6, 8, 1, 42, '#6a6e7a'); r(c, 2, 4, 11, 4, '#3a3e48'); if (d >= 3) { r(c, 4, 6, 7, 3, '#1a1a1a'); } else { r(c, 3, 7, 9, 2, '#fff6c0'); } }, light: (P, v, d) => d >= 3 ? [] : [{ x: P.x + 7, y: P.y + 44, r: 46, col: '#ffd890', a: .9, night: true, bloom: 9, bx: P.x + 7, by: P.y + 8 }] };
  D.pole = { w: 16, h: 64, col: [6, 59, 4, 4], draw(c, w, h, v, d) { A.shadow(c, 8, 62, 4, 1.5); r(c, 6, 4, 4, 58, '#6a5a4a'); r(c, 6, 4, 1, 58, '#8a7a6a'); r(c, 0, 8, 16, 2, '#5a4a3a'); r(c, 1, 6, 2, 2, '#ddd'); r(c, 13, 6, 2, 2, '#ddd'); r(c, 10, 18, 4, 6, '#5a6a7a'); } };
  D.bench = { w: 30, h: 16, col: [0, 6, 30, 8], draw(c, w, h, v, d) { A.shadow(c, 15, 15, 15, 2); r(c, 2, 9, 2, 6, '#3a3a40'); r(c, 26, 9, 2, 6, '#3a3a40'); box(c, 0, 0, 30, 5, '#b07a4a', '#5a3a20', '#d09a6a'); box(c, 0, 6, 30, 5, '#b07a4a', '#5a3a20', '#d09a6a'); if (d >= 3) { r(c, 10, 6, 8, 5, 'rgba(0,0,0,0)'); c.clearRect(10, 6, 8, 5); } } };
  D.vending = { w: 18, h: 32, col: [0, 22, 18, 10], draw(c, w, h, v = {}, d) {
    A.shadow(c, 9, 31, 9, 2); box(c, 0, 0, 18, 30, v.col || '#d84a4a', '#6a1a1a', '#f06a6a');
    r(c, 2, 3, 14, 14, d >= 2 ? '#1a1a22' : '#e8f4f8'); if (d < 2) for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const col = ['#4a8ae0', '#f0c040', '#5ac06a', '#e05a8a'][(i + j) % 4]; r(c, 3 + i * 3, 4 + j * 5, 2, 4, col); r(c, 3 + i * 3, 4 + j * 5, 2, 1, '#fff'); }
    else { A.line(c, 3, 4, 14, 15, '#9ad'); A.line(c, 13, 4, 5, 12, '#8ac'); }
    r(c, 4, 20, 10, 4, '#2a2a2a'); r(c, 13, 18, 3, 1, '#ffe070'); r(c, 2, 26, 14, 2, U.shade(v.col || '#d84a4a', -.3));
  }, light: (P, v, d) => d >= 2 ? [] : [{ x: P.x + 9, y: P.y + 12, r: 26, col: '#e0f4ff', a: .7, always: true, bloom: 9 }] };
  D.hydrant = { w: 8, h: 12, col: [1, 7, 6, 4], draw(c) { A.shadow(c, 4, 11, 4, 1); box(c, 1, 2, 6, 9, '#e04a3a', '#7a1a10', '#ff7a6a'); r(c, 0, 5, 8, 2, '#c03a2a'); r(c, 2, 0, 4, 2, '#c03a2a'); } };
  D.trash = { w: 10, h: 14, col: [1, 8, 8, 5], draw(c, w, h, v, d) { A.shadow(c, 5, 13, 4, 1.5); box(c, 1, 3, 8, 10, '#4a7a5a', '#1a3a2a', '#6a9a7a'); r(c, 0, 2, 10, 2, '#3a5a4a'); for (let i = 3; i < 9; i += 2) r(c, i, 5, 1, 7, '#3a6a4a'); if (d >= 2) { r(c, -1, 11, 4, 2, '#d8d0c0'); r(c, 7, 12, 3, 2, '#a89a7a'); } } };
  D.bags = { w: 16, h: 10, col: [0, 3, 16, 6], draw(c) { A.shadow(c, 8, 9, 8, 1.5); A.ell(c, 5, 6, 5, 4, '#2a2a30'); A.ell(c, 11, 6, 5, 4, '#3a3a42'); p(c, 4, 3, '#5a5a6a'); p(c, 11, 3, '#6a6a7a'); r(c, 5, 1, 1, 2, '#2a2a30'); } };
  D.dumpster = { w: 34, h: 24, col: [0, 8, 34, 14], draw(c, w, h, v, d) { A.shadow(c, 17, 23, 17, 2); box(c, 0, 4, 34, 18, '#3a6a4a', '#1a3a2a', '#4a8a5a'); box(c, -1, 0, 36, 6, '#2a5a3a', '#123020', '#3a7a4a'); r(c, 3, 10, 28, 1, '#2a5a3a'); r(c, 5, 13, 8, 4, '#e0d8a0'); r(c, 6, 14, 6, 1, '#555'); } };
  D.ac = { flat: true, w: 18, h: 14, draw(c) { box(c, 0, 0, 18, 14, '#c8ccd0', '#6a7078', '#e8ecf0'); A.ell(c, 9, 7, 5, 5, '#5a6068'); A.line(c, 5, 7, 13, 7, '#8a9098'); A.line(c, 9, 3, 9, 11, '#8a9098'); } };
  D.pipe = { flat: true, w: 6, h: 60, draw(c) { r(c, 1, 0, 4, 60, '#6a6e74'); r(c, 1, 0, 1, 60, '#8a8e94'); for (let y = 10; y < 60; y += 18) r(c, 0, y, 6, 2, '#4a4e54'); } };
  D.puddle = { flat: true, w: 24, h: 8, draw(c) { A.ell(c, 12, 4, 12, 4, 'rgba(40,50,70,.55)'); A.ell(c, 12, 3, 9, 2, 'rgba(120,140,170,.35)'); } };
  D.crosswalk = { flat: true, w: 48, h: 30, draw(c, w, h, v = {}) { if (v.vert) { for (let y = 0; y < h; y += 6) r(c, 0, y, w, 3, 'rgba(240,238,230,.85)'); } else for (let x = 0; x < w; x += 6) r(c, x, 0, 3, h, 'rgba(240,238,230,.85)'); } };
  D.manhole = { flat: true, w: 12, h: 8, draw(c) { A.ell(c, 6, 4, 6, 4, '#3a3a40'); A.ell(c, 6, 4, 5, 3, '#55555e'); for (let i = 2; i < 11; i += 2) p(c, i, 4, '#3a3a40'); } };
  D.crater = { flat: true, w: 48, h: 30, draw(c, w, h, v) { const rng = U.rng(w + h); A.ell(c, 24, 15, 24, 15, 'rgba(30,20,18,.55)'); A.ell(c, 24, 15, 18, 11, '#2a2220'); A.ell(c, 24, 16, 13, 8, '#1a1412'); A.dither(c, 4, 2, 40, 26, '#4a3a34', .15, rng); for (let i = 0; i < 18; i++) { const a = rng() * 6.28; r(c, 24 + Math.cos(a) * 22, 15 + Math.sin(a) * 13, 2, 2, U.pick(['#6a5a50', '#8a7a6a', '#4a3a30'], rng)); } } };
  D.rubble = { w: 32, h: 20, col: [3, 8, 26, 10], draw(c, w, h, v = {}) { A.rubble(c, 0, 0, w, h, U.rng(v.seed || 7)); } };
  D.rubbleBig = { w: 56, h: 30, col: [4, 12, 48, 16], draw(c, w, h, v = {}) { const rng = U.rng(v.seed || 9); A.rubble(c, 0, 4, w, h - 4, rng); A.rubble(c, 8, 0, w - 16, h - 8, rng); A.line(c, 10, 8, 34, 2, '#7a7a80'); A.line(c, 10, 9, 34, 3, '#4a4a50'); } };
  D.fire = { w: 16, h: 22, col: [0, 0, 0, 0], frames: 4, draw(c, w, h, v, d, f) { const rng = U.rng(f + 1); A.ell(c, 8, 20, 7, 2, '#2a1a10'); for (let i = 0; i < 18; i++) { const x = 3 + rng() * 10, hh = 4 + rng() * 14 * (1 - Math.abs(x - 8) / 8); r(c, x, 20 - hh, 2, hh, i < 6 ? '#e04018' : i < 12 ? '#ff9020' : '#ffe060'); } }, light: P => [{ x: P.x + 8, y: P.y + 12, r: 56, col: '#ff7a30', a: .9, flicker: .25, always: true, bloom: 14 }] };
  D.tape = { w: 48, h: 12, col: [0, 6, 48, 4], draw(c) { r(c, 1, 3, 2, 9, '#6a6a6a'); r(c, 45, 3, 2, 9, '#6a6a6a'); for (let x = 2; x < 46; x++) { const y = 5 + Math.sin(x / 7) * 1.5 | 0; r(c, x, y, 1, 2, (x / 4 | 0) % 2 ? '#ffd020' : '#1a1a1a'); } } };
  D.sign = { w: 20, h: 26, col: [8, 22, 4, 3], draw(c, w, h, v = {}) { A.shadow(c, 10, 25, 4, 1); r(c, 9, 10, 2, 15, '#7a7e86'); box(c, 0, 0, 20, 11, v.col || '#2a6ac0', '#0a2a60', U.shade(v.col || '#2a6ac0', .3)); r(c, 3, 3, 14, 1, '#fff'); r(c, 3, 6, 9, 1, '#fff'); if (v.arrow) { r(c, 14, 5, 3, 3, '#fff'); } } };
  D.trafficLight = { w: 10, h: 44, col: [3, 40, 4, 3], dyn: true, draw(c, w, h, v = {}, d) { A.shadow(c, 5, 43, 4, 1.5); r(c, 4, 12, 2, 31, '#3a3e48'); box(c, 1, 0, 8, 14, '#2a2e36', '#14161a'); const ph = d >= 2 ? -1 : ((G.time / 5 + (v.ph || 0)) | 0) % 3; ['#ff4a3a', '#ffc040', '#4ae06a'].forEach((col, i) => { A.ell(c, 5, 3 + i * 4, 1.5, 1.5, ph === i ? col : U.shade(col, -.7)); }); if (d >= 2 && (G.time * 2 | 0) % 2) A.ell(c, 5, 7, 1.5, 1.5, '#ffc040'); } };
  D.busStop = { w: 40, h: 34, col: [0, 26, 40, 6], draw(c, w, h, v, d) { A.shadow(c, 20, 32, 20, 2); r(c, 1, 4, 2, 28, '#5a6068'); r(c, 37, 4, 2, 28, '#5a6068'); r(c, 0, 0, 40, 5, '#3a6aa0'); r(c, 0, 0, 40, 1, '#6a9ad0'); if (d < 2) r(c, 4, 6, 32, 18, 'rgba(180,220,240,.35)'); else { A.line(c, 5, 7, 20, 22, 'rgba(180,220,240,.5)'); } box(c, 6, 22, 28, 4, '#b07a4a', '#5a3a20', '#d09a6a'); r(c, 8, 26, 2, 5, '#3a3a40'); r(c, 30, 26, 2, 5, '#3a3a40'); box(c, 26, 8, 8, 10, '#fff', '#888'); r(c, 27, 10, 6, 1, '#2a6ac0'); } };
  D.bikeRack = { w: 36, h: 16, col: [0, 8, 36, 6], draw(c) { r(c, 0, 12, 36, 2, '#7a7e86'); const bike = (x, col) => { A.ell(c, x, 10, 3, 3, '#2a2a2a'); A.ell(c, x, 10, 2, 2, '#9aa'); A.ell(c, x + 9, 10, 3, 3, '#2a2a2a'); A.ell(c, x + 9, 10, 2, 2, '#9aa'); A.line(c, x, 10, x + 4, 5, col); A.line(c, x + 4, 5, x + 9, 10, col); A.line(c, x + 4, 5, x + 8, 5, col); r(c, x + 3, 3, 3, 1, '#2a2a2a'); r(c, x + 8, 3, 2, 2, '#444'); }; bike(3, '#e04a4a'); bike(20, '#4a8ae0'); } };
  D.flagpole = { w: 22, h: 70, col: [9, 64, 4, 4], frames: 4, draw(c, w, h, v, d, f) { A.shadow(c, 11, 68, 5, 1.5); r(c, 10, 2, 2, 66, '#c8ccd0'); r(c, 9, 0, 4, 2, '#e8c860'); if (d >= 3) { r(c, 12, 30, 5, 8, '#5a5a5a'); return; } for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) { const yy = y + Math.round(Math.sin((x + f * 2) / 3) * 1.2); r(c, 12 + x, 3 + yy, 1, 1, y < 5 ? '#f4f4f4' : '#2a6ac0'); } A.ell(c, 16, 6, 1.5, 1.5, '#e04040'); } };
  D.hoop = { w: 22, h: 50, col: [9, 45, 4, 4], draw(c) { A.shadow(c, 11, 48, 6, 1.5); r(c, 10, 14, 3, 35, '#5a6068'); box(c, 2, 0, 18, 14, '#f4f4f4', '#6a6a6a'); r(c, 7, 5, 8, 6, '#f4f4f4'); r(c, 7, 5, 8, 1, '#e04a3a'); r(c, 7, 11, 8, 1, '#e04a3a'); A.ell(c, 11, 15, 4, 1, '#e8702a'); for (let i = 8; i < 15; i += 2) r(c, i, 16, 1, 4, '#ddd'); } };
  D.swing = { w: 40, h: 40, col: [0, 34, 40, 4], frames: 4, draw(c, w, h, v, d, f) { A.line(c, 2, 39, 8, 2, '#c84a3a'); A.line(c, 14, 39, 8, 2, '#c84a3a'); A.line(c, 26, 39, 32, 2, '#c84a3a'); A.line(c, 38, 39, 32, 2, '#c84a3a'); r(c, 6, 1, 28, 3, '#e05a4a'); const s = [0, 1, 0, -1][f]; r(c, 13 + s, 4, 1, 22, '#888'); r(c, 19 + s, 4, 1, 22, '#888'); r(c, 12 + s, 26, 9, 2, '#4a4a4a'); if (d >= 3) { r(c, 20, 4, 1, 22, 'rgba(0,0,0,0)'); } } };
  D.slide = { w: 34, h: 34, col: [0, 18, 34, 14], draw(c) { A.shadow(c, 17, 32, 16, 2); r(c, 2, 6, 2, 26, '#5a6a8a'); r(c, 10, 6, 2, 26, '#5a6a8a'); for (let y = 10; y < 32; y += 5) r(c, 2, y, 10, 1, '#7a8aaa'); r(c, 0, 4, 14, 3, '#f0c040'); for (let i = 0; i < 20; i++) r(c, 12 + i, 6 + i * 1.2, 3, 3, '#e05a4a'); } };
  D.pond = { flat: true, w: 80, h: 40, draw(c, w, h, v = {}) { A.ell(c, 40, 20, 40, 20, '#6a5a3a'); A.ell(c, 40, 20, 38, 18, '#8a7a5a'); A.ell(c, 40, 21, 35, 16, v.col || '#3a8ac0'); A.ell(c, 40, 19, 30, 12, U.shade(v.col || '#3a8ac0', .15)); const rng = U.rng(3); for (let i = 0; i < 20; i++) r(c, 12 + rng() * 56, 10 + rng() * 20, 3, 1, 'rgba(255,255,255,.45)'); A.ell(c, 18, 24, 4, 2, '#4a9a4a'); A.ell(c, 60, 14, 3, 2, '#4a9a4a'); r(c, 59, 13, 2, 1, '#ffb0d0'); } };
  D.reeds = { w: 12, h: 18, col: [0, 0, 0, 0], frames: 4, draw(c, w, h, v, d, f) { for (let i = 0; i < 6; i++) { const x = 1 + i * 2, s = (f + i) % 4 < 2 ? 0 : 1; A.line(c, x, 17, x + s, 3 + (i % 3) * 2, '#4a8a3a'); r(c, x + s, 2 + (i % 3) * 2, 1, 3, '#8a5a30'); } } };
  D.rock = { w: 16, h: 12, col: [1, 4, 14, 7], draw(c, w, h, v = {}) { A.shadow(c, 8, 11, 8, 1.5); A.ell(c, 8, 7, 7, 4, '#7a7a80'); A.ell(c, 7, 6, 6, 3, '#9a9aa0'); r(c, 4, 4, 4, 1, '#b8b8c0'); if (v.moss) r(c, 6, 3, 5, 2, '#5aa04a'); } };
  D.butterflyBush = { w: 18, h: 14, col: [2, 6, 14, 6], draw(c) { A.shadow(c, 9, 12, 8, 2); A.ell(c, 9, 8, 8, 5, '#3a8a3a'); A.ell(c, 9, 7, 7, 4, '#5aa84a'); for (let i = 0; i < 9; i++) { const rng = U.rng(i + 2); r(c, 3 + rng() * 12, 3 + rng() * 7, 2, 2, ['#b07aff', '#ff7ab8', '#ffffff'][i % 3]); } } };
  D.tallgrass = { w: 14, h: 14, col: [0, 0, 0, 0], frames: 4, draw(c, w, h, v = {}, d, f) { const g = v.col || '#5aa84a'; for (let i = 0; i < 7; i++) { const x = 1 + i * 2, s = Math.round(Math.sin((f + i) * 1.4) * 1); A.line(c, x, 13, x + s, 3 + (i % 3) * 2, i % 2 ? g : U.shade(g, .2)); } if (v.flower) { r(c, 6, 2, 3, 3, v.flower); p(c, 7, 3, '#fff6a0'); } } };

  // ---------------- buildings ----------------
  // Family house (2.5D): roof + facade + porch. front door at center-bottom.
  D.house = {
    w: 160, h: 118, col: [4, 74, 152, 40], base: 116,
    draw(c, w, h, v = {}, d) {
      const wall = v.wall || '#f2e6cc', roof = v.roof || '#b84a3a', trim = '#fffaf0', rng = U.rng(v.seed || 1);
      A.shadow(c, w / 2, h - 3, w / 2, 5, .3);
      // facade
      r(c, 8, 44, w - 16, 70, wall);
      for (let y = 48; y < 112; y += 4) r(c, 8, y, w - 16, 1, U.shade(wall, -.07)); // siding
      r(c, 8, 44, 2, 70, U.shade(wall, .15)); r(c, w - 10, 44, 2, 70, U.shade(wall, -.2));
      r(c, 8, 110, w - 16, 4, '#8a7a6a'); // foundation
      // roof (seen from above-front): big slanted planes
      for (let y = 0; y < 46; y++) { const ins = Math.max(0, 20 - y * .6); r(c, ins, y, w - ins * 2, 1, U.shade(roof, (y % 5 === 0 ? -.18 : 0) + (y < 20 ? .08 : -.02))); }
      for (let y = 2; y < 44; y += 5) for (let x = 6 + (y % 10 ? 4 : 0); x < w - 6; x += 9) r(c, x, y, 1, 4, U.shade(roof, -.22));
      r(c, 0, 44, w, 4, U.shade(roof, -.35)); r(c, 0, 44, w, 1, U.shade(roof, .2)); r(c, 2, 48, w - 4, 2, 'rgba(0,0,0,.25)');
      // chimney
      box(c, w - 44, 0, 12, 18, '#9a5a4a', '#5a2a1a', '#ba7a6a'); r(c, w - 46, 0, 16, 3, '#6a3a2a');
      // dormer window
      box(c, w / 2 - 14, 8, 28, 26, U.shade(wall, -.05), U.shade(wall, -.4)); for (let y = 2; y < 12; y++) r(c, w / 2 - 16 + (12 - y), y, 32 - (12 - y) * 2, 1, U.shade(roof, -.1)); A.win(c, w / 2 - 8, 16, 16, 13, { curtain: '#e8b0c0', glass: v.glass });
      // windows
      const wins = [[20, 58, 26, 20], [w - 46, 58, 26, 20], [20, 84, 22, 18], [w - 42, 84, 22, 18]];
      wins.forEach(([x, y, ww, hh], i) => { A.win(c, x, y, ww, hh, { curtain: i % 2 ? '#a8c8e8' : '#f0d8a0', sill: true, broken: d >= 2 && rng() < .3 + d * .15, glass: v.glass }); if (d < 2) { box(c, x - 1, y + hh + 3, ww + 2, 4, '#8a5a3a', '#4a2a1a'); for (let k = 1; k < ww; k += 3) r(c, x + k, y + hh + 2, 2, 2, ['#ff6a8a', '#ffd040', '#fff'][k % 3]); } });
      // porch + door
      const dx = w / 2 - 12; r(c, dx - 10, 74, 44, 3, U.shade(roof, -.2)); r(c, dx - 10, 77, 44, 2, 'rgba(0,0,0,.2)');
      r(c, dx - 8, 77, 2, 33, trim); r(c, dx + 30, 77, 2, 33, trim);
      box(c, dx, 82, 24, 30, v.door || '#3a5a8a', U.shade(v.door || '#3a5a8a', -.5), U.shade(v.door || '#3a5a8a', .2));
      box(c, dx + 3, 85, 8, 10, U.shade(v.door || '#3a5a8a', .05), U.shade(v.door || '#3a5a8a', -.3)); box(c, dx + 13, 85, 8, 10, U.shade(v.door || '#3a5a8a', .05), U.shade(v.door || '#3a5a8a', -.3));
      r(c, dx + 4, 87, 6, 6, '#ffe8a0'); r(c, dx + 14, 87, 6, 6, '#ffe8a0');
      r(c, dx + 19, 98, 2, 2, '#e8c860');
      box(c, dx - 6, 112, 36, 4, '#b8b0a4', '#6a645c', '#d8d0c4'); // step
      r(c, dx + 26, 80, 3, 3, '#ffe890'); // porch light
      // house number + plant
      r(c, dx - 6, 86, 4, 5, '#fff'); A.p(c, dx - 5, 88, '#333');
      if (d >= 1) A.damage(c, 8, 44, w - 16, 70, d, (v.seed || 1) * 13, { noRubble: true });
      if (d >= 3) { A.collapse(c, 0, 0, w * .55, 40, 34, U.rng(7)); A.rubble(c, 4, 96, 50, 20, U.rng(8)); A.rubble(c, w - 50, 100, 46, 16, U.rng(9)); }
    },
    light: (P, v, d) => d >= 3 ? [] : [{ x: P.x + 80 + 14, y: P.y + 100, r: 40, col: '#ffd890', a: .8, night: true, bloom: 6, bx: P.x + 95, by: P.y + 81 }]
  };
  // Generic neighbor house variant (smaller)
  D.house2 = {
    w: 104, h: 96, col: [2, 58, 100, 36], base: 94,
    draw(c, w, h, v = {}, d) {
      const wall = v.wall || '#dfe8f0', roof = v.roof || '#4a6a9a', rng = U.rng(v.seed || 2);
      A.shadow(c, w / 2, h - 3, w / 2, 4, .3);
      r(c, 6, 36, w - 12, 56, wall); for (let y = 40; y < 90; y += 4) r(c, 6, y, w - 12, 1, U.shade(wall, -.06));
      for (let y = 0; y < 38; y++) { const ins = Math.max(0, 14 - y * .5); r(c, ins, y, w - ins * 2, 1, U.shade(roof, (y % 5 === 0 ? -.2 : 0) + (y < 16 ? .08 : 0))); }
      r(c, 0, 36, w, 3, U.shade(roof, -.35)); r(c, 2, 39, w - 4, 2, 'rgba(0,0,0,.22)');
      A.win(c, 14, 48, 20, 16, { curtain: v.cur || '#f0e0a0', sill: true, broken: d >= 2 && rng() < .5 });
      A.win(c, w - 34, 48, 20, 16, { curtain: v.cur || '#f0e0a0', sill: true, broken: d >= 2 && rng() < .6 });
      box(c, w / 2 - 9, 66, 18, 26, v.door || '#8a4a3a', U.shade(v.door || '#8a4a3a', -.5), U.shade(v.door || '#8a4a3a', .2)); r(c, w / 2 + 5, 79, 2, 2, '#e8c860');
      r(c, w / 2 - 12, 92, 24, 3, '#b8b0a4');
      if (d >= 1) A.damage(c, 6, 36, w - 12, 56, d, (v.seed || 2) * 17, { noRubble: true });
      if (d >= 3) { A.collapse(c, w * .3, 0, w * .7, 40, 30 + rng() * 20, U.rng(v.seed || 2)); A.rubble(c, 8, 76, w - 16, 20, U.rng(5)); }
    },
    light: (P, v, d) => d >= 2 ? [] : [{ x: P.x + 24, y: P.y + 70, r: 22, col: '#ffd890', a: .6, night: true, bloom: 5, bx: P.x + 24, by: P.y + 56 }, { x: P.x + 80, y: P.y + 70, r: 22, col: '#ffd890', a: .6, night: true, bloom: 5, bx: P.x + 80, by: P.y + 56 }]
  };
  // Shop facade with awning & sign
  D.shop = {
    w: 80, h: 84, col: [0, 54, 80, 28], base: 82,
    draw(c, w, h, v = {}, d) {
      const wall = v.wall || '#e8dcc8', aw = v.awning || '#d84a4a', rng = U.rng(v.seed || 3);
      A.shadow(c, w / 2, h - 2, w / 2, 3, .3);
      if (v.brick) A.brick(c, 0, 10, w, 72, v.seed || 3, v.brick, U.shade(v.brick, -.35)); else { r(c, 0, 10, w, 72, wall); A.dither(c, 0, 10, w, 72, U.shade(wall, -.06), .1, rng); }
      r(c, 0, 0, w, 12, U.shade(wall, -.35)); r(c, 0, 0, w, 2, U.shade(wall, -.1)); r(c, 2, 10, w - 4, 2, 'rgba(0,0,0,.2)');
      // upper windows
      for (let i = 0; i < 3; i++) A.win(c, 8 + i * 24, 18, 16, 12, { broken: d >= 2 && rng() < .5, curtain: rng() < .5 ? '#f0e0b0' : null });
      // sign board
      box(c, 6, 34, w - 12, 10, v.signBg || '#2a3a5a', '#141c2e', U.shade(v.signBg || '#2a3a5a', .2));
      const txt = (v.sign || 'SHOP').toUpperCase(); const tw = txt.length * 4; let tx = (w - tw) / 2 | 0;
      for (const ch of txt) { G.A.glyph(c, ch, tx, 36, d >= 3 && rng() < .3 ? '#5a5a5a' : (v.signCol || '#ffe890')); tx += 4; }
      // awning
      if (d < 3) { for (let x = 2; x < w - 2; x++) { const st = (x / 6 | 0) % 2; r(c, x, 45, 1, 8, st ? aw : '#f8f4ec'); r(c, x, 53, 1, 1 + (x % 6 < 3 ? 1 : 0), st ? U.shade(aw, -.2) : '#d8d4cc'); } r(c, 2, 45, w - 4, 1, U.shade(aw, .3)); }
      else { for (let x = 6; x < w - 20; x++) r(c, x, 45 + (x / 8 | 0), 1, 3, (x / 6 | 0) % 2 ? U.shade(aw, -.5) : '#5a5450'); }
      // storefront glass + door
      r(c, 4, 56, w - 8, 26, '#5a4a3a');
      const g1 = d >= 2 ? '#1a1418' : '#a8d8f0';
      r(c, 6, 58, 26, 20, g1); r(c, w - 32, 58, 26, 20, g1);
      if (d < 2) { r(c, 6, 58, 26, 8, U.shade(g1, .25)); r(c, w - 32, 58, 26, 8, U.shade(g1, .25)); A.line(c, 8, 74, 16, 60, '#e8f8ff'); A.line(c, w - 30, 74, w - 22, 60, '#e8f8ff');
        // goods in window
        const goods = v.goods || ['#f0c060', '#e07050', '#d8a060']; for (let i = 0; i < 5; i++) { A.ell(c, 10 + i * 5, 75, 2, 2, goods[i % goods.length]); A.ell(c, w - 28 + i * 5, 75, 2, 2, goods[(i + 1) % goods.length]); }
      } else { A.line(c, 8, 60, 28, 76, '#6a8aa0'); A.line(c, w - 30, 62, w - 12, 72, '#6a8aa0'); }
      box(c, w / 2 - 8, 58, 16, 24, d >= 3 ? '#1a1418' : '#7a5a3a', '#3a2418', '#9a7a5a'); if (d < 3) { r(c, w / 2 - 5, 61, 10, 10, '#c8e8f8'); r(c, w / 2 + 4, 72, 2, 2, '#e8c860'); }
      if (v.open && d < 2) { box(c, w / 2 + 10, 64, 10, 6, '#fff', '#888'); G.A.glyph(c, 'O', w / 2 + 11, 65, '#2a8a3a'); G.A.glyph(c, 'P', w / 2 + 15, 65, '#2a8a3a'); }
      if (d >= 1) A.damage(c, 0, 10, w, 72, d, (v.seed || 3) * 7, { noRubble: true });
      if (d >= 3) { A.collapse(c, 0, 0, w, 30, 18 + rng() * 16, rng); A.rubble(c, 4, 64, w * .5, 20, U.rng(v.seed || 4)); }
    },
    light: (P, v, d) => d >= 2 ? [] : [{ x: P.x + 40, y: P.y + 90, r: 44, col: '#ffe0a0', a: .8, night: true, bloom: 0 }, { x: P.x + 19, y: P.y + 68, r: 18, col: '#fff0c0', a: .7, night: true, bloom: 10, bx: P.x + 19, by: P.y + 68 }, { x: P.x + 61, y: P.y + 68, r: 18, col: '#fff0c0', a: .7, night: true, bloom: 10, bx: P.x + 61, by: P.y + 68 }, { x: P.x + 40, y: P.y + 39, r: 1, col: v && v.signCol || '#ffe890', a: 0, night: true, bloom: 22, bx: P.x + 40, by: P.y + 39 }]
  };
  // Tall office / apartment tower
  D.tower = {
    w: 72, h: 128, col: [0, 100, 72, 26], base: 126,
    draw(c, w, h, v = {}, d) {
      const wall = v.wall || '#9aa8b8', rng = U.rng(v.seed || 4);
      A.shadow(c, w / 2, h - 2, w / 2, 3, .3);
      r(c, 0, 4, w, h - 6, wall); r(c, 0, 4, 3, h - 6, U.shade(wall, .15)); r(c, w - 3, 4, 3, h - 6, U.shade(wall, -.25));
      r(c, 0, 0, w, 6, U.shade(wall, -.4)); r(c, 6, -0, 12, 3, '#5a6068');
      for (let y = 12; y < h - 30; y += 12) for (let x = 6; x < w - 8; x += 11) A.win(c, x, y, 7, 8, { frame: U.shade(wall, -.25), glass: v.glass || '#6a9ac0', noMull: true, broken: d >= 2 && rng() < .2 + d * .15 });
      box(c, w / 2 - 12, h - 28, 24, 26, '#3a4048', '#1a1e24'); r(c, w / 2 - 10, h - 26, 20, 22, d >= 2 ? '#121418' : '#8ac0e0'); r(c, w / 2, h - 26, 1, 22, '#3a4048');
      if (v.sign) { box(c, 6, h - 40, w - 12, 9, '#1a2a3a', '#0a1018'); let tx = (w - v.sign.length * 4) / 2 | 0; for (const ch of v.sign.toUpperCase()) { G.A.glyph(c, ch, tx, h - 38, '#8ae0ff'); tx += 4; } }
      if (d >= 1) A.damage(c, 0, 4, w, h - 6, d, (v.seed || 4) * 11, { noRubble: true });
      if (d >= 3) { A.collapse(c, 0, 0, w, h * .5, h * (.2 + rng() * .3), rng); A.rubble(c, 0, h - 26, w, 26, U.rng(9)); }
      if (d >= 4) { A.collapse(c, 0, 0, w, h * .8, h * .55, U.rng(12)); }
    },
    light: (P, v, d) => d >= 2 ? [] : [{ x: P.x + 36, y: P.y + 130, r: 40, col: '#c8e8ff', a: .6, night: true }]
  };
  // School facade (big)
  D.schoolBuilding = {
    w: 300, h: 140, col: [0, 100, 300, 38], base: 138,
    draw(c, w, h, v = {}, d) {
      const wall = '#efe6d6', rng = U.rng(21);
      A.shadow(c, w / 2, h - 2, w / 2, 4, .3);
      r(c, 0, 14, w, h - 16, wall); A.dither(c, 0, 14, w, h - 16, U.shade(wall, -.05), .08, rng);
      r(c, 0, 0, w, 16, '#7a4a3a'); r(c, 0, 14, w, 3, '#5a3020'); r(c, 0, 0, w, 2, '#9a6a5a');
      for (let f = 0; f < 3; f++) { r(c, 0, 40 + f * 32, w, 2, U.shade(wall, -.15)); for (let x = 10; x < w - 10; x += 22) { if (x > w / 2 - 34 && x < w / 2 + 24) continue; A.win(c, x, 20 + f * 32, 16, 16, { curtain: f === 1 && x % 44 ? '#f4f0e0' : null, broken: d >= 2 && rng() < .2 + d * .15 }); } }
      // center tower with clock
      box(c, w / 2 - 30, 0, 60, h - 2, U.shade(wall, .05), U.shade(wall, -.35));
      r(c, w / 2 - 34, -2, 68, 6, '#6a3a2a');
      A.ell(c, w / 2, 22, 12, 12, '#5a3a2a'); A.ell(c, w / 2, 22, 10, 10, '#fbf6ea');
      const hh = ((G.clock ? G.clock.hour() : 8) % 12) / 12 * 6.28, mm = ((G.clock ? G.clock.minute() : 0) / 60) * 6.28;
      A.line(c, w / 2, 22, w / 2 + Math.sin(hh) * 5, 22 - Math.cos(hh) * 5, '#2a2a2a'); A.line(c, w / 2, 22, w / 2 + Math.sin(mm) * 8, 22 - Math.cos(mm) * 8, '#2a2a2a');
      // sign
      box(c, w / 2 - 28, 40, 56, 9, '#2a4a7a', '#14243e'); let tx = w / 2 - 26; for (const ch of 'HANEUL HIGH') { G.A.glyph(c, ch, tx, 42, '#fff'); tx += 4.5; }
      // entrance
      box(c, w / 2 - 20, h - 40, 40, 38, '#4a5a6a', '#1a2430'); r(c, w / 2 - 18, h - 38, 17, 34, d >= 2 ? '#14181e' : '#8ac0e0'); r(c, w / 2 + 1, h - 38, 17, 34, d >= 2 ? '#14181e' : '#8ac0e0');
      if (d < 2) { A.line(c, w / 2 - 16, h - 8, w / 2 - 6, h - 34, '#d8f0ff'); A.line(c, w / 2 + 4, h - 8, w / 2 + 14, h - 34, '#d8f0ff'); }
      for (let i = 0; i < 3; i++) r(c, w / 2 - 26 - i * 2, h - 4 + i, 52 + i * 4, 2, U.shade('#c8c0b4', -i * .1));
      if (d >= 1) A.damage(c, 0, 14, w, h - 16, d, 77, { noRubble: true });
      if (d >= 2) { A.collapse(c, w - 110, 0, 110, 60, 30 + d * 10, U.rng(3)); A.rubble(c, w - 100, h - 34, 90, 30, U.rng(4)); }
      if (d >= 3) { A.collapse(c, 0, 0, 90, 70, 40, U.rng(5)); A.rubble(c, 10, h - 30, 80, 28, U.rng(6)); }
    },
    light: (P, v, d) => d >= 2 ? [] : [{ x: P.x + 150, y: P.y + 145, r: 50, col: '#ffe8b0', a: .7, night: true, bloom: 10, bx: P.x + 150, by: P.y + 22 }]
  };
  // Old railway station building
  D.stationBuilding = {
    w: 220, h: 120, col: [0, 84, 220, 34], base: 118,
    draw(c, w, h, v = {}, d) {
      const rng = U.rng(31); A.shadow(c, w / 2, h - 2, w / 2, 4, .35);
      A.brick(c, 0, 24, w, h - 26, 31, '#8a5a48', '#4a2e24');
      r(c, 0, 10, w, 16, '#3a3a40'); for (let x = 0; x < w; x += 6) r(c, x, 10, 3, 16, '#4a4a52'); r(c, 0, 24, w, 2, '#2a2a30');
      for (let y = 0; y < 12; y++) r(c, w / 2 - 40 + y * 2, y - 2, 80 - y * 4, 1, '#4a4a52');
      // clock (stopped)
      A.ell(c, w / 2, 10, 8, 8, '#2a2a30'); A.ell(c, w / 2, 10, 7, 7, '#d8d0c0'); A.line(c, w / 2, 10, w / 2 + 4, 7, '#222'); A.line(c, w / 2, 10, w / 2 - 1, 4, '#222'); A.line(c, w / 2 - 5, 6, w / 2 + 3, 14, '#6a6a6a');
      // arched windows (boarded)
      for (let x = 14; x < w - 20; x += 30) { if (Math.abs(x + 8 - w / 2) < 30) continue; r(c, x, 38, 16, 30, '#1a1418'); A.ell(c, x + 8, 38, 8, 6, '#1a1418'); for (let k = 0; k < 3; k++) { const y = 44 + k * 8; A.line(c, x - 1, y + (rng() * 3 | 0), x + 17, y + (rng() * 4 | 0), '#8a6a48'); A.line(c, x - 1, y + 1, x + 17, y + 2, '#6a4a30'); } }
      // sign
      box(c, w / 2 - 44, 28, 88, 9, '#1a2a24', '#0a1410'); let tx = w / 2 - 40; for (const ch of 'NORTH LINE STATION') { G.A.glyph(c, ch, tx, 30, rng() < .15 ? '#3a4a40' : '#c8d8b0'); tx += 4.4; }
      // entrance arch
      r(c, w / 2 - 18, 50, 36, 68, '#121014'); A.ell(c, w / 2, 50, 18, 10, '#121014'); r(c, w / 2 - 20, 48, 2, 70, '#6a4a3a'); r(c, w / 2 + 18, 48, 2, 70, '#6a4a3a');
      A.dither(c, 0, 24, w, h - 26, 'rgba(40,60,30,.5)', .04, rng); // moss
      for (let i = 0; i < 8; i++) { const x = rng() * w; A.line(c, x, 24, x + (rng() - .5) * 6, 24 + 10 + rng() * 30, '#3a5a2a'); }
      A.damage(c, 0, 24, w, h - 26, Math.max(1, d), 91, { noRubble: true });
      if (d >= 3) A.collapse(c, 0, 0, 60, 50, 30, U.rng(2));
    }
  };
  // Freestanding stone wall fragment with the door (meadow side) / alley wall door
  D.mdoor = {
    w: 40, h: 56, col: [0, 40, 40, 14], base: 54,
    draw(c, w, h, v = {}) {
      A.shadow(c, 20, 53, 20, 3, .3);
      A.brick(c, 0, 6, 40, 46, 77, v.meadow ? '#a89a88' : '#6a3a34', v.meadow ? '#7a6e60' : '#3a2220');
      r(c, 0, 4, 40, 3, v.meadow ? '#c8baa8' : '#4a2a26');
      if (v.meadow) { for (let i = 0; i < 26; i++) { const rng = U.rng(i * 9); const x = rng() * 40, y = 4 + rng() * 40; r(c, x, y, 2, 2, rng() < .5 ? '#4a9a3a' : '#6ab84a'); if (rng() < .2) p(c, x, y, '#ffb0d0'); } }
      // the door
      box(c, 11, 16, 18, 36, v.open ? '#fff8e0' : '#5a3a6a', '#24142a', '#7a5a8a');
      if (!v.open) { box(c, 13, 19, 14, 13, '#4a2a5a', '#2a1430', '#6a4a7a'); box(c, 13, 34, 14, 15, '#4a2a5a', '#2a1430', '#6a4a7a'); r(c, 25, 33, 2, 2, '#e8c860'); }
      else { r(c, 12, 17, 16, 34, '#cfeefc'); r(c, 12, 40, 16, 11, '#6ac05a'); }
      A.ell(c, 20, 15, 9, 3, v.meadow ? '#c8baa8' : '#4a2a26');
    },
    light: (P, v) => [{ x: P.x + 20, y: P.y + 34, r: 40, col: v && v.open ? '#fff6d0' : '#c8a8ff', a: v && v.open ? 1 : .55, always: true, bloom: 12, flicker: .05 }]
  };
  D.grave = {
    w: 24, h: 22, col: [2, 10, 20, 10],
    draw(c, w, h, v = {}) {
      const st = v.state || 'none';
      if (st === 'marked') { A.ell(c, 12, 15, 10, 5, '#7a5a3a'); r(c, 8, 9, 8, 2, '#8a8a90'); A.ell(c, 12, 15, 8, 3, '#6a4a2a'); return; }
      if (st === 'dug') { A.ell(c, 12, 15, 10, 6, '#4a3020'); A.ell(c, 12, 15, 8, 4, '#2a1a10'); A.ell(c, 21, 10, 5, 4, '#7a5a3a'); return; }
      if (st === 'filled' || st === 'flowers') {
        A.ell(c, 12, 15, 10, 5, '#6a4a2a'); A.ell(c, 12, 14, 9, 4, '#8a6a42'); A.dither(c, 3, 10, 18, 9, '#5a3a20', .2, U.rng(3));
        box(c, 9, 0, 6, 12, '#d8d0c4', '#7a7268', '#f4ece0'); r(c, 10, 3, 4, 1, '#9a9288');
        if (st === 'flowers') { [['#ff9ac0', 5, 15], ['#ffffff', 9, 18], ['#ffd040', 14, 17], ['#b07aff', 18, 15], ['#ff6a8a', 12, 13]].forEach(([col, x, y]) => { r(c, x, y + 1, 1, 2, '#3a8a3a'); r(c, x - 1, y, 3, 1, col); r(c, x, y - 1, 1, 3, col); p(c, x, y, '#fff6a0'); }); }
      }
    }
  };
  // Old train (single car / locomotive), facing right
  D.loco = {
    w: 112, h: 52, col: [0, 30, 112, 20],
    draw(c, w, h, v = {}) {
      A.shadow(c, 56, 49, 56, 3, .4);
      const body = '#3a4a3e', lt = '#5a6a5a';
      r(c, 4, 12, 92, 30, body); r(c, 4, 12, 92, 2, lt); r(c, 4, 40, 92, 2, '#1a221c');
      r(c, 96, 18, 14, 24, U.shade(body, -.15)); r(c, 108, 22, 4, 16, '#2a2a2a'); A.ell(c, 108, 30, 3, 3, '#ffe890');
      box(c, 8, 0, 34, 14, '#2a342c', '#141a16', lt); r(c, 12, 4, 10, 7, '#e8c870'); r(c, 26, 4, 10, 7, '#e8c870');
      r(c, 60, 2, 8, 12, '#1a1a1a'); r(c, 58, 0, 12, 3, '#2a2a2a');
      for (let x = 46; x < 92; x += 8) r(c, x, 16, 5, 1, '#8a6a3a');
      r(c, 4, 26, 92, 2, '#a8883a');
      for (let x = 10; x < 100; x += 18) { A.ell(c, x + 6, 44, 7, 7, '#1a1a1a'); A.ell(c, x + 6, 44, 5, 5, '#5a1a1a'); A.ell(c, x + 6, 44, 2, 2, '#aaa'); }
      A.line(c, 16, 44, 70, 44, '#8a8a8a');
    },
    light: P => [{ x: P.x + 112, y: P.y + 30, r: 60, col: '#fff0c0', a: .9, always: true, bloom: 14, bx: P.x + 109, by: P.y + 30 }, { x: P.x + 24, y: P.y + 8, r: 30, col: '#ffd890', a: .7, always: true, bloom: 6 }]
  };
  D.carriage = {
    w: 104, h: 48, col: [0, 26, 104, 20],
    draw(c, w, h, v = {}) {
      A.shadow(c, 52, 45, 52, 3, .4);
      const body = v.col || '#6a2a2a';
      r(c, 2, 4, 100, 34, body); r(c, 2, 4, 100, 2, U.shade(body, .25)); r(c, 2, 36, 100, 2, U.shade(body, -.5));
      r(c, 0, 0, 104, 5, '#3a3a40'); r(c, 0, 0, 104, 1, '#5a5a62');
      for (let x = 8; x < 96; x += 14) { r(c, x, 10, 10, 10, '#ffe0a0'); r(c, x, 10, 10, 3, '#fff4d0'); r(c, x + 5, 10, 1, 10, U.shade(body, -.3)); }
      box(c, 44, 8, 14, 28, U.shade(body, -.15), U.shade(body, -.5)); if (v.doorOpen) r(c, 46, 10, 10, 26, '#ffe8b0');
      r(c, 2, 26, 100, 1, '#c8a84a');
      for (let x = 12; x < 100; x += 70) { A.ell(c, x, 42, 6, 6, '#1a1a1a'); A.ell(c, x + 12, 42, 6, 6, '#1a1a1a'); A.ell(c, x, 42, 2, 2, '#888'); A.ell(c, x + 12, 42, 2, 2, '#888'); }
    },
    light: P => [{ x: P.x + 52, y: P.y + 20, r: 64, col: '#ffd890', a: .85, always: true, bloom: 0 }, { x: P.x + 20, y: P.y + 14, r: 1, a: 0, col: '#ffe0a0', always: true, bloom: 10, bx: P.x + 20, by: P.y + 15 }, { x: P.x + 80, y: P.y + 14, r: 1, a: 0, col: '#ffe0a0', always: true, bloom: 10, bx: P.x + 84, by: P.y + 15 }]
  };
  D.rails = { flat: true, w: 32, h: 20, draw(c, w, h, v, d) { A.dirt(c, 0, 0, w, h, 5, '#5a4e46'); for (let x = 1; x < w; x += 6) box(c, x, 2, 4, 16, '#5a3a24', '#3a2414', '#7a5a3a'); r(c, 0, 5, w, 2, '#9a9aa0'); r(c, 0, 5, w, 1, '#d0d0d8'); r(c, 0, 13, w, 2, '#9a9aa0'); r(c, 0, 13, w, 1, '#d0d0d8'); } };
  D.platformEdge = { flat: true, w: 32, h: 8, draw(c) { r(c, 0, 0, 32, 6, '#b8b0a0'); r(c, 0, 0, 32, 2, '#f0d040'); for (let x = 0; x < 32; x += 8) r(c, x, 0, 4, 2, '#2a2a2a'); r(c, 0, 6, 32, 2, '#5a524a'); } };
  D.turnstile = { w: 14, h: 18, col: [0, 8, 14, 8], draw(c) { A.shadow(c, 7, 17, 7, 1.5); box(c, 0, 4, 14, 13, '#8a9098', '#3a4048', '#b0b8c0'); r(c, 2, 6, 4, 2, '#e04040'); A.line(c, 7, 9, 13, 6, '#c8ccd0'); } };
  D.fenceTall = { w: 32, h: 36, col: [0, 28, 32, 6], draw(c, w, h, v = {}, d) { for (let x = 1; x < 32; x += 4) { if (v.broken && x > 8 && x < 24) { A.line(c, x, 33, x + 6, 24 + (x % 3) * 2, '#6a7078'); continue; } r(c, x, 2, 1, 32, '#6a7078'); } r(c, 0, 4, 32, 1, '#7a8088'); r(c, 0, 30, 32, 1, '#7a8088'); for (let x = 0; x < 32; x += 2) p(c, x, 1 + (x % 4 ? 0 : 1), '#9aa0a8'); if (v.sign) { box(c, 6, 12, 20, 10, '#f0d040', '#5a4a10'); r(c, 9, 15, 14, 1, '#2a2a2a'); r(c, 9, 18, 10, 1, '#2a2a2a'); } } };

  // Vehicles (used static and by traffic). v.col, v.burnt, v.dir 'h'|'v', v.open
  D.car = {
    w: 40, h: 24, col: [1, 8, 38, 14],
    draw(c, w, h, v = {}, d) {
      const burnt = v.burnt, col = burnt ? '#2a2422' : (v.col || '#d84a4a');
      A.shadow(c, 20, 21, 20, 3, .35);
      box(c, 1, 6, 38, 14, col, U.shade(col, -.5), U.shade(col, .25)); // body
      box(c, 9, 1, 20, 12, U.shade(col, -.05), U.shade(col, -.5), U.shade(col, .2)); // cabin top
      r(c, 11, 3, 7, 4, burnt ? '#0a0808' : '#9ad0f0'); r(c, 20, 3, 7, 4, burnt ? '#0a0808' : '#9ad0f0');
      r(c, 11, 3, 3, 1, burnt ? '#0a0808' : '#d8f0ff');
      r(c, 2, 12, 36, 1, U.shade(col, -.25));
      A.ell(c, 9, 20, 4, 3, '#1a1a1a'); A.ell(c, 31, 20, 4, 3, '#1a1a1a'); if (!burnt) { p(c, 9, 20, '#999'); p(c, 31, 20, '#999'); }
      r(c, 37, 9, 2, 3, burnt ? '#3a3030' : '#fff6c0'); r(c, 1, 9, 2, 3, burnt ? '#3a3030' : '#e04040');
      if (v.open) { r(c, 18, 13, 8, 7, '#1a1a1a'); box(c, 19, 20, 9, 4, col, U.shade(col, -.5)); }
      if (burnt) { A.dither(c, 1, 1, 38, 20, '#5a2a1a', .15, U.rng(5)); A.dither(c, 1, 1, 38, 20, '#000', .1, U.rng(6)); }
      else if (d >= 2) { A.dither(c, 1, 1, 38, 20, 'rgba(90,80,70,.6)', .2, U.rng(8)); r(c, 11, 3, 7, 4, '#2a2a30'); A.line(c, 20, 3, 26, 6, '#fff'); }
    },
    light: (P, v) => v && v.lights ? [{ x: P.x + 54, y: P.y + 11, r: 24, col: '#fff4c0', a: .7, night: true, bloom: 4, bx: P.x + 38, by: P.y + 10 }] : []
  };
  D.carV = {
    w: 24, h: 40, col: [2, 4, 20, 34],
    draw(c, w, h, v = {}, d) {
      const burnt = v.burnt, col = burnt ? '#2a2422' : (v.col || '#4a7ad8');
      A.shadow(c, 12, 36, 12, 4, .35);
      box(c, 2, 2, 20, 36, col, U.shade(col, -.5), U.shade(col, .25));
      box(c, 4, 10, 16, 18, U.shade(col, -.05), U.shade(col, -.45), U.shade(col, .2)); r(c, 5, 10, 14, 5, burnt ? '#0a0808' : '#9ad0f0'); r(c, 5, 24, 14, 3, burnt ? '#0a0808' : '#7ab0d0');
      r(c, 4, 1, 4, 2, burnt ? '#333' : '#fff6c0'); r(c, 16, 1, 4, 2, burnt ? '#333' : '#fff6c0'); r(c, 4, 37, 4, 2, '#e04040'); r(c, 16, 37, 4, 2, '#e04040');
      if (burnt) A.dither(c, 2, 2, 20, 36, '#000', .15, U.rng(4));
    }
  };
  D.bus = {
    w: 80, h: 34, col: [1, 12, 78, 20],
    draw(c, w, h, v = {}) {
      const col = v.col || '#f0b030'; A.shadow(c, 40, 31, 40, 3, .35);
      box(c, 1, 2, 78, 28, col, U.shade(col, -.5), U.shade(col, .25)); r(c, 1, 18, 78, 3, '#3a6ac0');
      for (let x = 6; x < 70; x += 11) r(c, x, 6, 9, 9, '#9ad0f0'); r(c, 70, 6, 7, 12, '#8ac0e0');
      A.ell(c, 14, 30, 5, 4, '#1a1a1a'); A.ell(c, 64, 30, 5, 4, '#1a1a1a');
    }
  };

  // ---------------- tiny 3x5 pixel font for signs ----------------
  const F = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', ' ': '000000000000000', '.': '000000000000010', '-': '000000111000000', '0': '111101101101111', '1': '010110010010111', '2': '110001010100111', '3': '110001010001110', '4': '101101111001001', '5': '111100110001110', '6': '011100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001110', '&': '010101010101011', "'": '010010000000000', '!': '010010010000010',
  };
  G.A.glyph = (c, ch, x, y, col) => { const g = F[ch] || F[' ']; c.fillStyle = col; for (let i = 0; i < 15; i++) if (g[i] === '1') c.fillRect((x + i % 3) | 0, (y + (i / 3 | 0)) | 0, 1, 1); };
  G.A.text = (c, s, x, y, col) => { for (const ch of s.toUpperCase()) { G.A.glyph(c, ch, x, y, col); x += 4; } };

  // ---------------- UI icons (16x16) ----------------
  const I = G.A.icons;
  I.phone = c => { box(c, 4, 1, 8, 14, '#2a2a34', '#0a0a10'); r(c, 5, 3, 6, 9, '#6ac0f0'); r(c, 5, 3, 6, 3, '#9ad8ff'); r(c, 7, 13, 2, 1, '#555'); };
  I.journal = c => { box(c, 2, 1, 12, 14, '#7a4a3a', '#3a2018', '#9a6a5a'); r(c, 4, 2, 1, 12, '#5a2a1a'); r(c, 6, 4, 6, 3, '#f4ecd8'); r(c, 10, 1, 2, 6, '#e04a5a'); };
  I.bag = c => { box(c, 2, 4, 12, 11, '#2a3a6a', '#141c34', '#3a4a8a'); r(c, 5, 1, 6, 4, '#141c34'); r(c, 6, 2, 4, 2, '#2a3a6a'); r(c, 4, 8, 8, 4, '#3a4a8a'); r(c, 7, 9, 2, 1, '#e8c860'); };
  I.textbook = c => { box(c, 2, 2, 12, 12, '#4870c8', '#24387a', '#6a90e8'); r(c, 4, 5, 8, 1, '#fff'); r(c, 4, 7, 6, 1, '#fff'); r(c, 12, 3, 1, 10, '#f4f0e0'); };
  I.homework = c => { r(c, 3, 2, 10, 12, '#fafafa'); r(c, 3, 2, 10, 1, '#ddd'); for (let y = 5; y < 13; y += 2) r(c, 4, y, 8, 1, '#a0b0d0'); r(c, 10, 3, 2, 2, '#e04040'); };
  I.lunch = c => { box(c, 2, 5, 12, 8, '#f088a8', '#8a3050', '#ffb0c8'); r(c, 2, 8, 12, 1, '#8a3050'); r(c, 7, 3, 2, 3, '#8a3050'); };
  I.water = c => { box(c, 5, 3, 6, 12, '#a8d8f8', '#4a7aa0', '#d8f0ff'); r(c, 6, 1, 4, 2, '#2a5aa0'); r(c, 6, 9, 4, 5, '#6ab0e8'); };
  I.bread = c => { A.ell(c, 8, 9, 6, 4, '#c8883a'); A.ell(c, 8, 8, 5, 3, '#e8a858'); r(c, 5, 7, 1, 2, '#a86828'); r(c, 8, 6, 1, 2, '#a86828'); r(c, 11, 7, 1, 2, '#a86828'); };
  I.ramen = c => { box(c, 3, 4, 10, 10, '#f0f0e8', '#8a8a80'); r(c, 3, 4, 10, 3, '#e04a3a'); r(c, 5, 9, 6, 2, '#e8c060'); };
  I.can = c => { box(c, 4, 3, 8, 11, '#c8ccd0', '#6a7078', '#e8ecf0'); r(c, 4, 6, 8, 5, '#d84a3a'); r(c, 6, 8, 4, 1, '#fff'); };
  I.catfood = c => { box(c, 3, 4, 10, 9, '#f0c040', '#8a6010', '#ffe080'); A.ell(c, 8, 8, 2, 2, '#fff'); p(c, 7, 7, '#333'); p(c, 9, 7, '#333'); };
  I.book = c => { box(c, 3, 2, 10, 12, '#48a868', '#246a3a', '#6ac888'); r(c, 5, 5, 6, 1, '#fff'); r(c, 5, 10, 4, 3, '#f4f0e0'); };
  I.clip = c => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 - 1.57; A.line(c, 8, 8, 8 + Math.cos(a) * 6, 8 + Math.sin(a) * 6, '#ffd040'); } A.ell(c, 8, 8, 2, 2, '#ffe890'); };
  I.glasses = c => { A.ell(c, 5, 8, 3, 3, '#2a2a2a'); A.ell(c, 5, 8, 2, 2, '#a8d0e0'); A.ell(c, 11, 8, 3, 3, '#2a2a2a'); A.ell(c, 11, 8, 2, 2, '#a8d0e0'); r(c, 7, 7, 2, 1, '#2a2a2a'); };
  I.medicine = c => { box(c, 3, 3, 10, 10, '#fafafa', '#8a8a8a'); r(c, 7, 5, 2, 6, '#e04040'); r(c, 5, 7, 6, 2, '#e04040'); };
  I.shovel = c => { A.line(c, 3, 3, 10, 10, '#8a5a30'); A.line(c, 4, 3, 11, 10, '#6a4020'); r(c, 2, 2, 3, 2, '#5a3a20'); box(c, 9, 9, 6, 6, '#a8acb0', '#5a5e64', '#d0d4d8'); };
  I.flashlight = c => { box(c, 2, 6, 9, 5, '#3a3a44', '#1a1a20', '#5a5a64'); box(c, 10, 5, 4, 7, '#c8ccd0', '#5a5e64'); r(c, 13, 6, 1, 5, '#fff6c0'); };
  I.powerbank = c => { box(c, 3, 3, 10, 11, '#4a4a54', '#1a1a20', '#6a6a74'); for (let i = 0; i < 3; i++) r(c, 5, 10 - i * 2, 6, 1, '#6ae08a'); r(c, 7, 2, 2, 1, '#888'); };
  I.photo = c => { box(c, 2, 3, 12, 10, '#f8f4e8', '#6a4a30'); r(c, 4, 5, 8, 6, '#9ad0f0'); r(c, 4, 9, 8, 2, '#6ab06a'); p(c, 6, 8, '#5a3a2a'); p(c, 8, 8, '#2a2a2a'); p(c, 10, 8, '#3a2a1a'); };
  I.flowers = c => { [['#ff9ac0', 4, 5], ['#fff', 8, 3], ['#ffd040', 11, 6], ['#b07aff', 7, 7]].forEach(([col, x, y]) => { r(c, x, y + 2, 1, 7, '#3a8a3a'); r(c, x - 1, y, 3, 2, col); }); r(c, 5, 12, 6, 3, '#f0e0c0'); };
  I.keys = c => { A.ell(c, 5, 6, 3, 3, '#e8c860'); A.ell(c, 5, 6, 1, 1, '#000'); r(c, 7, 6, 7, 1, '#e8c860'); r(c, 11, 7, 1, 2, '#e8c860'); r(c, 13, 7, 1, 2, '#e8c860'); };
  I.scarf = c => { r(c, 3, 3, 10, 4, '#4a6ab0'); r(c, 9, 6, 4, 8, '#4a6ab0'); for (let x = 3; x < 13; x += 2) p(c, x, 4, '#b8c8f0'); r(c, 9, 13, 4, 1, '#b8c8f0'); };
  I.money = c => { box(c, 1, 5, 14, 7, '#7ac08a', '#2a6a3a', '#a8e0b0'); A.ell(c, 8, 8, 2, 2, '#2a6a3a'); };
  I.ribbon = c => { r(c, 6, 6, 4, 4, '#d84a5a'); r(c, 2, 4, 4, 4, '#e86a7a'); r(c, 10, 4, 4, 4, '#e86a7a'); r(c, 5, 10, 2, 5, '#d84a5a'); r(c, 9, 10, 2, 5, '#d84a5a'); };
  I.ticket = c => { box(c, 1, 4, 14, 8, '#f0e0b0', '#8a7040'); r(c, 10, 4, 1, 8, '#8a7040'); r(c, 3, 6, 5, 1, '#5a4a30'); r(c, 3, 8, 4, 1, '#5a4a30'); };
  I.uniform = c => { r(c, 4, 2, 8, 12, '#28305a'); r(c, 6, 2, 4, 5, '#f4f4f4'); r(c, 7, 5, 2, 2, '#d84a5a'); r(c, 2, 3, 2, 8, '#28305a'); r(c, 12, 3, 2, 8, '#28305a'); };
  return D;
})();
