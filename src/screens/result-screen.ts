import { PLAYER_LABELS } from '../config/themes';
import { requireElement } from '../dom';
import type { RoundState } from '../game/memory-round';
import type { Theme } from '../types/settings';
import { closeExitDialog } from './exit-dialog';

const SCREEN: HTMLElement = requireElement('#result-screen', HTMLElement);
const GAME: HTMLElement = requireElement('#game-screen', HTMLElement);
const TITLE: HTMLElement = requireElement('#result-title', HTMLElement);
const OUTCOME: HTMLElement = requireElement('#result-outcome', HTMLElement);
const BLUE: HTMLElement = requireElement('#result-blue-score', HTMLElement);
const ORANGE: HTMLElement = requireElement('#result-orange-score', HTMLElement);
const DETAILS: HTMLElement = requireElement('#result-details', HTMLElement);
const CONTINUE: HTMLButtonElement = requireElement('#show-result-button', HTMLButtonElement);
const BACK: HTMLButtonElement = requireElement('#result-home-button', HTMLButtonElement);
const CONFETTI: HTMLElement = requireElement('#result-confetti', HTMLElement);
const RESULT_DELAY: number = 1600;

let timer: number | null = null;

/** Cancels the pending result transition. */
function cancelTimer(): void {
  if (timer !== null) {
    window.clearTimeout(timer);
    timer = null;
  }
}

/** Hides the completed result and cancels its transition. */
export function hideResult(): void {
  cancelTimer();
  SCREEN.hidden = true;
  CONFETTI.hidden = true;
  delete SCREEN.dataset.outcome;
  delete SCREEN.dataset.stage;
}

/** Reveals the winner or draw, keeping the final score visible. */
function revealResult(): void {
  cancelTimer();
  if (SCREEN.hidden || SCREEN.dataset.stage !== 'game-over') {
    return;
  }
  SCREEN.dataset.stage = 'outcome';
  DETAILS.hidden = false;
  CONTINUE.hidden = true;
  CONFETTI.hidden = SCREEN.dataset.outcome === 'draw';
  BACK.focus();
}

/**
 * Updates result content from the finished round.
 *
 * @param state - Completed round snapshot.
 * @param theme - Theme used for the round.
 */
function configureResult(state: RoundState, theme: Theme): void {
  SCREEN.dataset.theme = theme;
  SCREEN.dataset.outcome = state.outcome ?? 'draw';
  SCREEN.dataset.stage = 'game-over';
  BLUE.textContent = String(state.scores.blue);
  ORANGE.textContent = String(state.scores.orange);
  OUTCOME.textContent = state.outcome === 'blue' || state.outcome === 'orange'
    ? PLAYER_LABELS[state.outcome] : 'DRAW';
  DETAILS.hidden = true;
  CONTINUE.hidden = false;
  CONFETTI.hidden = true;
}

/**
 * Shows Game over and then the outcome of a completed round.
 *
 * @param state - Completed round snapshot.
 * @param theme - Theme used for the round.
 */
export function showResult(state: RoundState, theme: Theme): void {
  if (state.phase !== 'complete' || state.outcome === null || !SCREEN.hidden) {
    return;
  }
  closeExitDialog();
  configureResult(state, theme);
  GAME.hidden = true;
  SCREEN.hidden = false;
  TITLE.focus();
  timer = window.setTimeout(revealResult, RESULT_DELAY);
}

/**
 * Connects the result controls to the supplied navigation handler.
 *
 * @param onHome - Callback to return to the start screen.
 */
export function initResultScreen(onHome: () => void): void {
  CONTINUE.addEventListener('click', revealResult);
  BACK.addEventListener('click', onHome);
}
