import { useRef } from 'react';
import type { Point } from '../../shared/motion';
import { distanceBetween, useDrag, type DragProps } from '../../shared/useDrag';

/** Rubbing back and forth: every `distancePerScrub` of finger travel counts as one scrub. */
export function useRubbing(distancePerScrub: number, onScrub: () => void): DragProps {
  const lastPoint = useRef<Point | null>(null);
  const travelled = useRef(0);

  return useDrag({
    onDragStart: (point) => {
      lastPoint.current = point;
    },
    onDragMove: (point) => {
      if (lastPoint.current !== null) travelled.current += distanceBetween(lastPoint.current, point);
      lastPoint.current = point;
      if (travelled.current < distancePerScrub) return;
      travelled.current = 0;
      onScrub();
    },
    onDragEnd: () => {
      lastPoint.current = null;
    },
  });
}
