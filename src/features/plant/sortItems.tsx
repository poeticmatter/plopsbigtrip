import { colors, OUTLINE_WIDTH } from '../../shared/theme';

export type SortItemKind = 'sock' | 'paper' | 'toy' | 'wipe';

/** Always the same order, so the sorting game is predictable on replay. */
export const SORT_QUEUE: readonly SortItemKind[] = ['sock', 'paper', 'toy', 'wipe'];

export type SortTarget = 'bin' | 'pipe';

/** Only poop, pee and toilet paper go in the toilet; everything else belongs in the bin. */
export function correctTarget(kind: SortItemKind): SortTarget {
  return kind === 'paper' ? 'pipe' : 'bin';
}

/** A gentle nudge when the child picks the other target. The item just floats back to try again. */
export const TRY_AGAIN_LINES: Record<SortItemKind, string> = {
  sock: 'Socks do not go in the toilet. Try the bin!',
  paper: 'Toilet paper can go in the toilet. Try the pipe!',
  toy: 'Toys do not go in the toilet. Try the bin!',
  wipe: 'Wet wipes do not go in the toilet. Try the bin!',
};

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

function ToiletPaper() {
  return (
    <g transform="rotate(8)">
      <path d="M -44 -30 L 40 -36 L 46 30 L -40 36 Z" fill={colors.white} {...stroke} />
      <path d="M -2 -33 L 3 33" stroke={colors.tileLine} strokeWidth={5} strokeDasharray="8 8" />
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
      <rect x={-46} y={-36} width={92} height={72} rx={10} fill="#e3f1ff" {...stroke} />
      <path
        d="M -30 -14 Q -15 -22 0 -14 T 30 -14 M -30 10 Q -15 2 0 10 T 30 10"
        fill="none"
        stroke={colors.pipe}
        strokeWidth={5}
      />
    </g>
  );
}

/** Things that arrive at the cleaning plant from the toilets. Drawn around (0, 0). */
export function SortItem({ kind }: { kind: SortItemKind }) {
  switch (kind) {
    case 'sock':
      return <Sock />;
    case 'paper':
      return <ToiletPaper />;
    case 'toy':
      return <Toy />;
    case 'wipe':
      return <Wipe />;
  }
}
