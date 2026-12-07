import { useRef, useState } from 'react';
import { useAppState } from '../../app/AppState';
import { Mover, type Point } from '../../shared/motion';
import { colors } from '../../shared/theme';
import { At } from '../../shared/ui/svgHelpers';
import { useDrag } from '../../shared/useDrag';
import { FLOWER_BED, Flower, FlowerBed, POURING_SPOUT_TIP, Seed, WateringCan } from './RiverArt';

const PLANTINGS = [
  { dx: -160, color: colors.pink },
  { dx: -80, color: colors.purple },
  { dx: 0, color: colors.orange },
  { dx: 80, color: colors.pink },
  { dx: 160, color: colors.white },
] as const;
const SEED_Y = FLOWER_BED.y + 30;
const CAN_START = { x: 660, y: 470 };
const CAN_BOUNDS = { left: 180, right: 1480, top: 200, bottom: 880 };
/** The water reaches a seed when the spout is roughly above it. */
const POUR_REACH = { sideways: 60, below: 340 };

function clampCan(point: Point): Point {
  return {
    x: Math.min(CAN_BOUNDS.right, Math.max(CAN_BOUNDS.left, point.x)),
    y: Math.min(CAN_BOUNDS.bottom, Math.max(CAN_BOUNDS.top, point.y)),
  };
}

function isUnderSpout(seedX: number, can: Point): boolean {
  const spout = { x: can.x + POURING_SPOUT_TIP.x, y: can.y + POURING_SPOUT_TIP.y };
  const drop = SEED_Y - spout.y;
  return Math.abs(seedX - spout.x) <= POUR_REACH.sideways && drop >= 0 && drop <= POUR_REACH.below;
}

interface WateringGardenProps {
  isActive: boolean;
  onAllGrown: () => void;
}

/** The child carries clean river water to the seeds in Plop's plant food, and a flower grows from each. */
export function WateringGarden({ isActive, onAllGrown }: WateringGardenProps) {
  const { playEffect } = useAppState();
  const [can, setCan] = useState<Point>(CAN_START);
  const [isPouring, setIsPouring] = useState(false);
  const [grown, setGrown] = useState<readonly number[]>([]);
  // Refs, because pointer moves can arrive before React re-renders.
  const grownRef = useRef<readonly number[]>([]);
  const grabOffset = useRef<Point>({ x: 0, y: 0 });

  const waterSeedsUnder = (canSpot: Point) => {
    const watered = PLANTINGS.flatMap((planting, index) =>
      !grownRef.current.includes(index) && isUnderSpout(FLOWER_BED.x + planting.dx, canSpot) ? [index] : [],
    );
    if (watered.length === 0) return;
    grownRef.current = [...grownRef.current, ...watered];
    setGrown(grownRef.current);
    playEffect('sparkle');
    if (grownRef.current.length === PLANTINGS.length) onAllGrown();
  };

  const moveCan = (finger: Point) => {
    const spot = clampCan({ x: finger.x + grabOffset.current.x, y: finger.y + grabOffset.current.y });
    setCan(spot);
    waterSeedsUnder(spot);
  };

  const dragProps = useDrag({
    onDragStart: (finger) => {
      grabOffset.current = { x: can.x - finger.x, y: can.y - finger.y };
      setIsPouring(true);
      playEffect('splash');
    },
    onDragMove: moveCan,
    onDragEnd: () => setIsPouring(false),
  });

  return (
    <g>
      <FlowerBed />
      {PLANTINGS.map((planting, index) => (
        <At key={planting.dx} x={FLOWER_BED.x + planting.dx} y={SEED_Y}>
          {grown.includes(index) ? (
            <g transform="translate(0 4)">
              <g className="pop-in no-touch">
                <Flower petalColor={planting.color} />
              </g>
            </g>
          ) : (
            <Seed />
          )}
        </At>
      ))}

      <Mover x={can.x} y={can.y} durationMs={isPouring ? 0 : 400}>
        <g
          className={isActive && !isPouring ? 'tap-target breathe' : 'tap-target'}
          style={{ pointerEvents: isActive ? 'auto' : 'none' }}
          {...dragProps}
        >
          <circle r={110} fill="transparent" />
          <WateringCan isPouring={isActive && isPouring} />
        </g>
      </Mover>
    </g>
  );
}
