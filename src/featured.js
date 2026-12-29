// Homepage terminal: a project picker. Names, stages and links are read from the page.
const PICKS = [
  { id: 'rewind', tag: 'video summarisation', stat: '0.327', note: 'challenge score, against 0.112 for even spacing',
    about: 'Cuts long first-person video down to the moments that add new actions.' },
  { id: 'trace', tag: 'warehouse vision', stat: 'Live', note: 'risk flags on a real-time dashboard',
    about: 'Spots risky handling and unstable loads, then suggests a safer move.' },
  { id: 'proofloop', tag: 'agent reliability', stat: '90', note: 'passing tests behind the release gate',
    about: 'Turns an agent failure into a rule that blocks the next bad release.' },
  { id: 'agentgit', tag: 'version control for agents', stat: 'Offline', note: 'replay with no model or server',
    about: 'Records an agent run, then replays, forks and diffs it.' },
];

export function initFeatured({ reduced }) {
  const root = document.getElementById('featured');
  const menu = root.querySelector('.ft-menu'), out = root.querySelector('.ft-out'), cmd = root.querySelector('.ft-cmd');
  const el = (tag, cls, content = '') => Object.assign(document.createElement(tag), { className: cls, textContent: content });
  let current = 0, auto;

  const projects = PICKS.map(pick => {
    const p = document.getElementById(pick.id);
    return { ...pick, name: p.querySelector('h2').textContent.trim(), url: p.querySelector('.repo a').href,
      stages: [...p.querySelectorAll('ol.flow li')].map(l => l.textContent.trim()) };
  });

  const buttons = projects.map((p, i) => {
    const b = el('button', '');
    b.type = 'button';
    b.append(el('span', '', p.name), el('span', '', p.tag));
    b.addEventListener('click', () => { stop(); show(i); });
    menu.append(b);
    return b;
  });

  function show(i) {
    current = i;
    const p = projects[i];
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    cmd.textContent = `open ${p.id}`;

    const stat = el('p', 'ft-stat');
    stat.append(el('strong', '', p.stat), el('span', '', p.note));
    const flow = el('p', 'ft-flow');
    p.stages.forEach((s, n) => {
      if (n) flow.append(el('em', '', '→'));
      const step = el('span', '', s);
      step.style.setProperty('--i', n);
      flow.append(step);
    });
    const links = el('p', 'ft-links');
    links.append(
      Object.assign(el('a', '', 'view project'), { href: `#${p.id}` }),
      Object.assign(el('a', '', 'source code ↗'), { href: p.url, target: '_blank', rel: 'noopener' }),
    );
    out.replaceChildren(stat, el('p', 'ft-about', p.about), flow, links);
    out.style.animation = 'none';
    void out.offsetWidth; // restart the fade-in
    out.style.animation = '';
  }

  const stop = () => clearInterval(auto);

  menu.addEventListener('keydown', e => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    stop();
    show((current + step + projects.length) % projects.length);
    buttons[current].focus();
  });

  show(0);
  cmd.classList.add('ft-caret');
  // walk down the list until the reader takes over
  if (!reduced) auto = setInterval(() => { if (!root.matches(':hover, :focus-within')) show((current + 1) % projects.length); }, 6000);
}
