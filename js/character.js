// Character sprites (procedural, cached per look/dir/pose/frame), portraits, and the Player.
G.looks = {
  haneul: { name: 'Haneul', skin: '#f7d6bc', hair: '#2b1d24', hs: 'long', acc: ['hairpin'] },
  mom: { name: 'Mom', skin: '#f0cdb0', hair: '#3a2820', hs: 'bun', top: '#d98a72', top2: '#f4e6d8', bottom: '#5a4a6a', btype: 'long', shoes: '#4a3030', acc: ['apron'] },
  dad: { name: 'Dad', skin: '#e8c4a4', hair: '#1e1a1a', hs: 'short', top: '#e6ecf2', top2: '#3e5a8a', bottom: '#3a3e4a', btype: 'pants', shoes: '#1a1a1a', acc: ['glasses', 'tie'] },
  mei: { name: 'Mei', skin: '#f9dcc4', hair: '#3a2420', hs: 'pigtails', top: '#ffd04a', top2: '#fff4c0', bottom: '#ffd04a', btype: 'dress', shoes: '#e05a6a', sock: '#ffffff', small: true, acc: ['star'] },
  jiwoo: { name: 'Jiwoo', skin: '#f4d0b4', hair: '#6a3a2a', hs: 'bob', top: '#28305a', top2: '#f4f4f4', bottom: '#28305a', btype: 'skirt', shoes: '#2a1a14', sock: '#f4f4f4', acc: ['ribbon'] },
  minjun: { name: 'Minjun', skin: '#e8c0a0', hair: '#141420', hs: 'spiky', top: '#28305a', top2: '#f4f4f4', bottom: '#2a2e40', btype: 'pants', shoes: '#1a1a1a', acc: ['tie'] },
  kang: { name: 'Mr. Kang', skin: '#e4c0a0', hair: '#6a6a6a', hs: 'short', top: '#5a6a7a', top2: '#e8eef2', bottom: '#4a5462', btype: 'pants', shoes: '#2a1a14', acc: ['glasses', 'tie'] },
  grandma: { name: 'Grandma Oh', skin: '#ecc8ac', hair: '#cfcfd4', hs: 'bun', top: '#8a5aa0', top2: '#e8dcf0', bottom: '#4a4a5a', btype: 'long', shoes: '#3a2a2a', hunch: true },
  park: { name: 'Mr. Park', skin: '#dcb490', hair: '#2a2a2a', hs: 'short', top: '#f0ece4', top2: '#3a8a5a', bottom: '#3a3a44', btype: 'pants', shoes: '#2a2a2a', acc: ['apronG', 'cap'] },
  baker: { name: 'Baker Yoon', skin: '#f0caa8', hair: '#5a3a2a', hs: 'short', top: '#fafafa', top2: '#e8d0b0', bottom: '#6a5a4a', btype: 'pants', shoes: '#3a2a20', acc: ['chef'] },
  rescuer: { name: 'Rescuer', skin: '#e0b898', hair: '#2a2a2a', hs: 'short', top: '#f07a20', top2: '#f0f04a', bottom: '#3a3e4a', btype: 'pants', shoes: '#1a1a1a', acc: ['helmet'] },
  stranger: { name: '???', skin: '#d8b498', hair: '#3a3a3a', hs: 'short', top: '#4a4a52', top2: '#5a5a62', bottom: '#2a2a30', btype: 'pants', shoes: '#1a1a1a', acc: ['hood'] },
};
G.outfits = {
  pajama: { top: '#a8c8f0', top2: '#ffffff', bottom: '#a8c8f0', btype: 'pants', shoes: '#f4c8d0', dots: true },
  uniform: { top: '#28305a', top2: '#f4f4f4', bottom: '#28305a', btype: 'skirt', shoes: '#2a1a14', sock: '#f4f4f4', acc: ['ribbon'] },
  worn: { top: '#3a3a48', top2: '#d8d4c8', bottom: '#2a2e44', btype: 'skirt', shoes: '#2a1a14', sock: '#a8a49a', acc: ['ribbon'], dirt: true },
  coat: { top: '#7a5a4a', top2: '#d8d4c8', bottom: '#2a2e44', btype: 'skirt', shoes: '#2a1a14', sock: '#8a867c', dirt: true },
};

