import { Apple } from '../../shared/ui/GameArt';
import { colors, OUTLINE_WIDTH } from '../../shared/theme';

export type FoodKind = 'apple' | 'banana' | 'carrot';

export const FOOD_KINDS: readonly FoodKind[] = ['apple', 'banana', 'carrot'];

const stroke = {
  stroke: colors.ink,
  strokeWidth: OUTLINE_WIDTH,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
};

function Banana() {
  return (
    <g>
      <path d="M -70 -30 Q -40 60 60 40 Q 80 30 70 20 Q -10 30 -50 -40 Z" fill={colors.yellow} {...stroke} />
      <path d="M -56 -42 L -66 -58" {...stroke} strokeWidth={10} />
      <path d="M -40 0 Q -10 26 40 28" fill="none" stroke="#e9b949" strokeWidth={5} strokeLinecap="round" />
    </g>
  );
}

function Carrot() {
  return (
    <g transform="rotate(-30)">
      <path d="M -26 -40 Q 0 -50 26 -40 L 4 76 Q 0 84 -4 76 Z" fill={colors.orange} {...stroke} />
      <path
        d="M -10 -44 Q -30 -86 -6 -80 Q 0 -96 10 -80 Q 34 -88 10 -44"
        fill={colors.green}
        {...stroke}
        strokeWidth={4}
      />
      <path d="M -14 -10 L 2 -10 M -8 20 L 6 20" {...stroke} strokeWidth={4} />
    </g>
  );
}

/** Food art drawn around (0, 0), about 140 across. */
export function Food({ kind }: { kind: FoodKind }) {
  switch (kind) {
    case 'apple':
      return <Apple />;
    case 'banana':
      return <Banana />;
    case 'carrot':
      return <Carrot />;
  }
}
