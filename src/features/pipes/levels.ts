import type { PipeLevel, PipePiece } from './pipeGrid';

export type BuildingKind = 'house' | 'apartments' | 'school';

export interface PipeStage {
  building: BuildingKind;
  level: PipeLevel;
  puzzleLine: string;
  arrivedLine: string;
}

function piece(column: number, row: number, shape: PipePiece['shape'], turns: number): PipePiece {
  return { column, row, shape, turns };
}

/** Hand-made and always the same, so a replay is predictable. Starting turns are scrambled on purpose. */
export const PIPE_STAGES: readonly PipeStage[] = [
  {
    building: 'house',
    puzzleLine: 'Tap the pipes to turn them. Make a path so Plop can slide down!',
    arrivedLine: 'Wheee! Plop slid all the way to the big pipe under the street.',
    level: {
      columns: 2,
      rows: 3,
      entry: { column: 0, row: 0 },
      exit: { column: 1, row: 2 },
      pieces: [
        piece(0, 0, 'straight', 1),
        piece(0, 1, 'corner', 2),
        piece(1, 1, 'corner', 0),
        piece(1, 2, 'straight', 1),
      ],
    },
  },
  {
    building: 'apartments',
    puzzleLine: 'Lots of families live here. Everybody poops! Make a path for Plop’s friend.',
    arrivedLine: 'Wheee! Plop’s friend joins the big pipe too.',
    level: {
      columns: 3,
      rows: 3,
      entry: { column: 0, row: 0 },
      exit: { column: 1, row: 2 },
      pieces: [
        piece(0, 0, 'corner', 2),
        piece(1, 0, 'straight', 0),
        piece(2, 0, 'corner', 1),
        piece(2, 1, 'corner', 0),
        piece(1, 1, 'corner', 3),
        piece(1, 2, 'straight', 1),
      ],
    },
  },
  {
    building: 'school',
    puzzleLine: 'This is a school. School toilets work just the same! Make a path.',
    arrivedLine: 'Wheee! Everybody meets in the big pipe. Next stop: the cleaning plant!',
    level: {
      columns: 4,
      rows: 3,
      entry: { column: 0, row: 0 },
      exit: { column: 3, row: 2 },
      pieces: [
        piece(0, 0, 'straight', 1),
        piece(0, 1, 'corner', 2),
        piece(1, 1, 'straight', 0),
        piece(2, 1, 'corner', 1),
        piece(2, 0, 'corner', 3),
        piece(3, 0, 'corner', 0),
        piece(3, 1, 'straight', 1),
        piece(3, 2, 'straight', 3),
      ],
    },
  },
];
