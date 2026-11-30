import type { ReactNode } from 'react';
import { colors } from '../theme';

/** A round sticker with a scalloped edge, drawn around (0, 0) with radius about 120. */
export function Sticker({ children, isEarned = true }: { children: ReactNode; isEarned?: boolean }) {
  const scallops = Array.from({ length: 16 }, (_, index) => (index * 360) / 16);
  return (
    <g opacity={isEarned ? 1 : 0.35}>
      {scallops.map((angle) => (
        <circle
          key={angle}
          cx={Math.cos((angle * Math.PI) / 180) * 104}
          cy={Math.sin((angle * Math.PI) / 180) * 104}
          r={20}
          fill={colors.yellow}
          stroke={colors.ink}
          strokeWidth={5}
        />
      ))}
      <circle r={106} fill={colors.yellow} />
      <circle r={92} fill={colors.cream} stroke={colors.ink} strokeWidth={5} />
      <g transform="scale(0.85)" style={isEarned ? undefined : { filter: 'grayscale(1)' }}>
        {children}
      </g>
    </g>
  );
}
