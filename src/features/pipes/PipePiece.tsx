import { colors } from '../../shared/theme';
import { CELL_SIZE } from './BuildingArt';
import type { PieceShape } from './pipeGrid';

const HALF = CELL_SIZE / 2;
const PIPE_PATHS: Record<PieceShape, string> = {
  straight: `M 0 ${-HALF} L 0 ${HALF}`,
  corner: `M 0 ${-HALF} Q 0 0 ${HALF} 0`,
};

interface PipePieceArtProps {
  shape: PieceShape;
  turns: number;
  hasWater: boolean;
}

/** One pipe tile drawn around (0, 0). Water-filled pipes turn blue, so the child sees the path growing. */
export function PipePieceArt({ shape, turns, hasWater }: PipePieceArtProps) {
  return (
    <g>
      <rect
        x={-HALF + 6}
        y={-HALF + 6}
        width={CELL_SIZE - 12}
        height={CELL_SIZE - 12}
        rx={22}
        fill="#fffaf0"
        stroke={colors.tileLine}
        strokeWidth={4}
      />
      <g style={{ transform: `rotate(${turns * 90}deg)`, transition: 'transform 0.35s ease-out' }}>
        <path d={PIPE_PATHS[shape]} fill="none" stroke={colors.ink} strokeWidth={62} />
        <path
          d={PIPE_PATHS[shape]}
          fill="none"
          stroke={hasWater ? colors.water : colors.pipe}
          strokeWidth={46}
          style={{ transition: 'stroke 0.5s ease' }}
        />
      </g>
    </g>
  );
}

export function PipeStub({
  x1,
  y1,
  x2,
  y2,
  hasWater,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  hasWater: boolean;
}) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={colors.ink} strokeWidth={62} />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={hasWater ? colors.water : colors.pipe} strokeWidth={46} />
    </g>
  );
}
