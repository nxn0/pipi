// NPCs: named characters with schedules, generic crowds, Mochi the cat, butterflies, traffic, followers.
G.npcs = (() => {
  const U = G.U, A = G.A;
  const N = { active: [], cars: [], flies: [], schedT: 0 };
  const st = () => G.state, cd = () => G.state.chapterDay, fl = k => G.state.flags[k];
  const h = () => G.clock.hour();
  const at = (scene, x, y, o = {}) => ({ scene, x, y, ...o });

  // ---------- named schedules: return placement or null ----------
  const defs = {
    mom: {
      look: 'mom', sched() {
        const d = cd(), H = h();
        if (fl('momDead')) return null;
        if (d <= 2 || (d === 3 && !fl('hijack'))) {
          if (H >= 8 && H < 10) return at('home', 276, 72, { dir: 'up', beh: 'work' });
          if (H >= 10 && H < 17) return null;
          if (H >= 17 && H < 22) return at('home', 300, 140, { dir: 'left', beh: 'idle' });
          return at('parents', 30, 54, { beh: 'sleep' });
        }
        if (d === 3) return H >= 23 || H < 7 ? at('parents', 30, 54, { beh: 'sleep' }) : at('home', 60, 112, { dir: 'down', beh: 'wander' });
        if (d === 4) return at('home', 300, 140, { dir: 'left', beh: fl('meiDead') ? 'sit' : 'idle' });
        if (d === 5) { if (fl('houseHit')) return fl('inShelter') ? at('school', 32, 92, { beh: 'sleep' }) : null; return at('home', 60, 112, { dir: 'down', beh: 'wander' }); }
        if (d >= 6) return at('school', 32, 92, { beh: 'sleep' });
        return null;
      }
    },
    mei: {
      look: 'mei', sched() {
        const d = cd(), H = h();
        if (d >= 4) return null;
        if (H >= 8 && H < 10 && !(d === 3 && fl('hijack'))) return fl('ate' + d) && H >= 9 ? at('mei', 100, 90, { beh: 'wander' }) : at('home', 274, 144, { dir: 'up', beh: 'eat' });
        if (d === 3 && fl('hijack')) return H >= 22 || H < 7 ? at('mei', 23, 52, { beh: 'sleep' }) : at('home', 84, 120, { dir: 'down', beh: 'sit' });
        if (H >= 10 && H < 15) return null;
        if (H >= 15 && H < 17) return at('schoolyard', 566, 300, { dir: 'right', beh: 'idle' });
        if (H >= 17 && H < 21) return at('mei', 100, 96, { beh: 'wander' });
        return at('mei', 23, 52, { beh: 'sleep' });
      }
    },
    dad: {
      look: 'dad', sched() {
        const d = cd(), H = h();
        if (d >= 5 && fl('dadLeft')) return null;
        if (d <= 2) { if (H >= 20 && H < 23) return at('home', 50, 160, { dir: 'up', beh: 'sit' }); if (H >= 23 || H < 7) return at('parents', 46, 54, { beh: 'sleep' }); return null; }
        if (d === 3) { if (fl('dadHome')) return H >= 23 || H < 7 ? at('parents', 46, 54, { beh: 'sleep' }) : at('home', 290, 98, { dir: 'down', beh: 'sit' }); return null; }
        if (d === 4) return fl('meiDead') ? at('exterior', 120, 230, { dir: 'down', beh: 'idle' }) : at('home', 200, 110, { dir: 'down', beh: 'wander' });
        if (d === 5 && !fl('dadLeft')) return at('home', 140, 180, { dir: 'up', beh: 'idle' });
        return null;
      }
    },
    jiwoo: {
      look: 'jiwoo', sched() {
        const d = cd(), H = h();
        if (d > 3 || (d === 3 && fl('hijack'))) return null;
        if (fl('inClass')) return at('school', 354, 132, { dir: 'up', beh: 'sit' });
        if (fl('class' + d)) return H < 19 ? at('schoolyard', 478, 372, { dir: 'left', beh: 'idle' }) : null;
        if (H >= 8 && H < 18) return at('schoolyard', 300, 312, { dir: 'right', beh: 'idle' });
        return null;
      }
    },
    minjun: {
      look: 'minjun', sched() {
        const d = cd(), H = h();
        if (d > 3 || (d === 3 && fl('hijack'))) return null;
        if (fl('inClass')) return at('school', 312, 162, { dir: 'up', beh: 'sit' });
        if (fl('class' + d)) return H < 19 ? at('schoolyard', 500, 380, { dir: 'left', beh: 'idle' }) : null;
        if (H >= 8 && H < 18) return at('schoolyard', 318, 312, { dir: 'left', beh: 'idle' });
        return null;
      }
    },
    kang: {
      look: 'kang', sched() {
        const d = cd(), H = h();
        if (d > 3 || (d === 3 && fl('hijack'))) return null;
        if (H >= 8 && H < 18) return at('school', 346, 50, { dir: 'down', beh: 'idle' });
        return null;
      }
    },
    grandma: {
      look: 'grandma', sched() {
        const d = cd(), H = h();
        if (d <= 4) return (H >= 7 && H < 20) ? at('exterior', 410, 250, { dir: 'left', beh: 'wander', r: 20 }) : null;
        if (d === 5) return fl('inShelter') ? at('school', 110, 112, { dir: 'down', beh: 'sit' }) : at('exterior', 410, 250, { dir: 'left', beh: 'idle' });
        return at('school', 110, 112, { dir: 'down', beh: 'sit' });
      }
    },
    park: {
      look: 'park', sched() {
        const d = cd();
        if (d >= 7) return null;
        if (d === 6) return at('store', 190, 60, { dir: 'down', beh: 'sit' });
        return at('store', 168, 92, { dir: 'down', beh: 'idle' });
      }
    },
    baker: { look: 'baker', sched() { return cd() <= 3 && !fl('hijack') ? at('shops', 70, 160, { dir: 'down', beh: 'idle' }) : null; } },
    rescuer1: { look: 'rescuer', sched() { return cd() === 4 && fl('meiAftermath') ? at('schoolyard', 410, 206, { dir: 'down', beh: 'idle' }) : (cd() === 5 ? at('city', 470, 300, { dir: 'left', beh: 'wander', r: 30 }) : null); } },
    rescuer2: { look: 'rescuer', sched() { return cd() === 4 && fl('meiAftermath') ? at('schoolyard', 470, 228, { dir: 'left', beh: 'work' }) : null; } },
    refugee1: { look: 'gen1', sched() { return G.story.shelter() ? at('school', 196, 96, { dir: 'down', beh: 'sit' }) : null; } },
    refugee2: { look: 'gen2', sched() { return G.story.shelter() ? at('school', 156, 140, { dir: 'left', beh: 'sit' }) : null; } },
    mochi: { cat: true, sched() { const d = cd(); if (d <= 3 && !fl('hijack')) return at('schoolyard', 590, 300, { beh: 'cat' }); if (d >= 7 || (d === 6 && fl('meadowDone'))) return fl('mochiBoard') ? null : at('station', 540, 136, { beh: 'cat' }); return null; } },
  };
  G.looks.gen1 = { name: 'Neighbor', skin: '#e8c0a0', hair: '#4a3a2a', hs: 'short', top: '#6a7a5a', top2: '#ddd', bottom: '#3a3a44', btype: 'pants', shoes: '#2a2a2a' };
  G.looks.gen2 = { name: 'Stranger', skin: '#f0d0b8', hair: '#2a2024', hs: 'long', top: '#8a6a7a', top2: '#ddd', bottom: '#4a4a5a', btype: 'long', shoes: '#2a2a2a' };

  // ---------- generic pedestrians ----------
  const pedLooks = [];
  const rr = U.rng(99);
  const hairs = ['#2a1e1a', '#4a3020', '#1a1a20', '#6a4a2a', '#8a6a4a', '#c8c8c8'], tops = ['#d85a4a', '#4a7ad8', '#e8b040', '#5aa86a', '#8a5ab0', '#e8e4dc', '#3a3a48', '#d88aa8'];
  for (let i = 0; i < 14; i++) {
    const kid = i % 5 === 0, uni = i % 4 === 1;
    pedLooks.push({ name: 'Passerby', skin: U.pick(['#f6d3b8', '#e8c0a0', '#d8a888', '#f0caa8'], rr), hair: U.pick(hairs, rr), hs: U.pick(['short', 'long', 'bob', 'spiky', 'bun'], rr), top: uni ? '#28305a' : U.pick(tops, rr), top2: '#f4f4f4', bottom: uni ? '#28305a' : U.pick(['#3a3a48', '#5a4a3a', '#2a3a5a', '#6a6a70'], rr), btype: uni ? (i % 2 ? 'skirt' : 'pants') : U.pick(['pants', 'pants', 'skirt', 'long'], rr), shoes: '#2a2220', sock: '#f0f0f0', small: kid, acc: uni ? ['ribbon'] : [] });
  }
  const walkAreas = {
    residential: [[20, 156, 920, 14], [20, 228, 920, 14], [40, 260, 600, 70]],
    city: [[20, 270, 340, 24], [450, 270, 330, 24], [20, 362, 340, 24], [450, 362, 330, 24], [330, 160, 40, 100], [440, 160, 40, 100], [480, 410, 280, 180]],
    shops: [[20, 150, 680, 24], [20, 240, 680, 50]],
    schoolyard: [[180, 190, 400, 180], [20, 280, 140, 40]],
  };
  function crowdCount(scene) {
    const d = cd(), H = h();
    if (!walkAreas[scene]) return 0;
    if (d <= 2 || (d === 3 && !fl('hijack'))) { if (H < 7 || H >= 22) return 1; if (scene === 'schoolyard') return (H >= 8 && H < 10) || (H >= 15 && H < 18) ? 7 : 1; return scene === 'city' ? 9 : 6; }
    if (d === 3) return scene === 'schoolyard' ? 8 : 10; // panic
    if (d === 4) return 3; if (d === 5) return 2; return 0;
  }
  function crowdBeh() { const d = cd(); if (d === 3 && fl('hijack')) return 'panic'; if (d >= 4) return 'wanderSlow'; return 'stroll'; }

  // ---------- NPC entity ----------
  function mk(id, look, p) {
    const L = typeof look === 'string' ? G.looks[look] : look;
    const n = { id, L, x: p.x, y: p.y, hx: p.x, hy: p.y, dir: p.dir || 'down', beh: p.beh || 'idle', r: p.r || 24, t: Math.random() * 10, f: 0, tx: p.x, ty: p.y, wait: Math.random() * 2, talk: !p.generic, generic: !!p.generic, area: p.area, speed: 26, bw: 6, cat: !!p.cat, hidden: false };
    n.drawEnt = drawNpc; Object.defineProperty(n, 'base', { get() { return this.y; } });
    return n;
  }
  function drawNpc(ctx, cx, cy) {
    if (this.cat) return drawCat(ctx, this, cx, cy);
    const pose = this.beh === 'sleep' ? 'sleep' : this.pose || 'idle';
    if (this.beh === 'sleep') { G.CH.draw(ctx, this.L, this.x - cx, this.y - cy, 'down', 'sleep', 0, { noShadow: true }); return; }
    G.CH.draw(ctx, this.L, this.x - cx, this.y - cy, this.dir, pose, this.f);
    if (this.emote) { const e = this.emote; A.r(ctx, this.x - cx - 3, this.y - cy - 34, 7, 7, '#fff'); A.r(ctx, this.x - cx - 2, this.y - cy - 33, 5, 5, e === '!' ? '#fff' : '#fff'); G.A.glyph(ctx, e, this.x - cx - 1, this.y - cy - 33, e === '!' ? '#e04040' : '#3a3a6a'); }
  }
  function drawCat(ctx, n, cx, cy) {
    const x = Math.round(n.x - cx), y = Math.round(n.y - cy), fl2 = n.dir === 'left';
    A.shadow(ctx, x, y, 5, 1.5);
    const c = '#f0ece4', s = '#d8a060', step = n.moving ? (n.f % 2) : 0;
    ctx.save(); ctx.translate(x, 0); if (fl2) ctx.scale(-1, 1);
    A.r(ctx, -5, y - 6, 9, 4, c); A.r(ctx, -4, y - 6, 3, 2, s); A.r(ctx, -5, y - 2, 2, 2 - step, c); A.r(ctx, 2, y - 2, 2, 1 + step, c);
    A.r(ctx, 3, y - 9, 5, 4, c); A.r(ctx, 3, y - 10, 1, 1, c); A.r(ctx, 7, y - 10, 1, 1, c); A.r(ctx, 5, y - 8, 1, 1, '#2a2a2a'); A.r(ctx, 7, y - 8, 1, 1, '#2a2a2a'); A.r(ctx, 6, y - 7, 1, 1, '#f08a9a');
    const tw = Math.sin(G.time * 3) > 0 ? 1 : 0; A.r(ctx, -7, y - 9 + tw, 2, 4, s); A.r(ctx, -6, y - 6, 1, 1, c);
    ctx.restore();
  }

  N.enterScene = function (sceneId) {
    this.active.length = 0; this.cars.length = 0; this.flies.length = 0;
    this.sync(sceneId, true);
    const n = crowdCount(sceneId), areas = walkAreas[sceneId];
    for (let i = 0; i < n; i++) {
      const a = areas[i % areas.length]; const x = a[0] + Math.random() * a[2], y = a[1] + Math.random() * a[3];
      const L = pedLooks[(i * 5 + sceneId.length) % pedLooks.length];
      const p = mk('ped' + i, L, { x, y, beh: crowdBeh(), generic: true, area: a }); p.talk = true; this.active.push(p);
    }
    if (G.SC[sceneId].meadow) for (let i = 0; i < 9; i++) this.flies.push({ x: 60 + Math.random() * 520, y: 140 + Math.random() * 340, t: Math.random() * 9, col: U.pick(['#ffffff', '#ffd040', '#9ad8ff', '#ff9ac0']), vx: 0, vy: 0 });
  };
  N.sync = function (sceneId, initial) {
    const want = new Set();
    for (const id in defs) {
      const p = defs[id].sched(); if (!p || p.scene !== sceneId) continue;
      want.add(id);
      let n = this.active.find(a => a.id === id);
      if (!n) { n = mk(id, defs[id].look || 'gen1', { ...p, cat: defs[id].cat }); this.active.push(n); if (!initial) { n.alpha = 0; } }
      else if (Math.hypot(n.hx - p.x, n.hy - p.y) > 2 || n.beh !== p.beh) { n.hx = p.x; n.hy = p.y; n.beh = p.beh; if (p.beh === 'sleep' || p.beh === 'sit' || p.beh === 'eat') { n.x = p.x; n.y = p.y; } else { n.tx = p.x; n.ty = p.y; } }
      n.baseDir = p.dir || n.dir;
    }
    for (let i = this.active.length - 1; i >= 0; i--) { const a = this.active[i]; if (!a.generic && !want.has(a.id)) this.active.splice(i, 1); }
  };
  N.isAt = (id, scene) => { const p = defs[id] && defs[id].sched(); return !!p && p.scene === scene; };
  N.get = id => N.active.find(a => a.id === id);
  N.where = id => defs[id] ? defs[id].sched() : null;

  function stepTo(n, dt, tx, ty, sp) {
    const dx = tx - n.x, dy = ty - n.y, d = Math.hypot(dx, dy); if (d < 1) return true;
    const vx = dx / d * sp * dt, vy = dy / d * sp * dt;
    const ox = n.x, oy = n.y; G.world.move(n, Math.abs(vx) > Math.abs(dx) ? dx : vx, Math.abs(vy) > Math.abs(dy) ? dy : vy);
    if (Math.abs(n.x - ox) + Math.abs(n.y - oy) < 0.01) { n.stuck = (n.stuck || 0) + dt; if (n.stuck > .6) { n.stuck = 0; return true; } }
    if (Math.abs(dx) > Math.abs(dy)) n.dir = dx > 0 ? 'right' : 'left'; else n.dir = dy > 0 ? 'down' : 'up';
    n.moving = true; return false;
  }
  N.update = function (dt) {
    const sc = G.world.scene; if (!sc) return;
    this.schedT -= dt; if (this.schedT <= 0) { this.schedT = 1; this.sync(sc.id); }
    const P = G.player;
    for (const n of this.active) {
      n.t += dt; n.moving = false; n.pose = 'idle';
      const near = Math.hypot(P.x - n.x, P.y - n.y) < 26;
      switch (n.beh) {
        case 'idle': case 'work': {
          if (Math.hypot(n.tx - n.x, n.ty - n.y) > 2) stepTo(n, dt, n.tx, n.ty, 30); else { n.dir = near ? faceTo(n, P) : (n.baseDir || n.dir); if (n.beh === 'work') n.pose = (n.t % 3 < 1.5) ? 'interact' : 'idle'; }
          break;
        }
        case 'sit': case 'eat': n.pose = n.beh; n.dir = n.baseDir || n.dir; break;
        case 'sleep': break;
        case 'cat': {
          n.wait -= dt; if (n.wait <= 0) { n.wait = 2 + Math.random() * 4; n.tx = n.hx + (Math.random() - .5) * 40; n.ty = n.hy + (Math.random() - .5) * 16; }
          if (!near) stepTo(n, dt, n.tx, n.ty, 12); else n.dir = P.x < n.x ? 'left' : 'right';
          break;
        }
        case 'wander': case 'stroll': case 'wanderSlow': case 'panic': {
          const sp = n.beh === 'panic' ? 70 : n.beh === 'wanderSlow' ? 14 : n.beh === 'stroll' ? 22 : 16;
          if (near && n.beh !== 'panic') { n.dir = faceTo(n, P); break; }
          n.wait -= dt;
          if (n.wait > 0) break;
          if (stepTo(n, dt, n.tx, n.ty, sp)) {
            n.wait = n.beh === 'panic' ? 0 : 1 + Math.random() * 3;
            if (n.area) { const a = n.area; n.tx = a[0] + Math.random() * a[2]; n.ty = a[1] + Math.random() * a[3]; }
            else { n.tx = n.hx + (Math.random() - .5) * n.r * 2; n.ty = n.hy + (Math.random() - .5) * n.r; }
          }
          if (n.moving) n.pose = n.beh === 'panic' ? 'run' : 'walk';
          break;
        }
      }
      n.f = Math.floor(n.t * (n.pose === 'run' ? 11 : n.moving ? 7 : 2)) % 4;
      if (n.beh === 'panic' && Math.random() < dt * .1) n.emote = '!'; else if (n.beh !== 'panic') n.emote = null;
    }
    // butterflies
    for (const b of this.flies) { b.t += dt; b.vx += (Math.random() - .5) * 60 * dt; b.vy += (Math.random() - .5) * 60 * dt; b.vx *= .98; b.vy *= .98; b.x += b.vx * dt + Math.sin(b.t * 2) * .2; b.y += b.vy * dt; }
    this.updateTraffic(dt);
  };
  function faceTo(n, P) { const dx = P.x - n.x, dy = P.y - n.y; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }

  // ---------- traffic ----------
  const carCols = ['#d84a4a', '#4a7ad8', '#f0f0ec', '#2a2a30', '#e8c040', '#5aa86a', '#8a8a92'];
  N.updateTraffic = function (dt) {
    const sc = G.world.scene, d = cd();
    if (!sc.traffic || d >= 4) return;
    const panic = d === 3 && fl('hijack');
    const night = G.env.dayFactor() < .4;
    for (const lane of sc.traffic) {
      lane.t = (lane.t || Math.random() * 3) - dt;
      if (lane.t <= 0) {
        lane.t = (panic ? 1.2 : 3.5) + Math.random() * (panic ? 2 : 6);
        const k = lane.axis === 'h' ? 'car' : 'carV'; const D = G.P[k];
        const car = { k, D, v: { col: U.pick(carCols), lights: night }, sp: (panic ? 120 : 60) + Math.random() * 30, lane };
        if (lane.axis === 'h') { car.x = lane.dir > 0 ? -50 : sc.w + 10; car.y = lane.y - 14; }
        else { car.x = lane.x - 12; car.y = lane.dir > 0 ? -50 : sc.h + 10; }
        car.drawEnt = drawCar; Object.defineProperty(car, 'base', { get() { return this.y + this.D.h - 2; } });
        this.cars.push(car);
        if (panic && Math.random() < .5) G.audio.sfx.carHonk();
      }
    }
    const P = G.player;
    for (let i = this.cars.length - 1; i >= 0; i--) {
      const c = this.cars[i], L = c.lane;
      // stop for player in lane ahead
      let blocked = false;
      if (L.axis === 'h') { const ahead = L.dir > 0 ? P.x - (c.x + 40) : c.x - P.x; blocked = ahead > 0 && ahead < 22 && Math.abs(P.y - (c.y + 18)) < 14; c.x += (blocked ? 0 : c.sp * L.dir) * dt; if (c.x < -60 || c.x > sc.w + 60) this.cars.splice(i, 1); }
      else { const ahead = L.dir > 0 ? P.y - (c.y + 40) : c.y - P.y + 4; blocked = ahead > 0 && ahead < 22 && Math.abs(P.x - (c.x + 12)) < 12; c.y += (blocked ? 0 : c.sp * L.dir) * dt; if (c.y < -60 || c.y > sc.h + 60) this.cars.splice(i, 1); }
      if (blocked && !c.honked) { c.honked = true; G.audio.sfx.carHonk(); }
    }
  };
  function drawCar(ctx, cx, cy) {
    const sp = G.world.spriteOf({ k: this.k, D: this.D, v: { col: this.v.col } }, 0);
    ctx.save();
    if (this.lane.axis === 'h' && this.lane.dir < 0) { ctx.translate(Math.round(this.x - cx) + 40, 0); ctx.scale(-1, 1); ctx.drawImage(sp, 0, Math.round(this.y - cy)); }
    else if (this.lane.axis === 'v' && this.lane.dir < 0) { ctx.translate(0, Math.round(this.y - cy) + 40); ctx.scale(1, -1); ctx.drawImage(sp, Math.round(this.x - cx), 0); }
    else ctx.drawImage(sp, Math.round(this.x - cx), Math.round(this.y - cy));
    ctx.restore();
  }
  N.collect = function (buf, cx, cy) {
    for (const n of this.active) { if (n.x < cx - 20 || n.x > cx + G.R.W + 20 || n.y < cy - 10 || n.y > cy + G.R.H + 30) continue; buf.push(n); }
    for (const c of this.cars) buf.push(c);
    for (const b of this.flies) buf.push({ base: b.y + 20, drawEnt(ctx, cx2, cy2) { const x = Math.round(b.x - cx2), y = Math.round(b.y - cy2), o = Math.sin(b.t * 18) > 0; ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(x, y + 10, 2, 1); ctx.fillStyle = b.col; if (o) { ctx.fillRect(x - 1, y, 1, 2); ctx.fillRect(x + 2, y, 1, 2); } else { ctx.fillRect(x - 1, y + 1, 1, 1); ctx.fillRect(x + 2, y + 1, 1, 1); } ctx.fillStyle = '#3a2a2a'; ctx.fillRect(x, y, 2, 2); } });
  };
  N.lights = function (out) {
    for (const c of this.cars) if (c.v.lights && G.env.dayFactor() < .5) {
      const hx = c.lane.axis === 'h' ? (c.lane.dir > 0 ? c.x + 44 : c.x - 4) : c.x + 12, hy = c.lane.axis === 'h' ? c.y + 11 : (c.lane.dir > 0 ? c.y + 44 : c.y - 4);
      out.push({ x: hx + (c.lane.axis === 'h' ? c.lane.dir * 14 : 0), y: hy + (c.lane.axis === 'v' ? c.lane.dir * 14 : 0), r: 26, col: '#fff4c8', a: .8, bloom: 4, bx: hx, by: hy });
    }
    for (const n of this.active) if (n.L === G.looks.rescuer) out.push({ x: n.x, y: n.y - 10, r: 30, col: '#fff0c0', a: .5, bloom: 3, bx: n.x, by: n.y - 22 });
  };
  return N;
})();

