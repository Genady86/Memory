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

/** A verified artwork belonging to a single theme. */
export interface CardMotif {
  readonly id: string;
  readonly label: string;
  readonly image: string;
}

/** One card on the board, with its own image and state. */
export class MemoryCard {
  id: number;
  motif: CardMotif;
  isFlipped: boolean = false;
  isMatched: boolean = false;

  /**
   * Creates one covered card.
   *
   * @param id - Position of the card.
   * @param motif - Image and motif identifier.
   */
  constructor(id: number, motif: CardMotif) {
    this.id = id;
    this.motif = motif;
  }
}

/** Dimensions and spacing of a supported board. */
export interface BoardDimensions {
  readonly rows: number;
  readonly columns: number;
}

/** Final outcome of a completed round. */
export type RoundOutcome = PlayerColor | 'draw' | null;

/** Current interaction phase of a memory round. */
export type RoundPhase = 'ready' | 'one-open' | 'checking' | 'closing' | 'complete' | 'disposed';

/** Points earned by the two players. */
export interface PlayerScores {
  blue: number;
  orange: number;
}

/** Current round state. */
export interface RoundState {
  phase: RoundPhase;
  matchedPairs: number;
  totalPairs: number;
  currentPlayer: PlayerColor;
  scores: PlayerScores;
  outcome: RoundOutcome;
}
