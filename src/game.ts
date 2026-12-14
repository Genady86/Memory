import { BOARD_LABELS, PLAYER_LABELS, THEME_LABELS } from './themes';
import { createDeck, renderCard, updateCard } from './cards';
import type { MemoryCard, GameSettings, Theme, PlayerColor, PlayerScores, RoundState, RoundPhase, RoundOutcome } from './types';
import { showResult, hideResult } from './game-over';
import { closeExitDialog, isExitDialogOpen } from './exit-dialog';

export const REVEAL_DELAY: number = 1000;
export const FLIP_DELAY: number = 450;
const PAIR_SIZE: number = 2;
const POINTS_PER_PAIR: number = 1;

/** Controls one memory round. */
export class MemoryRound {
  private phase: RoundPhase = 'ready';
  private first: MemoryCard | null = null;
  private matchedPairs: number = 0;
  private currentPlayer: PlayerColor;
  private readonly scores: PlayerScores = { blue: 0, orange: 0 };
  private timer: number | null = null;
  private readonly cards: MemoryCard[];
  private readonly onChange: () => void;

  /**
   * Starts a new round.
   *
   * @param cards - Cards belonging to this round.
   * @param onChange - Updates the view after a change.
   * @param startingPlayer - Player selected in settings.
   */
  constructor(cards: MemoryCard[], onChange: () => void, startingPlayer: PlayerColor) {
    this.currentPlayer = startingPlayer;
    this.cards = cards;
    this.onChange = onChange;
  }

  /**
   * Returns the current round summary.
   *
   * @returns Phase and pair counts.
   */
  getState(): RoundState {
    return {
      phase: this.phase,
      matchedPairs: this.matchedPairs,
      totalPairs: this.cards.length / PAIR_SIZE,
      currentPlayer: this.currentPlayer,
      scores: { blue: this.scores.blue, orange: this.scores.orange },
      outcome: this.getOutcome()
    };
  }

  /**
   * Checks if a card can be selected.
   *
   * @param card - Card to check.
   * @returns Whether selection is allowed.
   */
  canSelect(card: MemoryCard): boolean {
    const CAN_PLAY: boolean = this.phase === 'ready' || this.phase === 'one-open';
    if (!CAN_PLAY || !this.cards.includes(card)) {
      return false;
    }
    return !card.isFlipped && !card.isMatched;
  }

  /**
   * Reveals a valid card and compares it with the first selection.
   *
   * @param card - Selected card.
   * @returns Whether the selection was accepted.
   */
  select(card: MemoryCard): boolean {
    if (!this.canSelect(card)) {
      return false;
    }
    card.isFlipped = true;
    if (this.first === null) {
      this.first = card;
      this.setPhase('one-open');
    } else {
      this.comparePair(this.first, card);
    }
    return true;
  }

  /**
   * Stops the round and clears its timer.
   */
  dispose(): void {
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    this.first = null;
    this.phase = 'disposed';
  }

  /**
   * Updates the phase and notifies the view.
   *
   * @param phase - New interaction phase.
   */
  private setPhase(phase: RoundPhase): void {
    this.phase = phase;
    this.onChange();
  }

  /**
   * Compares the two selected cards.
   *
   * @param first - First revealed card.
   * @param second - Second revealed card.
   */
  private comparePair(first: MemoryCard, second: MemoryCard): void {
    this.first = null;
    if (first.motif.id === second.motif.id) {
      this.markPair(first, second);
      return;
    }
    this.setPhase('checking');
    this.schedule((): void => this.closePair(first, second), REVEAL_DELAY);
  }

  /**
   * Marks a matching pair, adds a point and waits for the flip.
   *
   * @param first - First matching card.
   * @param second - Second matching card.
   */
  private markPair(first: MemoryCard, second: MemoryCard): void {
    first.isMatched = true;
    second.isMatched = true;
    this.matchedPairs++;
    this.scores[this.currentPlayer] += POINTS_PER_PAIR;
    this.setPhase('checking');
    this.schedule((): void => this.finishTurn(), FLIP_DELAY);
  }

  /**
   * Covers a wrong pair and keeps the board locked.
   *
   * @param first - First mismatching card.
   * @param second - Second mismatching card.
   */
  private closePair(first: MemoryCard, second: MemoryCard): void {
    first.isFlipped = false;
    second.isFlipped = false;
    this.setPhase('closing');
    this.schedule((): void => this.finishMismatch(), FLIP_DELAY);
  }

  /**
   * Changes the active player after the closing animation.
   */
  private finishMismatch(): void {
    if (this.currentPlayer === 'blue') {
      this.currentPlayer = 'orange';
    } else {
      this.currentPlayer = 'blue';
    }
    this.finishTurn();
  }

  /**
   * Determines the winner only after the round is complete.
   *
   * @returns Winning color, draw, or null during play.
   */
  private getOutcome(): RoundOutcome {
    if (this.phase !== 'complete') {
      return null;
    }
    if (this.scores.blue === this.scores.orange) {
      return 'draw';
    }
    if (this.scores.blue > this.scores.orange) {
      return 'blue';
    }
    return 'orange';
  }

  /**
   * Ends the round if all pairs are found, otherwise unlocks the board.
   */
  private finishTurn(): void {
    const TOTAL_PAIRS: number = this.cards.length / PAIR_SIZE;
    if (this.matchedPairs === TOTAL_PAIRS) {
      this.setPhase('complete');
    } else {
      this.setPhase('ready');
    }
  }

  /**
   * Starts a timer that runs only while it belongs to this round.
   *
   * @param callback - Action after the delay.
   * @param delay - Waiting time in milliseconds.
   */
  private schedule(callback: () => void, delay: number): void {
    if (this.phase === 'disposed') {
      return;
    }
    const TIMER: number = window.setTimeout((): void => {
      if (this.timer === TIMER && this.phase !== 'disposed') {
        this.timer = null;
        callback();
      }
    }, delay);
    this.timer = TIMER;
  }
}

const SCREEN: HTMLElement = document.getElementById('game-screen') as HTMLElement;
const BOARD: HTMLElement = document.getElementById('memory-board') as HTMLElement;
const SUMMARY: HTMLElement = document.getElementById('game-summary') as HTMLElement;
const STATUS: HTMLElement = document.getElementById('round-status') as HTMLElement;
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

const BLUE_SCORE: HTMLElement = document.getElementById('blue-score') as HTMLElement;
const ORANGE_SCORE: HTMLElement = document.getElementById('orange-score') as HTMLElement;
const CURRENT_PLAYER: HTMLElement = document.getElementById('current-player') as HTMLElement;

/**
 * Displays the current scores and the active player.
 *
 * @param state - Snapshot of the round state.
 */
export function updateScore(state: RoundState): void {
  BLUE_SCORE.textContent = String(state.scores.blue);
  ORANGE_SCORE.textContent = String(state.scores.orange);
  CURRENT_PLAYER.textContent = PLAYER_LABELS[state.currentPlayer];
  SCREEN.dataset.player = state.currentPlayer;
}
