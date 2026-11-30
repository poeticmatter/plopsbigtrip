import { useCallback, useRef, useState } from 'react';
import { useAppState } from '../../app/AppState';
import { Plop, type PlopAccessory } from '../../shared/characters/Plop';
import { usePathTravel, type Point } from '../../shared/motion';
import { colors } from '../../shared/theme';
import { FinishOverlay } from '../../shared/ui/FinishOverlay';
import { ToiletSide } from '../../shared/ui/GameArt';
import { NextIcon } from '../../shared/ui/Icons';
import { SceneFrame } from '../../shared/ui/SceneFrame';
import { At, TapTarget } from '../../shared/ui/svgHelpers';
import { useLater } from '../../shared/useLater';
import { useStepSequence } from '../../shared/useStepSequence';
import { Building, CELL_SIZE, Grass, GRID_TOP, SEWER_Y, Underground } from './BuildingArt';
import { PIPE_STAGES, type BuildingKind } from './levels';
import { isSameCell, rotatePiece, traceFlow, type Cell, type PipeLevel, type PipePiece } from './pipeGrid';
import { PipePieceArt, PipeStub } from './PipePiece';

type Phase = 'puzzle' | 'sliding' | 'arrived';

const STEPS = PIPE_STAGES.map((stage) => ({ id: stage.building, line: stage.puzzleLine }));
const TRAVELLER_ACCESSORY: Record<BuildingKind, PlopAccessory> = {
  house: 'none',
  apartments: 'bow',
  school: 'glasses',
};
const TOILET_SCALE = 1.1;
const SLIDE_MS = 4200;

function gridLeft(level: PipeLevel): number {
  return 800 - (level.columns * CELL_SIZE) / 2;
}

function cellCenter(level: PipeLevel, cell: Cell): Point {
  return {
    x: gridLeft(level) + (cell.column + 0.5) * CELL_SIZE,
    y: GRID_TOP + (cell.row + 0.5) * CELL_SIZE,
  };
}

function slidePath(level: PipeLevel, cells: readonly Cell[]): string {
  const entry = cellCenter(level, level.entry);
  const exit = cellCenter(level, level.exit);
  const points = [
    { x: entry.x, y: GRID_TOP - 40 },
    ...cells.map((cell) => cellCenter(level, cell)),
    { x: exit.x, y: SEWER_Y },
    { x: exit.x + 180, y: SEWER_Y + 8 },
  ];
  return points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
}

export function PipeSlide({ onHome }: { onHome: () => void }) {
  const { awardSticker, playEffect } = useAppState();
  const onFinish = useCallback(() => awardSticker('pipes'), [awardSticker]);
  const { stepIndex, isFinished, currentLine, advance, restart } = useStepSequence(STEPS, onFinish);
  const stage = PIPE_STAGES[Math.min(stepIndex, PIPE_STAGES.length - 1)];
  const { level } = stage;

  const later = useLater();
  const [pieces, setPieces] = useState<readonly PipePiece[]>(PIPE_STAGES[0].level.pieces);
  const [phase, setPhase] = useState<Phase>('puzzle');
  const slidePathRef = useRef<SVGPathElement>(null);
  const entry = cellCenter(level, level.entry);
  const exit = cellCenter(level, level.exit);
  const traveller = usePathTravel({ x: entry.x, y: GRID_TOP - 40 });

  const flow = traceFlow(level, pieces);

  const startSlide = () => {
    const path = slidePathRef.current;
    if (path === null) throw new Error('Pipe Slide: slide path is not mounted yet.');
    setPhase('sliding');
    playEffect('chime');
    traveller.travel({
      path,
      fromFraction: 0,
      toFraction: 1,
      durationMs: SLIDE_MS,
      onArrive: () => {
        playEffect('splash');
        setPhase('arrived');
      },
    });
  };

  const turnPiece = (target: PipePiece) => {
    playEffect('tap');
    const turned = pieces.map((piece) => (isSameCell(piece, target) ? rotatePiece(piece) : piece));
    setPieces(turned);
    // Wait for the turn animation before Plop sets off.
    if (traceFlow(level, turned).reachesExit) later(startSlide, 500);
  };

  const goToNextStage = () => {
    playEffect('tap');
    const nextStage = PIPE_STAGES[stepIndex + 1];
    if (nextStage !== undefined) {
      setPieces(nextStage.level.pieces);
      setPhase('puzzle');
      const nextEntry = cellCenter(nextStage.level, nextStage.level.entry);
      traveller.setPoint({ x: nextEntry.x, y: GRID_TOP - 40 });
    }
    advance();
  };

  const playAgain = () => {
    const firstLevel = PIPE_STAGES[0].level;
    setPieces(firstLevel.pieces);
    setPhase('puzzle');
    const firstEntry = cellCenter(firstLevel, firstLevel.entry);
    traveller.setPoint({ x: firstEntry.x, y: GRID_TOP - 40 });
    restart();
  };

  const line = isFinished
    ? currentLine
    : phase === 'arrived'
      ? stage.arrivedLine
      : phase === 'sliding'
        ? 'Wheee!'
        : stage.puzzleLine;
  const isSolved = flow.reachesExit;
  const left = gridLeft(level);

  const overlay = isFinished ? (
    <FinishOverlay gameId="pipes" onPlayAgain={playAgain} onHome={onHome} />
  ) : (
    phase === 'arrived' && (
      <button
        className="round-button breathe"
        style={{ top: 'auto', bottom: 28, right: 28, width: 130, height: 130 }}
        onClick={goToNextStage}
        aria-label="Next"
      >
        <NextIcon />
      </button>
    )
  );

  return (
    <SceneFrame line={line} background={colors.sky} onHome={onHome} overlay={overlay}>
      <Grass />
      <Building kind={stage.building} left={left} right={left + level.columns * CELL_SIZE} />
      <Underground />
      <PipeStub x1={exit.x} y1={GRID_TOP + level.rows * CELL_SIZE} x2={exit.x} y2={SEWER_Y - 60} hasWater={isSolved} />
      <PipeStub x1={entry.x} y1={GRID_TOP - 20} x2={entry.x} y2={GRID_TOP} hasWater />
      <At x={entry.x + 8 * TOILET_SCALE} y={GRID_TOP - 20 - 70 * TOILET_SCALE} scale={TOILET_SCALE}>
        <ToiletSide outlineWidth={5} />
      </At>

      {pieces.map((piece) => {
        const center = cellCenter(level, piece);
        const hasWater = flow.cells.some((cell) => isSameCell(cell, piece));
        const isNextToFix = flow.blockedAt !== null && isSameCell(flow.blockedAt, piece);
        return (
          <At key={`${piece.column}-${piece.row}`} x={center.x} y={center.y}>
            <TapTarget
              onTap={() => turnPiece(piece)}
              isActive={phase === 'puzzle' && !isSolved}
              isHighlighted={isNextToFix}
            >
              <PipePieceArt shape={piece.shape} turns={piece.turns} hasWater={hasWater} />
            </TapTarget>
          </At>
        );
      })}

      <path ref={slidePathRef} d={slidePath(level, flow.cells)} fill="none" stroke="none" />
      <At x={traveller.point.x} y={traveller.point.y} scale={0.3}>
        <Plop accessory={TRAVELLER_ACCESSORY[stage.building]} mood={phase === 'sliding' ? 'excited' : 'happy'} />
      </At>
    </SceneFrame>
  );
}
