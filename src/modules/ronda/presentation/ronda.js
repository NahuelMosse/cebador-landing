import { turnAt, SEATS } from '../domain/turn.js';

export function mountRonda({ reduced }) {
  const section = document.querySelector('#reglas'), rules = [...section.querySelectorAll('.regla')];
  if (reduced) { section.classList.add('quieta'); return; }
  section.style.setProperty('--pasos', SEATS.length);
  const render = () => {
    const { step, zoom, angle } = turnAt((scrollY - section.offsetTop) / (section.offsetHeight - innerHeight));
    section.style.setProperty('--giro', `${-angle}deg`);
    section.style.setProperty('--zoom', zoom);
    rules.forEach((el, i) => { el.classList.toggle('ahora', i === step); el.inert = i !== step; });
  };
  addEventListener('scroll', window.FrameQueue.once(render), { passive: true });
  window.FrameQueue.watchGeometry(render);
  render();
}
