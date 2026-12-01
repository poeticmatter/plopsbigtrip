import { describe, expect, it } from 'vitest';
import { mixColor } from './mixColor';

describe('mixColor', () => {
  it('returns the halfway colour at amount 0.5', () => {
    expect(mixColor('#000000', '#ffffff', 0.5)).toBe('#808080');
  });

  it('clamps amounts outside 0..1', () => {
    expect(mixColor('#102030', '#405060', 3)).toBe('#405060');
  });

  it('rejects colours that are not #rrggbb', () => {
    expect(() => mixColor('blue', '#ffffff', 0.5)).toThrow('#rrggbb');
  });
});
