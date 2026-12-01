// Bombing countdown: schedule shrinks daily (config), becomes random after Mom's death.
// Bombings damage grid cells; they never kill the player.
G.countdown = (() => {
  const U = G.U;
  const C = {};
  const cs = () => G.state.cd;
  C.daysSinceHijack = () => Math.max(0, G.clock.day() - (G.state.flags.hijackDay || G.cfg.story.hijackDay));
  C.nextInterval = function () {
    if (cs().random) {
      const B = G.cfg.countdown.random, tot = B.reduce((a, b) => a + b.w, 0); let r = Math.random() * tot;
      for (const b of B) { if ((r -= b.w) <= 0) return b.min + Math.random() * (b.max - b.min); }
      return 30;
    }
    return G.cfg.countdownFor(C.daysSinceHijack());
  };
  C.start = function () {
    const c = cs(); c.active = true; c.interval = C.nextInterval(); c.remaining = c.interval; C.pickPossible();
  };
  C.pickPossible = function (forced) {
    const ids = G.story.allowedCells();
    const c = cs(); const n = 3 + (Math.random() * 2 | 0);
    const set = new Set(forced ? [forced] : []);
    let g2 = 0; while (set.size < n && g2++ < 40) set.add(U.pick(G.cfg.grid.map(g => g.id)));
    c.possible = [...set];
    const here = G.world.cellHere && G.world.cellHere();
    let pool = ids; if (here && c.remaining < 25 && ids.length > 1) pool = ids.filter(i => i !== here);
    c.target = forced || U.pick(pool);
    if (!c.possible.includes(c.target)) c.possible[0] = c.target;
    return C._after();
  };
  C._after = function () { const c = cs();
    if (G.state.forceNext) { c.target = G.state.forceNext; if (!c.possible.includes(c.target)) c.possible[0] = c.target; }
  };
  C.force = function (cell, inMinutes) {
    const c = cs(); G.state.forceNext = cell; c.target = cell; if (!c.possible.includes(cell)) c.possible[0] = cell;
    if (inMinutes != null) c.remaining = Math.min(c.remaining, inMinutes);
  };
  C.setRandom = function () { cs().random = true; const c = cs(); c.interval = C.nextInterval(); c.remaining = Math.min(c.remaining, c.interval); };
  C.advance = function (dm, o = {}) {
    const c = cs(); if (!c.active) return;
    if (G.state.meadow.inside) o = { silent: true };
    c.remaining -= dm;
    let guard = 0;
    while (c.remaining <= 0 && guard++ < 50) {
      const over = -c.remaining;
      const dead = C.detonate(o.silent);
      if (dead) return;
      c.interval = C.nextInterval(); c.remaining = c.interval - over;
      C.pickPossible();
      if (!o.silent && !G.story.busy) G.save.safe(G.state);
    }
  };
  C.detonate = function (silent) {
    const c = cs(); const cell = c.target || 'C2';
    const scripted = !!G.state.forceNext;
    G.state.forceNext = null;
    G.state.damage[cell] = Math.min(4, (G.state.damage[cell] || 0) + 1);
    c.hits.push({ cell, t: G.state.t }); if (c.hits.length > 40) c.hits.shift();
    c.count++; G.state.stats.bombs++;
    G.ypt.onBomb(cell);
    G.story.onBomb(cell, silent);
    if (silent) return;
    const here = G.world.scene && G.world.cellOf(G.world.scene.id) === cell;
    G.audio.sfx.boom(here);
    G.cam.doShake(here ? 6 : 2, here ? 1.6 : 1.2);
    G.env.flash = here ? 1.2 : 0.25;
    if (here && !scripted && !G.story.busy && !G.state.meadow.inside) { G.story.die(cell); return true; }
    if (here) {
      G.ui.flash(); G.player.setPose('sit', 1600); G.ui.toast('The ground heaves. You’re thrown down — but you’re alive.');
      for (let i = 0; i < 60; i++) G.R.spawn({ x: G.cam.x + Math.random() * G.R.W, y: G.cam.y - 10, type: 'dust', col: G.U.pick(['#8a7a6a', '#5a4a40', '#aa9a88']), vx: (Math.random() - .5) * 30, vy: 30 + Math.random() * 50, g: 40, life: 3, s: 1 + (Math.random() * 2 | 0), fg: true });
      setTimeout(() => G.world.rebuild(), 400);
    } else {
      G.ui.toast(`A blast somewhere in ${G.cfg.grid.find(g => g.id === cell).name}.`);
    }
  };
  return C;
})();
