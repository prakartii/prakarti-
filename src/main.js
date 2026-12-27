import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/instrument-sans';
import 'lenis/dist/lenis.css';
import './style.css';
import Lenis from 'lenis';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stations = [...document.querySelectorAll('.station')];
const links = [...document.querySelectorAll('.lift a')];
const canvas = document.getElementById('world');
const loader = document.getElementById('loader');
const lenis = reduced ? null : new Lenis({ autoRaf: true, anchors: true });

let world = null, ORDER = [];
const say = id => text => { const el = document.getElementById(`status-${id}`); if (el) el.textContent = text; };
const hide = () => loader.classList.add('done');
import('./world.js')
  .then(async m => {
    ORDER = m.ORDER;
    world = await m.createWorld(canvas, { reduced, say, onProgress: p => (loader.querySelector('i').style.transform = `scaleX(${p})`) });
    onScroll(); hide();
  })
  .catch(err => { console.error(err); canvas.remove(); document.documentElement.classList.add('no-webgl'); hide(); });

function onScroll() {
  // The current station is the last one whose top has passed the middle of the screen.
  let current = stations[0];
  for (const s of stations) if (s.getBoundingClientRect().top <= innerHeight * 0.45) current = s;
  const d = current.dataset;
  world?.set({
    floor: ORDER.indexOf(d.floor),
    wide: 'hero' in d ? 1 : 0,
    desk: 'desk' in d ? Number(d.desk) : -1,
    zoom: 'desk' in d ? 0.82 : 1,
    left: 'wide' in d ? 1 : 0,
  });
  const id = ['lockedin', 'openhealth', 'laneway'].includes(current.id) ? 'bahbeta' : current.id;
  links.forEach(a => (a.dataset.go === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

document.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => world?.act(b.dataset.act)));
