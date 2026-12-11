import { BOARD_LABELS, PLAYER_LABELS, THEME_LABELS } from '../config/themes';
import { requireElement } from '../dom';
import { BOARD_DIMENSIONS, createDeck } from '../game/deck';
import { MemoryRound } from '../game/memory-round';
import type { RoundScheduler, RoundState } from '../game/memory-round';
import type { BoardDimensions, MemoryCard } from '../types/card';
import type { GameSettings, Theme } from '../types/settings';
import { renderCard, updateCard } from './card-view';
import { updateScore } from './score-view';
import { showResult, hideResult } from './result-screen';
import { closeExitDialog, isExitDialogOpen } from './exit-dialog';

const SCREEN: HTMLElement = requireElement('#game-screen', HTMLElement);
const BOARD: HTMLElement = requireElement('#memory-board', HTMLElement);
const SUMMARY: HTMLElement = requireElement('#game-summary', HTMLElement);
const STATUS: HTMLElement = requireElement('#round-status', HTMLElement);
const CARD_VIEWS: Map<MemoryCard, HTMLButtonElement> = new Map();
const SCHEDULER: RoundScheduler = {
  set: (callback: () => void, delay: number): number => window.setTimeout(callback, delay),
  clear: (id: number): void => window.clearTimeout(id)
};

let activeRound: MemoryRound | null = null;
let activeTheme: Theme = 'code-vibes';

/**
 * Applies the selected visual theme and board dimensions.
 *
 * @param settings - Validated game configuration.
 */
function configureBoard(settings: GameSettings): void {
  const SIZE: BoardDimensions = BOARD_DIMENSIONS[settings.boardSize];
  activeTheme = settings.theme;
  SCREEN.dataset.theme = settings.theme;
  SCREEN.dataset.player = settings.playerColor;
  BOARD.dataset.size = settings.boardSize;
  BOARD.style.setProperty('--columns', String(SIZE.columns));
  SUMMARY.textContent = [
    THEME_LABELS[settings.theme], PLAYER_LABELS[settings.playerColor],
    BOARD_LABELS[settings.boardSize]
  ].join(' / ');
}

/**
 * Creates a short accessible status message for the current phase.
 *
 * @param state - Current round summary.
 * @returns Progress and action prompt.
 */
function getStatus(state: RoundState): string {
  const PROGRESS: string = `Pairs: ${state.matchedPairs} / ${state.totalPairs}. Blue: ${state.scores.blue}, Orange: ${state.scores.orange}. ${PLAYER_LABELS[state.currentPlayer]}.`;
  if (state.phase === 'complete') {
    const RESULT: string = state.outcome === 'blue' || state.outcome === 'orange' ? `${PLAYER_LABELS[state.outcome]} wins!` : 'Draw!';
    return `All pairs found! ${PROGRESS} - ${RESULT}`;
  }
  if (state.phase === 'one-open') {
    return `${PROGRESS} - Choose a second card.`;
  }
  return PROGRESS;
}

/**
 * Updates cards and progress from the active round.
 */
function refreshBoard(): void {
  const ROUND: MemoryRound | null = activeRound;
  if (!ROUND) {
    return;
  }
  const STATE: RoundState = ROUND.getState();
  BOARD.dataset.phase = STATE.phase;
  CARD_VIEWS.forEach((button: HTMLButtonElement, card: MemoryCard): void => {
    updateCard(button, card, ROUND.canSelect(card));
  });
  updateScore(STATE);
  STATUS.textContent = getStatus(STATE);
  showResult(STATE, activeTheme);
}

/**
 * Renders a card and binds it to its owning round only.
 *
 * @param card - Card model.
 * @param round - Round that owns the card.
 * @returns Card button.
 */
function createCardView(card: MemoryCard, round: MemoryRound): HTMLButtonElement {
  const BUTTON: HTMLButtonElement = renderCard(card, (): void => {
    if (activeRound === round && !isExitDialogOpen()) {
      round.select(card);
    }
  });
  CARD_VIEWS.set(card, BUTTON);
  return BUTTON;
}

/**
 * Starts a fresh round and renders its paired deck.
 *
 * @param settings - Validated game configuration.
 */
export function prepareBoard(settings: GameSettings): void {
  clearBoard();
  const CARDS: MemoryCard[] = createDeck(settings);
  const ROUND: MemoryRound = new MemoryRound(CARDS, SCHEDULER, refreshBoard, settings.playerColor);
  const FRAGMENT: DocumentFragment = document.createDocumentFragment();
  activeRound = ROUND;
  configureBoard(settings);
  CARDS.forEach((card: MemoryCard): void => {
    FRAGMENT.append(createCardView(card, ROUND));
  });
  BOARD.replaceChildren(FRAGMENT);
  refreshBoard();
}

/**
 * Cancels the active round before removing its elements.
 */
export function clearBoard(): void {
  closeExitDialog();
  hideResult();
  activeRound?.dispose();
  activeRound = null;
  CARD_VIEWS.clear();
  BOARD.replaceChildren();
  delete BOARD.dataset.phase;
  STATUS.textContent = '';
}
