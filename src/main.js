import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/jetbrains-mono/latin-700.css';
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
import { initFeatured } from './featured.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stations = [...document.querySelectorAll('.station')];
const canvas = document.getElementById('world');
const loader = document.getElementById('loader');
const lenis = reduced ? null : new Lenis({ autoRaf: true, anchors: true });

let world = null, ORDER = [];
initToys({ act: id => world?.act(id) });
initTerminal({ lenis });
initFeatured({ reduced });

const hide = () => loader.classList.add('done');
hide(); // the homepage needs no 3D; the scenes further down load behind it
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
  canvas.classList.toggle('away', 'hero' in d); // the homepage has the featured-work window instead of the building
  world?.set({
    floor: ORDER.indexOf(d.floor),
    wide: 'hero' in d ? 1 : 0,
    desk: 'desk' in d ? Number(d.desk) : -1,
    zoom: 'desk' in d ? 0.82 : d.side === 'full' ? 1.35 : 1,
    side: d.side,
  });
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

// clock on the homepage's top bar
const clock = document.querySelector('header .clock');
const tick = () => (clock.textContent = new Date().toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' }));
tick();
setInterval(tick, 15000);
