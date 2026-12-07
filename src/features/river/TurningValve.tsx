import { useRef, useState } from 'react';
import { useAppState } from '../../app/AppState';
import type { Point } from '../../shared/motion';
import { At } from '../../shared/ui/svgHelpers';
import { useDrag } from '../../shared/useDrag';
import { VALVE_POSITION, ValveWheel } from './RiverArt';

const FULL_TURN = 2 * Math.PI;
/** Big jumps happen when the finger crosses the middle of the wheel; capping them keeps the turning steady. */
const MAX_STEP_RADIANS = 0.5;
const TICK_EVERY_RADIANS = Math.PI / 4;
/** A tap with no turning nudges the wheel an eighth of a turn, so tapping works too. */
const TAP_NUDGE_RADIANS = FULL_TURN / 8;
const TAP_SLOP_RADIANS = 0.05;

function angleFromValve(point: Point): number {
  return Math.atan2(point.y - VALVE_POSITION.y, point.x - VALVE_POSITION.x);
}

/** How far the finger went round since the last move, in either direction, wrapped to [0, π]. */
function turnBetween(previousAngle: number, angle: number): number {
  const wrapped = Math.atan2(Math.sin(angle - previousAngle), Math.cos(angle - previousAngle));
  return Math.min(MAX_STEP_RADIANS, Math.abs(wrapped));
}

interface TurningValveProps {
  isActive: boolean;
  /** Called with how open the valve is, from 0 to 1. */
  onTurn: (openness: number) => void;
}

/** Round and round to open: either direction counts, and the water flows harder as it opens. */
export function TurningValve({ isActive, onTurn }: TurningValveProps) {
  const { playEffect } = useAppState();
  const [turned, setTurned] = useState(0);
  // Refs, because pointer moves can arrive before React re-renders.
  const turnedRef = useRef(0);
  const lastAngle = useRef(0);
  const turnedThisDrag = useRef(0);

  const addTurn = (radians: number) => {
    const before = turnedRef.current;
    const after = Math.min(FULL_TURN, before + radians);
    if (after === before) return;
    turnedRef.current = after;
    setTurned(after);
    if (Math.floor(after / TICK_EVERY_RADIANS) > Math.floor(before / TICK_EVERY_RADIANS)) playEffect('tap');
    onTurn(after / FULL_TURN);
  };

  const dragProps = useDrag({
    onDragStart: (point) => {
      lastAngle.current = angleFromValve(point);
      turnedThisDrag.current = 0;
    },
    onDragMove: (point) => {
      const angle = angleFromValve(point);
      const step = turnBetween(lastAngle.current, angle);
      lastAngle.current = angle;
      turnedThisDrag.current += step;
      addTurn(step);
    },
    onDragEnd: () => {
      if (turnedThisDrag.current < TAP_SLOP_RADIANS) addTurn(TAP_NUDGE_RADIANS);
    },
  });

  return (
    <At x={VALVE_POSITION.x} y={VALVE_POSITION.y}>
      <g
        className={isActive ? 'tap-target breathe' : 'tap-target'}
        style={{ pointerEvents: isActive ? 'auto' : 'none' }}
        {...dragProps}
      >
        <circle r={120} fill="transparent" />
        <ValveWheel rotationDegrees={(turned * 180) / Math.PI} />
      </g>
    </At>
  );
}
