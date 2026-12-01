// Phone overlay: home screen, app navigation, YPT, Messages, Pixgram (social), Photos; clock & battery.
G.phone = (() => {
  const U = G.U, el = U.el, A = G.A;
  const P = { isOpen: false, app: 'home', liveT: 0 };
  const urlCache = {};
  const dataURL = (k, w, h, fn) => urlCache[k] || (urlCache[k] = A.cached('ph_' + k, w, h, fn).toDataURL());
  const portraitURL = (look, mood) => { const k = 'por_' + look + (mood || ''); return urlCache[k] || (urlCache[k] = G.CH.portrait(look === 'haneul' ? G.CH.look(G.looks.haneul, 'uniform') : G.looks[look], mood).toDataURL()); };

  // ---------- pixel pictures (photos / posts / wallpaper) ----------
  function scene(c, w, h, o) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, o.top || '#6ab8ea'); g.addColorStop(1, o.hor || '#d8f0ff'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (o.ground) { A.r(c, 0, h * .62, w, h * .38, o.ground); A.dither(c, 0, h * .62, w, h * .38, U.shade(o.ground, -.12), .15, U.rng(w)); }
    if (o.water) { A.r(c, 0, h * .55, w, h * .1, o.water); for (let i = 0; i < 8; i++) A.r(c, (i * 13) % w, h * .58, 4, 1, '#d8f0ff'); }
    if (o.sun) A.ell(c, w * .8, h * .2, 4, 4, '#fff4c0');
    (o.people || []).forEach(([look, x, pose, dir, outfit]) => { const L = outfit ? G.CH.look(G.looks[look], outfit) : G.looks[look]; c.drawImage(G.CH.frame(L, dir || 'down', pose || 'idle', 0), x, h * .62 - 20); });
    if (o.cat) { const x = o.cat, y = h * .62 + 4; A.r(c, x, y, 9, 4, '#f0ece4'); A.r(c, x + 7, y - 3, 5, 4, '#f0ece4'); A.r(c, x + 1, y, 3, 2, '#d8a060'); A.r(c, x + 9, y - 2, 1, 1, '#222'); }
    if (o.extra) o.extra(c, w, h);
  }
  const photos = [
    { cap: 'River trip — two summers ago', o: { ground: '#5aa84a', water: '#4a9ad0', sun: 1, people: [['dad', 14, 'idle', 'down'], ['mom', 28, 'idle', 'down'], ['haneul', 42, 'idle', 'down', 'pajama'], ['mei', 56, 'idle', 'down']] } },
    { cap: 'Mei and Mochi ♥', o: { ground: '#b8b2a8', people: [['mei', 30, 'sit', 'right']], cat: 46 } },
    { cap: "Dad's birthday. He blew out the candles twice.", o: { top: '#3a2a3a', hor: '#7a4a4a', ground: '#a87a50', people: [['dad', 26, 'idle', 'down'], ['mei', 44, 'idle', 'down']], extra: (c) => { A.r(c, 36, 38, 12, 6, '#f8f0e8'); A.r(c, 39, 34, 1, 4, '#fff'); A.r(c, 39, 32, 1, 2, '#ffb040'); A.r(c, 44, 34, 1, 4, '#fff'); A.r(c, 44, 32, 1, 2, '#ffb040'); } } },
    { cap: 'Jiwoo, Minjun & me — sports day', o: { ground: '#c88a5a', sun: 1, people: [['jiwoo', 20, 'idle', 'down'], ['haneul', 36, 'interact', 'down', 'uniform'], ['minjun', 52, 'idle', 'down']] } },
    { cap: 'Mom’s peonies (Grandma Oh’s are better, don’t tell)', o: { ground: '#4a9a40', extra: (c, w, h) => { for (let i = 0; i < 9; i++) { const x = 8 + i * 9, y = 36 + (i % 3) * 5; A.ell(c, x, y, 3, 3, ['#ff8ab0', '#fff', '#ffc0d0'][i % 3]); A.r(c, x, y + 3, 1, 6, '#2a6a2a'); } } } },
    { cap: 'Cherry blossoms at school. First day of second year.', o: { ground: '#b8b2a8', top: '#8ac8f0', extra: (c) => { A.ell(c, 20, 18, 14, 10, '#f0a0bc'); A.ell(c, 60, 14, 16, 11, '#ffc0d4'); A.r(c, 19, 26, 2, 14, '#6a4a30'); A.r(c, 59, 23, 2, 17, '#6a4a30'); for (let i = 0; i < 12; i++) A.r(c, (i * 23) % 80, (i * 11) % 50, 1, 1, '#fff'); }, people: [['haneul', 34, 'idle', 'down', 'uniform']] } },
  ];
  const photoURL = i => dataURL('photo' + i, 80, 60, (c, w, h) => scene(c, w, h, photos[i].o));
  const posts = () => {
    const d = G.state.chapterDay;
    const base = [
      { u: 'jiwoo.eats', look: 'jiwoo', cap: 'tteokbokki after school is a human right', likes: 34, img: { top: '#ffd0a0', hor: '#ffe8d0', ground: '#e8d8c8', extra: (c) => { A.ell(c, 40, 40, 18, 9, '#ffffff'); A.ell(c, 40, 39, 15, 7, '#e04a2a'); for (let i = 0; i < 7; i++) A.r(c, 30 + i * 3, 37 + (i % 2) * 2, 3, 2, '#f8e0c0'); } } },
      { u: 'mochi_official', look: 'mei', cap: 'she sat on my homework. A+ cat', likes: 88, img: { ground: '#b8b2a8', cat: 34, people: [] } },
      { u: 'minjun_k', look: 'minjun', cap: 'studied for 41 minutes. im basically a genius', likes: 12, img: { top: '#d8d4c8', hor: '#efe6d6', ground: '#b08a5e', extra: (c) => { A.r(c, 24, 30, 32, 8, '#d8b088'); A.r(c, 30, 26, 12, 6, '#fafafa'); A.r(c, 46, 25, 3, 7, '#3060c0'); } } },
      { u: 'hillside.bakery', look: 'baker', cap: 'Fresh milk bread every morning at 7 ♡', likes: 51, img: { top: '#f0d8b0', hor: '#f8ecd8', ground: '#c8a07a', extra: (c) => { for (let i = 0; i < 4; i++) { A.ell(c, 16 + i * 16, 40, 7, 5, '#c8883a'); A.ell(c, 16 + i * 16, 39, 6, 4, '#e8a858'); } } } },
      { u: 'skywatch.daily', look: 'kang', cap: 'Clear skies all week. Perfect for a walk.', likes: 203, img: { top: '#3a9ef0', hor: '#d8f4ff', ground: '#5aa84a', sun: 1 } },
    ];
    if (d >= 2) base.unshift({ u: 'haneul_0412', look: 'haneul', cap: 'cherry petals in my lunchbox again', likes: 19, img: { ground: '#e8d8c8', extra: (c) => { A.r(c, 22, 28, 36, 20, '#f088a8'); A.r(c, 24, 30, 32, 16, '#fff6ea'); for (let i = 0; i < 6; i++) A.r(c, 26 + i * 5, 34 + (i % 2) * 4, 3, 3, '#3a3a3a'); A.r(c, 40, 30, 2, 2, '#ffc0d4'); } } });
    if (d >= 3) base.unshift({ u: 'skywatch.daily', look: 'kang', cap: 'Unusual orange haze reported across the city this morning.', likes: 1402, img: { top: '#e9883e', hor: '#ffd29a', ground: '#6a6a4a' } });
    return base;
  };
  const postURL = (i, o) => dataURL('post' + G.state.chapterDay + '_' + i, 80, 60, (c, w, h) => scene(c, w, h, o));
  const appIcon = (k) => dataURL('app_' + k, 16, 16, (c) => {
    if (k === 'ypt') { A.box(c, 0, 0, 16, 16, '#2a2a34', '#0a0a10'); A.ell(c, 8, 8, 5, 5, '#ff6a3a'); A.ell(c, 8, 8, 3, 3, '#2a2a34'); A.r(c, 8, 4, 1, 4, '#ff6a3a'); }
    if (k === 'msg') { A.box(c, 0, 0, 16, 16, '#3ac06a', '#1a6a3a'); A.ell(c, 8, 7, 5, 4, '#fff'); A.r(c, 4, 10, 2, 3, '#fff'); }
    if (k === 'pix') { A.box(c, 0, 0, 16, 16, '#d84aa0', '#7a1a5a'); A.box(c, 3, 3, 10, 10, '#d84aa0', '#fff'); A.ell(c, 8, 8, 2, 2, '#fff'); A.r(c, 11, 4, 1, 1, '#fff'); }
    if (k === 'photo') { A.box(c, 0, 0, 16, 16, '#f0f0f0', '#888'); A.ell(c, 6, 7, 2, 2, '#ffb040'); A.ell(c, 10, 7, 2, 2, '#4a9ad0'); A.ell(c, 8, 10, 2, 2, '#5ac06a'); A.ell(c, 8, 5, 2, 2, '#e04a5a'); }
    if (k === 'cal') { A.box(c, 0, 0, 16, 16, '#fff', '#888'); A.r(c, 1, 1, 14, 4, '#e04a4a'); G.A.text(c, String(G.clock.day()), 5, 8, '#333'); }
  });

  // ---------- open/close/navigation ----------
  P.open = function (app) {
    if (G.state.battery <= 0) { P._show(); P.app = 'dead'; P.render(); return; }
    P._show();
    const hj = G.state.ypt.hijacked;
    P.app = app || (hj ? 'ypt' : (P.app === 'dead' ? 'home' : P.app || 'home'));
    if (hj && !['ypt', 'messages'].includes(P.app) && !P.app.startsWith('thread:')) P.app = 'ypt';
    P.render();
    G.story.onPhoneOpen();
  };
  P._show = function () { if (!P.isOpen) { P.isOpen = true; el('phone').classList.remove('hidden'); G.player.setPose('phone'); G.audio.sfx.select(); G.ui.refreshHud(); } };
  P.close = function () { if (!P.isOpen) return; P.isOpen = false; el('phone').classList.add('hidden'); if (G.player.forcePose === 'phone') G.player.forcePose = null; G.audio.sfx.back(); const i = document.getElementById('ypt-input'); if (i) i.blur(); G.ui.refreshHud(); };
  P.toggle = () => P.isOpen ? P.close() : P.open();
  P.open_ = () => P.open();
  P.go = function (app) { P.app = app; G.audio.sfx.blip(); P.render(); };
  P.nav = function (k) {
    const hj = G.state.ypt.hijacked;
    if (k === 'close') return P.close();
    if (hj) {
      if (P.app === 'ypt') { G.audio.sfx.error(); P.shake(); P.banner('YPT', k === 'home' ? 'Cannot exit.' : '—'); return; }
      if (P.app.startsWith('thread:')) return P.go(k === 'home' ? 'ypt' : 'messages');
      return P.go('ypt');
    }
    if (k === 'home') return P.go('home');
    if (P.app.startsWith('thread:')) return P.go('messages');
    if (P.app.startsWith('photo:')) return P.go('photos');
    if (P.app !== 'home') return P.go('home');
    P.close();
  };
  P.shake = () => { const s = el('phone-shell'); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); };
  P.banner = function (title, text, thread) {
    if (!P.isOpen) { G.ui.toast('» ' + title + ': ' + text, 'msg', () => { P.open(thread ? 'thread:' + thread : undefined); }); return; }
    const b = el('phone-banner'); b.innerHTML = `<b>${title}</b><span>${text}</span>`; b.classList.remove('hidden');
    b.onclick = () => { if (thread) P.go('thread:' + thread); b.classList.add('hidden'); };
    clearTimeout(P._bt); P._bt = setTimeout(() => b.classList.add('hidden'), 3500);
  };
  P.refresh = function () { if (P.isOpen && (P.app === 'messages' || P.app.startsWith('thread:') || P.app === 'ypt' || P.app === 'home')) P.render(); };

  P.render = function () {
    const v = el('phone-view'); const hj = G.state.ypt.hijacked;
    el('phone-screen').className = (hj ? 'hj ' : '') + (P.app === 'dead' ? 'dead' : '');
    P.status();
    const unread = G.msgs.unreadTotal();
    if (P.app === 'dead') { v.innerHTML = `<div class="ph-dead"><div class="batt0"></div>0%<br><small>Charge at home, at a generator, or with a power bank.</small></div>`; return; }
    if (P.app === 'home') {
      v.innerHTML = `<div class="ph-home" style="background-image:url(${photoURL(5)})"><div class="ph-time-big">${G.clock.str()}</div><div class="ph-date">DAY ${G.clock.day()}</div><div class="ph-apps">
        <button data-app="ypt"><img src="${appIcon('ypt')}"><span>YPT</span></button>
        <button data-app="messages"><img src="${appIcon('msg')}"><span>Messages</span>${unread ? `<em>${unread}</em>` : ''}</button>
        <button data-app="social"><img src="${appIcon('pix')}"><span>Pixgram</span></button>
        <button data-app="photos"><img src="${appIcon('photo')}"><span>Photos</span></button></div></div>`;
    } else if (P.app === 'ypt') {
      v.innerHTML = '<div id="ypt-root"></div>' + (hj ? `<button class="ph-shade" data-app="messages">Messages${unread ? ` <em>${unread}</em>` : ''}</button>` : '');
      G.ypt.render(el('ypt-root'));
    } else if (P.app === 'messages') {
      const ids = Object.keys(G.msgs.threads).filter(id => G.msgs.get(id).length);
      ids.sort((a, b) => (G.msgs.get(b).slice(-1)[0].t) - (G.msgs.get(a).slice(-1)[0].t));
      v.innerHTML = `<div class="ph-app"><div class="ph-title">Messages</div><div class="ph-list">${ids.map(id => {
        const T = G.msgs.threads[id], last = G.msgs.get(id).slice(-1)[0], u = G.state.msgs.unread[id], pend = G.state.msgs.pending[id];
        return `<button class="th" data-app="thread:${id}"><img src="${portraitURL(T.look)}"><div><b>${T.name}</b><span>${last.from === 'me' ? 'You: ' : ''}${esc(last.text)}</span></div>${u ? `<em>${u}</em>` : pend ? '<em class="r">↩</em>' : ''}</button>`;
      }).join('')}</div></div>`;
    } else if (P.app.startsWith('thread:')) {
      const id = P.app.slice(7), T = G.msgs.threads[id]; G.msgs.markRead(id);
      const ms = G.msgs.get(id); const pend = G.state.msgs.pending[id];
      let lastDay = -1;
      const lastMine = [...ms].reverse().find(m => m.from === 'me');
      v.innerHTML = `<div class="ph-app thread"><div class="ph-title"><img src="${portraitURL(T.look)}">${T.name}</div><div class="ph-msgs" id="ph-msgs">${ms.map(m => {
        const day = Math.floor(m.t / 1440) + 1; let s = '';
        if (day !== lastDay) { s += `<div class="dsep">Day ${day}</div>`; lastDay = day; }
        s += `<div class="bub ${m.from === 'me' ? 'me' : ''}">${T.group && m.from !== 'me' ? `<i>${m.who || ''}</i>` : ''}${esc(m.text)}<small>${U.fmtTime(m.t)}</small></div>`;
        if (m === lastMine) s += `<div class="stat ${m.status}">${{ read: 'Read', sent: 'Sent', delivered: 'Delivered', failed: 'Not delivered ⚠' }[m.status] || ''}</div>`;
        return s;
      }).join('')}</div><div class="ph-reply">${pend ? pend.texts.map((t, i) => `<button data-reply="${i}">${esc(t)}</button>`).join('') : `<div class="ph-noreply">…</div>`}</div></div>`;
      v.querySelectorAll('[data-reply]').forEach(b => b.onclick = () => G.msgs.reply(id, +b.dataset.reply));
      const box = el('ph-msgs'); box.scrollTop = box.scrollHeight;
    } else if (P.app === 'social') {
      const ps = posts();
      v.innerHTML = `<div class="ph-app"><div class="ph-title pix">Pixgram</div><div class="ph-feed">${ps.map((p, i) => {
        const key = p.u + p.cap.length, liked = G.state.social.liked[key];
        return `<div class="post"><div class="ph"><img src="${portraitURL(p.look)}"><b>${p.u}</b></div><img class="pimg" src="${postURL(i, p.img)}"><div class="pa"><button data-like="${key}" class="${liked ? 'on' : ''}">${liked ? '♥' : '♡'}</button><span>${p.likes + (liked ? 1 : 0)} likes</span></div><p><b>${p.u}</b> ${esc(p.cap)}</p></div>`;
      }).join('')}</div></div>`;
      v.querySelectorAll('[data-like]').forEach(b => b.onclick = () => { const k = b.dataset.like; G.state.social.liked[k] = !G.state.social.liked[k]; G.audio.sfx.blip(); P.render(); });
    } else if (P.app === 'photos') {
      v.innerHTML = `<div class="ph-app"><div class="ph-title">Photos</div><div class="ph-photos">${photos.map((p, i) => `<button data-app="photo:${i}"><img src="${photoURL(i)}"></button>`).join('')}</div></div>`;
    } else if (P.app.startsWith('photo:')) {
      const i = +P.app.slice(6); v.innerHTML = `<div class="ph-app"><div class="ph-title">Photos</div><div class="ph-big"><img src="${photoURL(i)}"><p>${photos[i].cap}</p></div></div>`;
      G.story.onPhotoView(i);
    }
    v.querySelectorAll('[data-app]').forEach(b => b.onclick = () => {
      const a = b.dataset.app;
      if (hj && ['social', 'photos', 'home'].includes(a)) { G.audio.sfx.error(); P.shake(); return; }
      P.go(a);
    });
  };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  P.status = function () {
    el('ph-time').textContent = G.clock.str();
    const b = Math.max(0, Math.round(G.state.battery));
    el('ph-batt-n').textContent = b;
    const bi = el('ph-batt').firstElementChild; bi.style.width = b + '%'; bi.style.background = b < 20 ? '#e04a4a' : '#6ae08a';
    const sig = G.state.meadow.inside ? 0 : G.state.chapterDay >= 6 ? 1 : G.state.chapterDay >= 4 ? 2 : 4;
    el('ph-signal').innerHTML = [1, 2, 3, 4].map(i => `<i class="${i <= sig ? 'on' : ''}" style="height:${i * 2 + 1}px"></i>`).join('');
  };
  P.update = function (dt, dm) {
    const s = G.state;
    s.battery -= dm * (P.isOpen ? 0.09 : 0.012) * (s.chapterDay >= 3 ? 1.2 : 1);
    if (s.battery <= 0) { s.battery = 0; if (P.isOpen && P.app !== 'dead') { P.app = 'dead'; P.render(); } }
    if (!P.isOpen) return;
    P.liveT -= dt; if (P.liveT > 0) return; P.liveT = 0.25;
    P.status();
    if (P.app === 'ypt') { const r = el('ypt-root'); if (r) G.ypt.updateLive(r); }
  };
  P.init = function () {
    document.querySelectorAll('#phone-nav button').forEach(b => b.onclick = () => P.nav(b.dataset.nav));
    el('phone').addEventListener('click', e => { if (e.target.id === 'phone') P.close(); });
  };
  P.photoURL = photoURL;
  return P;
})();
