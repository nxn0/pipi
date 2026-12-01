// Reusable dialogue system: portraits, typewriter text, choices. Promise-based.
G.dlg = (() => {
  const U = G.U, el = U.el;
  const D = { active: false, queue: [], cur: null, shown: 0, done: false, choices: null, sel: 0, resolve: null };
  let box, nameEl, textEl, chEl, por, pctx, nextEl;
  D.init = () => {
    box = el('dlg'); nameEl = el('dlg-name'); textEl = el('dlg-text'); chEl = el('dlg-choices'); por = el('dlg-portrait'); pctx = por.getContext('2d'); nextEl = el('dlg-next');
    box.addEventListener('click', e => { if (e.target.tagName !== 'BUTTON') G.input.push('interact'); });
  };
  function lookFor(who) {
    if (!who || who === 'narr') return null;
    if (who === 'me') return G.player.look();
    if (typeof who === 'object') return who;
    return G.looks[who] || null;
  }
  function norm(l) {
    if (Array.isArray(l)) { if (l.length === 2) return { who: l[0], text: l[1] }; return { who: l[0], mood: l[1], text: l[2] }; }
    if (typeof l === 'string') return { who: 'narr', text: l };
    return l;
  }
  function show(l) {
    D.cur = l; D.shown = 0; D.done = false; D.tick = 0;
    const L = lookFor(l.who);
    box.classList.toggle('narr', !L);
    if (L) { pctx.clearRect(0, 0, 32, 32); pctx.drawImage(G.CH.portrait(L, l.mood || 'neutral'), 0, 0); por.style.display = ''; nameEl.textContent = l.name || (l.who === 'me' ? 'Haneul' : L.name); }
    else { por.style.display = 'none'; nameEl.textContent = l.name || ''; }
    textEl.textContent = ''; chEl.innerHTML = ''; nextEl.style.visibility = 'hidden';
    D.choices = l.choices || null; D.sel = 0;
  }
  function renderChoices() {
    chEl.innerHTML = '';
    D.choices.forEach((c, i) => {
      const b = document.createElement('button'); b.textContent = c; b.className = i === D.sel ? 'sel' : '';
      b.onclick = (e) => { e.stopPropagation(); pick(i); };
      chEl.appendChild(b);
    });
  }
  function pick(i) { G.audio.sfx.select(); D.lastChoice = i; D.choices = null; advance(); }
  function advance() {
    if (D.queue.length) { show(D.queue.shift()); return; }
    D.active = false; box.classList.add('hidden'); G.ui.refreshHud();
    const r = D.resolve; D.resolve = null; r && r(D.lastChoice);
  }
  D.say = function (lines) {
    lines = lines.map(norm);
    return new Promise(res => {
      D.queue = lines.slice(1); D.resolve = res; D.lastChoice = -1; D.active = true; box.classList.remove('hidden');
      G.input.clear(); show(lines[0]); G.ui.refreshHud();
    });
  };
  D.choose = function (who, text, options, mood) { return D.say([{ who, text, choices: options, mood }]); };
  D.update = function (dt) {
    if (!D.active || !D.cur) return;
    const t = D.cur.text;
    if (!D.done) {
      D.tick += dt * (D.cur.slow ? 22 : 48);
      const n = Math.min(t.length, Math.floor(D.tick));
      if (n !== D.shown) { if ((n % 2) === 0 && t[n - 1] !== ' ') G.audio.sfx.type(); D.shown = n; textEl.textContent = t.slice(0, n); }
      if (n >= t.length) { D.done = true; if (D.choices) renderChoices(); else nextEl.style.visibility = 'visible'; }
    }
    if (D.choices && D.done) {
      const a = G.input.axis();
      if (G.input.pressed('up') || (a.y < -0.5 && !D._ax)) { D.sel = (D.sel + D.choices.length - 1) % D.choices.length; renderChoices(); G.audio.sfx.blip(); }
      else if (a.y > 0.5 && !D._ax) { D.sel = (D.sel + 1) % D.choices.length; renderChoices(); G.audio.sfx.blip(); }
      D._ax = Math.abs(a.y) > 0.5;
      if (G.input.pressed('interact')) pick(D.sel);
      return;
    }
    if (G.input.pressed('interact')) {
      if (!D.done) { D.shown = t.length; D.tick = t.length; textEl.textContent = t; D.done = true; if (D.choices) renderChoices(); else nextEl.style.visibility = 'visible'; }
      else { G.audio.sfx.blip(); advance(); }
    }
  };
  return D;
})();
