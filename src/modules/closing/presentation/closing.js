/* Decir gracias saca de la ronda: la pregunta se va y a los pocos segundos vuelve. */
export function mountClosing({ reduced }) {
  const section = document.querySelector('#otro'), button = document.querySelector('#gracias'), out = document.querySelector('#chau'), can = document.querySelector('#otraLata');
  button.addEventListener('click', () => {
    if (section.classList.contains('afuera')) return;
    section.classList.add('afuera'); out.textContent = 'Bueno. No te cebo más.';
    setTimeout(() => { out.textContent = 'Era un chiste. Sentate.'; }, 2200);
    setTimeout(() => { section.classList.remove('afuera'); out.textContent = ''; }, 4600);
  });
  /* La lata nueva cae en la mesa y el que la ceba pega un saltito. */
  return {
    async show(k) {
      const src = `assets/can/turn/${k}-00.avif`, next = new Image(); next.src = src;
      await next.decode().catch(() => { });
      can.src = src;
      if (reduced) return;
      can.animate({ translate: ['0 -14%', '0 0', '0 -2%', '0 0'], rotate: ['-5deg', '0deg', '1deg', '0deg'], easing: ['ease-in', 'ease-out', 'ease-in', 'ease-out'] }, 520);
      section.querySelector(`[data-ceba=${k}]`).animate({ translate: ['0 0', '0 -12%', '0 0'], easing: ['ease-out', 'ease-in', 'ease-in'] }, { duration: 420, delay: 160 });
    },
  };
}
