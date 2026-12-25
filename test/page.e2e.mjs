import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { KIT_PLAYWRIGHT_ROOT: root, APP_URL: baseUrl, AXE_PATH: axePath } = process.env;
if (!root || !baseUrl || !axePath) throw new Error('KIT_PLAYWRIGHT_ROOT (a folder whose node_modules has playwright), APP_URL (the running landing) and AXE_PATH (axe.min.js) must be set');
const { chromium } = createRequire(import.meta.url)(`${root}/node_modules/playwright`);

const DESK = { width: 1920, height: 950 }, LAPTOP = { width: 1366, height: 700 }, PHONE = { width: 390, height: 844 }, SMALL = { width: 320, height: 640 };
let browser;
before(async () => { browser = await chromium.launch(); });
after(() => browser.close());

async function open(t, viewport, { path = '', reduced = false } = {}) {
  const context = await browser.newContext({ viewport, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  t.after(() => context.close());
  const page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(new URL(path, baseUrl).href);
  if (!path) { await page.waitForFunction(() => document.documentElement.dataset.loaded === '1'); await page.waitForTimeout(1200); }
  return { page, errors };
}
const jump = (page, id) => page.evaluate(id => scrollTo({ top: document.getElementById(id).offsetTop, behavior: 'instant' }), id);

async function violations(page) {
  await page.addScriptTag({ path: axePath });
  return page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(' | ')}`));
}

for (const [name, size] of Object.entries({ DESK, LAPTOP, PHONE, SMALL })) {
  test(`nothing sticks out sideways nor fails to load at ${name} @CEB-3-S8`, async t => {
    for (const path of ['', 'marca.html']) {
      const { page, errors } = await open(t, size, { path });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), size.width, path);
      assert.deepEqual(errors, []);
    }
  });
}

for (const [name, size] of Object.entries({ DESK, LAPTOP })) {
  test(`every section fits one screen at ${name} @CEB-3-S8`, async t => {
    const { page } = await open(t, size);
    const tall = await page.evaluate(() => [...document.querySelectorAll('main > section:not(.reglas)')].filter(s => s.offsetHeight > innerHeight + 1).map(s => `${s.id} ${s.offsetHeight}`));
    assert.deepEqual(tall, []);
  });
}

// The turn frames each canvas paints, in order.
const watchFrames = page => page.evaluate(() => {
  window.drawn = [];
  const draw = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (im, ...rest) { const [, k, n] = /turn\/(\w+)-(\d+)/.exec(im.src ?? '') ?? []; if (n) { window.drawn.push(+n); window.shown = { ...window.shown, [this.canvas.id]: k }; } return draw.call(this, im, ...rest); };
});

// Turn frames count up as the label moves to the left: 1 to 17 is left of the front, 19 to 35 is right of it.
test('the can turns to the side it is dragged to, and keeps going that way when let go @CEB-3-S11', async t => {
  const { page } = await open(t, DESK);
  await page.waitForTimeout(4000);
  await watchFrames(page);
  const box = await page.locator('#can').boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2;
  for (const side of [1, -1]) {
    await page.evaluate(() => { window.drawn.length = 0; });
    await page.mouse.move(x, y); await page.mouse.down();
    await page.mouse.move(x + side * box.width * .25, y, { steps: 8 });
    const held = await page.evaluate(() => window.drawn.at(-1));
    assert.ok(side > 0 ? held > 18 : held > 0 && held < 18, `dragged ${side > 0 ? 'right' : 'left'}, frame ${held}`);
    await page.mouse.up(); await page.waitForTimeout(1500);
    const frames = await page.evaluate(() => window.drawn.filter(n => n !== 0)), back = frames.filter((n, i) => i && (n - frames[i - 1]) * side > 0);
    assert.deepEqual(back, [], `frames ${frames.join(' ')}`);
  }
});

test('the can of the ingredients turns to the side it is dragged to @CEB-3-S11', async t => {
  const { page } = await open(t, DESK);
  await jump(page, 'letra'); await page.waitForTimeout(4000);
  await watchFrames(page);
  const box = await page.locator('#can2').boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2;
  for (const side of [1, -1]) {
    await page.evaluate(() => { window.drawn.length = 0; });
    await page.mouse.move(x, y); await page.mouse.down();
    await page.mouse.move(x + side * box.width * .12, y, { steps: 6 });
    const frames = await page.evaluate(() => [...window.drawn]);
    assert.ok((frames.at(-1) - frames[0]) * side < 0, `dragged ${side > 0 ? 'right' : 'left'}, frames ${frames.join(' ')}`);
    await page.mouse.move(x + side * box.width * .12, y); await page.waitForTimeout(150); await page.mouse.up(); await page.waitForTimeout(1200);
  }
});

test('going round the table takes at most three and a half screens @CEB-3-S12', async t => {
  for (const size of [DESK, LAPTOP, PHONE, SMALL]) {
    const { page } = await open(t, size);
    assert.ok(await page.evaluate(() => document.querySelector('.reglas').offsetHeight / innerHeight) <= 3.5, JSON.stringify(size));
  }
});

test('the flavor is changed wherever there is a can, and every can agrees @CEB-3-S13', async t => {
  const { page } = await open(t, PHONE);
  await watchFrames(page);
  const height = () => page.evaluate(() => document.body.scrollHeight), before = await height();
  for (const [id, k, word] of [['letra', 'pomelo', /pomelo/i], ['otro', 'maracuya', /maracuyá/i], ['letra', 'menta', /lima/i]]) {
    await jump(page, id); await page.waitForTimeout(500);
    await page.locator(`#${id} .quien label`).filter({ has: page.locator(`[value=${k}]`) }).click();
    await page.waitForFunction(k => document.querySelector('#otraLata').src.includes(k), k);
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.quien :checked')].map(i => i.value)), [k, k, k]);
    assert.match(await page.locator('#ingredientes').innerText(), word);
    await jump(page, 'letra');
    await page.waitForFunction(k => window.shown?.can2 === k, k);
    assert.equal(await height(), before);
  }
});

