// Every machine is built from primitives. Each returns { group, act(), update(t, dt) }.
import * as THREE from 'three';
import gsap from 'gsap';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const C = { accent: 0xff7a3d, chalk: 0xf1ede3, steel: 0x4f7b80, dark: 0x1b3f44, ok: 0x6fd08c, bad: 0xef5350, card: 0xd9a566 };
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.15, ...o });
const box = (w, h, d, m, r = 0.06) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3)), m);
const cyl = (r, h, m, seg = 40) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
const put = (parent, obj, x = 0, y = 0, z = 0) => { obj.position.set(x, y, z); parent.add(obj); return obj; };

function base() {
  const g = new THREE.Group();
  put(g, cyl(3.7, 0.35, mat(C.dark), 64), 0, -0.2);
  const rim = put(g, new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.035, 8, 96), mat(C.accent, { emissive: C.accent, emissiveIntensity: 0.5 })), 0, -0.02);
  rim.rotation.x = Math.PI / 2;
  return g;
}

function trace(say) {
  const group = base();
  for (let i = -2; i <= 2; i++) put(group, box(0.55, 0.18, 2.6, mat(0x9b7442)), i * 0.75 - 0.4, 0.12, 0);
  const spots = [[-1.45, 0.75, -0.6], [-0.4, 0.75, -0.6], [0.65, 0.75, -0.6], [-1.45, 0.75, 0.55], [-0.4, 0.75, 0.55], [-0.9, 1.75, 0]];
  spots.forEach(p => {
    const b = put(group, box(0.98, 0.98, 0.98, mat(C.card)), ...p);
    b.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.08, 1.08, 1.08)), new THREE.LineBasicMaterial({ color: C.chalk, transparent: true, opacity: 0.45 })));
  });
  const load = put(group, box(0.98, 0.98, 0.98, mat(C.card)), 1.9, 3, 1.1);
  const wire = put(group, cyl(0.025, 3, mat(C.chalk)), 1.9, 5, 1.1);
  const ghost = put(group, box(1.05, 1.05, 1.05, mat(C.ok, { transparent: true, opacity: 0 })), 0.65, 0.75, 0.55);
  let busy = false;
  return {
    group,
    act() {
      if (busy) return; busy = true;
      say('Placing the box high on the edge of the stack.');
      gsap.timeline({ onComplete: () => (busy = false) })
        .to(load.position, { x: -0.3, y: 2.75, z: 0.2, duration: 1 })
        .to(load.rotation, { z: -0.32, duration: 0.4 }, '-=0.1')
        .to(load.material.color, { r: 0.86, g: 0.09, b: 0.08, duration: 0.2 }, '<')
        .call(() => say('Unsafe: the load would tip. Showing a safer spot.'))
        .to(ghost.material, { opacity: 0.55, duration: 0.3 })
        .to(load.position, { x: 0.65, y: 2.4, z: 0.55, duration: 0.7 }, '+=0.5')
        .to(load.rotation, { z: 0, duration: 0.4 }, '<')
        .to(load.position, { y: 0.75, duration: 0.7, ease: 'power2.in' })
        .to(load.material.color, { ...new THREE.Color(C.ok), duration: 0.3 })
        .to(ghost.material, { opacity: 0, duration: 0.3 }, '<')
        .call(() => say('Placed safely.'))
        .to(load.position, { x: 1.9, y: 3, z: 1.1, duration: 0.8 }, '+=1.6')
        .to(load.material.color, { ...new THREE.Color(C.card), duration: 0.5 }, '<');
    },
    update(t) { wire.position.set(load.position.x, load.position.y + 2, load.position.z); if (!busy) load.position.y = 3 + Math.sin(t * 1.6) * 0.12; },
  };
}

