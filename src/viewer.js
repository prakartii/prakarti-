// One WebGL context draws every room; each card copies its picture into a 2D canvas.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { behaviours } from './behaviours.js';

const TEXT = { ink: '#4a3d5c', white: '#ffffff', coral: '#ef8a72' };
const CORNER = { trace: '#8fc4a5', rewind: '#e58fa6', proofloop: '#8fb5e4', traceopt: '#f6bd9a', logrotator: '#a996dc', agentgit: '#ee9a86', office: '#80b98c' };

export function createViewer(figures, { reduced }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const camera = new THREE.PerspectiveCamera(20, 1, 1, 300);
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const textures = new THREE.TextureLoader();
  const views = new Map();

  // `vite build --mode preview` reads models as base64 JSON, for hosts that refuse .glb files.
  async function model(id) {
    if (import.meta.env.MODE !== 'preview') return loader.loadAsync(`./floors/${id}.glb`);
    const { glb } = await (await fetch(`./floors/${id}.json`)).json();
    return loader.parseAsync(Uint8Array.from(atob(glb), c => c.charCodeAt(0)).buffer, '');
  }

  async function load(view) {
    const { id } = view;
    const [gltf, map] = await Promise.all([model(id), textures.loadAsync(`./floors/${id}.webp`)]);
    map.flipY = false; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const baked = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, color: '#eceef4' });
    const nodes = {};
    for (const node of [...gltf.scene.children]) {
      let material = baked;
      if (node.name.startsWith('t_')) material = new THREE.MeshBasicMaterial({ color: TEXT[node.name.slice(2)] ?? TEXT.ink });
      else if (node.name.startsWith('d_')) { material = baked.clone(); nodes[node.name.slice(2)] = node; node.userData = { p: node.position.clone(), material }; }
      node.traverse(o => { if (o.isMesh) o.material = material; });
    }
    if (CORNER[id]) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.18, 0.6), new THREE.MeshBasicMaterial({ color: CORNER[id] }));
      cap.position.set(-5, 4.47, -5.07); gltf.scene.add(cap);
    }
    view.scene = new THREE.Scene(); view.scene.add(gltf.scene); view.root = gltf.scene;
    view.behaviour = behaviours[id]?.(nodes, () => () => {});
    view.dirty = true;
  }

  for (const figure of figures) {
    const canvas = figure.querySelector('canvas');
    const view = { id: figure.dataset.room, canvas, ctx: canvas.getContext('2d'), visible: false, spin: 0, from: null, moved: 0, hover: false, dirty: true };
    views.set(view.id, view);
    canvas.addEventListener('pointerdown', e => { view.from = e.clientX; view.moved = 0; });
    canvas.addEventListener('pointermove', e => {
      if (view.from === null) return;
      view.spin = THREE.MathUtils.clamp(view.spin + (e.clientX - view.from) * 0.006, -0.7, 0.7);
      view.moved += Math.abs(e.clientX - view.from); view.from = e.clientX;
    });
    canvas.addEventListener('pointerup', () => { if (view.moved < 6) view.behaviour?.act?.(); view.from = null; });
    canvas.addEventListener('pointerleave', () => { view.from = null; view.hover = false; });
    canvas.addEventListener('pointercancel', () => (view.from = null));
    canvas.addEventListener('pointerenter', () => (view.hover = true));
  }

  const near = new IntersectionObserver(entries => entries.forEach(e => {
    const view = views.get(e.target.dataset.room);
    view.visible = e.isIntersecting;
    if (view.visible && !view.loading) view.loading = load(view).catch(err => { console.error(err); e.target.hidden = true; });
  }), { rootMargin: '300px' });
  figures.forEach(f => near.observe(f));

  const clock = new THREE.Timer(); clock.connect(document);
  const tan = Math.tan(THREE.MathUtils.degToRad(10));
  renderer.setAnimationLoop(() => {
    clock.update();
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.getElapsed();
    for (const view of views.values()) {
      if (!view.visible || !view.scene) continue;
      view.behaviour?.update?.(reduced ? 0 : t, dt);
      const ratio = Math.min(devicePixelRatio, 2);
      const w = Math.round(view.canvas.clientWidth * ratio), h = Math.round(view.canvas.clientHeight * ratio);
      if (!w || !h) continue;
      if (view.canvas.width !== w || view.canvas.height !== h) { view.canvas.width = w; view.canvas.height = h; }
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      if (view.from === null) view.spin *= 1 - Math.min(1, dt * 1.5);
      const idle = reduced ? 0 : Math.sin(t * 0.35) * (view.hover ? 0.02 : 0.09);
      view.root.rotation.y = view.spin + idle;
      const dist = Math.max(6 / tan, 7.8 / (tan * camera.aspect));
      camera.position.set(1, 0.9, 1).normalize().multiplyScalar(dist);
      camera.position.y += 1.2;
      camera.lookAt(0, 1.2, 0);
      renderer.render(view.scene, camera);
      view.ctx.clearRect(0, 0, w, h);
      view.ctx.drawImage(renderer.domElement, 0, 0);
    }
  });

  return { act(id) { views.get(id)?.behaviour?.act?.(); } };
}