G.CH = (() => {
  const A = G.A, U = G.U, r = A.r;
  const cache = new Map();
  const FW = 16, FH = 26;

  function drawFrame(c, L, dir, pose, f) {
    const small = !!L.small, oy = small ? 4 : 0, hunch = L.hunch ? 1 : 0;
    const side = dir === 'right';
    const walk = pose === 'walk' || pose === 'run' || pose === 'pull';
    const run = pose === 'run';
    const sit = pose === 'sit' || pose === 'eat';
    let bob = 0;
    if (walk) bob = (f % 2 === 1) ? -1 : 0;
    if (pose === 'idle' && f === 2) bob = 1;
    const skin = L.skin, hair = L.hair, sk2 = U.shade(skin, -.18), top = L.top || '#888', top2 = L.top2 || '#ddd', bot = L.bottom || '#444';
    const shoes = L.shoes || '#222', sock = L.sock || skin;
    const acc = L.acc || [];
    const out = U.shade(hair, -.35);

    if (pose === 'sleep') { // head only, face-up on pillow
      A.ell(c, 8, 13, 6, 4, hair); r(c, 4, 10, 8, 7, skin); r(c, 4, 10, 8, 2, hair); r(c, 3, 11, 1, 5, hair); r(c, 12, 11, 1, 5, hair);
      r(c, 5, 13, 2, 1, U.shade(skin, -.4)); r(c, 9, 13, 2, 1, U.shade(skin, -.4)); r(c, 5, 15, 1, 1, '#f0a0a0'); r(c, 10, 15, 1, 1, '#f0a0a0');
      return;
    }
    const top0 = 1 + oy + hunch; // head top
    const bodyY = top0 + 9 + bob; // torso start
    const torsoH = small ? 4 : 6;
    const legY = bodyY + torsoH + (L.btype === 'skirt' || L.btype === 'dress' ? 2 : 0);
    const feetY = 23;

    // ---- legs ----
    if (sit) {
      if (side) { r(c, 7, legY, 6, 3, L.btype === 'pants' ? bot : sock); r(c, 12, legY + 2, 2, 2, shoes); }
      else { r(c, 5, legY, 2, 3, L.btype === 'pants' ? bot : sock); r(c, 9, legY, 2, 3, L.btype === 'pants' ? bot : sock); r(c, 5, legY + 3, 2, 1, shoes); r(c, 9, legY + 3, 2, 1, shoes); }
    } else if (side) {
      let fx = 0, bx = 0; const s = run ? 3 : 2;
      if (walk) { const ph = [0, 1, 0, -1][f]; fx = ph * s; bx = -ph * s; }
      const legC = L.btype === 'pants' ? bot : sock;
      const lh = feetY - legY - 1;
      r(c, 7 + bx, legY, 2, lh, U.shade(legC, -.15)); r(c, 7 + bx, feetY - 1, 3, 2, U.shade(shoes, -.1));
      r(c, 7 + fx, legY, 2, lh, legC); r(c, 7 + fx, feetY - 1, 3, 2, shoes);
    } else {
      const legC = L.btype === 'pants' ? bot : sock;
      let lu = 0, ru = 0; if (walk) { if (f === 1) lu = run ? 2 : 1; if (f === 3) ru = run ? 2 : 1; }
      const lh = feetY - legY - 1;
      r(c, 5, legY, 2, lh - lu, legC); r(c, 9, legY, 2, lh - ru, legC);
      if (L.btype !== 'pants' && !small) { r(c, 5, legY, 2, 1, skin); r(c, 9, legY, 2, 1, skin); }
      r(c, 4, feetY - 1 - lu, 3, 2, shoes); r(c, 9, feetY - 1 - ru, 3, 2, shoes);
      r(c, 4, feetY - 1 - lu, 3, 1, U.shade(shoes, .25)); r(c, 9, feetY - 1 - ru, 3, 1, U.shade(shoes, .25));
    }

    // ---- lower garment ----
    if (L.btype === 'skirt' || L.btype === 'dress') {
      const sy = bodyY + torsoH - 1;
      if (side) { r(c, 4, sy, 9, 4, bot); r(c, 4, sy + 3, 9, 1, U.shade(bot, -.3)); r(c, 6, sy, 1, 4, U.shade(bot, -.2)); r(c, 10, sy, 1, 4, U.shade(bot, -.2)); }
      else { r(c, 3, sy, 10, 4, bot); r(c, 3, sy + 3, 10, 1, U.shade(bot, -.3)); for (let x = 4; x < 13; x += 2) r(c, x, sy + 1, 1, 3, U.shade(bot, -.18)); r(c, 3, sy, 10, 1, U.shade(bot, .12)); }
    } else if (L.btype === 'long') {
      const sy = bodyY + torsoH - 1;
      if (side) { r(c, 4, sy, 9, feetY - sy - 1, bot); r(c, 4, sy, 9, 1, U.shade(bot, .15)); }
      else { r(c, 3, sy, 10, feetY - sy - 1, bot); r(c, 3, sy, 10, 1, U.shade(bot, .15)); r(c, 8, sy + 2, 1, feetY - sy - 4, U.shade(bot, -.2)); }
    } else if (L.btype === 'pants' && !sit) {
      if (!side) { r(c, 4, bodyY + torsoH - 1, 8, 2, bot); }
      else r(c, 6, bodyY + torsoH - 1, 5, 2, bot);
    }

    // ---- torso ----
    if (side) {
      const lean = run ? 1 : 0;
      r(c, 5 + lean, bodyY, 6, torsoH + 1, top); r(c, 5 + lean, bodyY, 6, 1, U.shade(top, .2)); r(c, 10 + lean, bodyY + 1, 1, torsoH, U.shade(top, -.25));
      if (acc.includes('ribbon')) { r(c, 10 + lean, bodyY + 1, 2, 2, '#d84a5a'); }
      if (acc.includes('apron') || acc.includes('apronG')) r(c, 9 + lean, bodyY + 2, 2, torsoH, acc.includes('apronG') ? '#3a8a5a' : '#f8f0e8');
      if (L.dots) { r(c, 6 + lean, bodyY + 2, 1, 1, '#fff'); r(c, 8 + lean, bodyY + 4, 1, 1, '#fff'); }
    } else {
      r(c, 4, bodyY, 8, torsoH + 1, top); r(c, 4, bodyY, 8, 1, U.shade(top, .2)); r(c, 11, bodyY + 1, 1, torsoH, U.shade(top, -.2));
      if (dir === 'down') {
        if (L.top2 && !L.dots) { r(c, 6, bodyY, 4, 2, top2); r(c, 7, bodyY + 2, 2, Math.max(1, torsoH - 3), top2); }
        if (acc.includes('ribbon')) { r(c, 6, bodyY + 1, 4, 2, '#d84a5a'); r(c, 7, bodyY + 3, 2, 1, '#b83a4a'); }
        if (acc.includes('tie')) { r(c, 7, bodyY + 1, 2, torsoH - 1, L.top2 && L.top === '#e6ecf2' ? '#3e5a8a' : '#a83a3a'); }
        if (acc.includes('apron')) { r(c, 5, bodyY + 2, 6, torsoH + 3, '#f8f0e8'); r(c, 5, bodyY + 2, 6, 1, '#e0d0c0'); }
        if (acc.includes('apronG')) { r(c, 5, bodyY + 2, 6, torsoH + 3, '#3a8a5a'); r(c, 6, bodyY + 4, 4, 2, '#2a6a4a'); }
        if (L.dots) for (let i = 0; i < 4; i++) r(c, 5 + (i * 3) % 6, bodyY + 1 + i * 1.5, 1, 1, '#fff');
        if (L.top === '#f07a20') { r(c, 4, bodyY + 3, 8, 1, '#f0f04a'); }
      }
      if (dir === 'up' && acc.includes('backpack')) { r(c, 5, bodyY + 1, 6, torsoH, '#2a3a6a'); r(c, 5, bodyY + 1, 6, 1, '#3a4a8a'); }
    }
    if (L.dirt) { r(c, 5, bodyY + 3, 1, 1, 'rgba(60,40,30,.6)'); r(c, 9, bodyY + torsoH - 1, 2, 1, 'rgba(60,40,30,.5)'); }

    // ---- arms ----
    const arm = (x, y, len, col = top) => { r(c, x, y, 2, len, col); r(c, x, y + len, 2, 1, skin); };
    if (side) {
      let ax = 7, ay = bodyY + 1;
      if (walk) { const sw = [0, 1, 0, -1][f] * (run ? 2 : 1); arm(ax - sw, ay, torsoH - 1); }
      else if (pose === 'interact') { r(c, 9, ay + 1, 5, 2, top); r(c, 14, ay + 1, 1, 2, skin); }
      else if (pose === 'phone') { r(c, 9, ay + 2, 3, 2, top); r(c, 11, ay + 1, 2, 3, '#2a2a34'); r(c, 12, ay + 1, 1, 2, '#9ad8ff'); }
      else if (pose === 'dig') { const up = f % 2 === 0; A.line(c, 9, ay + 2, 15, up ? ay - 4 : ay + 8, '#8a5a30'); r(c, up ? 14 : 13, up ? ay - 6 : ay + 8, 3, 3, '#a8acb0'); r(c, 8, ay + 1, 3, 3, top); }
      else if (pose === 'eat') { arm(8, ay, f % 2 ? 2 : torsoH - 1); }
      else arm(ax, ay, torsoH - 1);
    } else {
      const ay = bodyY + 1;
      if (walk && dir === 'down' || walk && dir === 'up') {
        const sw = (f === 1 ? 1 : f === 3 ? -1 : 0) * (run ? 2 : 1);
        arm(2, ay + Math.max(0, sw), torsoH - 1 - Math.max(0, sw)); arm(12, ay + Math.max(0, -sw), torsoH - 1 - Math.max(0, -sw));
      } else if (pose === 'interact' && dir === 'down') { arm(2, ay, torsoH - 2); r(c, 11, ay + 1, 2, 3, top); r(c, 10, ay + 4, 2, 2, skin); }
      else if (pose === 'interact' && dir === 'up') { arm(2, ay, torsoH - 1); r(c, 12, ay - 2, 2, 3, top); r(c, 12, ay - 3, 2, 1, skin); }
      else if (pose === 'phone' && dir === 'down') { r(c, 3, ay, 2, 3, top); r(c, 11, ay, 2, 3, top); r(c, 5, ay + 3, 2, 1, skin); r(c, 9, ay + 3, 2, 1, skin); r(c, 6, ay + 2, 4, 3, '#2a2a34'); r(c, 7, ay + 2, 2, 2, '#9ad8ff'); }
      else if (pose === 'eat' && dir !== 'up') { arm(2, ay, torsoH - 1); if (f % 2) { r(c, 11, ay, 2, 2, top); r(c, 10, ay - 1, 2, 1, skin); } else arm(12, ay, torsoH - 1); }
      else if (pose === 'sit') { r(c, 3, ay, 2, 3, top); r(c, 11, ay, 2, 3, top); r(c, 5, ay + 3, 2, 1, skin); r(c, 9, ay + 3, 2, 1, skin); }
      else if (pose === 'dig') { const up = f % 2 === 0; arm(2, ay, 2); arm(12, ay, 2); A.line(c, 8, up ? ay - 6 : ay + 2, 8, up ? ay + 2 : ay + 10, '#8a5a30'); r(c, 6, up ? ay - 8 : ay + 9, 4, 3, '#a8acb0'); }
      else { arm(2, ay, torsoH - 1); arm(12, ay, torsoH - 1); }
    }

    // ---- head ----
    const hy = top0 + bob;
    if (side) {
      r(c, 5, hy + 1, 7, 7, skin); r(c, 11, hy + 3, 1, 3, skin); r(c, 6, hy + 8, 3, 1, sk2);
      // hair
      r(c, 4, hy, 8, 3, hair); r(c, 4, hy, 3, 7, hair); r(c, 5, hy - 1, 6, 1, hair);
      if (L.hs === 'long') r(c, 3, hy + 2, 3, 12, hair);
      if (L.hs === 'bob') r(c, 4, hy + 2, 3, 7, hair);
      if (L.hs === 'bun') { A.ell(c, 4, hy + 2, 2, 2, hair); }
      if (L.hs === 'pigtails') { r(c, 3, hy + 3, 2, 5, hair); }
      if (L.hs === 'spiky') { r(c, 5, hy - 2, 1, 1, hair); r(c, 8, hy - 2, 1, 1, hair); r(c, 11, hy, 1, 1, hair); }
      r(c, 9, hy + 1, 3, 2, hair); // bangs
      // face
      const eyeY = hy + 4 + (pose === 'phone' ? 1 : 0);
      r(c, 10, eyeY, 1, 2, '#2a1a20');
      r(c, 10, hy + 7, 1, 1, U.shade(skin, -.3)); r(c, 9, eyeY + 2, 1, 1, '#f4a8a8');
      if (acc.includes('glasses')) { r(c, 9, eyeY - 1, 3, 1, '#2a2a2a'); r(c, 5, eyeY, 4, 1, '#2a2a2a'); }
      if (acc.includes('cap')) { r(c, 4, hy - 1, 8, 2, '#3a8a5a'); r(c, 11, hy, 3, 1, '#2a6a4a'); }
      if (acc.includes('helmet')) { r(c, 4, hy - 1, 8, 3, '#f0d020'); r(c, 11, hy + 1, 2, 1, '#c0a010'); }
      if (acc.includes('chef')) { r(c, 5, hy - 4, 6, 4, '#ffffff'); }
      if (acc.includes('star')) A.p(c, 6, hy + 1, '#ffd040');
      if (acc.includes('hairpin')) r(c, 7, hy + 1, 2, 1, '#e86a8a');
      if (acc.includes('hood')) { r(c, 3, hy - 1, 9, 4, '#3a3a42'); r(c, 3, hy, 3, 9, '#3a3a42'); }
    } else if (dir === 'down') {
      r(c, 4, hy + 1, 8, 7, skin); r(c, 5, hy + 8, 6, 1, skin); r(c, 4, hy + 7, 8, 1, U.shade(skin, -.06));
      r(c, 3, hy + 4, 1, 2, skin); r(c, 12, hy + 4, 1, 2, skin);
      // hair
      r(c, 4, hy, 8, 3, hair); r(c, 5, hy - 1, 6, 1, hair); r(c, 3, hy + 1, 2, 3, hair); r(c, 11, hy + 1, 2, 3, hair);
      r(c, 5, hy - 1, 3, 1, U.shade(hair, .25));
      if (L.hs === 'long') { r(c, 3, hy + 2, 2, 11, hair); r(c, 11, hy + 2, 2, 11, hair); r(c, 3, hy + 12, 1, 1, out); }
      if (L.hs === 'bob') { r(c, 3, hy + 2, 2, 6, hair); r(c, 11, hy + 2, 2, 6, hair); }
      if (L.hs === 'bun') { A.ell(c, 8, hy - 2, 2, 2, hair); }
      if (L.hs === 'pigtails') { r(c, 1, hy + 3, 3, 5, hair); r(c, 12, hy + 3, 3, 5, hair); r(c, 2, hy + 3, 2, 1, '#e05a6a'); r(c, 12, hy + 3, 2, 1, '#e05a6a'); }
      if (L.hs === 'spiky') { r(c, 4, hy - 2, 1, 2, hair); r(c, 7, hy - 2, 1, 1, hair); r(c, 10, hy - 2, 1, 2, hair); }
      if (L.hs === 'short') { r(c, 3, hy + 1, 1, 3, hair); r(c, 12, hy + 1, 1, 3, hair); }
      r(c, 5, hy + 2, 2, 1, hair); r(c, 9, hy + 2, 2, 1, hair); r(c, 7, hy + 1, 2, 2, hair); // bangs
      const blink = pose === 'idle' && f === 3;
      const eyeY = hy + 4 + (pose === 'phone' ? 1 : 0);
      if (blink) { r(c, 5, eyeY + 1, 2, 1, '#2a1a20'); r(c, 9, eyeY + 1, 2, 1, '#2a1a20'); }
      else { r(c, 5, eyeY, 2, 2, '#2a1a20'); r(c, 9, eyeY, 2, 2, '#2a1a20'); r(c, 5, eyeY, 1, 1, '#ffffff'); r(c, 9, eyeY, 1, 1, '#ffffff'); }
      r(c, 4, eyeY + 2, 1, 1, '#f4a8a8'); r(c, 11, eyeY + 2, 1, 1, '#f4a8a8');
      r(c, 7, hy + 7, 2, 1, pose === 'eat' && f % 2 ? '#c05050' : U.shade(skin, -.3));
      if (acc.includes('glasses')) { r(c, 4, eyeY - 1, 4, 1, '#2a2a2a'); r(c, 8, eyeY - 1, 4, 1, '#2a2a2a'); r(c, 4, eyeY + 2, 4, 1, '#2a2a2a'); r(c, 8, eyeY + 2, 4, 1, '#2a2a2a'); r(c, 4, eyeY, 1, 2, '#2a2a2a'); r(c, 11, eyeY, 1, 2, '#2a2a2a'); }
      if (acc.includes('cap')) { r(c, 3, hy - 1, 10, 3, '#3a8a5a'); r(c, 4, hy + 2, 8, 1, '#2a6a4a'); }
      if (acc.includes('helmet')) { r(c, 3, hy - 1, 10, 3, '#f0d020'); r(c, 3, hy + 2, 10, 1, '#c0a010'); }
      if (acc.includes('chef')) { r(c, 4, hy - 5, 8, 5, '#ffffff'); r(c, 4, hy - 1, 8, 1, '#e0e0e0'); }
      if (acc.includes('star')) { r(c, 11, hy + 1, 2, 2, '#ffd040'); }
      if (acc.includes('hairpin')) { r(c, 10, hy + 1, 2, 1, '#e86a8a'); }
      if (acc.includes('hood')) { r(c, 3, hy - 1, 10, 3, '#3a3a42'); r(c, 3, hy, 2, 8, '#3a3a42'); r(c, 11, hy, 2, 8, '#3a3a42'); }
    } else { // up
      r(c, 4, hy + 1, 8, 7, skin); r(c, 3, hy + 4, 1, 2, skin); r(c, 12, hy + 4, 1, 2, skin);
      r(c, 4, hy, 8, 8, hair); r(c, 5, hy - 1, 6, 1, hair); r(c, 6, hy + 1, 4, 1, U.shade(hair, .2));
      if (L.hs === 'long') { r(c, 3, hy + 2, 10, 12, hair); r(c, 4, hy + 13, 8, 1, out); r(c, 7, hy + 4, 1, 9, U.shade(hair, -.2)); }
      if (L.hs === 'bob') r(c, 3, hy + 2, 10, 6, hair);
      if (L.hs === 'bun') A.ell(c, 8, hy, 3, 2, U.shade(hair, .1));
      if (L.hs === 'pigtails') { r(c, 1, hy + 3, 3, 5, hair); r(c, 12, hy + 3, 3, 5, hair); }
      if (L.hs === 'short' || L.hs === 'spiky') r(c, 4, hy + 6, 8, 1, U.shade(hair, -.2));
      if (acc.includes('cap')) r(c, 3, hy - 1, 10, 3, '#3a8a5a');
      if (acc.includes('helmet')) r(c, 3, hy - 1, 10, 4, '#f0d020');
      if (acc.includes('chef')) r(c, 4, hy - 5, 8, 5, '#ffffff');
      if (acc.includes('hood')) r(c, 3, hy - 1, 10, 9, '#3a3a42');
      if (acc.includes('hairpin')) r(c, 4, hy + 1, 2, 1, '#e86a8a');
    }
  }

  function lookKey(L) { return L._k || (L._k = U.hash(JSON.stringify(L)).toString(36)); }
  function frame(L, dir, pose, f) {
    const k = lookKey(L) + dir + pose + f;
    let cv = cache.get(k); if (cv) return cv;
    const [c, x] = G.R.mk(FW, FH);
    if (dir === 'left') { x.translate(FW, 0); x.scale(-1, 1); drawFrame(x, L, 'right', pose, f); }
    else drawFrame(x, L, dir, pose, f);
    // outline pass (darken edge pixels) for crispness
    const id = x.getImageData(0, 0, FW, FH), d = id.data, o = new Uint8ClampedArray(d);
    for (let y = 0; y < FH; y++) for (let xx = 0; xx < FW; xx++) {
      const i = (y * FW + xx) * 4; if (d[i + 3]) continue;
      const n = (xx > 0 && d[i - 1]) || (xx < FW - 1 && d[i + 7]) || (y > 0 && d[i - FW * 4 + 3]) || (y < FH - 1 && d[i + FW * 4 + 3]);
      if (n) { o[i] = 26; o[i + 1] = 18; o[i + 2] = 28; o[i + 3] = 150; }
    }
    id.data.set(o); x.putImageData(id, 0, 0);
    cache.set(k, c); return c;
  }
  const lcache = new Map();
  function look(base, outfit) {
    if (!outfit) return base; const k = base.name + '|' + outfit; if (lcache.has(k)) return lcache.get(k);
    const o = G.outfits[outfit]; const L = Object.assign({}, base, o); L.acc = [...(base.acc || []), ...(o.acc || [])]; delete L._k; lcache.set(k, L); return L;
  }

  function draw(ctx, L, x, y, dir, pose, f, o = {}) {
    const cv = frame(L, dir, pose, f);
    if (!o.noShadow && pose !== 'sleep') A.shadow(ctx, x, y, L.small ? 4 : 5, 2, .28);
    ctx.drawImage(cv, Math.round(x - FW / 2), Math.round(y - FH + 2));
  }

  // ---------- Portraits 32x32 ----------
  const pcache = new Map();
  function portrait(L, mood = 'neutral') {
    const k = lookKey(L) + mood; if (pcache.has(k)) return pcache.get(k);
    const [cv, c] = G.R.mk(32, 32);
    const skin = L.skin, hair = L.hair, top = L.top || '#888', top2 = L.top2 || '#ddd', acc = L.acc || [];
    const bg = c.createLinearGradient(0, 0, 0, 32); bg.addColorStop(0, U.shade(top, .55)); bg.addColorStop(1, U.shade(top, .25)); c.fillStyle = bg; c.fillRect(0, 0, 32, 32);
    // back hair
    if (L.hs === 'long') r(c, 6, 8, 20, 22, hair);
    if (L.hs === 'bob') r(c, 6, 8, 20, 13, hair);
    if (L.hs === 'pigtails') { r(c, 2, 12, 6, 12, hair); r(c, 24, 12, 6, 12, hair); r(c, 4, 12, 4, 2, '#e05a6a'); r(c, 24, 12, 4, 2, '#e05a6a'); }
    // shoulders
    r(c, 4, 26, 24, 6, top); r(c, 4, 26, 24, 1, U.shade(top, .2)); r(c, 13, 26, 6, 6, top2); r(c, 14, 24, 4, 3, U.shade(skin, -.15));
    if (acc.includes('ribbon')) { r(c, 12, 27, 8, 3, '#d84a5a'); r(c, 15, 30, 2, 2, '#b83a4a'); }
    if (acc.includes('tie')) r(c, 15, 27, 2, 5, '#3e5a8a');
    if (acc.includes('apron')) { r(c, 9, 28, 14, 4, '#f8f0e8'); }
    if (L.top === '#f07a20') r(c, 4, 29, 24, 1, '#f0f04a');
    // face
    A.ell(c, 16, 15, 8, 9, skin); r(c, 8, 14, 16, 4, skin);
    r(c, 7, 15, 1, 3, U.shade(skin, -.1)); r(c, 24, 15, 1, 3, U.shade(skin, -.1));
    // hair front
    r(c, 8, 5, 16, 5, hair); r(c, 9, 4, 14, 1, hair); r(c, 7, 7, 3, 8, hair); r(c, 22, 7, 3, 8, hair);
    r(c, 11, 4, 6, 1, U.shade(hair, .3));
    if (L.hs === 'spiky') { r(c, 9, 2, 2, 2, hair); r(c, 14, 1, 2, 3, hair); r(c, 19, 2, 2, 2, hair); }
    if (L.hs === 'bun') { A.ell(c, 16, 3, 4, 3, hair); }
    r(c, 10, 9, 4, 2, hair); r(c, 18, 9, 4, 2, hair); r(c, 14, 8, 4, 2, hair);
    if (L.hs === 'short' || L.hs === 'spiky') { r(c, 7, 7, 2, 5, hair); r(c, 23, 7, 2, 5, hair); }
    // eyes per mood
    const eyeC = '#2a1a20';
    const eyes = (y, h) => { r(c, 11, y, 3, h, eyeC); r(c, 18, y, 3, h, eyeC); if (h > 1) { r(c, 11, y, 1, 1, '#fff'); r(c, 18, y, 1, 1, '#fff'); } };
    if (mood === 'happy') { r(c, 11, 15, 3, 1, eyeC); r(c, 10, 16, 1, 1, eyeC); r(c, 14, 16, 1, 1, eyeC); r(c, 18, 15, 3, 1, eyeC); r(c, 17, 16, 1, 1, eyeC); r(c, 21, 16, 1, 1, eyeC); }
    else if (mood === 'sad' || mood === 'cry') { eyes(15, 2); r(c, 10, 13, 4, 1, U.shade(hair, .1)); r(c, 18, 13, 4, 1, U.shade(hair, .1)); r(c, 11, 13, 1, 1, skin); if (mood === 'cry') { r(c, 12, 18, 1, 3, '#9ad0ff'); r(c, 19, 18, 1, 2, '#9ad0ff'); } }
    else if (mood === 'scared') { r(c, 11, 14, 3, 3, '#fff'); r(c, 18, 14, 3, 3, '#fff'); r(c, 12, 15, 1, 1, eyeC); r(c, 19, 15, 1, 1, eyeC); }
    else if (mood === 'tired') { r(c, 11, 16, 3, 1, eyeC); r(c, 18, 16, 3, 1, eyeC); r(c, 11, 17, 3, 1, U.shade(skin, -.2)); r(c, 18, 17, 3, 1, U.shade(skin, -.2)); }
    else eyes(14, 3);
    if (acc.includes('glasses')) { c.strokeStyle = '#2a2a2a'; r(c, 9, 13, 7, 1, '#2a2a2a'); r(c, 16, 13, 8, 1, '#2a2a2a'); r(c, 9, 18, 7, 1, '#2a2a2a'); r(c, 16, 18, 8, 1, '#2a2a2a'); r(c, 9, 13, 1, 5, '#2a2a2a'); r(c, 15, 13, 2, 5, '#2a2a2a'); r(c, 23, 13, 1, 5, '#2a2a2a'); }
    r(c, 9, 18, 2, 1, '#f4a8a8'); r(c, 21, 18, 2, 1, '#f4a8a8');
    // mouth
    if (mood === 'happy') { r(c, 14, 20, 4, 1, '#a04040'); r(c, 15, 21, 2, 1, '#e07070'); }
    else if (mood === 'sad' || mood === 'cry') { r(c, 14, 21, 4, 1, '#a04040'); r(c, 13, 22, 1, 1, '#a04040'); r(c, 18, 22, 1, 1, '#a04040'); }
    else if (mood === 'scared') { r(c, 15, 20, 2, 2, '#6a2a2a'); }
    else r(c, 15, 21, 3, 1, U.shade(skin, -.35));
    if (acc.includes('cap')) { r(c, 7, 3, 18, 5, '#3a8a5a'); r(c, 6, 8, 20, 1, '#2a6a4a'); }
    if (acc.includes('helmet')) { r(c, 6, 2, 20, 6, '#f0d020'); r(c, 6, 8, 20, 1, '#c0a010'); }
    if (acc.includes('chef')) { r(c, 9, 0, 14, 6, '#fff'); }
    if (acc.includes('star')) { r(c, 21, 6, 3, 3, '#ffd040'); }
    if (acc.includes('hairpin')) { r(c, 20, 6, 4, 2, '#e86a8a'); }
    if (acc.includes('hood')) { r(c, 5, 2, 22, 7, '#3a3a42'); r(c, 5, 8, 4, 18, '#3a3a42'); r(c, 23, 8, 4, 18, '#3a3a42'); }
    if (L.dirt) { r(c, 20, 20, 2, 1, 'rgba(80,60,50,.5)'); r(c, 10, 11, 1, 1, 'rgba(80,60,50,.4)'); }
    if (G.PX) G.PX.quantizeCanvas(cv);
    pcache.set(k, cv); return cv;
  }

  return { draw, frame, look, portrait, FW, FH };
})();

