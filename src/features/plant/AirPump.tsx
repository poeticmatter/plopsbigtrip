import { useRef, useState } from 'react';
import { useDrag } from '../../shared/useDrag';
import { useLater } from '../../shared/useLater';
import { Pump, PUMP_POSITION, PUMP_TRAVEL } from './PlantArt';

/** A finger that barely moves counts as a tap, which gives one full push for children who tap instead of drag. */
const TAP_SLOP = 12;
const TAP_PUSH_MS = 300;
/** The handle has to come back up this far before the next push counts. */
const REARM_DEPTH = PUMP_TRAVEL * 0.4;
const HIT_AREA = { x: PUMP_POSITION.x - 90, y: PUMP_POSITION.y - 230, width: 180, height: 340 };

interface AirPumpProps {
  isActive: boolean;
  onPush: () => void;
}

export function AirPump({ isActive, onPush }: AirPumpProps) {
  const later = useLater();
  const [depth, setDepth] = useState(0);
  const [isHeld, setIsHeld] = useState(false);
  const grab = useRef({ fingerY: 0, depth: 0, furthestMove: 0 });
  // Refs, because pointer moves can arrive before React re-renders.
  const isArmed = useRef(true);
  const depthRef = useRef(0);

  const moveHandle = (nextDepth: number) => {
    depthRef.current = nextDepth;
    setDepth(nextDepth);
    if (nextDepth >= PUMP_TRAVEL && isArmed.current) {
      isArmed.current = false;
      onPush();
    }
    if (nextDepth <= REARM_DEPTH) isArmed.current = true;
  };

  const dragProps = useDrag({
    onDragStart: (finger) => {
      grab.current = { fingerY: finger.y, depth: depthRef.current, furthestMove: 0 };
      setIsHeld(true);
    },
    onDragMove: (finger) => {
      const moved = finger.y - grab.current.fingerY;
      grab.current.furthestMove = Math.max(grab.current.furthestMove, Math.abs(moved));
      moveHandle(Math.min(PUMP_TRAVEL, Math.max(0, grab.current.depth + moved)));
    },
    onDragEnd: () => {
      setIsHeld(false);
      if (grab.current.furthestMove < TAP_SLOP) {
        moveHandle(PUMP_TRAVEL);
        later(() => moveHandle(0), TAP_PUSH_MS);
        return;
      }
      moveHandle(0);
    },
  });

  return (
    <g>
      {/* The last push ends the step mid-drag, so an inactive pump always shows its handle up. */}
      <g className={isActive && !isHeld && depth === 0 ? 'breathe' : undefined}>
        <Pump handleDepth={isActive ? depth : 0} isHeld={isActive && isHeld} />
      </g>
      {isActive && <rect {...HIT_AREA} fill="transparent" className="tap-target" {...dragProps} />}
    </g>
  );
}
