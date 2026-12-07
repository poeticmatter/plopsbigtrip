import { describe, expect, it } from 'vitest';
import { followFinger } from './tubeFollow';

const options = { lookAheadSamples: 5, catchRadius: 30 };
/** Two rows joined at the right end, like one loop of the intestine. */
const loop = [
  ...Array.from({ length: 10 }, (_, index) => ({ x: index * 10, y: 0 })),
  ...Array.from({ length: 10 }, (_, index) => ({ x: 90 - index * 10, y: 20 })),
];

describe('followFinger', () => {
  it('pulls the lump forward to the nearest point under the finger', () => {
    expect(followFinger(loop, 2, { x: 52, y: 3 }, options)).toBe(5);
  });

  it('never moves the lump backwards', () => {
    expect(followFinger(loop, 6, { x: 10, y: 0 }, options)).toBe(6);
  });

  it('ignores a finger far away from the tube', () => {
    expect(followFinger(loop, 2, { x: 40, y: 200 }, options)).toBe(2);
  });

  it('does not hop across to the next row before going round the bend', () => {
    expect(followFinger(loop, 1, { x: 10, y: 20 }, options)).toBe(1);
  });

  it('stops at the end of the tube', () => {
    expect(followFinger(loop, 18, { x: -50, y: 20 }, { ...options, catchRadius: 100 })).toBe(19);
  });
});
