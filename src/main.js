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

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stations = [...document.querySelectorAll('.station')];
const links = [...document.querySelectorAll('.lift a')];
const canvas = document.getElementById('world');
const loader = document.getElementById('loader');
if (!reduced) new Lenis({ autoRaf: true, anchors: true });

let world = null, ORDER = [];
initToys({ act: id => world?.act(id) });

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
  links.forEach(a => (a.dataset.go === current.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

// Each kind of card arrives in its own way.
const entrances = {
  sheet: { y: -120, rotation: -5, ease: 'bounce.out', duration: 0.9 },
  film: { x: -500, ease: 'power4.out', duration: 0.9 },
  gate: { scale: 0.7, ease: 'back.out(2)' },
  graph: { rotationX: -70, transformOrigin: 'top', ease: 'power3.out' },
  term: { scaleY: 0.05, ease: 'power4.out', duration: 0.5 },
  graphline: { y: 200, ease: 'back.out(1.4)' },
  shelf: { x: -220, rotation: -3, ease: 'power3.out' },
  chart: { rotationY: 70, transformOrigin: 'left', ease: 'power3.out', duration: 0.9 },
  phone: { y: 260, rotation: 14, ease: 'back.out(1.5)', duration: 0.8 },
  atlas: { scale: 1.25, ease: 'expo.out', duration: 0.8 },
  browser: { x: 260, ease: 'expo.out', duration: 0.8 },
  table: { y: 90, ease: 'power3.out' },
  post: { rotation: -16, y: -200, ease: 'back.out(1.3)', duration: 0.9 },
};
if (!reduced) {
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const card = e.target;
    const kind = Object.keys(entrances).find(k => card.classList.contains(k));
    gsap.from(card, { opacity: 0, transformPerspective: 900, clearProps: 'transform,opacity', duration: 0.7, ...entrances[kind] });
    seen.unobserve(card);
  }), { threshold: 0.15 });
  document.querySelectorAll('.card').forEach(c => seen.observe(c));
  gsap.from('.intro > *', { y: 40, opacity: 0, stagger: 0.09, duration: 0.8, ease: 'power3.out', delay: 0.2 });
}

document.querySelector('[data-copy]').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch { b.textContent = 'Copy it from above'; }
});
