import { FLAVORS, ORDER } from '../../../../flavors.js';
import { SIZES, boxPrice, describeBox, discountOf, nextFlavor, resizeBox } from '../domain/box.js';
import { pesos } from './money.js';

const MIX = ['menta', 'pomelo', 'maracuya'];
const $ = s => document.querySelector(s);
const nameOf = k => FLAVORS[k].name.toLowerCase();
const priceOf = cans => boxPrice(cans, k => FLAVORS[k].unit);
const sizeInputs = (name, checked) => SIZES.map(n => `<label><input type="radio" name="${name}" value="${n}"${n === checked ? ' checked' : ''} aria-label="${n} latas"><b>${n}</b></label>`).join('');

export function mountShop({ reduced, current }) {
  const cart = mountCart({ reduced });
  const hero = mountHeroOrder({ current, add: cart.add });
  mountCrate({ reduced, add: cart.add });
  return { add: cart.add, setFlavor: hero.setFlavor };
}

function mountCart({ reduced }) {
  const dialog = $('#cart'), lines = $('#lines'), done = $('#done');
  let cart = [];

  const line = (l, i) => `<li><span class="puntos" aria-hidden="true">${[...new Set(l.cans)].map(k => `<i data-c="${k}"></i>`).join('')}</span><span><b>${l.label}</b><small>${l.detail}</small></span><span>${pesos(l.price)}</span><button type="button" class="cerrar" data-i="${i}" aria-label="Gracias, sacar ${l.label}">Gracias</button></li>`;
  function render() {
    lines.innerHTML = cart.map(line).join('');
    $('#cartN').textContent = cart.length;
    $('#total').textContent = pesos(cart.reduce((sum, l) => sum + l.price, 0));
    $('#empty').hidden = cart.length > 0 || done.textContent !== '';
    $('#cartFt').hidden = !cart.length;
  }
  function add(cans, button) {
    const one = cans.length === 1;
    cart.push({ cans, price: priceOf(cans), label: one ? `1 lata de ${nameOf(cans[0])}` : `Caja de ${cans.length}`, detail: one ? '' : describeBox(cans, ORDER, nameOf) });
    done.textContent = ''; render();
    if (!reduced) window.gsap.fromTo('#cartBtn', { scale: 1.25, rotation: -6 }, { scale: 1, rotation: 0, duration: .6, ease: 'elastic.out(1,.4)', clearProps: 'transform' });
    button.classList.add('listo'); setTimeout(() => button.classList.remove('listo'), 900);
    dialog.showModal();
  }

  lines.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; cart.splice(+b.dataset.i, 1); render(); (lines.querySelector('[data-i]') || $('#cartX')).focus(); });
  $('#cartBtn').addEventListener('click', () => { done.textContent = ''; render(); dialog.showModal(); });
  $('#cartX').addEventListener('click', () => dialog.close());
  $('#emptyGo').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  $('#checkout').addEventListener('click', () => { cart = []; done.textContent = 'Listo, pedido de mentira hecho. No te cobramos nada y Don Ramón ya puso el agua.'; render(); });
  render();
  return { add };
}

function mountHeroOrder({ current, add }) {
  let flavor = current, size = SIZES[0];
  const cans = () => resizeBox([flavor], size);
  const render = () => { $('#heroAdd').innerHTML = `Sumar <b>${pesos(priceOf(cans()))}</b>`; };
  $('#heroSizes').insertAdjacentHTML('beforeend', sizeInputs('heroSize', size));
  $('#heroSizes').addEventListener('change', e => { size = +e.target.value; render(); });
  $('#heroAdd').addEventListener('click', e => add(cans(), e.currentTarget));
  render();
  return { setFlavor(k) { flavor = k; render(); } };
}

function mountCrate({ reduced, add }) {
  const gsap = window.gsap, grid = $('#grid');
  let box = resizeBox(MIX, SIZES[0]);
  const top = k => `assets/can/top/${k}.avif`;
  const label = (k, i) => `Lata ${i + 1}, ${nameOf(k)}. Cambiar sabor`;

  function renderPrice() {
    const price = priceOf(box);
    $('#boxPrice').textContent = pesos(price);
    $('#boxOff').textContent = `${pesos(Math.round(price / box.length))} cada una, ${Math.round(discountOf(box.length) * 100)} % menos`;
    $('#boxLive').textContent = `${describeBox(box, ORDER, nameOf)}. ${pesos(price)}`;
  }
  function fill() {
    grid.dataset.size = box.length;
    grid.innerHTML = box.map((k, i) => `<button type="button" data-n="${i}" data-c="${k}" aria-label="${label(k, i)}"><img src="${top(k)}" alt="" width="300" height="300" draggable="false"></button>`).join('');
    renderPrice();
    if (!reduced) gsap.from(grid.querySelectorAll('img'), { scale: 0, rotation: () => gsap.utils.random(-120, 120), duration: .5, stagger: { amount: .35, from: 'random' }, ease: 'back.out(1.6)' });
  }
  $('#boxSizes').insertAdjacentHTML('beforeend', sizeInputs('boxSize', SIZES[0]));
  $('#boxSizes').addEventListener('change', e => { box = resizeBox(box, +e.target.value); fill(); });
  $('#fill').innerHTML = ORDER.map(k => `<button type="button" data-c="${k}">Todas de ${nameOf(k)}</button>`).join('') + '<button type="button" class="mezcla">Mezcladas</button>';
  $('#fill').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; box = resizeBox(b.dataset.c ? [b.dataset.c] : MIX, box.length); fill(); });
  grid.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.dataset.n, next = nextFlavor(box[i], ORDER), img = b.firstChild;
    box[i] = next; b.dataset.c = next; b.setAttribute('aria-label', label(next, i)); img.src = top(next); renderPrice();
    if (!reduced) gsap.fromTo(img, { rotation: -150, scale: .7 }, { rotation: 0, scale: 1, duration: .5, ease: 'back.out(2)' });
  });
  $('#boxAdd').addEventListener('click', e => add([...box], e.currentTarget));
  fill();
}
