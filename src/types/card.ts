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
