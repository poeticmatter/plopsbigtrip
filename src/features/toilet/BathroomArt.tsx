import { colors, OUTLINE_WIDTH } from '../../shared/theme';
import { ToiletSide } from '../../shared/ui/GameArt';

const stroke = {
  stroke: colors.ink,
  strokeWidth: OUTLINE_WIDTH,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
};

export const TOILET_POSITION = { x: 900, y: 640, scale: 3.2 };
export const FLUSH_HANDLE_POSITION = { x: 975, y: 480 };
export const PAPER_POSITION = { x: 1200, y: 540 };
export const BOWL_WINDOW = { x: 925, y: 750 };
export const STOOL_START = { x: 1390, y: 812 };
export const STOOL_BY_TOILET = { x: 700, y: 812 };

export function Room() {
  const tileLines = Array.from({ length: 16 }, (_, index) => index * 110);
  return (
    <g>
      <rect width={1600} height={860} fill={colors.tile} />
      {tileLines.map((x) => (
        <line key={`v${x}`} x1={x} y1={0} x2={x} y2={860} stroke={colors.tileLine} strokeWidth={4} />
      ))}
      {tileLines.slice(0, 8).map((y) => (
        <line key={`h${y}`} x1={0} y1={y} x2={1600} y2={y} stroke={colors.tileLine} strokeWidth={4} />
      ))}
      <rect y={860} width={1600} height={140} fill="#f3d9b1" />
      <line x1={0} y1={860} x2={1600} y2={860} stroke={colors.ink} strokeWidth={OUTLINE_WIDTH} />
    </g>
  );
}

export function Sink() {
  return (
    <g>
      <rect x={90} y={300} width={170} height={200} rx={30} fill="#d8f1ff" {...stroke} />
      <path d="M 110 330 L 140 330 M 110 350 L 125 350" stroke={colors.white} strokeWidth={8} strokeLinecap="round" />
      <rect x={160} y={640} width={30} height={220} fill={colors.white} {...stroke} />
      <path d="M 60 560 L 290 560 Q 280 660 175 660 Q 70 660 60 560 Z" fill={colors.white} {...stroke} />
      <path d="M 165 560 L 165 520 Q 165 505 185 505 L 215 505" fill="none" {...stroke} strokeWidth={14} />
      <path d="M 165 560 L 165 520 Q 165 505 185 505 L 215 505" fill="none" stroke="#c9d6e2" strokeWidth={6} />
    </g>
  );
}

export function PaperRoll() {
  return (
    <g>
      <rect x={-60} y={-12} width={120} height={14} rx={7} fill={colors.pipeDark} {...stroke} strokeWidth={4} />
      <circle r={42} fill={colors.white} {...stroke} />
      <circle r={14} fill={colors.tileLine} {...stroke} strokeWidth={4} />
      <path d="M 42 0 L 42 70 L 0 70" fill={colors.white} {...stroke} />
    </g>
  );
}

export function StepStool() {
  return (
    <g>
      <rect x={-95} y={-45} width={190} height={34} rx={12} fill={colors.green} {...stroke} />
      <path d="M -80 -11 L -90 48 M 80 -11 L 90 48" {...stroke} strokeWidth={16} />
      <path d="M -80 -11 L -90 48 M 80 -11 L 90 48" stroke={colors.grassDark} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
}

export function FlushHandle({ isPressed }: { isPressed: boolean }) {
  return (
    <g transform={`rotate(${isPressed ? 25 : 0})`} className="smooth">
      <circle r={16} fill={colors.pipe} {...stroke} strokeWidth={4} />
      <rect x={-70} y={-11} width={70} height={22} rx={11} fill={colors.pipe} {...stroke} strokeWidth={4} />
    </g>
  );
}

export function Toilet() {
  const { x, y, scale } = TOILET_POSITION;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ToiletSide outlineWidth={OUTLINE_WIDTH / scale} />
    </g>
  );
}

/** A peek inside the bowl, so the child can see the water Plop lands in. */
export function BowlWindow({ isSwirling }: { isSwirling: boolean }) {
  return (
    <g>
      <ellipse cx={BOWL_WINDOW.x} cy={BOWL_WINDOW.y} rx={78} ry={52} fill={colors.water} {...stroke} strokeWidth={5} />
      <path
        d={`M ${BOWL_WINDOW.x - 50} ${BOWL_WINDOW.y - 20} Q ${BOWL_WINDOW.x} ${BOWL_WINDOW.y - 34} ${BOWL_WINDOW.x + 50} ${BOWL_WINDOW.y - 20}`}
        fill="none"
        stroke={colors.white}
        strokeWidth={6}
        strokeLinecap="round"
      />
      {isSwirling && (
        <g transform={`translate(${BOWL_WINDOW.x} ${BOWL_WINDOW.y})`}>
          <g className="spin">
            <path
              d="M -40 0 A 40 24 0 0 1 40 0"
              fill="none"
              stroke={colors.white}
              strokeWidth={7}
              strokeLinecap="round"
            />
            <path
              d="M 25 8 A 25 14 0 0 1 -25 8"
              fill="none"
              stroke={colors.white}
              strokeWidth={6}
              strokeLinecap="round"
            />
          </g>
        </g>
      )}
    </g>
  );
}
