import { useRef, useState } from 'react';
import { colors, OUTLINE_WIDTH } from '../../shared/theme';
import { useLater } from '../../shared/useLater';

/** A slow breath in. Letting go sooner just lets the ring empty again, with no message. */
export const BREATH_IN_MS = 1500;
const SPIN_MS = 2200;
const RING_RADIUS = 72;

const BLADE_COLORS = [colors.pink, colors.yellow, colors.shirt, colors.green] as const;

export function PinwheelArt() {
  return (
    <g>
      {BLADE_COLORS.map((color, index) => (
        <path
          key={color}
          d="M 0 0 L 0 -44 Q 30 -40 34 -24 Z"
          transform={`rotate(${index * 90})`}
          fill={color}
          stroke={colors.ink}
          strokeWidth={4}
          strokeLinejoin="round"
        />
      ))}
      <circle r={7} fill={colors.white} stroke={colors.ink} strokeWidth={4} />
    </g>
  );
}

interface BreathingPinwheelProps {
  x: number;
  y: number;
  /** Where the child's hand holds the stick. */
  hand: { x: number; y: number };
  isActive: boolean;
  breathsDone: number;
  breathsNeeded: number;
  onBreathOut: () => void;
}

/**
 * Press and hold to breathe in (a ring fills slowly), let go to blow (the pinwheel spins).
 * Breathing out slowly is a common way to help the tummy relax on the toilet.
 */
export function BreathingPinwheel({
  x,
  y,
  hand,
  isActive,
  breathsDone,
  breathsNeeded,
  onBreathOut,
}: BreathingPinwheelProps) {
  const later = useLater();
  const holdStartedAt = useRef<number | null>(null);
  const [holdKey, setHoldKey] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const canBreathe = isActive && !isSpinning;

  const startBreathIn = () => {
    if (!canBreathe) return;
    holdStartedAt.current = performance.now();
    setHoldKey((key) => key + 1);
    setIsHolding(true);
  };

  const letGo = () => {
    const startedAt = holdStartedAt.current;
    holdStartedAt.current = null;
    setIsHolding(false);
    if (startedAt === null || performance.now() - startedAt < BREATH_IN_MS) return;
    setIsSpinning(true);
    onBreathOut();
    later(() => setIsSpinning(false), SPIN_MS);
  };

  return (
    <g>
      <path d={`M ${hand.x} ${hand.y} L ${x} ${y}`} stroke={colors.ink} strokeWidth={14} strokeLinecap="round" />
      <path d={`M ${hand.x} ${hand.y} L ${x} ${y}`} stroke={colors.white} strokeWidth={6} strokeLinecap="round" />
      <g
        transform={`translate(${x} ${y})`}
        className="tap-target"
        style={{ pointerEvents: canBreathe ? 'auto' : 'none' }}
        onPointerDown={startBreathIn}
        onPointerUp={letGo}
        onPointerLeave={letGo}
        onPointerCancel={letGo}
        onContextMenu={(event) => event.preventDefault()}
      >
        <circle r={RING_RADIUS + 30} fill="transparent" />
        <circle r={RING_RADIUS} fill="#ffffffaa" stroke={colors.tileLine} strokeWidth={14} />
        {isHolding && (
          <circle
            key={holdKey}
            r={RING_RADIUS}
            fill="none"
            stroke={colors.yellow}
            strokeWidth={14}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={100}
            className="breath-fill"
            style={{ animationDuration: `${BREATH_IN_MS}ms` }}
            transform="rotate(-90)"
          />
        )}
        <g className={canBreathe && !isHolding ? 'breathe' : undefined}>
          <g className={isSpinning ? 'spin' : undefined}>
            <PinwheelArt />
          </g>
        </g>
      </g>
      {Array.from({ length: breathsNeeded }, (_, index) => (
        <circle
          key={index}
          cx={x - 40 + index * 40}
          cy={y + RING_RADIUS + 36}
          r={12}
          fill={index < breathsDone ? colors.green : colors.white}
          stroke={colors.ink}
          strokeWidth={OUTLINE_WIDTH - 2}
          className="smooth"
        />
      ))}
    </g>
  );
}
