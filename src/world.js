// The building: nine baked floors, stacked. Scrolling lifts upper floors away.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { behaviours } from './behaviours.js';

export const ORDER = ['roof', 'trace', 'rewind', 'proofloop', 'traceopt', 'logrotator', 'agentgit', 'studio', 'office'];
const GAP = 5.3;
const TEXT = { ink: '#4a3d5c', white: '#ffffff', coral: '#ef8a72' };
// Wall-top corner cap, tinted like each room's trim.
const CORNER = { trace: '#8fc4a5', rewind: '#e58fa6', proofloop: '#8fb5e4', traceopt: '#f6bd9a', logrotator: '#a996dc', agentgit: '#ee9a86', studio: '#f6bd9a', office: '#80b98c' };
const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

export async function createWorld(canvas, { reduced, onProgress, say }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(22, 1, 1, 400);
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const textures = new THREE.TextureLoader();
  let done = 0;

  // `vite build --mode preview` reads models as base64 JSON, for hosts that refuse .glb files.
  async function model(id) {
    if (import.meta.env.MODE !== 'preview') return loader.loadAsync(`./floors/${id}.glb`);
    const { glb } = await (await fetch(`./floors/${id}.json`)).json();
    return loader.parseAsync(Uint8Array.from(atob(glb), c => c.charCodeAt(0)).buffer, '');
  }

  async function load(id) {
    const [gltf, map] = await Promise.all([model(id), textures.loadAsync(`./floors/${id}.webp`)]);
    map.flipY = false; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const group = gltf.scene, materials = [], nodes = {};
    const baked = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, transparent: true });
    materials.push(baked);
    for (const node of [...group.children]) {
      const name = node.name;
      let material = baked;
      if (name.startsWith('t_')) { material = new THREE.MeshBasicMaterial({ color: TEXT[name.slice(2)] ?? '#4a3d5c', transparent: true }); materials.push(material); }
      else if (name.startsWith('d_')) { material = baked.clone(); materials.push(material); nodes[name.slice(2)] = node; node.userData = { p: node.position.clone(), material }; }
      node.traverse(o => { if (o.isMesh) o.material = material; });
    }
    if (CORNER[id]) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.18, 0.6), new THREE.MeshBasicMaterial({ color: CORNER[id], transparent: true }));
      cap.position.set(-5, 4.47, -5.07); group.add(cap); materials.push(cap.material);
    }
    scene.add(group);
    onProgress(++done / ORDER.length);
    let behaviour = behaviours[id]?.(nodes, say(id));
    try { behaviour?.update?.(0, 0); } catch (err) { console.warn(`floor ${id}: animation skipped`, err); behaviour = null; }
    return { id, group, materials, behaviour };
  }
  const floors = await Promise.all(ORDER.map(load));

  let width = 1, height = 1, drag = 0, spin = 0, from = null, moved = 0;
  let state = { floor: 0, wide: 1, desk: -1, zoom: 1, side: 'left' };
  const now = { floor: 0, wide: 1, dx: 0, zoomNow: 1, ox: -0.175, oy: 0 };
  let bounce = 0;

  // Small paper-like confetti drifting around the floor in view.
  const COUNT = 48, confetti = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.025, 0.11), new THREE.MeshBasicMaterial(), COUNT);
  const colours = ['#2b44d0', '#f2a93b', '#c2415d', '#4fb894', '#9a86d8'].map(c => new THREE.Color(c));
  const bits = Array.from({ length: COUNT }, (_, i) => { confetti.setColorAt(i, colours[i % 5]); return { r: 7.5 + Math.random() * 5, a: Math.random() * 6.28, y: Math.random() * 12, v: 0.1 + Math.random() * 0.3, s: 0.5 + Math.random() }; });
  confetti.frustumCulled = false; scene.add(confetti);
  const dummy = new THREE.Object3D();
  const pointer = new THREE.Vector2();
  const resize = () => { width = canvas.clientWidth; height = canvas.clientHeight; renderer.setSize(width, height, false); camera.aspect = width / height; };
  addEventListener('resize', resize); resize();
  addEventListener('pointermove', e => {
    pointer.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
    if (from !== null) { drag = THREE.MathUtils.clamp(drag + (e.clientX - from) * 0.005, -0.6, 0.6); moved += Math.abs(e.clientX - from); from = e.clientX; }
  });
  canvas.addEventListener('pointerdown', e => { from = e.clientX; moved = 0; });
  addEventListener('pointercancel', () => (from = null));
  addEventListener('pointerup', () => {
    if (from !== null && moved < 6 && now.wide < 0.3) play(floors[Math.round(now.floor)]?.id);
    from = null;
  });

  const target = new THREE.Vector3(), dir = new THREE.Vector3();
  const play = id => { bounce = 1; floors.find(f => f.id === id)?.behaviour?.act?.(); };
  const timer = new THREE.Timer(); timer.connect(document);
  const tan = Math.tan(THREE.MathUtils.degToRad(11));
  renderer.setAnimationLoop(() => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05), t = timer.getElapsed();
    const k = reduced ? 1 : Math.min(1, dt * 4.5);
    for (const key of ['floor', 'wide']) now[key] += (state[key] - now[key]) * k;
    const deskX = state.desk < 0 ? 0 : [-1.5, -0.6, 0.4, 1.2][state.desk];
    now.dx += (deskX - now.dx) * k;
    now.zoomNow += (state.zoom - now.zoomNow) * k;

    const narrow = width <= 900, close = 1 - now.wide;
    floors.forEach((f, j) => {
      const above = ease(now.floor - j) * close, below = ease(j - now.floor) * close;
      const here = Math.max(0, 1 - Math.abs(j - now.floor) * 2) * close;
      f.group.position.y = -j * GAP + above * 16 - below * 7 + (reduced ? 0 : Math.sin(t * 0.9 + j) * 0.07 + Math.sin(bounce * 14) * bounce * 0.5 * here);
      const alpha = 1 - ease((now.floor - j) * 1.35) * close;
      const under = 1 - ease((j - now.floor) * 1.1) * close;
      const o = Math.min(alpha, under);
      f.group.visible = o > 0.02;
      f.materials.forEach(m => { m.opacity = o; m.depthWrite = o > 0.6; });
      f.group.rotation.y = Math.abs(j - now.floor) < 0.6 ? drag : now.wide * drag;
      if (f.group.visible && !reduced) f.behaviour?.update?.(t, dt);
      else f.behaviour?.update?.(0, dt);
    });

    // Fit a 14.5 x 11 room into the space the text does not use.
    const room = narrow ? Math.max(7.4 / (tan * camera.aspect), 6.4 / (tan * 0.52)) : Math.max(7.4 / tan, 7.9 / (tan * camera.aspect * 0.6));
    const fit = !narrow && state.side === 'bottom' ? 1.3 : 1;
    const tower = narrow ? room * 1.25 : room * 1.5;
    const dist = THREE.MathUtils.lerp(room * now.zoomNow * fit, tower, now.wide);
    const desk = state.desk >= 0;
    target.set(now.dx * close, -now.floor * GAP + 1.3 - now.wide * 5.2, desk ? -1.8 * close : 0);
    const angle = Math.PI / 4 + (reduced ? 0 : pointer.x * 0.12);
    dir.set(Math.sin(angle), 0.62 - (reduced ? 0 : pointer.y * 0.1), Math.cos(angle)).normalize();
    camera.position.copy(target).addScaledVector(dir, dist);
    camera.lookAt(target);
    // Move the room away from whichever side the card is on.
    const ox = narrow ? 0 : { left: -0.175, right: 0.19, bottom: 0, full: 0 }[state.side];
    const oy = narrow ? 0.22 - now.wide * 0.02 : { bottom: 0.2, full: 0 }[state.side] ?? 0;
    now.ox += (ox - now.ox) * k; now.oy += (oy - now.oy) * k;
    camera.setViewOffset(width, height, width * now.ox, height * now.oy, width, height);
    bounce = Math.max(0, bounce - dt * 1.3);
    const cy = -now.floor * GAP;
    bits.forEach((b, i) => {
      const fall = (((b.y - (reduced ? 0 : t * b.v)) % 12) + 12) % 12;
      dummy.position.set(Math.cos(b.a + (reduced ? 0 : t * 0.04)) * b.r, cy - 3 + fall, Math.sin(b.a + (reduced ? 0 : t * 0.04)) * b.r - 3);
      dummy.rotation.set(t * b.v * 3 + i, t * b.v * 2, i);
      dummy.scale.setScalar(b.s); dummy.updateMatrix(); confetti.setMatrixAt(i, dummy.matrix);
    });
    confetti.instanceMatrix.needsUpdate = true;
    if (from === null) drag *= 1 - Math.min(1, dt * 1.2);
    renderer.render(scene, camera);
  });

  return {
    set(next) { state = next; },
    act(id) { play(id); },
  };
}
