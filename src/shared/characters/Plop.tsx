import { colors, OUTLINE_WIDTH } from '../theme';

export type PlopMood = 'happy' | 'excited' | 'sleepy';
export type PlopAccessory = 'none' | 'bow' | 'cap' | 'glasses';

interface PlopProps {
  mood?: PlopMood;
  accessory?: PlopAccessory;
  /** After the cleaning plant, Plop becomes plant food and grows a sprout. */
  hasSprout?: boolean;
}

const stroke = { stroke: colors.ink, strokeWidth: OUTLINE_WIDTH, strokeLinejoin: 'round' as const };

function Eyes({ mood }: { mood: PlopMood }) {
  if (mood === 'sleepy') {
    return (
      <g fill="none" stroke={colors.ink} strokeWidth={6} strokeLinecap="round">
        <path d="M -48 2 Q -34 14 -20 2" />
        <path d="M 20 2 Q 34 14 48 2" />
      </g>
    );
  }
  return (
    <g>
      {[-34, 34].map((eyeX) => (
        <g key={eyeX}>
          <ellipse cx={eyeX} cy={0} rx={16} ry={19} fill={colors.white} {...stroke} strokeWidth={4} />
          <circle cx={eyeX + 2} cy={3} r={10} fill={colors.ink} />
          <circle cx={eyeX + 6} cy={-2} r={4} fill={colors.white} />
        </g>
      ))}
    </g>
  );
}

function Mouth({ mood }: { mood: PlopMood }) {
  if (mood === 'excited') {
    return (
      <g>
        <path d="M -22 36 Q 0 72 22 36 Z" fill={colors.ink} {...stroke} strokeWidth={4} />
        <path d="M -10 54 Q 0 46 10 54 Q 0 64 -10 54" fill={colors.pink} />
      </g>
    );
  }
  return <path d="M -20 38 Q 0 58 20 38" fill="none" stroke={colors.ink} strokeWidth={6} strokeLinecap="round" />;
}

function Accessory({ accessory }: { accessory: PlopAccessory }) {
  switch (accessory) {
    case 'none':
      return null;
    case 'bow':
      return (
        <g transform="translate(30 -78) rotate(15)">
          <path
            d="M 0 0 L -30 -18 L -30 18 Z M 0 0 L 30 -18 L 30 18 Z"
            fill={colors.pink}
            {...stroke}
            strokeWidth={4}
          />
          <circle r={9} fill={colors.pink} {...stroke} strokeWidth={4} />
        </g>
      );
    case 'cap':
      return (
        <g transform="translate(0 -80)">
          <path d="M -46 0 A 46 40 0 0 1 46 0 Z" fill={colors.shirt} {...stroke} strokeWidth={4} />
          <path d="M 30 -2 L 80 4 Q 84 -6 46 -10" fill={colors.shirt} {...stroke} strokeWidth={4} />
        </g>
      );
    case 'glasses':
      return (
        <g fill="none" stroke={colors.ink} strokeWidth={5}>
          <circle cx={-34} cy={0} r={24} />
          <circle cx={34} cy={0} r={24} />
          <path d="M -10 0 L 10 0" />
        </g>
      );
  }
}

function Sprout() {
  return (
    <g transform="translate(6 -112)">
      <path d="M 0 30 Q -4 10 0 -6" fill="none" stroke={colors.grassDark} strokeWidth={8} strokeLinecap="round" />
      <path d="M 0 -4 Q -40 -30 -50 0 Q -20 10 0 -4" fill={colors.green} {...stroke} strokeWidth={4} />
      <path d="M 0 -4 Q 36 -36 50 -6 Q 24 8 0 -4" fill={colors.green} {...stroke} strokeWidth={4} />
    </g>
  );
}

/**
 * Plop, the friendly poop who travels from the tummy to the river.
 * Drawn around (0, 0), about 200 wide; the bottom edge sits at y = 90.
 */
export function Plop({ mood = 'happy', accessory = 'none', hasSprout = false }: PlopProps) {
  return (
    <g>
      {hasSprout && <Sprout />}
      <rect x={-100} y={20} width={200} height={70} rx={35} fill={colors.plop} {...stroke} />
      <rect x={-76} y={-38} width={152} height={68} rx={34} fill={colors.plop} {...stroke} />
      <rect x={-48} y={-88} width={96} height={60} rx={30} fill={colors.plop} {...stroke} />
      <path
        d="M -8 -84 Q 6 -124 38 -110"
        fill="none"
        stroke={colors.ink}
        strokeWidth={OUTLINE_WIDTH}
        strokeLinecap="round"
      />
      <path
        d="M -8 -84 Q 6 -124 38 -110"
        fill="none"
        stroke={colors.plop}
        strokeWidth={OUTLINE_WIDTH - 2}
        strokeLinecap="round"
      />
      <ellipse cx={-62} cy={36} rx={18} ry={7} fill={colors.plopLight} />
      <ellipse cx={-44} cy={-24} rx={16} ry={6} fill={colors.plopLight} />
      <ellipse cx={-22} cy={-74} rx={12} ry={5} fill={colors.plopLight} />
      <ellipse cx={-62} cy={44} rx={15} ry={9} fill={colors.cheek} opacity={0.8} />
      <ellipse cx={62} cy={44} rx={15} ry={9} fill={colors.cheek} opacity={0.8} />
      <Eyes mood={mood} />
      <Mouth mood={mood} />
      <Accessory accessory={accessory} />
    </g>
  );
}
