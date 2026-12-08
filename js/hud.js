/* Giao diện 2D: thanh trạng thái, danh sách việc, bản đồ nhỏ, thông báo, màn hình tổng kết. */
(function () {
  const HR = window.HR;
  const { el, button } = HR.minigames;
  const { SIZES } = HR.tasks;
  const { BOUNDS, ROOMS } = HR.layout;
  const $ = (id) => document.getElementById(id);
  let listKey = '', rows = [], actionKey = '';

  function toast(text, kind) {
    const t = el($('toasts'), 'div', 'toast ' + (kind || ''), text);
    while ($('toasts').children.length > 4) $('toasts').firstChild.remove();
    setTimeout(() => t.remove(), 4200);
  }

  function update(engine, onTrack) {
    const s = engine.state;
    $('clock').textContent = HR.engine.clockText(s.clock);
    $('score').textContent = s.score;
    for (const key of ['morale', 'energy']) {
      $(key + '-fill').style.width = s[key] + '%';
      $(key + '-text').textContent = Math.round(s[key]);
    }
    $('energy-fill').classList.toggle('low', s.energy < 25);

    const open = engine.open();
    const key = open.map((t) => t.def.id + t.step).join() + (s.tracked ? s.tracked.def.id : '');
    if (key !== listKey) {
      listKey = key;
      $('task-count').textContent = open.length;
      $('task-list').textContent = '';
      rows = open.map((t) => {
        const b = button($('task-list'), '', 'task' + (t === s.tracked ? ' on' : ''), () => { onTrack(t); b.blur(); });
        const top = el(b, 'div', 'task-top');
        el(top, 'span', 'tag ' + t.def.size, SIZES[t.def.size].label);
        el(top, 'strong', '', `${t.def.icon} ${t.def.title}`);
        el(b, 'div', 'task-step', `${t.step + 1}/${t.def.steps.length} · ${engine.current(t).label}`);
        return { t, due: el(b, 'div', 'task-due') };
      });
      if (!open.length) el($('task-list'), 'div', 'empty', 'Đã xong hết việc hiện tại. Bấm ⏩ để chờ việc mới.');
    }
    for (const r of rows) {
      const left = Math.max(0, Math.ceil(r.t.def.due - s.clock));
      r.due.textContent = `Hạn ${HR.engine.clockText(r.t.def.due)} · còn ${left} phút`;
      r.due.classList.toggle('urgent', left <= 30);
    }
    $('btn-skip').hidden = open.length > 0;
  }

  function actions(list) {
    const key = list.map((a) => a.label).join('|');
    if (key === actionKey) return;
    actionKey = key;
    $('actions').textContent = '';
    list.slice(0, 3).forEach((a, i) => button($('actions'), (i === 0 ? '[E] ' : '') + a.label, i === 0 ? 'primary' : '', (e) => {
      e.currentTarget.blur();
      a.run();
    }));
  }

  const map = (x, z, k) => [(x - BOUNDS.x1) * k, (z - BOUNDS.z1) * k];
  function minimap(player, targets) {
    const c = $('minimap'), g = c.getContext('2d'), k = c.width / (BOUNDS.x2 - BOUNDS.x1);
    g.fillStyle = '#e9dfcf';
    g.fillRect(0, 0, c.width, c.height);
    g.textAlign = 'center';
    g.font = '600 9px "Segoe UI", sans-serif';
    for (const r of ROOMS) {
      const [x, y] = map(r.x1, r.z1, k);
      const w = (r.x2 - r.x1) * k, h = (r.z2 - r.z1) * k;
      g.fillStyle = '#' + r.color.toString(16).padStart(6, '0') + '99';
      g.fillRect(x + 1, y + 1, w - 2, h - 2);
      g.fillStyle = '#1b2233';
      g.fillText(r.name.replace('Phòng ', '').replace('Khu ', ''), x + w / 2, y + h / 2 + 3, w - 4);
    }
    const dot = (x, z, color, size) => {
      g.beginPath();
      g.arc(...map(x, z, k), size, 0, 7);
      g.fillStyle = color;
      g.fill();
      g.strokeStyle = '#fff';
      g.stroke();
    };
    for (const t of targets) dot(t.x, t.z, t.main ? '#ff9f0a' : '#2f86eb', t.main ? 5.5 : 3.5);
    dot(player.x, player.z, '#e5566f', 4.5);
  }

  function end(engine) {
    const r = engine.summary();
    let best = 0;
    try {
      best = Number(localStorage.getItem('hrsim-best')) || 0;
      localStorage.setItem('hrsim-best', Math.max(best, r.score));
    } catch (e) { console.warn('Không lưu được điểm cao:', e.message); }
    const titles = { S: 'Huyền thoại Nhân sự!', A: 'HR xuất sắc!', B: 'Một ngày ổn áp.', C: 'Còn hơi chật vật…', D: 'Mai làm lại nhé!' };
    $('grade').textContent = r.grade;
    $('end-title').textContent = titles[r.grade];
    $('end-stats').textContent = `Hoàn thành ${r.done}/${r.total} việc · ${r.score}/${r.max} điểm · Hài lòng ${Math.round(r.morale)}%` + (r.score > best ? ' · 🏆 Kỷ lục mới!' : ` · Kỷ lục: ${best}`);
    $('end-list').textContent = '';
    for (const t of engine.state.tasks) {
      const mark = t.status === 'done' ? `✅ ${Math.round(t.quality * 100)}%` : t.status === 'missed' ? '❌ trễ hạn' : '⏳ chưa làm';
      const li = el($('end-list'), 'li');
      el(li, 'span', '', `${t.def.icon} ${t.def.title}`);
      el(li, 'b', '', mark);
    }
    $('end').hidden = false;
  }

  HR.hud = { toast, update, actions, minimap, end };
})();
