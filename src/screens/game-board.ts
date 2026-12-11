import { BOARD_LABELS, PLAYER_LABELS, THEME_LABELS } from '../config/themes';
import { requireElement } from '../dom';
import { BOARD_DIMENSIONS, createDeck } from '../game/deck';
import type { BoardDimensions, MemoryCard } from '../types/card';
import type { GameSettings } from '../types/settings';
import { renderCard } from './card-view';

const SCREEN: HTMLElement = requireElement('#game-screen', HTMLElement);
const BOARD: HTMLElement = requireElement('#memory-board', HTMLElement);
const SUMMARY: HTMLElement = requireElement('#game-summary', HTMLElement);
const CURRENT_PLAYER: HTMLElement = requireElement('#current-player', HTMLElement);

/**
 * Applies the selected visual theme and board dimensions.
 *
 * @param settings - Validated game configuration.
 */
function configureBoard(settings: GameSettings): void {
  const SIZE: BoardDimensions = BOARD_DIMENSIONS[settings.boardSize];
  SCREEN.dataset.theme = settings.theme;
  SCREEN.dataset.player = settings.playerColor;
  BOARD.dataset.size = settings.boardSize;
  BOARD.style.setProperty('--columns', String(SIZE.columns));
  SUMMARY.textContent = [
    THEME_LABELS[settings.theme], PLAYER_LABELS[settings.playerColor],
    BOARD_LABELS[settings.boardSize]
  ].join(' / ');
  CURRENT_PLAYER.textContent = PLAYER_LABELS[settings.playerColor];
}

/**
 * Rebuilds the board from fresh card models and a fresh deck.
 *
 * @param settings - Validated game configuration.
 */
export function prepareBoard(settings: GameSettings): void {
  const CARDS: MemoryCard[] = createDeck(settings);
  const FRAGMENT: DocumentFragment = document.createDocumentFragment();
  configureBoard(settings);
  CARDS.forEach((card: MemoryCard): void => {
    FRAGMENT.append(renderCard(card));
  });
  BOARD.replaceChildren(FRAGMENT);
}

/**
 * Removes the previous round from the DOM.
 */
export function clearBoard(): void {
  BOARD.replaceChildren();
}
