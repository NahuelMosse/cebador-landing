/* Lata pre-renderizada: 48 cuadros de giro y 24 de apertura por sabor, dibujados en un lienzo con la medida de la apertura. */
const { turnOrder, readyFrames } = window.StageState;
const TURN = 48, OPEN = 24;
const pad = i => String(i).padStart(2, '0');
const cache = {};

function load(src) {
  return new Promise(done => { const im = new Image(); im.decoding = 'async'; im.onload = () => done(im); im.onerror = () => done(null); im.src = src; });
}

async function pool(items, run, width = 6) {
  const queue = [...items];
  await Promise.all(Array.from({ length: width }, async () => { while (queue.length) await run(queue.shift()); }));
}

function framesOf(flavor) {
  return cache[flavor] ??= { turn: new Array(TURN).fill(null), open: new Array(OPEN).fill(null), jobs: {} };
}

const loadTurn = (flavor, i) => framesOf(flavor).turn[i] ? null : load(`assets/can/turn/${flavor}-${pad(i)}.webp`).then(im => { framesOf(flavor).turn[i] = im; });

export function preloadReady(flavor, { still = false, onFrame = () => { } } = {}) {
  const order = still ? [0] : readyFrames(turnOrder(TURN));
  let loaded = 0; onFrame(0, order.length);
  return framesOf(flavor).jobs.ready ??= pool(order, async i => { await loadTurn(flavor, i); onFrame(++loaded, order.length); });
}
export const preloadTurn = flavor => framesOf(flavor).jobs.turn ??= pool(turnOrder(TURN), i => loadTurn(flavor, i));
export const preloadOpen = flavor => framesOf(flavor).jobs.open ??= pool([...Array(OPEN).keys()], i => load(`assets/can/open/${flavor}-${pad(i)}.webp`).then(im => { framesOf(flavor).open[i] = im; }));

function nearest(list, i, wrap) {
  for (let d = 0; d < list.length; d++) for (const k of [i + d, i - d]) { const im = list[wrap ? (k + list.length) % list.length : k]; if (im) return im; }
  return null;
}

export function createCan(canvas, flavor) {
  const ctx = canvas.getContext('2d'), state = { flavor, turn: 0, open: 0 };
  let drawn = null;
  const draw = () => {
    const { turn, open } = framesOf(state.flavor);
    const i = ((Math.round(state.turn * TURN) % TURN) + TURN) % TURN;
    const im = state.open > .01 ? nearest(open, Math.round(state.open * (OPEN - 1)), false) || nearest(turn, 0, true) : nearest(turn, i, true);
    if (!im || im === drawn) return;
    drawn = im; ctx.clearRect(0, 0, canvas.width, canvas.height);
    const h = canvas.width * im.naturalHeight / im.naturalWidth;
    ctx.drawImage(im, 0, (canvas.height - h) / 2, canvas.width, h);
  };
  return { state, draw };
}
