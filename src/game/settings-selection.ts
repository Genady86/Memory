import type { BoardSize, GameSettings, PlayerColor, SettingsSelection, Theme } from '../types/settings';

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
