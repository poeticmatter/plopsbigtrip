export type PoopWord = 'poop' | 'poo';

export interface LineWords {
  poopWord: PoopWord;
  childName: string;
}

const FALLBACK_NAME = 'friend';

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/**
 * Fills narration placeholders so the game uses the family's own words,
 * which autism guidance recommends keeping consistent across home, school and play.
 * Tokens: {poop}, {Poop}, {name}.
 */
export function formatLine(line: string, words: LineWords): string {
  const name = words.childName.trim() || FALLBACK_NAME;
  return line
    .replaceAll('{poop}', words.poopWord)
    .replaceAll('{Poop}', capitalize(words.poopWord))
    .replaceAll('{name}', name);
}
