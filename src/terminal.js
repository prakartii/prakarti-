// A small shell over the portfolio. Everything it prints is read from the page, so it never drifts from it.
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const text = (el, s) => el.querySelector(s)?.textContent.trim() ?? '';

// One shell, used twice: inside the homepage and in the pop-up opened with the backtick key.
function shell(root, close) {
  const out = root.querySelector('.term-out');
  const input = root.querySelector('input');
  const past = [];
  let at = 0;

  const projects = $$('main [data-project]').map(s => ({
    id: s.id, name: text(s, 'h2'), kind: text(s, '.kind'), about: text(s, '.summary'), url: s.querySelector('.repo a').href,
  }));
  const links = { github: 'https://github.com/prakartii', linkedin: 'https://www.linkedin.com/in/prakarti-dubey-838534321', email: 'mailto:prakarti.dubey2006@gmail.com' };

  function say(line = '', cls, href) {
    const p = document.createElement('p');
    if (cls) p.className = cls;
    if (href) {
      const a = Object.assign(document.createElement('a'), { href, textContent: line, target: '_blank', rel: 'noopener' });
      p.append(a);
    } else p.textContent = line;
    out.append(p);
    return p;
  }

  function go(id) {
    close?.();
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
  }

  const commands = {
    help: ['list the commands', () => Object.entries(commands).forEach(([k, [d]]) => say(`${k.padEnd(12)}${d}`))],
    about: ['who I am', () => { say(document.querySelector('.headline').textContent); $$('.roleline > span').forEach(s => say(s.textContent)); }],
    experience: ['where I have worked', () => $$('.job').forEach(j => { say(`${text(j, 'h3')}  |  ${text(j, '.role')}  |  ${text(j, '.when')}`, 'hi'); say(text(j, '.summary')); })],
    projects: ['what I have built', () => { projects.forEach(p => { say(p.id, 'hi'); say(`${p.name}: ${p.kind}`); }); say('Type "cat trace" to read one, or "goto trace" to see it.', 'dim'); }],
    cat: ['read a project: cat rewind', arg => {
      const p = projects.find(p => p.id === arg);
      if (!p) return say(`Which one? ${projects.map(p => p.id).join(', ')}`, 'err');
      say(`${p.name}: ${p.kind}`, 'hi'); say(p.about); say(p.url, '', p.url);
    }],
    skills: ['languages and tools', () => $$('.skills > div').forEach(d => { say(text(d, 'dt'), 'hi'); say($$('li', d).map(l => l.textContent).join(', ')); })],
    education: ['studies and awards', () => { $$('#education .two div > *').forEach(e => say(e.textContent)); $$('#education .points li').forEach(l => say('* ' + l.textContent)); }],
    contact: ['reach me', () => Object.entries(links).forEach(([k, url]) => say(`${k}: ${url.replace('mailto:', '')}`, '', url))],
    goto: ['jump to a section: goto contact', arg => {
      const ids = ['home', 'experience', ...projects.map(p => p.id), 'about', 'contact'];
      if (!ids.includes(arg)) return say(`Where to? ${ids.join(', ')}`, 'err');
      go(arg === 'experience' ? 'sec-experience' : arg);
    }],
    clear: ['empty the screen', () => out.replaceChildren()],
    ...(close && { exit: ['close the terminal', close] }),
    whoami: ['one line about me', () => say('Prakarti Dubey. Software developer and CS student at VIT Vellore.')],
    now: ['what I am doing now', () => $$('.roleline > span').forEach(s => say(s.textContent))],
    ls: ['list projects', () => say(projects.map(p => p.id).join('  '), 'hi')],
  };

  function run(line, follow) {
    const [name, arg] = line.trim().toLowerCase().split(/\s+/);
    if (!name) return;
    past.push(line); at = past.length;
    const echo = say(`visitor@prakarti:~$ ${line}`, 'echo');
    if (Object.hasOwn(commands, name)) commands[name][1](arg);
    else say(`${name}: command not found. Try "help".`, 'err');
    // start reading from the command just typed, not from the end of a long answer
    if (echo.isConnected) out.scrollTop = follow ? out.scrollHeight : echo.offsetTop - out.offsetTop;
  }

  root.querySelector('form').addEventListener('submit', e => { e.preventDefault(); run(input.value); input.value = ''; });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      at = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = past[at] ?? '';
    } else if (e.key === 'Tab' && input.value) {
      const [name, arg] = input.value.split(' ');
      const pool = arg === undefined ? Object.keys(commands) : projects.map(p => p.id);
      const hit = pool.find(w => w.startsWith(arg ?? name));
      if (hit) { e.preventDefault(); input.value = arg === undefined ? hit : `${name} ${hit}`; }
    }
  });
  $$('[data-run-cmd]', root).forEach(b => b.addEventListener('click', () => run(b.dataset.runCmd)));
  return { run, input };
}

export function initTerminal({ lenis, reduced } = {}) {
  const dialog = document.getElementById('term');
  const popup = shell(dialog, () => dialog.close());
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { lenis?.start(); document.documentElement.classList.remove('term-open'); });

  function open() {
    if (dialog.open) return;
    lenis?.stop();
    document.documentElement.classList.add('term-open');
    dialog.showModal();
    popup.input.focus();
  }
  $$('[data-term]').forEach(b => b.addEventListener('click', open));
  addEventListener('keydown', e => {
    if (e.key === '`' && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); open(); }
  });

  boot(document.getElementById('shell'), reduced);
}

// The homepage shell types its first commands by itself, and hands over as soon as the visitor touches it.
function boot(root, reduced) {
  const inline = shell(root);
  const script = ['whoami', 'ls', 'cat rewind'];
  let taken = false;
  const take = () => {
    if (taken) return;
    taken = true;
    inline.input.value = '';
    script.splice(0).forEach(c => inline.run(c, true));
  };
  root.addEventListener('pointerdown', take, true);
  inline.input.addEventListener('focus', take);
  root.addEventListener('keydown', take, true);
  if (reduced) return take();
  const wait = ms => new Promise(r => setTimeout(r, ms));
  (async () => {
    await wait(700);
    while (script.length && !taken) {
      for (let i = 1; !taken && i <= script[0].length; i++) { inline.input.value = script[0].slice(0, i); await wait(75); }
      await wait(260);
      if (taken) return;
      inline.input.value = '';
      inline.run(script.shift(), true);
      await wait(650);
    }
  })();
}
