/* Luật chơi: đồng hồ, trạng thái công việc, điểm số. Không đụng DOM/3D nên test được bằng node. */
(function (root) {
  const HR = (root.HR = root.HR || {});
  const { TASKS, SIZES, DAY_START, DAY_END } = HR.tasks;
  const clamp = (v) => Math.max(0, Math.min(100, v));

  function create(emit) {
    const s = {
      clock: DAY_START, score: 0, morale: 70, energy: 100, over: false, tracked: null, coffeeAt: -999,
      tasks: TASKS.map((def) => ({ def, status: 'locked', step: 0, results: [] })),
    };
    const open = () => s.tasks.filter((t) => t.status === 'open').sort((a, b) => a.def.due - b.def.due);
    const current = (t) => t.def.steps[t.step];

    function refresh() {
      for (const t of s.tasks) {
        if (t.status === 'locked' && s.clock >= t.def.open) {
          t.status = 'open';
          emit('open', t);
        }
        if (t.status === 'open' && s.clock >= t.def.due) {
          t.status = 'missed';
          s.morale = clamp(s.morale - 6);
          emit('missed', t);
        }
      }
      if (!s.tracked || s.tracked.status !== 'open') s.tracked = open()[0] || null;
      if (!s.over && (s.clock >= DAY_END || s.tasks.every((t) => t.status === 'done' || t.status === 'missed'))) {
        s.over = true;
        emit('end');
      }
    }

    function advance(minutes) {
      if (s.over) return;
      s.clock = Math.min(DAY_END, s.clock + minutes);
      s.energy = clamp(s.energy - minutes * 0.17);
      refresh();
    }

    /* Hoàn thành bước hiện tại với điểm 0..1 (null = bước không chấm điểm). */
    function completeStep(t, result) {
      if (t.status !== 'open') return;
      const step = current(t);
      if (result !== null) t.results.push(result);
      if (step.energy) s.energy = clamp(s.energy + step.energy);
      if (step.morale) s.morale = clamp(s.morale + step.morale);
      t.step++;
      if (t.step < t.def.steps.length) return emit('step', t);

      const quality = t.results.length ? t.results.reduce((a, b) => a + b, 0) / t.results.length : 1;
      const size = SIZES[t.def.size];
      const points = Math.round(size.points * (0.3 + 0.7 * quality));
      t.status = 'done';
      t.quality = quality;
      s.score += points;
      s.morale = clamp(s.morale + Math.round((quality - 0.6) * 10) + 1);
      emit('done', t, points);
      advance(size.minutes);
    }

    function coffee() {
      if (s.clock - s.coffeeAt < 45) return false;
      s.coffeeAt = s.clock;
      s.energy = clamp(s.energy + 35);
      advance(5);
      return true;
    }

    function skip() {
      if (open().length) return false;
      const next = s.tasks.filter((t) => t.status === 'locked').map((t) => t.def.open).sort((a, b) => a - b)[0];
      if (next === undefined) return false;
      advance(next - s.clock);
      return true;
    }

    function summary() {
      const done = s.tasks.filter((t) => t.status === 'done');
      const max = TASKS.reduce((a, t) => a + SIZES[t.size].points, 0);
      const ratio = (s.score / max) * 0.8 + (s.morale / 100) * 0.2;
      const grade = ratio >= 0.85 ? 'S' : ratio >= 0.7 ? 'A' : ratio >= 0.5 ? 'B' : ratio >= 0.3 ? 'C' : 'D';
      return { done: done.length, total: TASKS.length, score: s.score, max, morale: s.morale, grade };
    }

    return { state: s, open, current, refresh, advance, completeStep, coffee, skip, summary };
  }

  const clockText = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
  HR.engine = { create, clockText };
})(typeof window !== 'undefined' ? window : globalThis);
