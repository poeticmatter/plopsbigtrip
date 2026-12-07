export interface NarratorVoice {
  /** Stable across sessions, so a grown-up's choice can be saved. */
  id: string;
  name: string;
  lang: string;
}

/** Names that devices use for their higher-quality voices. */
const NATURAL_VOICE_PATTERN = /natural|neural|enhanced|premium|wavenet|studio/i;
/** Android's Google voices come in "network" (smoother) and "local" variants. */
const NETWORK_VOICE_PATTERN = /network/i;
/** Small, low-quality voices that iOS and some engines ship. */
const COMPACT_VOICE_PATTERN = /compact|espeak/i;

function scoreVoice(voice: NarratorVoice): number {
  const lang = voice.lang.toLowerCase().replace('_', '-');
  let score = 0;
  if (NATURAL_VOICE_PATTERN.test(voice.name)) score += 4;
  if (/google/i.test(voice.name)) score += 2;
  if (NETWORK_VOICE_PATTERN.test(voice.name)) score += 1;
  if (COMPACT_VOICE_PATTERN.test(voice.name)) score -= 4;
  // The narration uses American words ("pants"), so an American voice fits best.
  if (lang === 'en-us') score += 1;
  return score;
}

export function isEnglishVoice(voice: NarratorVoice): boolean {
  return voice.lang.toLowerCase().startsWith('en');
}

/** English voices only, the best-sounding first. Ties keep the device's own order. */
export function rankVoices(voices: readonly NarratorVoice[]): NarratorVoice[] {
  return voices
    .filter(isEnglishVoice)
    .map((voice, index) => ({ voice, index, score: scoreVoice(voice) }))
    .sort((first, second) => second.score - first.score || first.index - second.index)
    .map(({ voice }) => voice);
}

/** The grown-up's chosen voice if the device still has it, otherwise the best one available. */
export function chooseVoice(voices: readonly NarratorVoice[], preferredId: string | null): NarratorVoice | null {
  const preferred = voices.find((voice) => voice.id === preferredId);
  return preferred ?? rankVoices(voices)[0] ?? null;
}