test('sliding the tab opens the can and offers the box, and it closes again @CEB-3-S2', async t => {
  const { page } = await open(t, PHONE);
  const rail = await page.locator('#riel').boundingBox(), height = await page.evaluate(() => document.body.scrollHeight);
  await page.mouse.move(rail.x + 50, rail.y + 28); await page.mouse.down();
  await page.mouse.move(rail.x + rail.width * .4, rail.y + 28, { steps: 6 }); await page.mouse.up();
  await page.waitForTimeout(700);
  assert.equal(await page.locator('#pedir').getAttribute('inert'), '', 'a half slide goes back');
  await page.mouse.move(rail.x + 50, rail.y + 28); await page.mouse.down();
  await page.mouse.move(rail.x + rail.width * .95, rail.y + 28, { steps: 12 }); await page.mouse.up();
  await page.locator('#pedir:not([inert])').waitFor();
  assert.equal(await page.evaluate(() => document.body.scrollHeight), height, 'opening the can does not change the height of the page');
  // A lifted finger leaves no hover; and a click on a moving button makes Playwright scroll, which closes the can.
  await page.mouse.move(5, 5);
  await page.waitForFunction(() => !document.querySelector('#pedir').getAnimations({ subtree: true }).length);
  await page.click('#heroAdd');
  await page.locator('#cart[open]').waitFor();
  assert.match(await page.locator('#lines').innerText(), /6 de menta/i);
  await page.click('#cartX');
});

test('the tab works from the keyboard @CEB-3-S2', async t => {
  const { page } = await open(t, DESK);
  await page.focus('#anilla'); await page.keyboard.press('Enter');
  await page.locator('#pedir:not([inert])').waitFor();
});

test('choosing a flavor changes the page without changing its height @CEB-3-S1', async t => {
  const { page } = await open(t, DESK);
  const height = () => page.evaluate(() => document.body.scrollHeight), before = await height();
  for (const [i, k] of [[0, 'pomelo'], [2, 'maracuya'], [1, 'menta']]) {
    await page.locator('.quien label').nth(i).click();
    await page.waitForTimeout(1600);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.flavor), k);
    assert.equal(await height(), before);
  }
});

test('a mixed box goes to the cart with its price, and is ordered @CEB-3-S6', async t => {
  const { page } = await open(t, DESK);
  await jump(page, 'ronda'); await page.waitForTimeout(600);
  await page.locator('#boxSizes label').nth(1).click();
  assert.equal(await page.locator('#grid button').count(), 12);
  await page.locator('#fill button').first().click();
  await page.locator('#grid button').first().click();
  const price = (await page.locator('#boxPrice').innerText()).trim();
  await page.click('#boxAdd');
  assert.match(await page.locator('#lines').innerText(), /11 de pomelo, 1 de menta/i);
  assert.equal((await page.locator('#total').innerText()).trim(), price);
  await page.click('#checkout');
  await page.waitForFunction(() => document.querySelector('#done').textContent.trim().length > 0);
});

