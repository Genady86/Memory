import { BOARD_LABELS, DEFAULT_PREVIEW_THEME, PLAYER_LABELS, THEME_LABELS } from './themes';
import type { BoardSize, GameSettings, PlayerColor, SettingsSelection, Theme } from './types';
import { clearBoard, prepareBoard, initGameBoard } from './game';
import { initResultScreen } from './game-over';
import { initExitDialog } from './exit-dialog';

const HOME_SCREEN: HTMLElement = document.getElementById('home-screen') as HTMLElement;
const SETTINGS_SCREEN: HTMLElement = document.getElementById('settings-screen') as HTMLElement;
const SETTINGS_TITLE: HTMLElement = document.getElementById('settings-title') as HTMLElement;
const START_BUTTON: HTMLButtonElement = document.getElementById('start-button') as HTMLButtonElement;
const BACK_BUTTON: HTMLButtonElement = document.getElementById('back-button') as HTMLButtonElement;

/**
 * Opens the settings screen and moves keyboard focus to its heading.
 */
function openSettings(): void {
  HOME_SCREEN.hidden = true;
  SETTINGS_SCREEN.hidden = false;
  SETTINGS_TITLE.focus();
}

/**
 * Returns to the home screen and restores focus to the play button.
 */
function openHome(): void {
  SETTINGS_SCREEN.hidden = true;
  HOME_SCREEN.hidden = false;
  START_BUTTON.focus();
}

/**
 * Connects the home and settings navigation buttons.
 */
export function initHomeScreen(): void {
  START_BUTTON.addEventListener('click', openSettings);
  BACK_BUTTON.addEventListener('click', openHome);
}

/**
 * Validates a theme value from the settings form.
 *
 * @param value - Value from the form.
 * @returns The selected theme or null.
 */
function parseTheme(value: string | null): Theme | null {
  if (value === 'code-vibes' || value === 'games' ||
      value === 'da-projects' || value === 'food') {
    return value;
  }
  return null;
}

/**
 * Validates the selected player color.
 *
 * @param value - Value from the form.
 * @returns The player color or null.
 */
function parsePlayer(value: string | null): PlayerColor | null {
  if (value === 'blue' || value === 'orange') {
    return value;
  }
  return null;
}

/**
 * Validates the selected board size.
 *
 * @param value - Value from the form.
 * @returns The board size or null.
 */
function parseBoard(value: string | null): BoardSize | null {
  if (value === '4x4' || value === '4x6' || value === '6x6') {
    return value;
  }
  return null;
}

/**
 * Reads the checked radio button in a group.
 *
 * @param form - Settings form.
 * @param name - Radio group name.
 * @returns Selected value or null.
 */
function readRadio(form: HTMLFormElement, name: string): string | null {
  const INPUT: Element | null = form.querySelector(`input[name="${name}"]:checked`);
  if (INPUT instanceof HTMLInputElement) {
    return INPUT.value;
  }
  return null;
}

/**
 * Reads the three settings.
 *
 * @param form - Settings form.
 * @returns Current selection, including missing values.
 */
export function readSelection(form: HTMLFormElement): SettingsSelection {
  return {
    theme: parseTheme(readRadio(form, 'theme')),
    playerColor: parsePlayer(readRadio(form, 'player')),
    boardSize: parseBoard(readRadio(form, 'board'))
  };
}

/**
 * Returns game settings when all choices are valid.
 *
 * @param selection - Current selection.
 * @returns Complete settings or null.
 */
export function completeSettings(selection: SettingsSelection): GameSettings | null {
  if (selection.theme === null || selection.playerColor === null || selection.boardSize === null) {
    return null;
  }
  return {
    theme: selection.theme,
    playerColor: selection.playerColor,
    boardSize: selection.boardSize
  };
}

const PREVIEW: HTMLElement = document.getElementById('theme-preview') as HTMLElement;
const PREVIEW_TITLE: HTMLElement = document.getElementById('preview-title') as HTMLElement;
const PREVIEW_PLAYER: HTMLElement = document.getElementById('preview-player') as HTMLElement;
const PREVIEW_BOARD: HTMLElement = document.getElementById('preview-board') as HTMLElement;
const SUMMARY_THEME: HTMLElement = document.getElementById('summary-theme') as HTMLElement;
const SUMMARY_PLAYER: HTMLElement = document.getElementById('summary-player') as HTMLElement;
const SUMMARY_BOARD: HTMLElement = document.getElementById('summary-board') as HTMLElement;

/**
 * Shows only the artwork belonging to the active preview theme.
 *
 * @param theme - Theme used for the illustration.
 */
function showThemeArtwork(theme: Theme): void {
  const ARTWORK: NodeListOf<Element> = PREVIEW.querySelectorAll('[data-preview-art]');
  for (let index: number = 0; index < ARTWORK.length; index++) {
    const ELEMENT: Element = ARTWORK[index];
    if (ELEMENT instanceof HTMLElement) {
      ELEMENT.hidden = ELEMENT.dataset.previewArt !== theme;
    }
  }
}

/**
 * Applies the current theme and selected options to the preview.
 *
 * @param selection - Current form selection.
 */
export function updatePreview(selection: SettingsSelection): void {
  const THEME: Theme = selection.theme === null ? DEFAULT_PREVIEW_THEME : selection.theme;
  SETTINGS_SCREEN.dataset.theme = selection.theme === null ? '' : selection.theme;
  PREVIEW.dataset.theme = THEME;
  PREVIEW_TITLE.textContent = THEME_LABELS[THEME];
  PREVIEW_PLAYER.textContent = selection.playerColor ? PLAYER_LABELS[selection.playerColor] : 'Player';
  PREVIEW_BOARD.textContent = selection.boardSize ? BOARD_LABELS[selection.boardSize] : 'Board size';
  showThemeArtwork(THEME);
}

/**
 * Updates the three read-only summary chips.
 *
 * @param selection - Current form selection.
 */
export function updateSummary(selection: SettingsSelection): void {
  SUMMARY_THEME.textContent = selection.theme ? THEME_LABELS[selection.theme] : 'Theme';
  SUMMARY_PLAYER.textContent = selection.playerColor ? PLAYER_LABELS[selection.playerColor] : 'Player';
  SUMMARY_BOARD.textContent = selection.boardSize ? BOARD_LABELS[selection.boardSize] : 'Board size';
  SUMMARY_THEME.dataset.selected = String(selection.theme !== null);
  SUMMARY_PLAYER.dataset.selected = String(selection.playerColor !== null);
  SUMMARY_BOARD.dataset.selected = String(selection.boardSize !== null);
}

const FORM: HTMLFormElement = document.getElementById('settings-form') as HTMLFormElement;
const START_GAME: HTMLButtonElement = document.getElementById('start-game-button') as HTMLButtonElement;
const GAME_SCREEN: HTMLElement = document.getElementById('game-screen') as HTMLElement;
const GAME_TITLE: HTMLElement = document.getElementById('game-title') as HTMLElement;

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
  HOME_SCREEN.hidden = false;
  FORM.reset();
  refreshSettings();
  START_BUTTON.focus();
}

/**
 * Connects settings controls and initializes their state.
 */
export function initSettingsScreen(): void {
  initGameBoard();
  FORM.addEventListener('change', refreshSettings);
  FORM.addEventListener('submit', startGame);
  initExitDialog(returnToSettings);
  initResultScreen(returnToHome);
  refreshSettings();
}
