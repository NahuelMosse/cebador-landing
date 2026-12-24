/* Decir gracias saca de la ronda: la pregunta se va y a los pocos segundos vuelve. */
export function mountClosing() {
  const section = document.querySelector('#otro'), button = document.querySelector('#gracias'), out = document.querySelector('#chau');
  button.addEventListener('click', () => {
    if (section.classList.contains('afuera')) return;
    section.classList.add('afuera'); out.textContent = 'Bueno. No te cebo más.';
    setTimeout(() => { out.textContent = 'Era un chiste. Sentate.'; }, 2200);
    setTimeout(() => { section.classList.remove('afuera'); out.textContent = ''; }, 4600);
  });
}
