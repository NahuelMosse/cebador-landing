import { loaderState } from './loader-state.js';

const html = document.documentElement;
const curtain = document.querySelector('.curtain');
const bar = curtain.querySelector('.curtain-bar');
const status = curtain.querySelector('.curtain-status');
const progress = { loaded: 0, total: 0 };

function render(extra = {}) {
  const state = loaderState({ ...progress, ...extra });
  bar.value = state.pct;
  curtain.style.setProperty('--pct', state.pct / 100);
  status.textContent = state.label;
  return state;
}

export function showProgress(loaded, total) {
  Object.assign(progress, { loaded, total });
  render();
}

function remove() {
  curtain.hidden = true;
  html.dataset.loaded = '1';
}

export function leave({ reduced }) {
  const { exit } = render({ ready: true, reduced });
  if (exit === 'none') { remove(); return Promise.resolve(); }
  html.dataset.entra = '1';
  return new Promise(resolve => {
    window.gsap.to(curtain, { yPercent: -100, duration: .7, ease: 'expo.inOut', onComplete() { remove(); resolve(); } });
  });
}
