import { Plop } from '../../shared/characters/Plop';
import { colors } from '../../shared/theme';
import { ToiletSide } from '../../shared/ui/GameArt';
import { PaperRoll, StepStool } from './BathroomArt';
import { PinwheelArt } from './BreathingPinwheel';
import type { ToiletStepId } from './toiletSteps';

const line = {
  fill: 'none',
  stroke: colors.ink,
  strokeWidth: 5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function Shorts({ arrow }: { arrow: 'up' | 'down' }) {
  return (
    <g>
      <path d="M -40 -26 L 10 -26 L 10 26 L -8 26 L -15 6 L -22 26 L -40 26 Z" {...line} fill={colors.pants} />
      <path
        d={
          arrow === 'down' ? 'M 36 -26 L 36 26 M 22 12 L 36 26 L 50 12' : 'M 36 26 L 36 -26 M 22 -12 L 36 -26 L 50 -12'
        }
        {...line}
      />
    </g>
  );
}

function RoutineIcon({ stepId }: { stepId: ToiletStepId }) {
  switch (stepId) {
    case 'pantsDown':
      return <Shorts arrow="down" />;
    case 'stool':
      return (
        <g transform="translate(0 6) scale(0.45)">
          <StepStool />
        </g>
      );
    case 'sit':
      return (
        <g transform="scale(0.55)">
          <ToiletSide />
        </g>
      );
    case 'lean':
      return (
        <g>
          <circle cx={-14} cy={-26} r={14} {...line} fill={colors.skin} />
          <path d="M -6 -12 L 16 22 L -24 22 L -24 44 M -2 0 L -26 16" {...line} />
        </g>
      );
    case 'breathe':
      return (
        <g>
          <path d="M 0 0 L 0 46" {...line} />
          <g transform="scale(0.85)">
            <PinwheelArt />
          </g>
        </g>
      );
    case 'plop':
      return (
        <g transform="translate(0 4) scale(0.36)">
          <Plop />
        </g>
      );
    case 'wipe':
      return (
        <g transform="translate(-8 -8) scale(0.7)">
          <PaperRoll />
        </g>
      );
    case 'standUp':
      return (
        <g>
          <circle cx={-16} cy={-28} r={13} {...line} fill={colors.skin} />
          <path d="M -16 -15 L -16 16 M -16 16 L -28 44 M -16 16 L -4 44 M -34 -2 L 2 -2" {...line} />
          <path d="M 28 40 L 28 -30 M 14 -16 L 28 -30 L 42 -16" {...line} />
        </g>
      );
    case 'pantsUp':
      return <Shorts arrow="up" />;
    case 'wash':
      return (
        <g>
          <path d="M -30 -30 L 10 -30 L 10 -14" {...line} strokeWidth={10} />
          <path d="M 10 0 Q 4 12 10 18 Q 16 12 10 0" {...line} fill={colors.water} />
          <circle cx={-20} cy={22} r={12} {...line} fill="#e8f8ff" />
          <circle cx={34} cy={24} r={9} {...line} fill="#e8f8ff" />
        </g>
      );
    case 'flush':
      return (
        <g>
          <circle r={36} {...line} fill={colors.water} />
          <path d="M -18 -4 A 18 18 0 1 1 0 18" {...line} stroke={colors.white} strokeWidth={6} />
          <path d="M -26 -10 L -18 -4 L -10 -14" {...line} stroke={colors.white} strokeWidth={6} />
        </g>
      );
  }
}

const CARD_SPACING = 143;
const CARD_WIDTH = 128;
const FIRST_CARD_X = 85;
const CARD_Y = 930;

interface RoutineStripProps {
  stepIds: readonly ToiletStepId[];
  currentIndex: number;
}

/**
 * The same picture sequence a family can print and stick beside the real toilet.
 * Finished steps get a tick, so the child can see how much is left.
 */
export function RoutineStrip({ stepIds, currentIndex }: RoutineStripProps) {
  return (
    <g>
      {stepIds.map((stepId, index) => {
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;
        const fill = isCurrent ? colors.yellow : isDone ? '#dff5d8' : colors.white;
        return (
          <g key={stepId} transform={`translate(${FIRST_CARD_X + index * CARD_SPACING} ${CARD_Y})`}>
            <rect
              x={-CARD_WIDTH / 2}
              y={-54}
              width={CARD_WIDTH}
              height={108}
              rx={20}
              fill={fill}
              stroke={colors.ink}
              strokeWidth={isCurrent ? 7 : 4}
            />
            <g opacity={isDone ? 0.55 : 1}>
              <RoutineIcon stepId={stepId} />
            </g>
            {isDone && (
              <g transform="translate(42 -36)">
                <circle r={22} fill={colors.green} stroke={colors.ink} strokeWidth={4} />
                <path d="M -10 0 L -2 9 L 12 -8" {...line} strokeWidth={6} />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}