// ---------- Followers: Mom (limping) or the handcart carrying Mom ----------
G.followers = (() => {
  const F = { trail: [] };
  const list = () => G.state.followers || [];
  F.add = id => { if (!list().includes(id)) G.state.followers.push(id); F.arrive(G.player.x, G.player.y); };
  F.remove = id => { G.state.followers = list().filter(x => x !== id); };
  F.has = id => list().includes(id);
  F.pulling = () => F.has('cart');
  F.arrive = (x, y) => { F.trail = []; for (let i = 0; i < 60; i++) F.trail.push([x, y + 1]); };
  F.update = (dt) => {
    if (!list().length) return;
    const p = G.player; const last = F.trail[F.trail.length - 1];
    if (!last || Math.hypot(last[0] - p.x, last[1] - p.y) > 1.2) { F.trail.push([p.x, p.y]); if (F.trail.length > 80) F.trail.shift(); }
  };
  F.collect = (buf) => {
    list().forEach((id, i) => {
      const idx = Math.max(0, F.trail.length - 1 - (id === 'cart' ? 14 : 18) - i * 12); const pt = F.trail[idx] || [G.player.x, G.player.y];
      const nxt = F.trail[Math.min(F.trail.length - 1, idx + 3)] || pt;
      const dx = nxt[0] - pt[0], dy = nxt[1] - pt[1];
      const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      const moving = Math.hypot(dx, dy) > .5;
      buf.push({
        base: pt[1], drawEnt(ctx, cx, cy) {
          if (id === 'cart') { const sp = G.world.spriteOf({ k: 'cart', D: G.P.cart, v: { load: true } }, 0); ctx.save(); if (dir === 'left') { ctx.translate(Math.round(pt[0] - cx) + 13, 0); ctx.scale(-1, 1); ctx.drawImage(sp, 0, Math.round(pt[1] - cy - 14)); } else ctx.drawImage(sp, Math.round(pt[0] - cx - 13), Math.round(pt[1] - cy - 14)); ctx.restore(); }
          else { const t = G.time; G.CH.draw(ctx, G.looks.mom, pt[0] - cx, pt[1] - cy + (moving && Math.sin(t * 8) > .6 ? 1 : 0), dir, moving ? 'walk' : 'idle', moving ? Math.floor(t * 4) % 4 : 0); }
        }
      });
    });
  };
  return F;
})();
