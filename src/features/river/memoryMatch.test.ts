import { describe, expect, it } from 'vitest';
import { dealPairs, isCleared, isMatchUp, revealCard, settlePair, type MemoryState } from './memoryMatch';

const ordered: MemoryState<string> = {
  cards: ['duck', 'frog', 'duck', 'frog'].map((kind) => ({ kind, isMatched: false })),
  faceUp: [],
};

describe('dealPairs', () => {
  it('deals exactly two of each kind', () => {
    const kinds = dealPairs(['duck', 'frog', 'fish'], Math.random).cards.map((card) => card.kind);
    expect([...kinds].sort()).toEqual(['duck', 'duck', 'fish', 'fish', 'frog', 'frog']);
  });
});

describe('revealCard', () => {
  it('does not turn over a third card while a pair is showing', () => {
    const twoUp = revealCard(revealCard(ordered, 0), 1);
    expect(revealCard(twoUp, 2).faceUp).toEqual([0, 1]);
  });

  it('ignores a second tap on a card that is already showing', () => {
    expect(revealCard(revealCard(ordered, 0), 0).faceUp).toEqual([0]);
  });
});

describe('settlePair', () => {
  it('keeps a matching pair turned over', () => {
    const settled = settlePair(revealCard(revealCard(ordered, 0), 2));
    expect(settled.cards.map((card) => card.isMatched)).toEqual([true, false, true, false]);
  });

  it('turns a non-matching pair back over', () => {
    const pair = revealCard(revealCard(ordered, 0), 1);
    expect(isMatchUp(pair)).toBe(false);
    expect(settlePair(pair)).toEqual(ordered);
  });
});

describe('isCleared', () => {
  it('is true once every pair is found', () => {
    const firstPair = settlePair(revealCard(revealCard(ordered, 0), 2));
    const bothPairs = settlePair(revealCard(revealCard(firstPair, 1), 3));
    expect(isCleared(bothPairs)).toBe(true);
  });
});
