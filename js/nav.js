/* Va chạm + tìm đường A* trên lưới. */
(function (root) {
  const HR = (root.HR = root.HR || {});
  const { BOUNDS, WALLS, FURNITURE, FOOT } = HR.layout;
  const CELL = 0.4;
  const RADIUS = 0.32;

  const wallBoxes = WALLS.map((w) => ({ x1: w.x1 - 0.08, x2: w.x2 + 0.08, z1: w.z1 - 0.08, z2: w.z2 + 0.08 }));
  const boxes = wallBoxes.slice();
  for (const f of FURNITURE) {
    const foot = FOOT[f.type];
    if (!foot) continue;
    let w = f.w || foot[0], d = f.d || foot[1];
    if (Math.abs(f.rot) === 90) [w, d] = [d, w];
    boxes.push({ x1: f.x - w / 2, x2: f.x + w / 2, z1: f.z - d / 2, z2: f.z + d / 2 });
  }

  function blocked(x, z) {
    if (x < BOUNDS.x1 + RADIUS || x > BOUNDS.x2 - RADIUS || z < BOUNDS.z1 + RADIUS || z > BOUNDS.z2 - RADIUS) return true;
    for (const b of boxes) {
      if (x > b.x1 - RADIUS && x < b.x2 + RADIUS && z > b.z1 - RADIUS && z < b.z2 + RADIUS) return true;
    }
    return false;
  }

  const W = Math.ceil((BOUNDS.x2 - BOUNDS.x1) / CELL);
  const H = Math.ceil((BOUNDS.z2 - BOUNDS.z1) / CELL);
  const cx = (i) => BOUNDS.x1 + (i + 0.5) * CELL;
  const cz = (j) => BOUNDS.z1 + (j + 0.5) * CELL;
  const grid = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) grid[j * W + i] = blocked(cx(i), cz(j)) ? 1 : 0;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const cellOf = (x, z) => [clamp(Math.floor((x - BOUNDS.x1) / CELL), 0, W - 1), clamp(Math.floor((z - BOUNDS.z1) / CELL), 0, H - 1)];

  function nearestFree(i, j) {
    for (let r = 0; r < 8; r++) {
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
        const a = i + di, b = j + dj;
        if (a >= 0 && b >= 0 && a < W && b < H && !grid[b * W + a]) return [a, b];
      }
    }
    return null;
  }

  /* Đường thẳng giữa 2 điểm có cắt tường không (dùng để không tương tác xuyên vách). */
  function seesThroughWalls(x1, z1, x2, z2) {
    const n = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 0.1) || 1;
    for (let k = 0; k <= n; k++) {
      const x = x1 + ((x2 - x1) * k) / n, z = z1 + ((z2 - z1) * k) / n;
      for (const b of wallBoxes) if (x > b.x1 && x < b.x2 && z > b.z1 && z < b.z2) return false;
    }
    return true;
  }

  /* Kiểm tra chính xác đoạn a-b với từng hộp (slab test): lấy mẫu theo điểm sẽ lọt qua góc bàn. */
  function clearLine(a, b) {
    const hits = (box) => {
      let t0 = 0, t1 = 1;
      for (const [p, d, lo, hi] of [[a.x, b.x - a.x, box.x1 - RADIUS, box.x2 + RADIUS], [a.z, b.z - a.z, box.z1 - RADIUS, box.z2 + RADIUS]]) {
        if (Math.abs(d) < 1e-9) {
          if (p <= lo || p >= hi) return false;
          continue;
        }
        const u = (lo - p) / d, v = (hi - p) / d;
        t0 = Math.max(t0, Math.min(u, v));
        t1 = Math.min(t1, Math.max(u, v));
      }
      return t0 < t1;
    };
    return !boxes.some(hits);
  }

  /* Trả về mảng điểm đến vị trí cách đích <= reach, hoặc null. */
  function findPath(from, to, reach) {
    reach = reach || 0.6;
    const s = nearestFree(...cellOf(from.x, from.z));
    if (!s) return null;
    const start = s[1] * W + s[0];
    const g = new Map([[start, 0]]), came = new Map(), open = [[0, start]], done = new Set();
    const dist = (n) => Math.hypot(cx(n % W) - to.x, cz((n / W) | 0) - to.z);
    const pushHeap = (item) => {
      open.push(item);
      let i = open.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (open[p][0] <= open[i][0]) break;
        [open[p], open[i]] = [open[i], open[p]];
        i = p;
      }
    };
    const popHeap = () => {
      const top = open[0], last = open.pop();
      if (open.length) {
        open[0] = last;
        let i = 0;
        for (;;) {
          let m = i;
          const l = 2 * i + 1, r = l + 1;
          if (l < open.length && open[l][0] < open[m][0]) m = l;
          if (r < open.length && open[r][0] < open[m][0]) m = r;
          if (m === i) break;
          [open[m], open[i]] = [open[i], open[m]];
          i = m;
        }
      }
      return top;
    };

    while (open.length) {
      const cur = popHeap()[1];
      if (done.has(cur)) continue;
      done.add(cur);
      const i = cur % W, j = (cur / W) | 0;
      if (dist(cur) <= reach && seesThroughWalls(cx(i), cz(j), to.x, to.z)) {
        const pts = [];
        for (let n = cur; n !== undefined; n = came.get(n)) pts.push({ x: cx(n % W), z: cz((n / W) | 0) });
        pts.reverse();
        const smooth = [];
        let anchor = { x: from.x, z: from.z };
        for (let k = 0; k < pts.length; k++) {
          if (k + 1 < pts.length && clearLine(anchor, pts[k + 1])) continue;
          smooth.push(pts[k]);
          anchor = pts[k];
        }
        return smooth;
      }
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const a = i + di, b = j + dj;
        if (a < 0 || b < 0 || a >= W || b >= H || grid[b * W + a]) continue;
        if (di && dj && (grid[j * W + a] || grid[b * W + i])) continue;
        const n = b * W + a, cost = g.get(cur) + (di && dj ? 1.414 : 1) * CELL;
        if (!g.has(n) || cost < g.get(n)) {
          g.set(n, cost);
          came.set(n, cur);
          pushHeap([cost + Math.max(0, dist(n) - reach), n]);
        }
      }
    }
    return null;
  }

  HR.nav = { blocked, findPath, seesThroughWalls, RADIUS };
})(typeof window !== 'undefined' ? window : globalThis);
