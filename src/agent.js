// The homepage console: a scripted agent that plans, "calls tools" that read this page, then answers.
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const text = (el, s) => el.querySelector(s)?.textContent.trim() ?? '';

export function initAgent({ reduced }) {
  const root = document.getElementById('agent');
  const log = root.querySelector('.ag-log'), state = root.querySelector('[data-state]');
  const nodes = $$('.ag-graph li', root), input = root.querySelector('input');
  let turn = 0;

  const projects = () => $$('[data-project]').map(p => ({
    id: p.id, name: text(p, 'h2'), kind: text(p, '.kind'), about: text(p, '.summary'),
    flow: $$('ol.flow li', p).map(l => l.textContent), url: p.querySelector('.repo a').href,
  }));
  const jobs = () => $$('.job').map(j => ({ name: text(j, 'h3'), role: text(j, '.role'), when: text(j, '.when'), about: text(j, '.summary') }));
  const skills = () => $$('.skills > div').map(d => [text(d, 'dt'), $$('dd span', d).map(s => s.textContent).join(', ')]);
  const mail = 'prakarti.dubey2006@gmail.com';

  // each plan: the reasoning line, the tool call, and what comes back
  const plans = {
    built: () => { const all = projects(); return { plan: 'List the projects and what each one does.', tool: 'search_projects()', got: `${all.length} projects`,
      answer: all.map(p => [p.name, p.kind]), link: ['See them', '#sec-projects'] }; },
    work: () => { const all = jobs(); return { plan: 'Look up roles, newest first.', tool: 'read_experience()', got: `${all.length} roles`,
      answer: all.map(j => [j.name, `${j.role}, ${j.when}`]), link: ['Full experience', '#sec-experience'] }; },
    project: id => { const p = projects().find(p => p.id === id); return { plan: `Open ${p.name} and trace its pipeline.`, tool: `open_project("${p.id}")`, got: `${p.flow.length} stages`,
      pipe: p.flow, say: p.about, link: ['Source code', p.url] }; },
    skills: () => { const all = skills(); return { plan: 'Group the languages and tools.', tool: 'list_skills()', got: `${all.length} groups`, answer: all }; },
    hire: () => ({ plan: 'Check availability and how to get in touch.', tool: 'check_availability()', got: 'open',
      answer: [['Status', 'Open to software and AI/ML internships'], ...$$('.roleline > span').map(s => ['Now', s.textContent])], link: [mail, `mailto:${mail}`] }),
    other: () => ({ plan: 'That is outside what this page covers.', tool: 'help()', got: 'suggestions',
      say: 'Try asking about projects, experience, skills, internships, or a project by name such as TRACE or REWIND.' }),
  };

  function route(q) {
    const s = q.toLowerCase().replace(/[\s-]/g, '');
    const hit = projects().sort((a, b) => b.id.length - a.id.length).find(p => s.includes(p.id) || s.includes(p.name.toLowerCase().replace(/[\s-]/g, '')));
    if (hit) return ['project', hit.id];
    if (/skill|stack|language|tool|tech/.test(s)) return ['skills'];
    if (/work|experience|intern(?!ship)|job|company|role/.test(s) && !/open|hire|avail/.test(s)) return ['work'];
    if (/hire|open|avail|contact|mail|reach|internship|cgpa/.test(s)) return ['hire'];
    if (/built|build|project|made/.test(s)) return ['built'];
    return ['other'];
  }

  const add = (cls, content = '') => {
    const p = Object.assign(document.createElement('p'), { className: cls, textContent: content });
    log.append(p); log.scrollTop = log.scrollHeight;
    return p;
  };
  const step = (i, label) => {
    state.textContent = label;
    nodes.forEach((n, j) => { n.classList.toggle('on', j === i); n.classList.toggle('done', j < i); });
  };

  async function ask(question, [kind, arg]) {
    const mine = ++turn;
    const live = () => mine === turn;
    const wait = ms => (reduced ? Promise.resolve() : new Promise(r => setTimeout(r, ms)));
    const type = async (p, s) => {
      if (reduced) return void (p.textContent = s);
      for (let i = 3; live() && i < s.length + 3; i += 3) { p.textContent = s.slice(0, i); log.scrollTop = log.scrollHeight; await wait(12); }
    };
    log.replaceChildren();
    add('q', question);
    step(0, 'reading'); await wait(350);
    if (!live()) return;
    const r = plans[kind](arg);
    step(1, 'planning'); await type(add('plan'), r.plan); await wait(300);
    if (!live()) return;
    step(2, 'calling tools'); const call = add('call run', r.tool); await wait(700);
    if (!live()) return;
    call.classList.remove('run'); call.textContent = `${r.tool} → ${r.got}`;
    step(3, 'answering');
    if (r.pipe) {
      const row = add('pipe');
      for (const stage of r.pipe) { row.append(Object.assign(document.createElement('code'), { textContent: stage })); await wait(160); if (!live()) return; }
    }
    if (r.say) await type(add('say'), r.say);
    for (const [k, v] of r.answer ?? []) {
      if (!live()) return;
      const p = add('row');
      p.append(Object.assign(document.createElement('b'), { textContent: k }), Object.assign(document.createElement('span'), { textContent: v }));
      log.scrollTop = log.scrollHeight; await wait(110);
    }
    if (!live()) return;
    if (r.link) {
      const a = Object.assign(document.createElement('a'), { textContent: `${r.link[0]} ↗`, href: r.link[1] });
      if (r.link[1].startsWith('http')) Object.assign(a, { target: '_blank', rel: 'noopener' });
      add('go').append(a);
    }
    if (!reduced) log.scrollTo({ top: 0, behavior: 'smooth' }); // back to the start, so the answer reads from the top
    step(4, 'done');
  }

  $$('[data-ask]', root).forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.ask;
    ask(b.textContent, k === 'traceopt' ? ['project', k] : [k]);
  }));
  root.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    input.value = '';
    ask(q, route(q));
  });

  setTimeout(() => turn || ask('How does TraceOpt work?', ['project', 'traceopt']), reduced ? 0 : 900);
}
