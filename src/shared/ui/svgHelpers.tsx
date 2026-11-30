import type { ReactNode } from 'react';

interface AtProps {
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  children: ReactNode;
}

/**
 * Positions children. Animations go on an inner element, because a CSS animation
 * on the same <g> would replace this transform attribute.
 */
export function At({ x, y, scale = 1, rotate = 0, children }: AtProps) {
  return <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>{children}</g>;
}

interface TapTargetProps {
  onTap: () => void;
  /** Active targets gently "breathe" so the child always knows what to touch next. */
  isActive: boolean;
  children: ReactNode;
}

export function TapTarget({ onTap, isActive, children }: TapTargetProps) {
  return (
    <g
      className={isActive ? 'tap-target breathe' : 'tap-target'}
      onPointerDown={isActive ? onTap : undefined}
      style={{ pointerEvents: isActive ? 'auto' : 'none' }}
    >
      {children}
    </g>
  );
}
