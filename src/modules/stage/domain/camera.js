const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const smooth = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

/* La cámara mira la lata a 8 grados sobre la mesa y sube hasta quedar justo arriba. Al abrirla se asoma 24 grados. Son los ángulos del render. */
const LOW = 8, HIGH = 90, LEAN = 24, LEAN_ENDS = 15 / 23;
/* Alto de la lata, ancho de la mesa y ancho de la mesa con la gente sentada, en milímetros. */
export const CAN = 122, TABLE = 170, ROUND = 240;

export function elevation({ rise = 0, open = 0 }) {
  return Math.max(LOW + (HIGH - LOW) * clamp(rise, 0, 1), LOW + LEAN * smooth(clamp(open / LEAN_ENDS, 0, 1)));
}

/* Dónde queda el centro de la lata y cuántos píxeles mide un milímetro, en la portada (low) y sobre la mesa (high). */
export function framing({ width, height, narrow }) {
  if (narrow) {
    const short = height <= 700, top = (short ? 72 : 92) + Math.min(width * (short ? .15 : .159), height * .15) * 1.8, bottom = height - (short ? 254 : 300), low = Math.max(bottom - top, 150) / CAN;
    return { low: { x: width * .6, y: bottom - CAN / 2 * low, mm: low }, high: { x: width / 2, y: height * .34, mm: Math.min(width * .93, height * .54) / ROUND } };
  }
  const low = Math.min(height * .84, width * .46) / CAN;
  return { low: { x: width * .71, y: height * .925 - CAN / 2 * low, mm: low }, high: { x: width * .68, y: height * .5, mm: Math.min(height * .92, width * .51) / ROUND } };
}

export function cameraAt(rise, { low, high }) {
  const t = smooth(clamp(rise, 0, 1));
  return { x: mix(low.x, high.x, t), y: mix(low.y, high.y, t), scale: (high.mm / low.mm) ** t };
}
