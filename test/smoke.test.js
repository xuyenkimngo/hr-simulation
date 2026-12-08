/* Chạy: node --test hr-simulation/test/smoke.test.js */
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

for (const f of ['layout', 'people', 'nav', 'content', 'tasks', 'rules', 'engine']) require(path.join(__dirname, '..', 'js', f + '.js'));
const HR = globalThis.HR;
const { TASKS, SIZES, DAY_START, DAY_END } = HR.tasks;
const { STATIONS, SPAWN } = HR.layout;
const { NPCS, EXTRAS } = HR.people;

const point = (at) => {
  const [kind, id] = at.split(':');
  return kind === 'st' ? STATIONS[id] : NPCS[id];
};
const allSteps = TASKS.flatMap((t) => t.steps.map((s) => ({ task: t.id, ...s })));

test('mọi bước trỏ tới đích và mini game có thật', () => {
  for (const s of allSteps) {
    assert.ok(point(s.at), `${s.task}: thiếu đích ${s.at}`);
    if (s.mini) assert.ok(HR.content[s.mini], `${s.task}: thiếu mini game ${s.mini}`);
    if (s.decor) assert.ok(HR.tasks.DECOR.includes(s.decor), `${s.task}: thiếu trang trí ${s.decor}`);
    for (const k of ['follow', 'release']) if (s[k]) assert.ok(NPCS[s[k]], `${s.task}: thiếu nhân vật ${s[k]}`);
  }
});

test('từ cửa vào đi được tới mọi điểm tương tác, và giữa các điểm với nhau', () => {
  assert.ok(!HR.nav.blocked(SPAWN.x, SPAWN.z), 'điểm xuất phát bị kẹt');
  const targets = [...Object.keys(STATIONS).map((id) => 'st:' + id), ...Object.keys(NPCS).map((id) => 'npc:' + id)];
  for (const at of targets) {
    const route = HR.nav.findPath(SPAWN, point(at), 1.8);
    assert.ok(route, `không tới được ${at}`);
    const end = route[route.length - 1];
    for (const other of targets) assert.ok(HR.nav.findPath(end, point(other), 1.8), `${at} -> ${other}`);
  }
});

test('đường đi không xuyên vật cản', () => {
  for (const at of Object.keys(STATIONS)) {
    let prev = SPAWN;
    for (const p of HR.nav.findPath(SPAWN, STATIONS[at], 1.8)) {
      for (let k = 1; k <= 20; k++) {
        const x = prev.x + ((p.x - prev.x) * k) / 20, z = prev.z + ((p.z - prev.z) * k) / 20;
        assert.ok(!HR.nav.blocked(x, z), `${at}: xuyên vật cản tại ${x.toFixed(2)},${z.toFixed(2)}`);
      }
      prev = p;
    }
  }
});

test('người đi dạo không đi xuyên tường hay đồ đạc', () => {
  for (const e of EXTRAS.filter((x) => x.walk)) {
    e.walk.forEach(([x, z], i) => {
      const [nx, nz] = e.walk[(i + 1) % e.walk.length];
      for (let k = 0; k <= 200; k++) {
        const px = x + ((nx - x) * k) / 200, pz = z + ((nz - z) * k) / 200;
        assert.ok(!HR.nav.blocked(px, pz), `đi xuyên tại ${px.toFixed(1)},${pz.toFixed(1)}`);
      }
    });
  }
});

test('dữ liệu mini game có đáp án hợp lệ', () => {
  for (const [id, c] of Object.entries(HR.content)) {
    if (c.type === 'select') assert.equal(c.items.filter((i) => i.ok).length, c.pick, id);
    if (c.type === 'dialog') for (const t of c.turns) assert.ok(t.choices.some((x) => x.s === 2), id);
    if (c.type === 'sort') for (const [, b] of c.items) assert.ok(c.buckets[b], id);
    if (c.type === 'calc') {
      c.rows.forEach((r, i) => {
        const options = HR.rules.payOptions(r, i + 1);
        assert.equal(new Set(options).size, 4, id);
        assert.ok(options.includes(HR.rules.netPay(r)), id);
      });
    }
    if (c.type === 'budget') assert.ok(HR.rules.bestJoy(c) > 0, id);
  }
  assert.equal(HR.rules.netPay({ base: 10000000, allow: 0, ot: 0 }), 8950000);
  assert.deepEqual(HR.content.leave.items.map(HR.rules.leaveOk), [true, false, true, false, false, true]);
});

test('lịch trong khung giờ làm việc', () => {
  for (const t of TASKS) {
    assert.ok(SIZES[t.size], t.id);
    assert.ok(t.open >= DAY_START && t.due <= DAY_END && t.due - t.open >= 60, t.id);
  }
});

test('làm hết mọi việc trong một ngày là khả thi (xếp hạng S)', () => {
  const engine = HR.engine.create(() => {});
  let pos = SPAWN;
  engine.refresh();
  for (let guard = 0; guard < 500 && !engine.state.over; guard++) {
    const t = engine.open()[0];
    if (!t) { assert.ok(engine.skip(), 'không còn việc để chờ'); continue; }
    const target = point(engine.current(t).at);
    const route = HR.nav.findPath(pos, target, 1.8);
    let len = 0, prev = pos;
    for (const p of route) { len += Math.hypot(p.x - prev.x, p.z - prev.z); prev = p; }
    pos = prev;
    engine.advance(len / 5.6); // 1 phút game = 1 giây thật
    engine.completeStep(t, engine.current(t).mini ? 1 : null);
  }
  const r = engine.summary();
  assert.equal(r.done, r.total, `chỉ xong ${r.done}/${r.total}`);
  assert.equal(r.grade, 'S');
});

test('bỏ mặc thì trễ hạn và ngày vẫn kết thúc', () => {
  let ended = 0;
  const engine = HR.engine.create((type) => { if (type === 'end') ended++; });
  engine.refresh();
  engine.advance(DAY_END - DAY_START);
  engine.advance(60);
  assert.equal(ended, 1);
  assert.equal(engine.summary().done, 0);
  assert.equal(engine.summary().grade, 'D');
});
