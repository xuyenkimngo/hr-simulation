/* Âm thanh tổng hợp bằng WebAudio. */
(function () {
  const HR = window.HR;
  let ctx = null, muted = false;
  const SOUNDS = {
    click: [[520, 0.05]], ok: [[523, 0.09], [659, 0.09], [784, 0.16]], bad: [[220, 0.14], [165, 0.22]],
    new: [[880, 0.08], [1175, 0.12]], done: [[523, 0.08], [659, 0.08], [784, 0.08], [1047, 0.24]],
  };
  function play(name) {
    if (muted) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    ctx = ctx || new Ctx();
    if (ctx.state === 'suspended') ctx.resume();
    let t = ctx.currentTime;
    for (const [freq, dur] of SOUNDS[name]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + dur);
      t += dur * 0.85;
    }
  }
  HR.audio = { play, toggle: () => (muted = !muted) };
})();
