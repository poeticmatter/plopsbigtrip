import { describe, expect, it } from 'vitest';
import { chooseVoice, rankVoices, type NarratorVoice } from './voiceRanking';

function voice(name: string, lang = 'en-US'): NarratorVoice {
  return { id: name, name, lang };
}

describe('rankVoices', () => {
  it('leaves out voices in other languages', () => {
    expect(rankVoices([voice('Amélie', 'fr-FR'), voice('Samantha')]).map((v) => v.name)).toEqual(['Samantha']);
  });

  it('puts natural-sounding voices ahead of plain ones', () => {
    const ranked = rankVoices([voice('Plain'), voice('Microsoft Aria Online (Natural)')]);
    expect(ranked[0].name).toBe('Microsoft Aria Online (Natural)');
  });

  it('prefers an Android network voice over its local twin', () => {
    const ranked = rankVoices([voice('en-us-x-sfg-local'), voice('en-us-x-sfg-network')]);
    expect(ranked[0].name).toBe('en-us-x-sfg-network');
  });

  it('puts compact voices last', () => {
    const ranked = rankVoices([voice('Samantha (Compact)'), voice('Karen', 'en-AU')]);
    expect(ranked[0].name).toBe('Karen');
  });
});

describe('chooseVoice', () => {
  const voices = [voice('Plain'), voice('Google US English')];

  it('uses the voice a grown-up picked', () => {
    expect(chooseVoice(voices, 'Plain')?.name).toBe('Plain');
  });

  it('falls back to the best voice when the picked one is gone', () => {
    expect(chooseVoice(voices, 'Uninstalled voice')?.name).toBe('Google US English');
  });

  it('returns null when the device has no English voice', () => {
    expect(chooseVoice([voice('Amélie', 'fr-FR')], null)).toBeNull();
  });
});
