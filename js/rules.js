/* Đáp án và cách chấm điểm của mini game (tính từ dữ liệu, test được bằng node). */
(function (root) {
  const HR = (root.HR = root.HR || {});

  const leaveOk = (r) => !!r.sick || (r.days <= r.left && r.notice >= 3 && r.others < 2);
  const insurance = (r) => Math.round(r.base * 0.105);
  const netPay = (r) => r.base + r.allow + r.ot - insurance(r);

  /* 4 đáp án: đúng + các lỗi tính hay gặp. */
  function payOptions(r, index) {
    const gross = r.base + r.allow + r.ot;
    const right = netPay(r);
    const wrong = [gross, r.base - insurance(r) + r.ot, Math.round(gross * 0.895), right - 500000];
    const options = [...new Set(wrong.filter((v) => v !== right))].slice(0, 3);
    options.splice(index % (options.length + 1), 0, right);
    return options;
  }

  function bestJoy(cfg) {
    let best = 0;
    for (let mask = 0; mask < 1 << cfg.items.length; mask++) {
      let cost = 0, joy = 0;
      cfg.items.forEach((it, i) => { if (mask & (1 << i)) { cost += it.cost; joy += it.joy; } });
      if (cost <= cfg.budget && joy > best) best = joy;
    }
    return best;
  }

  /* Chọn/đánh dấu: đúng được cộng, chọn nhầm bị trừ. */
  function pickScore(flags, chosen) {
    const total = flags.filter(Boolean).length;
    let hit = 0, miss = 0;
    flags.forEach((ok, i) => { if (chosen.has(i)) ok ? hit++ : miss++; });
    return Math.max(0, (hit - miss) / total);
  }

  HR.rules = { leaveOk, insurance, netPay, payOptions, bestJoy, pickScore };
})(typeof window !== 'undefined' ? window : globalThis);
