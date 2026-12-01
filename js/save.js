// Persistent saves (localStorage). Holds the whole game state incl. meadow deadline/access.
G.save = (() => {
  const KEY = 'haneul_ch1_save_v1', SKEY = 'haneul_ch1_settings_v1', CKEY = 'haneul_ch1_checkpoint_v1';
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } },
  };
  function fresh() {
    return {
      v: 1,
      t: G.cfg.startMinute,      // game minutes since Day 1 00:00
      chapterDay: 1,
      flags: {},
      quests: {},                // id -> {steps:{}, state:'active'|'done'|'failed', started}
      questOrder: [],
      inv: ['phone', 'journal'],
      money: 12000,
      scene: 'bedroom', px: 40, py: 60, dir: 'down',
      outfit: 'pajama',
      pose: 'sleep',
      hunger: 100, thirst: 100, battery: 86,
      cd: { active: false, remaining: 0, interval: 0, possible: [], target: null, hits: [], count: 0, random: false },
      damage: { A1: 0, A2: 0, A3: 0, B1: 0, B2: 0, B3: 0, C1: 0, C2: 0, C3: 0 },
      msgs: { threads: {}, unread: {}, pending: {} },
      chat: [],
      ypt: { studyToday: 0, running: false, total: 0, tab: 'timer', hijacked: false },
      social: { liked: {} },
      meadow: { open: false, deadline: null, inside: false, exited: false, gone: false, buried: false },
      followers: [],
      diary: [],
      deaths: {},
      ending: null,
      stats: { steps: 0, bombs: 0 },
    };
  }
  function write(state, key = KEY) {
    if (!state || state.ending) return false;
    return ls.set(key, JSON.stringify(state));
  }
  function load(key = KEY) {
    const s = ls.get(key); if (!s) return null;
    try { const o = JSON.parse(s); return Object.assign(fresh(), o); } catch (e) { return null; }
  }
  const settingsDefault = { master: 80, music: 60, sfx: 80 };
  return {
    fresh, write, load,
    has: () => !!ls.get(KEY),
    clear: () => { ls.del(KEY); ls.del(CKEY); },
    checkpoint: s => write(s, CKEY),
    safe: s => write(s, 'haneul_ch1_safe_v1'),
    loadSafe: () => load('haneul_ch1_safe_v1'),
    loadCheckpoint: () => load(CKEY),
    hasCheckpoint: () => !!ls.get(CKEY),
    settings() { try { return Object.assign({}, settingsDefault, JSON.parse(ls.get(SKEY) || '{}')); } catch (e) { return { ...settingsDefault }; } },
    saveSettings: s => ls.set(SKEY, JSON.stringify(s)),
  };
})();
