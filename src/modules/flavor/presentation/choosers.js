import { FLAVORS, ORDER } from '../../../../flavors.js';

const choice = (k, name, on) => `<label data-c="${k}"><input type="radio" name="${name}" value="${k}"${on ? ' checked' : ''}><img src="assets/foto/parado-${k}.avif" alt=""><span><b>${FLAVORS[k].name}</b><small>${FLAVORS[k].who}</small></span></label>`;

/* El mismo selector donde se ve la lata: elegir en uno marca los demás. */
export function mountChoosers({ current }) {
  const groups = [...document.querySelectorAll('.quien')];
  groups.forEach((el, i) => el.insertAdjacentHTML('beforeend', ORDER.map(k => choice(k, `sabor-${i}`, k === current)).join('')));
  return {
    onChoose: pick => groups.forEach(el => el.addEventListener('change', e => pick(e.target.value))),
    show: k => groups.forEach(el => { el.querySelector(`[value=${k}]`).checked = true; }),
  };
}
