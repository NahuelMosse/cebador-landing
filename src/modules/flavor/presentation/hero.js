import { FLAVORS, ORDER } from '../../../../flavors.js';
import { createCan, preloadOpen, preloadTurn } from '../../stage/presentation/can.js';

const POP = .66;
const clamp = v => Math.min(1, Math.max(0, v));
const $ = s => document.querySelector(s);

function drawPeople(host, id) {
  host.innerHTML = ORDER.map(k => {
    const { w, h, box } = FLAVORS[k].view;
    return `<div data-k="${k}" style="--w:${w};--h:${h};--x:${box[0]};--y:${box[1]};--bw:${box[2]};--bh:${box[3]}"><svg><use href="assets/art/${FLAVORS[k].art}.svg#${id}"/></svg></div>`;
  }).join('');
}

export function mountHero({ reduced, onFlavor }) {
  const html = document.documentElement, gsap = window.gsap;
  const stage = $('#stage'), canvas = $('#can'), rail = $('#riel'), tab = $('#anilla'), order = $('#pedir'), chooser = $('.quien');
  let flavor = html.dataset.flavor;
  const can = createCan(canvas, flavor);

  drawPeople($('.gente'), 'cuerpo'); drawPeople($('.manos'), 'mano');
  const people = k => stage.querySelectorAll(`[data-k="${k}"]`);
  const hide = (k, hidden) => people(k).forEach(el => { el.hidden = hidden; });
  ORDER.forEach(k => hide(k, k !== flavor));
  chooser.insertAdjacentHTML('beforeend', ORDER.map(k => `<label data-c="${k}"><input type="radio" name="sabor" value="${k}"${k === flavor ? ' checked' : ''}><svg aria-hidden="true"><use href="assets/art/caras.svg#${k}"/></svg><span><b>${FLAVORS[k].name}</b><small>${FLAVORS[k].who}</small></span></label>`).join(''));

  function passCan(prev, next, dir) {
    const out = people(prev), into = people(next);
    gsap.killTweensOf([...stage.querySelectorAll('[data-k]'), can.state]);
    ORDER.forEach(k => hide(k, k !== next && k !== prev));
    if (reduced) { hide(prev, true); Object.assign(can.state, { flavor: next, turn: 0 }); can.draw(); return; }
    gsap.to(out, { xPercent: -dir * 40, yPercent: 105, rotation: -dir * 10, duration: .42, ease: 'power3.in', onComplete: () => hide(prev, true) });
    gsap.fromTo(into, { xPercent: dir * 30, yPercent: 105, rotation: dir * 8 }, { xPercent: 0, yPercent: 0, rotation: 0, duration: .7, delay: .26, ease: 'back.out(1.25)' });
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
    preloadTurn(next);
    if (html.dataset.can === 'open') close();
    onFlavor(next); passCan(prev, next, dir);
  }
  const step = dir => pick(ORDER[(ORDER.indexOf(flavor) + dir + ORDER.length) % ORDER.length], dir);
  chooser.addEventListener('change', e => pick(e.target.value));

  let swipe = null;
  canvas.addEventListener('pointerdown', e => { if (html.dataset.can === 'open') return; swipe = { x: e.clientX }; canvas.setPointerCapture(e.pointerId); });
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
    can.state.open = reduced ? Math.round(pull.q) : pull.q; can.draw();
    if (pull.q > POP && !popped) { popped = true; if (!reduced) spray(); }
    if (pull.q < POP - .1) popped = false;
  }
  function spray() {
    navigator.vibrate?.(24);
    gsap.fromTo(stage, { y: 0 }, { y: -14, duration: .07, yoyo: true, repeat: 3, clearProps: 'transform' });
    const drops = document.createElement('div'); drops.className = 'espuma'; drops.innerHTML = '<i></i>'.repeat(18); stage.append(drops);
    gsap.fromTo(drops.children, { x: 0, y: 0, scale: () => gsap.utils.random(.5, 1.5) }, { x: () => gsap.utils.random(-170, 170), y: () => gsap.utils.random(-260, -60), duration: .5, ease: 'power3.out' });
    gsap.to(drops.children, { y: '+=420', scale: 0, duration: .8, delay: .5, ease: 'power2.in', stagger: .01, onComplete: () => drops.remove() });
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

  can.draw();
  return { pick: k => pick(k), draw: can.draw };
}
