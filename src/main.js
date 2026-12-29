import '@fontsource-variable/schibsted-grotesk';
import '@fontsource/ibm-plex-mono/500.css';
import './style.css';
import { initTerminal } from './terminal.js';

initTerminal();

document.querySelector('[data-copy]').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch { b.textContent = 'Copy it from above'; }
});

// content is visible by default; only what starts below the screen eases in
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.remove('pending');
    seen.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('pending');
    seen.observe(el);
  });
}
