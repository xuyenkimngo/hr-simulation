/* Bản đồ văn phòng: phòng ban, tường, đồ đạc, điểm tương tác. Không phụ thuộc THREE để test được bằng node. */
(function (root) {
  const HR = (root.HR = root.HR || {});

  const BOUNDS = { x1: -23, x2: 23, z1: -17, z2: 18 };
  const SPAWN = { x: 1.5, z: 16.4 };

  const ROOMS = [
    { id: 'ceo', name: 'Phòng Giám đốc', x1: -23, x2: -13, z1: -17, z2: -7, color: 0x6b4f8a },
    { id: 'meeting', name: 'Phòng Họp', x1: -13, x2: -2, z1: -17, z2: -7, color: 0x3d6f8e },
    { id: 'interview', name: 'Phòng Phỏng vấn', x1: -2, x2: 6, z1: -17, z2: -7, color: 0x2f8f83 },
    { id: 'training', name: 'Phòng Đào tạo', x1: 6, x2: 15, z1: -17, z2: -7, color: 0xb0703c },
    { id: 'pantry', name: 'Pantry', x1: 15, x2: 23, z1: -17, z2: -7, color: 0xd8d2c4 },
    { id: 'hr', name: 'Phòng Nhân sự', x1: -23, x2: -13, z1: -3, z2: 7, color: 0xd4617a },
    { id: 'acc', name: 'Kế toán', x1: -13, x2: -5, z1: -3, z2: 7, color: 0x4f8a5b },
    { id: 'dev', name: 'Kỹ thuật', x1: -2, x2: 11, z1: -3, z2: 7, color: 0x44537a },
    { id: 'mkt', name: 'Marketing', x1: 11, x2: 23, z1: -3, z2: 7, color: 0xd99a2b },
    { id: 'lounge', name: 'Khu Thư giãn', x1: -23, x2: -13, z1: 10, z2: 18, color: 0x5fa8a0 },
    { id: 'it', name: 'Phòng IT', x1: -13, x2: -5, z1: 10, z2: 18, color: 0x56606b },
    { id: 'lobby', name: 'Lễ tân', x1: -5, x2: 8, z1: 10, z2: 18, color: 0xc9bfae },
    { id: 'sales', name: 'Kinh doanh', x1: 8, x2: 23, z1: 10, z2: 18, color: 0xa8554a },
  ];

  /* Một đoạn tường dọc theo trục, chừa các cửa [tâm, rộng]. */
  function line(axis, fixed, from, to, gaps) {
    const out = [];
    let cur = from;
    const sorted = (gaps || []).slice().sort((a, b) => a[0] - b[0]);
    const push = (a, b) => {
      if (b - a < 0.05) return;
      out.push(axis === 'x' ? { x1: a, x2: b, z1: fixed, z2: fixed } : { x1: fixed, x2: fixed, z1: a, z2: b });
    };
    for (const [c, w] of sorted) {
      push(cur, c - w / 2);
      cur = c + w / 2;
    }
    push(cur, to);
    return out;
  }

  const WALLS = [].concat(
    line('x', -7, -23, 23, [[-15.5, 2.4], [-7.5, 2.4], [2, 2.4], [10.5, 2.4], [19, 5]]),
    line('z', -13, -17, -7), line('z', -2, -17, -7), line('z', 6, -17, -7), line('z', 15, -17, -7),
    line('x', -3, -23, -5, [[-16, 2.4], [-9, 2.4]]),
    line('x', -3, -2, 23, [[4.5, 4], [17, 3]]),
    line('x', 7, -23, -5, [[-18, 2.4]]),
    line('x', 7, -2, 23, [[4.5, 4], [17, 2.4]]),
    line('z', -13, -3, 7), line('z', -5, -3, 7), line('z', -2, -3, 7), line('z', 11, -3, 7),
    line('x', 10, -23, -5, [[-18, 2.4], [-9, 2.4]]),
    line('x', 10, 8, 23, [[15.5, 3]]),
    line('z', -13, 10, 18), line('z', -5, 10, 18), line('z', 8, 10, 18)
  );

  /* Kích thước chiếm chỗ [rộng, sâu] khi rot = 0. null = đi xuyên được. */
  const FOOT = {
    desk: [1.8, 0.9], bossDesk: [2.8, 1.2], table: [4, 1.6], roundTable: [1.4, 1.4], sofa: [2.6, 1],
    coffeeTable: [1.2, 0.7], plant: [0.7, 0.7], cabinet: [1.6, 0.6], shelf: [2.2, 0.6], printer: [1, 0.8],
    counter: [4, 0.8], fridge: [1, 0.9], reception: [4.2, 1], whiteboard: [2.6, 0.2], screen: [3, 0.2],
    rack: [0.9, 0.9], pingpong: [2.8, 1.5], cooler: [0.6, 0.6], podium: [0.9, 0.6], beanbag: [1, 1],
    altar: [1.2, 0.7], xmasTree: [1.4, 1.4], buffet: [2.4, 1.1], chair: null, rug: null, timeclock: [0.3, 0.7], lamp: null, logo: [4.6, 0.2],
  };

  const F = (type, x, z, rot, opts) => Object.assign({ type, x, z, rot: rot || 0 }, opts || {});
  const FURNITURE = [];
  const add = (...items) => FURNITURE.push(...items);

  // Giám đốc
  add(F('rug', -18, -13, 0, { w: 6, d: 5, color: 0x4a3a63 }), F('bossDesk', -18, -13.2),
    F('shelf', -21, -16.5), F('shelf', -15, -16.5), F('sofa', -22.3, -10.5, 90), F('coffeeTable', -20.8, -10.5, 90),
    F('plant', -13.7, -16.3), F('plant', -22.3, -16.3), F('chair', -19, -11.6, 180), F('chair', -17, -11.6, 180));
  // Họp
  add(F('table', -7.5, -12, 0, { w: 6, d: 2.2 }), F('screen', -7.5, -16.8), F('plant', -12.2, -16.3), F('plant', -2.8, -16.3));
  for (const x of [-9.8, -8.2, -6.6, -5]) add(F('chair', x, -13.7, 0), F('chair', x, -10.4, 180));
  // Phỏng vấn
  add(F('table', 2, -12, 0, { w: 2.6, d: 1.3 }), F('chair', 2, -13.3, 0), F('chair', 1.2, -10.8, 180), F('chair', 2.8, -10.8, 180),
    F('whiteboard', 2, -16.8), F('plant', -1.3, -16.3), F('plant', 5.3, -16.3), F('cooler', 5.4, -8));
  // Đào tạo
  add(F('screen', 10.5, -16.8), F('podium', 13.3, -15.5));
  for (const z of [-13, -11.2, -9.4]) for (const x of [7.6, 9.2, 11.8, 13.4]) add(F('chair', x, z, 0));
  // Pantry
  add(F('counter', 18, -16.5, 0, { coffee: true }), F('fridge', 22.3, -14, -90), F('cooler', 15.6, -16.4),
    F('roundTable', 17.5, -11), F('roundTable', 20.8, -10), F('chair', 16.4, -11, 90), F('chair', 18.6, -11, -90),
    F('chair', 20.8, -11.2, 0), F('plant', 22.3, -16.3), F('lamp', 17.5, -11), F('lamp', 20.8, -10));
  // Nhân sự
  add(F('rug', -18, 2, 0, { w: 7, d: 6, color: 0xb84f68 }), F('desk', -19.5, 0.4), F('desk', -16, 0.4),
    F('cabinet', -22.5, 0, 90), F('shelf', -22.5, 3.8, 90), F('printer', -14, 4.8, -90), F('plant', -22.3, 6.3),
    F('plant', -13.7, -2.3), F('whiteboard', -20.5, -2.8));
  // Kế toán
  add(F('desk', -11, 0), F('desk', -7.4, 0), F('desk', -11, 4), F('cabinet', -5.5, 3, -90), F('cabinet', -5.5, 5, -90),
    F('plant', -12.3, 6.3), F('plant', -5.7, -2.3));
  // Kỹ thuật
  for (const x of [0, 2, 7, 9]) add(F('desk', x, 0, 0, { dual: true }), F('desk', x, 3.8, 0, { dual: true }));
  add(F('whiteboard', 0.4, -2.8), F('plant', 10.3, 6.3), F('plant', -1.3, 6.3), F('cooler', 10.4, -2.4));
  // Marketing
  add(F('desk', 13.5, 0), F('desk', 16.5, 0), F('desk', 13.5, 4), F('whiteboard', 13.5, -2.8),
    F('beanbag', 20.5, 4.5), F('beanbag', 21.5, 3), F('table', 20, 0.2, 0, { w: 2.4, d: 1.2 }), F('plant', 22.3, -2.3), F('plant', 22.3, 6.3));
  // Thư giãn
  add(F('rug', -18, 14.5, 0, { w: 6.5, d: 4.5, color: 0xf0c869 }), F('sofa', -22.2, 14, 90), F('sofa', -19, 17.2, 180),
    F('coffeeTable', -20, 14.5), F('pingpong', -15.5, 15.5, 90), F('plant', -22.3, 17.3), F('plant', -13.7, 10.7), F('screen', -22.8, 14, 90));
  // IT
  add(F('rack', -12.3, 17.2), F('rack', -11.2, 17.2), F('rack', -10.1, 17.2), F('desk', -7.5, 13.5, 0, { dual: true }),
    F('desk', -11, 13.5), F('cabinet', -5.5, 16, -90), F('plant', -5.7, 10.7));
  // Lễ tân
  add(F('reception', 4.2, 12.6, 180), F('logo', 3, 10.4), F('sofa', -3.9, 15.5, 90), F('coffeeTable', -2.6, 15.5, 90),
    F('rug', 0.5, 14, 0, { w: 4, d: 6, color: 0x2c3e66 }), F('plant', -4.3, 17.3), F('plant', 7.3, 17.3), F('plant', 7.3, 10.7), F('timeclock', -4.8, 11.6));
  // Kinh doanh
  add(F('desk', 11, 13), F('desk', 14, 13), F('desk', 17, 13), F('desk', 11, 16), F('desk', 17, 16),
    F('whiteboard', 21, 17.8), F('cabinet', 22.5, 14, -90), F('plant', 22.3, 10.7), F('plant', 8.7, 17.3));
  // Bàn thờ, cây thông, bàn tiệc
  add(F('altar', -1.6, 10.6), F('xmasTree', -2, 17), F('buffet', -18, 15.4));
  // Hành lang
  add(F('plant', -22.3, -5), F('plant', 22.3, -5), F('plant', -22.3, 8.5), F('plant', 22.3, 8.5), F('sofa', -3.5, -6.4), F('cooler', -12, 9.4));

  const STATIONS = {
    timeclock: { name: 'Máy chấm công', x: -3.9, z: 11.6 },
    phone: { name: 'Quầy lễ tân', x: 3.2, z: 13.8 },
    hrdesk: { name: 'Bàn làm việc của bạn', x: -19.5, z: 1.7 },
    printer: { name: 'Máy in', x: -15.2, z: 4.8 },
    supplies: { name: 'Tủ văn phòng phẩm', x: -21.4, z: 3.8 },
    coffee: { name: 'Máy pha cà phê', x: 17.4, z: -15.4 },
    fridge: { name: 'Tủ lạnh', x: 21.1, z: -14 },
    meeting: { name: 'Bàn họp', x: -7.5, z: -9.4 },
    interview: { name: 'Bàn phỏng vấn', x: 2, z: -9.8 },
    podium: { name: 'Bục đào tạo', x: 12.3, z: -15.2 },
    altar: { name: 'Bàn thờ Thần Tài', x: -1.6, z: 11.8 },
    tree: { name: 'Cây thông Noel', x: -0.4, z: 16.8 },
    happy: { name: 'Bàn tiệc khu thư giãn', x: -18, z: 14.2 },
    corridor: { name: 'Hành lang chính', x: 0, z: -5 },
    plant1: { name: 'Chậu cây hành lang Tây', x: -21.2, z: -5, plant: [-22.3, -5] },
    plant2: { name: 'Chậu cây hành lang Đông', x: 21.2, z: -5, plant: [22.3, -5] },
    plant3: { name: 'Chậu cây gần Kinh doanh', x: 21.2, z: 8.5, plant: [22.3, 8.5] },
  };

  HR.layout = { BOUNDS, SPAWN, ROOMS, WALLS, FURNITURE, FOOT, STATIONS };
})(typeof window !== 'undefined' ? window : globalThis);
