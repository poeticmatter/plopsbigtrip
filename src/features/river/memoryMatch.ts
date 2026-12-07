export interface MemoryCard<Kind> {
  kind: Kind;
  isMatched: boolean;
}

export interface MemoryState<Kind> {
  cards: readonly MemoryCard<Kind>[];
  /** Indexes of the cards turned over but not yet matched: zero, one or two. */
  faceUp: readonly number[];
}

/** Two cards of each kind, shuffled. `random` returns a number in [0, 1), like Math.random. */
export function dealPairs<Kind>(kinds: readonly Kind[], random: () => number): MemoryState<Kind> {
  const deck = [...kinds, ...kinds];
  for (let index = deck.length - 1; index > 0; index--) {
    const swapWith = Math.floor(random() * (index + 1));
    [deck[index], deck[swapWith]] = [deck[swapWith], deck[index]];
  }
  return { cards: deck.map((kind) => ({ kind, isMatched: false })), faceUp: [] };
}

export function isPairUp<Kind>(state: MemoryState<Kind>): boolean {
  return state.faceUp.length === 2;
}

export function isMatchUp<Kind>(state: MemoryState<Kind>): boolean {
  if (!isPairUp(state)) return false;
  const [first, second] = state.faceUp;
  return state.cards[first].kind === state.cards[second].kind;
}

export function canReveal<Kind>(state: MemoryState<Kind>, index: number): boolean {
  const card = state.cards[index];
  return card !== undefined && !card.isMatched && !state.faceUp.includes(index) && !isPairUp(state);
}

export function revealCard<Kind>(state: MemoryState<Kind>, index: number): MemoryState<Kind> {
  if (!canReveal(state, index)) return state;
  return { ...state, faceUp: [...state.faceUp, index] };
}

/** Once two cards are up: a matching pair stays turned over for good; any other pair turns back. */
export function settlePair<Kind>(state: MemoryState<Kind>): MemoryState<Kind> {
  if (!isPairUp(state)) return state;
  if (!isMatchUp(state)) return { ...state, faceUp: [] };
  const cards = state.cards.map((card, index) => (state.faceUp.includes(index) ? { ...card, isMatched: true } : card));
  return { cards, faceUp: [] };
}

export function isCleared<Kind>(state: MemoryState<Kind>): boolean {
  return state.cards.every((card) => card.isMatched);
}
