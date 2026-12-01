// Boot, main loop (requestAnimationFrame + delta time), save/load glue.
(() => {
  G.time = 0;
  G.state = null;
  let last = performance.now(), saveT = 0;

  G.saveNow = () => { if (G.state && !G.state.ending) { G.state.px = G.player.x; G.state.py = G.player.y; G.state.dir = G.player.dir; G.save.write(G.state); } };
  G.newGame = () => { G.save.clear(); G.ui.hideTitle(); G.story.newGame(); G.ui.refreshHud(); };
  G.applyLoaded = (s) => {
    G.state = s; G.ui.hideTitle();
    G.story.sleeping = false; G.story.awaitGetUp = false; G.story.busy = false;
    G.player.hidden = false; G.player.forcePose = null; G.player.lock = 0; G.clock.paused = 0;
    G.world.load(s.view || s.scene);
    if (!s.flags.awake && s.scene === 'bedroom') { G.story.sleeping = true; G.world.load('bedroom_bed'); }
    if (s.scene === 'meadow') s.meadow.inside = true;
    G.ui.refreshHud();
    G.ui.fade(0, 600);
  };
  G.retry = () => { const s = G.save.loadSafe() || G.save.loadCheckpoint(); if (!s) return G.toTitle(); s.ending = null; G.state = null; G.applyLoaded(s); G.ui.layout(); G.ui.toast('You made it out this time. Watch the grid.'); };
  G.continueGame = () => { const s = G.save.load(); if (!s) return G.newGame(); G.applyLoaded(s); };
  G.loadCheckpoint = () => { const s = G.save.loadCheckpoint(); if (!s) return G.toTitle(); s.ending = null; G.applyLoaded(s); G.saveNow(); };
  G.toTitle = () => { G.phone.close(); G.ui.closeAll(); G.state = null; G.ui.fade(0, 10); G.ui.title(); G.audio.setMusic('none'); G.audio.setAmb('none'); };

  // Debug: jump to a chapter day with plausible prior state (?debug)
  G.debugStart = (d) => {
    G.ui.hideTitle();
    const s = G.state = G.save.fresh(); G.msgs.seed();
    const meadow = d === 'm'; d = meadow ? 6 : +d;
    const f = s.flags;
    if (d >= 4) { f.hijack = true; f.hijackT = 2 * 1440 + 660; f.hijackDay = 3; s.ypt.hijacked = true; s.ypt.tab = 'x'; s.cd.active = true; s.cd.interval = G.cfg.countdownFor(d - 3); s.cd.remaining = 90; s.cd.possible = ['C2', 'C3', 'A3']; s.cd.target = 'C2'; s.damage.C2 = 2; s.damage.C3 = 1; G.ypt.chat('—', 'LOCATIONS WILL BE UPDATED.'); }
    if (d >= 5) { f.meiDead = true; f.meiMissing = true; f.foundClip = true; f.meiAftermath = true; s.inv.push('clip'); s.damage.A2 = 2; }
    if (d >= 6) { f.dadLeft = true; f.dadLost = true; f.foundCar = true; f.houseHit = true; f.inShelter = true; s.inv.push('glasses'); s.damage.A1 = 3; s.damage.B2 = 3; }
    if (d >= 7) { f.momDead = true; f.momDeathT = 5 * 1440 + 900; f.meadowDone = true; f.meadowExitT = 6 * 1440 + 400; s.meadow = { open: true, deadline: 6 * 1440 + 900, inside: false, exited: true, gone: true, buried: true, flowers: true }; s.cd.random = true; }
    s.t = (d - 1) * 1440 + 8 * 60;
    if (meadow) {
      f.momDead = true; f.momDeathT = s.t; s.cd.random = true; s.meadow = { open: true, deadline: s.t + 1440, inside: false, exited: false, gone: false, buried: false };
      s.chapterDay = 6; G.quests.start('burial', true); G.quests.step('burial', 'shovel', true); G.quests.step('burial', 'cart', true);
      s.inv.push('shovel'); f.shovel = true; f.cartTaken = true; s.followers = ['cart']; s.outfit = 'coat';
      G.world.load('alley'); G.ui.refreshHud(); return;
    }
    if (d === 7) { s.chapterDay = 7; s.outfit = 'coat'; G.quests.start('escape', true); G.world.load('school'); G.ui.refreshHud(); return; }
    G.story.startDay(d, true);
  };

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; G.time += dt;
    try {
      if (G.state && !G.ui.inTitle) {
        G.ui.handleKeys();
        const dm = G.ui.paused ? 0 : G.clock.update(dt);
        if (!G.ui.paused) {
          if (dm > 0) G.countdown.advance(dm);
          G.dlg.update(dt);
          G.npcs.update(dt); G.world.update(dt);
          G.env.update(dt, G.world.scene); G.R.updateParticles(dt, G.time);
          G.cam.update(dt);
          G.story.update(dt, dm); G.ypt.update(dt, dm); G.phone.update(dt, dm); G.quests.update();
          saveT += dt; if (saveT > G.cfg.autosaveSec) { saveT = 0; G.saveNow(); }
        }
        G.world.draw(G.R.ctx, G.time);
        G.ui.update(dt);
      }
      G.audio.update(dt);
    } catch (e) { console.error(e); if (!G._errShown) { G._errShown = true; G.ui.toast('Error: ' + e.message); } }
    requestAnimationFrame(frame);
  }

  window.addEventListener('load', () => {
    G.input.init(); G.dlg.init(); G.phone.init(); G.journal.init(); G.ui.init();
    G.audio.setVolumes(G.save.settings());
    G.ui.title(); G.ui.layout();
    document.addEventListener('visibilitychange', () => { if (document.hidden) { G.saveNow(); if (G.state && !G.ui.paused && !G.ui.inTitle && !G.state.ending) G.ui.pause(true); } });
    window.addEventListener('beforeunload', () => G.saveNow());
    requestAnimationFrame(frame);
  });
})();
