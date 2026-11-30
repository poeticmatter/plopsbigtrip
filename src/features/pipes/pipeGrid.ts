export type Direction = 'north' | 'east' | 'south' | 'west';
export type PieceShape = 'straight' | 'corner';

export interface Cell {
  column: number;
  row: number;
}

export interface PipePiece extends Cell {
  shape: PieceShape;
  /** Quarter turns clockwise. Kept growing (not wrapped) so the turn animation always spins the same way. */
  turns: number;
}

export interface PipeLevel {
  columns: number;
  rows: number;
  /** Waste enters this cell through its north side, straight from the toilet above. */
  entry: Cell;
  /** Waste leaves this cell through its south side, down to the big pipe under the street. */
  exit: Cell;
  pieces: readonly PipePiece[];
}

export interface Flow {
  /** Cells the water reaches, in order from the toilet. */
  cells: Cell[];
  /** The cell the water is trying to enter next, if the path is not finished. */
  blockedAt: Cell | null;
  reachesExit: boolean;
}

const CLOCKWISE: readonly Direction[] = ['north', 'east', 'south', 'west'];

const BASE_OPENINGS: Record<PieceShape, readonly Direction[]> = {
  straight: ['north', 'south'],
  corner: ['north', 'east'],
};

const STEP: Record<Direction, Cell> = {
  north: { column: 0, row: -1 },
  east: { column: 1, row: 0 },
  south: { column: 0, row: 1 },
  west: { column: -1, row: 0 },
};

function turnClockwise(direction: Direction, quarterTurns: number): Direction {
  const index = CLOCKWISE.indexOf(direction);
  return CLOCKWISE[(index + quarterTurns) % 4];
}

export function opposite(direction: Direction): Direction {
  return turnClockwise(direction, 2);
}

export function openings(piece: PipePiece): Direction[] {
  return BASE_OPENINGS[piece.shape].map((direction) => turnClockwise(direction, piece.turns % 4));
}

export function rotatePiece(piece: PipePiece): PipePiece {
  return { ...piece, turns: piece.turns + 1 };
}

export function isSameCell(first: Cell, second: Cell): boolean {
  return first.column === second.column && first.row === second.row;
}

function findPiece(pieces: readonly PipePiece[], cell: Cell): PipePiece | undefined {
  return pieces.find((piece) => isSameCell(piece, cell));
}

/** Follows the water from the toilet through whichever pipes currently line up. */
export function traceFlow(level: PipeLevel, pieces: readonly PipePiece[]): Flow {
  const cells: Cell[] = [];
  let current: Cell = level.entry;
  let cameFrom: Direction = 'north';

  for (let guard = 0; guard < level.columns * level.rows; guard++) {
    const piece = findPiece(pieces, current);
    const pieceOpenings = piece === undefined ? [] : openings(piece);
    if (!pieceOpenings.includes(cameFrom)) return { cells, blockedAt: current, reachesExit: false };

    cells.push(current);
    const goingTo = pieceOpenings.find((direction) => direction !== cameFrom);
    if (goingTo === undefined) throw new Error('Pipe pieces must have two openings.');
    if (isSameCell(current, level.exit) && goingTo === 'south') return { cells, blockedAt: null, reachesExit: true };

    const next = { column: current.column + STEP[goingTo].column, row: current.row + STEP[goingTo].row };
    const isInsideGrid = next.column >= 0 && next.row >= 0 && next.column < level.columns && next.row < level.rows;
    const isLoopingBack = cells.some((cell) => isSameCell(cell, next));
    if (!isInsideGrid || isLoopingBack) return { cells, blockedAt: null, reachesExit: false };

    current = next;
    cameFrom = opposite(goingTo);
  }
  return { cells, blockedAt: null, reachesExit: false };
}
