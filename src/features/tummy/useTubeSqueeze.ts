import { useCallback, useRef, useState } from 'react';
import type { Point } from '../../shared/motion';
import { followFinger, samplePath } from './tubeFollow';

const SAMPLE_SPACING = 4;
const FOLLOW_OPTIONS = { lookAheadSamples: 16, catchRadius: 70 };

export interface SqueezeMove {
  fromIndex: number;
  toIndex: number;
}

/** Tracks a lump of food being dragged along a tube, one sample point at a time. */
export function useTubeSqueeze() {
  const [samples, setSamples] = useState<readonly Point[]>([]);
  const [lumpIndex, setLumpIndex] = useState(0);
  // Pointer moves can arrive faster than React re-renders; the ref always holds the latest index.
  const lumpIndexRef = useRef(0);

  const moveLumpTo = useCallback((index: number) => {
    lumpIndexRef.current = index;
    setLumpIndex(index);
  }, []);

  const load = useCallback(
    (path: SVGPathElement) => {
      setSamples(samplePath(path, SAMPLE_SPACING));
      moveLumpTo(0);
    },
    [moveLumpTo],
  );

  const pull = (finger: Point): SqueezeMove => {
    const fromIndex = lumpIndexRef.current;
    const toIndex = followFinger(samples, fromIndex, finger, FOLLOW_OPTIONS);
    if (toIndex !== fromIndex) moveLumpTo(toIndex);
    return { fromIndex, toIndex };
  };

  const lastIndex = Math.max(0, samples.length - 1);
  return {
    samples,
    lumpIndex,
    lastIndex,
    /** 0 at the stomach, 1 at the end of the tube. */
    progress: lastIndex === 0 ? 0 : lumpIndex / lastIndex,
    load,
    pull,
    reset: () => moveLumpTo(0),
  };
}
