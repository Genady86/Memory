import { PLAYER_LABELS } from '../config/themes';
import { requireElement } from '../dom';
import type { RoundState } from '../game/memory-round';

const SCREEN: HTMLElement = requireElement('#game-screen', HTMLElement);
const BLUE_SCORE: HTMLElement = requireElement('#blue-score', HTMLElement);
const ORANGE_SCORE: HTMLElement = requireElement('#orange-score', HTMLElement);
const CURRENT_PLAYER: HTMLElement = requireElement('#current-player', HTMLElement);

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
