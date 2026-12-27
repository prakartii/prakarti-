import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/instrument-sans';
import 'lenis/dist/lenis.css';
import './style.css';
import Lenis from 'lenis';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stations = [...document.querySelectorAll('[data-station]')];
const rail = document.querySelector('.rail');
const canvas = document.getElementById('world');
if (!reduced) new Lenis({ autoRaf: true, anchors: true });

let world = null;
// Text stays readable if 3D is unavailable.
import('./world.js')
  .then(({ createWorld }) => { world = createWorld(canvas, { reduced }); onScroll(); })
  .catch(() => { canvas.remove(); document.documentElement.classList.add('no-webgl'); });

// Hold on each station, then travel to the next as its top approaches.
function onScroll() {
  const vh = innerHeight;
  let index = 0;
  for (let i = 1; i < stations.length; i++) {
    const top = stations[i].getBoundingClientRect().top;
    index += Math.min(1, Math.max(0, (vh * 0.9 - top) / (vh * 0.8)));
  }
  world?.setIndex(index);
  const last = stations[stations.length - 1].getBoundingClientRect().bottom;
  rail.classList.toggle('on', index > 0.6 && last > vh * 0.6);
  [...rail.children].forEach((a, i) => (i === Math.round(index) - 1 ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

document.querySelectorAll('[data-act]').forEach(btn => btn.addEventListener('click', () => world?.act(btn.dataset.act)));
