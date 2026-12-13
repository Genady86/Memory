import { BOARD_LABELS, DEFAULT_PREVIEW_THEME, PLAYER_LABELS, THEME_LABELS } from '../config/themes';
import { requireElement } from '../dom';
import type { SettingsSelection, Theme } from '../types/settings';

const SETTINGS_SCREEN: HTMLElement = requireElement('settings-screen');
const PREVIEW: HTMLElement = requireElement('theme-preview');
const PREVIEW_TITLE: HTMLElement = requireElement('preview-title');
const PREVIEW_PLAYER: HTMLElement = requireElement('preview-player');
const PREVIEW_BOARD: HTMLElement = requireElement('preview-board');
const SUMMARY_THEME: HTMLElement = requireElement('summary-theme');
const SUMMARY_PLAYER: HTMLElement = requireElement('summary-player');
const SUMMARY_BOARD: HTMLElement = requireElement('summary-board');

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
