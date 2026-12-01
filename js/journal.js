// Physical journal: tasks, diary entries, people. Visual style evolves with the story.
G.journal = (() => {
  const el = G.U.el;
  const J = { tab: 'tasks', open: false };
  J.write = function (text, day) {
    const d = day || G.state.chapterDay;
    G.state.diary.push({ d, cd: G.clock.day(), time: G.clock.str(), text });
  };
  J.stage = () => { const d = G.state.chapterDay; if (d <= 2) return 0; if (d === 3) return 1; if (d <= 5) return 2; if (d === 6) return 3; return 4; };
  const people = () => {
    const f = G.state.flags, d = G.state.chapterDay;
    return [
      ['Mom', f.momDead ? 'She is under the big tree now, where it is always spring.' : d >= 6 ? 'Fever. She keeps saying she is fine.' : d >= 5 && f.houseHit ? 'Hurt her leg when the ceiling came down.' : 'Works at the clinic. Makes too much breakfast.', f.momDead],
      ['Dad', f.dadLeft ? (d >= 6 ? 'Missing. I check my phone every hour.' : 'Went to get medicine. Not back yet.') : 'Leaves before I wake up. Tells terrible jokes.', false],
      ['Mei', f.meiDead ? 'I still have her star clip.' : f.meiMissing ? 'Where are you?' : 'Ten. Loves Mochi more than anyone.', f.meiDead],
      ['Jiwoo', d >= 4 ? 'Her family drove south. Last message day 3.' : 'Best friend since first grade. Always hungry.', false],
      ['Minjun', d >= 4 ? 'Left with his uncle. No signal since.' : 'Sits behind me. Pretends not to study.', false],
      ['Grandma Oh', d >= 5 ? 'At the shelter. Shares her barley tea.' : 'Next door. Grows the best peonies on the hill.', false],
      ['Mochi', d >= 4 && d < 7 ? 'Haven’t seen her since.' : 'The school cat. Orange spot on her back.', false],
    ];
  };
  J.render = function () {
    const book = el('jr-book'); book.className = 'js' + J.stage();
    const L = el('jr-left'), R = el('jr-right');
    document.querySelectorAll('#jr-tabs button').forEach(b => b.classList.toggle('on', b.dataset.jt === J.tab));
    const day = G.clock.day();
    const head = `<div class="jr-date">Day ${day} · ${G.clock.str()}</div>`;
    if (J.tab === 'tasks') {
      const list = G.quests.list();
      const grp = t => list.filter(q => q.type === t && (q.q.state === 'active' || (q.q.state !== 'active' && day - Math.floor(q.q.started / 1440) - 1 < 1)));
      const fmt = q => {
        const st = q.q.state;
        let s = `<div class="jq ${st}"><div class="jq-t">${st === 'done' ? '☑' : st === 'failed' || st === 'dropped' ? '☒' : '☐'} ${q.title}</div>`;
        if (st === 'active') s += q.steps.map(([k, t]) => `<div class="jq-s ${q.q.steps[k] ? 'ok' : ''}">${q.q.steps[k] ? '✓' : '·'} ${t}</div>`).join('');
        if (q.timed && st === 'active' && q.id === 'burial' && G.state.meadow.deadline) s += `<div class="jq-dl">The door: until ${G.U.fmtTime(G.state.meadow.deadline)} (day ${Math.floor(G.state.meadow.deadline / 1440) + 1})</div>`;
        if (q.deadline && st === 'active') s += `<div class="jq-dl">by ${G.U.fmtTime(q.deadline())}</div>`;
        return s + '</div>';
      };
      const main = grp('main'), side = grp('side').concat(grp('timed'));
      L.innerHTML = head + `<h3>${J.stage() >= 2 ? 'STAY ALIVE' : 'TO DO'}</h3>` + (main.map(fmt).join('') || '<p class="muted">Nothing yet.</p>');
      R.innerHTML = `<h3>${J.stage() >= 2 ? 'IF I CAN' : 'ALSO'}</h3>` + (side.map(fmt).join('') || '<p class="muted">—</p>') + J.doodle();
    } else if (J.tab === 'diary') {
      const ents = G.state.diary.slice(-6);
      const half = Math.ceil(ents.length / 2);
      const f = e => `<div class="jd"><div class="jd-h">Day ${e.cd} — ${e.time}</div><p>${e.text}</p></div>`;
      L.innerHTML = head + (ents.slice(0, half).map(f).join('') || '<p class="muted">Empty pages.</p>');
      R.innerHTML = ents.slice(half).map(f).join('');
    } else {
      const P = people();
      L.innerHTML = head + P.slice(0, 4).map(([n, t, x]) => `<div class="jp ${x ? 'gone' : ''}"><b>${n}</b><p>${t}</p></div>`).join('');
      R.innerHTML = P.slice(4).map(([n, t, x]) => `<div class="jp ${x ? 'gone' : ''}"><b>${n}</b><p>${t}</p></div>`).join('');
    }
  };
  J.doodle = () => ['<div class="doodle d-star">☆ ☆</div>', '<div class="doodle d-star">☆</div>', '<div class="doodle d-scrib">~~~~</div>', '<div class="doodle d-scrib">—</div>', ''][J.stage()];
  J.toggle = function () { J.open ? G.ui.closePanel('journal') : (J.open = true, J.render(), G.ui.openPanel('journal'), G.audio.sfx.page()); };
  J.init = function () {
    document.querySelectorAll('#jr-tabs button').forEach(b => b.onclick = () => { J.tab = b.dataset.jt; G.audio.sfx.page(); J.render(); });
  };
  J.key = function () {
    const a = G.input.axis(); const tabs = ['tasks', 'diary', 'people'];
    if (!J._ax && Math.abs(a.x) > .5) { J.tab = tabs[(tabs.indexOf(J.tab) + (a.x > 0 ? 1 : 2)) % 3]; G.audio.sfx.page(); J.render(); }
    J._ax = Math.abs(a.x) > .5;
  };
  return J;
})();
