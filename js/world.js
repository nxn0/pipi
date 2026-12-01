// First-person world on the pixel runtime: viewpoint graph, hotspots, navigation, people/traffic programs.
G.cam = { ox: 0, oy: 0, shakeT: 0, shake: 0,
  doShake(a, d) { this.shake = Math.max(this.shakeT > 0 ? this.shake : 0, a); this.shakeT = Math.max(this.shakeT, d); },
  update(dt) { const v = document.getElementById('view'); if (this.shakeT > 0) { this.shakeT -= dt; const k = this.shake * Math.min(1, this.shakeT) * (G.PX.B ? (v.clientWidth / 320) : 1); v.style.transform = `translate(${(Math.random() * 2 - 1) * k}px,${(Math.random() * 2 - 1) * k}px)`; } else if (v.style.transform) v.style.transform = ''; },
  panTo() { return Promise.resolve(); }, release() { }, snap() { } };
G.player = { x: 0, y: 0, dir: 'down', lock: 0, hidden: false, forcePose: null, pose: 'idle',
  look() { return G.CH.look(G.looks.haneul, G.state.outfit); }, setPose(p, ms) { this.forcePose = p; if (ms) setTimeout(() => { if (this.forcePose === p) this.forcePose = null; }, ms); }, update() { }, draw() { } };

