import type { Theme } from '../types/settings';

export const DEFAULT_PREVIEW_THEME: Theme = 'code-vibes';

interface ThemeLabels {
  'code-vibes': string;
  games: string;
  'da-projects': string;
  food: string;
}

interface PlayerLabels {
  blue: string;
  orange: string;
}

interface BoardLabels {
  '4x4': string;
  '4x6': string;
  '6x6': string;
}

export const THEME_LABELS: ThemeLabels = {
  'code-vibes': 'Code vibes',
  games: 'Games',
  'da-projects': 'DA Projects',
  food: 'Food'
};

export const PLAYER_LABELS: PlayerLabels = {
  blue: 'Blue Player',
  orange: 'Orange Player'
};

export const BOARD_LABELS: BoardLabels = {
  '4x4': '4 x 4',
  '4x6': '4 x 6',
  '6x6': '6 x 6'
};
