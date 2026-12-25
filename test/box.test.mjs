import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIZES, discountOf, boxPrice, resizeBox, nextFlavor, describeBox } from '../src/modules/shop/domain/box.js';

const ORDER = ['pomelo', 'menta', 'maracuya'];
const unitOf = f => ({ pomelo: 2900, menta: 2900, maracuya: 3100 })[f];

test('a bigger box has a bigger discount @CEB-3-S6', () => {
  assert.deepEqual(SIZES.map(discountOf), [.06, .1, .15]);
  assert.equal(discountOf(1), 0);
});

test('the price is the discounted sum rounded to hundreds @CEB-3-S6', () => {
  assert.equal(boxPrice(Array(6).fill('menta'), unitOf), 16400);
  assert.equal(boxPrice(resizeBox(ORDER, 6), unitOf), 16700);
  assert.equal(boxPrice(resizeBox(ORDER, 24), unitOf), 60500);
  assert.equal(boxPrice(['maracuya'], unitOf), 3100);
});

test('changing the size keeps the mix @CEB-3-S6', () => {
  assert.deepEqual(resizeBox(['menta', 'pomelo'], 5), ['menta', 'pomelo', 'menta', 'pomelo', 'menta']);
  assert.deepEqual(resizeBox(['menta', 'pomelo', 'maracuya'], 2), ['menta', 'pomelo']);
});

test('tapping a can goes round the flavors @CEB-3-S6', () => {
  assert.deepEqual(ORDER.map(f => nextFlavor(f, ORDER)), ['menta', 'maracuya', 'pomelo']);
});

test('a box is told by its flavors, leaving out the missing ones @CEB-3-S6', () => {
  assert.equal(describeBox(['menta', 'pomelo', 'menta'], ORDER, f => f), '1 de pomelo, 2 de menta');
});
