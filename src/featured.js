// Homepage terminal: "runs" each featured project. Names, summaries, stages and links are read from the page.
const RUNS = [
  { id: 'rewind', file: 'rewind', cmd: './rewind --input first_person.mp4',
    results: [['challenge score', ''], ['rewind      ', '████████████████████ 0.327', 'ft-ok'], ['even spacing', '███████ 0.112', 'ft-dim']] },
  { id: 'trace', file: 'trace', cmd: './trace watch --source warehouse.cam',
    results: [['live: React dashboard over WebSockets, incident replay, what-if view', 'ft-ok']] },
  { id: 'proofloop', file: 'proofloop', cmd: './proofloop gate --suite claims',
    results: [['90 passing pytest tests · 2,500 synthetic claims', 'ft-ok'], ['release gate: PASS or BLOCKED from eight checks', '']] },
  { id: 'agentgit', file: 'agentgit', cmd: './agentgit replay --fork-at-step',
    results: [['replays without a model or server; a drifting run fails CI', 'ft-ok']] },
];

export function initFeatured({ reduced }) {
  const root = document.getElementById('featured');
  const tabs = root.querySelector('.ft-tabs'), body = root.querySelector('.ft-body');
  const el = (tag, cls, content = '') => Object.assign(document.createElement(tag), { className: cls, textContent: content });
  let timers = [], current = 0, held = false;

  const projects = RUNS.map(run => {
    const p = document.getElementById(run.id), text = s => p.querySelector(s).textContent.trim();
    return { ...run, name: text('h2'), kind: text('.kind'), about: text('.summary'),
      stages: [...p.querySelectorAll('ol.flow li')].map(l => l.textContent.trim()), url: p.querySelector('.repo a').href };
  });

  const buttons = projects.map((p, i) => {
    const b = el('button', '', `${p.file}.sh`);
    b.type = 'button';
    b.addEventListener('click', () => { held = true; show(i); });
    tabs.append(b);
    return b;
  });

  const prompt = () => {
    const line = el('p', ''), ps = el('span', 'ft-ps', 'prakarti@dev');
    ps.append(' ', el('b', '', '~/projects'), ' $ ');
    const cmd = el('span', 'ft-cmd ft-caret');
    line.append(ps, cmd);
    return [line, cmd];
  };

  // everything the run prints after the command, one entry per line
  function output(p) {
    const lines = p.stages.map((s, i) => {
      const line = el('p', '');
      line.append(el('span', 'ft-dim', `[${i + 1}/${p.stages.length}] `), `${s} `.padEnd(30, '·') + ' ', el('span', 'ft-ok', 'ok'));
      return line;
    });
    lines.push(el('p', 'ft-head gap', `# ${p.name} | ${p.kind}`), el('p', 'ft-about', p.about));
    p.results.forEach((r, i) => {
      const bar = r.length === 3;
      const line = el('p', `${bar ? r[2] : r[1]}${i ? '' : ' gap'}`, bar ? `${r[0]}  ${r[1]}` : r[0]);
      lines.push(line);
    });
    const links = el('p', 'gap');
    links.append(
      Object.assign(el('a', '', '→ view project'), { href: `#${p.id}` }),
      Object.assign(el('a', '', '→ source code'), { href: p.url, target: '_blank', rel: 'noopener' }),
    );
    lines.push(links);
    return lines;
  }

  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  // move on to the next project unless the reader has taken over
  function advance() {
    if (held) return;
    if (root.matches(':hover')) later(advance, 4000);
    else show((current + 1) % projects.length);
  }

  function show(i) {
    current = i;
    timers.forEach(clearTimeout);
    timers = [];
    const p = projects[i];
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    const [line, cmd] = prompt(), rest = output(p), [end] = prompt();
    end.classList.add('gap');
    body.replaceChildren(line, ...rest, end);
    body.scrollTop = 0;
    if (reduced) {
      cmd.textContent = p.cmd;
      cmd.classList.remove('ft-caret');
      return;
    }
    [...rest, end].forEach(n => (n.style.visibility = 'hidden'));
    [...p.cmd].forEach((_, n) => later(() => (cmd.textContent = p.cmd.slice(0, n + 1)), 300 + n * 32));
    const start = 500 + p.cmd.length * 32;
    later(() => cmd.classList.remove('ft-caret'), start);
    [...rest, end].forEach((node, n) => later(() => (node.style.visibility = ''), start + n * 170));
    later(advance, start + rest.length * 170 + 7000);
  }

  show(0);
}
