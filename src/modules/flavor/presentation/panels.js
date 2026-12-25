import { FLAVORS, ORDER } from '../../../../flavors.js';
import { pesos } from '../../shop/presentation/money.js';

const photo = (name, cls) => `<img class="${cls}" src="assets/foto/${name}.avif" alt="" loading="lazy">`;
const panel = k => {
  const f = FLAVORS[k];
  return `<article class="gusto" data-c="${k}">
    <h3 class="gusto-n">${f.name}</h3>
    <div class="gusto-foto" aria-hidden="true"><i class="apoyo"></i>${photo(k, 'g-fruta')}${photo(`${k}-1`, 'g-trozo')}<img class="g-lata" src="assets/can/turn/${k}-00.avif" alt="" loading="lazy"></div>
    <div class="gusto-in"><p class="gusto-sub">${f.sub}</p><p class="cita">«${f.quote}» <span>${f.who}</span></p></div>
    <button class="boton" type="button" data-add="${k}">Sumar una, ${pesos(f.unit)}</button>
  </article>`;
};

export function mountPanels({ onAdd }) {
  const host = document.querySelector('#sabores');
  host.insertAdjacentHTML('beforeend', ORDER.map(panel).join(''));
  host.addEventListener('click', e => { const add = e.target.closest('[data-add]'); if (add) onAdd(add.dataset.add, add); });
}
