import { requireElement } from '../dom';

const HOME_SCREEN: HTMLElement = requireElement('#home-screen', HTMLElement);
const SETTINGS_SCREEN: HTMLElement = requireElement('#settings-screen', HTMLElement);
const SETTINGS_TITLE: HTMLElement = requireElement('#settings-title', HTMLElement);
const START_BUTTON: HTMLButtonElement = requireElement('#start-button', HTMLButtonElement);
const BACK_BUTTON: HTMLButtonElement = requireElement('#back-button', HTMLButtonElement);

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
