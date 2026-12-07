import type { Point } from '../../shared/motion';
import { distanceBetween } from '../../shared/useDrag';

export interface FollowOptions {
  /** How many samples ahead of the lump the finger can pull it in one move. Stops it hopping to the next loop. */
  lookAheadSamples: number;
  /** A finger further than this from the tube is ignored. */
  catchRadius: number;
}

/**
 * Moves the lump forward along the tube towards the finger. It never goes backwards: the tube only squeezes one way.
 * Returns the new sample index.
 */
export function followFinger(
  samples: readonly Point[],
  currentIndex: number,
  finger: Point,
  options: FollowOptions,
): number {
  const lastIndex = Math.min(samples.length - 1, currentIndex + options.lookAheadSamples);
  let bestIndex = currentIndex;
  let bestDistance = Infinity;
  for (let index = currentIndex; index <= lastIndex; index++) {
    const distance = distanceBetween(samples[index], finger);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  }
  return bestDistance <= options.catchRadius ? bestIndex : currentIndex;
}

/** Evenly spaced points along an SVG path, so the lump can be dragged smoothly. */
export function samplePath(path: SVGPathElement, spacing: number): Point[] {
  const length = path.getTotalLength();
  const count = Math.ceil(length / spacing) + 1;
  return Array.from({ length: count }, (_, index) => {
    const { x, y } = path.getPointAtLength(Math.min(length, index * spacing));
    return { x, y };
  });
}
