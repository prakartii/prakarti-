import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource-variable/fraunces/opsz-italic.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/500.css';
import 'lenis/dist/lenis.css';
import './style.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { initToys } from './toys.js';
import { initTerminal } from './terminal.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stations = [...document.querySelectorAll('.station')];
const links = [...document.querySelectorAll('.lift a')];
const canvas = document.getElementById('world');
const loader = document.getElementById('loader');
const lenis = reduced ? null : new Lenis({ autoRaf: true, anchors: true });

let world = null, ORDER = [];
initToys({ act: id => world?.act(id) });
initTerminal({ lenis });

const hide = () => loader.classList.add('done');
import('./world.js')
  .then(async m => {
    ORDER = m.ORDER;
    world = await m.createWorld(canvas, { reduced, say: () => () => {}, onProgress: p => (loader.querySelector('i').style.transform = `scaleX(${p})`) });
    onScroll(); hide();
  })
  .catch(err => { console.error(err); canvas.remove(); document.documentElement.classList.add('no-webgl'); hide(); });

function onScroll() {
  let current = stations[0];
  for (const s of stations) if (s.getBoundingClientRect().top <= innerHeight * 0.45) current = s;
  const d = current.dataset;
  world?.set({
    floor: ORDER.indexOf(d.floor),
    wide: 'hero' in d ? 1 : 0,
    desk: 'desk' in d ? Number(d.desk) : -1,
    zoom: 'desk' in d ? 0.82 : d.side === 'full' ? 1.35 : 1,
    side: d.side,
  });
  // the floor rail would sit on top of the plain pages, so it steps aside there
  const lift = document.querySelector('.lift');
  lift.hidden = [...document.querySelectorAll('.page')].some(p => { const r = p.getBoundingClientRect(); return r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4; });
  links.forEach(a => (a.dataset.go === current.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

if (!reduced) {
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    gsap.from(e.target, { opacity: 0, y: 28, duration: 0.6, ease: 'power3.out', clearProps: 'transform,opacity' });
    seen.unobserve(e.target);
  }), { threshold: 0.15 });
  document.querySelectorAll('.card,.job').forEach(c => seen.observe(c));
  gsap.from('.intro > *', { y: 24, stagger: 0.07, duration: 0.6, ease: 'power3.out', delay: 0.2 });
}

document.querySelector('[data-copy]').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch { b.textContent = 'Copy it from above'; }
});

const typed = document.querySelector('[data-typed]');
if (!reduced) {
  const lines = ['release gates for AI agents', 'survival models on PET/CT radiomics', 'retrieval over knowledge graphs', 'real-time vision pipelines', 'developer tools for agent runs'];
  let line = 0, n = lines[0].length, step = -1;
  (function type() {
    n += step;
    if (n < 0) { n = 0; step = 1; line = (line + 1) % lines.length; }
    typed.textContent = lines[line].slice(0, n);
    let wait = step > 0 ? 55 : 24;
    if (n >= lines[line].length) { step = -1; wait = 1900; }
    setTimeout(type, wait);
  })();
}

// show the reel already picked, so the six chosen clips are lit when it scrolls into view
const reel = document.querySelector('[data-toy=reel]');
new IntersectionObserver(([e], seen) => {
  if (!e.isIntersecting) return;
  reel.querySelector('[data-pick=smart]').click();
  seen.disconnect();
}, { threshold: 0.6 }).observe(reel);
