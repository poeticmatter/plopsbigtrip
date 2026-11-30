import { useCallback, useEffect, useRef } from 'react';

/** setTimeout that is cancelled automatically when the component unmounts. */
export function useLater(): (action: () => void, delayMs: number) => void {
  const timerIds = useRef<number[]>([]);

  useEffect(() => {
    const ids = timerIds.current;
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, []);

  return useCallback((action: () => void, delayMs: number) => {
    timerIds.current.push(window.setTimeout(action, delayMs));
  }, []);
}
