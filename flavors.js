/* Los ingredientes, en el orden de la etiqueta: lo que va en <small> se lee, pero no grita. */
const AGUA = 'Agua <small>gasificada</small>', MATE = '<small>Extracto<br>de</small> yerba mate';

/* view.box: lugar de la lata dentro del dibujo de cada personaje (x, y, ancho, alto), sobre una vista de w por h. */
export const FLAVORS = {
  pomelo: { name: 'Pomelo', who: 'Doña Lucha', art: 'lucha', unit: 2900, sub: 'Rosado, con una pizca de sal.', quote: 'Decime que está rico y seguí tomando.', list: [AGUA, MATE, '<small>Jugo<br>de</small> pomelo', 'Sal'], view: { w: 2360, h: 2341, box: [1365, 990, 416, 1108] } },
  menta: { name: 'Menta', who: 'Don Ramón', art: 'don', unit: 2900, sub: 'Con lima y hojas recién cortadas.', quote: 'El primero es mío. El segundo, vemos.', list: [AGUA, MATE, '<small>Jugo<br>de</small> lima', 'Menta'], view: { w: 2329, h: 2430, box: [1272, 1293, 416, 1023] } },
  maracuya: { name: 'Maracuyá', who: 'Tobi', art: 'tobi', unit: 3100, sub: 'Pulpa entera, semillas y todo.', quote: '¿Me toca? ¿Ya me toca?', list: [AGUA, MATE, '<small>Pulpa<br>de</small> maracuyá', 'Semillas'], view: { w: 1857, h: 2454, box: [1217, 915, 319, 1031] } },
};
export const ORDER = ['pomelo', 'menta', 'maracuya'];
