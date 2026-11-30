import { describe, expect, it } from 'vitest';
import { PIPE_STAGES } from './levels';
import { openings, rotatePiece, traceFlow, type PipeLevel, type PipePiece } from './pipeGrid';

const straightDown: PipeLevel = {
  columns: 1,
  rows: 2,
  entry: { column: 0, row: 0 },
  exit: { column: 0, row: 1 },
  pieces: [
    { column: 0, row: 0, shape: 'straight', turns: 0 },
    { column: 0, row: 1, shape: 'straight', turns: 0 },
  ],
};

/** Tries every rotation of every piece; levels are tiny, so brute force is fine. */
function findSolution(level: PipeLevel): PipePiece[] | null {
  const combinations = 4 ** level.pieces.length;
  for (let combination = 0; combination < combinations; combination++) {
    const pieces = level.pieces.map((piece, index) => ({ ...piece, turns: Math.floor(combination / 4 ** index) % 4 }));
    if (traceFlow(level, pieces).reachesExit) return pieces;
  }
  return null;
}

describe('openings', () => {
  it('turns a corner clockwise with each rotation', () => {
    const corner: PipePiece = { column: 0, row: 0, shape: 'corner', turns: 0 };
    expect(openings(rotatePiece(corner))).toEqual(['east', 'south']);
  });

  it('treats four turns as a full circle', () => {
    const straight: PipePiece = { column: 0, row: 0, shape: 'straight', turns: 4 };
    expect(openings(straight)).toEqual(['north', 'south']);
  });
});

describe('traceFlow', () => {
  it('reaches the exit when every pipe lines up', () => {
    expect(traceFlow(straightDown, straightDown.pieces).reachesExit).toBe(true);
  });

  it('stops at the first pipe that does not line up and reports where', () => {
    const pieces = [straightDown.pieces[0], rotatePiece(straightDown.pieces[1])];
    const flow = traceFlow(straightDown, pieces);
    expect(flow).toEqual({ cells: [{ column: 0, row: 0 }], blockedAt: { column: 0, row: 1 }, reachesExit: false });
  });
});

describe.each(PIPE_STAGES.map((stage) => [stage.building, stage.level] as const))('%s level', (_building, level) => {
  it('does not start already solved', () => {
    expect(traceFlow(level, level.pieces).reachesExit).toBe(false);
  });

  it('can be solved', () => {
    expect(findSolution(level)).not.toBeNull();
  });
});
