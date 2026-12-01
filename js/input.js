// Keyboard + touch (virtual joystick and buttons). Edge-triggered actions via pressed().
G.input = (() => {
  const keys = new Set(), edges = new Set();
  let joy = { x: 0, y: 0, id: null, cx: 0, cy: 0 }, touchRun = false, holdE = false, isTouch = false;
  const map = {
    KeyE: 'interact', Enter: 'interact', Space: 'interact', KeyI: 'inv', KeyJ: 'journal', KeyF: 'phone', Escape: 'pause', KeyP: 'pause',
    Tab: 'cycle', KeyQ: 'cyclePrev', KeyW: 'n_up', ArrowUp: 'n_up', KeyS: 'n_down', ArrowDown: 'n_down', KeyA: 'n_left', ArrowLeft: 'n_left', KeyD: 'n_right', ArrowRight: 'n_right',
  };
  window.addEventListener('keydown', e => {
    if (e.target && (e.target.tagName === 'INPUT' && e.target.type === 'text')) { if (e.code === 'Escape') e.target.blur(); return; }
    G.audio.init();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) e.preventDefault();
    if (!keys.has(e.code) && map[e.code]) edges.add(e.code === 'Tab' && e.shiftKey ? 'cyclePrev' : map[e.code]);
    keys.add(e.code);
  });
  window.addEventListener('keyup', e => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());

  function setupPointer() {
    const cv = G.R.cv;
    const toView = e => { const r = G.R.rect; return [(e.clientX - r.x) / r.w * PXK.W, (e.clientY - r.y) / r.h * PXK.H]; };
    cv.addEventListener('pointermove', e => { if (!G.state || !G.world.view) return; const [x, y] = toView(e); G.world.hover = G.world.hitTest(x, y); cv.style.cursor = G.world.hover ? 'pointer' : 'default'; });
    cv.addEventListener('pointerleave', () => { if (G.world) G.world.hover = null; });
    cv.addEventListener('pointerdown', e => {
      G.audio.init(); if (!G.state || !G.world.view) return;
      if (G.dlg.active) { edges.add('interact'); return; }
      if ((G.story.sleeping || G.story.awaitGetUp)) { edges.add('interact'); return; }
      if (!G.ui.canMove()) return;
      const [x, y] = toView(e); const o = G.world.hitTest(x, y);
      if (o) { G.world.hover = o; G.world.focus = o; G.world.activate(o); }
    });
  }
  function setupTouch() {
    const j = G.U.el('joy'), knob = G.U.el('joy-knob');
    const start = e => {
      G.audio.init();
      const t = e.changedTouches[0]; joy.id = t.identifier;
      const r = j.getBoundingClientRect(); joy.cx = r.left + r.width / 2; joy.cy = r.top + r.height / 2; move(e); e.preventDefault();
    };
    const move = e => {
      for (const t of e.changedTouches) if (t.identifier === joy.id) {
        const R = j.getBoundingClientRect().width / 2;
        let dx = t.clientX - joy.cx, dy = t.clientY - joy.cy; const d = Math.hypot(dx, dy);
        if (d > R) { dx = dx / d * R; dy = dy / d * R; }
        joy.x = dx / R; joy.y = dy / R;
        knob.style.transform = `translate(${dx}px,${dy}px)`;
      }
      e.preventDefault();
    };
    const end = e => { for (const t of e.changedTouches) if (t.identifier === joy.id) { joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; } };
    j.addEventListener('touchstart', start, { passive: false }); j.addEventListener('touchmove', move, { passive: false });
    j.addEventListener('touchend', end); j.addEventListener('touchcancel', end);
    const btn = (id, act, onDown, onUp) => {
      const b = G.U.el(id);
      b.addEventListener('touchstart', e => { G.audio.init(); e.preventDefault(); b.classList.add('on'); if (act) edges.add(act); onDown && onDown(); }, { passive: false });
      b.addEventListener('touchend', e => { e.preventDefault(); b.classList.remove('on'); onUp && onUp(); }, { passive: false });
      b.addEventListener('mousedown', e => { G.audio.init(); if (act) edges.add(act); onDown && onDown(); });
      b.addEventListener('mouseup', () => onUp && onUp());
    };
    btn('tb-e', 'interact', () => holdE = true, () => holdE = false);
    btn('tb-phone', 'phone'); btn('tb-inv', 'inv'); btn('tb-jr', 'journal'); btn('tb-pause', 'pause');
  }
  function detectTouch() {
    isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    window.addEventListener('touchstart', () => { if (!isTouch) { isTouch = true; G.ui && G.ui.layout(); } }, { once: true, passive: true });
    window.addEventListener('keydown', () => { if (isTouch && !matchMedia('(pointer:coarse)').matches) { isTouch = false; G.ui && G.ui.layout(); } }, { once: true });
  }
  return {
    init() { setupTouch(); setupPointer(); detectTouch(); },
    get touch() { return isTouch; },
    axis() {
      let x = 0, y = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
      if (joy.id !== null && Math.hypot(joy.x, joy.y) > 0.18) { x = joy.x; y = joy.y; }
      const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
      return { x, y };
    },
    get run() { return keys.has('ShiftLeft') || keys.has('ShiftRight') || touchRun; },
    get holding() { return keys.has('KeyE') || keys.has('Space') || keys.has('Enter') || holdE; },
    pressed(a) { if (edges.has(a)) { edges.delete(a); return true; } return false; },
    push(a) { edges.add(a); },
    clear() { edges.clear(); },
  };
})();
