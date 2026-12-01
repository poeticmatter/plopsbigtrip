import { colors, OUTLINE_WIDTH } from '../../shared/theme';

export type StrayItemKind = 'sock' | 'toy' | 'wipe';

export const STRAY_ITEMS: readonly StrayItemKind[] = ['sock', 'toy', 'wipe'];

const stroke = {
  stroke: colors.ink,
  strokeWidth: OUTLINE_WIDTH,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
};

function Sock() {
  return (
    <g>
      <path
        d="M -20 -50 L 20 -50 L 20 10 Q 20 40 -10 40 L -40 40 Q -60 40 -60 22 Q -60 8 -40 6 L -20 6 Z"
        fill={colors.pink}
        {...stroke}
      />
      <path d="M -20 -36 L 20 -36" {...stroke} strokeWidth={5} />
    </g>
  );
}

function Toy() {
  return (
    <g>
      <rect x={-50} y={-20} width={100} height={36} rx={14} fill={colors.orange} {...stroke} />
      <path d="M -26 -20 L -16 -42 L 20 -42 L 30 -20" fill="#d8f1ff" {...stroke} />
      <circle cx={-26} cy={20} r={14} fill={colors.ink} />
      <circle cx={26} cy={20} r={14} fill={colors.ink} />
    </g>
  );
}

function Wipe() {
  return (
    <g transform="rotate(-10)">
      <rect x={-46} y={-36} width={92} height={72} rx={10} fill={colors.white} {...stroke} />
      <path
        d="M -30 -14 Q -15 -22 0 -14 T 30 -14 M -30 10 Q -15 2 0 10 T 30 10"
        fill="none"
        stroke={colors.tileLine}
        strokeWidth={5}
      />
    </g>
  );
}

/** Things that should never be flushed; the child lifts them out at the cleaning plant. Drawn around (0, 0). */
export function StrayItem({ kind }: { kind: StrayItemKind }) {
  switch (kind) {
    case 'sock':
      return <Sock />;
    case 'toy':
      return <Toy />;
    case 'wipe':
      return <Wipe />;
  }
}
