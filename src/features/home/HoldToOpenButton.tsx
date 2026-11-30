import { useRef, useState } from 'react';
import { GearIcon } from '../../shared/ui/Icons';

/** Long enough that a child tapping around won't open grown-up settings by accident. */
const HOLD_DURATION_MS = 2500;

export function HoldToOpenButton({ onOpen }: { onOpen: () => void }) {
  const timerId = useRef<number | null>(null);
  const [isHolding, setIsHolding] = useState(false);

  const startHold = () => {
    setIsHolding(true);
    timerId.current = window.setTimeout(() => {
      setIsHolding(false);
      onOpen();
    }, HOLD_DURATION_MS);
  };

  const cancelHold = () => {
    if (timerId.current !== null) window.clearTimeout(timerId.current);
    timerId.current = null;
    setIsHolding(false);
  };

  return (
    <button
      className="round-button hold-button"
      style={{ top: 'auto', bottom: 24, right: 24 }}
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onContextMenu={(event) => event.preventDefault()}
      aria-label="Grown-ups: press and hold"
    >
      <GearIcon />
      {isHolding && <span className="hold-ring" style={{ animationDuration: `${HOLD_DURATION_MS}ms` }} />}
    </button>
  );
}
