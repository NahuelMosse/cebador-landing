import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAN, ROUND, TABLE, cameraAt, elevation, framing } from '../src/modules/stage/domain/camera.js';

const SCREENS = [[1920, 950, false], [1366, 700, false], [390, 844, true], [320, 640, true]].map(([width, height, narrow]) => ({ width, height, narrow }));

test('the camera goes from the table to straight above, and leans to look into an open can @CEB-3-S9', () => {
  assert.equal(elevation({}), 8);
  assert.equal(elevation({ rise: 1 }), 90);
  assert.equal(elevation({ open: 1 }), 32);
  assert.equal(elevation({ rise: 1, open: 1 }), 90);
  assert.equal(elevation({ rise: 3 }), 90);
  assert.ok(ROUND > TABLE);
});

test('the whole can fits the first screen and the whole round fits when seen from above @CEB-3-S9', () => {
  for (const screen of SCREENS) {
    const { low, high } = framing(screen), half = CAN / 2 * low.mm, round = ROUND / 2 * high.mm;
    assert.ok(low.y - half >= 0 && low.y + half <= screen.height, `can ${JSON.stringify(screen)}`);
    assert.ok(high.x - round >= 0 && high.x + round <= screen.width && high.y - round >= 0 && high.y + round <= screen.height, `table ${JSON.stringify(screen)}`);
  }
});

test('on a desktop the can takes more than three quarters of the height @CEB-3-S9', () => {
  for (const screen of SCREENS.filter(s => !s.narrow)) assert.ok(CAN * framing(screen).low.mm >= screen.height * .75);
});

test('the camera starts and ends exactly on its two framings @CEB-3-S9', () => {
  const frame = framing(SCREENS[0]);
  assert.deepEqual(cameraAt(0, frame), { x: frame.low.x, y: frame.low.y, scale: 1 });
  const end = cameraAt(1, frame);
  assert.ok(Math.abs(end.x - frame.high.x) < 1e-6 && Math.abs(end.scale * frame.low.mm - frame.high.mm) < 1e-6);
});
