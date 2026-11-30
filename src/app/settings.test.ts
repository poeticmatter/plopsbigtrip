import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, parseSettings } from './settings';

describe('parseSettings', () => {
  it('returns defaults for non-object input', () => {
    expect(parseSettings('nonsense')).toEqual(DEFAULT_SETTINGS);
  });

  it('keeps valid fields and drops invalid ones', () => {
    const parsed = parseSettings({ childName: 'Mia', poopWord: 'poo', effectsVolume: 7, flushSound: 'loud' });
    expect(parsed).toEqual({ ...DEFAULT_SETTINGS, childName: 'Mia', poopWord: 'poo' });
  });
});
