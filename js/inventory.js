// Inventory (bag): items, using/eating, phone & journal access.
G.inv = (() => {
  const U = G.U, el = U.el, A = G.A;
  A.icons.wcan = c => { A.box(c, 2, 6, 9, 8, '#5aa0d8', '#1a4a7a', '#8ac8f0'); A.line(c, 10, 8, 14, 4, '#5aa0d8'); A.line(c, 10, 9, 14, 5, '#1a4a7a'); A.r(c, 4, 3, 6, 2, '#1a4a7a'); };
  const items = {
    phone: { name: 'Phone', desc: 'Your phone. Cracked corner from last winter. [F]', icon: 'phone', act: 'Open', use() { G.phone.open(); return false; }, keep: true },
    journal: { name: 'Journal', desc: 'A brown notebook. You write in it every night. [J]', icon: 'journal', act: 'Open', use() { G.journal.open(); return false; }, keep: true },
    bag: { name: 'School bag', desc: 'Navy, with a pink keychain Mei gave you.', icon: 'bag', keep: true },
    textbook: { name: 'Textbooks', desc: 'Literature, maths, history. Heavy.', icon: 'textbook', keep: true },
    homework: { name: 'Homework', desc: 'Maths worksheet. Number 7 is still wrong.', icon: 'homework', keep: true },
    lunch: { name: 'Lunchbox', desc: 'Mom packed kimbap and apple slices.', icon: 'lunch', act: 'Eat', use() { G.inv.eat(40, 0, 'Kimbap. Mom always cuts it too thick.'); return true; } },
    water: { name: 'Bottled water', desc: 'Half a litre. Clean.', icon: 'water', act: 'Drink', use() { G.inv.eat(0, 45, 'You drink slowly, making it last.'); return true; } },
    bread: { name: 'Bread', desc: 'A soft roll from the bakery.', icon: 'bread', act: 'Eat', use() { G.inv.eat(35, 0, 'Still a little sweet.'); return true; } },
    ramen: { name: 'Instant ramen', desc: 'You could eat it dry if you had to.', icon: 'ramen', act: 'Eat', use() { G.inv.eat(45, -5, 'Dry and salty. It helps.'); return true; } },
    can: { name: 'Canned peaches', desc: 'The label is scorched.', icon: 'can', act: 'Eat', use() { G.inv.eat(35, 15, 'Sweet syrup. You save none of it.'); return true; } },
    catfood: { name: 'Cat food', desc: 'Tuna flavour. For Mochi.', icon: 'catfood' },
    book: { name: 'Library book', desc: '"The Little Prince". Two weeks overdue.', icon: 'book' },
    clip: { name: 'Star hairclip', desc: "Mei's. Yellow plastic star, a little bent.", icon: 'clip', keep: true },
    glasses: { name: "Dad's glasses", desc: 'Left lens cracked. He can’t see a thing without them.', icon: 'glasses', keep: true },
    medicine: { name: 'Medicine', desc: 'Fever reducer and bandages.', icon: 'medicine', keep: true },
    shovel: { name: 'Garden shovel', desc: "Dad's. The handle is worn smooth.", icon: 'shovel', keep: true },
    flashlight: { name: 'Flashlight', desc: 'Weak yellow beam.', icon: 'flashlight', keep: true },
    powerbank: { name: 'Power bank', desc: 'Charges the phone once.', icon: 'powerbank', act: 'Charge', use() { G.state.battery = Math.min(100, G.state.battery + 60); G.ui.toast('Phone charged.'); G.audio.sfx.select(); return true; } },
    photo: { name: 'Family photo', desc: 'All four of you at the river, two summers ago. Everyone is squinting.', icon: 'photo', keep: true },
    flowers: { name: 'Wildflowers', desc: 'White, yellow, pink.', icon: 'flowers' },
    scarf: { name: "Mom's scarf", desc: 'Blue wool. It still smells like her.', icon: 'scarf', keep: true },
    wcan: { name: 'Watering can', desc: 'Full.', icon: 'wcan' },
    ticket: { name: 'Old ticket', desc: 'NORTH LINE · ONE WAY. The date is smudged.', icon: 'ticket', keep: true },
  };
  const I = { items, sel: 0, open: false };
  I.has = id => G.state.inv.includes(id);
  I.count = id => G.state.inv.filter(x => x === id).length;
  I.add = (id, quiet) => { G.state.inv.push(id); if (!quiet) { G.ui.toast('Got: ' + items[id].name, 'item'); G.audio.sfx.pickup(); } if (I.open) I.render(); };
  I.remove = id => { const i = G.state.inv.indexOf(id); if (i >= 0) G.state.inv.splice(i, 1); if (I.open) I.render(); };
  I.eat = (hu, th, msg) => {
    const s = G.state; s.hunger = Math.min(100, s.hunger + hu); s.thirst = U.clamp(s.thirst + th, 0, 100);
    G.audio.sfx[th > hu ? 'water' : 'eat'](); G.ui.toast(msg); G.player.setPose('eat', 1400);
    G.story.onEat(hu, th);
  };
  function stacked() {
    const m = new Map(); for (const id of G.state.inv) m.set(id, (m.get(id) || 0) + 1);
    return [...m.entries()];
  }
  I.render = function () {
    const grid = el('inv-grid'); grid.innerHTML = '';
    const list = stacked(); I.sel = U.clamp(I.sel, 0, Math.max(0, list.length - 1));
    list.forEach(([id, n], i) => {
      const b = document.createElement('button'); b.className = 'slot' + (i === I.sel ? ' sel' : '');
      b.innerHTML = `<img src="${A.iconURL(items[id].icon)}" alt="">${n > 1 ? `<span class="n">${n}</span>` : ''}`;
      b.onclick = () => { I.sel = i; G.audio.sfx.blip(); I.render(); };
      b.ondblclick = () => I.useSel();
      grid.appendChild(b);
    });
    for (let i = list.length; i < 20; i++) { const d = document.createElement('div'); d.className = 'slot empty'; grid.appendChild(d); }
    el('inv-money').textContent = '₩' + G.state.money.toLocaleString();
    const cur = list[I.sel];
    const it = cur && items[cur[0]];
    el('inv-name').textContent = it ? it.name : '';
    el('inv-text').textContent = it ? it.desc : 'Empty.';
    const act = el('inv-actions'); act.innerHTML = '';
    if (it && (it.act || it.use)) { const b = document.createElement('button'); b.textContent = it.act || 'Use'; b.onclick = () => I.useSel(); act.appendChild(b); }
  };
  I.useSel = function () {
    const list = stacked(); const cur = list[I.sel]; if (!cur) return;
    const it = items[cur[0]]; if (!it.use) return;
    if (['water', 'bread', 'ramen', 'can', 'lunch'].includes(cur[0]) && G.state.chapterDay < G.cfg.story.hijackDay && cur[0] !== 'lunch') { G.ui.toast('Not hungry right now. Save it.'); return; }
    const consumed = it.use(); if (consumed && !it.keep) I.remove(cur[0]);
    if (I.open) I.render();
  };
  I.toggle = function () { I.open ? G.ui.closePanel('inv') : (I.open = true, I.render(), G.ui.openPanel('inv')); };
  I.key = function () {
    const a = G.input.axis(); const n = stacked().length;
    if (!I._ax) { if (a.x > .5) { I.sel = Math.min(n - 1, I.sel + 1); I.render(); G.audio.sfx.blip(); } if (a.x < -.5) { I.sel = Math.max(0, I.sel - 1); I.render(); G.audio.sfx.blip(); } if (a.y > .5) { I.sel = Math.min(n - 1, I.sel + 5); I.render(); } if (a.y < -.5) { I.sel = Math.max(0, I.sel - 5); I.render(); } }
    I._ax = Math.abs(a.x) > .5 || Math.abs(a.y) > .5;
    if (G.input.pressed('interact')) I.useSel();
  };
  return I;
})();
