// Homepage panel: steps through how each headline project works.
const SYSTEMS = [
  { id: 'trace', name: 'TRACE', foot: 'Warehouse safety, from camera feed to a safer move', steps: [
    ['watch', 'Tracks people, boxes and pallets', 'YOLOv8 · ByteTrack'],
    ['judge', 'Checks behaviour, structure and conformance', 'MediaPipe · NetworkX'],
    ['plan', 'Recommends a safer placement, and why', 'Safe Action Planner'],
    ['show', 'Live dashboard, replay and what-if', 'React · WebSockets'] ] },
  { id: 'rewind', name: 'REWIND', foot: '0.327 challenge score vs 0.112 evenly spaced, on CPU', steps: [
    ['decode', 'Long first-person video in', 'FFmpeg'],
    ['motion', 'Measures movement between frames', 'optical flow'],
    ['understand', 'Finds and labels the actions', 'ActionFormer · CLIP'],
    ['select', 'Keeps the clips that add new actions', 'selector'] ] },
  { id: 'proofloop', name: 'Proofloop', foot: 'Proven on 2,500 synthetic claims, 90 passing tests', steps: [
    ['trace', 'Records the failing agent run', 'agent trace'],
    ['diagnose', 'Turns the failure into a contract', 'executable rule'],
    ['enforce', 'Applies the rule while the agent runs', 'runtime check'],
    ['gate', 'PASS or BLOCKED from eight checks', 'release gate'] ] },
  { id: 'traceopt', name: 'TraceOpt', foot: '8.3% mean cycle error on held-out variants', steps: [
    ['compile', 'C to LLVM IR', 'Clang'],
    ['vary', 'Tries loop unrolling variants', 'LLVM passes'],
    ['predict', 'Estimates the cost of proving each', 'RISC Zero model'],
    ['choose', 'Takes the cheaper one, or leaves it', 'proving cost'] ] },
];

export function initSystems({ reduced }) {
  const box = document.querySelector('.sys');
  const tabs = box.querySelector('.sys-tabs'), list = box.querySelector('.sys-steps');
  const foot = box.querySelector('.sys-foot p'), more = box.querySelector('.sys-foot a');
  let system = 0, step = 0, picked = false, held = false;

  const buttons = SYSTEMS.map((s, i) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: s.name });
    b.addEventListener('click', () => { picked = true; show(i); });
    tabs.append(b);
    return b;
  });

  function light() {
    [...list.children].forEach((li, i) => {
      li.classList.toggle('done', reduced || i < step);
      li.classList.toggle('on', !reduced && i === step);
    });
  }

  function show(i) {
    system = i; step = 0;
    const s = SYSTEMS[i];
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    list.replaceChildren(...s.steps.map(([name, about, tool]) => {
      const li = document.createElement('li');
      for (const [tag, value] of [['b', name], ['span', about], ['code', tool]]) li.append(Object.assign(document.createElement(tag), { textContent: value }));
      return li;
    }));
    foot.textContent = s.foot;
    more.href = `#${s.id}`;
    light();
  }

  show(0);
  if (reduced) return;
  box.addEventListener('pointerenter', () => (held = true));
  box.addEventListener('pointerleave', () => (held = false));
  setInterval(() => {
    if (document.hidden || box.getBoundingClientRect().bottom < 0) return;
    if (step < SYSTEMS[system].steps.length - 1) step++;
    else if (picked || held) step = 0;
    else return show((system + 1) % SYSTEMS.length);
    light();
  }, 1300);
}
