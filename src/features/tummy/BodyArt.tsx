import type { Ref } from 'react';
import { colors, OUTLINE_WIDTH } from '../../shared/theme';

const stroke = {
  stroke: colors.ink,
  strokeWidth: OUTLINE_WIDTH,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
};

export const MOUTH = { x: 620, y: 305 };
export const BODY_EXIT = { x: 620, y: 800 };

/** Starts at the mouth, but the head is drawn on top, so the tube shows from the chin down. */
const FOOD_PIPE_PATH = 'M 620 305 L 620 360 Q 622 420 652 470';
/** Four wide loops that fill the tummy, so there is room to drag the food through them. */
const LONG_TUBE_PATH =
  'M 605 528 C 555 532 545 580 575 580 L 665 580 A 29 29 0 0 1 665 638 L 575 638 A 29 29 0 0 0 575 696 L 665 696 A 29 29 0 0 1 665 754 L 645 754 Q 620 754 620 800';
export const LONG_TUBE_WIDTH = 34;
export const TUBE_COLOR = '#ff9fb2';
const TUBE_OUTLINE = 12;

function Tube({ d, width, pathRef }: { d: string; width: number; pathRef?: Ref<SVGPathElement> }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={colors.ink} strokeWidth={width + TUBE_OUTLINE} />
      <path ref={pathRef} d={d} stroke={TUBE_COLOR} strokeWidth={width} />
    </g>
  );
}

function Limbs() {
  const limb = (d: string, color: string, width: number) => (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={colors.ink} strokeWidth={width + 12} />
      <path d={d} stroke={color} strokeWidth={width} />
    </g>
  );
  return (
    <g>
      {limb('M 500 430 Q 430 520 410 640', colors.skin, 56)}
      {limb('M 740 430 Q 810 520 830 640', colors.skin, 56)}
      {limb('M 570 800 L 570 930', colors.skin, 70)}
      {limb('M 670 800 L 670 930', colors.skin, 70)}
      <ellipse cx={556} cy={950} rx={56} ry={28} fill={colors.orange} {...stroke} />
      <ellipse cx={684} cy={950} rx={56} ry={28} fill={colors.orange} {...stroke} />
      <path
        d="M 488 760 L 752 760 L 752 850 L 632 850 L 620 820 L 608 850 L 488 850 Z"
        fill={colors.pants}
        {...stroke}
      />
    </g>
  );
}

export function Head({ isMouthOpen }: { isMouthOpen: boolean }) {
  return (
    <g>
      <circle cx={497} cy={245} r={26} fill={colors.skin} {...stroke} />
      <circle cx={743} cy={245} r={26} fill={colors.skin} {...stroke} />
      <circle cx={620} cy={230} r={125} fill={colors.skin} {...stroke} />
      <path
        d="M 497 215 Q 495 95 620 98 Q 748 95 745 215 Q 715 158 655 165 Q 610 128 568 172 Q 528 160 497 215 Z"
        fill={colors.hair}
        {...stroke}
      />
      <circle cx={578} cy={238} r={13} fill={colors.ink} />
      <circle cx={662} cy={238} r={13} fill={colors.ink} />
      <circle cx={582} cy={233} r={4} fill={colors.white} />
      <circle cx={666} cy={233} r={4} fill={colors.white} />
      <ellipse cx={548} cy={278} rx={20} ry={11} fill={colors.cheek} opacity={0.7} />
      <ellipse cx={692} cy={278} rx={20} ry={11} fill={colors.cheek} opacity={0.7} />
      {isMouthOpen ? (
        <ellipse cx={MOUTH.x} cy={MOUTH.y} rx={30} ry={24} fill={colors.ink} />
      ) : (
        <path d="M 596 296 Q 620 318 644 296" fill="none" {...stroke} />
      )}
    </g>
  );
}

interface BodyArtProps {
  foodPipeRef: Ref<SVGPathElement>;
  longTubeRef: Ref<SVGPathElement>;
}

/**
 * A friendly child with a see-through tummy, so the food's journey is visible.
 * Draw Head afterwards, on top of the tubes and the food.
 */
export function BodyArt({ foodPipeRef, longTubeRef }: BodyArtProps) {
  return (
    <g>
      <Limbs />
      <circle cx={410} cy={650} r={34} fill={colors.skin} {...stroke} />
      <circle cx={830} cy={650} r={34} fill={colors.skin} {...stroke} />
      <rect x={470} y={370} width={300} height={430} rx={120} fill={colors.shirt} {...stroke} />
      <rect x={505} y={405} width={230} height={370} rx={100} fill="#ffe4e1" {...stroke} strokeWidth={5} />
      <Tube d={FOOD_PIPE_PATH} width={26} pathRef={foodPipeRef} />
      <Tube d={LONG_TUBE_PATH} width={LONG_TUBE_WIDTH} pathRef={longTubeRef} />
    </g>
  );
}

export function Stomach() {
  return (
    <g>
      <ellipse cx={660} cy={480} rx={74} ry={50} fill="#ff8fa3" {...stroke} transform="rotate(-12 660 480)" />
      <ellipse cx={636} cy={462} rx={22} ry={10} fill="#ffc2cd" transform="rotate(-12 660 480)" />
    </g>
  );
}

/** The tube stretching around a lump of food as it is squeezed along. Drawn around (0, 0). */
export function TubeBulge({ radius }: { radius: number }) {
  return (
    <g>
      <circle r={radius + TUBE_OUTLINE / 2} fill={colors.ink} />
      <circle r={radius} fill={TUBE_COLOR} />
    </g>
  );
}
