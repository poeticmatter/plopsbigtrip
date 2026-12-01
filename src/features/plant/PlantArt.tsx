import { colors, OUTLINE_WIDTH } from '../../shared/theme';

const stroke = {
  stroke: colors.ink,
  strokeWidth: OUTLINE_WIDTH,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
};

export const BIN_POSITION = { x: 330, y: 470 };
export const TANK = { left: 720, right: 1420, top: 360, bottom: 880, waterTop: 460 };
export const PUMP_POSITION = { x: 1510, y: 780 };

export function Ground() {
  return (
    <g>
      <rect y={560} width={1600} height={440} fill={colors.grass} />
      <rect y={880} width={1600} height={120} fill={colors.grassDark} />
    </g>
  );
}

/** The first stop: a channel with a big comb that catches things that should not be flushed. */
export function ScreenChannel({ waterColor }: { waterColor: string }) {
  return (
    <g>
      <rect x={40} y={640} width={640} height={190} rx={24} fill="#cfd6dc" {...stroke} />
      <rect
        x={60}
        y={680}
        width={600}
        height={130}
        rx={14}
        fill={waterColor}
        style={{ transition: 'fill 0.8s ease' }}
      />
      <path d="M 660 740 L 730 740" stroke={colors.ink} strokeWidth={70} />
      <path d="M 660 740 L 730 740" stroke={colors.pipe} strokeWidth={56} />
      <rect x={585} y={590} width={30} height={230} rx={8} fill={colors.pipeDark} {...stroke} strokeWidth={5} />
      {[630, 670, 710, 750, 790].map((y) => (
        <line key={y} x1={570} y1={y} x2={630} y2={y} stroke={colors.ink} strokeWidth={6} strokeLinecap="round" />
      ))}
    </g>
  );
}

export function Bin() {
  return (
    <g transform={`translate(${BIN_POSITION.x} ${BIN_POSITION.y})`}>
      <path d="M -70 -50 L 70 -50 L 56 70 L -56 70 Z" fill={colors.green} {...stroke} />
      <rect x={-82} y={-70} width={164} height={24} rx={10} fill={colors.grassDark} {...stroke} />
      <path d="M -26 -20 L -22 46 M 0 -20 L 0 46 M 26 -20 L 22 46" {...stroke} strokeWidth={5} />
    </g>
  );
}

export function Tank({ waterColor }: { waterColor: string }) {
  const { left, right, top, bottom, waterTop } = TANK;
  return (
    <g>
      <rect x={left} y={top} width={right - left} height={bottom - top} rx={60} fill="#e9eef2" {...stroke} />
      <path
        d={`M ${left + 20} ${waterTop} L ${right - 20} ${waterTop} L ${right - 20} ${bottom - 60} Q ${right - 20} ${bottom - 20} ${right - 60} ${bottom - 20} L ${left + 60} ${bottom - 20} Q ${left + 20} ${bottom - 20} ${left + 20} ${bottom - 60} Z`}
        fill={waterColor}
        style={{ transition: 'fill 1s ease' }}
      />
      <path
        d={`M ${left + 60} ${waterTop + 20} Q ${(left + right) / 2} ${waterTop + 5} ${right - 60} ${waterTop + 20}`}
        fill="none"
        stroke={colors.white}
        strokeWidth={8}
        strokeLinecap="round"
        opacity={0.7}
      />
    </g>
  );
}

export function Pump() {
  const { x, y } = PUMP_POSITION;
  return (
    <g>
      <path d={`M ${x - 40} ${y + 40} L ${TANK.right - 10} ${y + 40}`} stroke={colors.ink} strokeWidth={46} />
      <path d={`M ${x - 40} ${y + 40} L ${TANK.right - 10} ${y + 40}`} stroke={colors.pipe} strokeWidth={32} />
      <g transform={`translate(${x} ${y})`}>
        <rect x={-60} y={-60} width={120} height={150} rx={20} fill={colors.purple} {...stroke} />
        <circle cy={-82} r={36} fill={colors.yellow} {...stroke} />
        <circle cy={20} r={24} fill="#e8f8ff" {...stroke} strokeWidth={4} />
        <circle cx={-8} cy={12} r={6} fill={colors.white} />
      </g>
    </g>
  );
}