// ---------- Player ----------
G.player = (() => {
  const P = { x: 0, y: 0, vx: 0, vy: 0, dir: 'down', pose: 'idle', t: 0, f: 0, lock: 0, forcePose: null, stepT: 0, hidden: false };
  P.look = () => G.CH.look(G.looks.haneul, G.state.outfit);
  P.speedMul = () => {
    const s = G.state; let m = 1;
    if (s.hunger < 15 || s.thirst < 15) m *= 0.8;
    return m;
  };
  P.update = function (dt) {
    this.t += dt;
    const moving = !this.lock && !this.forcePose && G.ui.canMove();
    let ax = 0, ay = 0;
    if (moving) { const a = G.input.axis(); ax = a.x; ay = a.y; }
    const run = G.input.run && moving;
    const sp = (run ? G.cfg.runSpeed : G.cfg.walkSpeed) * this.speedMul();
    this.vx = ax * sp; this.vy = ay * sp;
    if (ax || ay) {
      if (Math.abs(ax) > Math.abs(ay) + 0.05) this.dir = ax > 0 ? 'right' : 'left'; else this.dir = ay > 0 ? 'down' : 'up';
      G.world.move(this, this.vx * dt, this.vy * dt);
      this.pose = G.followers && G.followers.pulling() ? 'walk' : (run ? 'run' : 'walk');
      this.f = Math.floor(this.t * (run ? 11 : 7)) % 4;
      this.stepT -= dt * (run ? 1.6 : 1);
      if (this.stepT <= 0) { this.stepT = 0.32; G.audio.sfx.step(G.world.surface(this.x, this.y)); G.state.stats.steps++; }
      if (run && G.state.chapterDay >= G.cfg.story.hijackDay) { G.state.thirst = Math.max(0, G.state.thirst - dt * 0.05); }
    } else {
      this.pose = this.forcePose || 'idle';
      const rate = this.pose === 'idle' ? 2 : 3;
      this.f = Math.floor(this.t * rate) % 4;
      if (this.pose === 'idle' && Math.random() < 0.003) this.f = 3;
    }
    if (this.forcePose) this.pose = this.forcePose;
  };
  P.draw = function (ctx, cx, cy) {
    if (this.hidden) return;
    G.CH.draw(ctx, this.look(), this.x - cx, this.y - cy, this.dir, this.pose, this.f);
  };
  P.setPose = function (p, ms) { this.forcePose = p; if (ms) setTimeout(() => { if (this.forcePose === p) this.forcePose = null; }, ms); };
  P.facePoint = function () {
    const d = { up: [0, -12], down: [0, 8], left: [-12, -3], right: [12, -3] }[this.dir];
    return [this.x + d[0], this.y + d[1]];
  };
  return P;
})();
