/** Shared palette: one warm outline colour and soft pastels keep every scene calm and readable. */
export const colors = {
  ink: '#3d2a1e',
  plop: '#b9773f',
  plopShade: '#9a5f2e',
  plopLight: '#d9a066',
  cheek: '#ff9aa2',
  sky: '#cdeefb',
  cream: '#fff6e5',
  water: '#7fd0ef',
  waterDeep: '#4fb3e0',
  dirtyWater: '#a98d63',
  grass: '#9bdc7a',
  grassDark: '#6fbf57',
  pipe: '#a9bfd3',
  pipeDark: '#7891a8',
  tile: '#e6f4f1',
  tileLine: '#c4e3dd',
  yellow: '#ffd166',
  green: '#7bd389',
  purple: '#c3a6ff',
  orange: '#ffa86b',
  pink: '#ffb3c1',
  white: '#ffffff',
  skin: '#f6c9a0',
  hair: '#6b4226',
  shirt: '#7ec4f0',
  pants: '#6c7fd8',
} as const;

export const OUTLINE_WIDTH = 6;

/** Every scene is drawn on this canvas and scaled to fit the tablet screen. */
export const SCENE_WIDTH = 1600;
export const SCENE_HEIGHT = 1000;
