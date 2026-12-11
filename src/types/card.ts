/** A verified artwork belonging to a single theme. */
export interface CardMotif {
  readonly id: string;
  readonly label: string;
  readonly image: string;
}

/** State of a single card on the board. */
export interface MemoryCard {
  readonly id: number;
  readonly motif: CardMotif;
  isFlipped: boolean;
  isMatched: boolean;
}

/** Dimensions and spacing of a supported board. */
export interface BoardDimensions {
  readonly rows: number;
  readonly columns: number;
}
