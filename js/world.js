// Scene runtime: building, cached backgrounds, collision (spatial hash), y-sorted rendering, exits, interaction.
G.world = (() => {
  const U = G.U, A = G.A;
  const W = { scene: null, props: [], solids: [], hash: new Map(), ents: [], transitioning: false, focus: null, dmg: 0 };
  const HS = 32;
  const sortBuf = [];

  W.cellDamageFor = (cell) => {
    if (!cell) return 0;
    const md = (G.cfg.minDamage[Math.min(7, G.state.chapterDay)] || {})[cell] || 0;
    return U.clamp(Math.max(G.state.damage[cell] || 0, md), 0, 4);
  };
  W.cellOf = (sceneId) => { const g = G.cfg.grid.find(c => c.scenes.includes(sceneId)); return g ? g.id : null; };

  function addSolid(x, y, w, h, ref) {
    const i = W.solids.length; W.solids.push({ x, y, w, h, ref });
    for (let gx = Math.floor(x / HS); gx <= Math.floor((x + w) / HS); gx++) for (let gy = Math.floor(y / HS); gy <= Math.floor((y + h) / HS); gy++) {
      const k = gx * 10007 + gy; let b = W.hash.get(k); if (!b) W.hash.set(k, b = []); b.push(i);
    }
  }
  W.build = function () {
    const sc = this.scene; this.dmg = this.cellDamageFor(sc.cell);
    const d = this.dmg;
    const def = sc.build ? sc.build(d) : {};
    this.props = (def.props || sc.props || []).filter(p => !p.when || p.when()).map(p => {
      const D = G.P[p.k]; if (!D) { console.warn('missing prop', p.k); return null; }
      return { ...p, D, w: D.w, h: D.h, base: p.y + (p.base != null ? p.base : (D.base != null ? D.base : D.h)), frame: 0 };
    }).filter(Boolean);
    this.spots = (def.spots || sc.spots || []).filter(s => !s.when || s.when());
    this.exits = def.exits || sc.exits || [];
    this.lightsStatic = def.lights || sc.lights || [];
    this.solids = []; this.hash.clear();
    (def.solids || sc.solids || []).forEach(s => addSolid(s[0], s[1], s[2], s[3]));
    for (const p of this.props) {
      if (p.nocol || p.D.flat) continue; const c = p.col || p.D.col; if (!c || !c[2]) continue;
      addSolid(p.x + c[0], p.y + c[1], c[2], c[3], p);
    }
    // bounds
    addSolid(-16, -16, sc.w + 32, 16 + (sc.top || 0)); addSolid(-16, sc.h, sc.w + 32, 16); addSolid(-16, 0, 16, sc.h); addSolid(sc.w, 0, 16, sc.h);
    // bg cache
    const bgKey = 'bg_' + sc.id + '_' + d + '_' + (sc.bgKey ? sc.bgKey() : '');
    this.bg = A.cached(bgKey, sc.w, sc.h, (c, w, h) => {
      sc.bg(c, d, w, h);
      for (const p of this.props) if (p.D.flat && !p.D.dyn) c.drawImage(spriteOf(p, d), p.x, p.y);
    });
    this.flatDyn = this.props.filter(p => p.D.flat && p.D.dyn);
    this.sprites = this.props.filter(p => !p.D.flat && !p.fg);
    this.fgs = this.props.filter(p => p.fg);
  };
  W.rebuild = function () { if (this.scene) { const keep = this.scene; this.build(); } };

  function spriteOf(p, d, f = 0) {
    const vk = p.v ? JSON.stringify(p.v) : '';
    const dd = p.dmg != null ? p.dmg : d;
    return A.cached('pr_' + p.k + vk + '_' + dd + '_' + f, p.D.w, p.D.h, (c, w, h) => p.D.draw(c, w, h, p.v || {}, dd, f));
  }
  W.spriteOf = spriteOf;

  // ---------- collision ----------
  W.blocked = function (x, y, w, h) {
    const res = [];
    for (let gx = Math.floor(x / HS); gx <= Math.floor((x + w) / HS); gx++) for (let gy = Math.floor(y / HS); gy <= Math.floor((y + h) / HS); gy++) {
      const b = this.hash.get(gx * 10007 + gy); if (!b) continue;
      for (const i of b) { const s = this.solids[i]; if (x < s.x + s.w && x + w > s.x && y < s.y + s.h && y + h > s.y) return true; }
    }
    return false;
  };
  W.move = function (e, dx, dy) {
    const bw = e.bw || 8, bh = 4;
    const tryAt = (x, y) => !this.blocked(x - bw / 2, y - bh, bw, bh);
    if (dx) {
      if (tryAt(e.x + dx, e.y)) e.x += dx;
      else if (!dy) { for (const n of [1, -1, 2, -2, 3, -3]) if (tryAt(e.x + dx, e.y + n)) { e.y += n * 0.5; break; } }
    }
    if (dy) {
      if (tryAt(e.x, e.y + dy)) e.y += dy;
      else if (!dx) { for (const n of [1, -1, 2, -2, 3, -3]) if (tryAt(e.x + n, e.y + dy)) { e.x += n * 0.5; break; } }
    }
  };
  W.surface = function (x, y) { const s = this.scene; if (!s) return 'stone'; return typeof s.surface === 'function' ? s.surface(x, y) : (s.surface || 'stone'); };

  // ---------- scene loading ----------
  W.load = function (id, sx, sy, dir) {
    const sc = G.SC[id]; if (!sc) { console.error('no scene', id); return; }
    if (this.scene && this.scene.onLeave) this.scene.onLeave();
    this.scene = sc; G.state.scene = id;
    const p = G.player; if (sx != null) { p.x = sx; p.y = sy; } if (dir) p.dir = dir;
    G.R.clearParticles(); G.env.birds.length = 0;
    this.build();
    G.npcs.enterScene(id);
    G.cam.target = p; G.cam.release(); G.cam.snap();
    G.audio.setAmb(typeof sc.amb === 'function' ? sc.amb() : (sc.amb || 'indoor'));
    G.audio.setMusic(G.story.musicFor(sc));
    if (sc.onEnter) sc.onEnter();
    G.story.onEnterScene(id);
    G.ui.showLoc(sc.name);
  };
  W.go = async function (id, sx, sy, dir, o = {}) {
    if (this.transitioning) return; this.transitioning = true;
    G.player.lock++;
    if (!o.instant) { G.audio.sfx.door(); await G.ui.fade(1, o.fadeMs || 260); }
    this.load(id, sx, sy, dir);
    G.followers.arrive(sx, sy);
    G.saveNow();
    if (!o.instant) await G.ui.fade(0, o.fadeMs || 300);
    G.player.lock--; this.transitioning = false;
  };

  // ---------- interaction ----------
  W.findFocus = function () {
    const p = G.player; const [fx, fy] = p.facePoint();
    let best = null, bd = 1e9;
    const consider = (o, rx, ry, rw, rh) => {
      const cxp = U.clamp(fx, rx, rx + rw), cyp = U.clamp(fy, ry, ry + rh);
      const dd = Math.hypot(cxp - fx, cyp - fy);
      const dp = Math.hypot(U.clamp(p.x, rx, rx + rw) - p.x, U.clamp(p.y - 4, ry, ry + rh) - (p.y - 4));
      const s = Math.min(dd, dp + 3);
      if (s < 10 && s < bd) { bd = s; best = o; }
    };
    for (const pr of this.props) {
      if (!pr.id) continue; if (!G.story.canInteract(pr.id, pr)) continue;
      const b = pr.ib || [pr.D.col ? pr.D.col[0] : 0, pr.D.col ? pr.D.col[1] : 0, pr.D.col ? pr.D.col[2] : pr.w, pr.D.col ? pr.D.col[3] : pr.h];
      consider(pr, pr.x + b[0], pr.y + b[1], b[2], b[3]);
    }
    for (const s of this.spots) { if (!G.story.canInteract(s.id, s)) continue; consider(s, s.x, s.y, s.w, s.h); }
    for (const n of G.npcs.active) { if (!n.talk || n.hidden) continue; if (!G.story.canInteract('npc_' + n.id, n)) continue; consider(n, n.x - 6, n.y - 18, 12, 20); }
    this.focus = best;
    return best;
  };
  W.checkExits = function () {
    if (this.transitioning) return;
    const p = G.player; if (p.lock) return;
    const fx = p.x - 4, fy = p.y - 4;
    for (const e of this.exits) {
      if (fx < e.x + e.w && fx + 8 > e.x && fy < e.y + e.h && fy + 4 > e.y) {
        // must be moving toward exit dir (prevents bounce)
        const v = { up: p.vy < 0, down: p.vy > 0, left: p.vx < 0, right: p.vx > 0 }[e.dir || 'down'];
        if (!v) continue;
        const block = G.story.exitBlock(e);
        if (block) { G.ui.toast(block); const back = { up: [0, 6], down: [0, -6], left: [6, 0], right: [-6, 0] }[e.dir || 'down']; p.x += back[0]; p.y += back[1]; return; }
        this.go(e.to, e.sx, e.sy, e.face || e.dir);
        return;
      }
    }
  };

  // ---------- lights ----------
  W.collectLights = function () {
    const out = [], d = this.dmg;
    const add = (L, mul = 1) => { const k = G.env.lightOn(L) * mul; if (k <= 0.01) return; out.push(k === 1 ? L : { ...L, a: (L.a == null ? 1 : L.a) * k }); };
    for (const p of this.props) if (p.D.light && !p.off) for (const L of p.D.light(p, p.v || {}, p.dmg != null ? p.dmg : d)) add(L);
    for (const L of this.lightsStatic) add(L);
    if (this.scene.lightsDyn) for (const L of this.scene.lightsDyn()) add(L);
    G.npcs.lights(out);
    return out;
  };

  // ---------- render ----------
  W.draw = function (ctx, t) {
    const sc = this.scene; if (!sc) return;
    const cx = G.cam.rx, cy = G.cam.ry, R = G.R, Wd = R.W, Hd = R.H;
    ctx.fillStyle = sc.void || '#0b0a10'; ctx.fillRect(0, 0, Wd, Hd);
    G.env.drawSky(ctx, sc, cx, cy);
    // bg (visible region only)
    const sx = Math.max(0, cx), sy = Math.max(0, cy), sw = Math.min(sc.w - sx, Wd - (sx - cx)), sh = Math.min(sc.h - sy, Hd - (sy - cy));
    if (sw > 0 && sh > 0) ctx.drawImage(this.bg, sx, sy, sw, sh, sx - cx, sy - cy, sw, sh);
    for (const p of this.flatDyn) { ctx.save(); ctx.translate(p.x - cx, p.y - cy); p.D.draw(ctx, p.D.w, p.D.h, p.v || {}, this.dmg, 0); ctx.restore(); }
    if (sc.drawFlat) sc.drawFlat(ctx, cx, cy, t);
    // y-sorted
    sortBuf.length = 0;
    for (const p of this.sprites) { if (p.x + p.w < cx - 8 || p.x > cx + Wd + 8 || p.y + p.h < cy - 8 || p.y > cy + Hd + 8) continue; sortBuf.push(p); }
    G.npcs.collect(sortBuf, cx, cy);
    G.followers.collect(sortBuf);
    if (!G.player.hidden) sortBuf.push(G.player);
    sortBuf.sort((a, b) => (a.base != null ? a.base : a.y) - (b.base != null ? b.base : b.y));
    const fr = Math.floor(t * 2.2);
    for (const o of sortBuf) {
      if (o === G.player) o.draw(ctx, cx, cy);
      else if (o.drawEnt) o.drawEnt(ctx, cx, cy, t);
      else {
        const f = o.D.frames ? (fr + (o.x | 0)) % o.D.frames : 0;
        if (o.D.dyn) { ctx.save(); ctx.translate(o.x - cx, o.y - cy); o.D.draw(ctx, o.w, o.h, o.v || {}, this.dmg, f); ctx.restore(); }
        else ctx.drawImage(spriteOf(o, this.dmg, f), Math.round(o.x - cx), Math.round(o.y - cy));
        if (o.over) o.over(ctx, o.x - cx, o.y - cy, t);
      }
    }
    for (const p of this.fgs) ctx.drawImage(spriteOf(p, this.dmg, 0), Math.round(p.x - cx), Math.round(p.y - cy));
    if (sc.drawFg) sc.drawFg(ctx, cx, cy, t);
    G.env.drawCloudShadows(ctx, sc, cx, cy);
    G.env.drawBirds(ctx, cx, cy);
    R.drawParticles(cx, cy, false);
    // lighting
    const lights = this.collectLights();
    R.lighting(G.env.ambient(sc), lights, cx, cy, t);
    R.bloom(lights, cx, cy, sc.outdoor ? (1.2 - G.env.dayFactor() * .7) : .8, t);
    R.drawParticles(cx, cy, true);
    // story overlays (tint / heat)
    const si = G.story.skyIndex();
    if (!sc.meadow && si >= 4) { ctx.globalAlpha = Math.min(.18, (si - 3) * .04); ctx.fillStyle = '#3a0408'; ctx.fillRect(0, 0, Wd, Hd); ctx.globalAlpha = 1; }
    R.vignette(sc.meadow ? .25 : (.35 + Math.min(.35, si * .05)), si >= 6 && !sc.meadow ? '20,0,4' : '0,0,0');
    // interaction marker
    if (this.focus && !G.player.lock && G.ui.canMove()) {
      const f = this.focus; let mx, my;
      if (f.drawEnt) { mx = f.x; my = f.y - 30; } else if (f.D) { mx = f.x + f.w / 2; my = f.y - 4; } else { mx = f.x + f.w / 2; my = f.y - 6; }
      my += Math.sin(t * 5) * 1.5;
      ctx.fillStyle = '#fff6c0'; ctx.fillRect(Math.round(mx - cx) - 1, Math.round(my - cy), 3, 1); ctx.fillRect(Math.round(mx - cx), Math.round(my - cy) + 1, 1, 1);
    }
  };
  return W;
})();
