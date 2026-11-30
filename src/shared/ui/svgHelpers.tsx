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
  isActive: boolean;
  /** Highlighted targets gently "breathe" so the child knows what to touch next. Defaults to isActive. */
  isHighlighted?: boolean;
  children: ReactNode;
}

export function TapTarget({ onTap, isActive, isHighlighted = isActive, children }: TapTargetProps) {
  return (
    <g
      className={isActive && isHighlighted ? 'tap-target breathe' : 'tap-target'}
      onPointerDown={isActive ? onTap : undefined}
      style={{ pointerEvents: isActive ? 'auto' : 'none' }}
    >
      {children}
    </g>
  );
}
