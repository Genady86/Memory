/** Available Figma-inspired game themes. */
export type Theme = 'code-vibes' | 'games' | 'da-projects' | 'food';

/** Available player colors. */
export type PlayerColor = 'blue' | 'orange';

/** Supported board dimensions (rows by columns). */
export type BoardSize = '4x4' | '4x6' | '6x6';

/** Settings required to begin a game. */
export interface GameSettings {
  theme: Theme;
  playerColor: PlayerColor;
  boardSize: BoardSize;
}

/** Form state before all three options are selected. */
export interface SettingsSelection {
  theme: Theme | null;
  playerColor: PlayerColor | null;
  boardSize: BoardSize | null;
}
