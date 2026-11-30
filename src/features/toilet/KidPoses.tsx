import { colors, OUTLINE_WIDTH } from '../../shared/theme';

const stroke = {
  stroke: colors.ink,
  strokeWidth: OUTLINE_WIDTH,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
};

/** A thick outlined stroke, used for arms and legs. */
function Limb({ d, color, width }: { d: string; color: string; width: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={colors.ink} strokeWidth={width + OUTLINE_WIDTH * 2} />
      <path d={d} stroke={color} strokeWidth={width} />
    </g>
  );
}

function FaceFront({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={92} fill={colors.skin} {...stroke} />
      <path
        d="M -92 -10 Q -92 -96 0 -96 Q 94 -96 92 -10 Q 70 -54 26 -50 Q -6 -76 -36 -44 Q -70 -54 -92 -10 Z"
        fill={colors.hair}
        {...stroke}
      />
      <circle cx={-32} cy={4} r={11} fill={colors.ink} />
      <circle cx={32} cy={4} r={11} fill={colors.ink} />
      <circle cx={-29} cy={0} r={3.5} fill={colors.white} />
      <circle cx={35} cy={0} r={3.5} fill={colors.white} />
      <ellipse cx={-56} cy={34} rx={16} ry={9} fill={colors.cheek} opacity={0.7} />
      <ellipse cx={56} cy={34} rx={16} ry={9} fill={colors.cheek} opacity={0.7} />
      <path d="M -20 40 Q 0 58 20 40" fill="none" {...stroke} />
    </g>
  );
}

interface PantsProps {
  arePantsDown: boolean;
}

/** Standing, facing the player, next to the sink. */
export function StandingKid({ arePantsDown }: PantsProps) {
  return (
    <g>
      <Limb d="M 330 700 L 325 840" color={colors.skin} width={50} />
      <Limb d="M 390 700 L 395 840" color={colors.skin} width={50} />
      <ellipse cx={315} cy={852} rx={42} ry={20} fill={colors.orange} {...stroke} />
      <ellipse cx={405} cy={852} rx={42} ry={20} fill={colors.orange} {...stroke} />
      <Limb d="M 300 520 Q 260 600 262 670" color={colors.skin} width={40} />
      <Limb d="M 420 520 Q 460 600 458 670" color={colors.skin} width={40} />
      <rect x={290} y={470} width={140} height={240} rx={55} fill={colors.shirt} {...stroke} />
      {arePantsDown ? (
        <rect x={290} y={800} width={140} height={34} rx={14} fill={colors.pants} {...stroke} />
      ) : (
        <path
          d="M 290 660 L 430 660 L 430 745 L 365 745 L 360 720 L 355 745 L 290 745 Z"
          fill={colors.pants}
          {...stroke}
        />
      )}
      <FaceFront x={360} y={380} />
    </g>
  );
}

/** Hip point the sitting body leans around. */
const HIP = { x: 885, y: 590 };
export const LEAN_DEGREES = -14;

interface SittingKidProps extends PantsProps {
  isLeaning: boolean;
}

/** Sitting on the toilet, side view facing left: feet on the stool, knees above hips. */
export function SittingKid({ arePantsDown, isLeaning }: SittingKidProps) {
  const thighColor = arePantsDown ? colors.skin : colors.pants;
  const handSpot = isLeaning ? { x: 750, y: 520 } : { x: 800, y: 565 };
  const shoulder = isLeaning ? { x: 838, y: 438 } : { x: 875, y: 430 };
  return (
    <g>
      <Limb d="M 735 548 L 712 742" color={colors.skin} width={62} />
      <ellipse cx={692} cy={758} rx={52} ry={24} fill={colors.orange} {...stroke} />
      {arePantsDown && <rect x={668} y={690} width={92} height={38} rx={16} fill={colors.pants} {...stroke} />}
      <Limb d="M 880 585 L 735 548" color={thighColor} width={82} />
      <g
        className="smooth"
        style={{ transform: `rotate(${isLeaning ? LEAN_DEGREES : 0}deg)`, transformOrigin: `${HIP.x}px ${HIP.y}px` }}
      >
        <rect x={820} y={380} width={130} height={220} rx={60} fill={colors.shirt} {...stroke} />
        <circle cx={880} cy={300} r={92} fill={colors.skin} {...stroke} />
        <path
          d="M 792 285 Q 798 205 882 208 Q 974 212 972 300 Q 950 255 905 262 Q 860 248 826 282 Q 810 262 792 285 Z"
          fill={colors.hair}
          {...stroke}
        />
        <circle cx={920} cy={300} r={18} fill={colors.skin} {...stroke} />
        <circle cx={838} cy={298} r={11} fill={colors.ink} />
        <circle cx={835} cy={294} r={3.5} fill={colors.white} />
        <ellipse cx={850} cy={332} rx={15} ry={9} fill={colors.cheek} opacity={0.7} />
        <path d="M 800 336 Q 812 350 826 340" fill="none" {...stroke} />
      </g>
      <Limb d={`M ${shoulder.x} ${shoulder.y} L ${handSpot.x} ${handSpot.y}`} color={colors.skin} width={40} />
      <circle cx={handSpot.x} cy={handSpot.y} r={26} fill={colors.skin} {...stroke} />
    </g>
  );
}

/** Where bubbles leave the mouth while leaning forward. */
export const MOUTH_WHILE_LEANING = { x: 750, y: 365 };
/** Centre of the tummy while sitting, for the "help it come out" tap. */
export const TUMMY_WHILE_SITTING = { x: 870, y: 520 };
