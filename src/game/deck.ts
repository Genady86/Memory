import { getMotifs } from '../config/card-catalog';
import type { BoardDimensions, CardMotif, MemoryCard } from '../types/card';
import type { BoardSize, GameSettings } from '../types/settings';

export const BOARD_DIMENSIONS: Record<BoardSize, BoardDimensions> = {
  '4x4': { rows: 4, columns: 4 },
  '4x6': { rows: 4, columns: 6 },
  '6x6': { rows: 6, columns: 6 }
};

const CARDS_PER_PAIR: number = 2;

/**
 * Randomizes a copy of an array using Fisher-Yates.
 *
 * @param items - Original collection.
 * @returns Shuffled copy without altering the input.
 */
export function shuffle<T>(items: readonly T[]): T[] {
  const RESULT: T[] = [...items];
  for (let index: number = RESULT.length - 1; index > 0; index--) {
    const TARGET: number = Math.floor(Math.random() * (index + 1));
    [RESULT[index], RESULT[TARGET]] = [RESULT[TARGET], RESULT[index]];
  }
  return RESULT;
}

/**
 * Creates a covered, unmatched card.
 *
 * @param motif - Motif assigned to the card.
 * @param id - Unique card identifier within the round.
 * @returns Initial card state.
 */
function createCard(motif: CardMotif, id: number): MemoryCard {
  return { id, motif, isFlipped: false, isMatched: false };
}

/**
 * Selects unique motifs, duplicates them and shuffles the cards.
 *
 * @param settings - Validated game configuration.
 * @returns Complete deck containing exactly two cards per motif.
 */
export function createDeck(settings: GameSettings): MemoryCard[] {
  const SIZE: BoardDimensions = BOARD_DIMENSIONS[settings.boardSize];
  const COUNT: number = SIZE.rows * SIZE.columns / CARDS_PER_PAIR;
  const MOTIFS: CardMotif[] = shuffle(getMotifs(settings.theme)).slice(0, COUNT);
  const CARDS: MemoryCard[] = MOTIFS.flatMap(
    (motif: CardMotif, index: number): MemoryCard[] => [
      createCard(motif, index * CARDS_PER_PAIR),
      createCard(motif, index * CARDS_PER_PAIR + 1)
    ]
  );
  return shuffle(CARDS).map((card: MemoryCard, id: number): MemoryCard => ({ ...card, id }));
}
