/**
 * Retrieves an existing element by its unique ID.
 *
 * @param id - ID of the element.
 * @returns The required HTML element.
 */
function getElement(id: string): HTMLElement {
  const ELEMENT: HTMLElement | null = document.getElementById(id);
  if (!ELEMENT) {
    throw new Error(`Missing element: ${id}`);
  }
  return ELEMENT;
}

const HOME_SCREEN: HTMLElement = getElement('home-screen');
const SETTINGS_SCREEN: HTMLElement = getElement('settings-screen');
const SETTINGS_TITLE: HTMLElement = getElement('settings-title');
const START_BUTTON: HTMLElement = getElement('start-button');
const BACK_BUTTON: HTMLElement = getElement('back-button');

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
