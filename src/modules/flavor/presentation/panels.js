import { FLAVORS, ORDER } from '../../../../flavors.js';
import { pesos } from '../../shop/presentation/money.js';

const panel = k => {
  const f = FLAVORS[k];
  return `<article class="gusto" data-c="${k}">
    <button class="gusto-abrir" type="button" aria-expanded="false" aria-controls="g-${k}"><svg class="fruta" aria-hidden="true"><use href="assets/art/frutas.svg#${k}"/></svg><span class="gusto-n">${f.name}</span></button>
    <div class="gusto-in" id="g-${k}"><p class="gusto-sub">${f.sub}</p><p class="cita">«${f.quote}» <span>${f.who}</span></p><button class="boton" type="button" data-add="${k}">Sumar una, ${pesos(f.unit)}</button></div>
    <img class="gusto-lata" src="assets/can/still/${k}.webp" alt="" loading="lazy" width="760" height="900">
  </article>`;
};

export function mountPanels({ current, onPick, onAdd }) {
  const host = document.querySelector('#sabores');
  host.insertAdjacentHTML('beforeend', ORDER.map(panel).join(''));
  const show = k => host.querySelectorAll('.gusto').forEach(el => {
    const on = el.dataset.c === k;
    el.classList.toggle('abierto', on);
    el.querySelector('.gusto-abrir').setAttribute('aria-expanded', on);
    el.querySelector('.gusto-in').inert = !on;
  });
  host.addEventListener('click', e => {
    const add = e.target.closest('[data-add]');
    if (add) { onAdd(add.dataset.add, add); return; }
    const el = e.target.closest('.gusto');
    if (el && !el.classList.contains('abierto')) onPick(el.dataset.c);
  });
  show(current);
  return { show };
}
