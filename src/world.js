import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { builders, C } from './machines.js';

export function createWorld(canvas, { reduced }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const ground = 0x0f2a2e;
  scene.background = new THREE.Color(ground);
  scene.fog = new THREE.Fog(ground, 30, 100);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.2); sun.position.set(6, 12, 8); scene.add(sun);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 200);

  const say = id => text => { document.getElementById(`status-${id}`).textContent = text; };
  const machines = Object.entries(builders).map(([id, build], i) => {
    const m = build(say(id));
    m.id = id;
    m.home = new THREE.Vector3(i * 20, 0, i % 2 ? -6 : 0);
    m.group.position.copy(m.home);
    scene.add(m.group);
    return m;
  });

  // The line that joins the machines, with packets travelling along it.
  const path = new THREE.CatmullRomCurve3(machines.map(m => m.home.clone().setY(-0.45)));
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(path, 300, 0.09, 8), new THREE.MeshStandardMaterial({ color: C.steel })));
  const packets = Array.from({ length: 14 }, () => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), new THREE.MeshStandardMaterial({ color: C.accent, emissive: C.accent, emissiveIntensity: 0.6 }));
    scene.add(p); return p;
  });
  const floor = new THREE.GridHelper(240, 120, 0x1f4449, 0x17393e); floor.position.set(50, -1.4, 0); scene.add(floor);

  const id2yaw = { proofloop: -0.7 };
  let width = 0, height = 0, index = 0, shown = 0, drag = 0, dragging = null, moved = 0;
  const pointer = new THREE.Vector2();
  function resize() {
    width = canvas.clientWidth; height = canvas.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
  }
  addEventListener('resize', resize); resize();
  addEventListener('pointermove', e => {
    pointer.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
    if (dragging !== null) { drag += (e.clientX - dragging) * 0.008; moved += Math.abs(e.clientX - dragging); dragging = e.clientX; }
  });
  canvas.addEventListener('pointerdown', e => { dragging = e.clientX; moved = 0; });
  addEventListener('pointercancel', () => (dragging = null));
  addEventListener('pointerup', () => {
    if (dragging !== null && moved < 6 && index > 0.6) machines[Math.round(index) - 1]?.act();
    dragging = null;
  });

  const pos = new THREE.Vector3(), aim = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  // Station 0 is the overview; station n looks at machine n-1.
  function view(i, outPos, outAim) {
    const narrow = width < 861;
    if (i === 0) { outPos.set(narrow ? -26 : -19, narrow ? 20 : 13, narrow ? 36 : 22); outAim.set(narrow ? 14 : 19, 0, -4); return; }
    const h = machines[i - 1].home;
    const d = narrow ? Math.max(20, 10.5 / camera.aspect) : 15.5;
    outPos.set(h.x, h.y + d * 0.36, h.z + d); outAim.set(h.x, h.y + 1.4, h.z);
  }

  const timer = new THREE.Timer(); timer.connect(document);
  renderer.setAnimationLoop(() => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05), t = timer.getElapsed();
    shown = reduced ? index : shown + (index - shown) * Math.min(1, dt * 5);
    const lo = Math.floor(shown), hi = Math.min(lo + 1, machines.length);
    let f = shown - lo; f = f * f * (3 - 2 * f);
    view(lo, pos, aim); view(hi, a, b); pos.lerp(a, f); aim.lerp(b, f);
    if (!reduced) { pos.x += pointer.x * 1.2; pos.y -= pointer.y * 0.8; }
    camera.position.copy(pos); camera.lookAt(aim);
    // Shift the picture so the text column never covers the machine.
    const k = Math.min(shown, 1), narrow = width < 861;
    camera.setViewOffset(width, height, narrow ? 0 : -width * (0.27 - 0.07 * k), narrow ? height * (0.17 + 0.03 * k) : 0, width, height);

    if (dragging === null) drag *= 1 - Math.min(1, dt * 1.5);
    const near = Math.round(shown) - 1;
    machines.forEach((m, i) => {
      m.group.rotation.y = (id2yaw[m.id] ?? 0) + (i === near ? drag : 0);
      if (Math.abs(i - near) < 3 || shown < 1) m.update(reduced ? 0 : t, dt);
    });
    packets.forEach((p, i) => { const u = ((reduced ? 0 : t * 0.025) + i / packets.length) % 1; path.getPointAt(u, p.position); p.rotation.set(u * 30, u * 20, 0); });
    renderer.render(scene, camera);
  });

  return {
    setIndex(v) { index = v; },
    act(id) { machines.find(m => m.id === id)?.act(); },
  };
}
