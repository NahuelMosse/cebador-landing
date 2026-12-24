import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SEATS, turnAt } from '../src/modules/ronda/domain/turn.js';

test('the round starts on the title and ends on the empty stool @CEB-3-S3', () => {
  assert.deepEqual(turnAt(0), { step: 0, zoom: 0, angle: 0 });
  assert.deepEqual(turnAt(1), { step: SEATS.length, zoom: 1, angle: 180 });
  assert.deepEqual(turnAt(-2), turnAt(0));
  assert.deepEqual(turnAt(9), turnAt(1));
});

test('each rule holds still in front of its person @CEB-3-S3', () => {
  SEATS.forEach((seat, i) => {
    const a = turnAt((i + 1 - .1) / SEATS.length), b = turnAt((i + 1 + .1) / SEATS.length);
    assert.deepEqual([a.step, a.angle], [i + 1, seat]);
    assert.deepEqual([b.step, b.angle], [i + 1, seat]);
  });
});

test('the table comes near before the first rule and the wheel never goes back @CEB-3-S3', () => {
  const steps = Array.from({ length: 201 }, (_, i) => turnAt(i / 200));
  assert.equal(turnAt(.1).zoom, .5);
  for (let i = 1; i < steps.length; i++) assert.ok(steps[i].angle >= steps[i - 1].angle && steps[i].step >= steps[i - 1].step && steps[i].zoom >= steps[i - 1].zoom);
});
