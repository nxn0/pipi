// NPCs: schedules decide which scene a character is in; views place them in "slots".
// Generic crowds walk along view bands. Followers (Mom, the handcart) are shown first-person.
G.npcs = (() => {
  const U = G.U;
  const N = { active: [], schedT: 0 };
  const cd = () => G.state.chapterDay, fl = k => G.state.flags[k], h = () => G.clock.hour();
  const at = (scene, o = {}) => ({ scene, ...o });
  const defs = {
    mom: { look: 'mom', sched() {
      const d = cd(), H = h(); if (fl('momDead')) return null;
      if (d <= 2 || (d === 3 && !fl('hijack'))) { if (H >= 8 && H < 10) return at('home', { beh: 'work' }); if (H >= 10 && H < 17) return null; if (H >= 17 && H < 22) return at('home', { beh: 'idle' }); return at('parents', { beh: 'sleep' }); }
      if (d === 3) return H >= 23 || H < 7 ? at('parents', { beh: 'sleep' }) : at('home', { beh: 'idle' });
      if (d === 4) return at('home', { beh: fl('meiDead') ? 'sit' : 'idle' });
      if (d === 5) { if (fl('houseHit')) return fl('inShelter') ? at('school', { beh: 'sleep' }) : null; return at('home', { beh: 'idle' }); }
      return at('school', { beh: 'sleep' });
    } },
    mei: { look: 'mei', sched() {
      const d = cd(), H = h(); if (d >= 4) return null;
      if (H >= 8 && H < 10 && !(d === 3 && fl('hijack'))) return fl('ate' + d) && H >= 9 ? at('mei', { beh: 'idle' }) : at('home', { beh: 'eat' });
      if (d === 3 && fl('hijack')) return H >= 22 || H < 7 ? at('mei', { beh: 'sleep' }) : at('home', { beh: 'sit' });
      if (H >= 10 && H < 15) return null; if (H >= 15 && H < 17) return at('schoolyard', { beh: 'idle' });
      if (H >= 17 && H < 21) return at('mei', { beh: 'idle' }); return at('mei', { beh: 'sleep' });
    } },
    dad: { look: 'dad', sched() {
      const d = cd(), H = h(); if (d >= 5 && fl('dadLeft')) return null;
      if (d <= 2) { if (H >= 20 && H < 23) return at('home', { beh: 'sit' }); if (H >= 23 || H < 7) return at('parents', { beh: 'sleep' }); return null; }
      if (d === 3) return fl('dadHome') ? (H >= 23 || H < 7 ? at('parents', { beh: 'sleep' }) : at('home', { beh: 'sit' })) : null;
      if (d === 4) return fl('meiDead') ? at('exterior', { beh: 'idle' }) : at('home', { beh: 'idle' });
      if (d === 5) return at('home', { beh: 'idle' });
      return null;
    } },
    jiwoo: { look: 'jiwoo', sched() { const d = cd(), H = h(); if (d > 3 || (d === 3 && fl('hijack'))) return null; if (fl('inClass')) return at('school', { beh: 'sit' }); if (fl('class' + d)) return H < 19 ? at('schoolyard', { beh: 'idle' }) : null; return H >= 8 && H < 18 ? at('schoolyard', { beh: 'idle' }) : null; } },
    minjun: { look: 'minjun', sched() { const d = cd(), H = h(); if (d > 3 || (d === 3 && fl('hijack'))) return null; if (fl('inClass')) return at('school', { beh: 'sit' }); if (fl('class' + d)) return H < 19 ? at('schoolyard', { beh: 'idle' }) : null; return H >= 8 && H < 18 ? at('schoolyard', { beh: 'idle' }) : null; } },
    kang: { look: 'kang', sched() { const d = cd(), H = h(); if (d > 3 || (d === 3 && fl('hijack'))) return null; return H >= 8 && H < 18 ? at('school', { beh: 'idle' }) : null; } },
    grandma: { look: 'grandma', sched() { const d = cd(), H = h(); if (d <= 4) return H >= 7 && H < 20 ? at('exterior', { beh: 'idle' }) : null; if (d === 5) return fl('inShelter') ? at('school', { beh: 'sit' }) : at('exterior', { beh: 'idle' }); return at('school', { beh: 'sit' }); } },
    park: { look: 'park', sched() { const d = cd(); if (d >= 7) return null; return at('store', { beh: d === 6 ? 'sit' : 'idle' }); } },
    baker: { look: 'baker', sched() { return cd() <= 3 && !fl('hijack') ? at('shops', { beh: 'idle' }) : null; } },
    rescuer1: { look: 'rescuer', sched() { return cd() === 4 && fl('meiAftermath') ? at('schoolyard', { beh: 'idle' }) : cd() === 5 ? at('city', { beh: 'idle' }) : null; } },
    rescuer2: { look: 'rescuer', sched() { return cd() === 4 && fl('meiAftermath') ? at('schoolyard', { beh: 'work' }) : null; } },
    refugee1: { look: 'gen1', sched() { return G.story.shelter() ? at('school', { beh: 'sit' }) : null; } },
    refugee2: { look: 'gen2', sched() { return G.story.shelter() ? at('school', { beh: 'sit' }) : null; } },
    mochi: { cat: true, sched() { const d = cd(); if (d <= 3 && !fl('hijack')) return at('schoolyard', { beh: 'cat' }); if (d >= 7 || F2()) return fl('mochiBoard') ? null : at('station', { beh: 'cat' }); return null; } },
  };
  const F2 = () => cd() === 6 && fl('meadowDone');
  G.looks.gen1 = { name: 'Neighbor', skin: '#e8c0a0', hair: '#4a3a2a', hs: 'short', top: '#6a7a5a', top2: '#ddd', bottom: '#3a3a44', btype: 'pants', shoes: '#2a2a2a' };
  G.looks.gen2 = { name: 'Stranger', skin: '#f0d0b8', hair: '#2a2024', hs: 'long', top: '#8a6a7a', top2: '#ddd', bottom: '#4a4a5a', btype: 'long', shoes: '#2a2a2a' };
  const pedLooks = []; const rr = U.rng(99);
  const hairs = ['#2a1e1a', '#4a3020', '#1a1a20', '#6a4a2a', '#8a6a4a', '#c8c8c8'], tops = ['#d85a4a', '#4a7ad8', '#e8b040', '#5aa86a', '#8a5ab0', '#e8e4dc', '#3a3a48', '#d88aa8'];
  for (let i = 0; i < 16; i++) { const uni = i % 4 === 1; pedLooks.push({ name: 'Passerby', skin: U.pick(['#f6d3b8', '#e8c0a0', '#d8a888', '#f0caa8'], rr), hair: U.pick(hairs, rr), hs: U.pick(['short', 'long', 'bob', 'spiky', 'bun'], rr), top: uni ? '#28305a' : U.pick(tops, rr), top2: '#f4f4f4', bottom: uni ? '#28305a' : U.pick(['#3a3a48', '#5a4a3a', '#2a3a5a', '#6a6a70'], rr), btype: uni ? (i % 2 ? 'skirt' : 'pants') : U.pick(['pants', 'pants', 'skirt', 'long'], rr), shoes: '#2a2220', sock: '#f0f0f0', small: i % 7 === 0, acc: uni ? ['ribbon'] : [] }); }
  N.pedLook = () => U.pick(pedLooks);
  N.crowdCount = (scene) => {
    const d = cd(), H = h();
    if (!['residential', 'city', 'shops', 'schoolyard', 'bridge'].includes(scene)) return 0;
    if (d <= 2 || (d === 3 && !fl('hijack'))) { if (H < 7 || H >= 22) return 1; if (scene === 'schoolyard') return (H >= 8 && H < 10) || (H >= 15 && H < 18) ? 6 : 1; return scene === 'city' ? 8 : 5; }
    if (d === 3) return 9; if (d === 4) return 2; if (d === 5) return 1; return 0;
  };
  N.crowdBeh = () => { const d = cd(); if (d === 3 && fl('hijack')) return 'panic'; if (d >= 4) return 'wander'; return 'stroll'; };
  function mk(id, def, p) { const L = def.cat ? null : G.looks[def.look]; return { id, L, beh: p.beh, talk: true, cat: !!def.cat, drawEnt: true, generic: false, x: 0, y: 0, hidden: false }; }
  N.enterScene = function (sceneId) { this.active.length = 0; this.sync(sceneId); };
  N.sync = function (sceneId) {
    sceneId = sceneId || (G.world.scene && G.world.scene.id);
    const want = new Set();
    for (const id in defs) {
      const p = defs[id].sched(); if (!p || p.scene !== sceneId) continue; want.add(id);
      let n = this.active.find(a => a.id === id); if (!n) this.active.push(n = mk(id, defs[id], p)); n.beh = p.beh;
    }
    for (let i = this.active.length - 1; i >= 0; i--) if (!want.has(this.active[i].id)) this.active.splice(i, 1);
  };
  N.isAt = (id, scene) => { const p = defs[id] && defs[id].sched(); return !!p && p.scene === scene; };
  N.get = id => N.active.find(a => a.id === id);
  N.where = id => defs[id] ? defs[id].sched() : null;
  N.update = function (dt) { this.schedT -= dt; if (this.schedT <= 0) { this.schedT = 1; if (G.world.scene) this.sync(G.world.scene.id); } };
  N.collect = () => { }; N.lights = () => { };
  return N;
})();

G.followers = (() => {
  const F = {};
  const list = () => G.state.followers || [];
  F.add = id => { if (!list().includes(id)) G.state.followers.push(id); };
  F.remove = id => { G.state.followers = list().filter(x => x !== id); };
  F.has = id => list().includes(id);
  F.pulling = () => F.has('cart');
  F.arrive = () => { }; F.update = () => { }; F.collect = () => { };
  return F;
})();
