import { FLAVORS, ORDER } from '../../../../flavors.js';
import { preloadOpen, preloadTilt, preloadTurn } from '../../stage/presentation/can.js';

const POP = .66;
const clamp = v => Math.min(1, Math.max(0, v));
const $ = s => document.querySelector(s);

/* Lo que rodea la lata en la mesa: el que ceba y la fruta. La clase da el lugar, en milímetros. */
const thing = (name, cls) => `<span class="cosa ${cls}"><img src="assets/foto/${name}.avif" alt="" draggable="false"></span>`;
const around = k => `<div data-k="${k}">${thing(`muneco-${k}`, 'muneco')}${thing(k, 'entera')}${thing(`${k}-1`, 'trozo-a')}${thing(`${k}-2`, 'trozo-b')}</div>`;

export function mountHero({ scene, reduced, onFlavor }) {
  const html = document.documentElement, gsap = window.gsap, { can } = scene;
  const canvas = $('#can'), things = $('#cosas'), burst = $('#chorro'), rail = $('#riel'), tab = $('#anilla'), order = $('#pedir'), chooser = $('.quien');
  let flavor = html.dataset.flavor;

  function group(k) {
    if (!things.querySelector(`[data-k="${k}"]`)) things.insertAdjacentHTML('beforeend', around(k));
    return things.querySelector(`[data-k="${k}"]`);
  }
  group(flavor);
  chooser.insertAdjacentHTML('beforeend', ORDER.map(k => `<label data-c="${k}"><input type="radio" name="sabor" value="${k}"${k === flavor ? ' checked' : ''}><img src="assets/foto/cara-${k}.avif" alt=""><span><b>${FLAVORS[k].name}</b><small>${FLAVORS[k].who}</small></span></label>`).join(''));

  function passCan(prev, next, dir) {
    const out = group(prev), into = group(next);
    gsap.killTweensOf([...things.querySelectorAll('img'), can.state]);
    ORDER.forEach(k => { const el = things.querySelector(`[data-k="${k}"]`); if (el) el.hidden = k !== next && k !== prev; });
    if (reduced) { out.hidden = true; Object.assign(can.state, { flavor: next, turn: 0 }); can.draw(); return; }
    gsap.to(out.querySelectorAll('img'), { xPercent: -dir * 60, yPercent: 20, rotation: -dir * 24, opacity: 0, duration: .34, stagger: .03, ease: 'power2.in', onComplete: () => { out.hidden = true; } });
    gsap.fromTo(into.querySelectorAll('img'), { xPercent: dir * 40, yPercent: -46, rotation: dir * 22, opacity: 0 }, { xPercent: 0, yPercent: 0, rotation: 0, opacity: 1, duration: .75, delay: .3, stagger: .07, ease: 'bounce.out' });
    can.state.turn %= 1;
    gsap.to(can.state, {
      turn: Math.round(can.state.turn) + dir, duration: .95, ease: 'power2.inOut',
      onUpdate() { if (this.progress() > .5) can.state.flavor = next; can.draw(); },
      onComplete() { Object.assign(can.state, { flavor: next, turn: 0 }); can.draw(); },
    });
  }

  function pick(next, dir = Math.sign(ORDER.indexOf(next) - ORDER.indexOf(flavor))) {
    if (next === flavor) return;
    const prev = flavor; flavor = next; html.dataset.flavor = next;
    chooser.querySelector(`[value=${next}]`).checked = true;
    preloadTurn(next); preloadTilt(next);
    if (html.dataset.can === 'open') close();
    onFlavor(next); passCan(prev, next, dir);
  }
  const step = dir => pick(ORDER[(ORDER.indexOf(flavor) + dir + ORDER.length) % ORDER.length], dir);
  chooser.addEventListener('change', e => pick(e.target.value));

  let swipe = null;
  canvas.addEventListener('pointerdown', e => { if (html.dataset.can === 'open' || !scene.isLow()) return; swipe = { x: e.clientX }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!swipe) return; can.state.turn = (e.clientX - swipe.x) / canvas.offsetWidth * .5; can.draw(); });
  const drop = e => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x; swipe = null;
    if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
    else gsap.to(can.state, { turn: 0, duration: reduced ? 0 : .5, ease: 'back.out(2)', onUpdate: can.draw });
  };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('keydown', e => { const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (dir) { e.preventDefault(); step(dir); } });

  const pull = { q: 0 }; let drag = null, popped = false;
  function render() {
    rail.style.setProperty('--q', pull.q);
    can.state.open = reduced ? Math.round(pull.q) : pull.q; scene.render();
    if (pull.q > POP && !popped) { popped = true; if (!reduced) spray(); }
    if (pull.q < POP - .1) popped = false;
  }
  function spray() {
    navigator.vibrate?.(24);
    gsap.fromTo(canvas, { y: 0 }, { y: -10, duration: .06, yoyo: true, repeat: 3, clearProps: 'transform' });
    gsap.timeline()
      .fromTo(burst, { scaleX: .3, scaleY: .1, yPercent: 0, opacity: 1, visibility: 'visible' }, { scaleX: 1, scaleY: 1, duration: .32, ease: 'power3.out' })
      .to(burst, { yPercent: 14, scaleX: 1.1, opacity: 0, duration: .6, ease: 'power1.in' }, '+=.08')
      .set(burst, { visibility: 'hidden' });
  }
  const pullTo = (q, seconds, onComplete) => gsap.to(pull, { q, duration: reduced ? 0 : seconds, ease: 'power2.inOut', overwrite: true, onUpdate: render, onComplete });
  function open() { html.dataset.can = 'open'; rail.inert = true; order.inert = false; order.querySelector('input:checked').focus({ preventScroll: true }); }
  function close() { delete html.dataset.can; rail.inert = false; order.inert = true; pullTo(0, .6); }
  const finish = () => preloadOpen(flavor).then(() => pullTo(1, .3 + (1 - pull.q) * .9, open));

  rail.addEventListener('pointerenter', () => preloadOpen(flavor));
  rail.addEventListener('pointerdown', e => { e.preventDefault(); preloadOpen(flavor); drag = { x: e.clientX, q: pull.q, far: 0 }; rail.setPointerCapture(e.pointerId); rail.classList.add('tira'); });
  rail.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x; drag.far = Math.max(drag.far, Math.abs(dx));
    pull.q = clamp(drag.q + dx / (rail.offsetWidth - tab.offsetWidth)); render();
  });
  const release = () => {
    if (!drag) return;
    const tapped = drag.far < 8; drag = null; rail.classList.remove('tira');
    if (tapped || pull.q > POP) finish(); else pullTo(0, .4);
  };
  rail.addEventListener('pointerup', release); rail.addEventListener('pointercancel', release);
  tab.addEventListener('click', e => { if (e.detail === 0) finish(); });
  $('#heroClose').addEventListener('click', () => { close(); tab.focus({ preventScroll: true }); });
  addEventListener('scroll', () => { if (html.dataset.can === 'open' && !scene.isLow()) close(); }, { passive: true });

  can.draw();
  return { draw: can.draw };
}
