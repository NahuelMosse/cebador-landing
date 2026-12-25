/* Lata pre-renderizada por sabor: giro, subida de cámara y apertura, dibujados en un lienzo con la medida de la apertura. */
const { turnOrder, readyFrames } = window.StageState;
const RENDER = { width: 950, height: 1450 };
const COUNT = { turn: 36, tilt: 20, open: 24 };
const CALM = 400;
const pad = i => String(i).padStart(2, '0');
const cache = {};

async function load(src) {
  const im = new Image(); im.src = src;
  try { await im.decode(); return im; } catch { return null; }
}

/* La subida sigue al scroll: un <img> se decodifica recién al dibujarlo y traba el cuadro; un bitmap ya viene listo. */
async function loadBitmap(src) {
  try { return await createImageBitmap(await (await fetch(src)).blob()); } catch { return null; }
}

async function pool(items, run, width = 6) {
  const queue = [...items];
  await Promise.all(Array.from({ length: width }, async () => { while (queue.length) await run(queue.shift()); }));
}

const empty = set => new Array(COUNT[set]).fill(null);
const framesOf = flavor => cache[flavor] ??= { turn: empty('turn'), tilt: empty('tilt'), open: empty('open'), jobs: {} };

async function loadFrame(flavor, set, i) {
  const list = framesOf(flavor)[set], read = set === 'tilt' ? loadBitmap : load;
  list[i] ??= await read(`assets/can/${set}/${flavor}-${pad(i)}.avif`);
}

const preload = (flavor, set, width) => framesOf(flavor).jobs[set] ??= pool(turnOrder(COUNT[set]), i => loadFrame(flavor, set, i), width);
const frameOf = turn => ((Math.round(turn * COUNT.turn) % COUNT.turn) + COUNT.turn) % COUNT.turn;
export const preloadTurn = flavor => preload(flavor, 'turn', 2);
export const loadTurn = (flavor, turn) => loadFrame(flavor, 'turn', frameOf(turn));
/* Los bitmaps ocupan memoria de verdad: quedan solo los del sabor en uso. */
export function preloadTilt(flavor) {
  for (const [other, frames] of Object.entries(cache)) if (other !== flavor && frames.jobs.tilt) { frames.tilt = empty('tilt'); delete frames.jobs.tilt; }
  return preload(flavor, 'tilt', 2);
}
export const preloadOpen = flavor => preload(flavor, 'open');

/* De fondo, de a un cuadro y solo con el scroll quieto: decodificarlos mientras alguien scrollea traba la página. */
export async function preloadCalmly(flavor) {
  let moved = -Infinity;
  const mark = () => { moved = performance.now(); };
  addEventListener('scroll', mark, { passive: true });
  for (const set of ['turn', 'open']) for (const i of turnOrder(COUNT[set])) {
    while (performance.now() - moved < CALM) await new Promise(done => setTimeout(done, CALM));
    await loadFrame(flavor, set, i);
  }
  removeEventListener('scroll', mark);
}

export function preloadReady(flavor, { still = false, onFrame = () => { } } = {}) {
  const order = still ? [0] : readyFrames(turnOrder(COUNT.turn));
  let loaded = 0; onFrame(0, order.length);
  return framesOf(flavor).jobs.ready ??= pool(order, async i => { await loadFrame(flavor, 'turn', i); onFrame(++loaded, order.length); });
}

function nearest(list, i, wrap) {
  for (let d = 0; d < list.length; d++) for (const k of [i + d, i - d]) { const im = list[wrap ? (k + list.length) % list.length : k]; if (im) return im; }
  return null;
}

/* La etiqueta sigue al dedo: los cuadros avanzan hacia la izquierda y la lata ocupa 66 de los 125 mm del lienzo. */
export const turnsFor = (dx, canvas) => -dx / canvas.offsetWidth * 125 / (Math.PI * 66);

export function createCan(canvas, flavor) {
  const ctx = canvas.getContext('2d'), state = { flavor, turn: 0, open: 0, tilt: 0 };
  let drawn = null;
  function pick() {
    const { turn, tilt, open } = framesOf(state.flavor);
    if (state.tilt > .01) return nearest(tilt, Math.round(state.tilt * (COUNT.tilt - 1)), false) || nearest(turn, 0, true);
    if (state.open > .01) return nearest(open, Math.round(state.open * (COUNT.open - 1)), false) || nearest(turn, 0, true);
    return nearest(turn, frameOf(state.turn), true);
  }
  function draw() {
    const im = pick();
    if (!im || im === drawn) return;
    drawn = im; ctx.clearRect(0, 0, canvas.width, canvas.height);
    const h = canvas.width * im.height / im.width;
    ctx.drawImage(im, 0, (canvas.height - h) / 2, canvas.width, h);
  }
  /* El lienzo mide lo que se ve: con los 950 px del render, cada cuadro mueve el doble de puntos de los que entran en la pantalla. */
  function fit(width) {
    const next = Math.min(RENDER.width, Math.ceil(width * devicePixelRatio));
    if (next === canvas.width) return;
    canvas.width = next; canvas.height = Math.round(next * RENDER.height / RENDER.width); drawn = null; draw();
  }
  return { state, draw, fit };
}
