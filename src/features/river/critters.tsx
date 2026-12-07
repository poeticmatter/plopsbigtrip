import { colors, OUTLINE_WIDTH } from '../../shared/theme';
import { Fish } from '../../shared/ui/GameArt';

export const CRITTER_KINDS = ['orangeFish', 'purpleFish', 'duck', 'frog'] as const;

export type CritterKind = (typeof CRITTER_KINDS)[number];

/** Said when the child finds a pair, so each match feels like meeting someone. */
export const PAIR_LINES: Record<CritterKind, string> = {
  orangeFish: 'Two orange fish! They swim in clean water.',
  purpleFish: 'Two purple fish! Splish, splash!',
  duck: 'Two ducks! Quack, quack!',
  frog: 'Two frogs! Ribbit!',
};

const stroke = {
  stroke: colors.ink,
  strokeWidth: OUTLINE_WIDTH,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
};

function Duck() {
  return (
    <g>
      <path d="M -80 0 Q -80 50 0 50 Q 80 50 80 0 Q 40 10 0 0 Z" fill={colors.yellow} {...stroke} />
      <circle cx={40} cy={-34} r={36} fill={colors.yellow} {...stroke} />
      <path d="M 72 -32 L 104 -24 L 72 -16 Z" fill={colors.orange} {...stroke} strokeWidth={4} />
      <circle cx={50} cy={-42} r={7} fill={colors.ink} />
      <path d="M -40 10 Q -10 30 20 12" fill="none" {...stroke} strokeWidth={4} />
    </g>
  );
}

function Frog() {
  return (
    <g>
      <ellipse cy={30} rx={100} ry={26} fill={colors.grassDark} {...stroke} />
      <ellipse cy={0} rx={62} ry={40} fill={colors.green} {...stroke} />
      <circle cx={-30} cy={-38} r={20} fill={colors.green} {...stroke} />
      <circle cx={30} cy={-38} r={20} fill={colors.green} {...stroke} />
      <circle cx={-30} cy={-38} r={8} fill={colors.ink} />
      <circle cx={30} cy={-38} r={8} fill={colors.ink} />
      <path d="M -28 4 Q 0 24 28 4" fill="none" {...stroke} strokeWidth={5} />
      <ellipse cx={-38} cy={-8} rx={10} ry={6} fill={colors.cheek} opacity={0.8} />
      <ellipse cx={38} cy={-8} rx={10} ry={6} fill={colors.cheek} opacity={0.8} />
    </g>
  );
}

/** River animals that appear once the water is clean. Drawn around (0, 0). */
export function Critter({ kind }: { kind: CritterKind }) {
  switch (kind) {
    case 'orangeFish':
      return <Fish />;
    case 'purpleFish':
      return <Fish color={colors.purple} />;
    case 'duck':
      return <Duck />;
    case 'frog':
      return <Frog />;
  }
}
