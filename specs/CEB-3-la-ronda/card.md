# CEB-3 · la ronda

status: proposed
sources: the requester's messages in the session, quoted in Specs and in the Log
not_read: none (no attachments or links)

## Specs

- S1 · "tenes libertad para hacerla mas impresionante de lo que es hoy": the page is a round of mate; the chosen flavor changes the person who serves, the can and the color of the whole page, and never the height of the page
- S2 · the pull tab is the call to action: sliding it opens the can in step with the finger, and an open can offers the box
- S3 · the rules of the round: the table turns with the scroll until each person faces the reader, and ends on an empty stool
- S4 · "los personajes son mejorables": Doña Lucha, Don Ramón and Tobi are drawn in one language (ink, paper, two tones of the flavor), on the page, on the can and in the brand sheet
- S5 · the closing asks for another one; answering "gracias" ends the round
- S6 · a box of 6, 12 or 24 is mixed can by can, keeps its mix when the size changes and tells its price
- S7 · the page stays light: two fonts, no full-page texture, no blend mode, no backdrop blur
- S8 · "intenta llevarla al maximo estandar de este kit": no sideways scroll from 320 to 1920 px, each section fits a desktop screen, axe finds nothing, reduced motion is respected
- CEB-3-ASM-01 · the brand is still fictional and says so in the footer, the brand sheet and the README · S8
- CEB-3-ASM-02 · the city tabs, the shops, the newsletter and the reviews are gone: they were invented data that told nothing about the brand · S1

## Tasks

- T1 · S1, S2, S4 · index.html, styles.css, flavors.js, main.js, src/modules/flavor/presentation/, src/modules/stage/presentation/can.js, assets/art/, assets/can/ · tests: test/page.e2e.mjs
- T2 · S3 · src/modules/ronda/ · tests: test/turn.test.mjs
- T3 · S5, S6 · src/modules/shop/, src/modules/closing/ · tests: test/box.test.mjs, test/page.e2e.mjs
- T4 · S7, S8 · fonts/, fonts.css, marca.html, marca.css · tests: test/static-budget.test.mjs, test/page.e2e.mjs, test/perf.e2e.mjs

## Look

- grade: production
- direction: Buenos Aires silkscreen of the sixties; faces half in the sun and half in the shade, Chango at full width, one flavor per screen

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
