import { describe, expect, it } from 'vitest';
import { addSticker, emptyStickerCounts, parseStickerCounts } from './progress';

describe('sticker progress', () => {
  it('adds one sticker to the finished game only', () => {
    const counts = addSticker(emptyStickerCounts(), 'pipes');
    expect(counts).toEqual({ ...emptyStickerCounts(), pipes: 1 });
  });

  it('ignores negative or non-integer saved counts', () => {
    expect(parseStickerCounts({ tummy: -2, toilet: 1.5, river: 3 })).toEqual({ ...emptyStickerCounts(), river: 3 });
  });
});
