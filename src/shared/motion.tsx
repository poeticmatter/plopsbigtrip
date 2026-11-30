import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

export interface Point {
  x: number;
  y: number;
}

function easeInOut(progress: number): number {
  return progress < 0.5 ? 2 * progress * progress : 1 - (-2 * progress + 2) ** 2 / 2;
}

export interface PathTrip {
  path: SVGPathElement;
  /** Start and end as fractions (0..1) of the path length. */
  fromFraction: number;
  toFraction: number;
  durationMs: number;
  onArrive?: () => void;
}

/** Moves a point smoothly along an SVG path; used for food, Plop and water travelling through tubes. */
export function usePathTravel(start: Point) {
  const [point, setPoint] = useState(start);
  const frameId = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frameId.current), []);

  const travel = useCallback((trip: PathTrip) => {
    cancelAnimationFrame(frameId.current);
    const totalLength = trip.path.getTotalLength();
    const startTime = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / trip.durationMs);
      const fraction = trip.fromFraction + (trip.toFraction - trip.fromFraction) * easeInOut(progress);
      const { x, y } = trip.path.getPointAtLength(fraction * totalLength);
      setPoint({ x, y });
      if (progress < 1) {
        frameId.current = requestAnimationFrame(step);
      } else {
        trip.onArrive?.();
      }
    };
    frameId.current = requestAnimationFrame(step);
  }, []);

  return { point, setPoint, travel };
}

interface MoverProps {
  x: number;
  y: number;
  scale?: number;
  durationMs?: number;
  children: ReactNode;
}

/** Like At, but glides to new positions with a CSS transition. */
export function Mover({ x, y, scale = 1, durationMs = 700, children }: MoverProps) {
  return (
    <g
      style={{
        transform: `translate(${x}px, ${y}px) scale(${scale})`,
        transition: `transform ${durationMs}ms ease-in-out`,
      }}
    >
      {children}
    </g>
  );
}
