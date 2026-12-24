import { turnAt, SEATS } from '../domain/turn.js';

/* En sentido horario, uno cada 60 grados. */
const PEOPLE = ['don', 'lucha', 'tobi', 'viejo', 'banquito', 'piba'];

export function mountRonda({ reduced }) {
  const section = document.querySelector('#reglas'), rules = [...section.querySelectorAll('.regla')], wheel = document.querySelector('#rueda'), world = document.querySelector('#mundo');
  wheel.innerHTML = PEOPLE.map((name, i) => `<i style="--a:${i * 60}deg"><img src="assets/foto/arriba-${name}.avif" alt="" loading="lazy"></i>`).join('');
  if (reduced) { section.classList.add('quieta'); section.querySelector('.fija').prepend(wheel); return; }
  section.style.setProperty('--pasos', SEATS.length);
  const seats = [...wheel.children];
  const render = () => {
    const { step, angle } = turnAt((scrollY - section.offsetTop) / (section.offsetHeight - innerHeight)), near = scrollY > section.offsetTop - innerHeight * .2;
    world.style.setProperty('--giro', `${-angle}deg`);
    rules.forEach((el, i) => { const now = near && i === step; el.classList.toggle('ahora', now); el.inert = !now; });
    seats.forEach((el, i) => el.classList.toggle('habla', i === step - 1));
  };
  addEventListener('scroll', window.FrameQueue.once(render), { passive: true });
  window.FrameQueue.watchGeometry(render);
  render();
}
