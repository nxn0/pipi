// Story director: day scripts, interactions, NPC dialogue, cutscenes, bombings, meadow rules, endings.
G.story = (() => {
  const U = G.U;
  const S = { busy: false, sleeping: false, musicT: 0 };
  const st = () => G.state, F = k => G.state.flags[k], set = (k, v = true) => (G.state.flags[k] = v);
  const Q = () => G.quests, say = l => G.dlg.say(l), inv = () => G.inv;
  const cd = () => G.state.chapterDay, H = () => G.clock.hour();
  const toast = (m, k) => G.ui.toast(m, k);
  const C = G.cfg.story;

  // ================= state helpers =================
  S.skyIndex = function () {
    const d = cd();
    if (d >= 7 || F('meadowDone')) { const t0 = F('meadowExitT'); if (t0 != null && st().t - t0 > C.blackAfterMeadowMin) return 7; if (d >= 8) return 7; return 6; }
    if (F('momDead')) return 5;
    if (d >= 6) return 4; if (d === 5) return 3; if (d === 4) return 2;
    if (d === 3 && F('hijack')) return 1;
    return 0;
  };
  S.skyStage = () => G.cfg.skyOrder[S.skyIndex()];
  S.skyBlend = function () {
    const i = S.skyIndex(), O = G.cfg.skyOrder, t = st().t;
    if (i === 1) return { a: 'blue', b: 'orange', k: U.clamp((t - F('hijackT')) / 60, 0, 1) };
    if (i === 5) return { a: 'red', b: 'blood', k: U.clamp((t - F('momDeathT')) / 40, 0, 1) };
    if (i === 7 && F('meadowExitT') != null) return { a: 'maroon', b: 'black', k: U.clamp((t - F('meadowExitT') - C.blackAfterMeadowMin) / 30, 0, 1) };
    if (i >= 2 && i <= 4) { const k = U.clamp((G.clock.minOfDay() - 6 * 60) / 120, 0, 1); return { a: O[i - 1], b: O[i], k: Math.max(k, F('dayStartK' + cd()) ? 1 : k) }; }
    return { a: O[i], b: O[i], k: 0 };
  };
  S.outdoorAmb = function () { const i = S.skyIndex(); if (i === 0) return G.env.dayFactor() < .4 ? 'night' : 'outdoor'; if (i <= 3) return 'tense'; if (i <= 6) return 'ruin'; return 'void'; };
  S.musicFor = function (sc) { if (sc.meadow) return 'meadow'; if (st().ending) return 'ending'; const i = S.skyIndex(); if (i === 0) return 'calm'; if (i <= 2) return 'tense'; return 'dread'; };
  S.shelter = () => cd() >= 6 || (cd() === 5 && F('houseHit'));
  S.northOpen = () => cd() >= 7 || F('meadowDone') || Q().active('escape');
  S.doorVisible = () => F('momDead') && st().meadow.open && !st().meadow.gone;
  S.graveState = () => { const m = st().meadow; if (m.flowers) return 'flowers'; if (m.buried) return 'filled'; if (F('dug')) return 'dug'; return 'none'; };
  S.allowedCells = function () {
    const d = cd(); const far = ['C2', 'C3', 'A3', 'B3'];
    if (d <= 4) return far;
    if (d === 5) return [...far, 'A2', 'B1'];
    if (d === 6) return ['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C2', 'C3'];
    return G.cfg.grid.map(g => g.id);
  };
  S.recipientGone = id => ({ mei: F('meiDead') && 'mei', dad: F('dadLost') && 'dad', mom: F('momDead') && 'mom', jiwoo: cd() >= 4 && 'nosig', minjun: cd() >= 4 && 'nosig', class: cd() >= 4 && 'nosig' })[id] || null;

  async function cut(fn) {
    if (S.busy) return; S.busy = true; G.player.lock++; G.clock.paused++;
    try { await fn(); } catch (e) { console.error(e); } finally { G.player.lock--; G.clock.paused--; S.busy = false; G.ui.refreshHud(); }
  }
  S.cut = cut;
  S.act = (label, secs, pose = 'interact', sfx) => new Promise(res => {
    G.player.lock++; G.player.setPose(pose); if (sfx) G.audio.sfx[sfx]();
    G.ui.hold(label, secs, () => { G.player.lock--; G.player.forcePose = null; res(); });
  });
  const place = (x, y, dir) => { const p = G.player; p.x = x; p.y = y; if (dir) p.dir = dir; G.cam.snap(); };
  const pay = (n) => { if (st().money < n) { toast('Not enough money.'); return false; } st().money -= n; return true; };
  const once = (k) => { if (F(k)) return false; set(k); return true; };
  const card = (a, b, ms) => G.ui.cardFlash(a, b, ms);

  // ================= new game / days =================
  S.newGame = function () {
    G.state = G.save.fresh();
    G.msgs.seed();
    S.startDay(1, true);
  };
  S.startDay = async function (d, first) {
    const s = st(); s.chapterDay = d; set('awake', false);
    for (const id of s.questOrder) { const q = s.quests[id], def = Q().defs[id]; if (!q || q.state !== 'active') continue; if (def.type === 'main' || def.type === 'timed' || (d >= 4 && ['mochi', 'flowers', 'clip', 'library', 'study'].includes(id))) q.state = 'dropped'; }
    G.ypt && (s.ypt.studyToday = 0);
    S.sleeping = true;
    G.player.hidden = false; G.player.forcePose = null;
    if (d <= 5) {
      s.outfit = d <= 3 ? 'pajama' : 'worn';
      G.world.load('bedroom', 23, 60, 'down'); G.player.hidden = true; G.player.pose = 'sleep';
    } else {
      s.outfit = 'coat';
      G.world.load('school', 52, 104, 'down'); G.player.hidden = true;
    }
    if (d === 1) {
      Q().start('morning1', true);
      G.msgs.push('dad', 'dad', 'Morning! Left early for the big meeting. Have a good day ☀️', { quiet: true });
      G.msgs.push('jiwoo', 'jiwoo', 'wake upppp it’s monday 😭', { quiet: true });
    }
    if (d === 2) {
      Q().start('morning2', true);
      G.msgs.push('dad', 'dad', 'Tonight I am cooking. Be afraid.', { quiet: true });
      G.msgs.push('class', 'kang', 'Quiz on chapter 4 today. Bring a pencil, Minjun.', { quiet: true, who: 'Mr. Kang' });
    }
    if (d === 3) {
      Q().start('morning3', true);
      G.msgs.push('jiwoo', 'jiwoo', 'mid-week!!! halfway to freedom', { quiet: true });
    }
    if (d === 4) Q().start('mei4', true);
    if (d === 5) Q().start('dad5', true);
    if (d === 6) {
      Q().start('mom6', true); set('dayStartK6');
      if (!Q().has('explore')) Q().start('explore', true);
    }
    G.save.checkpoint(s);
    await G.ui.fade(1, 10);
    const names = ['', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
    await card(`DAY ${G.clock.day()}`, `${names[Math.min(7, d)]} · ${G.clock.str()}`, first ? 2600 : 2000);
    await G.ui.fade(0, 900);
    if (d <= 3) G.audio.sfx.chime();
    G.ui.refreshHud();
    G.saveNow();
  };
  // pressing E while asleep
  S.wake = function () {
    cut(async () => {
      const d = cd();
      S.sleeping = false; set('awake');
      if (d <= 5) {
        const qid = { 1: 'morning1', 2: 'morning2', 3: 'morning3', 4: 'mei4', 5: 'dad5' }[d];
        Q().step(qid, 'wake');
        await U.wait(300);
        if (d <= 3) await say([['me', 'tired', d === 1 ? 'Mm... five more minutes...' : d === 2 ? 'Already?' : 'Wednesday. Ugh.'], 'Sunlight spills through the curtains.']);
        if (d === 4) await say([['me', 'tired', 'The light is wrong. Yellow, like an old photograph.'], ['me', 'scared', 'It’s quiet. Too quiet. Mei is usually singing by now.']]);
        if (d === 5) await say([['me', 'sad', 'I dreamed Mei was knocking on my door.'], 'Downstairs, Dad is talking to Mom in a low voice.']);
        if (d <= 3) { S.awaitGetUp = true; return; }
        G.player.hidden = false; place(42, 92, 'down'); G.player.setPose('idle');
        if (d === 4) { S.d4wake(); }
        if (d === 5) { S.d5wake(); }
      } else {
        G.player.hidden = false; place(56, 112, 'down');
        await say([['me', 'tired', 'The candles burned down in the night.'], ['me', 'sad', 'Mom’s breathing is shallow. Her forehead is hot.'], ['grandma', 'sad', 'She was asking for water, child. The jug is empty.']]);
        G.journal.write('The shelter smells like wax and dust. Mom has a fever. I have to find water and medicine. I am not crying. I am not.');
      }
    });
  };
  S.getUp = function () {
    cut(async () => {
      S.awaitGetUp = false; G.player.hidden = false; place(42, 92, 'down');
      G.audio.sfx.step('wood');
      const qid = 'morning' + cd(); Q().step(qid, 'getup');
      G.world.rebuild();
      if (cd() === 1) await say(['Your room. Posters, plants, a desk buried under worksheets.', ['me', 'neutral', 'Okay. Bed, teeth, breakfast, uniform, bag. Go.']]);
    });
  };

  // ================= HUD prompts =================
  S.sleepPrompt = () => S.awaitGetUp ? 'Get out of bed' : 'Wake up';
  S.label = function (id, o) {
    const L = {
      bed: S.canSleep() ? 'Sleep' : (!F('bedMade' + cd()) && cd() <= 3 && F('awake') ? 'Make the bed' : 'Bed'),
      desk: S.deskAction() || 'Desk', wardrobe: st().outfit === 'pajama' ? 'Get dressed' : 'Wardrobe', table: 'Table', sink: 'Sink', counter: 'Kitchen',
      fridge: 'Fridge', tv: 'TV', sofa: 'Sit', shed: 'Shed', tap: 'Garden tap', gflowers: "Grandma Oh's flowers", mailbox: 'Mailbox', swing: 'Swing',
      mydesk: 'Your desk', locker: 'Your locker', notice: 'Notice board', blackboard: 'Blackboard', tdesk: "Teacher's desk",
      mommat: F('momDead') ? 'Mom' : 'Mom', mymat: 'Your mat', generator: 'Generator (charge phone)', radio: 'Radio', jug: 'Water jug', cart: 'Handcart',
      pharmacy: 'Pharmacy', dadcar: 'Car', bakery: 'Bakery', florist: 'Florist', arcade: 'Arcade', books: 'Bookshop', register: 'Counter', backroom: 'Back room',
      mdoor: 'Door', grave: S.graveState() === 'none' ? 'Dig here' : 'Grave', bigtree: 'Tree', pond_m: 'Pond', berries: 'Berries', flowers_m: 'Wildflowers', mdoor_exit: 'Door',
      arch: 'Enter', arch_back: 'Go back', railing: 'Look at the city', timetable: 'Timetable', board: 'Board the train', meibag: '...', northgate: 'Fence',
      bwin: 'Window', photo_h: 'Photo', pphoto: 'Photo', meidesk: "Mei's desk", meibed: "Mei's bed",
      plush_b: 'Mr. Bun', bookshelf_b: 'Bookshelf', shoerack: 'Shoe rack', tub: 'Bathtub', washer: 'Washing machine', pdresser: 'Dresser', vanity: 'Vanity', pwardrobe: 'Wardrobe',
      toybox: 'Toy box', easel: 'Easel', drawing: 'Drawing', plush_m: 'Plushie', bench_r: 'Bench', bench_s: 'Bench', bench_st: 'Bench', pond_r: 'Pond', busstop: 'Bus stop', busstop_c: 'Bus stop',
      bikes: 'Bikes', vending_r: 'Vending machine', vending_s: 'Vending machine', vending_c: 'Vending machine', vending_m: 'Vending machine', vending_st: 'Vending machine', shelf1: 'Shelf', shelf2: 'Shelf', fridgecase: 'Fridge', dumpster: 'Dumpster',
    };
    if (o && o.drawEnt && o.L) return 'Talk to ' + (o.cat ? 'Mochi' : o.L.name);
    if (o && o.cat) return 'Mochi';
    return L[id] || 'Look';
  };
  S.deskAction = function () {
    const d = cd();
    if (d <= 3 && Q().active('morning' + d) && !F('bagPacked' + d)) return 'Pack your bag';
    if (d <= 2 && Q().active('evening' + d) && !F('hw' + d)) return 'Do homework';
    return null;
  };
  S.canInteract = (id, o) => true;
  S.canSleep = function () {
    const d = cd(), h = H();
    if (d <= 2) return Q().active('evening' + d) && (F('hw' + d) || h >= 22);
    if (d === 3) return Q().active('flee') && Q().stepDone('flee', 'family') && (h >= 18 || h < 6);
    if (d === 4) return Q().stepDone('mei4', 'tell') && Q().done('supplies4');
    return false;
  };

  // ================= exits =================
  S.exitBlock = function (e) {
    const d = cd();
    if (S.sleeping || S.awaitGetUp) return 'Get up first.';
    if (e.to === 'exterior' && G.state.scene === 'home' && d <= 3 && Q().active('morning' + d)) {
      if (st().outfit === 'pajama') return 'I can’t go out in pajamas!';
      if (!F('bagPacked' + d)) return 'My bag! I need to pack my school bag.';
      if (!F('ate' + d) && d !== 3) return 'Mom will kill me if I skip breakfast.';
    }
    if (e.to === 'exterior' && G.state.scene === 'home' && d === 3 && F('hijack') && Q().stepDone('flee', 'family') && H() >= 20) return 'Mom: “Don’t you dare go out there tonight.”';
    if (G.followers.has('mom') && !['residential', 'schoolyard', 'school', 'exterior'].includes(e.to)) return 'Mom can’t walk that far. The school is east.';
    if (e.to === 'station' && !S.northOpen()) return 'The fence is locked: NORTH LINE CLOSED.';
    return null;
  };

  // ================= scene enter hooks =================
  S.onEnterScene = function (id) {
    const d = cd();
    if (['home', 'bedroom', 'bathroom', 'parents', 'mei'].includes(id)) {
      if (d <= 2 && Q().active('evening' + d)) Q().step('evening' + d, 'return');
      if (d === 3 && Q().active('flee')) Q().step('flee', 'home');
    }
    if (id === 'exterior' && d <= 3 && Q().active('morning' + d) && G.world.transitioning) {
      Q().step('morning' + d, 'leave'); S.finishQuest('morning' + d);
      Q().start('school' + d);
      if (d === 1 && !Q().has('bell')) { set('bellDay', G.clock.day()); Q().start('bell'); }
    }
    if (id === 'exterior' && d === 3 && Q().active('flee')) Q().step('flee', 'home');
    if (id === 'schoolyard' && d <= 3 && Q().active('school' + d)) {
      Q().step('school' + d, 'walk');
      if (Q().active('bell')) { if (st().t <= Q().defs.bell.deadline()) Q().step('bell', 'arrive'); }
    }
    if (id === 'schoolyard' && d === 3 && F('hijack')) Q().step('flee', 'escape');
    if (id === 'residential' && d === 3 && F('hijack')) Q().step('flee', 'escape');
    if (id === 'residential' && d === 4 && Q().stepDone('mei4', 'note') && !F('meiAftermath')) { G.countdown.force('A2', 4 + Math.random() * 2); }
    if (id === 'schoolyard' && d === 4 && F('meiAftermath') && !F('meiYardSeen')) { set('meiYardSeen'); cut(async () => { await say([['me', 'scared', 'No. No no no—'], 'Smoke pours from the east wing. Rescuers in orange vests move through the dust.', ['rescuer', 'neutral', 'Stay back! This area isn’t safe!']]); }); }
    if (id === 'city' && d === 5 && F('dadLost') && !F('cityD5')) { set('cityD5'); cut(async () => { await say([['me', 'scared', 'Central Crossing... it’s burning.'], ['me', 'scared', 'Dad said he was coming this way. DAD!']]); }); }
    if (id === 'school' && G.followers.has('mom')) S.arriveShelter();
    if (id === 'alley' && Q().active('burial') && S.doorVisible()) {
      Q().step('burial', 'alley');
      if (once('sawDoor')) cut(async () => { await G.cam.panTo(80, 40, 1.4); await say(['At the end of the alley, set into the old brick wall, there is a door.', 'It was not there before. You are sure it was not there before.', ['me', 'neutral', '...Somewhere with flowers.']]); G.cam.release(); });
    }
    if (id === 'alley' && st().meadow.gone && once('alleyAfter')) cut(async () => { await say(['The wall is just a wall. Brick, damp, ordinary.']); });
    if (id === 'meadow') S.enterMeadow();
    if (id === 'station' && Q().active('escape')) { Q().step('escape', 'railway'); if (once('stationIntro')) cut(async () => { await say(['North Line Station. Boarded windows. A clock stopped at ten past four.', ['me', 'neutral', 'There’s light behind the building. On the tracks.']]); }); }
    if (Q().active('explore')) { if (id === 'exterior') Q().step('explore', 'home'); if (id === 'shops') Q().step('explore', 'market'); if (id === 'city') Q().step('explore', 'crossing'); }
    if (id === 'exterior' && cd() >= 5 && F('houseHit') && once('ruinHome')) cut(async () => { await say(['Half the roof is gone. The swing still moves in the wind.', ['me', 'sad', 'Home.']]); });
  };
  S.finishQuest = function (id) { const q = st().quests[id]; if (!q || q.state !== 'active') return; q.state = 'done'; G.audio.sfx.quest(); toast('Done: ' + Q().defs[id].title, 'done'); S.onQuestDone(id); G.ui.refreshHud(); };

  S.onQuestDone = function (id) {
    const d = cd();
    if (id === 'school1' || id === 'school2') { Q().start('evening' + d); S.offerEveningMsgs(); }
    if (id === 'mei4' || id === 'supplies4') { }
    if (id === 'mom6') { }
    if (id === 'burial') { }
  };
  S.offerEveningMsgs = function () {
    const d = cd();
    if (d === 1) {
      G.msgs.push('mom', 'mom', 'Late shift at the clinic, home by 7. How was school? 💕');
      G.msgs.ask('mom', [{ text: 'good! got 90 on the quiz' }, { text: 'kang gave us so much homework' }, { text: 'tired. love you' }], 'eve1');
    } else {
      G.msgs.push('dad', 'dad', 'Groceries acquired. Dinner at 8. Mom says I can’t use the smoke alarm as a timer.');
      G.msgs.ask('dad', [{ text: 'please do NOT make the curry again' }, { text: 'can’t wait 👍' }, { text: 'ill set the table' }], 'eve2');
    }
  };

  // ================= replies =================
  S.onReply = function (id, key, idx) {
    const d = cd();
    if (key === 'eve1' || key === 'eve2') {
      Q().step('evening' + d, 'message');
      setTimeout(() => {
        if (key === 'eve1') G.msgs.push('mom', 'mom', ['That’s my girl!! 🎉', 'He’s preparing you for life 😂', 'Love you more. Rest a little.'][idx]);
        else G.msgs.push('dad', 'dad', ['Too late. The curry has begun.', '👨‍🍳', 'My favourite daughter (don’t tell Mei)'][idx]);
      }, 2500);
    }
    if (key === 'hijackMom') { Q().step('flee', 'contact'); setTimeout(() => G.msgs.push('mom', 'mom', 'Mei is with me. Come straight home. Don’t stop for anything.'), 3000); }
    if (key === 'dadGo') { Q().step('dad5', 'contact'); setTimeout(() => G.msgs.push('dad', 'dad', 'I will. Look after Mom for me.'), 3500); }
    if (key === 'letter') {
      st().flags['letter_' + id] = true;
      if (['mom', 'dad', 'mei'].every(k => F('letter_' + k))) Q().step('letters', 'write');
      else S.offerLetters();
    }
  };
  S.offerLetters = function () {
    const opts = { mom: ['I buried you under a tree. There were birds.', 'I miss your cooking. I miss you nagging me.'], dad: ['Where are you? Please answer.', 'I have your glasses. You can’t see anything without them, you idiot.'], mei: ['I found your star clip. I’m keeping it safe.', 'Mochi is waiting for you.'] };
    for (const k of ['mom', 'dad', 'mei']) if (!F('letter_' + k)) G.msgs.ask(k, opts[k].map(t => ({ text: t })), 'letter');
  };
  S.onChatSend = function (v) { if (/alley|door|where/i.test(v) && F('momDead')) setTimeout(() => G.ypt.chat('nobody', 'behind the bakery. it won’t stay.'), 2500); };
  S.onPhoneOpen = function () {
    const d = cd();
    if (d <= 3 && Q().active('morning' + d)) Q().step('morning' + d, 'phone');
    if (F('hijackPending')) S.doHijack();
  };
  S.onPhotoView = function () { };
  S.onEat = function () { };

  // ================= interactions =================
  S.interact = function (o) {
    if (S.busy || G.player.lock) return;
    if (o.drawEnt && (o.L || o.cat)) return S.talk(o);
    const id = o.id; const d = cd();
    const fn = H_[id]; if (fn) return fn(o, d);
    cut(async () => { await say(['Nothing special.']); });
  };
  const H_ = {};
  const look = (...lines) => cut(async () => { await say(lines); });

  // ---- bedroom ----
  H_.bed = (o, d) => {
    if (S.canSleep()) return S.sleep();
    if (d <= 3 && F('awake') && !F('bedMade' + d)) return cut(async () => {
      await S.act('Making the bed…', 1.6, 'interact', 'page'); set('bedMade' + d); Q().step('morning' + d, 'makebed'); G.world.rebuild();
      if (d === 1) await say([['me', 'happy', 'Perfect. Mom can’t complain.']]);
    });
    if (d >= 5) return look(['me', 'sad', 'I can’t sleep here anymore.']);
    if (d <= 2 && H() < 20) return look(['me', 'neutral', 'Not sleepy yet.']);
    if (d === 4) return look(['me', 'sad', 'Not until Mei is home.']);
    return look(['me', 'neutral', 'Not yet.']);
  };
  H_.desk = (o, d) => {
    if (d <= 3 && Q().active('morning' + d) && !F('bagPacked' + d)) return cut(async () => {
      await S.act('Packing your bag…', 1.4, 'interact', 'page');
      set('bagPacked' + d); for (const i of ['bag', 'textbook', 'homework']) if (!inv().has(i)) inv().add(i, true);
      Q().step('morning' + d, 'pack'); G.world.rebuild(); toast('Bag packed: textbooks, homework.', 'item'); G.audio.sfx.pickup();
    });
    if (d <= 2 && Q().active('evening' + d) && !F('hw' + d)) return cut(async () => {
      if (!F('awake')) return;
      place(134, 66, 'up');
      await S.act('Homework… (number 7 again)', 3.2, 'sit', 'page');
      G.clock.skip(90); set('hw' + d); Q().step('evening' + d, 'homework'); G.world.rebuild();
      await say([['me', 'tired', d === 1 ? 'Done. I think number 7 is still wrong.' : 'Finished. History is just names and dates and people who were very sure about things.']]);
      if (!Q().stepDone('evening' + d, 'message')) toast('Message your family (F → Messages)');
    });
    if (d >= 4) return look(['me', 'sad', 'My worksheets are still here. Number 7, unfinished.']);
    return look('Your desk. A cat sticker on the lamp, a mug of pens. The YPT timer lives here.');
  };
  H_.wardrobe = (o, d) => {
    if (st().outfit === 'pajama') return cut(async () => { await S.act('Getting dressed…', 1.4, 'interact', 'page'); st().outfit = 'uniform'; Q().step('morning' + d, 'dress'); await say([['me', 'happy', 'Uniform: on. Ribbon: slightly crooked. Good enough.']]); });
    if (d >= 4) return look(['me', 'neutral', 'I’ll stay in these clothes. Easier to run in.']);
    return look('Uniforms, a yellow hoodie, the dress Mom keeps saying you should wear more.');
  };
  H_.bookshelf_b = (o, d) => {
    if (d <= 2 && !Q().has('library')) return cut(async () => { await say(['A library book: “The Little Prince”. The due date was two weeks ago.', ['me', 'scared', 'Oh no. Mr. Kang is going to give me The Look.']]); Q().start('library'); inv().add('book'); Q().step('library', 'book'); });
    return look('Manga, old picture books, a dictionary with a cracked spine. A photo of you and Jiwoo tucked between them.');
  };
  H_.bwin = (o, d) => {
    const i = S.skyIndex(); const T = [
      ['Blue sky. Mr. Lim from two doors down is washing his car again.', 'Clouds like spilled milk.'],
      ['The sky is turning orange. In the middle of the day.'], ['The sky is yellow. The air tastes like metal.'], ['Orange again. Smoke on the horizon.'],
      ['Red. Everything outside looks like it’s been dipped in it.'], ['The sky is the colour of a wound.'], ['Dark maroon. The sun is a smear.'], ['Black. Day or night, it doesn’t matter anymore.']][i];
    return look(U.pick(T));
  };
  H_.plush_b = () => look('Mr. Bun. Mei won him for you at the spring fair and has regretted it ever since.');
  // ---- home ----
  H_.table = (o, d) => {
    if (d <= 3 && Q().active('morning' + d) && !F('ate' + d)) {
      const momHere = G.npcs.isAt('mom', 'home');
      return cut(async () => {
        if (!momHere) await say(['Breakfast is on the table, wrapped in plastic. A note: “Eat! ♥ Mom”']);
        else {
        if (d === 1) await say([['mom', 'happy', 'There she is. Eat, eat — you’ll be late.'], ['mei', 'happy', 'Unni, Mochi had kittens!'], ['me', 'neutral', 'Mochi is spayed, Mei.'], ['mei', 'neutral', '...Mochi had a dream about kittens.'], ['mom', 'happy', 'Mei. Eat your egg.']]);
        if (d === 2) { await say([['mei', 'cry', 'Unni... I lost my star clip. The yellow one. I think in the garden.'], ['me', 'neutral', 'I’ll look for it after school. Promise.'], ['mom', 'happy', 'You two. Eat.']]); if (!Q().has('clip')) Q().start('clip'); }
        if (d === 3) await say([['mom', 'neutral', 'You look tired. Were you on that study app all night?'], ['me', 'tired', 'Only until midnight.'], ['mei', 'happy', 'She was on it until ONE.']]);
        }
        place(296, 142, 'up');
        await S.act('Eating breakfast…', 2.4, 'eat', 'eat');
        set('ate' + d); Q().step('morning' + d, 'breakfast'); G.world.rebuild();
        if (!inv().has('lunch')) { inv().add('lunch', true); toast('Mom hands you a lunchbox.', 'item'); }
        if (d === 1 && !Q().has('mochi')) { await say([['mei', 'happy', 'Can you feed Mochi today? Mr. Park sells the tuna one. She likes the tuna one.']]); Q().start('mochi'); }
      });
    }
    if (d >= 5) return look('Dust on the table. Four chairs.');
    if (d === 4 && F('meiDead')) return look('Mei’s chair. Nobody moves it.');
    return look('The dining table. A vase of Mom’s peonies.');
  };
  H_.counter = (o, d) => d <= 2 ? look('The kitchen smells of sesame oil and toast.') : d === 3 ? look('The kettle is still warm.') : look('Dishes in the sink. No running water.');
  H_.fridge = (o, d) => {
    if (d === 3 && F('hijack') && once('fridgeWater')) return cut(async () => { inv().add('water'); inv().add('water', true); await say([['me', 'neutral', 'Two bottles. Mom would want me to take them.']]); });
    if (d === 4 && once('fridgeCan')) return cut(async () => { inv().add('can'); await say([['me', 'neutral', 'The power’s out. The kimchi will be fine. Kimchi is always fine.']]); });
    if (d <= 2) return look('Milk, kimchi, Dad’s sad diet yogurt, a cake Mei is NOT supposed to know about.');
    return look('Warm. Nearly empty.');
  };
  H_.sofa = (o, d) => cut(async () => { place(40, 168, 'up'); await S.act(d <= 2 ? 'Resting…' : 'Sitting in silence…', 2, 'sit'); if (d <= 2) G.clock.skip(20); });
  H_.tv = (o, d) => {
    if (d <= 2) return look('A cooking show. The chef is very passionate about leeks.');
    if (d === 3) return look('NEWS: “—cannot be uninstalled. Authorities urge residents to remain calm and avoid the highlighted districts—”', '“—the source of the application update has not been—”', 'The broadcast cuts to colour bars.');
    return look('Static.');
  };
  H_.shoerack = (o, d) => d >= 5 ? look('Dad’s shoes are gone.') : look('Dad’s office shoes, Mom’s sneakers, Mei’s tiny red ones.');
  H_.photo_h = (o, d) => {
    if (d >= 6 && !inv().has('photo')) return cut(async () => { inv().add('photo'); if (!Q().has('photo')) Q().start('photo', true); Q().step('photo', 'take'); await say([['me', 'sad', 'The frame is cracked. The photo inside is fine.'], ['me', 'sad', 'All four of us. Everyone squinting.']]); });
    return look('A family photo at the river. Dad is mid-sneeze.');
  };
  // ---- bathroom ----
  H_.sink = (o, d) => {
    if (d <= 3 && Q().active('morning' + d) && !Q().stepDone('morning' + d, 'brush')) return cut(async () => { place(23, 50, 'up'); await S.act('Brushing teeth…', 2.2, 'interact', 'brush'); Q().step('morning' + d, 'brush'); if (d === 1) await say([['me', 'happy', 'Minty.']]); });
    if (d >= 4) return look('The tap coughs. No water.');
    return look('Your reflection. Hair: questionable.');
  };
  H_.tub = () => look('Mei’s rubber duck army guards the bathtub.');
  H_.washer = () => look('Dad’s socks. Always just Dad’s socks.');
  // ---- parents / mei ----
  H_.pbed = (o, d) => d >= 5 ? look('Mom’s side is still made. Dad’s side has the shape of him.') : look('Mom and Dad’s bed. Dad’s side has three pillows. He claims it’s for his back.');
  H_.pphoto = H_.photo_h;
  H_.pdresser = () => look('Mom’s hair pins, Dad’s watch box, a card Mei made: “WORLD’S OKEST DAD”.');
  H_.vanity = () => look('A small bottle of perfume. Mom only wears it on anniversaries.');
  H_.pwardrobe = (o, d) => d >= 5 ? look('Dad’s rain jacket is missing. He took it.') : look('Suits, cardigans, a box labelled “TAXES (DO NOT OPEN)”.');
  H_.meibed = (o, d) => d >= 4 ? look(F('meiDead') ? ['me', 'cry', 'Her pillow still smells like strawberry shampoo.'] : 'The bed is unmade. Her slippers are gone.') : look('Mei’s bed. Seven plushies, all named Mochi.');
  H_.meidesk = (o, d) => {
    if (d === 4 && !Q().stepDone('mei4', 'note')) return cut(async () => {
      await say(['A note in purple marker, held down by her pink pen. YOUR pink pen.', { who: 'mei', mood: 'happy', text: '“Unni — I went to get Mochi from the school. She is all alone there!! I will be back before the timer. Don’t tell Mom. — Mei ★”', slow: true }, ['me', 'scared', 'Mei... you idiot. The school is on the grid.']]);
      set('meiMissing'); Q().step('mei4', 'note'); G.msgs.push('mei', 'mei', 'going to get mochi. back soon!! dont be mad', { quiet: true }); st().msgs.threads.mei.slice(-1)[0].t = st().t - 70;
      G.journal.write('Mei went to the school to get Mochi. The yellow sky. I have to find her.');
    });
    return look('Crayons, a half-finished drawing of the whole family with a giant orange cat.');
  };
  H_.toybox = () => look('Toys, mostly cat-themed.');
  H_.easel = (o, d) => d >= 4 ? look('Her last painting: a blue sky, a yellow sun, four people and a cat.') : look('A painting in progress. The sky is very, very blue.');
  H_.drawing = () => look('“MY FAMILY” — Dad has a moustache he does not have.');
  H_.plush_m = () => look('A cat plushie with one button eye.');
  // ---- exterior ----
  H_.shed = (o, d) => {
    if (Q().active('burial') && !inv().has('shovel')) return cut(async () => { await S.act('Pulling the door free…', 1.6, 'interact', 'thud'); inv().add('shovel'); set('shovel'); Q().step('burial', 'shovel'); G.world.rebuild(); await say([['me', 'sad', 'Dad’s shovel. He used it to plant Mom’s peonies.']]); });
    return look('The garden shed. Rakes, seed packets, Dad’s good shovel.');
  };
  H_.tap = (o, d) => {
    if (d >= 4) return look('Dry.');
    if (Q().active('flowers') && !inv().has('wcan')) return cut(async () => { await S.act('Filling the watering can…', 1.4, 'interact', 'water'); inv().add('wcan'); Q().step('flowers', 'can'); });
    return look('The garden tap drips.');
  };
  H_.gflowers = (o, d) => {
    if (inv().has('wcan')) return cut(async () => { await S.act('Watering…', 1.8, 'interact', 'water'); inv().remove('wcan'); set('wateredOh'); Q().step('flowers', 'water'); G.world.rebuild(); await say([['grandma', 'happy', 'Oh! What a good girl. My knees thank you. Take a barley candy.'], ['me', 'happy', 'Thank you, Grandma Oh.']]); });
    return look(d >= 5 ? 'Crushed peonies, pressed into the mud.' : 'Grandma Oh’s peonies. Pink, enormous, smug.');
  };
  H_.mailbox = (o, d) => d === 1 && once('postcard') ? look('A postcard from Aunt Sora in Busan: “The sea is beautiful. Come visit this summer!”') : look('Empty.');
  H_.swing = (o, d) => {
    if (Q().active('clip') && !Q().stepDone('clip', 'find')) return cut(async () => { await say(['Something glints in the grass under the swing.', ['me', 'happy', 'Found you. One yellow star.']]); inv().add('clip'); Q().step('clip', 'find'); });
    return cut(async () => { await S.act('Swinging…', 1.6, 'sit'); });
  };
  // ---- town ----
  const vend = (o, d) => {
    if (o.id === 'vending_st') {
      if (once('vendSt')) return cut(async () => { await S.act('Prying open the glass…', 1.8, 'interact', 'thud'); inv().add('water'); inv().add('can'); Q().step('escape', 'food'); await say([['me', 'neutral', 'Water. Peaches. Enough for a train ride.']]); });
      return look('Empty now.');
    }
    if (d >= 4) { if (d >= 7 && once('vend_' + o.id)) return cut(async () => { inv().add('water'); await say(['One bottle wedged in the coil.']); if (Q().active('escape')) Q().step('escape', 'food'); }); return look('Smashed. Picked clean.'); }
    return cut(async () => { const c = await G.dlg.choose('narr', 'Vending machine. Water ₩1,000.', ['Buy water', 'Leave it']); if (c === 0 && pay(1000)) { G.audio.sfx.thud(); inv().add('water'); } });
  };
  H_.vending_r = H_.vending_s = H_.vending_c = H_.vending_m = H_.vending_st = vend;
  H_.bench_r = H_.bench_s = H_.bench_st = (o, d) => cut(async () => { await S.act(d >= 4 ? 'Catching your breath…' : 'Resting on the bench…', 2, 'sit'); if (d >= 4) st().hunger = Math.max(st().hunger, st().hunger); });
  H_.pond_r = (o, d) => d >= 4 ? look('Ash floats on the pond.') : look('Two ducks argue about bread.');
  H_.busstop = H_.busstop_c = (o, d) => d >= 3 ? look('NO SERVICE — handwritten on cardboard.') : look('Bus 12 — every 15 minutes. Mr. Lim says it’s more like every 40.');
  H_.bikes = () => look('Jiwoo’s red bike, chained to Minjun’s blue one. They do this on purpose.');
  H_.locker = (o, d) => d >= 5 ? look('Your locker hangs open. Someone took your spare jumper. Good. I hope they’re warm.') : look('Your locker. A photo of Mochi, a spare jumper, three hair ties.');
  H_.notice = (o, d) => d >= 5 ? look('Handwritten lists: names, “LOOKING FOR”, phone numbers.', 'You add yours: “HANEUL — looking for my Dad.”') : look('SPORTS DAY SIGN-UPS · Library hours · Lost: one (1) umbrella, very large.');
  H_.blackboard = (o, d) => d >= 5 ? look('Someone wrote “WE WERE HERE” in big letters. Underneath, smaller: 31 names.') : look('Today’s date. “Chapter 4: Metaphor”.');
  H_.tdesk = (o, d) => d >= 5 ? look('Mr. Kang’s mug: WORLD’S MOST ADEQUATE TEACHER.') : look('Mr. Kang’s mug: WORLD’S MOST ADEQUATE TEACHER.');
  H_.mydesk = (o, d) => S.attendClass(d);
  H_.pharmacy = (o, d) => {
    if (d === 6 && Q().active('mom6') && !Q().stepDone('mom6', 'medicine')) return cut(async () => { await say(['The glass is gone. Shelves on the floor. Glass crunches underfoot.']); await S.act('Searching through the rubble…', 2.4, 'interact', 'dig'); inv().add('medicine'); Q().step('mom6', 'medicine'); await say([['me', 'neutral', 'Fever reducer. Bandages. Okay. Okay.']]); });
    if (d === 5) return look('A queue of people that is no longer there. Their umbrellas, left behind.');
    if (d >= 6) return look('Empty now.');
    return look('Pharmacy. The pharmacist waves through the window.');
  };
  H_.dadcar = (o, d) => {
    if (d === 5 && F('dadLost') && !Q().stepDone('dad5', 'find')) return cut(async () => {
      await say([['me', 'scared', 'That’s... Dad’s car.'], 'The driver’s door hangs open. The keys are still in the ignition. The engine is cold.', 'On the seat: a paper pharmacy bag. On the floor: his glasses, one lens cracked.']);
      inv().add('glasses', true); inv().add('medicine', true); G.audio.sfx.pickup(); toast('Got: Dad’s glasses, Medicine', 'item');
      await say([['me', 'cry', 'DAD! DAD!'], 'Only the wind answers. You call until your voice cracks.', ['rescuer', 'sad', 'Miss... we searched this whole block. There’s no one by that car. I’m sorry.'], ['me', 'sad', 'He can’t see without his glasses. He can’t have gone far. He can’t...']]);
      Q().step('dad5', 'find'); set('foundCar');
      G.journal.write('Dad’s car at Central Crossing. Door open. His glasses. No Dad. I looked everywhere. Everywhere. He has to be somewhere.');
    });
    if (d >= 5) return look('Dad’s car. I closed the door. In case he comes back.');
  };
  H_.northgate = (o, d) => S.northOpen() ? look('The fence is torn open. The road north leads to the old station.') : look('“NORTH LINE — CLOSED FOR RENOVATION”. A chain and padlock.');
  H_.bakery = (o, d) => {
    if (d >= 4) return look('Shutters down. A note: “Gone to my sister’s. Take what you need. — Yoon”', ...(d >= 6 && once('bakeryBread') ? [] : []));
    return cut(async () => { const c = await G.dlg.choose('baker', 'Milk bread, fresh this morning! ₩2,000.', ['Buy bread', 'Just looking'], 'happy'); if (c === 0 && pay(2000)) inv().add('bread'); });
  };
  H_.florist = (o, d) => {
    if (d >= 4) return look('Buckets of wilted roses. The smell is too sweet.');
    return cut(async () => { const c = await G.dlg.choose('narr', 'Wildflower bouquet — ₩5,000.', ['Buy flowers', 'Not today']); if (c === 0 && pay(5000)) inv().add('flowers'); });
  };
  H_.arcade = (o, d) => d >= 4 ? look('Dark screens.') : cut(async () => { await say(['The claw machine has a giant orange cat plush.']); const c = await G.dlg.choose('narr', 'One try: ₩500', ['Try', 'Leave']); if (c === 0 && pay(500)) { await S.act('...', 1.5); await say([Math.random() < .3 && once('clawWin') ? ['me', 'happy', 'NO WAY. I won! Mei is going to scream.'] : ['me', 'neutral', 'The claw is weak. It’s always weak.']]); } });
  H_.books = (o, d) => d >= 4 ? look('Pages scattered on the pavement like leaves.') : look('BOOKSHOP — “The Little Prince” is in the window. Of course it is.');
  H_.register = (o, d) => S.talkPark();
  H_.shelf1 = H_.shelf2 = (o, d) => d >= 5 ? look('Picked clean.') : d === 4 ? look('Half empty. People took everything with a long shelf life.') : look('Snacks, ramen, a whole aisle of the strawberry milk Mei likes.');
  H_.fridgecase = (o, d) => d >= 5 ? look('Warm. Dark. Empty.') : look('Banana milk, strawberry milk, iced coffee.');
  H_.backroom = (o, d) => {
    if (d === 6 && Q().active('mom6') && !Q().stepDone('mom6', 'water')) return cut(async () => { await S.act('Searching the back room…', 2, 'interact', 'thud'); inv().add('water'); inv().add('water', true); inv().add('ramen', true); Q().step('mom6', 'water'); await say([['me', 'neutral', 'Two bottles behind the boxes. And ramen.']]); });
    if (d >= 7 && once('backroom7')) return cut(async () => { await S.act('Searching…', 1.8, 'interact', 'thud'); inv().add('can'); inv().add('water', true); Q().step('escape', 'food'); await say([['me', 'neutral', 'Mr. Park left a box with my name on it. HANEUL — FOR THE ROAD.']]); });
    return look('STAFF ONLY.');
  };
  H_.dumpster = () => look('The smell is incredible, and not in a good way.');
  // ---- shelter ----
  H_.mommat = (o, d) => {
    if (F('momDead')) return look('Her mat. Her blanket, folded the way she liked.');
    if (d === 5) return cut(async () => { await say([['mom', 'tired', 'I’m fine, sweetheart. It’s just my leg.'], ['mom', 'tired', 'Your father will find us here. He always finds us.']]); });
    if (d === 6) {
      if (Q().stepDone('mom6', 'water') && Q().stepDone('mom6', 'medicine')) return S.momLast();
      return cut(async () => { await say([['mom', 'tired', 'Haneul... is that you?'], ['me', 'sad', 'I’m getting water, Mom. And medicine. Wait for me.'], ['mom', 'tired', 'Don’t... go far.']]); });
    }
    return look('Mom.');
  };
  H_.mymat = (o, d) => {
    if (d === 5 && F('inShelter')) return S.sleep();
    if (d >= 6) return look(['me', 'tired', 'I can’t sleep now.']);
    return look('A thin mat.');
  };
  H_.generator = () => cut(async () => { await S.act('Charging phone…', 2, 'interact'); G.clock.skip(30); st().battery = 100; toast('Phone: 100%'); });
  H_.radio = (o, d) => cut(async () => {
    if (!Q().has('radio')) Q().start('radio', true);
    await say([...{ 5: ['“—evacuation routes south are closed—”', '“—if you can hear this, stay off the highlighted—”'], 6: ['Static. Then, faintly: “—the old north line—”', 'Static.'], 7: ['Only static.'] }[Math.min(7, d)] || ['Static.']]);
    Q().step('radio', 'listen');
  });
  H_.jug = (o, d) => {
    if (d === 5 && once('jug5')) return cut(async () => { await S.act('Drinking…', 1.2, 'eat', 'water'); st().thirst = Math.min(100, st().thirst + 35); await say([['grandma', 'neutral', 'Slowly, child. It’s for everyone.']]); });
    return look('Empty.');
  };
  H_.cart = (o, d) => {
    if (!F('momDead')) return look('A wooden handcart. Someone used it to bring blankets.');
    return cut(async () => {
      await say([['grandma', 'sad', 'I’ll help you lift her.'], 'Together you wrap Mom in her blue quilt and lay her in the cart. She weighs almost nothing.', ['me', 'sad', 'Come on, Mom. I’m taking you somewhere nice.']]);
      set('cartTaken'); G.followers.add('cart'); Q().step('burial', 'cart'); inv().add('scarf'); G.world.rebuild();
    });
  };
  // ---- alley / meadow ----
  H_.mdoor = (o, d) => cut(async () => {
    if (!G.followers.has('cart') || !inv().has('shovel')) { await say([['me', 'neutral', 'Not yet. I need to bring Mom. And something to dig with.']]); return; }
    await say(['The handle is warm. Somewhere behind the door, birds are singing.']);
    Q().step('burial', 'door'); set('doorOpened');
    G.audio.sfx.chime();
    await G.ui.flashWhite(900);
    G.world.go('meadow', 320, 500, 'up', { fadeMs: 600 });
  });
  H_.bigtree = () => look('The tree is enormous. Its leaves sound like rain.', 'The bark is warm in the sun.');
  H_.pond_m = () => look('The water is perfectly clear. You cup it in your hands—', '—and your hands come up dry. There is nothing to drink.');
  H_.berries = () => look('Ripe purple berries. You pick one. It crumbles like ash between your fingers.', 'It tastes of nothing at all.');
  H_.flowers_m = () => cut(async () => { if (inv().count('flowers') >= 1) { await say(['You already have an armful.']); return; } await S.act('Picking wildflowers…', 1.6, 'interact'); inv().add('flowers'); });
  H_.grave = (o, d) => S.burialStep();
  H_.mdoor_exit = () => S.leaveMeadow();
  // ---- station ----
  H_.railing = () => { const i = S.skyIndex(); return look(...[['The whole city, all the way to the mountains. The river throws the light back at the sky.', 'Somewhere over there, Dad’s office. Somewhere over there, everyone.'], ['The river is orange, too.'], ['Smoke rises from three districts at once.'], ['Half the towers are gone. The river carries ash out to sea.'], ['The city is burning. You can feel the heat from here.'], ['Nothing on the far bank moves.'], ['Black water. Black sky. Little fires like candles.'], ['You can’t tell where the city ends and the sky begins.']][i]); };
  H_.mailbox_ = null;
  H_.arch = () => cut(async () => { await G.ui.fade(1, 300); place(320, 168, 'up'); await G.ui.fade(0, 300); if (Q().active('escape')) Q().step('escape', 'train'); if (once('platformIntro')) await say(['The platform. An old train sits at the end of the line, lights on, engine ticking like a sleeping animal.', ['me', 'neutral', 'There’s no one here. The door is open.']]); });
  H_.arch_back = () => cut(async () => { await G.ui.fade(1, 300); place(320, 300, 'down'); await G.ui.fade(0, 300); });
  H_.timetable = () => look('NORTH LINE — 06:10 · 09:40 · 13:15 · 17:50', 'All services suspended.', 'Underneath, in marker: “ONE MORE. WHEN IT’S READY.”');
  H_.board = () => S.boardTrain();
  H_.meibag = () => S.findMei();

  // ================= NPC talk =================
  S.talk = function (n) {
    const id = n.id, d = cd();
    if (n.cat) return S.talkMochi(n);
    if (id === 'park') return S.talkPark();
    if (n.generic) return look(...S.pedLine(n));
    const T = {
      mom() {
        if (d <= 2) { if (H() < 12) return [['mom', 'happy', 'Teeth, uniform, bag. And EAT.']]; return [['mom', 'happy', 'How was school? Did Mr. Kang like your essay?'], ['me', 'neutral', 'He said it was “adequate”.'], ['mom', 'happy', 'From him, that’s a love letter.']]; }
        if (d === 3 && !F('hijack')) return [['mom', 'happy', 'Go, go. And text me at lunch.']];
        if (d === 3) return [['mom', 'neutral', 'Try to rest, sweetheart. I’m right here.']];
        if (d === 4) return F('meiDead') ? [['mom', 'cry', '...'], ['me', 'sad', 'Mom. I’m here.']] : [['mom', 'scared', 'Dad went to look by the river. Go to the school, Haneul. Please. Bring her home.']];
        if (d === 5) return [['mom', 'tired', 'Your father will be back soon. He promised.']];
        return [['mom', 'tired', '...']];
      },
      dad() {
        if (d <= 2) return [['dad', 'happy', 'Why don’t skeletons fight each other?'], ['me', 'neutral', 'Dad.'], ['dad', 'happy', 'They don’t have the guts.']];
        if (d === 3) return [['dad', 'neutral', 'The roads are a nightmare. Took me four hours to get home.'], ['dad', 'neutral', 'Get some sleep. I’ll keep watch.']];
        if (d === 4) return F('meiDead') ? [['dad', 'sad', '...'], 'Dad stares at the garden. He doesn’t say anything for a long time.'] : [['dad', 'scared', 'I’m going back out to look by the river. You check the school.']];
        return null;
      },
      mei() {
        if (Q().active('clip') && inv().has('clip')) return 'clip';
        if (d === 1) return [['mei', 'happy', 'Unni! Unni! Did you feed Mochi?']];
        if (d === 2) return [['mei', 'happy', 'When I grow up I’m going to be a cat doctor. For cats.']];
        if (d === 3 && F('hijack')) return [['mei', 'scared', 'Unni... is the sky going to stay orange?'], ['me', 'neutral', 'No. It’ll be blue again tomorrow.'], ['mei', 'scared', 'Promise?'], ['me', 'neutral', '...Promise.']];
        return [['mei', 'happy', 'Unni, look, I can whistle!'], 'She cannot whistle.'];
      },
      jiwoo() {
        if (d <= 3 && fClass(d) && !Q().stepDone('school' + d, 'friends')) return 'friends';
        if (d === 1) return [['jiwoo', 'happy', 'Did you do number 7? Lie to me if you didn’t.']];
        return [['jiwoo', 'happy', 'Tteokbokki after school? You’re paying, I paid last time.'], ['me', 'neutral', 'You did NOT pay last time.']];
      },
      minjun() {
        if (d <= 3 && fClass(d) && !Q().stepDone('school' + d, 'friends')) return 'friends';
        return [['minjun', 'neutral', 'I studied for forty-one minutes yesterday. Personal best.'], ['me', 'neutral', 'Incredible.'], ['minjun', 'happy', 'I know.']];
      },
      kang() {
        if (Q().active('library') && inv().has('book')) return 'library';
        if (d <= 3 && !fClass(d)) return [['kang', 'neutral', 'Haneul. Your seat is the one with your name carved in it. Don’t think I didn’t notice.'], ['kang', 'neutral', 'Sit when you’re ready. Class starts when you do.']];
        return [['kang', 'neutral', 'Adequate work today.']];
      },
      grandma() {
        if (d <= 2) { if (!Q().has('flowers')) return 'flowers'; return [['grandma', 'happy', 'Your mother was just as tall as you at your age. Taller, maybe. Ha!']]; }
        if (d <= 4) return [['grandma', 'sad', 'In my day the sky was the sky. Go inside, child. Go to your family.']];
        if (F('momDead') && !F('meadowDone')) return S.doorVisible() ? [['grandma', 'sad', 'Take her somewhere with flowers, child. Somewhere quiet.'], ['grandma', 'neutral', 'Behind the bakery. I heard someone say. Don’t ask me how they knew.']] : [['grandma', 'sad', 'Let her rest now.']];
        if (cd() >= 7 || F('meadowDone')) return 'north';
        return [['grandma', 'neutral', 'Drink some barley tea. It’s cold, but it’s tea.']];
      },
      baker: () => [['baker', 'happy', 'Morning, Haneul! Tell your mother I saved her a sesame loaf.']],
      rescuer1: () => d === 4 ? [['rescuer', 'sad', 'Please. Stay back from the tape.']] : [['rescuer', 'neutral', 'If you’re looking for someone, write their name at the school shelter.']],
      rescuer2: () => [['rescuer', 'neutral', 'Keep away from the east wing.']],
      refugee1: () => [['gen1', 'neutral', 'My son was at the harbour. C3. He’ll come. He’ll come.']],
      refugee2: () => [['gen2', 'sad', 'I keep checking the grid. As if knowing helps.']],
    };
    const fn = T[id]; const r = fn ? fn() : null;
    if (r === 'friends') return S.meetFriends();
    if (r === 'clip') return cut(async () => { await say([['me', 'happy', 'Mei. Look what I found.'], ['mei', 'happy', 'MY STAR! Unni, you’re the best unni in the universe!!'], 'She clips it on crooked. You don’t fix it.']); inv().remove('clip'); Q().step('clip', 'give'); set('clipGiven'); });
    if (r === 'library') return cut(async () => { await say([['me', 'scared', 'Um. Mr. Kang. I have a book... that is a little... late.'], ['kang', 'neutral', '“The Little Prince”. What is essential is invisible to the eye, Haneul.'], ['kang', 'neutral', 'Including, apparently, due dates.'], ['me', 'happy', 'Sorry, sir.']]); inv().remove('book'); Q().step('library', 'return'); });
    if (r === 'flowers') return cut(async () => { await say([['grandma', 'happy', 'Haneul! Would you be a dear? My knees won’t let me reach the tap today. Water my peonies?'], ['me', 'happy', 'Of course, Grandma Oh.']]); Q().start('flowers'); });
    if (r === 'north') return cut(async () => { await say([['grandma', 'neutral', 'You buried her? Good. Good girl.'], ['grandma', 'neutral', 'Listen. My husband drove trains on the North Line for thirty years.'], ['grandma', 'neutral', 'People are saying one still runs. North of Central Crossing. The fence is down now.'], ['me', 'sad', 'Come with me.'], ['grandma', 'happy', 'Oh, child. My knees. Someone has to keep the candles lit.'], ['grandma', 'sad', 'Go. Live. That’s what she wanted.']]); });
    if (!r) return look('...');
    return look(...r);
  };
  const fClass = d => F('class' + d);
  S.pedLine = function (n) {
    const d = cd(), i = S.skyIndex();
    const L = i === 0 ? ['Lovely day, isn’t it?', 'The cherry trees are early this year.', 'Have you tried the new cafe?', 'I’m late, I’m so late!', 'Hi! You’re the Kims’ eldest, aren’t you?'] : i === 1 ? ['Get out of my way!', 'It’s on my phone too— it’s on everyone’s!', 'Which square is this? WHICH SQUARE?', 'Go home! Just go home!'] : ['Have you seen a man in a grey coat?', 'There’s water at the school, they say.', 'Don’t stay in one place too long.', '...'];
    return [{ who: n.L, text: U.pick(L) }];
  };
  S.talkMochi = function (n) {
    return cut(async () => {
      const d = cd();
      if (d <= 3 && Q().active('mochi') && inv().has('catfood')) { await S.act('Feeding Mochi…', 1.8, 'interact'); inv().remove('catfood'); Q().step('mochi', 'feed'); await say(['Mochi eats with her whole face. Then she headbutts your knee.']); return; }
      if (d >= 6) {
        if (!F('mochiFound')) { set('mochiFound'); await say([['me', 'cry', 'Mochi?! You’re alive...'], 'She is thin, and her orange spot is grey with ash, but she purrs like an engine.', ['me', 'sad', 'Mei would be so happy.']]); }
        const c = await G.dlg.choose('me', 'Come with me, Mochi?', ['Pick her up', 'Let her be']);
        if (c === 0) { set('mochiBoard'); G.npcs.sync(G.state.scene); await say(['She lets you carry her. She is warm.']); }
        return;
      }
      await say(['Mochi blinks at you slowly. That means I love you, in cat.']);
    });
  };
  S.talkPark = function () {
    const d = cd();
    return cut(async () => {
      if (d <= 3) {
        const opts = ['Cat food (₩3,000)', 'Water (₩1,000)', 'Ramen (₩1,500)', 'Nothing'];
        const c = await G.dlg.choose('park', d === 3 && F('hijack') ? 'Take what you need. Quickly.' : 'Haneul! What’ll it be?', opts, 'happy');
        if (c === 0 && pay(3000)) { inv().add('catfood'); if (Q().active('mochi')) Q().step('mochi', 'buy'); }
        if (c === 1 && pay(1000)) inv().add('water');
        if (c === 2 && pay(1500)) inv().add('ramen');
        return;
      }
      if (d === 4 && Q().active('supplies4')) {
        await say([['park', 'sad', 'Haneul. I heard about your sister. I— I’m sorry.'], ['park', 'sad', 'Here. Ramen, water. No. No money. Take it for your mother.']]);
        inv().add('ramen'); inv().add('ramen', true); inv().add('water'); inv().add('water', true); Q().step('supplies4', 'food'); Q().step('supplies4', 'water');
        return;
      }
      if (d === 6) { await say([['park', 'tired', 'Back room. Whatever’s left. I’m too tired to guard it.']]); return; }
      await say([['park', 'neutral', 'Stay safe, Haneul.']]);
    });
  };

  // ================= school day =================
  S.attendClass = function (d) {
    if (d >= 4) return look('Your name is carved under the lid. HANEUL ♥ (Jiwoo added the heart).');
    if (!Q().active('school' + d) || Q().stepDone('school' + d, 'class')) return look('Your desk. Someone drew a cat on it.');
    return cut(async () => {
      await G.ui.fade(1, 300); set('inClass'); G.npcs.sync('school', true); place(310, 136, 'up'); G.player.setPose('sit'); await G.ui.fade(0, 300);
      const late = G.clock.minOfDay() > 630;
      if (late) await say([['kang', 'neutral', 'Ah. Haneul. So kind of you to join us.'], ['me', 'scared', 'Sorry, sir!']]);
      if (d === 1) {
        await say([['kang', 'neutral', 'Chapter four. Metaphor. Who can give me an example?'], ['minjun', 'happy', 'My brain is a potato.'], ['kang', 'neutral', 'That is, technically, a metaphor. Thank you, Minjun.']]);
        const c = await G.dlg.choose('kang', 'Haneul. “The sky wept.” What is this?', ['Personification', 'A simile', 'Weather']);
        await say([c === 0 ? ['kang', 'happy', 'Correct. Adequate.'] : ['kang', 'neutral', 'No. It is personification, Haneul. The sky cannot weep.'], ['jiwoo', 'happy', '(whispers) the sky CAN weep, it’s called rain']]);
      } else if (d === 2) {
        await say([['kang', 'neutral', 'Quiz. Pencils out. Minjun, borrow one from Haneul.'], ['minjun', 'happy', '(whispers) i owe you my life']]);
        const c = await G.dlg.choose('narr', 'Q3: Who wrote “The Little Prince”?', ['Antoine de Saint-Exupéry', 'Hans Christian Andersen', 'Mr. Kang']);
        if (c === 2) await say([['kang', 'neutral', 'Flattering. Incorrect.']]);
      } else {
        // DAY 3: the hijack
        await say([['kang', 'neutral', 'Settle down. Today: essay structure. Introduction, body, conclu—']]);
        G.audio.sfx.buzz(); await U.wait(250); G.audio.sfx.buzz(); G.cam.doShake(1, .4);
        await say(['Every phone in the room vibrates at once. Then again. Then again.', ['kang', 'neutral', 'Phones away. All of you. Minjun—'], ['minjun', 'scared', 'Sir, it won’t stop. It’s... YPT?'], ['jiwoo', 'scared', 'Mine too. There’s a new tab.']]);
        set('hijackPending');
        await say([['me', 'scared', 'My YPT has a new tab. I didn’t add anything...'], 'You open your phone.']);
        setTimeout(() => G.phone.open('ypt'), 60);
        return;
      }
      await card('', 'Classes…', 1600);
      await G.ui.fade(1, 400);
      const target = 15.5 * 60; const now = G.clock.minOfDay(); if (now < target) G.clock.skip(target - now);
      set('inClass', false); set('class' + d); Q().step('school' + d, 'class');
      G.player.forcePose = null; place(322, 152, 'down'); G.npcs.sync('school', true);
      G.audio.sfx.bell();
      await G.ui.fade(0, 500);
      await say([['jiwoo', 'happy', 'FREEDOM. Meet us in the yard!']]);
    });
  };
  S.meetFriends = function () {
    const d = cd();
    return cut(async () => {
      if (d === 1) await say([['jiwoo', 'happy', 'Okay, important question. If you could be any animal—'], ['minjun', 'neutral', 'Not this again.'], ['jiwoo', 'happy', '—Haneul would be a cat. Obviously.'], ['me', 'happy', 'Then you’re a golden retriever.'], ['jiwoo', 'happy', 'I accept this.'], ['minjun', 'neutral', 'What am I?'], ['me', 'neutral', 'A potato. Your words.'], ['jiwoo', 'happy', 'HA!']]);
      else await say([['minjun', 'happy', 'I got 8 out of 10. Who’s the genius now.'], ['jiwoo', 'neutral', 'You copied Haneul.'], ['minjun', 'happy', 'I was INSPIRED by Haneul.'], ['jiwoo', 'happy', 'Same time tomorrow? Tteokbokki. Haneul pays.'], ['me', 'happy', 'Tomorrow. Promise.']]);
      Q().step('school' + d, 'friends');
      if (d === 2) G.journal.write('Jiwoo made me promise tteokbokki tomorrow. Minjun got 8/10 (copied). Mei lost her star clip. Normal day. Good day.');
    });
  };
  S.doHijack = function () {
    set('hijackPending', false); set('hijack'); set('hijackT', st().t); set('hijackDay', G.clock.day());
    for (const q of ['morning3', 'school3']) if (Q().active(q)) { const qq = st().quests[q]; qq.state = 'done'; }
    const atSchool = G.state.scene === 'school';
    G.ypt.hijack(); G.countdown.start(); G.phone.render();
    G.audio.sfx.sting(); G.audio.setMusic('tense');
    setTimeout(() => cut(async () => {
      G.phone.close();
      await say([['me', 'scared', 'A countdown. Five hours. A grid of the city... our district is on it.'], ['me', 'scared', 'I can’t close it. I can’t go back to the timer. It won’t let me out.'], 'Someone screams in the corridor. Chairs scrape. Outside the window, the sky is changing colour.', ['kang', 'scared', 'Everyone— listen to me! Go home. Go straight home to your families. NOW!']]);
      set('inClass', false); set('class3'); Q().step('school3', 'class'); S.finishQuest('school3');
      Q().start('flee'); if (!atSchool) Q().step('flee', 'escape', true); G.player.forcePose = null; G.npcs.sync('school', true); G.world.rebuild();
      G.msgs.push('mom', 'mom', 'HANEUL WHERE ARE YOU. Come home NOW. I’m getting Mei.');
      G.msgs.ask('mom', [{ text: 'im at school, coming now' }, { text: 'mom what is this' }], 'hijackMom');
      setTimeout(() => { G.msgs.push('dad', 'dad', 'Leaving work now. Stay with Mom. Love you.'); }, 5000);
      setTimeout(() => { G.msgs.push('jiwoo', 'jiwoo', 'are u seeing this. my dad is driving us south. text me when ur home ok??'); }, 9000);
      setTimeout(() => G.msgs.push('class', 'minjun', 'everyone be safe ok', { who: 'Minjun' }), 14000);
      G.journal.write('Something happened at school. YPT has a new tab. A countdown. The sky is going orange. Everyone is running.');
    }), 2600);
  };

  // ================= sleeping =================
  S.sleep = function () { return cut(() => S.doSleep()); };
  S.doSleep = function () {
    const d = cd();
    return (async () => {
      if (d === 3) set('dadHome');
      if (d <= 2) Q().step('evening' + d, 'sleep');
      if (d === 3) Q().step('flee', 'sleep');
      if (d === 4) Q().step('mei4', 'sleep');
      if (d === 5) Q().step('shelter5', 'sleep');
      S.writeNightDiary(d);
      G.player.setPose('sleep'); G.player.hidden = d <= 4;
      if (d <= 4) place(23, 60, 'down');
      await G.ui.fade(1, 1200);
      if (d === 5) G.followers.remove('mom');
      st().battery = d <= 3 ? 100 : Math.min(100, st().battery + (d <= 4 ? 20 : 0));
      G.clock.skipTo(8, { nextDay: true, silent: true });
      if (d >= 3) { st().hunger = Math.max(20, st().hunger - 15); st().thirst = Math.max(20, st().thirst - 20); }
      const nd = d + 1;
      if (nd === 4) { G.msgs.push('mei', 'mei', 'going to get mochi. back soon!! dont be mad', { quiet: true }); }
      await S.startDay(nd);
    })();
  };
  S.writeNightDiary = function (d) {
    const T = {
      1: 'Monday. Mei thinks Mochi had kittens (she did not). Kang said my essay was adequate. Dad came home late and told the skeleton joke again. I laughed. Don’t tell him.',
      2: 'Quiz was fine. Dad’s curry was NOT fine. Mom laughed so hard she cried. I want to remember tonight.',
      3: 'Mom, Mei and Dad are all home. The sky outside is the wrong colour. The first one hit somewhere far away; the windows rattled. Mei is sleeping in my bed. I said the sky would be blue tomorrow. I promised.',
      4: 'Mei. Mei. Mei. I have her star clip in my pocket. I can’t write anything else.',
      5: 'Dad didn’t come back. The house fell down around us. Mom’s leg is bad. We are at the school now, in the corridor where I used to run late to class. Grandma Oh gave me her blanket.',
    };
    if (T[d]) G.journal.write(T[d]);
  };
  S.onMidnight = function () { st().ypt.studyToday = 0; };

  // ================= Day 4: Mei =================
  S.d4wake = function () {
    setTimeout(() => cut(async () => { await say([['me', 'scared', 'Mei? ...Mei?'], 'Her bedroom door is open.']); }), 300);
  };
  S.onBomb = function (cell, silent) {
    const d = cd();
    if (d === 4 && cell === 'A2' && Q().stepDone('mei4', 'note') && !F('meiAftermath')) {
      set('meiAftermath'); st().damage.A2 = Math.max(st().damage.A2, 2);
      setTimeout(() => toast('The school. It hit the school.'), 1500);
    }
    if (d === 5 && cell === 'B2' && F('dadLeft')) { set('dadLost'); Q().step('dad5', 'wait'); }
    if (d === 3 && F('hijack') && !F('firstBomb')) { set('firstBomb'); G.journal.write('The first one. Far away. The whole house shook anyway.'); }
    if (G.phone.isOpen) G.phone.render();
  };
  S.findMei = function () {
    return cut(async () => {
      await say(['A small pink backpack. A cat keychain on the zip.', ['me', 'scared', 'That’s... that’s Mei’s.'], 'Beside it, in the dust, a yellow star hairclip.']);
      if (!inv().has('clip')) inv().add('clip'); set('foundClip');
      const r = G.npcs.get('rescuer1');
      await say([['rescuer', 'sad', 'Miss. Miss— is that your sister’s?'], ['me', 'scared', 'Where is she? Where is she?!'], ['rescuer', 'sad', 'We found a little girl by the east building, near the cat shelter. We were too late.'], ['rescuer', 'sad', 'She’s with us now. We’ll take care of her, I promise. Please — don’t go closer. Remember her the way she was.']]);
      await G.ui.fade(1, 1400);
      G.audio.sfx.heartbeat(); await U.wait(800); G.audio.sfx.heartbeat();
      await card('', 'Mei — 10 years old. She loved cats, the colour yellow, and her big sister.', 4200);
      set('meiDead'); st().deaths.mei = st().t; Q().step('mei4', 'search'); G.world.rebuild();
      await G.ui.fade(0, 1400);
      await say([['me', 'cry', '...I promised her the sky would be blue.']]);
      G.journal.write('I found her clip. I didn’t see her. The rescuer said I should remember her the way she was. Yellow dress. Singing. Wrong lyrics.');
    });
  };
  S.onQuestStep = null;

  // ================= Day 5: Dad =================
  S.d5wake = function () {
    setTimeout(() => cut(async () => {
      await say(['Dad is at the front door, pulling on his rain jacket.']);
      await G.world.go('home', 140, 160, 'down');
      await U.wait(500);
      await say([['dad', 'neutral', 'Haneul. Mom’s heart pills ran out. The pharmacy at Central Crossing might still be open.'], ['me', 'scared', 'Dad, the grid— Central is on it.'], ['dad', 'happy', 'Then I’ll be quick. I’m very fast. Remember sports day?'], ['me', 'sad', 'You pulled a hamstring.'], ['dad', 'happy', 'Quickly. I pulled it quickly.'], ['dad', 'neutral', 'Watch your mother. I’ll be back before noon. Promise.'], 'He hugs you too hard. Then he’s gone.']);
      set('dadLeft'); set('dadLeftT', st().t); G.npcs.sync('home');
      G.msgs.ask('dad', [{ text: 'be careful dad' }, { text: 'come back fast. i mean it' }], 'dadGo');
      G.journal.write('Dad went to the pharmacy for Mom’s pills. He said he’d be back before noon. He promised.');
    }), 300);
  };
  S.dadTimeline = function () {
    const t0 = F('dadLeftT'); if (t0 == null || cd() !== 5) return;
    const dt = st().t - t0;
    if (dt > 50 && once('dadMsg1')) G.msgs.push('dad', 'dad', 'Line is around the block 😑 Everyone’s very polite though');
    if (dt > 105 && once('dadMsg2')) G.msgs.push('dad', 'dad', 'Got them!! Coming home. Bridge closed, going round by Central Crossing.');
    if (dt > 125 && once('dadForce')) G.countdown.force('B2', 4);
    if (F('dadLost') && once('dadMsg3')) { setTimeout(() => { G.msgs.push('mom', 'mom', 'Haneul is Dad with you? He isn’t answering'); }, 4000); setTimeout(() => toast('Central Crossing. Dad said he was going through Central Crossing.'), 2500); }
  };
  S.momHomeD5 = function () {
    if (cd() !== 5 || !Q().stepDone('dad5', 'find') || F('houseHit')) return;
    cut(async () => {
      Q().step('dad5', 'home');
      await say([['mom', 'scared', 'Haneul! Where is— where’s your father?'], ['me', 'sad', 'I found his car. He wasn’t there. Mom, he wasn’t there.'], 'You give her the pharmacy bag. Her hands are shaking too much to open it.', ['mom', 'sad', 'He’ll come home. He always comes home.']]);
      G.countdown.force('A1', 0.3);
      await U.wait(1200);
      await say([['me', 'scared', 'Mom— the countdown, it’s—']]);
      await U.wait(400);
      G.countdown.advance(1);
      await U.wait(1800);
      set('houseHit'); st().damage.A1 = Math.max(3, st().damage.A1); G.world.rebuild();
      await G.ui.fade(1, 200); await U.wait(1500); await G.ui.fade(0, 1500);
      await say(['Dust. Ringing. The ceiling is on the floor.', ['mom', 'tired', 'Haneul... Haneul?'], ['me', 'scared', 'Mom! I’m here! Are you hurt?'], ['mom', 'tired', 'My leg. I can’t... I can’t put weight on it.']]);
      Q().start('shelter5');
      G.journal.write('The house is gone. Mom can’t walk on her own. The school is a shelter now.');
    });
  };
  S.helpMom = function () {
    return cut(async () => {
      await S.act('Helping Mom up…', 2, 'interact', 'thud');
      Q().step('shelter5', 'help');
      await say([['mom', 'tired', 'Okay. Okay. Lean on— no, I lean on you. That’s how it works now, huh.'], ['me', 'neutral', 'The school. Mr. Kang said it’s a shelter. Hold on to me.']]);
      G.followers.add('mom'); G.npcs.sync(G.state.scene);
    });
  };
  S.arriveShelter = function () {
    cut(async () => {
      G.followers.remove('mom'); set('inShelter'); Q().step('shelter5', 'go'); G.world.rebuild(); G.npcs.sync('school', true);
      await say(['The corridor is lined with mats and candles. People talk in whispers.', ['grandma', 'happy', 'Haneul! Oh, thank goodness. Bring her here, here — this mat.'], ['mom', 'tired', 'Grandma Oh. You made it.'], ['grandma', 'neutral', 'Of course. Who else would bully everyone into sharing?']]);
    });
  };

  // ================= Day 6: Mom =================
  S.momLast = function () {
    return cut(async () => {
      inv().remove('medicine'); inv().remove('water');
      await say(['You help her sit up. She drinks. You give her the medicine.', ['mom', 'tired', 'You found it. My brave girl.'], ['mom', 'tired', 'Come here. Sit with me a while.']]);
      place(54, 100, 'left'); G.player.setPose('sit');
      await say([['mom', 'neutral', 'When I was your age I wanted to be a painter. Did I ever tell you?'], ['me', 'sad', 'No.'], ['mom', 'happy', 'I painted the sky. Over and over. Blue, always blue. Your grandfather said I was wasting paint.'], ['mom', 'happy', 'Then I had you, and I named you after it. Haneul. Sky.'], ['me', 'cry', 'Mom...'], ['mom', 'tired', 'Mei was our sun. Dad was... Dad was the terrible weather.'], ['me', 'cry', 'Don’t joke. Please.'], ['mom', 'tired', 'I’m going to close my eyes for a little while. Stay?'], ['me', 'cry', 'I’ll stay.']]);
      await G.ui.fade(1, 2500);
      G.clock.skip(150, { silent: true });
      await card('', 'You hold her hand until it is cooler than yours.', 4200);
      set('momDead'); set('momDeathT', st().t); st().deaths.mom = st().t;
      Q().step('mom6', 'return');
      G.countdown.setRandom();
      const m = st().meadow; m.open = true; m.deadline = st().t + G.cfg.meadowDurationMin;
      G.world.rebuild();
      G.audio.sfx.sting();
      await G.ui.fade(0, 2500);
      await say([['me', 'sad', '...'], ['grandma', 'sad', 'Oh, child.'], 'Grandma Oh holds you while you shake.']);
      G.ypt.chat('—', 'SCHEDULE UPDATED.');
      setTimeout(() => G.ypt.chat('nobody', 'if you have someone to bury. market st. the alley behind the bakery. there’s a door. it won’t stay long.'), 1500);
      await U.wait(400);
      G.audio.sfx.notify(); toast('YPT live chat: “...the alley behind the bakery. there’s a door.”', 'msg');
      await say([['grandma', 'sad', 'Take her somewhere with flowers, child. Somewhere quiet.'], ['me', 'sad', 'Somewhere with flowers...']]);
      Q().start('burial');
      G.journal.write('Mom is gone. Her hand was warm and then it wasn’t. Someone in the chat said there’s a door behind the bakery. I don’t care if it makes sense. She should have flowers.');
      G.saveNow();
    });
  };

  // ================= Meadow =================
  S.enterMeadow = function () {
    const m = st().meadow; m.inside = true; m.entered = true; G.save.checkpoint(st());
    if (once('meadowIntro')) cut(async () => {
      await U.wait(600);
      await say(['Sunlight. Real sunlight, warm on your face.', 'Grass to your knees. Flowers, more colours than you have names for. Birds. A wind that smells of rain that hasn’t fallen yet.', ['me', 'neutral', 'The sky is blue.'], ['me', 'cry', 'Mom. Mom, look. The sky is blue.'], 'On the hill there is a tree, enormous and old.']);
    });
  };
  S.burialStep = function () {
    const m = st().meadow, gs = S.graveState();
    return cut(async () => {
      if (gs === 'none') {
        if (!inv().has('shovel')) { await say([['me', 'neutral', 'I need the shovel.']]); return; }
        if (!G.followers.has('cart')) { await say([['me', 'sad', 'Mom... where did I leave the cart?']]); return; }
        place(320, 244, 'up');
        for (let i = 0; i < 3; i++) { await S.act(['Digging…', 'Digging… (your hands blister)', 'Digging… (deep enough)'][i], 1.8, 'dig', 'dig'); G.audio.sfx.dig(); }
        set('dug'); G.world.rebuild();
        await say(['The earth is soft and dark and smells alive.']);
        await G.ui.fade(1, 1500);
        G.followers.remove('cart'); m.buried = true; G.world.rebuild();
        await card('', 'You lay her down in her blue quilt, under the tree, where it is always spring.', 4200);
        await G.ui.fade(0, 1500);
        Q().step('burial', 'bury');
        await say([['me', 'sad', 'Goodbye, Mom. The sky is blue here. You can paint it forever.']]);
        if (inv().has('flowers')) { await S.layFlowers(); }
        else await say([['me', 'neutral', 'She should have flowers.']]);
        G.journal.write('I buried Mom under the big tree in the meadow behind the door. Birds sang the whole time. It felt like a lie and it felt like a gift. I have to leave before the door goes.');
        toast('The door will not stay. Leave before ' + U.fmtTime(m.deadline) + ' (day ' + (Math.floor(m.deadline / 1440) + 1) + ').', 'quest');
        return;
      }
      if (gs === 'filled' && inv().has('flowers')) return S.layFlowers();
      if (gs === 'filled') { await say(['A mound of fresh earth under the tree.', ['me', 'neutral', 'There are flowers everywhere here. I should bring her some.']]); return; }
      await say(['Wildflowers on fresh earth. A bird lands on the tree, sings, flies away.']);
    });
  };
  S.layFlowers = async function () {
    await S.act('Laying flowers…', 1.6, 'interact'); inv().remove('flowers'); st().meadow.flowers = true; G.world.rebuild();
    await say(['White, yellow, pink. Her favourites were the yellow ones. You put those on top.']);
  };
  S.leaveMeadow = function () {
    const m = st().meadow;
    return cut(async () => {
      const warn = m.buried ? 'Go back? The door will not open again.' : 'You haven’t buried her. Leave anyway? The door will not open again.';
      const c = await G.dlg.choose('narr', warn, ['Leave', 'Stay a little longer']);
      if (c !== 0) return;
      if (G.followers.has('cart')) G.followers.remove('cart');
      await G.world.go('alley', 80, 70, 'down', { fadeMs: 700 });
      m.inside = false; m.exited = true; m.gone = true; set('meadowDone'); set('meadowExitT', st().t);
      await U.wait(300);
      G.audio.sfx.thud();
      await G.ui.flashWhite(500);
      G.world.rebuild();
      await say(['You turn around.', 'Brick. Damp, ordinary brick. Your hand on the wall, where the handle was.', ['me', 'sad', '...Thank you.']]);
      if (Q().active('burial')) { Q().step('burial', 'leave'); if (!m.buried) { const q = st().quests.burial; q.state = 'failed'; } }
      S.beginEscape();
    });
  };
  S.beginEscape = function () {
    st().chapterDay = Math.max(7, cd()); G.world.rebuild();
    Q().start('escape'); Q().start('letters', true); S.offerLetters();
    G.audio.setMusic(S.musicFor(G.world.scene));
    G.journal.write('The door is gone. The sky is turning dark, even in the day. Grandma Oh says the North Line might still run. I’m going.');
    toast('Talk to Grandma Oh at the shelter — or head north of Central Crossing.', 'quest');
  };
  S.meadowCheck = function () {
    const m = st().meadow; if (!m.open || m.gone || m.deadline == null) return;
    if (st().t < m.deadline) {
      if (m.inside && m.deadline - st().t < 60 && once('meadowWarn')) toast('The light is changing. The door… you should go back soon.', 'quest');
      return;
    }
    m.gone = true;
    if (m.inside) return S.stranded();
    // never entered (or left): the door simply disappears
    if (!F('meadowDone')) cut(async () => {
      if (G.state.scene === 'alley') G.world.rebuild();
      if (Q().active('burial')) { st().quests.burial.state = 'failed'; }
      G.followers.remove('cart');
      await say(['Somewhere, a door closes for good. You feel it like a missed step on the stairs.', ['grandma', 'sad', 'We buried her in the school garden, child. Under the cherry tree. It’s enough. It has to be.']]);
      set('meadowDone'); set('meadowExitT', st().t); S.beginEscape();
    });
  };
  S.stranded = function () {
    cut(async () => {
      await say(['You look back toward the door.', 'There is only grass where it stood. Grass, and flowers, and a blue sky that goes on forever.']);
      await G.ui.fade(1, 3000);
      await card('', 'The berries crumble into dust. The water will not wet your lips.', 3600);
      await card('', 'Days pass under a sun that never sets. The birds keep singing.', 3600);
      await card('', 'She lies down beside her mother, under the tree, where it is always spring.', 4200);
      st().ending = 'stranded';
      G.audio.setMusic('ending');
      G.ui.endCard('ENDING — STRANDED', 'The meadow was never a place to stay.', [
        ['Return to the door (checkpoint)', () => G.loadCheckpoint()],
        ['Title screen', () => G.toTitle()],
      ]);
    });
  };

  // ================= Train ending =================
  S.boardTrain = function () {
    return cut(async () => {
      if (!Q().stepDone('escape', 'food')) { await say([['me', 'neutral', 'I have nothing to eat or drink. It could be a long way.'], ['me', 'neutral', 'The vending machine out front... or the Mart’s back room.']]); return; }
      const c = await G.dlg.choose('me', 'Board the train?', ['Board', 'Not yet']); if (c !== 0) return;
      Q().step('escape', 'board');
      G.audio.sfx.door();
      await G.world.go('train_window', 0, 0, 0, { fadeMs: 900 });
      await U.wait(400);
      await say(['The carriage is empty. The seats are green velvet, worn thin. It smells like old paper and summer.', F('mochiBoard') ? 'Mochi curls up on the seat beside you and starts to purr.' : 'You sit by the window.', ['me', 'sad', 'Mom. Dad. Mei.'], ['me', 'neutral', 'I’m going.']]);
      // the train departs
      G.audio.sfx.horn(); await U.wait(900);
      S.trainMoving = { t: 0, speed: 0 };
      G.audio.setMusic('ending');
      await U.wait(9000);
      st().ending = 'complete';
      await G.ui.fade(1, 2000);
      S.trainMoving = null;
      G.save.clear();
      G.ui.endCard('CHAPTER 1 COMPLETE', `Day ${G.clock.day()} · ${G.clock.str()} · survived ${st().stats.bombs} blasts · ${st().stats.deaths || 0} retries`, [['Title screen', () => G.toTitle()]], true);
    });
  };
  S.trainZ = 0;
  S.updateTrain = function (dt) {
    const tm = S.trainMoving; if (!tm) return;
    tm.t += dt; tm.speed = Math.min(1, tm.t / 8);
    tm.chug = (tm.chug || 0) - dt * (1 + tm.speed * 4); if (tm.chug <= 0) { tm.chug = .5; G.audio.sfx.chug(tm.n = (tm.n || 0) + 1); }
  };
  S.onEnterView = function (vid) {
    if (vid === 'platform' && Q().active('escape')) { Q().step('escape', 'train'); if (once('platformIntro')) setTimeout(() => cut(async () => { await say(['The platform. An old train waits at the end of the line, lights on, engine ticking like a sleeping animal.', ['me', 'neutral', 'There’s no one here. The door is open.']]); }), 700); }
    if (vid === 'bridge' && once('bridgeIntro')) setTimeout(() => cut(async () => { await say([S.skyIndex() === 0 ? ['me', 'happy', 'Dad used to stop the car here so Mei could wave at the river.'] : ['me', 'sad', 'From up here you can see everything that’s gone.']]); }), 700);
  };
  S.die = function (cell) {
    if (st().ending) return;
    st().ending = 'dead'; S.busy = false; try { const sv = G.save.loadSafe(); if (sv) { sv.stats.deaths = (sv.stats.deaths || 0) + 1; G.save.safe(sv); } } catch (e) { } G.phone.close(); G.ui.closeAll(); G.dlg.active = false; document.getElementById('dlg').classList.add('hidden');
    G.audio.sfx.boom(true); G.cam.doShake(10, 1.5); G.ui.flash(); G.audio.setMusic('none');
    setTimeout(() => { G.audio.sfx.heartbeat(); G.ui.death(cell); }, 1300);
  };

  // ================= update =================
  S.update = function (dt, dm) {
    const s = st(); if (!s || s.ending && !S.trainMoving) return;
    S.updateTrain(dt);
    if (S.busy) return;
    const d = cd();
    // prompts for asleep
    if (S.sleeping && G.input.pressed('interact')) { S.awaitGetUp ? S.getUp() : S.wake(); return; }
    if (S.awaitGetUp && G.input.pressed('interact')) { S.getUp(); return; }
    // survival needs after the hijack
    if (F('hijack')) {
      const meadowMul = s.meadow.inside ? 1.4 : 1;
      s.hunger = Math.max(0, s.hunger - dm / 18 * meadowMul); s.thirst = Math.max(0, s.thirst - dm / 12 * meadowMul);
      if ((s.hunger < 20 || s.thirst < 20) && once('lowWarn' + G.clock.day())) toast(s.thirst < 20 ? 'Your throat is dry. Drink something (I → bag).' : 'Your stomach aches. Eat something (I → bag).');
    }
    if (d === 5) S.dadTimeline();
    if (d === 3 && !F('hijack') && !F('hijackPending') && H() >= 12) { set('hijackPending'); G.audio.sfx.buzz(); toast('Your phone buzzes. And buzzes. And buzzes.', 'msg'); setTimeout(() => G.phone.open('ypt'), 900); }
    if (d === 5 && G.state.scene === 'home' && Q().stepDone('dad5', 'find') && !F('houseHit') && G.npcs.get('mom')) S.momHomeD5();
    if (d === 5 && F('houseHit') && Q().active('shelter5') && !Q().stepDone('shelter5', 'help') && G.state.scene === 'home') { S.helpMom(); }
    if (F('momDead')) S.meadowCheck();
    // pass out at 2AM
    if (H() === G.cfg.passOutHour && !s.meadow.inside && !S.sleeping && G.clock.minute() < 30) S.passOut();
    // keep music/ambience matched to the story
    S.musicT -= dt; if (S.musicT <= 0) { S.musicT = 3; const sc = G.world.scene; if (sc) { G.audio.setMusic(S.musicFor(sc)); G.audio.setAmb(typeof sc.amb === 'function' ? sc.amb() : (sc.amb || 'indoor')); } }
  };
  S.passOut = function () {
    cut(async () => {
      await say([['me', 'tired', 'So... tired...']]);
      await G.ui.fade(1, 1500);
      const d = cd();
      const done = (d <= 2 && Q().active('evening' + d)) || (d === 3 && Q().stepDone('flee', 'family')) || (d === 4 && Q().stepDone('mei4', 'tell')) || (d === 5 && F('inShelter'));
      if (done) { await S.doSleep(); return; }
      G.clock.skipTo(8, { silent: true });
      if (d <= 4 && !F('houseHit')) { G.world.load('bedroom', 42, 92, 'down'); } else G.world.load('school', 56, 112, 'down');
      await G.ui.fade(0, 1200);
      await say(['You wake up stiff and cold. Somehow, you made it back.']);
    });
  };

  // ================= day 3 evening, day 4 return =================
  S.storyTalkHooks = function (n) { };
  const baseTalk = S.talk;
  S.talk = function (n) {
    const d = cd();
    if (n.id === 'mom' && d === 3 && Q().active('flee') && !Q().stepDone('flee', 'family')) return cut(async () => {
      await say([['mom', 'cry', 'Haneul! Oh thank god, thank god.'], 'She grabs you so hard it hurts. Mei wraps herself around your legs.', ['mei', 'scared', 'Unni, the sky is orange. Why is the sky orange?'], ['mom', 'scared', 'Dad’s on his way. The roads are terrible, but he’s coming.'], ['mom', 'neutral', 'Nobody goes outside tonight. Eat something. I made rice.']]);
      Q().step('flee', 'family'); G.inv.add('bread', true); st().hunger = 100; st().thirst = Math.min(100, st().thirst + 40);
      setTimeout(() => { set('dadHome'); G.npcs.sync(G.state.scene); toast('The front door opens. Dad is home.'); }, 30000);
      G.journal.write('Home. All of us. Dad got home after dark, smelling of exhaust and rain. The countdown keeps going.');
    });
    if (d === 4 && (n.id === 'mom' || n.id === 'dad') && F('meiDead') && !Q().stepDone('mei4', 'tell')) return cut(async () => {
      await say([['me', 'cry', 'Mom. Dad.'], 'You hold out the star clip. You can’t say it. You don’t have to.', 'Mom makes a sound you have never heard a person make.', 'Dad holds you both. For a long time, nobody says anything.']);
      Q().step('mei4', 'tell'); Q().start('supplies4');
      await say([['dad', 'sad', 'We need... we need water. Food. The stores are emptying.'], ['dad', 'sad', 'I’ll stay with your mother. Can you go to Mr. Park’s?']]);
    });
    if (d === 5 && n.id === 'mom' && F('houseHit') && Q().active('shelter5') && !Q().stepDone('shelter5', 'help')) return S.helpMom();
    if (d === 6 && n.id === 'mom') return H_.mommat({}, d);
    return baseTalk(n);
  };
  return S;
})();
