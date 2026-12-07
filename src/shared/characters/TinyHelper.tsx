import { colors, OUTLINE_WIDTH } from '../theme';

export type HelperMood = 'awake' | 'sleepy';

interface TinyHelperProps {
  color: string;
  mood?: HelperMood;
}

function Eyes({ mood }: { mood: HelperMood }) {
  if (mood === 'sleepy') {
    return (
      <g fill="none" stroke={colors.ink} strokeWidth={4} strokeLinecap="round">
        <path d="M -20 -6 Q -13 0 -6 -6" />
        <path d="M 6 -6 Q 13 0 20 -6" />
      </g>
    );
  }
  return (
    <g>
      <circle cx={-13} cy={-6} r={7} fill={colors.ink} />
      <circle cx={13} cy={-6} r={7} fill={colors.ink} />
      <circle cx={-11} cy={-9} r={2.5} fill={colors.white} />
      <circle cx={15} cy={-9} r={2.5} fill={colors.white} />
    </g>
  );
}

/** The friendly microbes of the cleaning plant, drawn around (0, 0), about 90 wide. */
export function TinyHelper({ color, mood = 'awake' }: TinyHelperProps) {
  return (
    <g>
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <circle
          key={angle}
          cx={Math.cos((angle * Math.PI) / 180) * 40}
          cy={Math.sin((angle * Math.PI) / 180) * 40}
          r={10}
          fill={color}
          stroke={colors.ink}
          strokeWidth={4}
        />
      ))}
      <circle r={40} fill={color} stroke={colors.ink} strokeWidth={OUTLINE_WIDTH} />
      <Eyes mood={mood} />
      <path d="M -10 10 Q 0 20 10 10" fill="none" stroke={colors.ink} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
}
