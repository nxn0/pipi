// First-person world: viewpoint graph, cached painted views, hotspots, navigation transitions,
// NPC/crowd/traffic drawing in view, lighting, and player-death check support.
G.cam = { ox: 0, oy: 0, shake: 0, shakeT: 0, x: 0, y: 0,
  doShake(a, d) { this.shake = Math.max(this.shakeT > 0 ? this.shake : 0, a); this.shakeT = Math.max(this.shakeT, d); },
  update(dt) { if (this.shakeT > 0) { this.shakeT -= dt; const k = this.shake * Math.min(1, this.shakeT); this.ox = Math.round((Math.random() * 2 - 1) * k); this.oy = Math.round((Math.random() * 2 - 1) * k); } else this.ox = this.oy = 0; },
  panTo() { return Promise.resolve(); }, release() { }, snap() { }, get rx() { return 0; }, get ry() { return 0; } };

G.player = { x: 0, y: 0, dir: 'down', lock: 0, hidden: false, forcePose: null, pose: 'idle',
  look() { return G.CH.look(G.looks.haneul, G.state.outfit); }, setPose(p, ms) { this.forcePose = p; if (ms) setTimeout(() => { if (this.forcePose === p) this.forcePose = null; }, ms); },
  update() { }, draw() { } };

G.world = (() => {
  const U = G.U, PT = G.PT, R = G.R;
  const W = { view: null, scene: null, transitioning: false, focus: null, dmg: 0, props: [], spots: [], hover: null, sel: -1, trans: null, cars: [], walkers: [] };
  const cache = new Map();
  W.cellDamageFor = (cell) => { if (!cell) return 0; const md = (G.cfg.minDamage[Math.min(7, G.state.chapterDay)] || {})[cell] || 0; return U.clamp(Math.max(G.state.damage[cell] || 0, md), 0, 4); };
  W.cellOf = (sceneId) => { const g = G.cfg.grid.find(c => c.scenes.includes(sceneId)); return g ? g.id : null; };
  W.cellHere = () => W.scene ? W.cellOf(W.scene.id) : null;

  // ---------- static painting cache ----------
  function painted(v) {
    const d = W.dmg, key = v.id + '|' + d + '|' + (v.key ? v.key() : '');
    let e = cache.get(key); if (e) return e;
    const [cv, c] = R.mk(PT.W, PT.H); const meta = { lights: [], beams: [], fires: [], water: null, smoke: [] };
    PT.cam(v.cam || {});
    v.paint(c, d, meta);
    e = { cv, meta }; cache.set(key, e);
    if (cache.size > 60) cache.delete(cache.keys().next().value);
    return e;
  }
  W.clearCache = () => cache.clear();

  // ---------- loading / navigation ----------
  W.viewFor = (id) => G.V[id] ? id : (G.VDEF[id] || null);
  W.load = function (id) {
    const vid = W.viewFor(id); const v = G.V[vid]; if (!v) { console.error('no view', id); return; }
    const prevScene = W.scene && W.scene.id;
    W.view = v; W.scene = G.SCN[v.scene]; G.state.view = vid; G.state.scene = v.scene;
    W.dmg = W.cellDamageFor(W.cellOf(v.scene));
    W.sel = -1; W.hover = null; W.cars.length = 0; W.walkers.length = 0;
    R.clearParticles(); G.env.birds.length = 0;
    if (prevScene !== v.scene) {
      G.npcs.enterScene(v.scene);
      G.audio.setAmb(typeof W.scene.amb === 'function' ? W.scene.amb() : (W.scene.amb || 'indoor'));
      G.audio.setMusic(G.story.musicFor(W.scene));
      if (W.scene.onEnter) W.scene.onEnter();
      G.story.onEnterScene(v.scene);
      G.ui.showLoc(W.scene.name);
    } else if (v.name) G.ui.showLoc(v.name);
    G.story.onEnterView && G.story.onEnterView(vid);
    W.rebuild(); G.ui.nav();
  };
  W.rebuild = function () { if (!W.view) return; W.dmg = W.cellDamageFor(W.cellOf(W.view.scene)); W.spots = (typeof W.view.hot === 'function' ? W.view.hot(W.dmg) : (W.view.hot || [])).filter(h => !h.when || h.when()); W.props = W.spots; G.ui.nav(); };
  W.snapshot = () => { const [cv, c] = R.mk(PT.W, PT.H); c.drawImage(R.cv, 0, 0); return cv; };
  W.go = async function (id, a, b, c2, o = {}) {
    if (W.transitioning) return; const vid = W.viewFor(id); if (!vid) return console.error('go: no view', id);
    W.transitioning = true; G.player.lock++;
    const kind = o.kind || 'fade';
    if (kind === 'fade' || o.fadeMs) { await G.ui.fade(1, o.fadeMs || 260); W.load(vid); G.saveNow(); await G.ui.fade(0, o.fadeMs || 300); }
    else { W.trans = { kind, t: 0, dur: kind === 'up' || kind === 'down' ? .55 : .45, img: W.snapshot() }; W.load(vid); G.saveNow(); await U.wait(W.trans.dur * 1000); W.trans = null; }
    G.player.lock--; W.transitioning = false;
  };
  W.navTo = function (dir) {
    const n = W.view && W.view.nav && W.view.nav[dir]; if (!n || W.transitioning) return;
    const t = typeof n === 'string' ? { to: n } : n; if (t.when && !t.when()) return;
    W.goEdge(t, dir);
  };
  W.goEdge = function (t, dir) {
    const tv = G.V[t.to]; if (!tv) return;
    if (tv.scene !== W.view.scene || t.check) { const block = G.story.exitBlock({ to: tv.scene, from: W.view.scene, view: t.to }); if (block) { G.ui.toast(block); G.audio.sfx.error(); G.cam.doShake(1, .2); return; } }
    if (tv.scene !== W.view.scene && !t.noDoor && (W.scene.indoor || G.SCN[tv.scene].indoor)) G.audio.sfx.door(); else G.audio.sfx.step(W.scene && W.scene.indoor ? 'wood' : 'stone');
    W.go(t.to, 0, 0, 0, { kind: tv.scene !== W.view.scene && (W.scene.indoor !== G.SCN[tv.scene].indoor) ? 'fade' : (dir || 'up') });
  };

  // ---------- hotspots ----------
  function npcRects() {
    const out = [];
    for (const n of G.npcs.active) if (n._rect && n.talk && !n.hidden) out.push(n);
    return out;
  }
  W.targets = () => [...W.spots, ...npcRects()];
  W.rectOf = o => o._rect || [o.x, o.y, o.w, o.h];
  W.hitTest = (x, y) => { const T = W.targets(); for (let i = T.length - 1; i >= 0; i--) { const [rx, ry, rw, rh] = W.rectOf(T[i]); if (x >= rx && y >= ry && x < rx + rw && y < ry + rh) return T[i]; } return null; };
  W.findFocus = () => { const T = W.targets(); if (W.hover && T.includes(W.hover)) return (W.focus = W.hover); if (W.sel >= 0 && W.sel < T.length) return (W.focus = T[W.sel]); return (W.focus = null); };
  W.cycle = (k) => { const T = W.targets(); if (!T.length) return; const cur = W.focus ? T.indexOf(W.focus) : -1; W.hover = null; W.sel = ((cur < 0 ? (k > 0 ? -1 : 0) : cur) + k + T.length) % T.length; G.audio.sfx.blip(); };
  W.activate = (o) => { if (!o) return; if (o.go) return W.goEdge({ to: o.go, check: true }, 'up'); G.story.interact(o); };
  W.checkExits = () => { };

  // ---------- update ----------
  W.update = function (dt) {
    const v = W.view; if (!v) return;
    // side-view traffic
    if (v.cars && G.state.chapterDay < 4) for (const L of v.cars) {
      L.t = (L.t ?? Math.random() * 3) - dt;
      if (L.t <= 0) { const panic = G.state.chapterDay === 3 && G.state.flags.hijack; L.t = (panic ? 1 : 2.5) + Math.random() * (panic ? 2 : 5); W.cars.push({ L, x: L.dir > 0 ? L.x0 - L.len : L.x1, col: U.pick(['#c84a42', '#4a6ab0', '#e8e4dc', '#2a2a30', '#e0b040', '#5a9a6a', '#8a8a92']), sp: (panic ? 2 : 1) * (L.sp || 40) * (.8 + Math.random() * .4) }); if (panic && Math.random() < .4) G.audio.sfx.carHonk(); }
    }
    for (let i = W.cars.length - 1; i >= 0; i--) { const c = W.cars[i]; c.x += c.sp * c.L.dir * dt; if (c.x > c.L.x1 + 10 || c.x < c.L.x0 - c.L.len - 10) W.cars.splice(i, 1); }
    // walkers (crowd bands)
    const want = G.npcs.crowdCount(v.scene) * (v.crowd ? 1 : 0);
    if (v.crowd && W.walkers.length < want && Math.random() < dt * 2) {
      const b = U.pick(v.crowd), beh = G.npcs.crowdBeh(), ltr = Math.random() < .5;
      W.walkers.push({ b, x: ltr ? b.x0 : b.x1, dir: ltr ? 1 : -1, sp: (beh === 'panic' ? 26 : beh === 'stroll' ? 8 : 4) * b.k * (.8 + Math.random() * .4), L: G.npcs.pedLook(), t: Math.random() * 9, beh, pause: 0 });
    }
    for (let i = W.walkers.length - 1; i >= 0; i--) { const w = W.walkers[i]; w.t += dt; if (w.pause > 0) { w.pause -= dt; continue; } w.x += w.sp * w.dir * dt; if (w.beh !== 'panic' && Math.random() < dt * .05) w.pause = 1 + Math.random() * 3; if (w.x < w.b.x0 - 20 || w.x > w.b.x1 + 20) W.walkers.splice(i, 1); }
    if (W.trans) W.trans.t += dt;
  };

  // ---------- draw ----------
  W.draw = function (ctx, t) {
    const v = W.view; if (!v) return;
    const S = painted(v), m = S.meta, d = W.dmg;
    ctx.save(); ctx.translate(G.cam.ox, G.cam.oy);
    G.env.drawSkyFP(ctx, v, t);
    ctx.drawImage(S.cv, 0, 0);
    // water shimmer
    if (m.water) { const [wx, wy, ww, wh] = m.water; for (let i = 0; i < ww * wh / 60; i++) { const x = wx + ((i * 97 + t * 14 * (1 + i % 3)) % ww), y = wy + ((i * 53) % wh); if (Math.sin(t * 2 + i) > .3) PT.r(ctx, x, y, 2 + (i % 3), 1, 'rgba(255,240,210,.35)'); } }
    if (v.dyn) v.dyn(ctx, t, d, m);
    // traffic
    for (const c of W.cars) PT.carSide(ctx, c.x, c.L.y, c.L.len, { col: c.col, dir: c.L.dir });
    // NPCs at slots (sorted by depth)
    const ents = [];
    for (const n of G.npcs.active) {
      n._rect = null; if (n.generic) continue;
      const s = (v.slots || []).find(q => q.npc === n.id); if (!s) continue;
      ents.push({ y: s.y, draw: () => {
        if (n.cat) { drawCatFP(ctx, s.x, s.y, s.k, t); n._rect = [s.x - 6 * s.k, s.y - 8 * s.k, 12 * s.k, 9 * s.k]; return; }
        if (n.beh === 'sleep' || s.pose === 'sleep') { PT.figure(ctx, n.L, s.x, s.y, s.k, 'down', 'sleep', 0); n._rect = [s.x - 6 * s.k, s.y - 14 * s.k, 12 * s.k, 10 * s.k]; return; }
        const pose = s.pose || (n.beh === 'sit' ? 'sit' : n.beh === 'eat' ? 'eat' : n.beh === 'work' ? (Math.floor(t * 1.2) % 2 ? 'interact' : 'idle') : 'idle');
        PT.figure(ctx, n.L, s.x, s.y, s.k, s.dir || 'down', pose, Math.floor(t * 2) % 4); n._rect = [s.x - 7 * s.k, s.y - 25 * s.k, 14 * s.k, 25 * s.k];
      } });
    }
    for (const w of W.walkers) ents.push({ y: w.b.y, draw: () => { if (w.b.k >= 1) PT.figure(ctx, w.L, w.x, w.b.y, w.b.k, w.dir > 0 ? 'right' : 'left', w.pause > 0 ? 'idle' : (w.beh === 'panic' ? 'run' : 'walk'), Math.floor(w.t * (w.beh === 'panic' ? 11 : 7)) % 4); else PT.tiny(ctx, w.x, w.b.y, w.b.h || 7, w.L.top, w.t * 6); } });
    ents.sort((a, b) => a.y - b.y); for (const e of ents) e.draw();
    if (v.fg) v.fg(ctx, t, d, m);
    // fires (animated)
    for (const [fx, fy, fs] of m.fires) { PT.fire(ctx, fx, fy, fs, t); if (Math.random() < .25) R.spawn({ x: fx + (Math.random() - .5) * fs, y: fy - fs, type: 'smoke', col: '#2a2224', vx: 3, vy: -8, life: 3, s: 1 }); if (Math.random() < .2) R.spawn({ x: fx, y: fy - fs * .6, type: 'ember', col: '#ffb04a', vx: (Math.random() - .5) * 8, vy: -14, life: 1.6, add: true }); }
    R.drawParticles(0, 0, false);
    G.env.drawBirds(ctx, 0, 0);
    // lighting
    const lights = [];
    for (const L of m.lights) { const k = G.env.lightOn(L); if (k > .01) lights.push(k === 1 ? L : { ...L, a: (L.a ?? 1) * k }); }
    for (const [fx, fy, fs] of m.fires) lights.push({ x: fx, y: fy - fs * .5, r: fs * 7, col: '#ff7a30', a: .9, flicker: .25, bloom: fs * 1.6 });
    if (v.lightsDyn) v.lightsDyn(lights, t);
    R.lighting(G.env.ambient(W.scene), lights, 0, 0, t);
    // window light beams (day)
    const df = G.env.dayFactor() * (G.story.skyIndex() >= 5 ? .25 : 1);
    if (m.beams.length && df > .05 && !W.scene.outdoor) { ctx.globalCompositeOperation = 'lighter'; for (const b of m.beams) { ctx.globalAlpha = .09 * df; PT.fill(ctx, b, '#ffe8b0'); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    R.bloom(lights, 0, 0, W.scene.outdoor ? 1.2 - G.env.dayFactor() * .7 : .9, t);
    R.drawParticles(0, 0, true);
    const si = G.story.skyIndex();
    if (!W.scene.meadow && si >= 4) { ctx.globalAlpha = Math.min(.16, (si - 3) * .04); ctx.fillStyle = '#3a0408'; ctx.fillRect(0, 0, PT.W, PT.H); ctx.globalAlpha = 1; }
    // first-person overlays: cart handles / Mom beside you
    if (G.followers.has('cart')) { PT.r(ctx, 92, 168, 6, 12, '#8a5a30'); PT.r(ctx, 222, 168, 6, 12, '#8a5a30'); PT.r(ctx, 92, 168, 136, 3, '#6a4020'); PT.r(ctx, 92, 168, 136, 1, '#b07a48'); }
    if (G.followers.has('mom')) PT.figure(ctx, G.looks.mom, 300, 196, 3, 'left', 'idle', 0);
    R.vignette(W.scene.meadow ? .22 : (.32 + Math.min(.35, si * .05)), si >= 6 && !W.scene.meadow ? '20,0,4' : '0,0,0');
    // hotspot hints + focus outline
    const T = W.targets(), f = W.findFocus();
    if (G.ui.canMove()) for (const o of T) { const [rx, ry, rw, rh] = W.rectOf(o); const cx = rx + rw / 2, cy = ry + Math.min(6, rh / 2); const a = o === f ? 1 : .35 + Math.sin(t * 3 + rx) * .2; ctx.globalAlpha = a; PT.r(ctx, cx - 1, cy, 3, 1, '#fff6c8'); PT.r(ctx, cx, cy - 1, 1, 3, '#fff6c8'); ctx.globalAlpha = 1; }
    if (f && G.ui.canMove()) { const [rx, ry, rw, rh] = W.rectOf(f); ctx.strokeStyle = 'rgba(255,240,190,.75)'; ctx.lineWidth = 1; ctx.setLineDash([2, 2]); ctx.lineDashOffset = -t * 8; ctx.strokeRect(Math.round(rx) + .5, Math.round(ry) + .5, Math.round(rw) - 1, Math.round(rh) - 1); ctx.setLineDash([]); }
    // view transition overlay
    if (W.trans) { const tr = W.trans, k = U.smooth(Math.min(1, tr.t / tr.dur)); ctx.globalAlpha = 1 - k;
      if (tr.kind === 'up') { const s = 1 + k * .35; ctx.drawImage(tr.img, PT.W / 2 * (1 - s), PT.H * .55 * (1 - s), PT.W * s, PT.H * s); }
      else if (tr.kind === 'down') { const s = 1 - k * .2; ctx.drawImage(tr.img, PT.W / 2 * (1 - s), PT.H / 2 * (1 - s), PT.W * s, PT.H * s); }
      else ctx.drawImage(tr.img, (tr.kind === 'left' ? 1 : -1) * k * PT.W * .5, 0);
      ctx.globalAlpha = 1; }
    ctx.restore();
  };
  function drawCatFP(ctx, x, gy, k, t) {
    const c = '#f0ece4', s = '#d8a060'; const P = (dx, dy, w, h, col) => PT.r(ctx, x + dx * k, gy + dy * k, w * k, h * k, col);
    G.A.ell(ctx, x, gy, 6 * k, 1.5 * k, 'rgba(0,0,0,.3)');
    P(-5, -6, 9, 4, c); P(-4, -6, 3, 2, s); P(-5, -2, 2, 2, c); P(2, -2, 2, 2, c); P(3, -9, 5, 4, c); P(3, -10, 1, 1, c); P(7, -10, 1, 1, c); P(4, -8, 1, 1, '#2a2a2a'); P(6, -8, 1, 1, '#2a2a2a'); P(5, -7, 1, 1, '#f08a9a');
    const tw = Math.sin(t * 3) > 0 ? 1 : 0; P(-7, -9 + tw, 2, 4, s);
  }
  return W;
})();
