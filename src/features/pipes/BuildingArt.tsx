import { Plop } from '../../shared/characters/Plop';
import { colors, OUTLINE_WIDTH } from '../../shared/theme';
import { At } from '../../shared/ui/svgHelpers';
import type { BuildingKind } from './levels';

export const CELL_SIZE = 150;
export const GRID_TOP = 340;
export const GROUND_Y = 800;
export const SEWER_Y = 905;

const WALL_COLORS: Record<BuildingKind, string> = {
  house: '#ffe1a8',
  apartments: '#e3d4ff',
  school: '#ffd0b5',
};

const stroke = { stroke: colors.ink, strokeWidth: OUTLINE_WIDTH, strokeLinejoin: 'round' as const };

function Window({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-34} y={-40} width={68} height={80} rx={8} fill="#d8f1ff" {...stroke} strokeWidth={5} />
      <path d="M 0 -40 L 0 40 M -34 0 L 34 0" stroke={colors.ink} strokeWidth={5} />
    </g>
  );
}

interface BuildingProps {
  kind: BuildingKind;
  left: number;
  right: number;
}

/** A building cut open so the pipes inside the walls are visible. */
export function Building({ kind, left, right }: BuildingProps) {
  const wallLeft = left - 120;
  const wallRight = right + 120;
  return (
    <g>
      <rect
        x={wallLeft}
        y={150}
        width={wallRight - wallLeft}
        height={GROUND_Y - 150}
        fill={WALL_COLORS[kind]}
        {...stroke}
      />
      <rect
        x={left - 10}
        y={GRID_TOP - 10}
        width={right - left + 20}
        height={GROUND_Y - GRID_TOP}
        fill={colors.cream}
        {...stroke}
        strokeWidth={4}
      />
      <Window x={wallLeft + 60} y={430} />
      <Window x={wallRight - 60} y={430} />
      <Window x={wallLeft + 60} y={640} />
      <Window x={wallRight - 60} y={640} />
      {kind === 'school' && (
        <g transform={`translate(${(wallLeft + wallRight) / 2 + 160} 200)`}>
          <rect x={-110} y={-34} width={220} height={60} rx={12} fill={colors.white} {...stroke} strokeWidth={5} />
          <text y={14} textAnchor="middle" fontSize={40} fontWeight={800} fill={colors.ink}>
            SCHOOL
          </text>
        </g>
      )}
    </g>
  );
}

/** Soil, the street, and the big shared pipe that every building drains into. */
export function Underground() {
  return (
    <g>
      <rect y={GROUND_Y} width={1600} height={1000 - GROUND_Y} fill="#c9a27a" />
      <rect y={GROUND_Y - 14} width={1600} height={28} fill="#8d99a6" stroke={colors.ink} strokeWidth={5} />
      <rect
        x={-20}
        y={SEWER_Y - 62}
        width={1640}
        height={124}
        fill="#b8c9d8"
        stroke={colors.ink}
        strokeWidth={OUTLINE_WIDTH}
      />
      <rect x={-20} y={SEWER_Y + 20} width={1640} height={36} fill={colors.water} opacity={0.6} />
      <At x={230} y={SEWER_Y + 8} scale={0.3}>
        <Plop accessory="cap" />
      </At>
      <At x={1400} y={SEWER_Y + 8} scale={0.3}>
        <Plop accessory="bow" mood="sleepy" />
      </At>
    </g>
  );
}

export function Grass() {
  return (
    <g>
      <rect y={GROUND_Y - 60} width={1600} height={48} fill={colors.grass} />
      {[60, 180, 1400, 1520].map((x) => (
        <circle key={x} cx={x} cy={GROUND_Y - 60} r={40} fill={colors.grassDark} />
      ))}
    </g>
  );
}
