// Homepage terminal. Click a folder or type a command. Names, stages and links are read from the page.
const PICKS = [
  { id: 'rewind', label: 'score', stat: '0.327 (even spacing 0.112)', about: 'Cuts long first-person video down to the moments that add new actions.' },
  { id: 'trace', label: 'output', stat: 'live risk dashboard', about: 'Spots risky handling and unstable loads, then suggests a safer move.' },
  { id: 'proofloop', label: 'tests', stat: '90 passing', about: 'Turns an agent failure into a rule that blocks the next bad release.' },
  { id: 'agentgit', label: 'replay', stat: 'no model or server needed', about: 'Records an agent run, then replays, forks and diffs it.' },
];

export function initFeatured({ reduced }) {
  const win = document.querySelector('#featured .tm-win');
  const el = (tag, cls, ...content) => {
    const n = Object.assign(document.createElement(tag), { className: cls });
    n.append(...content);
    return n;
  };
  const link = (text, href, out) => Object.assign(el('a', '', text), { href }, out && { target: '_blank', rel: 'noopener' });
  const prompt = () => [el('span', 'tm-user', 'prakarti@arch'), ':', el('span', 'tm-dir', '~/projects'), '$'];
  const command = (text, cls = '') => {
    const c = el('span', '', text);
    return { line: el('p', cls, ...prompt(), ' ', c), c };
  };

  const projects = PICKS.map(pick => {
    const p = document.getElementById(pick.id);
    return { ...pick, name: p.querySelector('h2').textContent.trim(), url: p.querySelector('.repo a').href,
      stack: [...p.querySelectorAll('ol.flow li')].map(l => l.textContent.trim()).join(' | ') };
  });

  const input = Object.assign(el('input', ''), { type: 'text', spellcheck: false, autocomplete: 'off', autocapitalize: 'off', placeholder: '' });
  input.setAttribute('aria-label', 'Terminal command: type help');
  let timers = [];

  const readme = p => {
    const row = (k, v) => el('p', '', el('span', 'tm-key', k), v);
    return [
      el('p', 'tm-title tm-gap', `# ${p.name}`),
      el('p', '', p.about),
      el('p', 'tm-gap', el('span', 'tm-key', p.label), p.stat),
      row('stack', p.stack),
      el('p', 'tm-gap', link('./details', `#${p.id}`), link('./source ↗', p.url, true)),
    ];
  };

  // the first screen: who she is, the stack, and the projects as a clickable listing
  const SHORT = { rewind: 'video summariser for first-person footage', trace: 'warehouse risk detection', proofloop: 'release gate for AI agents', agentgit: 'replay and diff agent runs' };
  const intro = () => {
    const pair = (k, v) => el('p', 'nf-row', el('span', 'nf-key', k), el('span', '', v));
    return el('div', 'nf',
      el('p', 'nf-name', 'Prakarti Dubey'),
      pair('work', 'Software Developer @ LockedIn'),
      pair('', 'Machine Learning Intern @ Bahbeta AI'),
      pair('study', 'CS @ VIT, class of 2028, CGPA 9.01'),
      pair('stack', 'Python, C++, TypeScript, PyTorch, FastAPI, Neo4j, Docker'));
  };
  const listing = () => el('div', 'nf-list', ...projects.map(p => {
    const b = el('button', '', el('span', 'nf-dir', `${p.id}/`), el('span', 'nf-what', SHORT[p.id]), el('span', 'nf-go', '↵'));
    b.type = 'button';
    b.addEventListener('click', () => open(p));
    return b;
  }));

  // one screen per command, as if the terminal were cleared each time
  function screen(typed, body, selected, animate) {
    timers.forEach(clearTimeout);
    timers = [];
    const home = typed === 'whoami';
    const ls = command(home ? 'ls projects/' : 'ls', home ? 'tm-gap' : ''), list = el('div', 'tm-ls');
    projects.forEach(p => {
      const b = el('button', '', `${p.id}/`);
      b.type = 'button';
      b.setAttribute('aria-pressed', p === selected);
      b.addEventListener('click', () => open(p));
      list.append(b);
    });
    const run = command(typed, home ? '' : 'tm-gap'), last = el('p', 'tm-last tm-gap', ...prompt(), input);
    // the first screen reads whoami, then the project listing; other commands show the folders first
    const after = home ? [...body, ls.line, listing(), last] : [...body, last];
    win.replaceChildren(...(home ? [run.line] : [ls.line, list, run.line]), ...after);
    win.scrollTop = 0;
    input.value = '';
    if (!animate || reduced) return;
    run.c.textContent = '';
    after.forEach(n => (n.style.visibility = 'hidden'));
    [...typed].forEach((_, i) => timers.push(setTimeout(() => (run.c.textContent = typed.slice(0, i + 1)), 500 + i * 55)));
    after.forEach((n, i) => timers.push(setTimeout(() => (n.style.visibility = ''), 650 + typed.length * 55 + i * 90)));
  }

  const open = (p, typed = `cat ${p.id}/README`) => screen(typed, readme(p), p, false);

  function run(raw) {
    const text = raw.trim();
    const words = text.toLowerCase().replace(/\/(readme)?/g, ' ').split(/\s+/);
    const p = projects.find(x => words.includes(x.id));
    if (p) return open(p, text);
    const say = (...lines) => screen(text, lines.map((l, i) => el('p', i ? '' : 'tm-gap', l)), null, false);
    if (['whoami', 'home', 'neofetch'].includes(words[0])) return screen('whoami', [intro()], null, false);
    if (words[0] === 'resume') return say(link('Prakarti_Dubey_Resume.pdf ↓', './Prakarti_Dubey_Resume.pdf'));
    if (!text || words[0] === 'clear' || words[0] === 'ls') return say('click a folder above, or type its name');
    if (words[0] === 'help') return say('commands: whoami, ls, cat <project>, resume, clear', `projects: ${projects.map(x => x.id).join(', ')}`);
    say(`bash: ${words[0]}: command not found (try help)`);
  }

  input.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    run(input.value);
    input.focus({ preventScroll: true });
  });
  win.addEventListener('click', e => {
    if (!e.target.closest('a, button, input') && !String(getSelection())) input.focus({ preventScroll: true });
  });

  screen('whoami', [intro()], null, true);
}
