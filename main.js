import { preloadCalmly, preloadReady, preloadTilt } from './src/modules/stage/presentation/can.js';
import { mountScene } from './src/modules/stage/presentation/scene.js';
import { showProgress, leave } from './src/modules/loader/presentation/loader.js';
import { mountChoosers } from './src/modules/flavor/presentation/choosers.js';
import { mountHero } from './src/modules/flavor/presentation/hero.js';
import { mountPanels } from './src/modules/flavor/presentation/panels.js';
import { mountSmallPrint } from './src/modules/flavor/presentation/small-print.js';
import { mountRonda } from './src/modules/ronda/presentation/ronda.js';
import { mountShop } from './src/modules/shop/presentation/shop.js';
import { mountClosing } from './src/modules/closing/presentation/closing.js';

const html = document.documentElement, gsap = window.gsap;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const current = html.dataset.flavor;
const THEME = { pomelo: '#ff6f61', menta: '#3fd68f', maracuya: '#ffb800' };

const shop = mountShop({ reduced, current });
const print = mountSmallPrint({ reduced, current });
const choosers = mountChoosers({ current });
const hero = mountHero({ scene: mountScene({ flavor: current, reduced }), reduced, choosers, onFlavor });
mountPanels({ onAdd: (k, button) => shop.add([k], button) });
mountRonda({ reduced });
const closing = mountClosing({ reduced });

function onFlavor(k) {
  print.show(k); shop.setFlavor(k); closing.show(k);
  document.querySelector('meta[name=theme-color]').content = THEME[k];
}

if (!reduced) {
  const lenis = new window.Lenis({ autoRaf: false, anchors: true });
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}

const seen = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); seen.unobserve(e.target); } }), { threshold: .3 });
document.querySelectorAll('main > section').forEach(s => seen.observe(s));

const ready = Promise.all([preloadReady(current, { still: reduced, onFrame: showProgress }), document.fonts.ready]);
await Promise.race([ready, new Promise(done => setTimeout(done, 8000))]);
hero.draw();
await leave({ reduced });
const later = window.requestIdleCallback ?? (run => setTimeout(run, 1200));
if (!reduced) later(async () => { await preloadTilt(current); preloadCalmly(current); });
