// Central configuration: timing, countdown schedule, sky progression, story beats, map grid.
window.G = window.G || {};

G.cfg = {
  tile: 16,
  // 24 real minutes == 1 in-game day (1440 game minutes) -> 1 game minute per real second.
  dayRealMinutes: 24,
  get gameMinPerSec() { return 1440 / (this.dayRealMinutes * 60); },
  startMinute: 8 * 60,
  walkSpeed: 50,
  runSpeed: 90,
  autosaveSec: 30,
  passOutHour: 2, // she collapses from exhaustion at 02:00 if still awake

  countdown: {
    initial: 300,      // 5 hours
    earlyStep: 30,     // -30 min per day ...
    earlyFloor: 30,    // ... until 30 min
    lateStep: 5,       // then -5 min per day
    min: 5,
    // After mother's death: random intervals (game minutes), weighted buckets
    random: [
      { w: 3, min: 0.2, max: 1.5 },   // seconds
      { w: 4, min: 4, max: 60 },
      { w: 3, min: 60, max: 280 },    // hours
    ],
  },
  // interval (game minutes) for a given number of days since the hijack
  countdownFor(daysSince) {
    const c = this.countdown;
    const early = c.initial - c.earlyStep * daysSince;
    if (early >= c.earlyFloor) return early;
    const stepsPast = daysSince - (c.initial - c.earlyFloor) / c.earlyStep;
    return Math.max(c.min, c.earlyFloor - c.lateStep * stepsPast);
  },

  meadowDurationMin: 1440, // door stays for one in-game day

  // Sky palettes. day/night top+horizon, ambient multipliers for lighting.
  sky: {
    blue:     { top: '#5fb4ea', hor: '#c9ecff', nTop: '#0a1430', nHor: '#25335c', amb: [255, 252, 246], nAmb: [70, 86, 140], sun: '#fff6d8', cloud: '#ffffff' },
    orange:   { top: '#e9883e', hor: '#ffd29a', nTop: '#2a1420', nHor: '#5a2a24', amb: [255, 214, 170], nAmb: [96, 66, 72], sun: '#ffd08a', cloud: '#ffd7b0' },
    yellow:   { top: '#d6b33c', hor: '#fff1a4', nTop: '#2a2414', nHor: '#56461e', amb: [252, 236, 160], nAmb: [92, 84, 60], sun: '#fff0a0', cloud: '#f6eab8' },
    orange2:  { top: '#d0612c', hor: '#f4a860', nTop: '#260e10', nHor: '#4c1e18', amb: [244, 180, 130], nAmb: [86, 52, 50], sun: '#ffb070', cloud: '#e8a880' },
    red:      { top: '#b42a22', hor: '#e8664a', nTop: '#1e0608', nHor: '#3c0e0c', amb: [232, 140, 120], nAmb: [74, 34, 36], sun: '#ff7a5a', cloud: '#c86858' },
    blood:    { top: '#7a0c12', hor: '#b52a24', nTop: '#140204', nHor: '#2c0608', amb: [200, 100, 96], nAmb: [58, 24, 28], sun: '#e04a3a', cloud: '#8e3a36' },
    maroon:   { top: '#3e0a12', hor: '#6a1a1e', nTop: '#0c0204', nHor: '#1c0608', amb: [156, 92, 96], nAmb: [46, 26, 32], sun: '#a03a34', cloud: '#5a2a2c' },
    black:    { top: '#050405', hor: '#120a0b', nTop: '#030203', nHor: '#0a0607', amb: [112, 92, 98], nAmb: [52, 40, 48], sun: '#3a2a2a', cloud: '#1a1414' },
    meadow:   { top: '#3d9ef0', hor: '#d8f4ff', nTop: '#3d9ef0', nHor: '#d8f4ff', amb: [255, 252, 238], nAmb: [255, 252, 238], sun: '#fffbe0', cloud: '#ffffff' },
  },
  // sky stage for a story stage (see G.story.skyStage())
  skyOrder: ['blue', 'orange', 'yellow', 'orange2', 'red', 'blood', 'maroon', 'black'],

  // Story days (chapterDay). Change these to retime the chapter.
  story: {
    hijackDay: 3,
    sisterDay: 4,
    fatherDay: 5,
    motherDay: 6,
    escapeDay: 7,
    blackAfterMeadowMin: 120, // maroon -> black this long after leaving meadow
  },

  // Bombing grid (3x3). Scenes that belong to a cell receive its damage.
  grid: [
    { id: 'A1', name: 'HILLSIDE HOMES', scenes: ['exterior', 'residential', 'bedroom', 'home', 'bathroom', 'parents', 'mei'] },
    { id: 'A2', name: 'HANEUL HIGH', scenes: ['schoolyard', 'school'] },
    { id: 'A3', name: 'RIVERSIDE', scenes: [] },
    { id: 'B1', name: 'MARKET ST.', scenes: ['shops', 'store', 'alley'] },
    { id: 'B2', name: 'CENTRAL X', scenes: ['city'] },
    { id: 'B3', name: 'OLD BRIDGE', scenes: ['bridge'] },
    { id: 'C1', name: 'NORTH LINE', scenes: ['station'] },
    { id: 'C2', name: 'WORKS', scenes: [] },
    { id: 'C3', name: 'HARBOR', scenes: [] },
  ],
  // minimum damage per cell for each chapterDay (story-guaranteed decay)
  minDamage: {
    1: {}, 2: {}, 3: {},
    4: { A2: 2, B2: 1, C2: 2, C3: 2 },
    5: { A1: 1, A2: 2, B1: 1, B2: 2, C2: 3, C3: 3, A3: 2 },
    6: { A1: 3, A2: 3, B1: 2, B2: 3, C1: 1, C2: 4, C3: 4, A3: 3, B3: 3 },
    7: { A1: 3, A2: 3, B1: 3, B2: 4, C1: 2, C2: 4, C3: 4, A3: 4, B3: 4 },
  },
};
