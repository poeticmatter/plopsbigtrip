import { GAME_IDS, type GameId } from './games';

/** How many times each game has been finished; each finish earns one sticker. */
export type StickerCounts = Record<GameId, number>;

const STORAGE_KEY = 'plops-big-trip.stickers';

export function emptyStickerCounts(): StickerCounts {
  return { tummy: 0, toilet: 0, pipes: 0, plant: 0, river: 0 };
}

export function addSticker(counts: StickerCounts, gameId: GameId): StickerCounts {
  return { ...counts, [gameId]: counts[gameId] + 1 };
}

export function parseStickerCounts(raw: unknown): StickerCounts {
  const counts = emptyStickerCounts();
  if (typeof raw !== 'object' || raw === null) return counts;
  for (const gameId of GAME_IDS) {
    const value: unknown = Reflect.get(raw, gameId);
    if (typeof value === 'number' && Number.isInteger(value) && value >= 0) counts[gameId] = value;
  }
  return counts;
}

export function loadStickerCounts(): StickerCounts {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === null) return emptyStickerCounts();
  try {
    return parseStickerCounts(JSON.parse(stored));
  } catch (error) {
    console.warn('Saved stickers were unreadable; starting fresh.', error);
    return emptyStickerCounts();
  }
}

export function saveStickerCounts(counts: StickerCounts): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
}
