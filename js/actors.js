/* Người chơi, đồng nghiệp, người đi theo và các dấu chỉ đường trong cảnh 3D. */
(function () {
  const HR = window.HR;
  const C = HR.characters;
  const { NPCS, EXTRAS } = HR.people;
  const { SPAWN, STATIONS } = HR.layout;
  const rad = (d) => (d * Math.PI) / 180;

  function turn(obj, angle, dt) {
    let d = angle - obj.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    obj.rotation.y += d * Math.min(1, dt * 14);
  }

  /* Đi thẳng về điểm đích; trả về true khi đã tới. */
  function stepToward(obj, p, speed, dt) {
    const dx = p.x - obj.position.x, dz = p.z - obj.position.z, d = Math.hypot(dx, dz);
    if (d < 0.05) return true;
    const k = Math.min(1, (speed * dt) / d);
    obj.position.x += dx * k;
    obj.position.z += dz * k;
    turn(obj, Math.atan2(dx, dz), dt);
    return k === 1;
  }

  function create(scene) {
    const player = C.create({ shirt: 0xe5566f, pants: 0x1f2a44, hair: 0x241710, skin: 0xf1c7a3, style: 'short' });
    player.position.set(SPAWN.x, 0, SPAWN.z);
    player.rotation.y = Math.PI;
    const tag = HR.label('Bạn (HR)', { scale: 1.5, bg: 'rgba(229,86,111,0.92)' });
    tag.position.y = 2.55;
    player.add(tag);
    scene.add(player);

    const npcs = {};
    const place = (def) => {
      const obj = C.create(def);
      obj.position.set(def.x, 0, def.z);
      obj.rotation.y = rad(def.face);
      if (def.seated) C.sit(obj);
      if (def.name) {
        const l = HR.label(def.name, { size: 34, scale: 1.4 });
        l.position.y = 2.45;
        obj.add(l);
      }
      scene.add(obj);
      return { def, obj, follow: false, trail: [], leg: 0, moving: false };
    };
    for (const id in NPCS) npcs[id] = place(NPCS[id]);
    const extras = EXTRAS.map(place);

    const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.68, 32), new THREE.MeshBasicMaterial({ color: 0xffc53d, side: THREE.DoubleSide, toneMapped: false }));
    ring.rotation.x = -Math.PI / 2;
    scene.add(ring);
    const diamond = new THREE.OctahedronGeometry(0.26);
    const markers = Array.from({ length: 20 }, () => {
      const m = new THREE.Mesh(diamond, new THREE.MeshBasicMaterial({ color: 0x4ea8ff, depthTest: false, toneMapped: false }));
      m.renderOrder = 9;
      m.visible = false;
      scene.add(m);
      return m;
    });
    const dotGeo = new THREE.CircleGeometry(0.1, 12);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xffb11a, toneMapped: false });
    const dots = Array.from({ length: 60 }, () => {
      const m = new THREE.Mesh(dotGeo, dotMat);
      m.rotation.x = -Math.PI / 2;
      m.visible = false;
      scene.add(m);
      return m;
    });

    /* Vị trí hiện tại của một đích 'st:x' hoặc 'npc:x'. */
    function pointOf(at) {
      const [kind, id] = at.split(':');
      if (kind === 'st') return { x: STATIONS[id].x, z: STATIONS[id].z, name: STATIONS[id].name };
      const n = npcs[id];
      return { x: n.obj.position.x, z: n.obj.position.z, name: n.def.name };
    }

    function follow(id) {
      const n = npcs[id];
      n.follow = true;
      n.trail = [{ x: n.obj.position.x, z: n.obj.position.z }];
      const path = HR.nav.findPath(n.trail[0], player.position, 0.8);
      if (path) n.trail.push(...path);
    }
    function release(id) {
      const n = npcs[id];
      n.follow = false;
      n.moving = false;
      n.trail = [];
    }

    function updateOthers(dt) {
      for (const id in npcs) {
        const n = npcs[id];
        if (n.follow) {
          const trail = n.trail;
          const last = trail[trail.length - 1];
          if (!last || Math.hypot(player.position.x - last.x, player.position.z - last.z) > 0.4) trail.push({ x: player.position.x, z: player.position.z });
          const far = Math.hypot(player.position.x - n.obj.position.x, player.position.z - n.obj.position.z) > 1.4;
          n.moving = far;
          if (far) while (trail.length && stepToward(n.obj, trail[0], 5.4, dt)) trail.shift();
        }
        C.animate(n.obj, dt, n.moving);
      }
      for (const e of extras) {
        const way = e.def.walk;
        if (way && stepToward(e.obj, { x: way[e.leg][0], z: way[e.leg][1] }, 1.6, dt)) e.leg = (e.leg + 1) % way.length;
        C.animate(e.obj, dt, !!way);
      }
    }

    function showMarkers(targets, time) {
      markers.forEach((m, i) => {
        const t = targets[i];
        m.visible = !!t;
        if (!t) return;
        m.position.set(t.x, 2.95 + Math.sin(time * 3 + i) * 0.14, t.z);
        m.rotation.y = time * 2;
        m.material.color.set(t.main ? 0xffb11a : 0x4ea8ff);
        m.scale.setScalar(t.main ? 1.35 : 0.9);
      });
      const main = targets.find((t) => t.main);
      ring.visible = !!main;
      if (main) {
        ring.position.set(main.x, 0.07, main.z);
        ring.scale.setScalar(1 + Math.sin(time * 5) * 0.12);
      }
    }

    function showGuide(path) {
      let n = 0, prev = { x: player.position.x, z: player.position.z };
      for (const p of path || []) {
        const len = Math.hypot(p.x - prev.x, p.z - prev.z);
        for (let d = 0.8; d < len && n < dots.length; d += 0.8) {
          dots[n].position.set(prev.x + ((p.x - prev.x) * d) / len, 0.08, prev.z + ((p.z - prev.z) * d) / len);
          dots[n++].visible = true;
        }
        prev = p;
      }
      for (; n < dots.length; n++) dots[n].visible = false;
    }

    function setVisible(id, visible) {
      npcs[id].obj.visible = visible;
    }

    const everyone = [player, ...Object.values(npcs).map((n) => n.obj), ...extras.map((e) => e.obj)];

    return { player, npcs, everyone, pointOf, follow, release, updateOthers, showMarkers, showGuide, setVisible, stepToward, turn };
  }

  HR.actors = { create };
})();
