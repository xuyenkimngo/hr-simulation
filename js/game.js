/* Khởi tạo cảnh 3D, camera, điều khiển và vòng lặp chính. */
(function () {
  const HR = window.HR;
  const { STATIONS, SPAWN } = HR.layout;
  const { nav, hud, audio, minigames } = HR;
  const $ = (id) => document.getElementById(id);
  const MINUTES_PER_SECOND = 1;
  const REACH = 2.4;

  const canvas = $('scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 300);
  const world = HR.world.build(scene);
  const actors = HR.actors.create(scene);
  const player = actors.player;
  const decor = HR.decor.create(scene, actors);

  let started = false, path = null, guide = null, guideAge = 1, hudAge = 1;
  let yaw = 0, dist = 17;
  const keys = new Set();
  const focus = new THREE.Vector3(SPAWN.x, 0, SPAWN.z - 2);

  const engine = HR.engine.create(onEvent);
  const state = engine.state;
  const paused = () => !started || state.over || !$('modal').hidden || !$('help').hidden;
  HR.fill = (text) => text.replace('{done}', state.tasks.filter((t) => t.status === 'done').length).replace('{morale}', Math.round(state.morale));

  const TEMP = { an: 'interview', bao: 'onboarding' };
  function syncTemps() {
    for (const [npc, id] of Object.entries(TEMP)) {
      const t = state.tasks.find((x) => x.def.id === id);
      actors.setVisible(npc, t.status === 'open' || (t.status === 'done' && npc === 'bao'));
    }
  }

  function onEvent(type, task, points) {
    if (type === 'open') {
      hud.toast(`Việc mới: ${task.def.icon} ${task.def.title}`, 'info');
      if (started) audio.play('new');
    } else if (type === 'missed') {
      hud.toast(`Trễ hạn: ${task.def.title}`, 'bad');
      audio.play('bad');
    } else if (type === 'done') {
      hud.toast(`✅ ${task.def.title}  +${points} điểm`, 'good');
      audio.play('done');
    } else if (type === 'end') {
      setTimeout(() => hud.end(engine), 700);
    }
    if (task && (type === 'done' || type === 'missed')) {
      for (const step of task.def.steps) if (step.follow) actors.release(step.follow);
    }
    if (task) guideAge = 1;
  }

  /* Thực hiện bước hiện tại của một công việc. */
  function perform(task) {
    const step = engine.current(task);
    const finish = (score) => {
      if (task.status !== 'open' || engine.current(task) !== step) return;
      if (step.say) hud.toast(`💬 ${step.say}`);
      if (step.decor) decor.apply(step.decor);
      if (step.follow) actors.follow(step.follow);
      if (step.release) actors.release(step.release);
      engine.completeStep(task, score);
      syncTemps();
    };
    path = null;
    keys.clear();
    if (!step.mini) {
      audio.play('click');
      return finish(null);
    }
    minigames.run(HR.content[step.mini], (score) => {
      if (score === null) return;
      if (task.def.steps.indexOf(step) < task.def.steps.length - 1) {
        hud.toast(score >= 0.7 ? '👍 Làm tốt!' : '😅 Cần cẩn thận hơn.', score >= 0.7 ? 'good' : '');
      }
      finish(score);
    });
  }

  const near = (p) => Math.hypot(p.x - player.position.x, p.z - player.position.z) <= REACH && nav.seesThroughWalls(player.position.x, player.position.z, p.x, p.z);

  function nearbyActions() {
    const list = [];
    const open = engine.open().sort((a, b) => (b === state.tracked) - (a === state.tracked));
    for (const t of open) {
      const step = engine.current(t);
      if (near(actors.pointOf(step.at))) list.push({ label: `${t.def.icon} ${step.label}`, run: () => perform(t) });
    }
    if (near(STATIONS.coffee)) {
      list.push({ label: '☕ Uống cà phê (+năng lượng)', run: () => {
        if (engine.coffee()) { audio.play('ok'); hud.toast('☕ Tỉnh cả người!', 'good'); } else hud.toast('Vừa uống rồi, đợi chút nhé.');
      } });
    }
    for (const id in actors.npcs) {
      const n = actors.npcs[id];
      if (!list.length && n.obj.visible && !n.follow && n.def.talk && near(n.obj.position)) {
        list.push({ label: `💬 Trò chuyện với ${n.def.name}`, run: () => hud.toast(`${n.def.name}: ${n.def.talk[Math.floor(Math.random() * n.def.talk.length)]}`) });
      }
    }
    return list;
  }

  function targets() {
    const out = [];
    for (const t of engine.open()) {
      const p = actors.pointOf(engine.current(t).at);
      const same = out.find((o) => o.x === p.x && o.z === p.z);
      if (same) same.main = same.main || t === state.tracked;
      else out.push({ x: p.x, z: p.z, main: t === state.tracked });
    }
    return out;
  }

  function track(task) {
    state.tracked = task;
    guideAge = 1;
    audio.play('click');
  }

  function autoWalk() {
    if (paused() || !state.tracked) return;
    path = nav.findPath(player.position, actors.pointOf(engine.current(state.tracked).at), 1.8);
  }

  function movePlayer(dt) {
    const speed = state.energy < 25 ? 3.4 : 5.6;
    let f = 0, r = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) f += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) f -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) r += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) r -= 1;
    if (f || r) {
      path = null;
      const len = Math.hypot(f, r);
      const dx = ((-Math.sin(yaw) * f + Math.cos(yaw) * r) / len) * speed * dt;
      const dz = ((-Math.cos(yaw) * f - Math.sin(yaw) * r) / len) * speed * dt;
      const p = player.position;
      if (!nav.blocked(p.x + dx, p.z)) p.x += dx;
      if (!nav.blocked(p.x, p.z + dz)) p.z += dz;
      actors.turn(player, Math.atan2(dx, dz), dt);
      return true;
    }
    if (path && path.length) {
      if (actors.stepToward(player, path[0], speed, dt)) path.shift();
      return true;
    }
    return false;
  }

  const clock = new THREE.Clock();
  let time = 0;
  function frame() {
    const dt = Math.min(0.05, clock.getDelta());
    time += dt;
    let moving = false;
    if (!paused()) {
      engine.advance(dt * MINUTES_PER_SECOND);
      moving = movePlayer(dt);
      actors.updateOthers(dt);
      syncTemps();
    }
    HR.characters.animate(player, dt, moving);

    const look = started ? new THREE.Vector3(player.position.x, 0.8, player.position.z) : new THREE.Vector3(-7, 0, 1);
    focus.lerp(look, started ? Math.min(1, dt * 6) : 1);
    if (!started) yaw = Math.sin(time * 0.15) * 0.35;
    const d = started ? dist : 46;
    camera.position.set(focus.x + Math.sin(yaw) * d * 0.6, focus.y + d * 0.8, focus.z + Math.cos(yaw) * d * 0.6);
    camera.lookAt(focus);
    world.cutaway(yaw);
    world.setTime(state.clock);

    decor.update(time);
    const marks = targets();
    actors.showMarkers(marks, time);
    guideAge += dt;
    if (guideAge > 0.3) {
      guideAge = 0;
      guide = state.tracked ? nav.findPath(player.position, actors.pointOf(engine.current(state.tracked).at), 1.8) : null;
      actors.showGuide(guide);
    }
    hudAge += dt;
    if (hudAge > 0.15 && started) {
      hudAge = 0;
      hud.update(engine, track);
      hud.minimap(player.position, marks);
    }
    hud.actions(paused() ? [] : nearbyActions());
    renderer.render(scene, camera);
  }

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  addEventListener('keydown', (e) => {
    if (e.code === 'Escape') {
      if (!$('modal').hidden) $('modal-close').click();
      else if (started) $('help').hidden = !$('help').hidden;
      return;
    }
    if (paused()) return;
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    keys.add(e.code);
    if (e.code === 'KeyE' && !e.repeat) {
      const a = nearbyActions()[0];
      if (a) a.run();
    }
    if (e.code === 'KeyF') autoWalk();
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  setInterval(() => {
    if (paused()) return;
    if (keys.has('KeyQ')) yaw -= 0.05;
    if (keys.has('KeyR')) yaw += 0.05;
  }, 30);

  let drag = null;
  const ray = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, lastX: e.clientX, moved: false };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || paused()) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) drag.moved = true;
    if (drag.moved) yaw -= (e.clientX - drag.lastX) * 0.006;
    drag.lastX = e.clientX;
  });
  canvas.addEventListener('pointerup', (e) => {
    if (drag && !drag.moved && e.button === 0 && !paused()) {
      ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), camera);
      const hit = ray.ray.intersectPlane(ground, new THREE.Vector3());
      if (hit) path = nav.findPath(player.position, hit, 0.5) || nav.findPath(player.position, hit, 1.6);
    }
    drag = null;
  });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    dist = Math.max(9, Math.min(36, dist + Math.sign(e.deltaY) * 1.5));
  }, { passive: false });

  const click = (id, fn) => $(id).addEventListener('click', (e) => { e.currentTarget.blur(); fn(e.currentTarget); });
  click('btn-start', () => {
    started = true;
    yaw = 0;
    $('start').hidden = true;
    $('ui').hidden = false;
    engine.refresh();
    syncTemps();
    audio.play('new');
    hud.toast('Chị Thảo: Chào buổi sáng! Quẹt thẻ chấm công trước nhé.');
  });
  click('btn-auto', autoWalk);
  click('btn-skip', () => engine.skip());
  click('btn-help', () => ($('help').hidden = false));
  click('btn-help-close', () => ($('help').hidden = true));
  click('btn-sound', (b) => (b.textContent = audio.toggle() ? '🔇' : '🔊'));
  click('btn-finish', () => {
    $('help').hidden = true;
    state.over = true;
    hud.end(engine);
  });
  click('btn-replay', () => location.reload());

  syncTemps();
  renderer.setAnimationLoop(frame);
  HR.debug = { engine, actors, decor, perform, autoWalk, camera: () => ({ yaw, dist }) };
})();
