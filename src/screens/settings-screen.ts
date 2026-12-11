import { clearBoard, prepareBoard } from './game-board';
import { requireElement } from '../dom';
import { completeSettings, readSelection } from '../game/settings-selection';
import type { GameSettings, SettingsSelection } from '../types/settings';
import { updatePreview, updateSummary } from './settings-preview';
import { initResultScreen } from './result-screen';

const FORM: HTMLFormElement = requireElement('#settings-form', HTMLFormElement);
const START_GAME: HTMLButtonElement = requireElement('#start-game-button', HTMLButtonElement);
const SETTINGS_SCREEN: HTMLElement = requireElement('#settings-screen', HTMLElement);
const SETTINGS_TITLE: HTMLElement = requireElement('#settings-title', HTMLElement);
const GAME_SCREEN: HTMLElement = requireElement('#game-screen', HTMLElement);
const GAME_TITLE: HTMLElement = requireElement('#game-title', HTMLElement);
const RETURN_BUTTON: HTMLButtonElement = requireElement('#return-settings-button', HTMLButtonElement);

/**
 * Returns the current validated settings for the upcoming game module.
 *
 * @returns Complete settings or null when choices are missing.
 */
export function getGameSettings(): GameSettings | null {
  return completeSettings(readSelection(FORM));
}

/**
 * Synchronizes preview, summary and availability of the start button.
 */
function refreshSettings(): void {
  const SELECTION: SettingsSelection = readSelection(FORM);
  updatePreview(SELECTION);
  updateSummary(SELECTION);
  START_GAME.disabled = completeSettings(SELECTION) === null;
}

/**
 * Opens the game setup handoff with a validated configuration.
 *
 * @param settings - Complete game configuration.
 */
function openGameSetup(settings: GameSettings): void {
  prepareBoard(settings);
  SETTINGS_SCREEN.hidden = true;
  GAME_SCREEN.hidden = false;
  GAME_TITLE.focus();
}

/**
 * Handles a valid form submission and blocks incomplete selections.
 *
 * @param event - Settings form submission.
 */
function startGame(event: SubmitEvent): void {
  event.preventDefault();
  const SETTINGS: GameSettings | null = getGameSettings();
  if (!SETTINGS) {
    return;
  }
  openGameSetup(SETTINGS);
}

/**
 * Returns to settings without losing the current choices.
 */
function returnToSettings(): void {
  clearBoard();
  GAME_SCREEN.hidden = true;
  SETTINGS_SCREEN.hidden = false;
  SETTINGS_TITLE.focus();
}

/** Returns from the completed round to the home screen. */
function returnToHome(): void {
  clearBoard();
  GAME_SCREEN.hidden = true;
  SETTINGS_SCREEN.hidden = true;
  requireElement('#home-screen', HTMLElement).hidden = false;
  FORM.reset();
  refreshSettings();
  requireElement('#start-button', HTMLButtonElement).focus();
}

/**
 * Connects settings controls and initializes their state.
 */
export function initSettingsScreen(): void {
  FORM.addEventListener('change', refreshSettings);
  FORM.addEventListener('submit', startGame);
  RETURN_BUTTON.addEventListener('click', returnToSettings);
  initResultScreen(returnToHome);
  refreshSettings();
}