function rewind(say) {
  const group = base(), ring = new THREE.Group(), N = 40;
  const key = new Set([3, 4, 17, 18, 29, 30]); // 6 of 40 frames = 15%
  put(group, ring, 0, 1.7, 0);
  const frames = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2, f = box(0.38, 0.95, 0.07, mat(C.steel), 0.02);
    put(ring, f, Math.sin(a) * 3, 0, Math.cos(a) * 3); f.rotation.y = a;
    return f;
  });
  const reel = put(group, cyl(0.9, 0.3, mat(C.chalk)), 0, 1.7, 0); reel.rotation.x = Math.PI / 2;
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const h = put(reel, cyl(0.2, 0.34, mat(C.dark)), Math.cos(a) * 0.52, 0, Math.sin(a) * 0.52); h.name = 'hole'; }
  let cut = false, spin = 0.25;
  return {
    group,
    act() {
      cut = !cut;
      let k = 0;
      frames.forEach((f, i) => {
        const on = cut && key.has(i);
        gsap.to(f.position, { y: on ? 1.15 : 0, duration: 0.7, delay: on ? k++ * 0.09 : 0, ease: 'back.out(2)' });
        gsap.to(f.material.color, { ...new THREE.Color(on ? C.accent : cut ? C.dark : C.steel), duration: 0.5 });
      });
      say(cut ? '6 of 40 frames kept: a 15% reel. Press again to reset.' : 'Full footage.');
    },
    update(t, dt) { ring.rotation.y += dt * spin; reel.rotation.y += dt; },
  };
}

function proofloop(say) {
  const group = base();
  put(group, box(6, 0.16, 1.5, mat(C.steel)), 0, 0.3, 0);
  [-1, 1].forEach(s => put(group, box(0.32, 2.5, 0.32, mat(C.chalk)), 0.4, 1.35, s * 1.05));
  const lamp = put(group, box(0.45, 0.4, 2.45, mat(C.ok, { emissive: C.ok, emissiveIntensity: 0.7 })), 0.4, 2.8, 0);
  const hinge = put(group, new THREE.Group(), 0.4, 1.0, -1.05);
  put(hinge, box(0.18, 0.18, 2.1, mat(C.accent)), 0, 0, 1.05);
  hinge.rotation.x = -1.45;
  const items = Array.from({ length: 4 }, (_, i) => put(group, new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 20), mat(i === 2 ? C.bad : C.chalk)), 0, 0.75, 0));
  let ruled = false, clock = 0;
  const light = color => { lamp.material.color.set(color); lamp.material.emissive.set(color); };
  return {
    group,
    act() {
      ruled = !ruled;
      say(ruled ? 'Rule compiled. The failing run is now BLOCKED.' : 'No rule yet: the failing run slips through.');
    },
    update(t, dt) {
      clock += dt * 0.2;
      let blocking = false;
      items.forEach((b, i) => {
        const p = (clock + i / 4) % 1, bad = i === 2;
        let x = -3 + p * 6, y = 0.75;
        if (bad && ruled && x > -0.35) { blocking = true; y = 0.75 - Math.max(0, p - 0.55) * 5; x = -0.35; }
        b.position.set(x, y, 0); b.rotation.z = -x * 2.6;
        b.scale.setScalar(Math.max(0.001, Math.min(1, p * 10, (1 - p) * 10, (y + 0.4))));
      });
      hinge.rotation.x += ((blocking ? 0 : -1.45) - hinge.rotation.x) * Math.min(1, dt * 8);
      light(blocking ? C.bad : C.ok);
    },
  };
}

function traceopt(say) {
  const group = base(), N = 128;
  const cells = Array.from({ length: N }, (_, i) => {
    const c = box(0.26, 0.26, 0.26, mat(C.steel, { transparent: true }), 0.03);
    return put(group, c, (i % 16) * 0.33 - 2.48, Math.floor(i / 16) * 0.33 + 0.45, 0);
  });
  // Illustration of padding to the next power of two, not measured data.
  let unrolled = false;
  const paint = used => cells.forEach((c, i) => {
    const real = i < used, half = i < 64;
    gsap.to(c.material, { opacity: real ? 1 : used > 64 || half ? 0.28 : 0.05, duration: 0.4, delay: i * 0.004 });
    gsap.to(c.material.color, { ...new THREE.Color(real ? (used > 64 ? C.accent : C.ok) : C.chalk), duration: 0.4, delay: i * 0.004 });
  });
  paint(70);
  return {
    group,
    act() {
      unrolled = !unrolled;
      paint(unrolled ? 60 : 70);
      say(unrolled ? 'Unrolled: fits in 64, so the padded size halves. (Illustration.)' : 'Baseline: just over 64 cycles, padded to 128. (Illustration.)');
    },
    update(t) { cells.forEach((c, i) => (c.position.z = Math.sin(t * 1.4 + (i % 16) * 0.45) * 0.1)); },
  };
}

