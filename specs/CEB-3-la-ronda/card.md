# CEB-3 · la ronda

status: proposed
sources: the requester's messages in the session, quoted in Specs and in the Log
not_read: none (no attachments or links)

## Specs

- S1 · "tenes libertad para hacerla mas impresionante de lo que es hoy": the page is a round of mate; the chosen flavor changes the person who serves, the can and the color of the whole page, and never the height of the page
- S2 · the pull tab is the call to action: sliding it opens the can in step with the finger, and an open can offers the box
- S3 · the rules of the round: the table turns with the scroll until each person faces the reader, and ends on an empty stool
- S4 · "los personajes son mejorables": Doña Lucha, Don Ramón and Tobi are vinyl figures with volume, light and shadow on the page, and flat faces printed on the can and in the brand sheet
- S5 · the closing asks for another one; answering "gracias" ends the round
- S6 · a box of 6, 12 or 24 is mixed can by can, keeps its mix when the size changes and tells its price
- S7 · the page stays light: two fonts, no full-page texture, no blend mode, no backdrop blur
- S8 · "intenta llevarla al maximo estandar de este kit": no sideways scroll from 320 to 1920 px, each section fits a desktop screen, axe finds nothing, reduced motion is respected
- S9 · "el foco estaba en la lata", "muy plano todo": the can is the biggest thing on the first screen and stands on the same table, under the same camera, as the people and the fruit; scrolling lifts that camera until the round is seen from above
- S10 · "los botones cambien de lugar segun el contenido, es super molesto": no control moves or changes size because of what a click changed
- S11 · "siento que la lata gira al reves": a dragged can turns to the side the finger goes, in the first screen and beside the ingredients, and keeps going that way when let go
- S12 · "el scroll en la seccion de la ronda siento que es muy largo": going round the table takes at most three and a half screens
- S13 · "no se puede cambir la lata, pasa lo mismo mas abajo": the flavor is changed wherever there is a can, and the page, every can and every chooser agree
- S14 · "las etiquetas de las latas no siguen las reglamentaciones nacionales": each label carries the caffeine legend at the top of the front, the name of the product, the net content, the ingredients, the nutrition table, the maker, the registrations and the lot; no claim the law forbids beside that legend · checked by eye on the drawn labels
- S15 · "y te falto actualizar la marca de cebador": the brand sheet shows the wooden figures beside their printed faces, the unrolled label and the rules of the table · tests: @CEB-3-S8
- S16 · "el nene siento que rompe el arte [...] en algunas partes su imagen esta recortada": the woman, the man and the boy are drawn with the same rules, and each one is seen whole in the first screen, the closing and the brand sheet
- CEB-3-ASM-03 · Ley 27.642 bans cartoons and mascots on a package with a warning legend; the woman, the man and the boy stay on the can, as the brand is fictional. A real launch needs a lawyer's reading · S14
- CEB-3-ASM-01 · the brand is still fictional and says so in the footer, the brand sheet and the README · S8
- CEB-3-ASM-02 · the city tabs, the shops, the newsletter and the reviews are gone: they were invented data that told nothing about the brand · S1

## Tasks

- T1 · S1, S2, S4 · index.html, styles.css, flavors.js, main.js, src/modules/flavor/presentation/, src/modules/stage/presentation/can.js, assets/art/, assets/can/ · tests: test/page.e2e.mjs
- T2 · S3 · src/modules/ronda/ · tests: test/turn.test.mjs
- T5 · S9 · src/modules/stage/, assets/foto/ · tests: test/camera.test.mjs, test/page.e2e.mjs
- T6 · S10 · styles.css, src/modules/flavor/presentation/panels.js · tests: test/page.e2e.mjs
- T7 · S11, S12, S13 · src/modules/flavor/presentation/, src/modules/closing/, src/modules/stage/presentation/can.js, styles.css · tests: test/page.e2e.mjs
- T8 · S14, S15 · assets/can/, flavors.js, marca.html, marca.css · tests: test/page.e2e.mjs
- T9 · S16 · assets/foto/, assets/art/caras.svg, assets/can/, styles.css, marca.css · tests: test/page.e2e.mjs
- T3 · S5, S6 · src/modules/shop/, src/modules/closing/ · tests: test/box.test.mjs, test/page.e2e.mjs
- T4 · S7, S8 · fonts/, fonts.css, marca.html, marca.css · tests: test/static-budget.test.mjs, test/page.e2e.mjs, test/perf.e2e.mjs

