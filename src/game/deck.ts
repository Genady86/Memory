import { getMotifs } from '../config/card-catalog';
import { MemoryCard } from '../types/card';
import type { BoardDimensions, CardMotif } from '../types/card';
import type { GameSettings } from '../types/settings';

interface BoardSizes {
  '4x4': BoardDimensions;
  '4x6': BoardDimensions;
  '6x6': BoardDimensions;
}

export const BOARD_DIMENSIONS: BoardSizes = {
  '4x4': { rows: 4, columns: 4 },
  '4x6': { rows: 4, columns: 6 },
  '6x6': { rows: 6, columns: 6 }
};

const CARDS_PER_PAIR: number = 2;

/**
 * Creates two separate cards for each available motif.
 *
 * @param motifs - Motifs belonging to the selected theme.
 * @returns Cards with the same motif in each pair.
 */
function createPairs(motifs: CardMotif[]): MemoryCard[] {
  const CARDS: MemoryCard[] = [];
  for (const motif of motifs) {
    CARDS.push(new MemoryCard(0, motif));
    CARDS.push(new MemoryCard(0, motif));
  }
  return CARDS;
}

/**
 * Shuffles the deck by swapping cards with random positions.
 *
 * @param cards - Deck to shuffle.
 */
function shuffleCards(cards: MemoryCard[]): void {
  for (let index: number = cards.length - 1; index > 0; index--) {
    const TARGET: number = Math.floor(Math.random() * (index + 1));
    const CARD: MemoryCard = cards[index];
    cards[index] = cards[TARGET];
    cards[TARGET] = CARD;
  }
}

/**
 * Selects random motifs without repeating them.
 *
 * @param motifs - Available motifs.
 * @param count - Number of required pairs.
 * @returns Selected motifs.
 */
function chooseMotifs(motifs: CardMotif[], count: number): CardMotif[] {
  const SELECTED: CardMotif[] = [];
  while (SELECTED.length < count) {
    const INDEX: number = Math.floor(Math.random() * motifs.length);
    SELECTED.push(motifs[INDEX]);
    motifs.splice(INDEX, 1);
  }
  return SELECTED;
}

/**
 * Creates the selected board with shuffled card pairs.
 *
 * @param settings - Validated game configuration.
 * @returns Complete deck.
 */
export function createDeck(settings: GameSettings): MemoryCard[] {
  const SIZE: BoardDimensions = BOARD_DIMENSIONS[settings.boardSize];
  const COUNT: number = SIZE.rows * SIZE.columns / CARDS_PER_PAIR;
  const MOTIFS: CardMotif[] = chooseMotifs(getMotifs(settings.theme), COUNT);
  const CARDS: MemoryCard[] = createPairs(MOTIFS);
  shuffleCards(CARDS);
  for (let index: number = 0; index < CARDS.length; index++) {
    CARDS[index].id = index;
  }
  return CARDS;
}
