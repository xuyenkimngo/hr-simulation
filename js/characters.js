/* Nhân vật low-poly có khớp tay chân để đi và ngồi. */
(function () {
  const HR = window.HR;
  const { box, ball, cyl } = HR.build;

  function limb(parent, x, y, len, thick, color, endColor) {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    box(pivot, thick, len, thick, color, 0, -len / 2, 0);
    ball(pivot, thick * 0.55, endColor, 0, -len, thick * 0.15);
    parent.add(pivot);
    return pivot;
  }

  function create(look) {
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);
    const legL = limb(body, -0.14, 0.72, 0.64, 0.2, look.pants, 0x1b1b1f);
    const legR = limb(body, 0.14, 0.72, 0.64, 0.2, look.pants, 0x1b1b1f);
    cyl(body, 0.25, 0.3, 0.68, look.shirt, 0, 1.06, 0);
    ball(body, 0.25, look.shirt, 0, 1.4, 0).scale.set(1.05, 0.6, 0.95);
    const armL = limb(body, -0.35, 1.38, 0.55, 0.14, look.shirt, look.skin);
    const armR = limb(body, 0.35, 1.38, 0.55, 0.14, look.shirt, look.skin);
    ball(body, 0.29, look.skin, 0, 1.76, 0);
    for (const s of [-1, 1]) ball(body, 0.035, 0x1a1a1a, s * 0.1, 1.78, 0.27);
    box(body, 0.1, 0.025, 0.02, 0xb05a52, 0, 1.66, 0.28);
    const cap = ball(body, 0.31, look.hair, 0, 1.85, -0.05);
    cap.scale.set(1, 0.75, 1);
    if (look.style === 'long') box(body, 0.54, 0.5, 0.18, look.hair, 0, 1.62, -0.22);
    if (look.style === 'bun') ball(body, 0.15, look.hair, 0, 2.06, -0.14);
    root.userData = { body, legL, legR, armL, armR, phase: Math.random() * 6, seated: false };
    return root;
  }

  function sit(person) {
    const u = person.userData;
    u.seated = true;
    u.body.position.y = -0.16;
    u.legL.rotation.x = u.legR.rotation.x = -Math.PI / 2;
    u.armL.rotation.x = u.armR.rotation.x = -0.9;
  }

  function animate(person, dt, moving) {
    const u = person.userData;
    u.phase += dt * (moving ? 10 : 2);
    if (u.seated) {
      u.armL.rotation.x = -0.9 + Math.sin(u.phase * 4) * 0.07;
      u.armR.rotation.x = -0.9 + Math.sin(u.phase * 4 + 2) * 0.07;
      return;
    }
    const swing = moving ? Math.sin(u.phase) * 0.65 : 0;
    u.legL.rotation.x = swing;
    u.legR.rotation.x = -swing;
    u.armL.rotation.x = -swing * 0.8;
    u.armR.rotation.x = swing * 0.8;
    u.body.position.y = moving ? Math.abs(Math.cos(u.phase)) * 0.06 : Math.sin(u.phase) * 0.012;
  }

  HR.characters = { create, sit, animate };
})();
