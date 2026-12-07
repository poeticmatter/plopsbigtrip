import type { PoopWord } from '../shared/text/formatLine';

export type FlushSoundLevel = 'off' | 'soft' | 'normal';

export interface Settings {
  childName: string;
  poopWord: PoopWord;
  isNarrationOn: boolean;
  /** 0..1 master volume for sound effects. */
  effectsVolume: number;
  /** Separate from effects so grown-ups can raise the flush sound gradually, as exposure work suggests. */
  flushSound: FlushSoundLevel;
  /** A device voice chosen by a grown-up; null picks the best-sounding English voice automatically. */
  voiceId: string | null;
}

export const DEFAULT_SETTINGS: Settings = {
  childName: '',
  poopWord: 'poop',
  isNarrationOn: true,
  effectsVolume: 0.7,
  flushSound: 'soft',
  voiceId: null,
};

export const FLUSH_VOLUME: Record<FlushSoundLevel, number> = {
  off: 0,
  soft: 0.3,
  normal: 1,
};

const STORAGE_KEY = 'plops-big-trip.settings';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Keeps only well-typed fields so an old or corrupted save never breaks the game. */
export function parseSettings(raw: unknown): Settings {
  if (!isRecord(raw)) return DEFAULT_SETTINGS;
  const settings = { ...DEFAULT_SETTINGS };
  if (typeof raw.childName === 'string') settings.childName = raw.childName.slice(0, 30);
  if (raw.poopWord === 'poop' || raw.poopWord === 'poo') settings.poopWord = raw.poopWord;
  if (typeof raw.isNarrationOn === 'boolean') settings.isNarrationOn = raw.isNarrationOn;
  if (typeof raw.effectsVolume === 'number' && raw.effectsVolume >= 0 && raw.effectsVolume <= 1) {
    settings.effectsVolume = raw.effectsVolume;
  }
  if (raw.flushSound === 'off' || raw.flushSound === 'soft' || raw.flushSound === 'normal') {
    settings.flushSound = raw.flushSound;
  }
  if (typeof raw.voiceId === 'string') settings.voiceId = raw.voiceId;
  return settings;
}

export function loadSettings(): Settings {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === null) return DEFAULT_SETTINGS;
  try {
    return parseSettings(JSON.parse(stored));
  } catch (error) {
    console.warn('Saved settings were unreadable; using defaults.', error);
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}