/* Lugar y medida de cada control visible de una parte, para comparar antes y después de un clic. */
const places = (page, scope) => page.evaluate(scope => [...document.querySelectorAll(`${scope} :is(button, a, label, [role=slider])`)].filter(el => !el.closest('[inert],dialog,#grid') && el.offsetWidth).map((el, i) => {
  const { x, y, width, height } = el.getBoundingClientRect();
  return `${i} ${el.id || el.className || el.tagName}: ${[x, y + scrollY, width, height].map(n => Math.round(n)).join(' ')}`;
}), scope);

for (const [name, size] of Object.entries({ DESK, LAPTOP, PHONE, SMALL })) {
  test(`no control moves because of a click at ${name} @CEB-3-S10`, async t => {
    const { page } = await open(t, size, { reduced: true });
    async function still(scope, target) {
      await target.hover(); await page.waitForTimeout(400); // the lift under the pointer is not the click's
      const before = await places(page, scope);
      assert.ok(before.length > 0, scope);
      await target.click(); await page.waitForTimeout(350);
      assert.deepEqual(await places(page, scope), before, `${scope} after ${target}`);
    }
    for (const id of ['inicio', 'letra', 'otro']) for (const i of [0, 2, 1]) await still('main', page.locator(`#${id} .quien label`).nth(i));
    for (const i of [1, 2, 0]) await still('#ronda', page.locator('#boxSizes label').nth(i));
    for (const i of [0, 1, 2]) await still('#ronda', page.locator('#fill button').nth(i));
    await still('#ronda', page.locator('#grid button').first());
  });
}

for (const [name, size] of Object.entries({ DESK, LAPTOP, PHONE, SMALL })) {
  test(`every character is seen whole at ${name} @CEB-3-S16`, async t => {
    const cut = (page, selector) => page.evaluate(selector => {
      const seen = [...document.querySelectorAll(selector)].filter(img => img.checkVisibility({ opacityProperty: true }));
      if (!seen.length) throw new Error(`nobody at ${selector}`);
      return seen.filter(img => {
        const who = img.getBoundingClientRect(), frame = (img.closest('.afiche, .doble') ?? document.documentElement).getBoundingClientRect();
        return who.left < frame.left || who.right > frame.right || who.bottom > frame.bottom + 1;
      }).map(img => img.getAttribute('src'));
    }, selector);
    const { page } = await open(t, size, { reduced: true });
    for (const i of [0, 1, 2]) {
      await page.locator('#inicio .quien label').nth(i).click(); await page.waitForTimeout(350);
      assert.deepEqual(await cut(page, '.muneco img'), [], 'first screen');
    }
    await jump(page, 'otro'); await page.waitForTimeout(500);
    assert.deepEqual(await cut(page, '.otro-foto :is(.o-lucha, .o-don, .o-tobi)'), [], 'closing');
    const { page: brand } = await open(t, size, { path: 'marca.html', reduced: true });
    for (const img of await brand.locator('.af-quien, .doble img').all()) { await img.scrollIntoViewIfNeeded(); await img.evaluate(i => i.decode()); }
    assert.deepEqual(await cut(brand, '.af-quien, .doble img'), [], 'brand sheet');
  });
}

test('saying gracias ends the round @CEB-3-S5', async t => {
  const { page } = await open(t, PHONE);
  await jump(page, 'otro'); await page.waitForTimeout(700);
  await page.click('#gracias');
  await page.waitForFunction(() => /No te cebo más/.test(document.querySelector('#chau').textContent));
});

for (const [name, size] of Object.entries({ DESK, PHONE })) {
  test(`axe finds nothing at ${name}, cart included @CEB-3-S8`, async t => {
    const { page } = await open(t, size, { reduced: true });
    assert.deepEqual(await violations(page), []);
    await page.click('#cartBtn');
    assert.deepEqual(await violations(page), []);
    const { page: brand } = await open(t, size, { path: 'marca.html' });
    assert.deepEqual(await violations(brand), []);
  });
}

test('with reduced motion nothing runs by itself and every rule can be read @CEB-3-S8', async t => {
  const { page } = await open(t, DESK, { reduced: true });
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  await page.locator('#lista li').last().scrollIntoViewIfNeeded();
  for (const li of await page.locator('#lista li').all()) { await li.scrollIntoViewIfNeeded(); assert.ok(await li.isVisible()); }
});