function logrotator(say) {
  const group = base(), MAX = 14;
  put(group, new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 3.4, 48, 1, true), mat(C.chalk, { transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })), -0.8, 1.75, 0);
  [0.05, 3.45].forEach(y => { const r = put(group, new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.06, 10, 64), mat(C.chalk)), -0.8, y, 0); r.rotation.x = Math.PI / 2; });
  const discs = Array.from({ length: MAX }, (_, i) => put(group, cyl(1.12, 0.17, mat(i % 2 ? C.steel : 0x6f9ea0)), -0.8, 0.2 + i * 0.22, 0));
  const drop = put(group, cyl(0.45, 0.14, mat(C.accent)), -0.8, 4, 0);
  const zip = put(group, box(1.2, 1.2, 1.2, mat(C.accent)), 2, 0.65, 0.4);
  put(zip, box(0.22, 1.24, 1.24, mat(C.dark)));
  let lines = 9, clock = 0, busy = false;
  const show = () => discs.forEach((d, i) => (d.visible = i < lines));
  show();
  return {
    group,
    act() {
      if (busy) return; busy = true;
      say('Snapshot, gzip, verify. The writer keeps writing.');
      discs.slice(0, lines).forEach((d, i) => {
        gsap.timeline({ delay: i * 0.05 })
          .to(d.position, { x: 2, y: 2.6, duration: 0.45 })
          .to(d.scale, { x: 0.3, z: 0.3, duration: 0.45 }, '<')
          .to(d.position, { y: 0.7, duration: 0.3, ease: 'power2.in' });
      });
      gsap.delayedCall(lines * 0.05 + 1.3, () => {
        discs.forEach((d, i) => { d.position.set(-0.8, 0.2 + i * 0.22, 0); d.scale.set(1, 1, 1); });
        lines = 0; show(); busy = false;
        gsap.fromTo(zip.scale, { x: 1.3, y: 1.3, z: 1.3 }, { x: 1, y: 1, z: 1, duration: 0.5 });
        say('Truncated in place. Same file, same inode.');
      });
    },
    update(t, dt) {
      clock += dt * 1.1;
      drop.position.y = 4.3 - (clock % 1) * (4.1 - lines * 0.22);
      if (clock >= 1) { clock = 0; if (!busy) { lines = lines >= MAX ? MAX : lines + 1; show(); } }
    },
  };
}

function agentgit(say) {
  const group = base();
  const main = [0, 1, 2, 3, 4].map(i => new THREE.Vector3(-2.6 + i * 1.3, 1.3, 0));
  const fork = [main[2], new THREE.Vector3(1.0, 2.6, 0.7), new THREE.Vector3(2.3, 2.9, 0.9)];
  const node = (p, color) => put(group, new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), mat(color, { flatShading: true })), p.x, p.y, p.z);
  const tube = (pts, color) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.07, 8), mat(color));
  group.add(tube(main, C.chalk));
  const nodes = main.map(p => node(p, C.chalk));
  const branch = tube(fork, C.accent); group.add(branch);
  const extra = fork.slice(1).map(p => node(p, C.accent));
  const head = put(group, new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 40), mat(C.accent, { emissive: C.accent, emissiveIntensity: 0.8 })));
  const total = branch.geometry.index.count, grow = { v: 0 };
  extra.forEach(n => n.scale.setScalar(0.001));
  branch.geometry.setDrawRange(0, 0);
  let forked = false;
  return {
    group,
    act() {
      forked = !forked;
      gsap.to(grow, { v: forked ? 1 : 0, duration: 1.1, onUpdate: () => {
        branch.geometry.setDrawRange(0, Math.floor((total * grow.v) / 6) * 6);
        extra.forEach((n, i) => n.scale.setScalar(Math.max(0.001, Math.min(1, grow.v * 2 - i))));
      } });
      say(forked ? 'Forked at step 3 with a different tool result.' : 'Back on the recorded run.');
    },
    update(t) {
      const i = Math.floor(t * 1.2) % 5;
      head.position.lerp(main[i], 0.2);
      nodes.forEach((n, k) => { n.rotation.y = t * 0.6 + k; });
    },
  };
}

export const builders = { trace, rewind, proofloop, traceopt, logrotator, agentgit };
