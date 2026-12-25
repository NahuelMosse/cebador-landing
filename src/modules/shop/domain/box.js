export const SIZES = [6, 12, 24];
const DISCOUNT = { 6: .06, 12: .1, 24: .15 };

export const discountOf = count => DISCOUNT[count] ?? 0;

export function boxPrice(cans, unitOf) {
  const full = cans.reduce((sum, flavor) => sum + unitOf(flavor), 0);
  return Math.round(full * (1 - discountOf(cans.length)) / 100) * 100;
}

export function resizeBox(cans, size) {
  return Array.from({ length: size }, (_, i) => cans[i % cans.length]);
}

export function nextFlavor(flavor, order) {
  return order[(order.indexOf(flavor) + 1) % order.length];
}

export function describeBox(cans, order, nameOf) {
  return order.map(f => [cans.filter(c => c === f).length, nameOf(f)]).filter(([n]) => n > 0).map(([n, name]) => `${n} de ${name}`).join(', ');
}
