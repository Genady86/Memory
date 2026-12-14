import { MemoryCard } from './types';
import type { BoardDimensions, CardMotif, GameSettings, Theme } from './types';

interface MotifNames {
  'code-vibes': string[];
  games: string[];
  'da-projects': string[];
  food: string[];
}

const MOTIF_NAMES: MotifNames = {
  'code-vibes': [
    'git', 'typescript', 'javascript', 'html', 'vscode', 'css',
    'django', 'angular', 'terminal', 'python', 'github', 'nodejs',
    'bootstrap', 'vue', 'react', 'sass', 'database', 'firebase'
  ],
  games: [
    'circle-guard', 'square-guard', 'triangle-guard', 'maze', 'creeper',
    'mushroom', 'dice', 'banana', 'controller', 'pac-ghost', 'coin',
    'snake', 'level-up', 'pacman', 'handheld', 'puzzle', 'ace', 'play'
  ],
  'da-projects': [
    'noodles', 'soup', 'eggs', 'flower', 'join', 'chef', 'project-green',
    'shopping', 'pokeball', 'tic-tac-toe', 'smile', 'arrow', 'chat',
    'sombrero', 'tree', 'profile', 'wave', 'currency'
  ],
  food: [
    'fries', 'pizza', 'sandwich', 'donut', 'sushi', 'corn-dog', 'burger',
    'pretzel', 'cupcake', 'chocolate-cake', 'pudding', 'chocolate',
    'fried-chicken', 'wrap', 'taco', 'ice-cream', 'salad', 'macarons'
  ]
};

/**
 * Creates a relative URL for the Vite public assets directory.
 *
 * @param path - Path relative to the assets directory.
 * @returns Asset URL.
 */
export function assetUrl(path: string): string {
  return `./assets/${path}`;
}

/**
 * Creates a motif object from its name.
 *
 * @param theme - Selected theme.
 * @param name - Motif filename without extension.
 * @returns The motif object.
 */
function createMotif(theme: Theme, name: string): CardMotif {
  const EXTENSION: string = theme === 'code-vibes' ? 'svg' : 'png';
  return {
    id: name,
    label: name.replaceAll('-', ' '),
    image: assetUrl(`themes/${theme}/${name}.${EXTENSION}`)
  };
}

/**
 * Returns all original motifs of the chosen theme.
 *
 * @param theme - Selected theme.
 * @returns A new list of motifs.
 */
export function getMotifs(theme: Theme): CardMotif[] {
  const MOTIFS: CardMotif[] = [];
  for (const name of MOTIF_NAMES[theme]) {
    MOTIFS.push(createMotif(theme, name));
  }
  return MOTIFS;
}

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

const TEMPLATE: HTMLTemplateElement = document.getElementById('card-template') as HTMLTemplateElement;

/**
 * Returns a card label without exposing covered motifs.
 *
 * @param card - Card object.
 * @returns Accessible label.
 */
function getCardLabel(card: MemoryCard): string {
  const PREFIX: string = `Card ${card.id + 1}`;
  if (card.isMatched) {
    return `${PREFIX}: ${card.motif.label}, matched`;
  }
  if (card.isFlipped) {
    return `${PREFIX}: ${card.motif.label}`;
  }
  return `${PREFIX}, covered`;
}

/**
 * Updates the card button from its current state.
 *
 * @param button - Card element.
 * @param card - Card object.
 * @param selectable - Whether the card can be selected.
 */
export function updateCard(button: HTMLButtonElement, card: MemoryCard, selectable: boolean): void {
  button.classList.toggle('is-flipped', card.isFlipped);
  button.classList.toggle('is-matched', card.isMatched);
  button.setAttribute('aria-pressed', String(card.isFlipped));
  button.setAttribute('aria-disabled', String(!selectable));
  button.setAttribute('aria-label', getCardLabel(card));
  button.tabIndex = card.isMatched ? -1 : 0;
}

/**
 * Sets the original motif and card back on the cloned template.
 *
 * @param button - Card element.
 * @param card - Card object.
 */
function setCardImages(button: HTMLButtonElement, card: MemoryCard): void {
  const FRONT: HTMLImageElement | null = button.querySelector('.memory-card__motif');
  const BACK: HTMLImageElement | null = button.querySelector('.memory-card__mark');
  if (!FRONT || !BACK) {
    throw new Error('Card template is incomplete');
  }
  FRONT.src = card.motif.image;
  BACK.src = assetUrl('icons/card-back-mark.png');
}

/**
 * Clones the button from the HTML card template.
 *
 * @returns A new card button.
 */
function cloneCardButton(): HTMLButtonElement {
  const SOURCE: Element | null = TEMPLATE.content.firstElementChild;
  if (!SOURCE) {
    throw new Error('Missing card template content');
  }
  const BUTTON: Node = SOURCE.cloneNode(true);
  if (!(BUTTON instanceof HTMLButtonElement)) {
    throw new Error('Invalid card template');
  }
  return BUTTON;
}

/**
 * Creates a card button from the template.
 *
 * @param card - Card object.
 * @returns Interactive card element.
 */
export function renderCard(card: MemoryCard): HTMLButtonElement {
  const BUTTON: HTMLButtonElement = cloneCardButton();
  BUTTON.dataset.cardId = String(card.id);
  BUTTON.dataset.motif = card.motif.id;
  setCardImages(BUTTON, card);
  updateCard(BUTTON, card, true);
  return BUTTON;
}
