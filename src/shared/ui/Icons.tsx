import { colors } from '../theme';

const line = {
  fill: 'none',
  stroke: colors.ink,
  strokeWidth: 7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export function HomeIcon() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M 18 48 L 50 20 L 82 48 L 82 84 L 18 84 Z" {...line} fill={colors.yellow} />
      <rect x={40} y={58} width={20} height={26} {...line} fill={colors.orange} strokeWidth={6} />
    </svg>
  );
}

export function SpeakerIcon() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M 16 40 L 34 40 L 54 22 L 54 78 L 34 60 L 16 60 Z" {...line} fill={colors.shirt} />
      <path d="M 66 36 Q 76 50 66 64" {...line} />
      <path d="M 76 26 Q 92 50 76 74" {...line} />
    </svg>
  );
}

export function AgainIcon() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M 76 50 A 26 26 0 1 1 64 28" {...line} strokeWidth={9} />
      <path d="M 52 16 L 70 26 L 58 42" {...line} strokeWidth={9} />
    </svg>
  );
}

export function NextIcon() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M 24 50 L 74 50 M 52 26 L 76 50 L 52 74" {...line} strokeWidth={10} />
    </svg>
  );
}

export function GearIcon() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx={50} cy={50} r={22} {...line} fill={colors.tileLine} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <rect
          key={angle}
          x={44}
          y={14}
          width={12}
          height={14}
          rx={3}
          fill={colors.ink}
          transform={`rotate(${angle} 50 50)`}
        />
      ))}
      <circle cx={50} cy={50} r={8} fill={colors.ink} />
    </svg>
  );
}
