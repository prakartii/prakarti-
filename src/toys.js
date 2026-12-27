// One small thing to play with per project. All data here is made up for illustration.
import gsap from 'gsap';

const $ = (el, s) => el.querySelector(s);
const NS = 'http://www.w3.org/2000/svg';
const svg = (parent, tag, attrs = {}, text) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (text) n.textContent = text;
  parent.append(n);
  return n;
};

const toys = {
  stack(el, { act }) {
    const range = $(el, 'input'), top = $(el, '.top'), ghost = $(el, '.ghost'), out = $(el, '.verdict');
    // Positions in percent of the bay. The box below spans 35 to 65.
    const left = () => 8 + (range.value / 100) * 54;
    const safe = () => Math.abs(left() + 15 - 50) <= 15;
    const draw = () => {
      top.style.left = `${left()}%`;
      top.classList.toggle('bad', !safe());
      ghost.style.opacity = safe() ? 0 : 1;
      out.textContent = safe() ? 'Stable. The weight sits over the stack.' : 'Unsafe: centre of mass is past the edge. Move to the dashed spot.';
    };
    range.addEventListener('input', draw);
    $(el, '[data-drop]').addEventListener('click', () => {
      act('trace');
      gsap.killTweensOf(top);
      const tl = gsap.timeline().fromTo(top, { y: -44 }, { y: 0, duration: 0.45, ease: 'bounce.out' });
      if (!safe()) {
        const dir = left() + 15 > 50 ? 1 : -1;
        tl.to(top, { rotation: dir * 75, x: dir * 40, y: 74, duration: 0.5, ease: 'power2.in' })
          .set(top, { rotation: 0, x: 0, y: 0 }, '+=0.9')
          .call(() => { range.value = 50; draw(); });
      }
    });
  },
  reel(el, { act }) {
    const strip = $(el, '.strip'), out = $(el, '.verdict');
    const hues = ['#e5564b', '#f2a93b', '#4fb477', '#3f8fd6', '#9a6ad6', '#e57fb0'];
    // Long runs of the same action, the way real footage repeats.
    const clips = [0,0,0,0,0,0,0,0,1,0,0,0,2,2,2,2,2,2,2,2,2,2,3,2,2,4,2,2,2,0,0,0,0,0,5,5,0,0,0,0];
    const items = clips.map(a => { const li = document.createElement('li'); li.style.setProperty('--c', hues[a]); strip.append(li); return li; });
    el.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => {
      act('rewind');
      const smart = b.dataset.pick === 'smart';
      const picks = smart ? hues.map((_, a) => clips.indexOf(a)) : [3, 9, 16, 23, 30, 37];
      items.forEach((li, i) => li.classList.toggle('on', picks.includes(i)));
      gsap.fromTo(picks.map(i => items[i]), { y: -14 }, { y: 0, stagger: 0.07, ease: 'back.out(3)' });
      const n = new Set(picks.map(i => clips[i])).size;
      out.textContent = `${smart ? 'Picked by coverage' : 'Sampled evenly'}: ${n} of 6 actions kept in this toy reel.`;
    }));
  },
  gate(el, { act }) {
    const rule = $(el, 'input'), out = $(el, '.stamp');
    $(el, '[data-run]').addEventListener('click', () => {
      act('proofloop');
      out.textContent = rule.checked ? 'BLOCKED' : 'PASS';
      out.className = `stamp ${rule.checked ? 'block' : 'pass'}`;
      gsap.fromTo(out, { scale: 2.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'power4.in' });
      gsap.fromTo(el, { x: -5 }, { x: 0, delay: 0.35, duration: 0.4, ease: 'elastic.out(1,0.25)' });
    });
  },
  pad(el, { act }) {
    const range = $(el, 'input[type=range]'), box = $(el, 'input[type=checkbox]'), out = $(el, '.verdict');
    const draw = () => {
      const base = Number(range.value), rows = Math.round(base * (box.checked ? 0.88 : 1));
      const pad = 2 ** Math.ceil(Math.log2(rows)), was = 2 ** Math.ceil(Math.log2(base));
      $(el, '[data-rows]').textContent = rows;
      $(el, '[data-used]').style.transform = `scaleX(${rows / 2048})`;
      $(el, '[data-pad]').style.transform = `scaleX(${pad / 2048})`;
      out.textContent = `Padded to ${pad}. ${pad < was ? 'Crossed a power of two: proof size halved.' : box.checked ? 'Faster, but the proof costs the same.' : 'The prover pays for the padding.'}`;
    };
    range.addEventListener('input', draw);
    box.addEventListener('change', () => { act('traceopt'); draw(); });
    draw();
  },
  log(el, { act }) {
    const tail = $(el, '[data-tail]'), size = $(el, '[data-size]'), out = $(el, '.verdict');
    const msgs = ['GET /health 200', 'worker heartbeat ok', 'POST /orders 201', 'cache miss user:42', 'GET /items 200'];
    let mb = 812, n = 0, visible = false;
    const write = text => { const line = document.createElement('div'); line.textContent = text; tail.append(line); while (tail.children.length > 7) tail.firstChild.remove(); };
    const tick = () => { mb += 3; write(`${String(++n).padStart(4, '0')} ${msgs[n % msgs.length]}`); size.textContent = `app.log ${mb} MB`; };
    for (let i = 0; i < 6; i++) tick();
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(el);
    setInterval(() => visible && tick(), 700);
    $(el, '[data-rotate]').addEventListener('click', () => {
      act('logrotator');
      write('> snapshot, gzip, verify checksum');
      setTimeout(() => { write('> ftruncate(fd, 0): same inode'); mb = 0; size.textContent = 'app.log 0 MB'; out.textContent = 'Saved as app.log.1.gz. The writer never stopped.'; }, 900);
    });
  },
  commits(el, { act }) {
    const root = $(el, 'svg'), out = $(el, '.verdict');
    const names = ['plan', 'search', 'read_file', 'edit', 'test'];
    const x = i => 70 + i * 165;
    svg(root, 'path', { d: `M${x(0)} 36H${x(4)}`, stroke: '#131a35', 'stroke-width': 4 });
    const branch = svg(root, 'g');
    names.forEach((name, i) => {
      const g = svg(root, 'g', { tabindex: 0, role: 'button', 'aria-label': `Fork from step ${i + 1}, ${name}` });
      svg(g, 'circle', { cx: x(i), cy: 36, r: 13, fill: '#fbfaf7', stroke: '#131a35', 'stroke-width': 4 });
      svg(g, 'text', { x: x(i), y: 14, 'text-anchor': 'middle' }, name);
      const fork = () => {
        act('agentgit');
        branch.replaceChildren();
        const end = Math.min(x(4), x(i) + 260);
        const d = i === 4 ? `M${x(4)} 36C${x(4)} 100 ${x(4) - 60} 100 ${x(4) - 120} 100` : `M${x(i)} 36C${x(i) + 60} 36 ${x(i) + 40} 100 ${x(i) + 110} 100H${end}`;
        const path = svg(branch, 'path', { d, fill: 'none', stroke: '#d9632f', 'stroke-width': 4 });
        const len = path.getTotalLength();
        gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.6 });
        const tip = i === 4 ? x(4) - 120 : end;
        gsap.from(svg(branch, 'circle', { cx: tip, cy: 100, r: 11, fill: '#d9632f' }), { attr: { r: 0 }, delay: 0.55, ease: 'back.out(3)' });
        svg(branch, 'text', { x: tip, y: 126, 'text-anchor': 'middle' }, 'new result');
        out.textContent = `Forked at step ${i + 1} (${name}). Steps 1 to ${i + 1} replay from the recording.`;
      };
      g.addEventListener('click', fork);
      g.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), fork()));
    });
  },
  shelf(el) {
    const books = [...el.querySelectorAll('.spines button')], note = $(el, '.pulled');
    const pull = b => {
      books.forEach(o => o.setAttribute('aria-pressed', o === b));
      $(note, 'h3').textContent = b.textContent;
      $(note, 'p').textContent = b.dataset.note;
      $(note, 'a').href = b.dataset.url;
      gsap.fromTo(note, { x: -18, opacity: 0 }, { x: 0, opacity: 1, duration: 0.35 });
    };
    books.forEach(b => b.addEventListener('click', () => pull(b)));
    pull(books[0]);
  },
  survival(el) {
    const root = $(el, 'svg');
    svg(root, 'path', { d: 'M24 8V130H314', fill: 'none', stroke: '#131a35' });
    svg(root, 'text', { x: 314, y: 143, 'text-anchor': 'end' }, 'time');
    svg(root, 'text', { x: 28, y: 14 }, 'progression-free');
    const curves = [['#2b44d0', 'M24 20H60V32H96V44H140V58H190V70H250V82H314'], ['#c2415d', 'M24 20H44V40H70V62H104V86H150V104H206V116H314']].map(([c, d]) => svg(root, 'path', { d, fill: 'none', stroke: c, 'stroke-width': 3 }));
    svg(root, 'text', { x: 232, y: 64, fill: '#2b44d0' }, 'lower risk');
    svg(root, 'text', { x: 232, y: 108, fill: '#c2415d' }, 'higher risk');
    const cross = svg(root, 'path', { d: 'M24 8V130', stroke: '#f2a93b', 'stroke-width': 2, opacity: 0 });
    root.addEventListener('pointermove', e => {
      const r = root.getBoundingClientRect(), x = Math.max(24, Math.min(314, ((e.clientX - r.left) / r.width) * 320));
      cross.setAttribute('d', `M${x} 8V130`); cross.setAttribute('opacity', 1);
    });
    new IntersectionObserver(([e]) => e.isIntersecting && curves.forEach(p => { const l = p.getTotalLength(); gsap.fromTo(p, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, duration: 1.6 }); }), { threshold: 0.6 }).observe(el);
  },
  chat(el) {
    const screen = $(el, '.screen');
    const qa = [['What does a 2BHK cost?', '₹82 lakh. Source: sample sheet, line 4.'], ['How much is parking?', '₹3 lakh. Source: sample sheet, line 9.'], ['Can I get a discount?', 'The sheet does not say, so I will not guess. I can ask the team.']];
    const add = (cls, text) => { const p = document.createElement('p'); p.className = cls; p.textContent = text; screen.append(p); gsap.from(p, { y: 14, scale: 0.8, opacity: 0, ease: 'back.out(2)' }); while (screen.children.length > 4) screen.firstChild.remove(); return p; };
    el.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => {
      const [q, a] = qa[b.dataset.q];
      add('me', q);
      const reply = add('them', 'checking the sheet…');
      setTimeout(() => (reply.textContent = a), 700);
    }));
  },
  kg(el) {
    const root = $(el, 'svg');
    const nodes = [['Drug', 170, 95, '#2b44d0'], ['Protein', 66, 46, '#1c7a58'], ['Disease', 276, 50, '#c2415d'], ['Trial', 262, 150, '#b9740f'], ['Paper', 72, 148, '#4a3f8f'], ['Gene', 170, 26, '#1d6b63']].map(([name, x, y, c]) => ({ name, x, y, c }));
    const edges = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 2], [4, 1]];
    const lines = edges.map(() => svg(root, 'line', { stroke: '#4a5173', 'stroke-width': 1.5 }));
    const groups = nodes.map(n => { const g = svg(root, 'g'); svg(g, 'circle', { r: 19, fill: n.c }); svg(g, 'text', { 'text-anchor': 'middle', y: 31, fill: '#131a35' }, n.name); return g; });
    const draw = () => {
      edges.forEach(([a, b], i) => { for (const [k, v] of Object.entries({ x1: nodes[a].x, y1: nodes[a].y, x2: nodes[b].x, y2: nodes[b].y })) lines[i].setAttribute(k, v); });
      nodes.forEach((n, i) => groups[i].setAttribute('transform', `translate(${n.x} ${n.y})`));
    };
    let held = null;
    groups.forEach((g, i) => g.addEventListener('pointerdown', e => { held = nodes[i]; gsap.killTweensOf(held); held.home ??= { x: held.x, y: held.y }; root.setPointerCapture(e.pointerId); }));
    root.addEventListener('pointermove', e => {
      if (!held) return;
      const r = root.getBoundingClientRect();
      held.x = Math.max(20, Math.min(320, ((e.clientX - r.left) / r.width) * 340)); held.y = Math.max(20, Math.min(155, ((e.clientY - r.top) / r.height) * 190));
      draw();
    });
    const drop = () => { if (held) gsap.to(held, { ...held.home, duration: 1.1, ease: 'elastic.out(1,0.35)', onUpdate: draw }); held = null; };
    root.addEventListener('pointerup', drop); root.addEventListener('pointercancel', drop);
    draw();
  },
  blocks(el) {
    const list = $(el, 'ul');
    list.addEventListener('click', e => {
      const li = e.target.closest('li');
      if (!li) return;
      const all = [...list.children], before = all.map(n => n.getBoundingClientRect());
      list.prepend(li);
      all.forEach((n, i) => { const now = n.getBoundingClientRect(); gsap.fromTo(n, { x: before[i].x - now.x, y: before[i].y - now.y }, { x: 0, y: 0, duration: 0.5, ease: 'back.out(1.6)' }); });
    });
    list.querySelectorAll('li').forEach(li => { li.tabIndex = 0; li.setAttribute('role', 'button'); li.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), li.click())); });
  },
  table(el) {
    const out = $(el, '.verdict');
    el.querySelectorAll('.el').forEach(b => ['pointerenter', 'focus', 'click'].forEach(ev => b.addEventListener(ev, () => (out.textContent = b.dataset.use))));
  },
};

export function initToys(ctx) {
  document.querySelectorAll('[data-toy]').forEach(el => toys[el.dataset.toy]?.(el, ctx));
}
