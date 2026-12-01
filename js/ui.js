// HUD, prompts, toasts, fades, cards, panels, pause & title menus, touch layout.
G.ui = (() => {
  const U = G.U, el = U.el;
  const UI = { panel: null, paused: false, hudT: 0, lastPrompt: '', fading: false };
  UI.canMove = () => !!G.world.view && !G.dlg.active && !UI.panel && !G.phone.isOpen && !UI.paused && !G.world.transitioning && !G.story.busy && !UI.holding && !G.story.sleeping && !G.story.awaitGetUp && G.state && !G.state.ending;

  // ---------- fades / flashes / cards ----------
  UI.fade = (v, ms = 300) => new Promise(res => {
    const f = el('fx-fade'); f.style.transitionDuration = ms + 'ms'; f.style.opacity = v;
    setTimeout(res, ms + 20);
  });
  UI.flash = () => { const f = el('fx-flash'); f.style.transition = 'none'; f.style.opacity = .9; void f.offsetWidth; f.style.transition = 'opacity 1.2s'; f.style.opacity = 0; };
  UI.flashWhite = (ms) => new Promise(res => { const f = el('fx-flash'); f.style.transition = `opacity ${ms / 2}ms`; f.style.opacity = 1; setTimeout(() => { f.style.opacity = 0; setTimeout(res, ms / 2); }, ms / 2); });
  UI.cardFlash = (a, b, ms = 2000) => new Promise(res => {
    const c = el('card'); el('card-a').textContent = a; el('card-b').textContent = b; el('card-c').innerHTML = '';
    c.className = 'show' + (a ? '' : ' quote'); setTimeout(() => { c.className = 'out' + (a ? '' : ' quote'); setTimeout(() => { c.className = 'hidden'; res(); }, 700); }, ms);
  });
  UI.endCard = (a, b, btns, complete) => {
    const c = el('card'); el('card-a').textContent = a; el('card-b').textContent = b;
    const m = el('card-c'); m.innerHTML = '';
    btns.forEach(([t, fn]) => { const bt = document.createElement('button'); bt.textContent = t; bt.onclick = () => { G.audio.sfx.select(); c.className = 'hidden'; fn(); }; m.appendChild(bt); });
    c.className = 'show end' + (complete ? ' complete' : '');
    el('hud').classList.add('hidden'); el('touch').classList.add('hidden');
  };
  UI.showLoc = (name) => { if (!name) return; const l = el('hud-loc'); l.textContent = name; l.classList.remove('show'); void l.offsetWidth; l.classList.add('show'); };

  // ---------- toasts ----------
  UI.toast = (msg, kind = '', onclick) => {
    const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = msg;
    if (onclick) { t.classList.add('click'); t.onclick = () => { onclick(); t.remove(); }; }
    const box = el('toasts'); box.appendChild(t); while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => t.classList.add('out'), 4200); setTimeout(() => t.remove(), 4800);
  };
  // ---------- timed action progress ----------
  UI.hold = (label, secs, cb) => {
    UI.holding = true; const h = el('hud-hold'); h.classList.remove('hidden'); h.dataset.label = label;
    const bar = h.firstElementChild; bar.style.transition = 'none'; bar.style.width = '0%'; void bar.offsetWidth;
    bar.style.transition = `width ${secs}s linear`; bar.style.width = '100%';
    setTimeout(() => { h.classList.add('hidden'); UI.holding = false; cb(); }, secs * 1000);
  };

  // ---------- HUD ----------
  UI.refreshHud = () => {
    if (!G.state) return;
    const q = G.quests.current();
    const sleeping = G.story.sleeping || G.story.awaitGetUp;
    el('hud-obj-lbl').textContent = q ? (q.type === 'main' ? q.title.toUpperCase() : q.type === 'timed' ? 'TIMED · ' + q.title.toUpperCase() : 'SIDE · ' + q.title.toUpperCase()) : 'FREE TIME';
    el('hud-obj-text').textContent = sleeping ? (G.story.awaitGetUp ? 'Get out of bed' : 'Wake up') : (q ? q.text : 'Explore.');
    el('hud-obj').className = 'hud-card ' + (G.journal.stage() >= 2 ? 'dark' : '');
    const hj = G.state.flags.hijack;
    el('hud-bars').style.display = hj ? '' : 'none';
    el('hud-cd').classList.toggle('hidden', !G.state.cd.active || G.state.meadow.inside);
    UI.tick(true);
  };
  UI.tick = (force) => {
    const s = G.state; if (!s) return;
    el('hud-time').textContent = G.clock.str();
    el('hud-day').textContent = 'DAY ' + G.clock.day();
    if (s.cd.active) { const t = el('hud-cd-time'); t.textContent = U.fmtCd(s.cd.remaining); el('hud-cd').classList.toggle('low', s.cd.remaining < 15);
      const here = G.world.cellHere(), danger = !s.meadow.inside && here && s.cd.possible.includes(here);
      el('hud-cd').classList.toggle('danger', !!danger); el('hud-cd').querySelector('.lbl').textContent = danger ? 'YOU ARE IN A MARKED ZONE' : 'NEXT';
      if (danger && s.cd.remaining < 20 && UI._warned !== s.cd.count) { UI._warned = s.cd.count; UI.toast('Your zone (' + here + ') is on the grid. Move to another district!', 'danger'); G.audio.sfx.heartbeat(); } }
    el('hud-hunger').firstElementChild.style.width = s.hunger + '%'; el('hud-thirst').firstElementChild.style.width = s.thirst + '%';
    if (s.meadow.inside && s.meadow.deadline) { el('hud-day').textContent = 'DAY ' + G.clock.day() + ' · ☼'; }
    if (G.quests.active('burial') && s.meadow.deadline && !s.meadow.gone && !G.story.sleeping) {
      const q = G.quests.current(); if (q && q.id === 'burial') el('hud-obj-text').textContent = q.text + '  (door: ' + U.fmtTime(s.meadow.deadline - s.t).replace(':', 'h') + 'm left)';
    }
  };
  UI.prompt = () => {
    let txt = '';
    if (UI.canMove()) { const f = G.world.findFocus(); if (f) txt = f.go ? 'Go: ' + (f.label || G.V[f.go].name || G.SCN[G.V[f.go].scene].name || 'Inside') : G.story.label(f.id, f); }
    else if ((G.story.sleeping || G.story.awaitGetUp) && !G.story.busy && !G.dlg.active) txt = G.story.sleepPrompt();
    else G.world.focus = null;
    if (txt !== UI.lastPrompt) { UI.lastPrompt = txt; el('hud-prompt').classList.toggle('hidden', !txt); el('hud-prompt-text').textContent = txt; el('tb-e').classList.toggle('glow', !!txt); }
  };
  UI.update = (dt) => {
    UI.hudT -= dt; if (UI.hudT <= 0) { UI.hudT = 0.25; UI.tick(); const hideNav = UI.inTitle || !G.state || !!G.state.ending || G.story.sleeping || G.story.awaitGetUp; el('nav').classList.toggle('hidden', hideNav); el('touch').classList.toggle('hidden', !G.input.touch || UI.inTitle || !!(G.state && G.state.ending)); }
    UI.prompt();
  };

  // ---------- panels ----------
  UI.openPanel = (id) => { UI.closeAll(); UI.panel = id; el(id).classList.remove('hidden'); G.audio.sfx.select(); };
  UI.closePanel = (id) => { el(id).classList.add('hidden'); if (UI.panel === id) UI.panel = null; if (id === 'inv') G.inv.open = false; if (id === 'journal') G.journal.open = false; G.audio.sfx.back(); };
  UI.closeAll = () => { for (const id of ['inv', 'journal']) if (!el(id).classList.contains('hidden')) UI.closePanel(id); };
  UI.pause = (on) => {
    UI.paused = on; el('pause').classList.toggle('hidden', !on);
    if (on) { G.clock.paused++; syncVol('vol'); } else G.clock.paused--;
  };
  function syncVol(prefix) {
    const v = G.save.settings();
    for (const k of ['master', 'music', 'sfx']) { const i = el(prefix + '-' + k); i.value = v[k]; i.oninput = () => { const s = G.save.settings(); s[k] = +i.value; G.save.saveSettings(s); G.audio.setVolumes(s); }; }
  }
  UI.handleKeys = () => {
    const I = G.input;
    if (I.pressed('pause')) {
      if (G.phone.isOpen) G.phone.close();
      else if (UI.panel) UI.closePanel(UI.panel);
      else if (!G.state.ending) UI.pause(!UI.paused);
      return;
    }
    if (UI.paused || G.state.ending) return;
    if (G.dlg.active) return;
    if (I.pressed('phone')) { if (G.phone.isOpen) G.phone.close(); else if (!G.story.busy && !G.story.sleeping) { UI.closeAll(); G.phone.open(); } }
    if (I.pressed('inv')) { if (!G.phone.isOpen && !G.story.busy) { if (UI.panel === 'journal') UI.closePanel('journal'); G.inv.toggle(); } }
    if (I.pressed('journal')) { if (!G.phone.isOpen && !G.story.busy) { if (UI.panel === 'inv') UI.closePanel('inv'); G.journal.toggle(); } }
    if (UI.panel === 'inv') G.inv.key();
    if (UI.panel === 'journal') G.journal.key();
    for (const k of ['up', 'down', 'left', 'right']) if (I.pressed('n_' + k) && UI.canMove()) G.world.navTo(k);
    if (I.pressed('cycle') && UI.canMove()) G.world.cycle(1);
    if (I.pressed('cyclePrev') && UI.canMove()) G.world.cycle(-1);
    if (UI.canMove() && I.pressed('interact')) { const f = G.world.focus; if (f) G.world.activate(f); }
  };
  // navigation arrows around the view
  UI.nav = () => {
    const v = G.world.view; const r = G.R.rect || { x: 0, y: 0, w: innerWidth, h: innerHeight };
    for (const k of ['up', 'down', 'left', 'right']) {
      const b = el('nav-' + k); const n = v && v.nav && v.nav[k]; const t = n && (typeof n === 'string' ? { to: n } : n);
      const ok = t && (!t.when || t.when()) && G.state && !G.state.ending;
      b.classList.toggle('hidden', !ok);
      if (!ok) continue;
      b.querySelector('span').textContent = t.label || (G.V[t.to] && (G.V[t.to].name || G.SCN[G.V[t.to].scene].name)) || '';
      const pad = G.R.portrait ? [innerWidth * .3, Math.min(innerHeight - 150, r.y + r.h + (innerHeight - r.y - r.h) * .55)] : null;
      const pos = pad ? { left: [pad[0] - 104, pad[1]], right: [pad[0] + 104, pad[1]], up: [pad[0], pad[1] - 30], down: [pad[0], pad[1] + 88] }[k]
        : { left: [r.x + 6, r.y + r.h * .5], right: [r.x + r.w - 6, r.y + r.h * .5], up: [r.x + r.w * .5, r.y + r.h * .74], down: [r.x + r.w * .5, r.y + r.h - 6] }[k];
      b.style.left = pos[0] + 'px'; b.style.top = pos[1] + 'px';
    }
  };
  document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('#nav button').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); G.audio.init(); if (UI.canMove()) G.world.navTo(b.dataset.n); })));
  function faceDir(f) {
    const p = G.player; const fx = f.drawEnt ? f.x : f.x + (f.w || 0) / 2, fy = f.drawEnt ? f.y : f.y + (f.h || 0) / 2;
    const dx = fx - p.x, dy = fy - p.y; if (Math.abs(dx) > Math.abs(dy) * 1.3) return dx > 0 ? 'right' : 'left'; return dy > 0 ? 'down' : 'up';
  }

  // ---------- layout / touch ----------
  UI.layout = () => {
    const touch = G.input.touch;
    document.body.classList.toggle('touch', touch);
    el('touch').classList.toggle('hidden', !touch || UI.inTitle || !!(G.state && G.state.ending));
    el('nav').classList.toggle('hidden', UI.inTitle || !G.state || !!G.state.ending); UI.nav && G.world && UI.nav();
    document.body.classList.toggle('portrait', window.innerHeight > window.innerWidth);
  };
  window.addEventListener('resize', () => UI.layout());

  // ---------- title ----------
  UI.title = () => {
    UI.inTitle = true; el('title').classList.remove('hidden'); el('hud').classList.add('hidden'); el('touch').classList.add('hidden');
    el('t-continue').style.display = G.save.has() ? '' : 'none';
    el('title-menu').classList.remove('hidden'); el('title-settings').classList.add('hidden');
    drawTitleBg();
    if (/[?&]debug/.test(location.search)) {
      const d = el('title-debug'); d.classList.remove('hidden'); d.innerHTML = 'DEBUG · start day: ' + [1, 2, 3, 4, 5, 6, 7].map(n => `<button data-dd="${n}">${n}</button>`).join('') + ' <button data-dd="m">meadow</button>';
      d.querySelectorAll('button').forEach(b => b.onclick = () => { G.audio.init(); G.debugStart(b.dataset.dd); });
    }
  };
  function drawTitleBg() {
    const cv = el('title-bg'); const w = 240, h = 135; cv.width = w; cv.height = h; const c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5fb4ea'); g.addColorStop(.55, '#c9ecff'); g.addColorStop(.56, '#e9883e'); g.addColorStop(1, '#3e0a12');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    G.A.skyline(c, 0, 56, w, 22, 12, 0, '#7a9ac0');
    c.fillStyle = '#2a1418'; c.fillRect(0, 78, w, 1);
    G.A.skyline(c, 0, 78, w, 18, 13, 3, '#1a0a0e');
    c.fillStyle = '#120608'; c.fillRect(0, 96, w, 40);
    G.A.ell(c, 180, 30, 5, 5, '#fff6d8');
    const L = G.CH.look(G.looks.haneul, 'uniform');
    c.drawImage(G.CH.frame(L, 'up', 'idle', 0), 112, 102);
    for (let i = 0; i < 30; i++) { c.fillStyle = i % 3 ? '#ff8a3a' : '#ffc04a'; c.fillRect((i * 37) % w, 100 + (i * 13) % 34, 1, 1); }
  }
  UI.init = () => {
    el('title-menu').querySelectorAll('button').forEach(b => b.onclick = () => {
      G.audio.init(); G.audio.sfx.select();
      const a = b.dataset.t;
      if (a === 'new') { if (G.save.has() && !confirm('Start a new game? Your current save will be overwritten.')) return; G.newGame(); }
      if (a === 'continue') G.continueGame();
      if (a === 'settings') { el('title-menu').classList.add('hidden'); el('title-settings').classList.remove('hidden'); syncVol('tvol'); }
    });
    el('title-settings').querySelector('[data-t=back]').onclick = () => { el('title-menu').classList.remove('hidden'); el('title-settings').classList.add('hidden'); };
    el('pause').querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      const a = b.dataset.p; G.audio.sfx.select();
      if (a === 'resume') UI.pause(false);
      if (a === 'save') { G.saveNow(); UI.toast('Saved.'); }
      if (a === 'title') { G.saveNow(); UI.pause(false); G.toTitle(); }
    });
    document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => UI.closePanel(b.dataset.close));
    el('hud-cd').onclick = () => { if (UI.canMove()) G.phone.open('ypt'); };
    el('hud-obj').onclick = () => { if (UI.canMove()) G.journal.toggle(); };
  };
  UI.death = (cell) => new Promise(res => {
    const b = el('fx-blood'); b.className = 'on';
    UI.endCard('YOU DIED', `The blast tore through ${G.cfg.grid.find(g => g.id === cell).name}. You were inside the marked zone.`, [['Try again', () => { b.className = ''; G.retry(); }], ['Title screen', () => { b.className = ''; G.toTitle(); }]]);
    res();
  });
  UI.hideTitle = () => { UI.inTitle = false; el('title').classList.add('hidden'); el('hud').classList.remove('hidden'); UI.layout(); };
  return UI;
})();
