// Homepage desktop: a tiled terminal where each workspace is a project. Names, stages and links are read from the page.
const PICKS = [
  { id: 'rewind', color: '#7aa2f7', kind: 'video summarisation', label: 'score', stat: '0.327 (even spacing 0.112)',
    about: 'Cuts long first-person video down to the moments that add new actions.',
    logo: ['.....##...##', '...####.####', '.###########', '.###########', '...####.####', '.....##...##'] },
  { id: 'trace', color: '#9ece6a', kind: 'warehouse vision', label: 'output', stat: 'live risk dashboard',
    about: 'Spots risky handling and unstable loads, then suggests a safer move.',
    logo: ['####....####', '##........##', '.....##.....', '.....##.....', '##........##', '####....####'] },
  { id: 'proofloop', color: '#ff9e64', kind: 'agent reliability', label: 'tests', stat: '90 passing',
    about: 'Turns an agent failure into a rule that blocks the next bad release.',
    logo: ['..........##', '........###.', '##....###...', '###..###....', '..#####.....', '....##......'] },
  { id: 'agentgit', color: '#bb9af7', kind: 'version control for agents', label: 'replay', stat: 'no model or server needed',
    about: 'Records an agent run, then replays, forks and diffs it.',
    logo: ['##.......##.', '##.......##.', '##....#####.', '##.####.....', '####........', '##..........'] },
];
const DOTS = ['#f7768e', '#ff9e64', '#e0af68', '#9ece6a', '#7dcfff', '#7aa2f7', '#bb9af7', '#c0caf5'];

export function initFeatured({ reduced }) {
  const root = document.getElementById('featured');
  const $ = s => root.querySelector(s);
  const bar = $('.om-ws'), out = $('.om-out'), side = $('.om-side'), cmd = $('.om-cmd'), clock = $('.om-clock');
  const el = (tag, cls, content = '') => Object.assign(document.createElement(tag), { className: cls, textContent: content });
  let current = 0, typing, auto;

  const projects = PICKS.map(pick => {
    const p = document.getElementById(pick.id);
    return { ...pick, name: p.querySelector('h2').textContent.trim(), url: p.querySelector('.repo a').href,
      stages: [...p.querySelectorAll('ol.flow li')].map(l => l.textContent.trim()) };
  });

  const buttons = projects.map((p, i) => {
    const b = el('button', '', `${i + 1} ${p.id}`);
    b.type = 'button';
    b.addEventListener('click', () => { stop(); show(i); });
    bar.append(b);
    return b;
  });

  const row = (label, ...content) => {
    const r = el('div', 'om-row'), v = el('span', '');
    v.append(...content);
    r.append(el('b', '', label), v);
    return r;
  };

  function show(i) {
    current = i;
    const p = projects[i];
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    root.style.setProperty('--c', p.color);

    const line = `fetch ${p.id}`;
    clearInterval(typing);
    let n = reduced ? line.length : 0;
    cmd.textContent = line.slice(0, n);
    if (!reduced) typing = setInterval(() => {
      cmd.textContent = line.slice(0, ++n);
      if (n >= line.length) clearInterval(typing);
    }, 40);

    const logo = el('div', 'om-logo');
    logo.setAttribute('aria-hidden', 'true');
    for (const ch of p.logo.join('')) logo.append(el('i', ch === '#' ? 'on' : ''));

    const info = el('div', 'om-info'), dots = el('div', 'om-dots');
    DOTS.forEach(c => { const d = el('i', ''); d.style.background = c; dots.append(d); });
    info.append(
      el('p', 'om-name', p.name), el('p', 'om-rule', '─'.repeat(22)),
      row('kind', p.kind), row(p.label, p.stat),
      row('open',
        Object.assign(el('a', '', 'details'), { href: `#${p.id}` }),
        Object.assign(el('a', '', 'source ↗'), { href: p.url, target: '_blank', rel: 'noopener' })),
      dots,
    );
    out.replaceChildren(logo, info);
    out.style.animation = 'none';
    void out.offsetWidth; // restart the fade-in
    out.style.animation = '';

    const flow = el('p', 'om-flow');
    p.stages.forEach((s, k) => {
      if (k) flow.append(el('em', '', '→'));
      const step = el('span', '', s);
      step.style.setProperty('--i', k);
      flow.append(step);
    });
    side.replaceChildren(el('p', '', `# ${p.about}`), flow);
  }

  const stop = () => clearInterval(auto);

  // 1-4 and the arrow keys switch workspaces while the window has focus
  root.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const i = step ? (current + step + projects.length) % projects.length : Number(e.key) - 1;
    if (!projects[i]) return;
    e.preventDefault();
    stop();
    show(i);
    buttons[i].focus();
  });

  const tick = () => (clock.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
  tick();
  setInterval(tick, 15000);

  show(0);
  if (!reduced) auto = setInterval(() => { if (!root.matches(':hover, :focus-within')) show((current + 1) % projects.length); }, 6000);
}
