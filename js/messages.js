// Messages app data layer: threads, scripted pushes, reply offers. History is never deleted.
G.msgs = (() => {
  const M = {};
  M.threads = {
    mom: { name: 'Mom ♥', look: 'mom' },
    dad: { name: 'Dad', look: 'dad' },
    mei: { name: 'Mei ★', look: 'mei' },
    jiwoo: { name: 'Jiwoo', look: 'jiwoo' },
    minjun: { name: 'Minjun', look: 'minjun' },
    class: { name: '2-B ✿ (31)', look: 'kang', group: true },
  };
  const S = () => G.state.msgs;
  const th = id => (S().threads[id] = S().threads[id] || []);
  M.seed = function () {
    const y = G.state.t - 1440; // "yesterday"
    const add = (id, from, text, dt, who) => th(id).push({ from, text, t: y + dt, who, status: 'read' });
    add('mom', 'mom', 'Are you home yet? There is japchae in the fridge', 17 * 60);
    add('mom', 'me', 'yes!! thank you', 17 * 60 + 3);
    add('mom', 'mom', 'Don’t stay up late. Mei says you were on your phone until 2', 22 * 60);
    add('mom', 'me', 'she is a SPY', 22 * 60 + 1);
    add('dad', 'dad', 'Why did the scarecrow win an award', 12 * 60);
    add('dad', 'dad', 'Because he was outstanding in his field', 12 * 60 + 1);
    add('dad', 'me', 'dad.', 12 * 60 + 40);
    add('dad', 'dad', '😎', 12 * 60 + 41);
    add('mei', 'mei', 'unni can i borrow ur pink pen', 19 * 60);
    add('mei', 'me', 'no', 19 * 60 + 1);
    add('mei', 'mei', 'pleaseeeeee', 19 * 60 + 1);
    add('mei', 'me', 'fine. if it comes back chewed you are dead', 19 * 60 + 2);
    add('mei', 'mei', '🐱🐱🐱', 19 * 60 + 3);
    add('jiwoo', 'jiwoo', 'did u finish the maths sheet', 21 * 60);
    add('jiwoo', 'me', 'number 7 is impossible', 21 * 60 + 5);
    add('jiwoo', 'jiwoo', 'IT IS. kang is evil', 21 * 60 + 5);
    add('minjun', 'minjun', 'yo can u send the history notes', 20 * 60);
    add('minjun', 'me', 'study yourself', 20 * 60 + 9);
    add('minjun', 'minjun', 'cold', 20 * 60 + 9);
    add('class', 'kang', 'Reminder: library books due this week.', 9 * 60, 'Mr. Kang');
    add('class', 'jiwoo', 'who has a spare umbrella for tmrw', 18 * 60, 'Jiwoo');
  };
  M.push = function (id, from, text, o = {}) {
    const m = { from, text, t: G.state.t, who: o.who, status: from === 'me' ? (o.status || 'sent') : 'read' };
    th(id).push(m);
    if (from !== 'me') {
      S().unread[id] = (S().unread[id] || 0) + 1;
      if (!o.quiet) { G.audio.sfx.notify(); G.phone.banner(M.threads[id].name, (o.who ? o.who + ': ' : '') + text, id); }
    }
    G.phone.refresh();
    return m;
  };
  M.offer = function (id, options) { S().pending[id] = options; G.phone.refresh(); };
  M.pendingFor = id => M._live[id] || null;
  M._live = {}; // live callbacks (not serialised)
  // offer with callback: options = [{text, then}] ; persisted texts so the reply can be re-offered after load
  M.ask = function (id, options, key) {
    S().pending[id] = { key, texts: options.map(o => o.text) };
    M._live[id] = options;
    G.phone.refresh();
  };
  M.reply = function (id, idx) {
    const opts = M._live[id]; const p = S().pending[id]; if (!p) return;
    const text = p.texts[idx];
    const dead = G.story.recipientGone(id);
    const msg = M.push(id, 'me', text, { status: dead === 'dad' ? 'failed' : dead ? 'delivered' : 'sent' });
    delete S().pending[id]; delete M._live[id];
    G.audio.sfx.select();
    if (opts && opts[idx] && opts[idx].then) setTimeout(() => opts[idx].then(), 400);
    if (!dead) setTimeout(() => { msg.status = 'read'; G.phone.refresh(); }, 2500);
    G.story.onReply(id, p.key, idx);
  };
  M.markRead = id => { S().unread[id] = 0; };
  M.unreadTotal = () => Object.values(S().unread).reduce((a, b) => a + (b || 0), 0);
  M.get = id => th(id);
  return M;
})();
