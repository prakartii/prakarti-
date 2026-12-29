// Homepage window: four headline projects, one at a time. Everything shown is read from the page.
const IDS = ['rewind', 'trace', 'proofloop', 'agentgit'];

export function initFeatured({ reduced }) {
  const root = document.getElementById('featured');
  const tabs = root.querySelector('.ft-tabs'), body = root.querySelector('.ft-body');
  const el = (tag, cls, content) => Object.assign(document.createElement(tag), { className: cls, textContent: content });
  let timer;

  const projects = IDS.map(id => {
    const p = document.getElementById(id), text = s => p.querySelector(s).textContent.trim();
    return { id, name: text('h2'), kind: text('.kind'), about: text('.summary'),
      stack: [...p.querySelectorAll('ol.flow li')].map(l => l.textContent).join('  →  '), url: p.querySelector('.repo a').href };
  });

  const buttons = projects.map((p, i) => {
    const b = el('button', '', p.name);
    b.type = 'button';
    b.addEventListener('click', () => show(i, false));
    tabs.append(b);
    return b;
  });

  function show(i, typed) {
    const p = projects[i];
    clearInterval(timer);
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    const cmd = el('p', 'ft-cmd', '');
    const links = el('div', 'ft-links', '');
    links.append(
      Object.assign(el('a', '', 'View project'), { href: `#${p.id}` }),
      Object.assign(el('a', '', 'Source code'), { href: p.url, target: '_blank', rel: 'noopener' }),
    );
    const rest = [el('h2', '', p.name), el('p', 'ft-kind', p.kind), el('p', 'ft-about', p.about), el('p', 'ft-stack', p.stack), links];
    const line = `cat projects/${p.id}`;
    body.replaceChildren(cmd, ...rest);
    if (!typed || reduced) return void (cmd.textContent = line);
    // the command types itself once, on arrival
    rest.forEach(n => (n.style.visibility = 'hidden'));
    let n = 0;
    timer = setInterval(() => {
      cmd.textContent = line.slice(0, ++n);
      if (n < line.length) return;
      clearInterval(timer);
      rest.forEach(node => (node.style.visibility = ''));
    }, 45);
  }

  show(0, true);
}
