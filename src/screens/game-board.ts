import { BOARD_LABELS, PLAYER_LABELS, THEME_LABELS } from '../config/themes';
import { requireElement } from '../dom';
import { createDeck } from '../game/deck';
import { MemoryRound } from '../game/memory-round';
import type { RoundState } from '../game/memory-round';
import type { MemoryCard } from '../types/card';
import type { GameSettings, Theme } from '../types/settings';
import { renderCard, updateCard } from './card-view';
import { updateScore } from './score-view';
import { showResult, hideResult } from './result-screen';
import { closeExitDialog, isExitDialogOpen } from './exit-dialog';

const SCREEN: HTMLElement = requireElement('game-screen');
const BOARD: HTMLElement = requireElement('memory-board');
const SUMMARY: HTMLElement = requireElement('game-summary');
const STATUS: HTMLElement = requireElement('round-status');
interface CardView {
  card: MemoryCard;
  button: HTMLButtonElement;
}

const CARD_VIEWS: CardView[] = [];

let activeRound: MemoryRound | null = null;
let activeTheme: Theme = 'code-vibes';

/**
 * Applies the selected visual theme and board dimensions.
 *
 * @param settings - Validated game configuration.
 */
function configureBoard(settings: GameSettings): void {
  activeTheme = settings.theme;
  SCREEN.dataset.theme = settings.theme;
  SCREEN.dataset.player = settings.playerColor;
  BOARD.dataset.size = settings.boardSize;
  SUMMARY.textContent = `${THEME_LABELS[settings.theme]} / ${PLAYER_LABELS[settings.playerColor]} / ${BOARD_LABELS[settings.boardSize]}`;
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
  for (const view of CARD_VIEWS) {
    updateCard(view.button, view.card, ROUND.canSelect(view.card));
  }
  updateScore(STATE);
  STATUS.textContent = getStatus(STATE);
  showResult(STATE, activeTheme);
}

/**
 * Renders a card and remembers its matching button.
 *
 * @param card - Card model.
 * @returns Card button.
 */
function createCardView(card: MemoryCard): HTMLButtonElement {
  const BUTTON: HTMLButtonElement = renderCard(card);
  CARD_VIEWS.push({ card: card, button: BUTTON });
  return BUTTON;
}

/**
 * Finds the card belonging to a clicked button.
 *
 * @param button - Button found in the board.
 * @returns The matching card or null.
 */
function findCard(button: HTMLButtonElement): MemoryCard | null {
  for (const view of CARD_VIEWS) {
    if (view.button === button) {
      return view.card;
    }
  }
  return null;
}

/**
 * Handles clicks on the board, including clicks on nested card images.
 *
 * @param event - Click event from the board.
 */
function selectCard(event: MouseEvent): void {
  const TARGET: HTMLElement | null = event.target as HTMLElement | null;
  if (!TARGET || activeRound === null || isExitDialogOpen()) {
    return;
  }
  const BUTTON: HTMLButtonElement | null = TARGET.closest('.memory-card') as HTMLButtonElement | null;
  if (!BUTTON) {
    return;
  }
  const CARD: MemoryCard | null = findCard(BUTTON);
  if (CARD) {
    activeRound.select(CARD);
  }
}

/** Connects one click listener to the entire board. */
export function initGameBoard(): void {
  BOARD.addEventListener('click', selectCard);
}

/**
 * Starts a fresh round and renders its paired deck.
 *
 * @param settings - Validated game configuration.
 */
export function prepareBoard(settings: GameSettings): void {
  clearBoard();
  const CARDS: MemoryCard[] = createDeck(settings);
  const ROUND: MemoryRound = new MemoryRound(CARDS, refreshBoard, settings.playerColor);
  activeRound = ROUND;
  configureBoard(settings);
  for (const card of CARDS) {
    BOARD.appendChild(createCardView(card));
  }
  refreshBoard();
}

/**
 * Cancels the active round before removing its elements.
 */
export function clearBoard(): void {
  closeExitDialog();
  hideResult();
  if (activeRound !== null) {
    activeRound.dispose();
  }
  activeRound = null;
  CARD_VIEWS.length = 0;
  BOARD.textContent = '';
  delete BOARD.dataset.phase;
  STATUS.textContent = '';
}
