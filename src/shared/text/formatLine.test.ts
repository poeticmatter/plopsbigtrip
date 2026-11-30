import { describe, expect, it } from 'vitest';
import { formatLine } from './formatLine';

describe('formatLine', () => {
  it('uses the chosen word for poop, keeping sentence capitals', () => {
    const line = formatLine('{Poop} is ready. Bye, {poop}!', { poopWord: 'poo', childName: 'Sam' });
    expect(line).toBe('Poo is ready. Bye, poo!');
  });

  it("inserts the child's name", () => {
    expect(formatLine('You did it, {name}!', { poopWord: 'poop', childName: 'Sam' })).toBe('You did it, Sam!');
  });

  it('falls back to "friend" when no name is set', () => {
    expect(formatLine('You did it, {name}!', { poopWord: 'poop', childName: '  ' })).toBe('You did it, friend!');
  });
});
