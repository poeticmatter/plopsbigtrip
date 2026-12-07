import { describe, expect, it } from 'vitest';
import { correctTarget, SORT_QUEUE } from './sortItems';

describe('correctTarget', () => {
  it('sends toilet paper on down the pipe', () => {
    expect(correctTarget('paper')).toBe('pipe');
  });

  it('sends everything else in the queue to the bin', () => {
    const others = SORT_QUEUE.filter((kind) => kind !== 'paper');
    expect(others.map(correctTarget)).toEqual(others.map(() => 'bin'));
  });
});
