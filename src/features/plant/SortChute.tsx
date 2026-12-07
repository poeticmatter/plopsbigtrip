import { useRef, useState } from 'react';
import { useAppState } from '../../app/AppState';
import { Mover, type Point } from '../../shared/motion';
import { distanceBetween, useDrag } from '../../shared/useDrag';
import { useLater } from '../../shared/useLater';
import { BIN_POSITION, PIPE_INLET } from './PlantArt';
import { correctTarget, SORT_QUEUE, SortItem, TRY_AGAIN_LINES, type SortTarget } from './sortItems';

const WAITING_SPOT = { x: 330, y: 735 };
const DROP_RADIUS = 150;
const INTO_TANK = { x: 820, y: 740 };
const NEXT_ITEM_MS = 1100;

type ItemMotion = { kind: 'waiting' } | { kind: 'dragging'; at: Point } | { kind: 'leaving'; to: SortTarget };

interface SortChuteProps {
  isActive: boolean;
  /** A gentle hint after a wrong choice; null clears it once the item is sorted. */
  onHint: (line: string | null) => void;
  onAllSorted: () => void;
}

function dropTargetAt(point: Point): SortTarget | null {
  if (distanceBetween(point, BIN_POSITION) <= DROP_RADIUS) return 'bin';
  if (distanceBetween(point, PIPE_INLET) <= DROP_RADIUS) return 'pipe';
  return null;
}

/**
 * Things float down the channel one at a time. The child drags each one into the bin,
 * or into the pipe if it is allowed in the toilet. A wrong choice just floats back.
 */
export function SortChute({ isActive, onHint, onAllSorted }: SortChuteProps) {
  const { playEffect } = useAppState();
  const later = useLater();
  const [queueIndex, setQueueIndex] = useState(0);
  const [motion, setMotion] = useState<ItemMotion>({ kind: 'waiting' });
  // Keeps the item under the finger where it was grabbed; a ref because moves can arrive before a re-render.
  const grabOffset = useRef<Point>({ x: 0, y: 0 });

  const item = SORT_QUEUE[queueIndex];
  const canDrag = isActive && motion.kind !== 'leaving';

  const itemPointFor = (finger: Point): Point => ({
    x: finger.x + grabOffset.current.x,
    y: finger.y + grabOffset.current.y,
  });

  const sendItem = (target: SortTarget) => {
    setMotion({ kind: 'leaving', to: target });
    playEffect(target === 'bin' ? 'pop' : 'splash');
    later(() => {
      const nextIndex = queueIndex + 1;
      setMotion({ kind: 'waiting' });
      setQueueIndex(nextIndex);
      if (nextIndex >= SORT_QUEUE.length) onAllSorted();
    }, NEXT_ITEM_MS);
  };

  const drop = (finger: Point) => {
    const target = dropTargetAt(itemPointFor(finger));
    if (target === null) {
      setMotion({ kind: 'waiting' });
      return;
    }
    if (target === correctTarget(item)) {
      onHint(null);
      sendItem(target);
      return;
    }
    playEffect('tap');
    setMotion({ kind: 'waiting' });
    onHint(TRY_AGAIN_LINES[item]);
  };

  const dragProps = useDrag({
    onDragStart: (finger) => {
      grabOffset.current = { x: WAITING_SPOT.x - finger.x, y: WAITING_SPOT.y - finger.y };
      setMotion({ kind: 'dragging', at: WAITING_SPOT });
      playEffect('tap');
    },
    onDragMove: (finger) => setMotion({ kind: 'dragging', at: itemPointFor(finger) }),
    onDragEnd: drop,
  });

  if (item === undefined) return null;

  const spot =
    motion.kind === 'dragging'
      ? motion.at
      : motion.kind === 'leaving'
        ? motion.to === 'bin'
          ? { x: BIN_POSITION.x, y: BIN_POSITION.y - 30 }
          : INTO_TANK
        : WAITING_SPOT;
  const isLeaving = motion.kind === 'leaving';

  return (
    <g key={item} className="float-in">
      <g className="smooth" style={{ opacity: isLeaving ? 0 : 1, transitionDelay: isLeaving ? '0.5s' : '0s' }}>
        <Mover x={spot.x} y={spot.y} scale={isLeaving ? 0.5 : 1} durationMs={motion.kind === 'dragging' ? 0 : 700}>
          <g
            className={canDrag && motion.kind === 'waiting' ? 'tap-target breathe' : 'tap-target'}
            style={{ pointerEvents: canDrag ? 'auto' : 'none' }}
            {...dragProps}
          >
            <circle r={80} fill="transparent" />
            <SortItem kind={item} />
          </g>
        </Mover>
      </g>
    </g>
  );
}
