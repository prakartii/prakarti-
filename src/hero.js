// Homepage backdrop: a small network with signals running along it, plus a panel that leans towards the cursor.
export function initHero({ reduced }) {
  const home = document.getElementById('home');
  const canvas = home.querySelector('.net'), ctx = canvas.getContext('2d');
  const panel = home.querySelector('.stage');
  const colours = ['#2b44d0', '#7c5cff', '#e0699a', '#f2a93b'];
  let w = 0, h = 0, nodes = [], pulses = [];
  const mouse = { x: -999, y: -999 };

  function size() {
    const dpr = Math.min(devicePixelRatio, 2);
    w = home.clientWidth; h = home.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    nodes = Array.from({ length: Math.round(Math.min(90, (w * h) / 13000)) }, (_, i) => ({
      x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      r: 1.4 + Math.random() * 1.8, c: colours[i % colours.length],
    }));
    pulses = [];
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const edges = [];
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 140) { edges.push([a, b]); line(a.x, a.y, b.x, b.y, (1 - d / 140) * 0.22, '#2b44d0'); }
      }
      const near = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (near < 190) line(a.x, a.y, mouse.x, mouse.y, (1 - near / 190) * 0.55, a.c);
      ctx.globalAlpha = 0.7; ctx.fillStyle = a.c;
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 7); ctx.fill();
    }
    if (pulses.length < 14 && edges.length) {
      const [a, b] = edges[(Math.random() * edges.length) | 0];
      pulses.push({ a, b, t: 0 });
    }
    pulses = pulses.filter(p => (p.t += 0.014) < 1);
    for (const { a, b, t } of pulses) {
      const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
      ctx.globalAlpha = Math.sin(t * Math.PI); ctx.fillStyle = a.c;
      ctx.shadowColor = a.c; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
  }

  function line(x1, y1, x2, y2, alpha, colour) {
    ctx.globalAlpha = alpha; ctx.strokeStyle = colour; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }

  size();
  new ResizeObserver(() => { if (home.clientWidth !== w || Math.abs(home.clientHeight - h) > 80) { size(); draw(); } }).observe(home);
  draw();
  if (reduced) return;

  home.addEventListener('pointermove', e => {
    const r = home.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    panel.style.setProperty('--ry', `${-8 + (mouse.x / w - 0.5) * 10}deg`);
    panel.style.setProperty('--rx', `${3 - (mouse.y / h - 0.5) * 8}deg`);
  });
  home.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; panel.removeAttribute('style'); });

  (function frame() {
    requestAnimationFrame(frame);
    if (home.getBoundingClientRect().bottom < 0) return;
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
    }
    draw();
  })();
}
