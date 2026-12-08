/* Thay đổi trong văn phòng khi làm xong việc: bàn thờ, đèn Noel, cây thông, tiệc, hoa… */
(function () {
  const HR = window.HR;
  const { box, cyl, ball } = HR.build;
  const { WALLS } = HR.layout;
  const BULBS = [0xff4d4d, 0xffd23f, 0x3ddc84, 0x4ea8ff];

  function gift(g, x, z, size, color, ribbon) {
    box(g, size, size, size, color, x, size / 2, z);
    box(g, size * 1.04, size * 1.04, size * 0.18, ribbon, x, size / 2, z);
    box(g, size * 0.18, size * 1.04, size * 1.04, ribbon, x, size / 2, z);
    ball(g, size * 0.16, ribbon, x, size * 1.08, z);
  }

  function flowers(g, x, z) {
    const colors = [0xff7aa8, 0xffd23f, 0xffffff, 0xff5c5c];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ball(g, 0.1, colors[i % 4], x + Math.cos(a) * 0.34, 1.12 + (i % 3) * 0.17, z + Math.sin(a) * 0.34);
    }
  }

  function create(scene, actors) {
    const groups = {};
    for (const key of HR.tasks.DECOR) {
      groups[key] = new THREE.Group();
      groups[key].visible = false;
      scene.add(groups[key]);
    }
    const bulbMats = BULBS.map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1 }));
    const bulbGeo = new THREE.SphereGeometry(0.075, 10, 8);
    const bulb = (g, i, x, y, z) => {
      const m = new THREE.Mesh(bulbGeo, bulbMats[i % 4]);
      m.position.set(x, y, z);
      g.add(m);
    };

    // Bàn thờ: hoa quả, rồi hương cháy và khói
    const altar = HR.layout.FURNITURE.find((f) => f.type === 'altar');
    const offering = groups.offering;
    offering.position.set(altar.x, 0, altar.z);
    [0xffa530, 0x7cc04b, 0xd9534f, 0xffd23f, 0xffa530].forEach((c, i) => ball(offering, 0.09, c, -0.36 + (i % 3) * 0.1, 0.68 + (i > 2 ? 0.12 : 0), 0.18));
    cyl(offering, 0.08, 0.06, 0.24, 0x2f6fb0, 0.4, 0.72, 0.1);
    for (let i = 0; i < 5; i++) ball(offering, 0.08, i % 2 ? 0xffd23f : 0xff5c7a, 0.4 + Math.cos(i * 1.3) * 0.1, 0.93 + (i % 2) * 0.07, 0.1 + Math.sin(i * 1.3) * 0.1);
    const incense = groups.incense;
    incense.position.set(altar.x, 0, altar.z);
    for (const x of [-0.07, 0, 0.07]) {
      cyl(incense, 0.012, 0.012, 0.42, 0x8a4b2a, x, 0.93, 0.12);
      ball(incense, 0.028, 0xff6a2a, x, 1.15, 0.12, { emissive: 0xff4a00, emissiveIntensity: 2 });
    }
    const puffs = Array.from({ length: 9 }, () => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xf2f2f2, transparent: true, depthWrite: false }));
      incense.add(m);
      return m;
    });

    // Hoa nở trên những chậu đã tưới
    ['bloom1', 'bloom2', 'bloom3'].forEach((key, i) => {
      const s = HR.layout.STATIONS['plant' + (i + 1)];
      flowers(groups[key], s.plant[0], s.plant[1]);
    });

    // Cây thông: quả châu, đèn, ngôi sao
    const pine = HR.layout.FURNITURE.find((f) => f.type === 'xmasTree');
    const tree = groups.tree;
    tree.position.set(pine.x, 0, pine.z);
    [[0.5, 0.9, 0.8], [1.05, 0.8, 0.65], [1.58, 0.75, 0.45]].forEach(([bottom, height, radius], layer) => {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + layer * 0.4, up = 0.15 + (i % 3) * 0.2;
        const r = radius * (1 - up) + 0.04, y = bottom + height * up;
        if (i % 2) bulb(tree, i + layer, Math.cos(a) * r, y, Math.sin(a) * r);
        else ball(tree, 0.085, [0xd9363e, 0xf2c14e, 0xe8eef5][(i / 2 + layer) % 3], Math.cos(a) * r, y, Math.sin(a) * r, { metalness: 0.5, roughness: 0.25 });
      }
    });
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffb000, emissiveIntensity: 1.2 }));
    star.position.y = 2.5;
    tree.add(star);

    // Đèn dây trên mọi vách kính
    let n = 0;
    for (const w of WALLS) {
      const len = Math.hypot(w.x2 - w.x1, w.z2 - w.z1);
      for (let d = 0.3; d < len; d += 0.75) bulb(groups.garland, n++, w.x1 + ((w.x2 - w.x1) * d) / len, 2.17, w.z1 + ((w.z2 - w.z1) * d) / len);
    }

    // Tiệc happy hour trên bàn ở khu thư giãn
    const table = HR.layout.FURNITURE.find((f) => f.type === 'buffet');
    const feast = groups.feast;
    feast.position.set(table.x, 0, table.z);
    for (const x of [-0.75, 0.05]) {
      cyl(feast, 0.32, 0.32, 0.05, 0xf0b35a, x, 0.87, 0.1);
      for (let i = 0; i < 6; i++) ball(feast, 0.045, i % 2 ? 0xc0392b : 0x4c9a64, x + Math.cos(i) * 0.18, 0.9, 0.1 + Math.sin(i) * 0.18);
    }
    for (let i = 0; i < 6; i++) cyl(feast, 0.065, 0.065, 0.2, [0xd9363e, 0x2f86eb, 0xf2a93b][i % 3], -0.8 + i * 0.19, 0.95, -0.34);
    cyl(feast, 0.22, 0.22, 0.18, 0xfff1e6, 0.65, 0.94, 0.1);
    cyl(feast, 0.23, 0.23, 0.05, 0xe86a7a, 0.65, 1.05, 0.1);
    ball(feast, 0.06, 0xd9363e, 0.65, 1.12, 0.1);
    for (let i = 0; i < 8; i++) ball(feast, 0.085, [0xffa530, 0x7cc04b, 0x8f6fd1][i % 3], 0.9 + (i % 3) * 0.1, 0.9 + (i > 4 ? 0.12 : 0), -0.28 + (i % 2) * 0.1);
    [[-1.4, 0xe5566f], [1.4, 0x4ea8ff]].forEach(([x, color]) => {
      for (let i = 0; i < 3; i++) {
        cyl(feast, 0.008, 0.008, 1.3, 0xffffff, x, 0.9, 0);
        ball(feast, 0.22, i === 1 ? 0xffd23f : color, x + (i - 1) * 0.22, 1.7 + (i % 2) * 0.28, 0);
      }
    });

    // Quà Secret Santa dưới gốc cây
    const gifts = groups.gifts;
    gifts.position.set(pine.x, 0, pine.z);
    gift(gifts, -0.75, 0.45, 0.36, 0xd9363e, 0xf2c14e);
    gift(gifts, 0.78, 0.4, 0.3, 0x2f86eb, 0xffffff);
    gift(gifts, 0.25, 0.72, 0.26, 0x3fa66b, 0xd9363e);
    gift(gifts, -0.25, 0.75, 0.2, 0xf2c14e, 0x8f6fd1);

    function santaHats() {
      for (const person of actors.everyone) {
        const body = person.userData.body;
        cyl(body, 0.32, 0.32, 0.09, 0xffffff, 0, 1.99, -0.02);
        const cone = cyl(body, 0.04, 0.28, 0.4, 0xd9363e, 0, 2.2, -0.06);
        cone.rotation.x = -0.28;
        ball(body, 0.085, 0xffffff, 0, 2.39, -0.12);
        for (const child of person.children) if (child.isSprite) child.position.y = 2.8;
      }
    }

    const applied = new Set();
    function apply(key) {
      if (!groups[key]) throw new Error('Không có trang trí: ' + key);
      if (applied.has(key)) return;
      applied.add(key);
      groups[key].visible = true;
      if (key === 'hats') santaHats();
    }

    function update(time) {
      bulbMats.forEach((m, i) => (m.emissiveIntensity = 0.5 + 0.9 * Math.max(0, Math.sin(time * 3 + i * 1.6))));
      puffs.forEach((p, i) => {
        const t = (time * 0.28 + i / puffs.length) % 1;
        p.position.set(Math.sin(time * 1.5 + i) * 0.1 * t, 1.18 + t * 1.1, 0.12);
        p.scale.setScalar(0.6 + t * 1.6);
        p.material.opacity = 0.45 * (1 - t);
      });
    }

    return { apply, update, applied };
  }

  HR.decor = { create };
})();
