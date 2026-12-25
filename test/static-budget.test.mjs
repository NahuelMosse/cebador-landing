import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, root), 'utf8');
const KB = 1024;

test('no full-page texture, blend mode or backdrop blur @CEB-3-S7', () => {
  for (const file of ['styles.css', 'marca.css']) assert.doesNotMatch(read(file), /backdrop-filter|mix-blend-mode|\.grain/, file);
});

test('two fonts, light and preloaded @CEB-3-S7', () => {
  const fonts = ['fonts/Chango.woff2', 'fonts/Archivo.woff2'];
  assert.deepEqual([...read('fonts.css').matchAll(/url\(([^)]+)\)/g)].map(m => m[1]), fonts);
  const total = fonts.reduce((sum, f) => sum + statSync(new URL(f, root)).size, 0);
  assert.ok(total <= 130 * KB, `the two fonts total ${Math.round(total / KB)} KB, at most 130 KB`);
  const links = read('index.html').match(/<link\b[^>]*>/g);
  for (const font of fonts) {
    const link = links.find(l => /rel="preload"/.test(l) && l.includes(`href="${font}"`));
    assert.ok(link, `${font} is preloaded`);
    assert.match(link, /as="font" type="font\/woff2" crossorigin/);
  }
});
