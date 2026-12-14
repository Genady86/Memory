import { PLAYER_LABELS } from './themes';
import type { RoundState, Theme } from './types';
import { closeExitDialog } from './exit-dialog';

const SCREEN: HTMLElement = document.getElementById('result-screen') as HTMLElement;
const GAME: HTMLElement = document.getElementById('game-screen') as HTMLElement;
const TITLE: HTMLElement = document.getElementById('result-title') as HTMLElement;
const OUTCOME: HTMLElement = document.getElementById('result-outcome') as HTMLElement;
const BLUE: HTMLElement = document.getElementById('result-blue-score') as HTMLElement;
const ORANGE: HTMLElement = document.getElementById('result-orange-score') as HTMLElement;
const DETAILS: HTMLElement = document.getElementById('result-details') as HTMLElement;
const CONTINUE: HTMLButtonElement = document.getElementById('show-result-button') as HTMLButtonElement;
const BACK: HTMLButtonElement = document.getElementById('result-home-button') as HTMLButtonElement;
const CONFETTI: HTMLElement = document.getElementById('result-confetti') as HTMLElement;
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

/** Reveals the winner or draw after the final score. */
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
  SCREEN.dataset.outcome = state.outcome === null ? 'draw' : state.outcome;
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
