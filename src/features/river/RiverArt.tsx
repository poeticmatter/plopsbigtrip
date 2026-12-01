import { colors, OUTLINE_WIDTH } from '../../shared/theme';

const stroke = {
  stroke: colors.ink,
  strokeWidth: OUTLINE_WIDTH,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
};

export const VALVE_POSITION = { x: 150, y: 380 };
export const FLOWER_BED = { x: 1250, y: 500 };

const RIVER_TOP = 'M 0 590 Q 200 560 400 590 T 800 590 T 1200 590 T 1600 590';

export function Landscape({ riverColor }: { riverColor: string }) {
  return (
    <g>
      <ellipse cx={300} cy={420} rx={500} ry={120} fill={colors.grassDark} opacity={0.5} />
      <ellipse cx={1300} cy={420} rx={600} ry={140} fill={colors.grassDark} opacity={0.5} />
      <rect y={400} width={1600} height={200} fill={colors.grass} />
      <path d={`${RIVER_TOP} L 1600 870 L 0 870 Z`} fill={riverColor} style={{ transition: 'fill 1.5s ease' }} />
      <path d={RIVER_TOP} fill="none" stroke={colors.ink} strokeWidth={5} />
      <path
        d="M 0 860 Q 400 890 800 860 T 1600 860 L 1600 1000 L 0 1000 Z"
        fill={colors.grass}
        stroke={colors.ink}
        strokeWidth={5}
      />
    </g>
  );
}

export function OutflowPipe({ isOpen }: { isOpen: boolean }) {
  return (
    <g>
      <path d="M -20 480 L 230 480" stroke={colors.ink} strokeWidth={76} />
      <path d="M -20 480 L 230 480" stroke={colors.pipe} strokeWidth={62} />
      <rect x={222} y={436} width={30} height={88} rx={8} fill={colors.pipeDark} {...stroke} strokeWidth={5} />
      <path d={`M ${VALVE_POSITION.x} 444 L ${VALVE_POSITION.x} ${VALVE_POSITION.y}`} {...stroke} strokeWidth={14} />
      {isOpen && (
        <g className="fade-in">
          <path
            d="M 250 470 Q 330 480 330 620"
            fill="none"
            stroke={colors.water}
            strokeWidth={50}
            strokeLinecap="round"
          />
          <path
            d="M 262 462 Q 318 470 322 560"
            fill="none"
            stroke={colors.white}
            strokeWidth={8}
            strokeLinecap="round"
            opacity={0.8}
          />
        </g>
      )}
    </g>
  );
}

/** The wheel the child turns to let clean water out. Drawn around (0, 0). */
export function ValveWheel({ isOpen }: { isOpen: boolean }) {
  return (
    <g style={{ transform: `rotate(${isOpen ? 360 : 0}deg)`, transition: 'transform 1.4s ease-in-out' }}>
      <circle r={58} fill="none" stroke={colors.ink} strokeWidth={26} />
      <circle r={58} fill="none" stroke={colors.orange} strokeWidth={14} />
      <path d="M -58 0 L 58 0 M 0 -58 L 0 58" {...stroke} strokeWidth={12} />
      <circle r={16} fill={colors.orange} {...stroke} strokeWidth={5} />
    </g>
  );
}

export function Ripple() {
  return (
    <g fill="none" stroke={colors.white} strokeWidth={7} strokeLinecap="round">
      <ellipse rx={80} ry={24} />
      <ellipse rx={44} ry={12} />
    </g>
  );
}

export function FlowerBed() {
  return <ellipse cx={FLOWER_BED.x} cy={FLOWER_BED.y + 30} rx={210} ry={44} fill="#8a5a3b" {...stroke} />;
}

export function Flower({ petalColor }: { petalColor: string }) {
  return (
    <g>
      <path d="M 0 0 L 0 -90" stroke={colors.grassDark} strokeWidth={10} strokeLinecap="round" />
      <path d="M 0 -40 Q 30 -60 40 -40 Q 20 -26 0 -40" fill={colors.green} {...stroke} strokeWidth={4} />
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse
          key={angle}
          cx={0}
          cy={-24}
          rx={16}
          ry={24}
          fill={petalColor}
          {...stroke}
          strokeWidth={4}
          transform={`translate(0 -100) rotate(${angle})`}
        />
      ))}
      <circle cy={-100} r={16} fill={colors.yellow} {...stroke} strokeWidth={4} />
    </g>
  );
}
