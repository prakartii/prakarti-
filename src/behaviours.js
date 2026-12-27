// Movement for each floor. Offsets are added to each part's resting position.
// Axes: x is right along the back wall, y is up, +z is toward the open front.
import gsap from 'gsap';

const at = (n, x = 0, y = 0, z = 0) => n.position.set(n.userData.p.x + x, n.userData.p.y + y, n.userData.p.z + z);
const tint = (n, color, d = 0.3) => { const c = n.userData.material.color; const to = c.clone().set(color); gsap.to(c, { r: to.r, g: to.g, b: to.b, duration: d }); };

export const behaviours = {
  roof(n) {
    return { update(t) { at(n.wave, 0, Math.abs(Math.sin(t * 2.2)) * 0.25); n.wave.rotation.y = Math.sin(t * 1.3) * 0.5; n.flag.rotation.z = Math.sin(t * 2) * 0.12; } };
  },
  trace(n, say) {
    const load = { x: 0, y: 0, z: 0, tip: 0 };
    let busy = false;
    return {
      act() {
        if (busy) return; busy = true;
        say('Lowering a box onto the edge of the stack.');
        gsap.timeline({ onComplete: () => (busy = false) })
          .to(load, { x: 0.55, y: -1.05, duration: 0.9 })
          .to(load, { tip: -0.35, duration: 0.35 })
          .call(() => { tint(n.load, '#ff6d6d'); say('Unsafe: it would tip. Planning a safer spot.'); })
          .to(load, { tip: 0, x: 1.55, y: -0.6, duration: 0.8 }, '+=0.9')
          .to(load, { y: -2.35, duration: 0.8, ease: 'power2.in' })
          .call(() => { tint(n.load, '#b8ffc9'); say('Placed safely.'); })
          .to(load, { x: 0, y: 0, duration: 1.1 }, '+=1.6')
          .call(() => tint(n.load, '#ffffff'));
      },
      update(t) {
        at(n.load, load.x, load.y + (busy ? 0 : Math.sin(t * 1.5) * 0.1), load.z); n.load.rotation.z = load.tip;
        at(n.fork, 0, (Math.sin(t * 0.8) + 1) * 0.3);
      },
    };
  },
  rewind(n, say) {
    const s = { speed: 0.6 };
    let angle = 0;
    return {
      act() { gsap.timeline().to(s, { speed: 9, duration: 0.4 }).to(s, { speed: 0.6, duration: 2.6 }); say('Scanning every frame, keeping the 15% with the most actions.'); },
      update(t, dt) { angle += dt * s.speed; n.reelA.rotation.z = -angle; n.reelB.rotation.z = -angle * 1.3; },
    };
  },
  proofloop(n, say) {
    const bots = [n.bot0, n.bot1, n.bad, n.bot2, n.bot3];
    let ruled = false, clock = 0, lift = 1;
    return {
      act() { ruled = !ruled; tint(n.bad, ruled ? '#ff7b7b' : '#ffffff'); say(ruled ? 'Rule compiled. The failing run is now BLOCKED.' : 'No rule: the failing run slips through.'); },
      update(t, dt) {
        clock += dt * 0.09;
        let blocked = false;
        bots.forEach((b, i) => {
          const p = (clock + i / bots.length) % 1;
          let x = -3.3 + p * 6.6, y = Math.abs(Math.sin(t * 5 + i)) * 0.04, z = 0, s = Math.min(1, p * 9, (1 - p) * 9);
          if (b === n.bad && ruled && x > -0.3) { blocked = true; z = Math.min(1.5, (x + 0.3) * 1.2); y = -Math.max(0, x - 1) * 0.9; x = -0.3; }
          at(b, x - b.userData.p.x, y, z); b.scale.setScalar(Math.max(0.001, s));
        });
        lift += ((blocked ? 0 : 1) - lift) * Math.min(1, dt * 7);
        n.arm.rotation.x = -1.3 * lift;
      },
    };
  },
  traceopt(n, say) {
    const cells = Object.keys(n).filter(k => k.startsWith('cell')).sort().map(k => n[k]);
    let unrolled = false, angle = 0;
    const s = { speed: 0.5 };
    return {
      act() {
        unrolled = !unrolled;
        cells.slice(16).forEach((c, i) => gsap.to(c.scale, { x: unrolled ? 0.001 : 1, y: unrolled ? 0.001 : 1, z: unrolled ? 0.001 : 1, duration: 0.35, delay: i * 0.03, ease: 'back.in(2)' }));
        gsap.timeline().to(s, { speed: 6, duration: 0.3 }).to(s, { speed: 0.5, duration: 1.6 });
        say(unrolled ? 'Unrolled: the trace fits in half the padded size. (Illustration.)' : 'Baseline: just past a power of two, so it pads to double. (Illustration.)');
      },
      update(t, dt) {
        angle += dt * s.speed; n.gear.rotation.z = angle;
        cells.forEach((c, i) => at(c, 0, Math.max(0, Math.sin(t * 2 - (i >> 2) * 0.6)) * 0.12));
      },
    };
  },
  logrotator(n, say) {
    const logs = Array.from({ length: 10 }, (_, i) => n[`log${i}`]);
    let busy = false;
    return {
      act() {
        if (busy) return; busy = true;
        say('Snapshot, gzip, verify. The writer keeps writing.');
        const tl = gsap.timeline({ onComplete: () => (busy = false) });
        [...logs].reverse().forEach((l, i) => {
          const p = l.userData.p;
          tl.to(l.position, { x: -1.3, z: 1.8, y: 3.4, duration: 0.3 }, i * 0.09).to(l.scale, { x: 0.3, y: 0.3, z: 0.3, duration: 0.3 }, i * 0.09)
            .to(l.position, { y: p.y * 0 + 1, duration: 0.25, ease: 'power2.in' }, i * 0.09 + 0.3).to(l.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.1 }, i * 0.09 + 0.5);
        });
        tl.call(() => say('Truncated in place. Same file, same inode.'));
        logs.forEach((l, i) => {
          const start = 2.6 + i * 0.22;
          tl.set(l.position, { x: l.userData.p.x, y: l.userData.p.y, z: l.userData.p.z }, start).to(l.scale, { x: 1, y: 1, z: 1, duration: 0.3, ease: 'back.out(2)' }, start);
        });
      },
      update(t) { at(n.drop, 0, -((t * 0.9) % 1) * 0.55); },
    };
  },
  agentgit(n, say) {
    const forks = [n.fork0, n.fork1];
    let forked = true;
    return {
      act() {
        forked = !forked;
        forks.forEach((f, i) => gsap.to(f.scale, { x: forked ? 1 : 0.001, y: forked ? 1 : 0.001, z: forked ? 1 : 0.001, duration: 0.5, delay: i * 0.2, ease: 'back.out(3)' }));
        say(forked ? 'Forked at step 3 with a different tool result.' : 'Back on the recorded run.');
      },
      update(t) {
        const step = (t * 0.8) % 5, i = Math.floor(step), k = Math.min(1, (step - i) * 3);
        at(n.head, ((i + 4) % 5 + (i - (i + 4) % 5) * k) * 0.95);
        at(n.helper, 0, Math.sin(t * 2) * 0.06 + 0.04); n.helper.rotation.y = Math.sin(t * 0.7) * 0.6;
      },
    };
  },
  studio(n) { return { update(t) { n.sat.rotation.y = t * 0.8; } }; },
};
