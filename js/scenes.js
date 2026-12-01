// Scene definitions: layout, ground art, props, solids, exits, interaction spots.
G.SC = (() => {
  const A = G.A, U = G.U, r = A.r;
  const S = {};
  const f = k => G.state.flags[k];
  const cd = () => G.state.chapterDay;
  const sleepOver = (who) => function (ctx, x, y) {
    const st = G.state;
    if (who === 'haneul' && G.player.pose === 'sleep' && G.player.hidden && st.scene === 'bedroom') {
      G.CH.draw(ctx, G.player.look(), x + 13, y + 19, 'down', 'sleep', 0, { noShadow: true });
      A.r(ctx, x + 2, y + 19, 22, 3, '#fff8f4');
    }
  };
  const interiorDmg = (c, w, h, d, wallH, seed) => {
    if (d <= 0) return; const rng = U.rng(seed);
    A.damage(c, 6, wallH, w - 12, h - wallH - 6, Math.max(0, d - 1), seed);
    for (let i = 0; i < d * 3; i++) A.crack(c, 6 + rng() * (w - 12), 6 + rng() * (wallH - 12), 8 + d * 4, rng);
    if (d >= 2) A.dither(c, 6, wallH, w - 12, h - wallH, 'rgba(120,110,100,.35)', .05 * d, rng);
  };

  // ======================= BEDROOM =======================
  S.bedroom = {
    id: 'bedroom', name: "Haneul's room", w: 192, h: 152, cell: 'A1', amb: 'indoor', surface: 'wood', void: '#0e0b12',
    bg(c, d, w, h) {
      A.room(c, w, h, { wallH: 44, paper: '#f2dde2', pattern: 'flower', floor: (c2, x, y, ww, hh) => A.wood(c2, x, y, ww, hh, 21, '#b98a5c'), gaps: [{ side: 'bottom', x: 84, w: 24 }], seed: 4 });
      interiorDmg(c, w, h, d, 44, 9);
    },
    build(d) {
      return {
        props: [
          { k: 'iwin', x: 50, y: 8, v: { curtain: '#f0b8c8' } },
          { k: 'poster', x: 76, y: 12 }, { k: 'calendar', x: 152, y: 8 }, { k: 'clock', x: 140, y: 10 },
          { k: 'bookshelf', x: 92, y: 16, id: 'bookshelf_b', v: { seed: 3 } },
          { k: 'bed', x: 10, y: 34, id: 'bed', v: { quilt: '#e88aa8', state: f('bedMade' + cd()) || cd() >= 5 ? 'made' : 'unmade' }, over: sleepOver('haneul'), ib: [0, 0, 26, 40] },
          { k: 'nightstand', x: 38, y: 36 },
          { k: 'desk', x: 120, y: 26, id: 'desk', v: { papers: f('hw' + cd()), bag: !f('bagPacked' + cd()) && cd() < 3 } },
          { k: 'chair', x: 129, y: 46 },
          { k: 'wardrobe', x: 158, y: 10, id: 'wardrobe' },
          { k: 'rug', x: 70, y: 82, v: { col: '#a8c8e8', border: '#5a7aa8' } },
          { k: 'plant', x: 170, y: 118 }, { k: 'plush', x: 48, y: 90, id: 'plush_b', v: { col: '#f8d8b0' } },
          { k: 'lampFloor', x: 8, y: 106 },
        ],
        spots: [{ id: 'bwin', x: 50, y: 30, w: 22, h: 16 }],
        solids: [[0, 0, 192, 46], [0, 0, 6, 152], [186, 0, 6, 152], [0, 147, 84, 5], [108, 147, 84, 5]],
        exits: [{ x: 84, y: 146, w: 24, h: 8, to: 'home', sx: 50, sy: 56, dir: 'down' }],
      };
    },
  };

  // ======================= HOME (hall / living / dining / kitchen) =======================
  S.home = {
    id: 'home', name: 'Home', w: 352, h: 208, cell: 'A1', amb: 'indoor', surface: 'wood', void: '#0e0b12',
    bg(c, d, w, h) {
      A.room(c, w, h, { wallH: 48, paper: '#efe4cc', pattern: 'panel', floor: (c2, x, y, ww, hh) => { A.wood(c2, x, y, 240, hh, 31, '#a87a50'); A.tiles(c2, 240, y, 112, hh, '#efe9df', '#d9d1c4', 8); }, gaps: [{ side: 'bottom', x: 120, w: 26 }], seed: 6 });
      // doors on back wall
      [[38, '#9a6a42'], [94, '#d88aa8'], [150, '#8ab0c8'], [206, '#9a6a42']].forEach(([x, col]) => A.wallDoor(c, x, 22, 22, 26, col));
      A.text(c, 'HANEUL', 36, 16, '#8a6a4a'); A.text(c, 'MEI', 98, 16, '#c86a8a'); A.text(c, 'BATH', 152, 16, '#6a8aa8'); A.text(c, 'MOM DAD', 202, 16, '#8a6a4a');
      r(c, 236, 6, 4, 42, '#d8ccb4'); // divider pillar
      interiorDmg(c, w, h, d, 48, 15);
    },
    build(d) {
      const momCooking = G.npcs.isAt('mom', 'home') && G.clock.hour() < 10 && cd() < 3;
      return {
        props: [
          { k: 'photo', x: 72, y: 24, id: 'photo_h' }, { k: 'photo', x: 128, y: 26 }, { k: 'clock', x: 184, y: 22 },
          { k: 'iwin', x: 296, y: 4, v: { curtain: '#f0d8a0' } },
          { k: 'counter', x: 244, y: 30, id: 'counter', v: { cooking: momCooking } },
          { k: 'fridge', x: 306, y: 18, id: 'fridge', col: [0, 22, 18, 12] },
          { k: 'diningTable', x: 262, y: 108, id: 'table', v: { food: cd() < 3 && !f('ate' + cd()) && G.clock.hour() < 12, empty: cd() >= 5 } },
          { k: 'chair', x: 268, y: 92 }, { k: 'chair', x: 290, y: 92 },
          { k: 'chair', x: 268, y: 128, v: { back: false } }, { k: 'chair', x: 290, y: 128, v: { back: false } },
          { k: 'rug', x: 96, y: 98, v: { col: '#b85a4a', border: '#6a2a2a' } },
          { k: 'sofa', x: 18, y: 152, id: 'sofa', v: { col: '#5a7aa8' } },
          { k: 'coffeeTable', x: 30, y: 128 },
          { k: 'tv', x: 22, y: 76, id: 'tv', v: { on: cd() >= 3 && cd() < 5 } },
          { k: 'shoeRack', x: 152, y: 180, id: 'shoerack', v: { noShoes: cd() >= 5 } },
          { k: 'plant', x: 222, y: 60 }, { k: 'plant', x: 8, y: 54 }, { k: 'lampFloor', x: 4, y: 120 },
        ],
        solids: [[0, 0, 352, 50], [0, 0, 6, 208], [346, 0, 6, 208], [0, 203, 120, 5], [146, 203, 206, 5]],
        exits: [
          { x: 38, y: 44, w: 22, h: 8, to: 'bedroom', sx: 96, sy: 140, dir: 'up' },
          { x: 94, y: 44, w: 22, h: 8, to: 'mei', sx: 88, sy: 128, dir: 'up' },
          { x: 150, y: 44, w: 22, h: 8, to: 'bathroom', sx: 72, sy: 108, dir: 'up' },
          { x: 206, y: 44, w: 22, h: 8, to: 'parents', sx: 96, sy: 140, dir: 'up' },
          { x: 120, y: 202, w: 26, h: 8, to: 'exterior', sx: 240, sy: 196, dir: 'down' },
        ],
      };
    },
  };

  S.bathroom = {
    id: 'bathroom', name: 'Bathroom', w: 144, h: 120, cell: 'A1', amb: 'indoor', surface: 'tile', void: '#0e0b12',
    bg(c, d, w, h) { A.room(c, w, h, { wallH: 40, paper: '#cfe6ea', pattern: 'tile', base: '#e8f0f0', floor: (c2, x, y, ww, hh) => A.tiles(c2, x, y, ww, hh, '#eef2f4', '#c8d4dc', 8), gaps: [{ side: 'bottom', x: 60, w: 24, }], gapFloor: '#c8d4dc', seed: 8 }); interiorDmg(c, w, h, d, 40, 22); },
    build() {
      return {
        props: [
          { k: 'sink', x: 14, y: 22, id: 'sink' }, { k: 'toilet', x: 44, y: 30 }, { k: 'washer', x: 66, y: 26, id: 'washer' },
          { k: 'tub', x: 98, y: 32, id: 'tub' }, { k: 'towel', x: 84, y: 12, v: { col: '#ffb0c8' } }, { k: 'towel', x: 120, y: 10, v: { col: '#a8d0f0' } },
          { k: 'rug', x: 52, y: 70, v: { col: '#8ac8e0', border: '#4a8aa8' } },
        ],
        solids: [[0, 0, 144, 42], [0, 0, 6, 120], [138, 0, 6, 120], [0, 115, 60, 5], [84, 115, 60, 5]],
        exits: [{ x: 60, y: 114, w: 24, h: 8, to: 'home', sx: 161, sy: 58, dir: 'down' }],
      };
    },
  };

  S.parents = {
    id: 'parents', name: "Parents' room", w: 192, h: 152, cell: 'A1', amb: 'indoor', surface: 'wood', void: '#0e0b12',
    bg(c, d, w, h) { A.room(c, w, h, { wallH: 44, paper: '#e4e0d0', pattern: 'stripe', floor: (c2, x, y, ww, hh) => A.wood(c2, x, y, ww, hh, 41, '#9a6a44'), gaps: [{ side: 'bottom', x: 84, w: 24 }], seed: 12 }); interiorDmg(c, w, h, d, 44, 33); },
    build() {
      return {
        props: [
          { k: 'iwin', x: 98, y: 6, v: { curtain: '#a8c0e0' } }, { k: 'photo', x: 72, y: 16, id: 'pphoto' }, { k: 'photo', x: 132, y: 14 },
          { k: 'bedDouble', x: 18, y: 32, id: 'pbed', v: { quilt: '#8aa0c8', state: cd() >= 4 ? 'unmade' : 'made' } },
          { k: 'nightstand', x: 58, y: 36 }, { k: 'dresser', x: 94, y: 26, id: 'pdresser' }, { k: 'vanity', x: 128, y: 20, id: 'vanity' },
          { k: 'wardrobe', x: 160, y: 10, v: { col: '#a8805a', open: cd() >= 5 }, id: 'pwardrobe' },
          { k: 'rug', x: 66, y: 86, v: { col: '#d8c08a', border: '#8a6a3a' } }, { k: 'plant', x: 168, y: 118 },
        ],
        solids: [[0, 0, 192, 46], [0, 0, 6, 152], [186, 0, 6, 152], [0, 147, 84, 5], [108, 147, 84, 5]],
        exits: [{ x: 84, y: 146, w: 24, h: 8, to: 'home', sx: 217, sy: 58, dir: 'down' }],
      };
    },
  };

  S.mei = {
    id: 'mei', name: "Mei's room", w: 176, h: 140, cell: 'A1', amb: 'indoor', surface: 'wood', void: '#0e0b12',
    bg(c, d, w, h) { A.room(c, w, h, { wallH: 42, paper: '#fff0c8', pattern: 'dots', floor: (c2, x, y, ww, hh) => A.wood(c2, x, y, ww, hh, 51, '#c8946a'), gaps: [{ side: 'bottom', x: 76, w: 24 }], seed: 14 }); interiorDmg(c, w, h, d, 42, 44); },
    build() {
      return {
        props: [
          { k: 'iwin', x: 44, y: 8, v: { curtain: '#ffd070' } },
          { k: 'drawing', x: 100, y: 12, id: 'drawing', v: { col: '#ff7aa8' } }, { k: 'drawing', x: 114, y: 18, v: { col: '#7ab8ff' } }, { k: 'drawing', x: 128, y: 10, v: { col: '#ffd040' } },
          { k: 'shelfWall', x: 140, y: 22 },
          { k: 'bed', x: 10, y: 32, id: 'meibed', v: { quilt: '#ffd04a', state: cd() === 4 ? 'unmade' : 'made' } },
          { k: 'desk', x: 70, y: 26, id: 'meidesk' }, { k: 'chair', x: 79, y: 46, v: { col: '#e8a0b0' } },
          { k: 'toyBox', x: 146, y: 46, id: 'toybox' }, { k: 'easel', x: 124, y: 86, id: 'easel' },
          { k: 'rug', x: 60, y: 78, v: { col: '#ffb0c8', border: '#e07090' } },
          { k: 'plush', x: 40, y: 100, id: 'plush_m', v: { col: '#c8a080' } }, { k: 'plush', x: 152, y: 110, v: { col: '#a0c8f0' } },
        ],
        solids: [[0, 0, 176, 44], [0, 0, 6, 140], [170, 0, 6, 140], [0, 135, 76, 5], [100, 135, 76, 5]],
        exits: [{ x: 76, y: 134, w: 24, h: 8, to: 'home', sx: 105, sy: 58, dir: 'down' }],
      };
    },
  };

  // ======================= EXTERIOR (house + garden) =======================
  S.exterior = {
    id: 'exterior', name: 'Home — garden', w: 480, h: 360, cell: 'A1', outdoor: true, sky: 52, skyline: true, top: 56, fireflies: true,
    amb: () => G.story.outdoorAmb(), surface: (x, y) => (x > 226 && x < 254 && y > 176) ? 'stone' : 'grass',
    bg(c, d, w, h) {
      A.grass(c, 0, 52, w, h - 52, 101, d >= 3 ? { base: '#6a6a40', dk: '#5a5432', lt: '#7a7a4a', tuft: '#4a4428' } : d >= 2 ? { base: '#7a9a48', dk: '#6a8a3a', lt: '#8aaa58' } : { flowers: 260 });
      A.stonePath(c, 228, 178, 26, 170, 7); A.stonePath(c, 160, 178, 70, 12, 8); A.stonePath(c, 254, 178, 70, 12, 9);
      // vegetable patch
      A.dirt(c, 40, 230, 80, 40, 3, '#7a5434'); for (let j = 236; j < 268; j += 8) for (let i = 46; i < 116; i += 8) { r(c, i, j, 1, 4, d >= 3 ? '#5a4a30' : '#3a8a3a'); r(c, i - 1, j, 3, 2, d >= 3 ? '#4a3a28' : '#5ab04a'); }
      if (d >= 2) A.damage(c, 0, 60, w, h - 60, d - 1, 404);
    },
    build(d) {
      const props = [
        { k: 'hedge', x: 0, y: 46 }, { k: 'hedge', x: 32, y: 46 }, { k: 'hedge', x: 64, y: 46 }, { k: 'hedge', x: 96, y: 46 }, { k: 'hedge', x: 128, y: 46 },
        { k: 'hedge', x: 320, y: 46 }, { k: 'hedge', x: 352, y: 46 }, { k: 'hedge', x: 384, y: 46 }, { k: 'hedge', x: 416, y: 46 }, { k: 'hedge', x: 448, y: 46 },
        { k: 'house', x: 160, y: 60, v: { wall: '#f2e6cc', roof: '#b84a3a', door: '#3a5a8a' } },
        { k: 'shed', x: 40, y: 130, id: 'shed', v: { open: f('shovel') } },
        { k: 'tree', x: 96, y: 150 }, { k: 'tree', x: 400, y: 260 }, { k: 'cherry', x: 330, y: 70 },
        { k: 'flowerbed', x: 166, y: 192, v: { cols: ['#ff6a8a', '#ffd040', '#fff'] } }, { k: 'flowerbed', x: 282, y: 192, v: { cols: ['#b07aff', '#ff9ac0', '#fff'] } },
        { k: 'bush', x: 150, y: 176, v: { flowers: '#ff8ab0' } }, { k: 'bush', x: 316, y: 176 },
        { k: 'mailbox', x: 266, y: 318, id: 'mailbox' },
        { k: 'swing', x: 120, y: 290, id: 'swing' },
        { k: 'pine', x: 8, y: 280 }, { k: 'pine', x: 20, y: 200 },
        // neighbor fence + Grandma Oh's garden
        ...Array.from({ length: 9 }, (_, i) => ({ k: 'fenceV', x: 352, y: 178 + i * 16 })),
        { k: 'flowerbed', x: 380, y: 196, id: 'gflowers', v: { alive: f('wateredOh'), cols: ['#ff6a8a', '#ffffff', '#ffd040', '#ff9ac0'] } },
        { k: 'flowerbed', x: 420, y: 196, v: { cols: ['#b07aff', '#fff'] } },
        { k: 'bush', x: 440, y: 160, v: { flowers: '#ffffff' } },
        { k: 'lamppost', x: 254, y: 290 },
      ];
      for (let i = 0; i < 14; i++) if (i < 14 && !(i >= 7 && i <= 7)) props.push({ k: 'fenceH', x: i * 16, y: 334 });
      for (let i = 16; i < 30; i++) props.push({ k: 'fenceH', x: i * 16, y: 334 });
      if (d < 3) { const rg = U.rng(31); for (let i = 0; i < 16; i++) { const x = 20 + rg() * 320, y = 200 + rg() * 120; if (x > 214 && x < 266) continue; props.push({ k: 'tallgrass', x, y, nocol: true, v: { flower: rg() < .3 ? U.pick(['#fff', '#ffd040', '#ff9ac0'], rg) : null } }); } }
      if (d >= 3) props.push({ k: 'rubbleBig', x: 140, y: 168, v: { seed: 4 } }, { k: 'fire', x: 340, y: 140, when: () => cd() < 7 }, { k: 'crater', x: 380, y: 300 });
      return {
        props,
        spots: [{ id: 'tap', x: 312, y: 176, w: 10, h: 10 }],
        solids: [[0, 0, 480, 58], [352, 178, 6, 150]],
        exits: [
          { x: 228, y: 168, w: 24, h: 12, to: 'home', sx: 133, sy: 196, dir: 'up' },
          { x: 224, y: 346, w: 32, h: 16, to: 'residential', sx: 200, sy: 166, dir: 'down' },
        ],
      };
    },
    lights: [{ x: 120, y: 190, r: 1, a: 0, col: '#fff', always: false }],
  };

  // ======================= RESIDENTIAL ROAD =======================
  S.residential = {
    id: 'residential', name: 'Hillside Road', w: 960, h: 344, cell: 'A1', outdoor: true, sky: 40, skyline: true, top: 40, fireflies: true,
    amb: () => G.story.outdoorAmb(), surface: (x, y) => y > 152 && y < 246 ? 'stone' : 'grass',
    bg(c, d, w, h) {
      A.grass(c, 0, 40, w, 112, 201, d >= 3 ? { base: '#6a6a40', dk: '#5a5432', lt: '#7a7a4a', tuft: '#4a4428' } : { flowers: 400 });
      A.sidewalk(c, 0, 152, w, 22, 3); A.curb(c, 0, 172, w);
      A.asphalt(c, 0, 175, w, 46, 5); for (let x = 8; x < w; x += 24) r(c, x, 197, 12, 2, '#e8e0b0');
      A.curb(c, 0, 220, w); A.sidewalk(c, 0, 223, w, 22, 4);
      A.grass(c, 0, 246, w, 98, 202, d >= 3 ? { base: '#6a6a40', dk: '#5a5432', lt: '#7a7a4a', tuft: '#4a4428' } : { flowers: 180 });
      A.dirt(c, 520, 262, 150, 60, 9, '#c8a878'); // playground sand
      A.stonePath(c, 300, 246, 18, 98, 11);
      for (let x = 184; x < 216; x += 8) r(c, x, 152, 8, 22, '#bab2a4'); // our driveway
      if (d >= 1) A.damage(c, 0, 150, w, 100, d, 505);
      if (d >= 2) A.damage(c, 0, 40, w, 110, d - 1, 506);
    },
    build(d) {
      const P = [];
      P.push({ k: 'house', x: 120, y: 36, v: { wall: '#f2e6cc', roof: '#b84a3a', door: '#3a5a8a', seed: 1 }, col: [4, 74, 152, 42] });
      const hc = [['#dfe8f0', '#4a6a9a', '#8a4a3a'], ['#f0dcc8', '#7a4a3a', '#3a6a4a'], ['#e8f0d8', '#4a7a4a', '#7a3a5a'], ['#f4e4e4', '#8a5a6a', '#4a4a7a'], ['#e0dcd0', '#5a5a6a', '#9a6a3a']];
      [310, 430, 560, 690, 820].forEach((x, i) => P.push({ k: 'house2', x, y: 58, v: { wall: hc[i][0], roof: hc[i][1], door: hc[i][2], seed: i + 3 } }));
      [0, 32, 64, 96].forEach(x => P.push({ k: 'hedge', x, y: 136 }));
      [280, 416, 546, 676, 806, 936].forEach(x => P.push({ k: 'bush', x, y: 138 }));
      [100, 380, 640, 900].forEach(x => P.push({ k: 'lamppost', x, y: 120 }));
      [250, 500, 750].forEach(x => P.push({ k: 'pole', x, y: 104 }));
      P.push({ k: 'tree', x: 20, y: 260 }, { k: 'cherry', x: 120, y: 250 }, { k: 'tree', x: 210, y: 280 }, { k: 'cherry', x: 400, y: 270 }, { k: 'tree', x: 470, y: 250 }, { k: 'tree', x: 720, y: 270 }, { k: 'cherry', x: 840, y: 250 }, { k: 'pine', x: 920, y: 280 });
      P.push({ k: 'bench', x: 330, y: 300, id: 'bench_r' }, { k: 'swing', x: 540, y: 270 }, { k: 'slide', x: 610, y: 270 }, { k: 'pond', x: 220, y: 290, id: 'pond_r', nocol: true });
      P.push({ k: 'vending', x: 760, y: 220, id: 'vending_r', v: { col: '#3a8ad8' } }, { k: 'busStop', x: 860, y: 210, id: 'busstop' }, { k: 'trash', x: 300, y: 228 }, { k: 'hydrant', x: 560, y: 160 });
      P.push({ k: 'flowerbed', x: 160, y: 250 }, { k: 'bush', x: 480, y: 320, v: { flowers: '#ffd040' } }, { k: 'rock', x: 680, y: 320, v: { moss: 1 } });
      if (d < 3) { const rg = U.rng(41); for (let i = 0; i < 22; i++) { const x = rg() * 940, y = 252 + rg() * 80; if (x > 290 && x < 330) continue; P.push({ k: 'tallgrass', x, y, nocol: true, v: { flower: rg() < .25 ? U.pick(['#fff', '#ffd040'], rg) : null } }); } }
      if (d >= 2) P.push({ k: 'car', x: 600, y: 184, v: { col: '#5a8a5a', burnt: d >= 3 } }, { k: 'rubble', x: 450, y: 150, v: { seed: 3 } }, { k: 'rubble', x: 700, y: 226, v: { seed: 5 } });
      if (d >= 3) P.push({ k: 'crater', x: 380, y: 186 }, { k: 'carV', x: 160, y: 180, v: { burnt: true } }, { k: 'fire', x: 520, y: 120, when: () => G.story.skyIndex() < 7 }, { k: 'rubbleBig', x: 840, y: 150, v: { seed: 11 } });
      return {
        props: P,
        solids: [[0, 0, 960, 44]],
        spots: [],
        exits: [
          { x: 180, y: 144, w: 40, h: 12, to: 'exterior', sx: 240, sy: 332, dir: 'up' },
          { x: -8, y: 150, w: 10, h: 100, to: 'city', sx: 780, sy: 326, dir: 'left' },
          { x: 956, y: 150, w: 10, h: 100, to: 'schoolyard', sx: 16, sy: 300, dir: 'right' },
        ],
      };
    },
    traffic: [{ axis: 'h', y: 186, dir: 1 }, { axis: 'h', y: 206, dir: -1 }],
    drawFg(ctx, cx, cy) { // sagging power lines between poles (foreground)
      const d = G.world.dmg; ctx.fillStyle = 'rgba(20,18,24,.75)';
      const poles = [-50, 250, 500, 750, 1010];
      for (let i = 0; i < poles.length - 1; i++) for (const off of [0, 4]) {
        const x0 = poles[i] + 8, x1 = poles[i + 1] + 8, y0 = 112 + off;
        if (d >= 3 && i === 1) { for (let x = x0; x < x0 + 60; x += 1) ctx.fillRect(x - cx, y0 + (x - x0) * .9 - cy, 1, 1); continue; }
        for (let x = x0; x < x1; x += 1) { const t = (x - x0) / (x1 - x0); ctx.fillRect(x - cx, Math.round(y0 + Math.sin(t * Math.PI) * 10) - cy, 1, 1); }
      }
    },
  };

  // ======================= SCHOOLYARD =======================
  S.schoolyard = {
    id: 'schoolyard', name: 'Haneul High — yard', w: 640, h: 424, cell: 'A2', outdoor: true, sky: 36, skyline: true, top: 36, petals: true,
    amb: () => G.story.outdoorAmb(), surface: (x, y) => (y > 176 && y < 380 && x > 160 && x < 600) ? 'stone' : 'grass',
    bg(c, d, w, h) {
      A.grass(c, 0, 36, w, h - 36, 301, d >= 3 ? { base: '#6a6a40', dk: '#5a5432', lt: '#7a7a4a', tuft: '#4a4428' } : { flowers: 500 });
      A.concrete(c, 160, 172, 440, 210, 5, '#b8b2a8');
      A.dirt(c, 190, 230, 300, 120, 7, '#c88a5a'); // court
      for (let x = 190; x < 490; x++) { r(c, x, 230, 1, 1, '#fff'); r(c, x, 349, 1, 1, '#fff'); } r(c, 190, 230, 1, 120, '#fff'); r(c, 489, 230, 1, 120, '#fff'); r(c, 339, 230, 1, 120, '#fff');
      A.ell(c, 340, 290, 20, 20, 'rgba(255,255,255,0)'); for (let a = 0; a < 6.28; a += .05) r(c, 340 + Math.cos(a) * 18, 290 + Math.sin(a) * 18, 1, 1, '#fff');
      A.stonePath(c, 0, 290, 160, 22, 12);
      if (d >= 1) A.damage(c, 150, 170, 460, 220, d, 606);
      if (d >= 2) A.damage(c, 0, 40, 160, 380, d - 1, 607);
    },
    build(d) {
      const P = [
        { k: 'schoolBuilding', x: 170, y: 32 },
        { k: 'cherry', x: 20, y: 150 }, { k: 'cherry', x: 80, y: 110 }, { k: 'cherry', x: 560, y: 120 }, { k: 'cherry', x: 600, y: 200 }, { k: 'cherry', x: 30, y: 350 }, { k: 'tree', x: 580, y: 330 }, { k: 'tree', x: 100, y: 360 },
        { k: 'bikeRack', x: 110, y: 200, id: 'bikes' }, { k: 'flagpole', x: 140, y: 120 }, { k: 'hoop', x: 520, y: 260 }, { k: 'hoop', x: 160, y: 260 },
        { k: 'bench', x: 470, y: 380, id: 'bench_s' }, { k: 'bench', x: 210, y: 380 },
        { k: 'vending', x: 492, y: 150, id: 'vending_s' },
        { k: 'bush', x: 600, y: 270, v: { flowers: '#ffffff' } }, { k: 'bush', x: 620, y: 300 }, { k: 'bush', x: 140, y: 170 },
        { k: 'lamppost', x: 156, y: 340 }, { k: 'lamppost', x: 500, y: 330 },
      ];
      for (let i = 0; i < 40; i++) if (i < 0 || i > 1) P.push({ k: 'fenceH', x: i * 16, y: 404 });
      if (d >= 2) P.push({ k: 'rubbleBig', x: 380, y: 160, v: { seed: 21 } }, { k: 'crater', x: 420, y: 250 }, { k: 'rubble', x: 260, y: 200, v: { seed: 8 } });
      if (d >= 2 && f('meiAftermath')) P.push({ k: 'tape', x: 400, y: 214 }, { k: 'tape', x: 448, y: 214 });
      if (d >= 3) P.push({ k: 'fire', x: 520, y: 170, when: () => G.story.skyIndex() < 7 }, { k: 'rubbleBig', x: 200, y: 168, v: { seed: 22 } });
      return {
        props: P,
        solids: [[0, 0, 640, 40]],
        spots: [
          { id: 'meibag', x: 430, y: 236, w: 14, h: 10, when: () => f('meiAftermath') && !f('foundClip') },
        ],
        exits: [
          { x: 306, y: 166, w: 28, h: 12, to: 'school', sx: 56, sy: 166, dir: 'up' },
          { x: -8, y: 270, w: 10, h: 70, to: 'residential', sx: 944, sy: 200, dir: 'left' },
        ],
      };
    },
    drawFlat(ctx, cx, cy) {
      if (G.state.flags.meiAftermath && !G.state.flags.foundClip) { // Mei's bag + star clip on the ground
        const x = 432 - cx, y = 238 - cy; A.r(ctx, x, y, 8, 6, '#e05a6a'); A.r(ctx, x, y, 8, 1, '#f07a8a'); A.r(ctx, x + 10, y + 3, 2, 2, '#ffd040');
      }
    },
  };

  // ======================= SCHOOL INTERIOR (corridor + classroom / shelter) =======================
  S.school = {
    id: 'school', name: 'Haneul High', w: 480, h: 184, cell: 'A2', amb: () => G.story.shelter() ? 'tense' : 'school', surface: 'tile', void: '#0e0b12',
    bgKey: () => G.story.shelter() ? 'sh' : 'n',
    bg(c, d, w, h) {
      A.room(c, w, h, { wallH: 52, paper: '#e8e4d4', pattern: 'panel', base: '#8a9aa8', floor: (c2, x, y, ww, hh) => { A.tiles(c2, x, y, 240, hh, '#d8d4c8', '#c4c0b4', 8); A.wood(c2, 240, y, 240, hh, 61, '#b08a5e', 6); }, gaps: [{ side: 'bottom', x: 40, w: 32 }], gapFloor: '#c4c0b4', seed: 20 });
      // partition wall
      r(c, 234, 0, 10, 104, '#2a2230'); r(c, 236, 0, 6, 104, '#3a3040'); r(c, 234, 150, 10, 34, '#2a2230'); r(c, 236, 150, 6, 34, '#3a3040'); r(c, 233, 104, 12, 2, 'rgba(0,0,0,.3)');
      A.text(c, '2-B', 252, 6, '#6a5a4a');
      if (G.story.shelter()) { A.text(c, 'SHELTER', 120, 6, '#a83a3a'); }
      interiorDmg(c, w, h, Math.max(0, d - 1), 52, 77);
    },
    build(d) {
      const sh = G.story.shelter();
      const P = [
        { k: 'lockers', x: 10, y: 20, id: 'locker' }, { k: 'lockers', x: 60, y: 20 }, { k: 'notice', x: 120, y: 14, id: 'notice' },
        { k: 'iwin', x: 160, y: 10, v: { curtain: '#d8d8d0', noView: false } }, { k: 'iwin', x: 196, y: 10, v: { curtain: '#d8d8d0' } },
        { k: 'blackboard', x: 300, y: 12, id: 'blackboard' }, { k: 'iwin', x: 410, y: 10, v: { curtain: '#d8d8d0' } }, { k: 'iwin', x: 446, y: 10, v: { curtain: '#d8d8d0' } },
        { k: 'tdesk', x: 330, y: 52, id: 'tdesk' },
      ];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) {
        const x = 260 + i * 42, y = 84 + j * 30, mine = i === 1 && j === 1;
        P.push({ k: 'sdesk', x, y, id: mine ? 'mydesk' : null, v: { book: mine || (i + j) % 3 === 0, tip: (i * 3 + j) % 4 === 0 } });
        P.push({ k: 'schair', x: x + 2, y: y + 16 });
      }
      if (sh) {
        P.push({ k: 'mat', x: 20, y: 70, v: { col: '#6a7aa0', blanket: '#4a6ab0' }, id: 'mommat' }, { k: 'mat', x: 44, y: 70, v: { col: '#7a6a90' }, id: 'mymat' }, { k: 'mat', x: 90, y: 74, v: { col: '#6a8a7a', blanket: '#8a6a4a' } }, { k: 'mat', x: 150, y: 120, v: { col: '#8a7a6a', blanket: '#5a5a7a' } }, { k: 'mat', x: 190, y: 74, v: { col: '#6a7aa0' } });
        P.push({ k: 'candle', x: 70, y: 110 }, { k: 'candle', x: 136, y: 96 }, { k: 'candle', x: 210, y: 140 }, { k: 'generator', x: 186, y: 150, id: 'generator' }, { k: 'radio', x: 120, y: 74, id: 'radio' }, { k: 'waterJug', x: 210, y: 56, id: 'jug' }, { k: 'boxes', x: 160, y: 50 });
        if (!f('cartTaken')) P.push({ k: 'cart', x: 90, y: 150, id: 'cart' });
      } else { P.push({ k: 'plant', x: 214, y: 56 }, { k: 'plant', x: 460, y: 160 }); }
      return {
        props: P,
        solids: [[0, 0, 480, 54], [234, 0, 10, 104], [234, 150, 10, 34], [0, 179, 40, 5], [72, 179, 408, 5], [0, 0, 6, 184], [474, 0, 6, 184]],
        exits: [{ x: 40, y: 178, w: 32, h: 8, to: 'schoolyard', sx: 320, sy: 184, dir: 'down' }],
      };
    },
  };

  // ======================= CITY / INTERSECTION =======================
  S.city = {
    id: 'city', name: 'Central Crossing', w: 800, h: 640, cell: 'B2', outdoor: true, sky: 36, skyline: true, top: 36,
    amb: () => G.story.outdoorAmb(), surface: () => 'stone',
    bg(c, d, w, h) {
      A.sidewalk(c, 0, 36, w, h - 36, 33, '#c4bcb0');
      A.asphalt(c, 0, 300, w, 54, 34); A.asphalt(c, 380, 36, 54, h - 36, 35);
      A.curb(c, 0, 298, 380); A.curb(c, 434, 298, 366); A.curb(c, 0, 354, 380); A.curb(c, 434, 354, 366);
      A.curb(c, 378, 36, 262, false); A.curb(c, 434, 36, 262, false); A.curb(c, 378, 356, 284, false); A.curb(c, 434, 356, 284, false);
      for (let x = 0; x < w; x += 24) if (x < 360 || x > 440) r(c, x, 326, 12, 2, '#e8d070');
      for (let y = 36; y < h; y += 24) if (y < 290 || y > 360) r(c, 406, y, 2, 12, '#e8d070');
      // planters / plaza tiles
      A.tiles(c, 470, 400, 300, 200, '#cfc7ba', '#bcb4a6', 10);
      if (d >= 1) A.damage(c, 0, 280, w, 100, d, 707); if (d >= 1) A.damage(c, 360, 36, 100, h, d, 708);
      if (d >= 2) A.damage(c, 0, 36, w, h - 36, d - 1, 709);
    },
    build(d) {
      const P = [
        { k: 'tower', x: 20, y: 120, v: { wall: '#9aa8b8', sign: 'BANK', seed: 1 } }, { k: 'tower', x: 104, y: 108, v: { wall: '#b8a898', seed: 2 } },
        { k: 'shop', x: 200, y: 160, id: 'pharmacy', v: { sign: 'PHARMACY', signBg: '#1a5a3a', awning: '#3a9a5a', seed: 5, open: true, goods: ['#fff', '#e04040', '#4ab0e0'] } },
        { k: 'shop', x: 286, y: 160, v: { sign: 'NOODLES', signBg: '#7a1a1a', awning: '#e0a030', seed: 6, open: true } },
        { k: 'tower', x: 470, y: 110, v: { wall: '#8a98a8', sign: 'DAILY NEWS', seed: 3 } }, { k: 'shop', x: 550, y: 160, v: { sign: 'CAFE', signBg: '#4a3020', awning: '#2a6a8a', seed: 7, open: true, goods: ['#c88a4a', '#fff', '#8a5a3a'] } },
        { k: 'tower', x: 640, y: 116, v: { wall: '#a8a0b8', seed: 4 } }, { k: 'tower', x: 718, y: 100, v: { wall: '#98a8a0', seed: 9 } },
        { k: 'shop', x: 20, y: 470, v: { sign: 'SHOES', signBg: '#2a2a4a', awning: '#8a4ac0', seed: 8, open: true } }, { k: 'shop', x: 110, y: 470, v: { sign: 'PHONE', signBg: '#1a1a1a', awning: '#3a7ae0', seed: 10, open: true } },
        { k: 'tower', x: 200, y: 444, v: { wall: '#b0a8a0', seed: 12, sign: 'CLINIC' } }, { k: 'tower', x: 280, y: 450, v: { wall: '#8aa0b0', seed: 13 } },
        { k: 'trafficLight', x: 364, y: 254, v: { ph: 0 } }, { k: 'trafficLight', x: 440, y: 254, v: { ph: 1 } }, { k: 'trafficLight', x: 364, y: 360, v: { ph: 1 } }, { k: 'trafficLight', x: 440, y: 360, v: { ph: 0 } },
        { k: 'crosswalk', x: 382, y: 268, v: {} }, { k: 'crosswalk', x: 382, y: 356, v: {} }, { k: 'crosswalk', x: 346, y: 302, v: { vert: true }, }, { k: 'crosswalk', x: 436, y: 302, v: { vert: true } },
        { k: 'lamppost', x: 340, y: 230 }, { k: 'lamppost', x: 460, y: 230 }, { k: 'lamppost', x: 180, y: 360 }, { k: 'lamppost', x: 620, y: 360 }, { k: 'lamppost', x: 460, y: 560 },
        { k: 'busStop', x: 220, y: 256, id: 'busstop_c' }, { k: 'bench', x: 520, y: 430 }, { k: 'bench', x: 640, y: 430 }, { k: 'tree', x: 500, y: 470 }, { k: 'tree', x: 700, y: 470 }, { k: 'cherry', x: 600, y: 520 },
        { k: 'trash', x: 320, y: 260 }, { k: 'hydrant', x: 470, y: 270 }, { k: 'manhole', x: 400, y: 380 }, { k: 'vending', x: 270, y: 370, id: 'vending_c', v: { col: '#e08a30' } },
        { k: 'sign', x: 450, y: 80, v: { col: '#2a6a3a' } },
        // north gate to station
        { k: 'fenceTall', x: 384, y: 36, id: 'northgate', v: { sign: true, broken: G.story.northOpen() }, nocol: G.story.northOpen() }, { k: 'fenceTall', x: 404, y: 36, v: { broken: G.story.northOpen() }, nocol: G.story.northOpen() },
        // south barrier
        { k: 'fenceTall', x: 384, y: 604, v: { sign: true } }, { k: 'fenceTall', x: 404, y: 604, v: {} },
      ];
      if (cd() >= 5 && f('dadLost')) P.push({ k: 'car', x: 332, y: 312, id: 'dadcar', v: { col: '#5a6a8a', open: true, burnt: false } });
      if (d >= 2) P.push({ k: 'crater', x: 500, y: 316 }, { k: 'rubbleBig', x: 120, y: 260, v: { seed: 31 } }, { k: 'car', x: 600, y: 310, v: { col: '#d84a4a', burnt: d >= 3 } }, { k: 'bus', x: 150, y: 324, v: { col: '#8a7a5a' } }, { k: 'rubble', x: 560, y: 260, v: { seed: 7 } });
      if (d >= 3) P.push({ k: 'fire', x: 600, y: 300 }, { k: 'fire', x: 150, y: 250 }, { k: 'crater', x: 404, y: 470 }, { k: 'carV', x: 392, y: 420, v: { burnt: true } }, { k: 'rubbleBig', x: 500, y: 380, v: { seed: 33 } });
      return {
        props: P,
        solids: [[0, 0, 800, 40], [0, 0, 380, 150], [434, 0, 366, 150]],
        exits: [
          { x: 796, y: 300, w: 10, h: 56, to: 'residential', sx: 12, sy: 200, dir: 'right' },
          { x: -8, y: 300, w: 10, h: 56, to: 'shops', sx: 700, sy: 200, dir: 'left' },
          { x: 380, y: 40, w: 54, h: 30, to: 'station', sx: 320, sy: 404, dir: 'up' },
        ],
      };
    },
    traffic: [{ axis: 'h', y: 312, dir: 1 }, { axis: 'h', y: 340, dir: -1 }, { axis: 'v', x: 392, dir: 1 }, { axis: 'v', x: 418, dir: -1 }],
  };

  // ======================= MARKET STREET (shops) =======================
  S.shops = {
    id: 'shops', name: 'Market Street', w: 720, h: 304, cell: 'B1', outdoor: true, sky: 36, skyline: true, top: 36,
    amb: () => G.story.outdoorAmb(), surface: () => 'stone',
    bg(c, d, w, h) {
      A.brick(c, 0, 36, w, 30, 41, '#7a5a4a', '#4a3428');
      A.sidewalk(c, 0, 140, w, 40, 42, '#d0c4b0'); A.curb(c, 0, 178, w);
      A.asphalt(c, 0, 181, w, 50, 43, { base: '#555a64' }); for (let x = 8; x < w; x += 24) r(c, x, 205, 12, 2, '#e8e0b0');
      A.curb(c, 0, 230, w); A.sidewalk(c, 0, 233, w, 71, 44, '#c8bca8');
      // alley mouth (dark)
      r(c, 216, 60, 40, 84, '#1a1418'); A.dither(c, 216, 60, 40, 84, '#2a2228', .3, U.rng(3)); A.asphalt(c, 220, 100, 32, 44, 9, { base: '#2a2a30' });
      if (d >= 1) A.damage(c, 0, 140, w, 160, d, 808);
    },
    build(d) {
      const P = [
        { k: 'shop', x: 40, y: 60, id: 'bakery', v: { sign: 'BAKERY', signBg: '#6a3a1a', awning: '#e0a040', seed: 21, open: true, goods: ['#e8a858', '#c8883a', '#f0d080'] } },
        { k: 'shop', x: 132, y: 60, v: { sign: 'MART 24', signBg: '#1a4a8a', awning: '#3a8ad8', seed: 22, open: true, goods: ['#e05a4a', '#4a8ae0', '#f0c040'] } },
        { k: 'shop', x: 260, y: 60, id: 'florist', v: { sign: 'FLOWERS', signBg: '#3a6a3a', awning: '#ff8ab0', seed: 23, open: true, goods: ['#ff8ab0', '#fff', '#ffd040'] } },
        { k: 'shop', x: 350, y: 60, id: 'arcade', v: { sign: 'ARCADE', signBg: '#2a1a4a', awning: '#b04ae0', seed: 24, signCol: '#ff8ae0', open: true } },
        { k: 'shop', x: 440, y: 60, id: 'books', v: { sign: 'BOOKS', signBg: '#4a3a2a', awning: '#6a8a4a', seed: 25, open: true, brick: '#8a5a48' } },
        { k: 'shop', x: 530, y: 60, v: { sign: 'TOYS', signBg: '#e05a4a', awning: '#ffd040', seed: 26, open: true } },
        { k: 'shop', x: 620, y: 60, v: { sign: 'LAUNDRY', signBg: '#4a6a8a', awning: '#8ac0e0', seed: 27, open: true } },
        { k: 'lamppost', x: 20, y: 228 }, { k: 'lamppost', x: 300, y: 228 }, { k: 'lamppost', x: 600, y: 228 },
        { k: 'tree', x: 100, y: 240 }, { k: 'cherry', x: 400, y: 240 }, { k: 'tree', x: 660, y: 240 },
        { k: 'bench', x: 180, y: 270 }, { k: 'bench', x: 480, y: 270 }, { k: 'trash', x: 240, y: 236 }, { k: 'vending', x: 560, y: 236, id: 'vending_m', v: { col: '#2a9a5a' } },
        { k: 'fenceTall', x: 0, y: 180, v: { sign: true } }, { k: 'fenceTall', x: 0, y: 206, v: {} },
        { k: 'flowerbed', x: 270, y: 146, v: { cols: ['#ff8ab0', '#fff', '#ffd040'] } },
      ];
      if (d >= 2) P.push({ k: 'car', x: 420, y: 190, v: { col: '#d8d0c0', burnt: d >= 3 } }, { k: 'rubble', x: 330, y: 150, v: { seed: 12 } }, { k: 'crater', x: 120, y: 190 });
      if (d >= 3) P.push({ k: 'fire', x: 560, y: 150 }, { k: 'rubbleBig', x: 600, y: 140, v: { seed: 41 } });
      return {
        props: P,
        solids: [[0, 0, 720, 66], [0, 66, 216, 76], [256, 66, 464, 76]],
        exits: [
          { x: 216, y: 136, w: 40, h: 10, to: 'alley', sx: 80, sy: 404, dir: 'up' },
          { x: 160, y: 136, w: 24, h: 10, to: 'store', sx: 112, sy: 150, dir: 'up' },
          { x: 716, y: 180, w: 10, h: 54, to: 'city', sx: 14, sy: 326, dir: 'right' },
        ],
      };
    },
    traffic: [{ axis: 'h', y: 192, dir: 1 }, { axis: 'h', y: 216, dir: -1 }],
  };

  S.store = {
    id: 'store', name: 'Mart 24', w: 224, h: 168, cell: 'B1', amb: 'indoor', surface: 'tile', void: '#0e0b12',
    bg(c, d, w, h) { A.room(c, w, h, { wallH: 40, paper: '#e8eef0', pattern: 'stripe', base: '#3a8ad8', floor: (c2, x, y, ww, hh) => A.tiles(c2, x, y, ww, hh, '#f0f0ec', '#dcdcd4', 8), gaps: [{ side: 'bottom', x: 100, w: 24 }], gapFloor: '#dcdcd4', seed: 30 }); interiorDmg(c, w, h, d, 40, 88); },
    build(d) {
      const empty = cd() >= 4 ? (cd() >= 6 ? .92 : .55) : 0;
      return {
        props: [
          { k: 'fridgeCase', x: 10, y: 12, id: 'fridgecase', v: { empty: cd() >= 5, dead: cd() >= 6 } }, { k: 'fridgeCase', x: 44, y: 12, v: { empty: cd() >= 5, dead: cd() >= 6 } },
          { k: 'iwin', x: 100, y: 8, v: { curtain: '#3a8ad8' } }, { k: 'boxes', x: 196, y: 30, id: 'backroom' },
          { k: 'shelf', x: 20, y: 66, id: 'shelf1', v: { seed: 1, empty } }, { k: 'shelf', x: 60, y: 66, v: { seed: 2, empty } },
          { k: 'shelf', x: 20, y: 104, id: 'shelf2', v: { seed: 3, empty } }, { k: 'shelf', x: 60, y: 104, v: { seed: 4, empty } },
          { k: 'register', x: 150, y: 96, id: 'register' },
          { k: 'plant', x: 200, y: 140 },
        ],
        solids: [[0, 0, 224, 42], [0, 0, 6, 168], [218, 0, 6, 168], [0, 163, 100, 5], [124, 163, 100, 5]],
        exits: [{ x: 100, y: 162, w: 24, h: 8, to: 'shops', sx: 172, sy: 152, dir: 'down' }],
      };
    },
  };

  // ======================= ALLEY =======================
  S.alley = {
    id: 'alley', name: 'Back alley', w: 160, h: 424, cell: 'B1', outdoor: true, sky: 0, top: 30, amb: 'alley', surface: () => 'stone', ambMul: [.62, .6, .7],
    bgKey: () => (G.state.meadow.gone ? 'g' : '') + (G.story.doorVisible() ? 'd' : ''),
    bg(c, d, w, h) {
      A.asphalt(c, 24, 0, 112, h, 51, { base: '#3a3a42' });
      // side walls (2.5D: top caps + faces)
      A.brick(c, 0, 0, 24, h, 52, '#6a3a34', '#3a2220'); r(c, 0, 0, 6, h, '#1e1416'); r(c, 22, 0, 2, h, 'rgba(0,0,0,.4)');
      A.brick(c, 136, 0, 24, h, 53, '#5a3a3a', '#2e1e1e'); r(c, 154, 0, 6, h, '#1e1416'); r(c, 136, 0, 2, h, 'rgba(0,0,0,.4)');
      // back wall (where the door may be)
      A.brick(c, 24, 0, 112, 40, 54, '#6a3a34', '#3a2220'); r(c, 24, 38, 112, 3, 'rgba(0,0,0,.4)');
      if (G.state.meadow.gone) { r(c, 68, 14, 24, 26, '#7a443c'); A.dither(c, 68, 14, 24, 26, '#5a302a', .2, U.rng(8)); } // patched brick where it was
      for (let y = 60; y < h; y += 50) A.ell(c, 60 + (y % 3) * 20, y, 10, 3, 'rgba(60,70,90,.4)');
      A.damage(c, 24, 40, 112, h - 40, Math.max(1, d), 909);
    },
    build() {
      return {
        props: [
          { k: 'pipe', x: 18, y: 60 }, { k: 'pipe', x: 136, y: 200 }, { k: 'ac', x: 4, y: 140 }, { k: 'ac', x: 140, y: 90 }, { k: 'ac', x: 140, y: 300 },
          { k: 'dumpster', x: 28, y: 220, id: 'dumpster' }, { k: 'bags', x: 110, y: 260 }, { k: 'bags', x: 30, y: 330 }, { k: 'trash', x: 120, y: 150 },
          { k: 'puddle', x: 70, y: 180 }, { k: 'puddle', x: 50, y: 360 }, { k: 'boxes', x: 108, y: 70 },
          { k: 'mdoor', x: 60, y: 0, id: 'mdoor', when: () => G.story.doorVisible(), v: { open: false } },
        ],
        solids: [[0, 0, 26, 424], [134, 0, 26, 424], [0, 0, 160, 42]],
        exits: [{ x: 26, y: 418, w: 108, h: 10, to: 'shops', sx: 236, sy: 152, dir: 'down' }],
      };
    },
    lights: [{ x: 120, y: 110, r: 50, col: '#c8d8ff', a: .7, flicker: .4, always: true, bloom: 6, bx: 132, by: 100 }],
    drawFg(ctx, cx, cy) { // fire escape silhouette + hanging cable
      ctx.fillStyle = '#141014'; for (let y = 120; y < 200; y += 6) ctx.fillRect(118 - cx, y - cy, 18, 1); ctx.fillRect(118 - cx, 118 - cy, 1, 84); ctx.fillRect(135 - cx, 118 - cy, 1, 84);
      A.r(ctx, 130 - cx, 98 - cy, 6, 3, '#3a3a40'); A.r(ctx, 131 - cx, 101 - cy, 4, 1, (Math.random() < .9) ? '#e8f0ff' : '#3a3a40');
    },
  };

  // ======================= MEADOW =======================
  S.meadow = {
    id: 'meadow', name: '', w: 640, h: 520, outdoor: true, meadow: true, sky: 90, top: 96, amb: 'meadow', surface: () => 'grass', cell: null,
    bg(c, d, w, h) {
      A.grass(c, 0, 90, w, h - 90, 909, { base: '#62b84e', dk: '#4fa040', lt: '#86d468', tuft: '#3f8a36', flowers: 150, fcols: ['#ffffff', '#ffe066', '#ff9ec7', '#b6a6ff', '#ffb070', '#9ad8ff'] });
      // gentle hill light
      A.ell(c, 320, 200, 170, 70, 'rgba(255,255,200,.12)');
      // distant hills on horizon
      A.ell(c, 120, 100, 160, 22, '#7ac86a'); A.ell(c, 520, 98, 180, 20, '#86d070'); A.ell(c, 330, 96, 140, 14, '#94da7a');
      r(c, 0, 90, w, 6, '#9ade80');
      A.dirt(c, 304, 226, 32, 6, 4, '#8a6a42');
    },
    build() {
      const P = [
        { k: 'bigtree', x: 272, y: 120, id: 'bigtree' },
        { k: 'mdoor', x: 300, y: 440, id: 'mdoor_exit', v: { meadow: true, open: false }, base: 494 },
        { k: 'grave', x: 308, y: 222, id: 'grave', v: { state: G.story.graveState() }, nocol: !G.state.meadow.buried },
        { k: 'pond', x: 470, y: 290, id: 'pond_m', col: [4, 6, 72, 30] },
        { k: 'reeds', x: 468, y: 300 }, { k: 'reeds', x: 540, y: 296 }, { k: 'reeds', x: 520, y: 318 },
        { k: 'butterflyBush', x: 120, y: 260, id: 'berries' }, { k: 'butterflyBush', x: 420, y: 180 }, { k: 'bush', x: 200, y: 360, v: { flowers: '#ff9ac0' } }, { k: 'bush', x: 560, y: 420, v: { flowers: '#ffffff' } },
        { k: 'cherry', x: 60, y: 140 }, { k: 'tree', x: 560, y: 130 }, { k: 'cherry', x: 600, y: 360 }, { k: 'tree', x: 20, y: 380 },
        { k: 'rock', x: 380, y: 400, v: { moss: 1 } }, { k: 'rock', x: 170, y: 200, v: { moss: 1 } },
        { k: 'flowerbed', x: 150, y: 430, id: 'flowers_m', v: { cols: ['#ffffff', '#ffd040', '#ff9ac0', '#b07aff'] }, nocol: true },
      ];
      const rng = U.rng(77);
      for (let i = 0; i < 70; i++) { const x = rng() * 620, y = 110 + rng() * 400; if (Math.abs(x - 310) < 40 && y > 200 && y < 250) continue; if (Math.abs(x - 320) < 30 && y > 420) continue; P.push({ k: 'tallgrass', x, y, nocol: true, v: { col: U.pick(['#5aa84a', '#6ab858', '#4a9a40'], rng), flower: rng() < .3 ? U.pick(['#fff', '#ffd040', '#ff9ac0', '#b6a6ff'], rng) : null } }); }
      return {
        props: P,
        solids: [[0, 0, 640, 104]],
        exits: [],
      };
    },
    lights: [{ x: 320, y: 150, r: 240, col: '#fff8d8', a: .35, always: true }],
  };

  // ======================= STATION =======================
  S.station = {
    id: 'station', name: 'North Line Station', w: 640, h: 424, cell: 'C1', outdoor: true, sky: 36, top: 36, skyline: true,
    amb: () => G.story.skyIndex() >= 7 ? 'void' : 'ruin', surface: (x, y) => y < 92 ? 'rubble' : 'stone',
    bg(c, d, w, h) {
      // tracks
      A.dirt(c, 0, 36, w, 60, 61, '#4a4038');
      for (let x = 0; x < w; x += 32) c.drawImage(A.cached('rails', 32, 20, (cc) => G.P.rails.draw(cc, 32, 20)), x, 66);
      // platform
      A.concrete(c, 0, 96, w, 76, 62, '#9a948a'); for (let x = 0; x < w; x += 32) c.drawImage(A.cached('pedge', 32, 8, (cc) => G.P.platformEdge.draw(cc)), x, 92);
      // forecourt
      A.concrete(c, 0, 290, w, h - 290, 63, '#8a8680'); A.stonePath(c, 300, 290, 40, h - 290, 64, '#a8a094');
      A.grass(c, 0, 172, 210, 118, 65, { base: '#5a6a40', dk: '#4a5a34', lt: '#6a7a4a', tuft: '#3a4a28' });
      A.grass(c, 430, 172, 210, 118, 66, { base: '#5a6a40', dk: '#4a5a34', lt: '#6a7a4a', tuft: '#3a4a28' });
      A.damage(c, 0, 96, w, h - 96, Math.max(2, d), 1010);
    },
    build(d) {
      return {
        props: [
          { k: 'stationBuilding', x: 210, y: 172 },
          { k: 'carriage', x: 120, y: 40, v: { col: '#5a2a2a' }, col: [0, 26, 104, 22] }, { k: 'carriage', x: 226, y: 40, id: 'board', v: { col: '#5a2a2a', doorOpen: true }, col: [0, 26, 104, 22], ib: [40, 30, 24, 22] }, { k: 'loco', x: 332, y: 36, col: [0, 30, 112, 22] },
          { k: 'bench', x: 60, y: 120 }, { k: 'bench', x: 520, y: 120, id: 'bench_st' }, { k: 'lamppost', x: 160, y: 100 }, { k: 'lamppost', x: 480, y: 100 },
          { k: 'sign', x: 300, y: 104, id: 'timetable', v: { col: '#1a3a2a' } }, { k: 'turnstile', x: 290, y: 150 }, { k: 'turnstile', x: 336, y: 150 },
          { k: 'pine', x: 30, y: 200 }, { k: 'pine', x: 140, y: 210, v: {} }, { k: 'tree', x: 520, y: 200, v: { burnt: true } }, { k: 'pine', x: 600, y: 220 },
          { k: 'vending', x: 160, y: 300, id: 'vending_st', v: { col: '#8a3a3a' } }, { k: 'rubble', x: 450, y: 320, v: { seed: 51 } }, { k: 'car', x: 520, y: 360, v: { burnt: true } }, { k: 'rubbleBig', x: 40, y: 330, v: { seed: 52 } },
          { k: 'lamppost', x: 250, y: 330 }, { k: 'lamppost', x: 380, y: 330 },
        ],
        solids: [[0, 0, 640, 92], [0, 172, 210, 118], [430, 172, 210, 118]],
        spots: [{ id: 'arch', x: 302, y: 282, w: 36, h: 12 }, { id: 'arch_back', x: 302, y: 160, w: 36, h: 12 }],
        exits: [{ x: 290, y: 418, w: 60, h: 10, to: 'city', sx: 407, sy: 80, dir: 'down' }],
      };
    },
    lights: [{ x: 162, y: 108, r: 40, col: '#d8e0ff', a: .7, flicker: .5, always: true, bloom: 6, bx: 167, by: 108 }],
  };
  return S;
})();
