/* 9 loại mini game. Mỗi loại: (cfg, body, done) và gọi done(điểm 0..1). */
(function () {
  const HR = window.HR;
  const R = HR.rules;
  const money = (v) => v.toLocaleString('vi-VN') + ' đ';
  const shuffle = (a) => {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
  };
  function el(parent, tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }
  const button = (parent, text, cls, onClick) => {
    const b = el(parent, 'button', 'btn ' + (cls || ''), text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  };
  const flash = (good) => HR.audio.play(good ? 'ok' : 'bad');
  let cleanup = null;

  const GAMES = {
    timing(cfg, body, done) {
      el(body, 'p', 'hint', cfg.hint);
      const info = el(body, 'p', 'progress');
      const bar = el(body, 'div', 'bar');
      const zone = el(bar, 'div', 'zone'), needle = el(bar, 'div', 'needle');
      let round = 0, total = 0, pos = 0, dir = 1, last = performance.now(), start = 0, width = 0, lock = false, raf = 0;
      const next = () => {
        width = 24 - round * 3;
        start = 10 + Math.random() * (80 - width);
        zone.style.left = start + '%';
        zone.style.width = width + '%';
        info.textContent = `Lượt ${round + 1}/${cfg.rounds}`;
        lock = false;
      };
      const tick = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (!lock) {
          pos += dir * dt * 75 * cfg.speed;
          if (pos > 100) { pos = 100; dir = -1; }
          if (pos < 0) { pos = 0; dir = 1; }
          needle.style.left = pos + '%';
        }
        raf = requestAnimationFrame(tick);
      };
      const stop = () => {
        if (lock) return;
        lock = true;
        const off = Math.max(0, start - pos, pos - (start + width));
        const score = off === 0 ? 1 : off < 8 ? 0.5 : 0;
        total += score;
        flash(score === 1);
        info.textContent = score === 1 ? '✅ Chuẩn!' : score ? '🟡 Gần đúng' : '❌ Trượt';
        round++;
        setTimeout(() => (round < cfg.rounds ? next() : done(total / cfg.rounds)), 650);
      };
      const big = button(body, 'DỪNG! (phím Space)', 'primary wide', stop);
      const key = (e) => { if (e.code === 'Space') { e.preventDefault(); stop(); } };
      addEventListener('keydown', key);
      cleanup = () => { cancelAnimationFrame(raf); removeEventListener('keydown', key); };
      big.focus();
      next();
      raf = requestAnimationFrame(tick);
    },

    sort(cfg, body, done) {
      el(body, 'p', 'hint', cfg.hint);
      const info = el(body, 'p', 'progress');
      const card = el(body, 'div', 'card big');
      const row = el(body, 'div', 'grid2');
      const items = shuffle(cfg.items);
      let i = 0, good = 0;
      const show = () => {
        info.textContent = `${i + 1}/${items.length} • Đúng: ${good}`;
        card.textContent = items[i][0];
        card.className = 'card big';
      };
      let lock = false;
      cfg.buckets.forEach((name, b) => button(row, name, '', () => {
        if (lock) return;
        lock = true;
        const ok = items[i][1] === b;
        if (ok) good++;
        flash(ok);
        card.className = 'card big ' + (ok ? 'good' : 'bad');
        setTimeout(() => {
          lock = false;
          if (++i < items.length) show();
          else done(good / items.length);
        }, 380);
      }));
      show();
    },

    approve(cfg, body, done) {
      const rules = el(body, 'ul', 'rules');
      cfg.rules.forEach((r) => el(rules, 'li', '', r));
      const info = el(body, 'p', 'progress');
      const card = el(body, 'div', 'card big');
      const row = el(body, 'div', 'grid2');
      let i = 0, good = 0, lock = false;
      const show = () => {
        const r = cfg.items[i];
        info.textContent = `Đơn ${i + 1}/${cfg.items.length}`;
        card.className = 'card big';
        card.textContent = `${r.name}\nXin nghỉ ${r.days} ngày${r.sick ? ' (ốm, có giấy bác sĩ)' : ''}\nPhép còn: ${r.left} • Báo trước: ${r.notice} ngày\nCùng nhóm đang nghỉ: ${r.others} người`;
      };
      const answer = (yes) => {
        if (lock) return;
        lock = true;
        const ok = yes === R.leaveOk(cfg.items[i]);
        if (ok) good++;
        flash(ok);
        card.className = 'card big ' + (ok ? 'good' : 'bad');
        info.textContent = ok ? 'Quyết định đúng!' : 'Chưa đúng quy định.';
        setTimeout(() => {
          lock = false;
          if (++i < cfg.items.length) show();
          else done(good / cfg.items.length);
        }, 700);
      };
      button(row, '✔ Duyệt', 'ok', () => answer(true));
      button(row, '✘ Từ chối', 'no', () => answer(false));
      show();
    },

    select(cfg, body, done) {
      el(body, 'p', 'hint', cfg.brief);
      const list = el(body, 'div', 'list');
      const chosen = new Set();
      let submit = null;
      cfg.items.forEach((it, i) => {
        const b = button(list, '', 'item', () => {
          if (chosen.has(i)) chosen.delete(i);
          else if (chosen.size < cfg.pick) chosen.add(i);
          b.classList.toggle('on', chosen.has(i));
          submit.disabled = chosen.size !== cfg.pick;
        });
        el(b, 'strong', '', it.name);
        el(b, 'span', '', it.text);
      });
      submit = button(body, 'Xác nhận', 'primary wide', () => {
        const score = R.pickScore(cfg.items.map((x) => x.ok), chosen);
        flash(score === 1);
        done(score);
      });
      submit.disabled = true;
    },

    find(cfg, body, done) {
      el(body, 'p', 'hint', cfg.hint);
      const table = el(body, 'table', 'sheet');
      const head = el(table, 'tr');
      cfg.head.forEach((h) => el(head, 'th', '', h));
      const chosen = new Set();
      cfg.rows.forEach((r, i) => {
        const tr = el(table, 'tr');
        tr.tabIndex = 0;
        r.cells.forEach((c) => el(tr, 'td', '', c));
        const toggle = () => {
          chosen.has(i) ? chosen.delete(i) : chosen.add(i);
          tr.classList.toggle('on', chosen.has(i));
        };
        tr.addEventListener('click', toggle);
        tr.addEventListener('keydown', (e) => { if (e.code === 'Enter') toggle(); });
      });
      button(body, 'Xác nhận', 'primary wide', () => {
        const score = R.pickScore(cfg.rows.map((x) => x.bad), chosen);
        flash(score === 1);
        done(score);
      });
    },

    dialog(cfg, body, done) {
      const who = el(body, 'p', 'speaker');
      const bubble = el(body, 'div', 'card');
      const list = el(body, 'div', 'list');
      let i = 0, points = 0;
      const show = () => {
        const turn = cfg.turns[i];
        who.textContent = turn.who;
        bubble.textContent = turn.text;
        list.textContent = '';
        shuffle(turn.choices).forEach((c) => button(list, HR.fill(c.t), 'item', () => {
          points += c.s;
          flash(c.s === 2);
          list.textContent = '';
          bubble.textContent = c.r;
          button(list, 'Tiếp tục ➜', 'primary wide', () => (++i < cfg.turns.length ? show() : done(points / (2 * cfg.turns.length)))).focus();
        }));
      };
      show();
    },

    order(cfg, body, done) {
      el(body, 'p', 'hint', cfg.hint);
      const chain = el(body, 'ol', 'chain');
      const list = el(body, 'div', 'grid2');
      let next = 0, mistakes = 0;
      shuffle(cfg.items.map((t, i) => [t, i])).forEach(([text, i]) => {
        const b = button(list, text, '', () => {
          if (i !== next) {
            mistakes++;
            flash(false);
            b.classList.add('shake');
            setTimeout(() => b.classList.remove('shake'), 400);
            return;
          }
          flash(true);
          el(chain, 'li', '', text);
          b.remove();
          if (++next === cfg.items.length) setTimeout(() => done(Math.max(0, 1 - mistakes / cfg.items.length)), 500);
        });
      });
    },

    calc(cfg, body, done) {
      const rules = el(body, 'ul', 'rules');
      cfg.rules.forEach((r) => el(rules, 'li', '', r));
      const info = el(body, 'p', 'progress');
      const card = el(body, 'div', 'card big');
      const list = el(body, 'div', 'grid2');
      let i = 0, good = 0, lock = false;
      const show = () => {
        const r = cfg.rows[i];
        info.textContent = `${i + 1}/${cfg.rows.length} • Thực nhận là bao nhiêu?`;
        card.className = 'card big';
        card.textContent = `${r.name}\nLương cơ bản: ${money(r.base)}\nPhụ cấp: ${money(r.allow)}\nLàm thêm: ${money(r.ot)}`;
        list.textContent = '';
        R.payOptions(r, i + 1).forEach((v) => button(list, money(v), '', () => {
          if (lock) return;
          lock = true;
          const ok = v === R.netPay(r);
          if (ok) good++;
          flash(ok);
          card.className = 'card big ' + (ok ? 'good' : 'bad');
          info.textContent = ok ? 'Chính xác!' : `Sai rồi. Đúng là ${money(R.netPay(r))}`;
          setTimeout(() => {
            lock = false;
            if (++i < cfg.rows.length) show();
            else done(good / cfg.rows.length);
          }, 1100);
        }));
      };
      show();
    },

    budget(cfg, body, done) {
      el(body, 'p', 'hint', cfg.hint);
      const info = el(body, 'p', 'progress');
      const list = el(body, 'div', 'list');
      const unit = cfg.unit || ' triệu';
      const chosen = new Set();
      let submit = null;
      const totals = () => [...chosen].reduce((a, i) => [a[0] + cfg.items[i].cost, a[1] + cfg.items[i].joy], [0, 0]);
      const refresh = () => {
        const [cost, joy] = totals();
        info.textContent = `Chi: ${cost}/${cfg.budget}${unit} • Độ vui: ${joy} ⭐`;
        info.classList.toggle('over', cost > cfg.budget);
        if (submit) submit.disabled = cost > cfg.budget || !chosen.size;
      };
      cfg.items.forEach((it, i) => {
        const b = button(list, '', 'item', () => {
          chosen.has(i) ? chosen.delete(i) : chosen.add(i);
          b.classList.toggle('on', chosen.has(i));
          refresh();
        });
        el(b, 'strong', '', it.name);
        el(b, 'span', '', `${it.cost}${unit} • vui +${it.joy}`);
      });
      submit = button(body, 'Chốt kế hoạch', 'primary wide', () => {
        const score = totals()[1] / R.bestJoy(cfg);
        flash(score > 0.9);
        done(score);
      });
      refresh();
    },
  };

  /* Mở hộp thoại, chạy mini game; done(điểm) hoặc done(null) nếu bỏ dở. */
  function run(cfg, done) {
    const modal = document.getElementById('modal');
    const body = document.getElementById('modal-body');
    body.textContent = '';
    document.getElementById('modal-title').textContent = cfg.title;
    modal.hidden = false;
    const close = (score) => {
      if (modal.hidden) return;
      if (cleanup) cleanup();
      cleanup = null;
      modal.hidden = true;
      done(score);
    };
    document.getElementById('modal-close').onclick = () => close(null);
    /* Mỗi lần mở có một vùng riêng: setTimeout của lần chơi đã đóng không được đóng lần mới. */
    const area = el(body, 'div');
    GAMES[cfg.type](cfg, area, (score) => { if (area.isConnected) close(score); });
  }

  HR.minigames = { run, types: Object.keys(GAMES), el, button };
})();
