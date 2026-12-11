import type { BoardSize, PlayerColor, Theme } from '../types/settings';

export const DEFAULT_PREVIEW_THEME: Theme = 'code-vibes';

export const THEME_LABELS: Record<Theme, string> = {
  'code-vibes': 'Code vibes',
  games: 'Games',
  'da-projects': 'DA Projects',
  food: 'Food'
};

export const PLAYER_LABELS: Record<PlayerColor, string> = {
  blue: 'Blue Player',
  orange: 'Orange Player'
};

export const BOARD_LABELS: Record<BoardSize, string> = {
  '4x4': '4 x 4',
  '4x6': '4 x 6',
  '6x6': '6 x 6'
};
