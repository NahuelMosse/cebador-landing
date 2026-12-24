# Cebador

Sitio de una marca **ficticia** de mate frío con gas en lata: pomelo, menta y maracuyá. Es una pieza de portfolio hecha como ejercicio de diseño: **Cebador no es un producto real**, no se vende nada, y los precios, los pedidos y los personajes son inventados. El nombre no es una marca registrada y cualquier parecido con una marca real es involuntario.

[Ver la página](https://nahuelmosse.github.io/cebador-landing/) · [Ver la marca](https://nahuelmosse.github.io/cebador-landing/marca.html)

## La idea

En la ronda de mate, el que dice "gracias" no toma más. De ahí sale todo: el titular (*No digas gracias*), los tres que ceban, las reglas que se leen girando alrededor de la mesa y el final, donde podés decir gracias y quedarte sin mate.

- Cada sabor lo ceba alguien: Doña Lucha, Don Ramón o Tobi. Al elegir, cambian la persona, la lata y los colores.
- La lata se abre deslizando la anilla, con el dedo, el mouse o el teclado.
- La caja de 6, 12 o 24 se arma lata por lata.
- Anda desde 320 px, se usa entera con el teclado y respeta `prefers-reduced-motion`.

## Cómo verlo

HTML, CSS y JS estáticos, sin build. Usa módulos, así que hace falta un servidor:

```
npx serve .
# o
python -m http.server 8000
```

## Cómo se hizo

- **Dibujos**: generados con el modelo de imágenes de Codex a partir de una dirección propia (serigrafía porteña de los sesenta, media cara al sol y media a la sombra), vectorizados con vtracer y retocados.
- **Lata**: modelo 3D propio en Blender (Cycles) con las medidas de una lata de 355 ml. Son 48 cuadros de giro y 24 de apertura por sabor, en WebP.
- **Movimiento**: GSAP y Lenis, más JavaScript propio.

## Pruebas

```
node --test test/*.test.mjs
KIT_PLAYWRIGHT_ROOT=<carpeta con playwright> AXE_PATH=<axe.min.js> APP_URL=http://127.0.0.1:8000/ node --test test/page.e2e.mjs test/perf.e2e.mjs
```

## Licencias

| Parte | Origen | Licencia |
|---|---|---|
| HTML, CSS, JS y tests | Propio | MIT (`LICENSE`) |
| Lata, dibujos, símbolo y nombre (`assets/`) | Propios, ver "Cómo se hizo" | Todos los derechos reservados |
| Chango (`fonts/`) | Fontstage | SIL OFL 1.1 (`fonts/OFL-Chango.txt`) |
| Archivo (`fonts/`) | The Archivo Project Authors | SIL OFL 1.1 (`fonts/OFL-Archivo.txt`) |
| GSAP 3.12.5 (`vendor/`) | GreenSock | [Licencia estándar de GSAP](https://gsap.com/standard-license), sin cargo |
| Lenis 1.1.18 (`vendor/`) | darkroom.engineering | MIT |
