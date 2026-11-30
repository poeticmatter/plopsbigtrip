import type { GameId } from '../../app/games';
import { TinyHelper } from '../characters/TinyHelper';
import { colors, OUTLINE_WIDTH } from '../theme';

const stroke = {
  stroke: colors.ink,
  strokeWidth: OUTLINE_WIDTH,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
};

export function Apple() {
  return (
    <g>
      <path d="M 0 -40 Q -4 -60 6 -70" fill="none" {...stroke} />
      <path d="M 4 -56 Q 30 -80 44 -56 Q 24 -44 4 -56" fill={colors.green} {...stroke} strokeWidth={4} />
      <path
        d="M 0 -36 C -30 -56 -66 -36 -62 4 C -58 44 -26 64 0 52 C 26 64 58 44 62 4 C 66 -36 30 -56 0 -36 Z"
        fill="#ff7b7b"
        {...stroke}
      />
      <ellipse cx={-34} cy={-14} rx={10} ry={16} fill="#ffc2c2" />
    </g>
  );
}

/** Side view of a toilet facing left. Pass a thinner outline when drawing it scaled up. */
export function ToiletSide({ outlineWidth = OUTLINE_WIDTH }: { outlineWidth?: number }) {
  const outline = { ...stroke, strokeWidth: outlineWidth };
  return (
    <g>
      <rect x={20} y={-70} width={42} height={80} rx={10} fill={colors.white} {...outline} />
      <path
        d="M -62 -6 L 40 -6 Q 46 40 10 52 L 14 70 L -30 70 L -26 52 Q -58 40 -62 -6 Z"
        fill={colors.white}
        {...outline}
      />
      <rect x={-68} y={-16} width={112} height={14} rx={7} fill={colors.tileLine} {...outline} />
    </g>
  );
}

export function PipeElbow() {
  return (
    <g>
      <path
        d="M -40 -70 L -40 20 Q -40 40 -20 40 L 70 40"
        fill="none"
        stroke={colors.ink}
        strokeWidth={50}
        strokeLinecap="round"
      />
      <path
        d="M -40 -70 L -40 20 Q -40 40 -20 40 L 70 40"
        fill="none"
        stroke={colors.pipe}
        strokeWidth={38}
        strokeLinecap="round"
      />
      <circle cx={10} cy={40} r={14} fill={colors.plop} {...stroke} strokeWidth={4} />
    </g>
  );
}

export function Fish({ color = colors.orange }: { color?: string }) {
  return (
    <g>
      <path d="M 40 0 L 76 -28 L 76 28 Z" fill={color} {...stroke} />
      <ellipse rx={56} ry={36} fill={color} {...stroke} />
      <circle cx={-26} cy={-8} r={9} fill={colors.ink} />
      <circle cx={-23} cy={-11} r={3} fill={colors.white} />
      <path d="M -40 14 Q -32 20 -24 14" fill="none" {...stroke} strokeWidth={4} />
      <path d="M 0 -20 Q 12 0 0 20" fill="none" {...stroke} strokeWidth={4} />
    </g>
  );
}

/** One picture per mini game, drawn around (0, 0) within about 160 x 160. Used for map stops and stickers. */
export function GameArt({ gameId }: { gameId: GameId }) {
  switch (gameId) {
    case 'tummy':
      return <Apple />;
    case 'toilet':
      return <ToiletSide />;
    case 'pipes':
      return <PipeElbow />;
    case 'plant':
      return (
        <g transform="scale(1.3)">
          <TinyHelper color={colors.purple} />
        </g>
      );
    case 'river':
      return <Fish />;
  }
}
