export const GAME_IDS = ['tummy', 'toilet', 'pipes', 'plant', 'river'] as const;

export type GameId = (typeof GAME_IDS)[number];

export const GAME_TITLES: Record<GameId, string> = {
  tummy: 'Tummy Trip',
  toilet: 'Toilet Time',
  pipes: 'Pipe Slide',
  plant: 'Cleaning Plant',
  river: 'Back to the River',
};
