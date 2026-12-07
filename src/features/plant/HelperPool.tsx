import { useRef, useState } from 'react';
import { useAppState } from '../../app/AppState';
import { TinyHelper } from '../../shared/characters/TinyHelper';
import { Mover, type Point } from '../../shared/motion';
import { colors } from '../../shared/theme';
import { At } from '../../shared/ui/svgHelpers';
import { distanceBetween, useDrag } from '../../shared/useDrag';
import { TANK } from './PlantArt';

const HELPERS = [
  { color: colors.purple, asleepAt: { x: 830, y: 800 }, awakeAt: { x: 850, y: 600 } },
  { color: colors.green, asleepAt: { x: 980, y: 810 }, awakeAt: { x: 940, y: 800 } },
  { color: colors.orange, asleepAt: { x: 1180, y: 810 }, awakeAt: { x: 1240, y: 560 } },
  { color: colors.pink, asleepAt: { x: 1320, y: 800 }, awakeAt: { x: 1320, y: 700 } },
] as const;
export const HELPER_COUNT = HELPERS.length;

/** Fixed spots, clear of Plop resting in the middle, so every replay looks the same. */
const DIRT_SPECKS: readonly Point[] = [
  { x: 800, y: 520 },
  { x: 920, y: 660 },
  { x: 790, y: 780 },
  { x: 1000, y: 520 },
  { x: 1170, y: 790 },
  { x: 1240, y: 660 },
  { x: 1350, y: 510 },
  { x: 1360, y: 800 },
];
export const DIRT_SPECK_COUNT = DIRT_SPECKS.length;

const HELPER_SCALE = 1.1;
const PICK_RADIUS = 110;
const GOBBLE_RADIUS = 75;
const WATER_BOUNDS = {
  left: TANK.left + 70,
  right: TANK.right - 70,
  top: TANK.waterTop + 50,
  bottom: TANK.bottom - 70,
};
const BUBBLE_OFFSETS = [-30, 0, 30, -15, 15];

function clampToWater(point: Point): Point {
  return {
    x: Math.min(WATER_BOUNDS.right, Math.max(WATER_BOUNDS.left, point.x)),
    y: Math.min(WATER_BOUNDS.bottom, Math.max(WATER_BOUNDS.top, point.y)),
  };
}

function DirtSpeck() {
  return (
    <g>
      <circle r={18} fill="#8a6a40" stroke={colors.ink} strokeWidth={4} />
      <circle cx={14} cy={-10} r={10} fill="#8a6a40" stroke={colors.ink} strokeWidth={4} />
      <circle cx={-12} cy={12} r={8} fill="#8a6a40" stroke={colors.ink} strokeWidth={4} />
    </g>
  );
}

function AirBubbles({ x }: { x: number }) {
  return (
    <g className="no-touch">
      {BUBBLE_OFFSETS.map((offset, index) => (
        <At key={offset} x={x + offset} y={TANK.bottom - 50}>
          <g className="rise" style={{ animationDelay: `${index * 0.15}s` }}>
            <circle r={12 + (index % 3) * 5} fill="#e8f8ffcc" stroke={colors.waterDeep} strokeWidth={3} />
          </g>
        </At>
      ))}
    </g>
  );
}

interface HelperPoolProps {
  awakeCount: number;
  canGobble: boolean;
  onGobble: (eatenCount: number) => void;
}

/**
 * Tiny helpers (the microbes that clean water) sleep until the pump brings them air.
 * Then the child drags them around the pool to gobble up the dirty bits.
 */
export function HelperPool({ awakeCount, canGobble, onGobble }: HelperPoolProps) {
  const { playEffect } = useAppState();
  const [positions, setPositions] = useState<readonly Point[]>(HELPERS.map((helper) => helper.awakeAt));
  const [eaten, setEaten] = useState<readonly number[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  // Refs, because pointer moves can arrive before React re-renders.
  const draggedRef = useRef<number | null>(null);
  const eatenRef = useRef<readonly number[]>([]);

  const gobbleNear = (point: Point) => {
    const nearby = DIRT_SPECKS.flatMap((speck, index) =>
      !eatenRef.current.includes(index) && distanceBetween(speck, point) <= GOBBLE_RADIUS ? [index] : [],
    );
    if (nearby.length === 0) return;
    eatenRef.current = [...eatenRef.current, ...nearby];
    setEaten(eatenRef.current);
    playEffect('chomp');
    onGobble(eatenRef.current.length);
  };

  const moveDragged = (finger: Point) => {
    const index = draggedRef.current;
    if (index === null) return;
    const spot = clampToWater(finger);
    setPositions((current) => current.map((position, helperIndex) => (helperIndex === index ? spot : position)));
    gobbleNear(spot);
  };

  const dragProps = useDrag({
    onDragStart: (finger) => {
      const awake = positions.slice(0, awakeCount);
      const nearest = awake.reduce<number | null>((best, position, index) => {
        if (distanceBetween(position, finger) > PICK_RADIUS) return best;
        if (best === null) return index;
        return distanceBetween(position, finger) < distanceBetween(awake[best], finger) ? index : best;
      }, null);
      draggedRef.current = nearest;
      setDraggedIndex(nearest);
      if (nearest !== null) playEffect('tap');
    },
    onDragMove: moveDragged,
    onDragEnd: () => {
      draggedRef.current = null;
      setDraggedIndex(null);
    },
  });

  return (
    <g>
      {DIRT_SPECKS.map((speck, index) => {
        const isEaten = eaten.includes(index);
        return (
          <At key={index} x={speck.x} y={speck.y}>
            <g
              className="smooth no-touch"
              style={{
                opacity: isEaten ? 0 : 1,
                transform: `scale(${isEaten ? 0.2 : 1})`,
                transformBox: 'fill-box',
                transformOrigin: 'center',
              }}
            >
              <g className="bob" style={{ animationDelay: `${index * 0.3}s` }}>
                <DirtSpeck />
              </g>
            </g>
          </At>
        );
      })}

      {HELPERS.map((helper, index) => (index < awakeCount ? <AirBubbles key={index} x={helper.asleepAt.x} /> : null))}

      {HELPERS.map((helper, index) => {
        const isAwake = index < awakeCount;
        const spot = isAwake ? positions[index] : helper.asleepAt;
        const isDragged = draggedIndex === index;
        return (
          <Mover key={helper.color} x={spot.x} y={spot.y} scale={HELPER_SCALE} durationMs={isDragged ? 0 : 1200}>
            <g className={canGobble && !isDragged ? 'breathe no-touch' : 'no-touch'}>
              <g className={isAwake && !canGobble ? 'bob' : undefined} style={{ animationDelay: `${index * 0.4}s` }}>
                <TinyHelper color={helper.color} mood={isAwake ? 'awake' : 'sleepy'} />
              </g>
            </g>
          </Mover>
        );
      })}

      {canGobble && (
        <rect
          x={TANK.left}
          y={TANK.top}
          width={TANK.right - TANK.left}
          height={TANK.bottom - TANK.top}
          fill="transparent"
          {...dragProps}
        />
      )}
    </g>
  );
}
