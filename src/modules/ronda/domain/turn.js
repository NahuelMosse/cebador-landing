const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const smooth = t => t * t * (3 - 2 * t);

/* Ángulo de cada persona en el dibujo, en grados desde arriba y en sentido horario. El último es el banquito vacío. */
export const SEATS = [0, 46, 96, 141, 180];
const HOLD = .56;

/* progress va de 0 a 1 en el recorrido. step es la regla que se lee (0 es el título), zoom acerca la mesa y angle es cuánto giró la rueda. */
export function turnAt(progress, seats = SEATS) {
  const at = clamp(progress, 0, 1) * seats.length;
  const from = Math.min(Math.floor(at), seats.length - 1);
  const move = smooth(clamp((at - from - HOLD / 2) / (1 - HOLD), 0, 1));
  const start = from === 0 ? 0 : seats[from - 1];
  return { step: from + (move >= .5 ? 1 : 0), zoom: from === 0 ? move : 1, angle: start + (seats[from] - start) * move };
}
