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

/** Clean water pours out more strongly as the valve opens; `flow` runs from 0 (shut) to 1 (open). */
export function OutflowPipe({ flow }: { flow: number }) {
  return (
    <g>
      <path d="M -20 480 L 230 480" stroke={colors.ink} strokeWidth={76} />
      <path d="M -20 480 L 230 480" stroke={colors.pipe} strokeWidth={62} />
      <rect x={222} y={436} width={30} height={88} rx={8} fill={colors.pipeDark} {...stroke} strokeWidth={5} />
      <path d={`M ${VALVE_POSITION.x} 444 L ${VALVE_POSITION.x} ${VALVE_POSITION.y}`} {...stroke} strokeWidth={14} />
      {flow > 0 && (
        <g style={{ opacity: Math.min(1, flow * 2) }}>
          <path
            d="M 250 470 Q 330 480 330 620"
            fill="none"
            stroke={colors.water}
            strokeWidth={12 + 38 * flow}
            strokeLinecap="round"
          />
          <path
            d="M 262 462 Q 318 470 322 560"
            fill="none"
            stroke={colors.white}
            strokeWidth={8}
            strokeLinecap="round"
            opacity={0.8 * flow}
          />
        </g>
      )}
    </g>
  );
}

/** The wheel the child turns to let clean water out. Drawn around (0, 0). */
export function ValveWheel({ rotationDegrees }: { rotationDegrees: number }) {
  return (
    <g style={{ transform: `rotate(${rotationDegrees}deg)`, transition: 'transform 0.15s ease-out' }}>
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

/** A little mound of Plop's plant food with a seed in it. Drawn around (0, 0). */
export function Seed() {
  return (
    <g>
      <ellipse rx={30} ry={14} fill="#6e452c" {...stroke} strokeWidth={4} />
      <ellipse cy={-6} rx={9} ry={7} fill={colors.plopLight} {...stroke} strokeWidth={3} />
    </g>
  );
}

const POUR_TILT_DEGREES = -18;
/** Where the water comes out while the can is tilted, relative to the can's centre (the spout end, rotated). */
export const POURING_SPOUT_TIP = { x: -121, y: -9 };

/** Drawn around (0, 0), spout pointing left. */
export function WateringCan({ isPouring }: { isPouring: boolean }) {
  return (
    <g>
      <g style={{ transform: `rotate(${isPouring ? POUR_TILT_DEGREES : 0}deg)`, transition: 'transform 0.3s ease' }}>
        <path d="M -40 -10 L -112 -46" {...stroke} strokeWidth={22} />
        <path d="M -40 -10 L -112 -46" stroke={colors.green} strokeWidth={10} strokeLinecap="round" />
        <path d="M 30 -50 Q 80 -50 72 0 Q 66 30 44 30" fill="none" {...stroke} strokeWidth={16} />
        <path d="M 30 -50 Q 80 -50 72 0 Q 66 30 44 30" fill="none" stroke={colors.green} strokeWidth={6} />
        <rect x={-50} y={-44} width={100} height={88} rx={22} fill={colors.green} {...stroke} />
        <ellipse cx={-14} cy={-14} rx={12} ry={18} fill="#c4f0cc" />
      </g>
      {isPouring && (
        <g transform={`translate(${POURING_SPOUT_TIP.x} ${POURING_SPOUT_TIP.y + 10})`} className="no-touch">
          {[-12, 0, 12].map((dx, index) => (
            <g key={dx} transform={`translate(${dx} 0)`}>
              <g className="drip" style={{ animationDelay: `${index * 0.2}s` }}>
                <path d="M 0 0 Q 8 12 0 18 Q -8 12 0 0" fill={colors.water} stroke={colors.waterDeep} strokeWidth={3} />
              </g>
            </g>
          ))}
        </g>
      )}
    </g>
  );
}
