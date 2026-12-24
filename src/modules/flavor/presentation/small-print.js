import { FLAVORS } from '../../../../flavors.js';
import { createCan, loadTurn, preloadTurn, turnsFor } from '../../stage/presentation/can.js';

const BACK = 24 / 36;

export function mountSmallPrint({ current, reduced }) {
  const gsap = window.gsap, list = document.querySelector('#ingredientes'), canvas = document.querySelector('#can2'), can = createCan(canvas, current);
  const whole = document.querySelector('.l-entera'), piece = document.querySelector('.l-trozo');
  let drag = null, speed = 0, touched = false, near = false, wanted = current;

  function write(k) {
    whole.src = `assets/foto/${k}.avif`; piece.src = `assets/foto/${k}-1.avif`;
    list.innerHTML = FLAVORS[k].list.map(x => `<li><span>${x}</span></li>`).join('');
    if (!reduced) gsap.from(list.querySelectorAll('span'), { yPercent: 105, duration: .6, stagger: .06, ease: 'power4.out' });
  }
  const turnTo = v => { can.state.turn = v; can.draw(); canvas.setAttribute('aria-valuenow', Math.round(((-v % 1) + 1) % 1 * 360)); };
  const spin = (turn, duration, ease) => { gsap.killTweensOf(can.state); gsap.to(can.state, { turn, duration, ease, onUpdate: () => turnTo(can.state.turn) }); };

  canvas.addEventListener('pointerdown', e => { touched = true; gsap.killTweensOf(can.state); preloadTurn(can.state.flavor); drag = { x: e.clientX, turn: can.state.turn }; speed = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!drag) return; const v = drag.turn + turnsFor(e.clientX - drag.x, canvas); speed = v - can.state.turn; turnTo(v); });
  const drop = () => { if (!drag) return; drag = null; if (!reduced) spin(can.state.turn + speed * 9, 1, 'power3.out'); };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('keydown', e => {
    const dir = { ArrowRight: -1, ArrowUp: -1, ArrowLeft: 1, ArrowDown: 1 }[e.key]; if (!dir) return;
    e.preventDefault(); touched = true; preloadTurn(can.state.flavor); turnTo(can.state.turn + dir / 12);
  });
  new IntersectionObserver(([entry], watch) => {
    if (!entry.isIntersecting) return;
    watch.disconnect();
    preloadTurn(can.state.flavor).then(() => { if (touched) return; if (reduced) turnTo(BACK); else spin(BACK, 1.4, 'power2.inOut'); });
  }, { threshold: .45 }).observe(canvas);

  const fetchTurn = () => { can.draw(); preloadTurn(can.state.flavor).then(can.draw); };
  new IntersectionObserver(([entry], watch) => {
    if (!entry.isIntersecting) return;
    watch.disconnect(); near = true; fetchTurn();
  }, { rootMargin: '100% 0px' }).observe(canvas);

  write(current);
  /* Da una vuelta y para en la letra chica. La etiqueta nueva entra a mitad de camino, o apenas llega. */
  function change(k) {
    const turn = BACK + Math.ceil(can.state.turn - BACK + .5);
    let ready = false, half = false;
    const swap = () => { if (ready && half) can.state.flavor = k; };
    touched = true; wanted = k;
    loadTurn(k, BACK).then(() => { if (wanted !== k) return; ready = true; swap(); can.draw(); preloadTurn(k).then(can.draw); });
    gsap.killTweensOf(can.state);
    gsap.to(can.state, { turn, duration: 1.1, ease: 'power2.inOut', onUpdate() { half ||= this.progress() > .5; swap(); turnTo(can.state.turn); } });
  }
  return { show(k) { write(k); if (near && !reduced) change(k); else { can.state.flavor = k; if (near) fetchTurn(); } } };
}
