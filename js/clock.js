// In-game clock: 24 real minutes per day, independent of the bombing countdown.
G.clock = (() => {
  const C = { paused: 0 };
  const s = () => G.state;
  C.update = function (dt) {
    if (this.paused > 0 || !s()) return 0;
    const dm = dt * G.cfg.gameMinPerSec;
    const before = s().t;
    s().t += dm;
    if (Math.floor(before / 1440) !== Math.floor(s().t / 1440)) G.story.onMidnight();
    return dm;
  };
  C.day = () => Math.floor(s().t / 1440) + 1;
  C.minOfDay = () => s().t % 1440;
  C.hour = () => Math.floor(C.minOfDay() / 60);
  C.minute = () => Math.floor(C.minOfDay() % 60);
  C.hourF = () => C.minOfDay() / 60;
  C.str = () => G.U.fmtTime(C.minOfDay());
  // advance clock by game minutes (time skips). Countdown is advanced in parallel and may fire bombings.
  C.skip = function (mins, o = {}) {
    let left = mins;
    while (left > 0) {
      const stepM = Math.min(left, 5);
      const before = s().t; s().t += stepM; left -= stepM;
      if (Math.floor(before / 1440) !== Math.floor(s().t / 1440)) G.story.onMidnight();
      G.countdown.advance(stepM, { silent: o.silent !== false });
    }
  };
  // jump to a specific time on the next (or same) day
  C.skipTo = function (hour, o = {}) {
    const cur = C.minOfDay(); let target = hour * 60 - cur; if (target <= 0 || o.nextDay) target += 1440;
    C.skip(target, o);
  };
  C.setDayTime = function (day, hour) { s().t = (day - 1) * 1440 + hour * 60; };
  return C;
})();