G.world = (() => {
  const U = G.U, K = PXK;
  const W = { view: null, scene: null, transitioning: false, focus: null, dmg: 0, props: [], spots: [], hover: null, sel: -1, cars: [], walkers: [] };
  W.cellDamageFor = (cell) => { if (!cell) return 0; const md = (G.cfg.minDamage[Math.min(7, G.state.chapterDay)] || {})[cell] || 0; return U.clamp(Math.max(G.state.damage[cell] || 0, md), 0, 4); };
  W.cellOf = (sceneId) => { const g = G.cfg.grid.find(c => c.scenes.includes(sceneId)); return g ? g.id : null; };
  W.cellHere = () => W.scene ? W.cellOf(W.scene.id) : null;
  W.viewFor = (id) => G.V[id] ? id : (G.VDEF[id] || null);

  W.load = function (id) {
    const vid = W.viewFor(id); const v = G.V[vid]; if (!v) { console.error('no view', id); return; }
    const prevScene = W.scene && W.scene.id;
    W.view = v; W.scene = G.SCN[v.scene]; G.state.view = vid; G.state.scene = v.scene;
    W.dmg = W.cellDamageFor(W.cellOf(v.scene));
    W.sel = -1; W.hover = null; W.cars.length = 0; W.walkers.length = 0;
    if (prevScene !== v.scene) {
      G.npcs.enterScene(v.scene);
      G.audio.setAmb(typeof W.scene.amb === 'function' ? W.scene.amb() : (W.scene.amb || 'indoor'));
      G.audio.setMusic(G.story.musicFor(W.scene));
      G.story.onEnterScene(v.scene);
      G.ui.showLoc(W.scene.name);
    } else if (v.name) G.ui.showLoc(v.name);
    G.story.onEnterView && G.story.onEnterView(vid);
    W.rebuild(true);
  };
  W.rebuild = function (fresh) {
    if (!W.view) return; const d0 = W.dmg; W.dmg = W.cellDamageFor(W.cellOf(W.view.scene));
    W.spots = (typeof W.view.hot === 'function' ? W.view.hot(W.dmg) : (W.view.hot || [])).filter(h => !h.when || h.when()); W.props = W.spots;
    if (fresh) G.PX.start(W.view); else G.PX.rebuild();
    G.ui.nav();
  };
  W.go = async function (id, a, b, c2, o = {}) {
    if (W.transitioning) return; const vid = W.viewFor(id); if (!vid) return console.error('go: no view', id);
    W.transitioning = true; G.player.lock++;
    const ms = o.fadeMs || 220;
    await G.ui.fade(1, ms); W.load(vid); G.saveNow(); await G.ui.fade(0, ms + 60);
    G.player.lock--; W.transitioning = false;
  };
  W.navTo = function (dir) { const n = W.view && W.view.nav && W.view.nav[dir]; if (!n || W.transitioning) return; const t = typeof n === 'string' ? { to: n } : n; if (t.when && !t.when()) return; W.goEdge(t); };
  W.goEdge = function (t) {
    const tv = G.V[t.to]; if (!tv) return;
    if (tv.scene !== W.view.scene || t.check) { const block = G.story.exitBlock({ to: tv.scene, from: W.view.scene, view: t.to }); if (block) { G.ui.toast(block); G.audio.sfx.error(); G.cam.doShake(1, .2); return; } }
    if (tv.scene !== W.view.scene && (W.scene.indoor || G.SCN[tv.scene].indoor)) G.audio.sfx.door(); else G.audio.sfx.step(W.scene.indoor ? 'wood' : 'stone');
    W.go(t.to);
  };

  // ---------- hotspots ----------
  W.targets = () => [...W.spots, ...G.npcs.active.filter(n => n._rect && n.talk)];
  W.rectOf = o => o._rect || [o.x, o.y, o.w, o.h];
  W.hitTest = (x, y) => { const T = W.targets(); for (let i = T.length - 1; i >= 0; i--) { const [rx, ry, rw, rh] = W.rectOf(T[i]); if (x >= rx && y >= ry && x < rx + rw && y < ry + rh) return T[i]; } return null; };
  W.findFocus = () => { const T = W.targets(); if (W.hover && T.includes(W.hover)) return (W.focus = W.hover); if (W.sel >= 0 && W.sel < T.length) return (W.focus = T[W.sel]); return (W.focus = null); };
  W.cycle = (k) => { const T = W.targets(); if (!T.length) return; const cur = W.focus ? T.indexOf(W.focus) : -1; W.hover = null; W.sel = ((cur < 0 ? (k > 0 ? -1 : 0) : cur) + k + T.length) % T.length; G.audio.sfx.blip(); };
  W.activate = (o) => { if (!o) return; if (o.go) return W.goEdge({ to: o.go, check: true }); G.story.interact(o); };
  W.checkExits = () => { };

  // ---------- traffic + crowds (state; drawn by the 10 FPS programs) ----------
  W.update = function (dt) {
    const v = W.view; if (!v) return;
    if (v.cars && G.state.chapterDay < 4) for (const L of v.cars) {
      L.t = (L.t ?? Math.random() * 3) - dt;
      if (L.t <= 0) { const panic = G.state.chapterDay === 3 && G.state.flags.hijack; L.t = (panic ? 1 : 2.5) + Math.random() * (panic ? 2 : 5); W.cars.push({ L, x: L.dir > 0 ? L.x0 - L.len : L.x1, ks: U.pick([['h', 'i', 'j', 'k'], ['R', 'T', 'U', 'V'], ['5', '7', '8', '9'], ['0', '2', '3', '4'], ['l', 'm', 'n', 'o'], ['b', 'c', 'd', 'e']]), sp: (panic ? 2 : 1) * (L.sp || 40) * (.8 + Math.random() * .4) }); if (panic && Math.random() < .4) G.audio.sfx.carHonk(); }
    }
    for (let i = W.cars.length - 1; i >= 0; i--) { const c = W.cars[i]; c.x += c.sp * c.L.dir * dt; if (c.x > c.L.x1 + 10 || c.x < c.L.x0 - c.L.len - 10) W.cars.splice(i, 1); }
    const want = v.crowd ? G.npcs.crowdCount(v.scene) : 0;
    if (W.walkers.length < want && Math.random() < dt * 2) { const b = U.pick(v.crowd), beh = G.npcs.crowdBeh(), ltr = Math.random() < .5; W.walkers.push({ b, x: ltr ? b.x0 : b.x1, dir: ltr ? 1 : -1, sp: (beh === 'panic' ? 26 : beh === 'stroll' ? 8 : 4) * b.k * (.8 + Math.random() * .4), L: G.npcs.pedLook(), t: Math.random() * 9, beh, pause: 0 }); }
    for (let i = W.walkers.length - 1; i >= 0; i--) { const w = W.walkers[i]; w.t += dt; if (w.pause > 0) { w.pause -= dt; continue; } w.x += w.sp * w.dir * dt; if (w.beh !== 'panic' && Math.random() < dt * .05) w.pause = 1 + Math.random() * 3; if (w.x < w.b.x0 - 20 || w.x > w.b.x1 + 20) W.walkers.splice(i, 1); }
    G.PX.tick();
    W.drawFocus();
  };

  // ---------- programs called by G.PX.render ----------
  W.drawPeople = function (t) {
    const v = W.view, X = G.PX, F = X.F, ents = [];
    for (const c of W.cars) ents.push({ y: c.L.y, draw: () => K.car(F, Math.round(c.x), c.L.y, c.L.len, { ks: c.ks, dir: c.L.dir }) });
    for (const n of G.npcs.active) {
      n._rect = null; if (n.generic) continue;
      const s = (v.slots || []).find(q => q.npc === n.id); if (!s) continue;
      ents.push({ y: s.y, draw: () => {
        if (n.cat) { n._rect = X.cat(s.x, s.y, s.k, t); return; }
        const sleep = n.beh === 'sleep' || s.pose === 'sleep', pose = sleep ? 'sleep' : s.pose || (n.beh === 'sit' ? 'sit' : n.beh === 'eat' ? 'eat' : n.beh === 'work' ? (Math.floor(t * 1.2) % 2 ? 'interact' : 'idle') : 'idle');
        n._rect = X.figure(n.L, s.x, s.y, s.k, sleep ? 'down' : (s.dir || 'down'), pose, sleep ? 0 : Math.floor(t * 2) % 4);
        if (sleep) n._rect = [s.x - 6 * s.k, s.y - 14 * s.k, 12 * s.k, 10 * s.k];
      } });
    }
    for (const w of W.walkers) ents.push({ y: w.b.y, draw: () => { if (w.b.k >= 1) X.figure(w.L, Math.round(w.x), w.b.y, w.b.k, w.dir > 0 ? 'right' : 'left', w.pause > 0 ? 'idle' : (w.beh === 'panic' ? 'run' : 'walk'), Math.floor(w.t * (w.beh === 'panic' ? 11 : 7)) % 4); else { const h = w.b.h || 7, x = Math.round(w.x); K.rect(F, x, w.b.y - h, 2, h * .55, 'i'); K.rect(F, x, w.b.y - h - 2, 2, 2, 'L'); K.vl(F, x + ((w.t * 6 | 0) & 1), w.b.y - h * .45, h * .45, '2'); } } });
    ents.sort((a, b) => a.y - b.y); for (const e of ents) e.draw();
  };
  W.drawOverlay = function (F, t) {
    if (G.followers.has('cart')) { K.bevel(F, 92, 166, 136, 4, 'm', '1', 'n', 'l'); K.rect(F, 92, 168, 6, 12, 'l'); K.rect(F, 222, 168, 6, 12, 'l'); }
    if (G.followers.has('mom')) G.PX.figure(G.looks.mom, 300, 196, 3, 'left', 'idle', 0);
    if (W.view.id === 'bedroom_bed' && G.story.sleeping) { K.rect(F, 0, 0, 320, 180, '0'); K.hl(F, 0, 90 + Math.round(Math.sin(t) * 2), 320, '2'); }
  };
  // focus outline + hotspot hint dots are DOM (crisp at any scale)
  W.drawFocus = function () {
    const el = document.getElementById('focus'), f = G.ui.canMove() ? W.findFocus() : null;
    if (!f) { el.style.display = 'none'; return; }
    const [x, y, w, h] = W.rectOf(f); Object.assign(el.style, { display: 'block', left: x / 3.2 + '%', top: y / 1.8 + '%', width: w / 3.2 + '%', height: h / 1.8 + '%' });
  };
  W.draw = () => { };
  return W;
})();
