import type { BoardSize, GameSettings, PlayerColor, SettingsSelection, Theme } from '../types/settings';

/**
 * Validates a theme value from the settings form.
 *
 * @param value - Untrusted form value.
 * @returns The selected theme or null.
 */
function parseTheme(value: FormDataEntryValue | null): Theme | null {
  if (value === 'code-vibes' || value === 'games' ||
      value === 'da-projects' || value === 'food') {
    return value;
  }
  return null;
}

/**
 * Validates the selected player color.
 *
 * @param value - Untrusted form value.
 * @returns The player color or null.
 */
function parsePlayer(value: FormDataEntryValue | null): PlayerColor | null {
  return value === 'blue' || value === 'orange' ? value : null;
}

/**
 * Validates the selected board size.
 *
 * @param value - Untrusted form value.
 * @returns The board size or null.
 */
function parseBoard(value: FormDataEntryValue | null): BoardSize | null {
  return value === '4x4' || value === '4x6' || value === '6x6' ? value : null;
}

/**
 * Reads and validates the three independent form choices.
 *
 * @param form - Settings form.
 * @returns Current selection, including missing values.
 */
export function readSelection(form: HTMLFormElement): SettingsSelection {
  const DATA: FormData = new FormData(form);
  return {
    theme: parseTheme(DATA.get('theme')),
    playerColor: parsePlayer(DATA.get('player')),
    boardSize: parseBoard(DATA.get('board'))
  };
}

/**
 * Converts a complete selection to a valid game configuration.
 *
 * @param selection - Current selection.
 * @returns Complete settings or null.
 */
export function completeSettings(selection: SettingsSelection): GameSettings | null {
  if (!selection.theme || !selection.playerColor || !selection.boardSize) {
    return null;
  }
  return {
    theme: selection.theme,
    playerColor: selection.playerColor,
    boardSize: selection.boardSize
  };
}
