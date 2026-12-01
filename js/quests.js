// Quest system: main / side / timed quests with steps and deadlines.
G.quests = (() => {
  const Q = {};
  const R = [['wake', 'Wake up'], ['getup', 'Get out of bed'], ['makebed', 'Make the bed'], ['brush', 'Brush your teeth'], ['breakfast', 'Eat breakfast'], ['dress', 'Get dressed in school uniform'], ['pack', 'Pack your school bag'], ['phone', 'Check your phone [F]'], ['leave', 'Leave home']];
  const defs = {
    morning1: { title: 'A Normal Morning', type: 'main', steps: R },
    school1: { title: 'School Day', type: 'main', steps: [['walk', 'Walk to school'], ['class', 'Attend classes (your desk, 2-B)'], ['friends', 'Meet Jiwoo and Minjun in the yard']] },
    evening1: { title: 'Evening', type: 'main', steps: [['return', 'Return home'], ['homework', 'Complete your homework (desk)'], ['message', 'Message your family [F → Messages]'], ['sleep', 'Go to sleep']] },
    morning2: { title: 'Another Morning', type: 'main', steps: R },
    school2: { title: 'School Day', type: 'main', steps: [['walk', 'Walk to school'], ['class', 'Attend classes (your desk, 2-B)'], ['friends', 'Meet your friends after class']] },
    evening2: { title: 'Evening', type: 'main', steps: [['return', 'Return home'], ['homework', 'Complete your homework (desk)'], ['message', 'Message your family [F → Messages]'], ['sleep', 'Go to sleep']] },
    morning3: { title: 'Wednesday', type: 'main', steps: [['wake', 'Wake up'], ['getup', 'Get out of bed'], ['brush', 'Brush your teeth'], ['breakfast', 'Eat breakfast'], ['dress', 'Get dressed'], ['pack', 'Pack your bag'], ['leave', 'Leave home']] },
    school3: { title: 'School Day', type: 'main', steps: [['walk', 'Walk to school'], ['class', 'Attend classes']] },
    flee: { title: 'The Countdown', type: 'main', steps: [['escape', 'Get out of the school'], ['contact', 'Contact your family [F → Messages]'], ['home', 'Get home'], ['family', 'Find Mom and Mei'], ['sleep', 'Stay inside. Sleep after dark']] },
    mei4: { title: 'Mei', type: 'main', steps: [['wake', 'Wake up'], ['note', "Check Mei's room"], ['search', 'Find Mei at the school'], ['tell', 'Go home to Mom and Dad'], ['sleep', 'Sleep']] },
    supplies4: { title: 'Food and Water', type: 'main', steps: [['food', 'Get food from Mart 24 (Market St.)'], ['water', 'Get bottled water']] },
    dad5: { title: 'Dad', type: 'main', steps: [['wake', 'Wake up'], ['contact', 'Message Dad'], ['wait', 'Look after Mom until Dad is back'], ['find', 'Look for Dad near Central Crossing'], ['home', 'Go home to Mom']] },
    shelter5: { title: 'Shelter', type: 'main', steps: [['help', 'Help Mom'], ['go', 'Take Mom to the school shelter'], ['sleep', 'Rest on your mat']] },
    mom6: { title: 'Mom', type: 'main', steps: [['water', 'Find clean water'], ['medicine', 'Find medicine at the pharmacy'], ['return', 'Return to Mom']] },
    burial: { title: 'Somewhere With Flowers', type: 'main', steps: [['alley', 'Find the alley behind the bakery'], ['shovel', 'Get the shovel from the garden shed'], ['cart', 'Bring Mom (handcart, shelter)'], ['door', 'Open the door'], ['bury', 'Bury Mom'], ['leave', 'Leave before the door is gone']], timed: true },
    escape: { title: 'North Line', type: 'main', steps: [['food', 'Find food and water'], ['railway', 'Find the railway (north of Central Crossing)'], ['train', 'Reach the old train'], ['board', 'Board the train']] },
    // side
    mochi: { title: "Mochi's Breakfast", type: 'side', steps: [['buy', 'Buy cat food (Mart 24)'], ['feed', 'Feed Mochi in the school yard']] },
    flowers: { title: "Grandma Oh's Garden", type: 'side', steps: [['can', 'Fill the watering can (garden tap)'], ['water', "Water Grandma Oh's flowers"]] },
    clip: { title: 'The Star Clip', type: 'side', steps: [['find', "Find Mei's star hairclip (garden?)"], ['give', 'Give it back to Mei']] },
    library: { title: 'Overdue', type: 'side', steps: [['book', 'Take the library book from your shelf'], ['return', 'Return it to Mr. Kang']] },
    study: { title: 'Study Streak', type: 'side', steps: [['study', 'Run the YPT timer for 30 minutes']] },
    bell: { title: 'Before the Bell', type: 'timed', steps: [['arrive', 'Reach school by 10:30']], deadline: () => G.clock.day() * 0 + (G.state.flags.bellDay - 1) * 1440 + 630 },
    photo: { title: 'Family Photo', type: 'side', steps: [['take', 'Take the family photo from home']] },
    letters: { title: 'Unsent', type: 'side', steps: [['write', 'Write to Mom, Dad and Mei (Messages)']] },
    radio: { title: 'Static', type: 'side', steps: [['listen', 'Listen to the shelter radio']] },
    explore: { title: 'What’s Left', type: 'side', steps: [['home', 'See what is left of home'], ['market', 'Walk down Market St.'], ['crossing', 'Cross Central Crossing']] },
  };
  Q.defs = defs;
  const S = () => G.state.quests;
  Q.start = function (id, quiet) {
    if (S()[id]) return;
    S()[id] = { steps: {}, state: 'active', started: G.state.t };
    G.state.questOrder.push(id);
    if (!quiet) { G.ui.toast((defs[id].type === 'side' ? 'Side task: ' : defs[id].type === 'timed' ? 'Timed: ' : 'New: ') + defs[id].title, 'quest'); G.audio.sfx.page(); }
    G.ui.refreshHud();
  };
  Q.step = function (id, step, quiet) {
    const q = S()[id]; if (!q || q.state !== 'active' || q.steps[step]) return false;
    q.steps[step] = G.state.t;
    if (defs[id].steps.every(s => q.steps[s[0]])) { q.state = 'done'; if (!quiet) { G.ui.toast('Done: ' + defs[id].title, 'done'); G.audio.sfx.quest(); } G.story.onQuestDone(id); }
    else if (!quiet) G.audio.sfx.blip();
    G.ui.refreshHud();
    return true;
  };
  Q.fail = function (id) { const q = S()[id]; if (q && q.state === 'active') { q.state = 'failed'; G.ui.toast('Missed: ' + defs[id].title); G.ui.refreshHud(); } };
  Q.drop = function (id) { const q = S()[id]; if (q && q.state === 'active') { q.state = 'dropped'; G.ui.refreshHud(); } };
  Q.active = id => S()[id] && S()[id].state === 'active';
  Q.done = id => S()[id] && S()[id].state === 'done';
  Q.stepDone = (id, step) => !!(S()[id] && S()[id].steps[step]);
  Q.has = id => !!S()[id];
  Q.next = function (id) { const q = S()[id]; if (!q) return null; const s = defs[id].steps.find(s => !q.steps[s[0]]); return s ? s[1] : null; };
  Q.current = function () {
    const order = G.state.questOrder;
    for (const pass of ['main', 'timed', 'side']) for (let i = order.length - 1; i >= 0; i--) {
      const id = order[i], q = S()[id]; if (!q || q.state !== 'active' || defs[id].type !== pass) continue;
      if (pass === 'main') { // oldest active main first
        const first = order.find(o => S()[o] && S()[o].state === 'active' && defs[o].type === 'main');
        return { id: first, title: defs[first].title, text: Q.next(first), type: 'main' };
      }
      return { id, title: defs[id].title, text: Q.next(id), type: pass };
    }
    return null;
  };
  Q.list = function () { return G.state.questOrder.map(id => ({ id, ...defs[id], q: S()[id] })); };
  Q.update = function () {
    for (const id of G.state.questOrder) {
      const q = S()[id], d = defs[id]; if (!q || q.state !== 'active') continue;
      if (d.deadline && G.state.t > d.deadline()) Q.fail(id);
    }
  };
  return Q;
})();
