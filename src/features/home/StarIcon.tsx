import { colors } from '../../shared/theme';

export function StarIcon() {
  return (
    <svg viewBox="-55 -55 110 110" aria-hidden="true">
      <path
        d="M 0 -46 L 13 -15 L 46 -13 L 21 9 L 28 42 L 0 25 L -28 42 L -21 9 L -46 -13 L -13 -15 Z"
        fill={colors.yellow}
        stroke={colors.ink}
        strokeWidth={7}
        strokeLinejoin="round"
      />
    </svg>
  );
}
