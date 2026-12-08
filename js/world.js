/* Sàn, vách kính, tường ngoài, khung cảnh thành phố và ánh sáng theo giờ. */
(function () {
  const HR = window.HR;
  const { box, cyl, ball, mesh, mat, BUILD } = HR.build;
  const { BOUNDS, ROOMS, WALLS, FURNITURE } = HR.layout;
  const W = BOUNDS.x2 - BOUNDS.x1, D = BOUNDS.z2 - BOUNDS.z1, MID_Z = (BOUNDS.z1 + BOUNDS.z2) / 2;

  function woodTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d');
    const tones = ['#d8b48a', '#d1ab80', '#dcbb93', '#cda67a', '#d5b086'];
    for (let row = 0; row < 16; row++) {
      let x = -((row * 97) % 200);
      while (x < 512) {
        g.fillStyle = tones[(row * 7 + Math.abs(x)) % tones.length];
        g.fillRect(x, row * 32, 199, 31);
        x += 200;
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(W / 8, D / 8);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  function floors(scene) {
    const floor = mesh(scene, new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.6 }), 0, 0, MID_Z);
    floor.rotation.x = -Math.PI / 2;
    floor.castShadow = false;
    for (const r of ROOMS) {
      const w = r.x2 - r.x1 - 0.3, d = r.z2 - r.z1 - 0.3;
      const tint = new THREE.Color(r.color).lerp(new THREE.Color(0xf3eee6), r.id === 'pantry' || r.id === 'lobby' ? 0.3 : 0.55);
      const m = box(scene, w, 0.03, d, tint.getHex(), (r.x1 + r.x2) / 2, 0.012, (r.z1 + r.z2) / 2);
      m.castShadow = false;
      const sign = HR.label(r.name.toUpperCase(), { size: 38, scale: 2.5, bg: '#' + new THREE.Color(r.color).multiplyScalar(0.7).getHexString() });
      sign.material.opacity = 0.92;
      sign.position.set((r.x1 + r.x2) / 2, 3, r.z1 + 1);
      scene.add(sign);
    }
  }

  function partitions(scene) {
    const glass = { transparent: true, opacity: 0.2, roughness: 0.08, metalness: 0.2, depthWrite: false };
    for (const s of WALLS) {
      const alongX = s.z1 === s.z2;
      const len = alongX ? s.x2 - s.x1 : s.z2 - s.z1;
      const cx = (s.x1 + s.x2) / 2, cz = (s.z1 + s.z2) / 2;
      const size = (l, h, t) => (alongX ? [l, h, t] : [t, h, l]);
      box(scene, ...size(len, 0.34, 0.16), 0xf0ece4, cx, 0.17, cz);
      const pane = box(scene, ...size(len, 1.7, 0.04), 0xbfe6f5, cx, 1.19, cz, glass);
      pane.receiveShadow = false;
      box(scene, ...size(len, 0.07, 0.12), 0x2a2f3a, cx, 2.07, cz);
      const posts = Math.max(1, Math.round(len / 2.2));
      for (let i = 0; i <= posts; i++) {
        const t = -len / 2 + (len * i) / posts;
        box(scene, 0.08, 1.75, 0.08, 0x2a2f3a, cx + (alongX ? t : 0), 1.2, cz + (alongX ? 0 : t));
      }
    }
  }

  /* Mỗi mặt có bản cao (cửa sổ) và bản thấp; mặt quay về camera dùng bản thấp để nhìn vào trong. */
  function outerWalls(scene) {
    const sides = [
      { n: [0, -1], len: W, pos: [0, BOUNDS.z1], ry: 0 },
      { n: [0, 1], len: W, pos: [0, BOUNDS.z2], ry: Math.PI, door: [-(1.5), 3.2] },
      { n: [-1, 0], len: D, pos: [BOUNDS.x1, MID_Z], ry: Math.PI / 2 },
      { n: [1, 0], len: D, pos: [BOUNDS.x2, MID_Z], ry: -Math.PI / 2 },
    ];
    return sides.map((side) => {
      const make = (h) => {
        const g = new THREE.Group();
        g.position.set(side.pos[0], 0, side.pos[1]);
        g.rotation.y = side.ry;
        const parts = side.door
          ? [[-side.len / 2, side.door[0] - side.door[1] / 2], [side.door[0] + side.door[1] / 2, side.len / 2]]
          : [[-side.len / 2, side.len / 2]];
        for (const [a, b] of parts) {
          const len = b - a, c = (a + b) / 2;
          if (h < 1) { box(g, len, h, 0.3, 0xe9e4da, c, h / 2, -0.15); continue; }
          box(g, len, 0.9, 0.3, 0xe9e4da, c, 0.45, -0.15);
          box(g, len, 0.5, 0.3, 0xe9e4da, c, 3.15, -0.15);
          box(g, len, 2, 0.04, 0xaee0ff, c, 1.9, -0.15, { transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false });
          const n = Math.round(len / 2.6);
          for (let i = 0; i <= n; i++) box(g, 0.14, 2.05, 0.34, 0x2a2f3a, a + (len * i) / n, 1.9, -0.15);
        }
        scene.add(g);
        return g;
      };
      return { n: side.n, tall: make(3.4), low: make(0.5) };
    });
  }

  function outside(scene) {
    const ground = box(scene, 220, 0.4, 220, 0x8fa58a, 0, -0.45, 0);
    ground.castShadow = false;
    box(scene, W + 3, 0.2, D + 3, 0xb9b2a6, 0, -0.14, MID_Z);
    box(scene, 220, 0.05, 7, 0x474b55, 0, -0.22, 27);
    for (let x = -60; x <= 60; x += 6) box(scene, 2.4, 0.02, 0.2, 0xf4e7b0, x, -0.18, 27);
    for (let x = -36; x <= 36; x += 8) {
      if (Math.abs(x - 1) < 5) continue;
      cyl(scene, 0.2, 0.28, 1.6, 0x6b4a2e, x, 0.6, 22);
      ball(scene, 1.2, 0x4c9a64, x, 2.1, 22);
    }
    const tones = [0xb8c4d6, 0xd9cdbd, 0x9fb4c7, 0xc7b6c9, 0xaebfae];
    for (let i = 0; i < 22; i++) {
      const h = 6 + ((i * 37) % 17), x = -72 + i * 7, z = -42 - ((i * 13) % 16);
      const b = box(scene, 5, h, 5, tones[i % 5], x, h / 2 - 0.3, z);
      b.castShadow = false;
      for (let y = 1.5; y < h - 1; y += 1.8) box(scene, 4.2, 0.6, 0.05, 0xdff3ff, x, y, z + 2.52, { emissive: 0x35536b });
    }
  }

  function lights(scene) {
    const hemi = new THREE.HemisphereLight(0xeaf4ff, 0x8d7a66, 1.35);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffffff, 1.9);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 28, bottom: -28, near: 5, far: 100 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    scene.add(sun);
    const stops = [[480, 0xffe3c2, 0xbfe0ff, -24], [720, 0xffffff, 0x9fd0ff, 0], [960, 0xffe8c4, 0xaed4f5, 18], [1050, 0xff9d5c, 0xf3b48c, 30]];
    const sky = new THREE.Color();
    scene.background = sky;
    return (minutes) => {
      let i = 0;
      while (i < stops.length - 2 && minutes > stops[i + 1][0]) i++;
      const a = stops[i], b = stops[i + 1], t = Math.max(0, Math.min(1, (minutes - a[0]) / (b[0] - a[0])));
      sun.color.set(a[1]).lerp(new THREE.Color(b[1]), t);
      sky.set(a[2]).lerp(new THREE.Color(b[2]), t);
      sun.position.set(a[3] + (b[3] - a[3]) * t, 34, 16);
    };
  }

  function build(scene) {
    floors(scene);
    partitions(scene);
    const walls = outerWalls(scene);
    outside(scene);
    for (const f of FURNITURE) {
      const g = new THREE.Group();
      g.position.set(f.x, 0, f.z);
      g.rotation.y = (f.rot * Math.PI) / 180;
      BUILD[f.type](g, f);
      scene.add(g);
    }
    const setTime = lights(scene);
    return {
      setTime,
      cutaway(yaw) {
        for (const s of walls) {
          const front = s.n[0] * Math.sin(yaw) + s.n[1] * Math.cos(yaw) > -0.25;
          s.tall.visible = !front;
          s.low.visible = front;
        }
      },
    };
  }

  HR.world = { build, mat };
})();