## Look

- grade: production
- direction: a studio photograph of a round of mate with toys: a real can, painted vinyl figures and fresh fruit on one wooden table; Chango at full width, one flavor per screen

## Gate

```
suite: node --test --test-force-exit test/*.test.mjs
app: python -c "import os,http.server as h; h.ThreadingHTTPServer(('127.0.0.1', int(os.environ['PORT'])), h.SimpleHTTPRequestHandler).serve_forever()"
e2e: node --test --test-force-exit test/page.e2e.mjs
perf: node --test --test-force-exit --test-concurrency=1 test/perf.e2e.mjs
```

## Log

- L1 · y tambien me haces el favor de revisar cebador-landing, esta muy mejorable, revisala mucho e intenta llevarla al maximo estandar de este kit. tenes libertad para hacerla mas impresionante de lo que es hoy
- L2 · los personajes son mejorables, me gustaba porque me parecia muy creativa la pagina, pero es muy mejorable, por eso te di libertad creativa
- L3 · ok, confio en vos con la c
- L4 · 2026-12-24 · replaces: test/static-budget.test.mjs "the grain is a small tile with no blend mode @CEB-2-S4 @CEB-2-ASM-03", "no backdrop blur over the animated stage @CEB-2-S6 @CEB-2-ASM-04" and "the fonts are subset and preloaded @CEB-2-S7 @CEB-2-ASM-06" by the two @CEB-3-S7 tests: the page has no grain and other fonts, with a budget of 130 KB instead of 250
- L5 · 2026-12-24 · test/perf.e2e.mjs @CEB-2-S8 watches assets/can/open/, where the opening frames are now
- L6 · siento que ahora tiene mas personalidad, pero antes el foco estaba en la lata y ahora perdio muchisimo protagonismo, ademas creo que las frutas son de muy baja calidad. muy plano todo para tener literalmente una lata 3d
- L7 · ademas la lata todavia se siente falsa
- L8 · una cosa en la que el kit falla mucho y es molesta por la UX, es que los botones cambien de lugar segun el contenido, es super molesto, porque tenes que reacomodarte por cada click.
- L9 · 2026-12-24 · replaces: test/turn.test.mjs "the round starts on the title and ends on the empty stool @CEB-3-S3" and "the table comes near before the first rule and the wheel never goes back @CEB-3-S3" by the same tests without the zoom, which belongs to the camera now (test/camera.test.mjs @CEB-3-S9)
- L10 · 2026-12-24 · siento que la lata gira al reves
- L11 · 2026-12-24 · el scroll en la seccion de la ronda siento que es muy largo
- L12 · 2026-12-24 · en Leé la letra chica. Está grande. no se puede cambir la lata, pasa lo mismo mas abajo, solo la primer seccion deja cambiar el sabor y no me convence
- L13 · 2026-12-24 · ademas las etiquetas de las latas no siguen las reglamentaciones nacionales
- L14 · 2026-12-24 · y te falto actualizar la marca de cebador
- L15 · 2026-12-24 · test/page.e2e.mjs @CEB-3-S10 also clicks the flavor choosers beside the ingredients and in the closing
- L16 · 2026-12-25 · de cebador te marco que el nene siento que rompe el arte, es raro, parece como que no cumple las reglas del arte que adoptaste, ademas en algunas partes su imagen esta recortada
- L17 · 2026-12-25 · me gustaba que sea mujer, hombre y nene, este no es nene, es muy parecido al verde la verdad
