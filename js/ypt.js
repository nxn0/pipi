// YPT productivity app — normal tabs (timer/groups/stats) and the hijacked tab (countdown, grid, live chat).
G.ypt = (() => {
  const U = G.U;
  const Y = { chatT: 3 };
  const s = () => G.state.ypt;
  const names = ['minseo_07', 'study.bear', 'jh_lee', 'night_owl22', 'yuna★', 'kkk_hoon', 'sleepy.dal', 'parkbyul', 'ttaengg', 'rain_on_b2', 'hwa.ng', 'nobody', 'seoyeon_k', 'mathsucks', 'drift3r', 'ojj', 'blue_hour'];
  const pools = {
    early: ['what is this tab??', 'is this an update', 'i cant close it', 'my timer is gone', 'anyone else???', 'this is a prank right', 'the countdown is real?', 'my whole school is seeing it', 'report it to YPT support', 'support page doesnt load', 'everyone in my class got it', 'why is my district on the grid'],
    panic: ['where do we go', 'stay away from the highlighted squares', 'the roads are jammed', 'is the bridge open?', 'my mom isnt answering', 'trains stopped', 'they said on tv to stay inside', 'tv is just static now', 'pls if anyone is near riverside', 'i can hear it from here', 'my building is shaking', 'we are in the basement', 'praying', 'how is this even possible', 'dont trust the grid it lies', 'it doesnt lie. it was right every time'],
    late: ['anyone still here', 'water at the school shelter', 'dont go near central', 'its so quiet', 'the sky', 'i miss my sister', 'is anyone near north line', 'heard trains still run on the old line', 'cant feel my hands', 'stay together', 'the timer is getting shorter', 'i stopped counting', '...', 'hello?'],
    random: ['it changed again', 'it was 40 sec', 'theres no pattern anymore', 'dont sleep', 'hold on', 'the old north line. go.', 'anyone', 'the sky wont come back', 'still here', 'still here', 'still here'],
  };
  Y.pool = () => { const d = G.state.chapterDay; if (G.state.cd.random) return pools.random.concat(pools.late); if (d >= 5) return pools.late; if (d >= 4) return pools.panic; return pools.early.concat(pools.panic.slice(0, 5)); };
  Y.chat = function (user, text, me) { G.state.chat.push({ u: user, t: text, me: !!me, at: G.state.t }); if (G.state.chat.length > 80) G.state.chat.shift(); Y.dirty = true; };
  Y.hijack = function () {
    s().hijacked = true; s().tab = 'x'; s().running = false;
    Y.chat('—', 'LOCATIONS WILL BE UPDATED.');
    for (let i = 0; i < 4; i++) Y.chat(U.pick(names), U.pick(pools.early));
  };
  Y.onBomb = function (cell) {
    if (!s().hijacked) return;
    const nm = G.cfg.grid.find(g => g.id === cell).name;
    Y.chat('—', `${cell} ✕`);
    Y.chat(U.pick(names), U.pick([`it hit ${nm.toLowerCase()}`, `${cell} again??`, `${cell}. oh god`, `i felt that`, `was anyone in ${cell}`]));
  };
  Y.update = function (dt, dm) {
    if (s().running && !s().hijacked) { s().studyToday += dm; s().total += dm; if (s().studyToday >= 30 && G.quests.active('study')) G.quests.step('study', 'study'); }
    if (!s().hijacked || G.state.meadow.inside) return;
    Y.chatT -= dt;
    if (Y.chatT <= 0) { Y.chatT = G.state.chapterDay >= 5 ? 5 + Math.random() * 10 : 2 + Math.random() * 5; Y.chat(U.pick(names), U.pick(Y.pool())); }
  };

  // ---------- rendering ----------
  Y.render = function (root) {
    const hj = s().hijacked, meadow = G.state.meadow.inside;
    const tabs = [['timer', 'TIMER'], ['groups', 'GROUPS'], ['stats', 'STATS']];
    let html = `<div class="ypt ${hj ? 'hj' : ''}"><div class="ypt-head"><span class="ypt-logo">YPT</span><span class="ypt-sub">${hj ? '' : 'Yeolpumta'}</span></div><div class="ypt-tabs">`;
    for (const [k, n] of tabs) html += `<button data-yt="${k}" class="${s().tab === k ? 'on' : ''} ${hj ? 'lock' : ''}">${n}</button>`;
    if (hj) html += `<button data-yt="x" class="on xt">▓▒░</button>`;
    html += '</div><div class="ypt-body">';
    if (hj) {
      if (meadow) html += `<div class="ypt-nosig">NO SIGNAL<br><span>${'—'.repeat(6)}</span></div>`;
      else {
        const c = G.state.cd, here = G.world.cellOf(G.state.scene);
        html += `<div class="ypt-cd"><div class="lbl">NEXT</div><div class="cdt" id="ypt-cdt">${U.fmtCd(c.remaining)}</div></div><div class="ypt-grid">`;
        for (const g of G.cfg.grid) {
          const hits = c.hits.filter(h => h.cell === g.id).length, pos = c.possible.includes(g.id);
          html += `<div class="cell ${pos ? 'pos' : ''} ${hits ? 'hit' : ''} ${here === g.id ? 'me' : ''}"><b>${g.id}</b><i>${g.name}</i>${hits ? `<em>✕${hits}</em>` : ''}${here === g.id ? '<u>●</u>' : ''}</div>`;
        }
        html += `</div><div class="ypt-chat" id="ypt-chat">${Y.chatHTML()}</div><form class="ypt-in" id="ypt-form"><input id="ypt-input" type="text" maxlength="60" placeholder="say something" autocomplete="off"><button>➤</button></form>`;
      }
    } else if (s().tab === 'timer') {
      html += `<div class="ypt-timer"><div class="tt">TODAY</div><div class="big">${U.fmtCd(s().studyToday)}</div><button id="ypt-go" class="${s().running ? 'stop' : 'go'}">${s().running ? '■ STOP' : '▶ START'}</button><div class="subj">${['Maths', 'Literature', 'History'][G.clock.day() % 3]} · goal 3:00:00</div></div>`;
    } else if (s().tab === 'groups') {
      const me = s().studyToday, ppl = [['Jiwoo', 132 + G.clock.day() * 8], ['seoyeon_k', 260], ['Minjun', 41 + G.clock.day() * 3], ['Haneul (you)', me], ['parkbyul', 95]].sort((a, b) => b[1] - a[1]);
      html += `<div class="ypt-grp"><div class="gname">2-B Grinders ✎</div>${ppl.map(([n, m], i) => `<div class="row ${n.includes('you') ? 'me' : ''}"><span>${i + 1}. ${n}</span><span>${U.fmtCd(m)}</span></div>`).join('')}</div>`;
    } else {
      html += `<div class="ypt-stats"><div class="tt">THIS WEEK</div><div class="bars">${[2.1, 3.4, 1.2, 2.8, 0.6, 0, 0].map((v, i) => `<div><i style="height:${Math.min(100, (i === (G.clock.day() + 1) % 7 ? s().studyToday / 60 : v) * 25)}%"></i><span>${'MTWTFSS'[i]}</span></div>`).join('')}</div><div class="tot">Total: ${U.fmtCd(s().total + 4000)}</div></div>`;
    }
    html += '</div></div>';
    root.innerHTML = html;
    root.querySelectorAll('[data-yt]').forEach(b => b.onclick = () => {
      if (hj && b.dataset.yt !== 'x') { G.audio.sfx.error(); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 300); G.phone.banner('YPT', 'This tab is unavailable.'); return; }
      s().tab = b.dataset.yt; G.audio.sfx.blip(); Y.render(root);
    });
    const go = root.querySelector('#ypt-go'); if (go) go.onclick = () => { s().running = !s().running; G.audio.sfx.select(); if (!G.quests.has('study') && G.state.chapterDay < 3) G.quests.start('study'); Y.render(root); };
    const form = root.querySelector('#ypt-form');
    if (form) form.onsubmit = e => { e.preventDefault(); const i = root.querySelector('#ypt-input'); const v = i.value.trim(); if (v) { Y.chat('haneul_0412', v, true); G.audio.sfx.blip(); i.value = ''; G.story.onChatSend(v); } Y.updateLive(root); };
    const ch = root.querySelector('#ypt-chat'); if (ch) ch.scrollTop = ch.scrollHeight;
    Y.dirty = false;
  };
  Y.chatHTML = () => G.state.chat.slice(-30).map(m => `<div class="cm ${m.me ? 'me' : ''} ${m.u === '—' ? 'sys' : ''}"><b>${m.u}</b> ${m.t.replace(/</g, '&lt;')}</div>`).join('');
  Y.updateLive = function (root) {
    const t = root.querySelector('#ypt-cdt'); if (t) { t.textContent = U.fmtCd(G.state.cd.remaining); t.classList.toggle('low', G.state.cd.remaining < 10); }
    if (Y.dirty) { const ch = root.querySelector('#ypt-chat'); if (ch) { const atBottom = ch.scrollTop + ch.clientHeight >= ch.scrollHeight - 20; ch.innerHTML = Y.chatHTML(); if (atBottom) ch.scrollTop = ch.scrollHeight; } Y.dirty = false; }
  };
  return Y;
})();
