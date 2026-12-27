import '@fontsource-variable/inter';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import 'lenis/dist/lenis.css';
import './style.css';
import Lenis from 'lenis';
import { initToys } from './toys.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduced) new Lenis({ autoRaf: true, anchors: { offset: -70 } });

let viewer = null;
initToys({ act: id => viewer?.act(id) });
import('./viewer.js')
  .then(m => (viewer = m.createViewer([...document.querySelectorAll('.view')], { reduced })))
  .catch(err => { console.error(err); document.querySelectorAll('.view').forEach(v => (v.hidden = true)); });

document.querySelector('[data-copy]').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch { b.textContent = 'Copy the address above'; }
});

const root = document.documentElement;
const toggle = document.querySelector('[data-theme-toggle]');
const label = () => (toggle.textContent = root.dataset.theme === 'light' ? 'Dark' : 'Light');
label();
toggle.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.theme = root.dataset.theme; } catch {}
  label();
});

// the hero circle is a lens: it follows the pointer and drifts back when the pointer leaves
const stage = document.querySelector('.stage');
if (!reduced && matchMedia('(hover: hover)').matches) {
  const home = () => [stage.clientWidth * 0.74, stage.clientHeight * 0.5];
  let [x, y] = home(), target = null, frame = 0;
  const step = () => {
    const [tx, ty] = target ?? home();
    x += (tx - x) * 0.14; y += (ty - y) * 0.14;
    stage.style.setProperty('--x', `${x}px`); stage.style.setProperty('--y', `${y}px`);
    frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(step) : 0;
  };
  const move = t => { target = t; frame ||= requestAnimationFrame(step); };
  stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); move([e.clientX - r.left, e.clientY - r.top]); });
  stage.addEventListener('pointerleave', () => move(null));
}
