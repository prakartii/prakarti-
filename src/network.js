// Homepage backdrop: a small skill network in the free space. Hover to light up links, drag a node, click to send a pulse.
const SKILLS = ['Python', 'PyTorch', 'FastAPI', 'Neo4j', 'LLMs', 'Docker', 'TypeScript', 'C++', 'Scikit-learn', 'OpenSearch', 'Go', 'React', 'PostgreSQL', 'Next.js'];
const TINTS = ['#2b45d4', '#8b5cf6', '#db4f9e'];

export function initNetwork({ reduced }) {
  const hero = document.getElementById('home');
  const cv = Object.assign(document.createElement('canvas'), { className: 'net' });
  cv.setAttribute('aria-hidden', 'true');
  hero.prepend(cv);
  const g = cv.getContext('2d');
  const mouse = { x: -999, y: -999 };
  let nodes = [], pulses = [], W = 0, H = 0, drag = null, visible = true;

  // deterministic, so the layout is the same on every visit
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function layout() {
    const box = hero.getBoundingClientRect();
    W = box.width;
    H = box.height;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr;
    cv.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    nodes = [];
    seed = 7;
    if (innerWidth <= 900) return;
    // keep labelled nodes clear of the text, the buttons and the terminal
    const busy = [...document.querySelectorAll('.hero .intro > *:not(.row), .hero .row > a, .hero .tm-frame, header > *')].map(n => {
      const r = n.getBoundingClientRect();
      return { l: r.left - box.left, r: r.right - box.left, t: r.top - box.top, b: r.bottom - box.top };
    });
    const free = (x, y, pad) => !busy.some(r => x > r.l - pad && x < r.r + pad && y > r.t - pad * 0.5 && y < r.b + pad * 0.5);
    const add = (label, pad, gap) => {
      for (let i = 0; i < 600; i++) {
        const x = 74 + rand() * (W - 148), y = 40 + rand() * (H - 70);
        if (!free(x, y, pad) || nodes.some(n => Math.hypot((n.hx - x) * 0.8, n.hy - y) < gap)) continue;
        const k = nodes.length;
        nodes.push({ label, x, y, hx: x, hy: y, vx: 0, vy: 0, phase: rand() * 6.28, tint: TINTS[k % 3] });
        return;
      }
    };
    SKILLS.forEach(s => add(s, 70, 92));
    for (let i = 0; i < 46; i++) add('', 14, 58);
  }

  const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const hovered = () => drag || nodes.find(n => n.label && Math.abs(n.x - mouse.x) < 46 && Math.abs(n.y - mouse.y) < 18);

  function frame(ms) {
    const t = ms / 1000, hot = hovered();
    for (const n of nodes) {
      if (n === drag) {
        n.x = mouse.x;
        n.y = mouse.y;
        continue;
      }
      let tx = n.hx + Math.sin(t * 0.6 + n.phase) * 9, ty = n.hy + Math.cos(t * 0.5 + n.phase) * 9;
      const d = Math.hypot(mouse.x - n.x, mouse.y - n.y);
      if (d < 180 && n !== hot) {
        tx += ((mouse.x - n.x) / (d || 1)) * (180 - d) * 0.12;
        ty += ((mouse.y - n.y) / (d || 1)) * (180 - d) * 0.12;
      }
      n.vx = (n.vx + (tx - n.x) * 0.02) * 0.86;
      n.vy = (n.vy + (ty - n.y) * 0.02) * 0.86;
      n.x += n.vx;
      n.y += n.vy;
    }
    g.clearRect(0, 0, W, H);
    const line = (a, b, colour, alpha, width = 1) => {
      g.globalAlpha = alpha;
      g.strokeStyle = colour;
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.stroke();
    };
    nodes.forEach((a, i) => {
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j], d = near(a, b);
        if (d > 170) continue;
        const lit = hot && (a === hot || b === hot);
        line(a, b, lit ? hot.tint : '#6a6fb0', lit ? 0.85 : 0.28 * (1 - d / 170), lit ? 1.6 : 1);
      }
      const m = near(a, mouse);
      if (m < 200) line(a, mouse, a.tint, 0.55 * (1 - m / 200));
    });
    pulses = pulses.filter(p => ms - p.at < 900);
    for (const p of pulses) {
      const k = (ms - p.at) / 900;
      g.globalAlpha = 0.6 * (1 - k);
      g.strokeStyle = '#8b5cf6';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(p.x, p.y, 10 + k * 220, 0, 6.29);
      g.stroke();
    }
    g.font = "600 13px 'JetBrains Mono', monospace";
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const n of nodes) {
      const boost = pulses.some(p => Math.abs(near(n, p) - (10 + ((ms - p.at) / 900) * 220)) < 26) ? 1 : 0;
      g.globalAlpha = 1;
      if (!n.label) {
        g.fillStyle = n.tint;
        g.globalAlpha = boost ? 1 : 0.5;
        g.beginPath();
        g.arc(n.x, n.y, boost ? 4.5 : 2.6, 0, 6.29);
        g.fill();
        continue;
      }
      const on = n === hot || boost, w = g.measureText(n.label).width + 36, h = 30;
      g.shadowColor = `${n.tint}55`;
      g.shadowBlur = on ? 22 : 12;
      g.fillStyle = on ? n.tint : '#fffdfbee';
      g.beginPath();
      g.roundRect(n.x - w / 2, n.y - h / 2, w, h, 15);
      g.fill();
      g.shadowBlur = 0;
      g.fillStyle = on ? '#fff' : n.tint;
      g.beginPath();
      g.arc(n.x - w / 2 + 13, n.y, 3.5, 0, 6.29);
      g.fill();
      g.fillStyle = on ? '#fff' : '#1c2142';
      g.fillText(n.label, n.x + 7, n.y + 1);
    }
    g.globalAlpha = 1;
  }

  const at = e => {
    const r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  };
  const still = () => reduced && frame(0);
  hero.addEventListener('pointermove', e => {
    at(e);
    hero.style.cursor = drag ? 'grabbing' : hovered() && !e.target.closest('.tm-frame, a, button') ? 'grab' : '';
    still();
  });
  hero.addEventListener('pointerleave', () => {
    mouse.x = mouse.y = -999;
    still();
  });
  hero.addEventListener('pointerdown', e => {
    if (e.target.closest('.tm-frame, a, button, input, p, h1')) return;
    at(e);
    drag = hovered() || null;
    if (drag) e.preventDefault();
    else if (!reduced) pulses.push({ x: mouse.x, y: mouse.y, at: performance.now() });
  });
  addEventListener('pointerup', () => {
    if (drag) Object.assign(drag, { hx: drag.x, hy: drag.y });
    drag = null;
  });

  new ResizeObserver(() => {
    layout();
    still();
  }).observe(hero);
  document.fonts.ready.then(() => {
    layout();
    still();
  });
  if (reduced) return;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(hero);
  const loop = ms => {
    requestAnimationFrame(loop);
    if (visible) frame(ms);
  };
  requestAnimationFrame(loop);
}
