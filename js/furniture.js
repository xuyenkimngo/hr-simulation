/* Dựng đồ đạc và nhân vật bằng khối 3D cơ bản (không cần file asset). */
(function () {
  const HR = window.HR;
  const mats = new Map(), geos = new Map();

  function mat(color, opts) {
    const key = color + JSON.stringify(opts || {});
    if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.75 }, opts || {})));
    return mats.get(key);
  }
  function geo(key, make) {
    if (!geos.has(key)) geos.set(key, make());
    return geos.get(key);
  }
  function mesh(parent, geometry, material, x, y, z) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = !material.transparent;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  const box = (p, w, h, d, color, x, y, z, o) => mesh(p, geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), mat(color, o), x, y, z);
  const cyl = (p, rt, rb, h, color, x, y, z, o) => mesh(p, geo(`c${rt},${rb},${h}`, () => new THREE.CylinderGeometry(rt, rb, h, 20)), mat(color, o), x, y, z);
  const ball = (p, r, color, x, y, z, o) => mesh(p, geo(`s${r}`, () => new THREE.SphereGeometry(r, 18, 14)), mat(color, o), x, y, z);
  const glow = (color, k) => ({ emissive: color, emissiveIntensity: k || 0.7 });

  const WOOD = 0xc99b6d, WHITE = 0xf2efe9, DARK = 0x2a2f3a, METAL = 0x9aa3ad, GREEN = 0x3f8f5a;

  function chair(g, color) {
    box(g, 0.6, 0.1, 0.58, color || 0x3b4252, 0, 0.5, 0);
    box(g, 0.58, 0.62, 0.09, color || 0x3b4252, 0, 0.88, -0.28);
    cyl(g, 0.05, 0.05, 0.42, METAL, 0, 0.26, 0);
    cyl(g, 0.3, 0.3, 0.05, DARK, 0, 0.05, 0);
  }
  function monitor(g, x) {
    box(g, 0.72, 0.44, 0.05, DARK, x, 1.15, -0.2);
    box(g, 0.66, 0.38, 0.01, 0x7fd0ff, x, 1.15, -0.17, glow(0x2a7fb8));
    box(g, 0.07, 0.18, 0.07, METAL, x, 0.88, -0.22);
    box(g, 0.26, 0.02, 0.18, METAL, x, 0.8, -0.2);
  }
  function legs(g, w, d, h, color) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.08, h, 0.08, color || DARK, (sx * (w - 0.18)) / 2, h / 2, (sz * (d - 0.18)) / 2);
  }

  const BUILD = {
    desk(g, f) {
      box(g, 1.8, 0.08, 0.9, WHITE, 0, 0.75, 0);
      legs(g, 1.8, 0.9, 0.72);
      if (f.dual) { monitor(g, -0.38); monitor(g, 0.38); } else monitor(g, 0);
      box(g, 0.55, 0.03, 0.18, 0x41485a, 0, 0.81, 0.18);
      cyl(g, 0.06, 0.05, 0.13, 0xe0705c, 0.72, 0.86, 0.15);
      const seat = new THREE.Group();
      chair(seat);
      seat.position.set(0, 0, 0.95);
      seat.rotation.y = Math.PI;
      g.add(seat);
    },
    bossDesk(g) {
      box(g, 2.8, 0.12, 1.2, 0x6e472c, 0, 0.78, 0);
      box(g, 2.6, 0.66, 0.08, 0x59371f, 0, 0.39, 0.48);
      legs(g, 2.8, 1.2, 0.74, 0x59371f);
      monitor(g, 0.6);
      box(g, 0.45, 0.03, 0.32, WHITE, -0.5, 0.86, 0.1);
      const seat = new THREE.Group();
      chair(seat, 0x3a2219);
      seat.position.z = -1.25;
      seat.scale.setScalar(1.2);
      g.add(seat);
    },
    chair: (g) => chair(g, 0x4a6280),
    table(g, f) {
      box(g, f.w, 0.1, f.d, WOOD, 0, 0.76, 0);
      for (const s of [-1, 1]) box(g, 0.14, 0.72, f.d * 0.55, DARK, s * (f.w / 2 - 0.5), 0.36, 0);
      box(g, 0.5, 0.04, 0.34, DARK, 0, 0.83, 0);
      cyl(g, 0.07, 0.06, 0.18, 0x8fd0e8, f.w * 0.28, 0.9, 0.15);
    },
    roundTable(g) {
      cyl(g, 0.7, 0.7, 0.07, WHITE, 0, 0.75, 0);
      cyl(g, 0.07, 0.07, 0.72, METAL, 0, 0.36, 0);
      cyl(g, 0.35, 0.35, 0.05, DARK, 0, 0.03, 0);
      ball(g, 0.09, 0xf2a93b, 0.2, 0.87, 0.1);
      ball(g, 0.09, 0xd9534f, 0.04, 0.87, 0.18);
    },
    sofa(g) {
      const c = 0x3f6f8f;
      box(g, 2.6, 0.34, 1, c, 0, 0.28, 0);
      box(g, 2.6, 0.62, 0.26, c, 0, 0.72, -0.38);
      for (const s of [-1, 1]) box(g, 0.24, 0.56, 1, c, s * 1.2, 0.5, 0);
      for (const s of [-1, 1]) box(g, 1.04, 0.14, 0.7, 0x4f86a8, s * 0.54, 0.52, 0.12);
      box(g, 0.44, 0.36, 0.14, 0xf2c14e, -0.7, 0.76, -0.2).rotation.x = -0.2;
    },
    coffeeTable(g) {
      box(g, 1.2, 0.08, 0.7, WOOD, 0, 0.42, 0);
      legs(g, 1.2, 0.7, 0.4);
      box(g, 0.36, 0.03, 0.26, 0xe86a7a, -0.2, 0.48, 0);
    },
    plant(g, f) {
      cyl(g, 0.3, 0.22, 0.5, (f.x + f.z) % 2 > 0 ? WHITE : 0xb9744f, 0, 0.25, 0);
      cyl(g, 0.05, 0.05, 0.5, 0x6b4a2e, 0, 0.7, 0);
      ball(g, 0.36, GREEN, 0, 1.1, 0);
      ball(g, 0.25, 0x56a86c, 0.2, 1.35, 0.06);
      ball(g, 0.22, 0x2f7a49, -0.2, 1.28, -0.08);
    },
    cabinet(g) {
      box(g, 1.6, 1.15, 0.6, 0xd9d4ca, 0, 0.575, 0);
      for (const x of [-0.4, 0.4]) for (const y of [0.35, 0.82]) box(g, 0.34, 0.05, 0.04, DARK, x, y, 0.32);
      box(g, 0.4, 0.3, 0.3, 0xe86a7a, -0.35, 1.3, 0);
    },
    shelf(g) {
      box(g, 2.2, 1.9, 0.1, 0x8a6244, 0, 0.95, -0.24);
      const colors = [0xd9534f, 0x3f6f8f, 0xf2c14e, GREEN, 0x8f6fd1];
      for (let row = 0; row < 3; row++) {
        box(g, 2.2, 0.07, 0.55, WOOD, 0, 0.35 + row * 0.6, 0);
        for (let i = 0; i < 9; i++) box(g, 0.13, 0.34 + ((i + row) % 3) * 0.05, 0.34, colors[(i + row) % 5], -0.9 + i * 0.2, 0.57 + row * 0.6, 0);
      }
      for (const s of [-1, 1]) box(g, 0.08, 1.9, 0.55, 0x8a6244, s * 1.1, 0.95, 0);
    },
    printer(g) {
      box(g, 1, 0.65, 0.8, 0xcfd3d8, 0, 0.33, 0);
      box(g, 0.9, 0.34, 0.72, DARK, 0, 0.83, 0);
      box(g, 0.55, 0.03, 0.4, WHITE, 0, 1.02, 0.1);
      box(g, 0.12, 0.05, 0.03, 0x4ade80, 0.3, 0.86, 0.37, glow(0x22c55e));
    },
    counter(g, f) {
      box(g, 4, 0.86, 0.8, 0x34495e, 0, 0.43, 0);
      box(g, 4.1, 0.08, 0.88, WHITE, 0, 0.9, 0);
      if (!f.coffee) return;
      box(g, 0.7, 0.62, 0.5, 0xc0392b, -0.6, 1.25, 0);
      box(g, 0.5, 0.1, 0.36, DARK, -0.6, 1.62, 0);
      cyl(g, 0.08, 0.07, 0.16, WHITE, -0.6, 1.02, 0.3);
      box(g, 0.7, 0.4, 0.45, METAL, 0.7, 1.14, 0);
      for (let i = 0; i < 4; i++) cyl(g, 0.07, 0.06, 0.15, [0xf2c14e, WHITE, 0x48c9a9, 0xe86a7a][i], 1.4 + (i % 2) * 0.2, 1.02, -0.15 + (i > 1 ? 0.3 : 0));
    },
    fridge(g) {
      box(g, 1, 2, 0.9, 0xdfe4e8, 0, 1, 0);
      box(g, 0.98, 0.02, 0.02, DARK, 0, 1.3, 0.46);
      for (const y of [1.65, 0.9]) box(g, 0.06, 0.4, 0.07, METAL, -0.34, y, 0.49);
    },
    reception(g) {
      box(g, 4.2, 1.05, 0.4, 0x2c3e66, 0, 0.53, -0.3);
      box(g, 4.4, 0.08, 0.7, WHITE, 0, 1.1, -0.2);
      box(g, 3.6, 0.06, 0.03, 0xf2c14e, 0, 0.7, -0.52, glow(0xd49a20));
      box(g, 0.6, 0.38, 0.05, DARK, 0.9, 1.34, 0);
      cyl(g, 0.12, 0.09, 0.22, WHITE, -1.5, 1.25, -0.2);
      ball(g, 0.2, 0xe86a7a, -1.5, 1.5, -0.2);
    },
    whiteboard(g) {
      box(g, 2.6, 1.35, 0.08, METAL, 0, 1.45, 0);
      box(g, 2.46, 1.21, 0.02, 0xffffff, 0, 1.45, 0.05);
      [0xe86a7a, 0x3f6f8f, GREEN, 0xf2a93b].forEach((c, i) => box(g, 0.34, 0.28, 0.01, c, -0.85 + i * 0.55, 1.75 - (i % 2) * 0.45, 0.07));
      for (const s of [-1, 1]) box(g, 0.07, 0.8, 0.07, METAL, s * 1.1, 0.4, 0);
    },
    screen(g) {
      box(g, 3, 1.6, 0.1, 0x11151c, 0, 1.6, 0);
      box(g, 2.84, 1.44, 0.02, 0x1d3a63, 0, 1.6, 0.06, glow(0x14304f));
      [0.4, 0.7, 0.55, 0.95].forEach((h, i) => box(g, 0.26, h, 0.01, 0x48c9a9, -0.7 + i * 0.45, 1.0 + h / 2, 0.08, glow(0x2a9d84)));
    },
    rack(g) {
      box(g, 0.9, 2.1, 0.9, 0x151a22, 0, 1.05, 0);
      for (let i = 0; i < 7; i++) for (const side of [-1, 1]) {
        const color = i % 3 ? 0x4ade80 : 0x38bdf8;
        box(g, 0.76, 0.18, 0.02, 0x3a4556, 0, 0.3 + i * 0.26, side * 0.46);
        box(g, 0.07, 0.05, 0.02, color, 0.26, 0.3 + i * 0.26, side * 0.48, glow(color, 1.2));
      }
    },
    pingpong(g) {
      box(g, 2.8, 0.08, 1.5, 0x1f7a5a, 0, 0.76, 0);
      legs(g, 2.8, 1.5, 0.73);
      box(g, 0.04, 0.17, 1.6, WHITE, 0, 0.88, 0);
      ball(g, 0.06, 0xffa530, 0.7, 0.86, 0.2);
    },
    cooler(g) {
      box(g, 0.5, 0.95, 0.5, WHITE, 0, 0.48, 0);
      cyl(g, 0.23, 0.23, 0.55, 0x7fc8f0, 0, 1.25, 0, { transparent: true, opacity: 0.75 });
    },
    podium(g) {
      box(g, 0.9, 1.1, 0.6, 0x8a6244, 0, 0.55, 0);
      box(g, 1, 0.07, 0.7, WOOD, 0, 1.14, 0);
      cyl(g, 0.02, 0.02, 0.35, DARK, 0.25, 1.35, 0);
      ball(g, 0.07, DARK, 0.25, 1.55, 0);
    },
    beanbag(g) {
      ball(g, 0.5, 0xe86a7a, 0, 0.3, 0).scale.set(1, 0.65, 1);
      ball(g, 0.32, 0xf0808c, 0, 0.55, -0.15);
    },
    rug(g, f) {
      const m = box(g, f.w, 0.02, f.d, f.color, 0, 0.035, 0);
      m.castShadow = false;
    },
    timeclock(g) {
      box(g, 0.16, 0.55, 0.45, DARK, 0, 1.35, 0);
      box(g, 0.02, 0.2, 0.3, 0x38bdf8, 0.1, 1.45, 0, glow(0x0ea5e9));
      box(g, 0.1, 1.1, 0.1, METAL, 0, 0.55, 0);
    },
    lamp(g) {
      cyl(g, 0.012, 0.012, 1, DARK, 0, 3.1, 0);
      cyl(g, 0.1, 0.32, 0.25, 0xf2c14e, 0, 2.55, 0);
      ball(g, 0.11, 0xfff3c4, 0, 2.43, 0, glow(0xffe08a, 1.3));
    },
    altar(g) {
      const RED = 0x9e1f24, GOLD = 0xe7b84b;
      const shine = { metalness: 0.55, roughness: 0.3 };
      box(g, 1.2, 0.55, 0.7, RED, 0, 0.28, 0);
      box(g, 1.28, 0.06, 0.76, GOLD, 0, 0.58, 0, shine);
      box(g, 1.2, 1, 0.08, RED, 0, 1.1, -0.31);
      box(g, 1.34, 0.12, 0.2, GOLD, 0, 1.64, -0.31, shine);
      for (const x of [-0.26, 0.26]) {
        cyl(g, 0.11, 0.17, 0.28, x < 0 ? 0xd9363e : 0x2f8f5a, x, 0.75, -0.12);
        ball(g, 0.11, 0xf1c7a3, x, 0.98, -0.12);
        ball(g, 0.07, GOLD, x, 1.09, -0.12, shine);
      }
      cyl(g, 0.15, 0.1, 0.14, GOLD, 0, 0.68, 0.12, shine);
    },
    xmasTree(g) {
      cyl(g, 0.32, 0.25, 0.4, 0xb03a30, 0, 0.2, 0);
      cyl(g, 0.1, 0.1, 0.3, 0x6b4a2e, 0, 0.5, 0);
      cyl(g, 0.12, 0.8, 0.9, 0x1f6b45, 0, 0.95, 0);
      cyl(g, 0.1, 0.65, 0.8, 0x25774d, 0, 1.45, 0);
      cyl(g, 0.02, 0.45, 0.75, 0x2c8457, 0, 1.95, 0);
    },
    buffet(g) {
      box(g, 2.4, 0.1, 1.1, 0xffffff, 0, 0.79, 0);
      box(g, 2.3, 0.4, 1, 0xf3d9df, 0, 0.55, 0);
      legs(g, 2.4, 1.1, 0.4);
    },
    logo(g) {
      box(g, 4.6, 1.9, 0.16, 0x1f2d4d, 0, 0.95, 0);
      const text = HR.label('★ SAO MAI', { size: 64, color: '#ffd76a', bg: null, scale: 3.6 });
      // Gắn chữ phẳng lên mặt tường (không dùng sprite) để không trôi khi xoay camera.
      const face = new THREE.MeshBasicMaterial({ map: text.material.map, transparent: true, toneMapped: false });
      mesh(g, new THREE.PlaneGeometry(text.scale.x, text.scale.y), face, 0, 1.4, 0.1).castShadow = false;
    },
  };

  /* Nhãn chữ luôn quay về camera. */
  HR.label = function (text, opts) {
    const o = Object.assign({ size: 40, color: '#ffffff', bg: 'rgba(22,28,45,0.78)', scale: 1.8 }, opts || {});
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');
    const font = `700 ${o.size}px "Segoe UI", system-ui, sans-serif`;
    ctx.font = font;
    c.width = Math.ceil(ctx.measureText(text).width + o.size);
    c.height = Math.ceil(o.size * 1.6);
    ctx.font = font;
    if (o.bg) {
      ctx.fillStyle = o.bg;
      ctx.beginPath();
      ctx.roundRect(0, 0, c.width, c.height, c.height / 2);
      ctx.fill();
    }
    ctx.fillStyle = o.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, c.width / 2, c.height / 2 + 2);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, toneMapped: false }));
    const h = (o.scale * c.height) / 300;
    s.scale.set((h * c.width) / c.height, h, 1);
    s.renderOrder = 10;
    return s;
  };

  HR.build = { mat, box, cyl, ball, mesh, BUILD };
})();
