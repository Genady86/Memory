import { BOARD_LABELS, DEFAULT_PREVIEW_THEME, PLAYER_LABELS, THEME_LABELS } from '../config/themes';
import { requireElement } from '../dom';
import type { SettingsSelection, Theme } from '../types/settings';

const PREVIEW: HTMLElement = requireElement('#theme-preview', HTMLElement);
const PREVIEW_TITLE: HTMLElement = requireElement('#preview-title', HTMLElement);
const PREVIEW_PLAYER: HTMLElement = requireElement('#preview-player', HTMLElement);
const PREVIEW_BOARD: HTMLElement = requireElement('#preview-board', HTMLElement);
const SUMMARY_THEME: HTMLElement = requireElement('#summary-theme', HTMLElement);
const SUMMARY_PLAYER: HTMLElement = requireElement('#summary-player', HTMLElement);
const SUMMARY_BOARD: HTMLElement = requireElement('#summary-board', HTMLElement);

/**
 * Shows only the artwork belonging to the active preview theme.
 *
 * @param theme - Theme used for the illustration.
 */
function showThemeArtwork(theme: Theme): void {
  const ARTWORK: NodeListOf<HTMLElement> = PREVIEW.querySelectorAll('[data-preview-art]');
  ARTWORK.forEach((element: HTMLElement): void => {
    element.hidden = element.dataset.previewArt !== theme;
  });
}

/**
 * Applies the current theme and selected options to the preview.
 *
 * @param selection - Current form selection.
 */
export function updatePreview(selection: SettingsSelection): void {
  const THEME: Theme = selection.theme ?? DEFAULT_PREVIEW_THEME;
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
  SUMMARY_THEME.dataset.selected = String(Boolean(selection.theme));
  SUMMARY_PLAYER.dataset.selected = String(Boolean(selection.playerColor));
  SUMMARY_BOARD.dataset.selected = String(Boolean(selection.boardSize));
}
