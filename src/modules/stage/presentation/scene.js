import { cameraAt, elevation, framing } from '../domain/camera.js';
import { createCan, preloadTilt } from './can.js';

/* Mesa, lata, muñecos y fruta en un solo mundo medido en milímetros. El CSS ubica cada cosa con --mm, --sen y --cos. */
export function mountScene({ flavor, reduced }) {
  const stage = document.querySelector('#escena'), world = document.querySelector('#mundo'), canvas = document.querySelector('#can'), can = createCan(canvas, flavor);
  const narrow = matchMedia('(max-width:820px),(max-aspect-ratio:1/1)');
  let frame, rise = 0;

  function render() {
    const { x, y, scale } = cameraAt(rise, frame), angle = elevation({ rise, open: can.state.open }) * Math.PI / 180;
    world.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
    world.style.setProperty('--sen', Math.sin(angle)); world.style.setProperty('--cos', Math.cos(angle));
    can.state.tilt = rise; can.draw();
  }
  function measure() {
    frame = framing({ width: stage.offsetWidth, height: stage.offsetHeight, narrow: narrow.matches });
    world.style.setProperty('--mm', `${frame.low.mm}px`);
    render(); can.fit(canvas.offsetWidth);
  }
  function climb() {
    const next = Math.min(1, Math.max(0, scrollY / stage.offsetHeight));
    if (next === rise) return;
    if (next > 0) preloadTilt(can.state.flavor);
    rise = next; stage.style.setProperty('--sube', rise); stage.classList.toggle('subiendo', rise > 0 && rise < 1); stage.classList.toggle('arriba', rise === 1); render();
  }
  measure();
  window.FrameQueue.watchGeometry(measure);
  if (!reduced) { climb(); addEventListener('scroll', window.FrameQueue.once(climb), { passive: true }); }
  return { can, render, isLow: () => rise < .03 };
}
