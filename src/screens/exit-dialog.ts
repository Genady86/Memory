import { requireElement } from '../dom';

const DIALOG: HTMLDialogElement = requireElement('#exit-dialog', HTMLDialogElement);
const EXIT: HTMLButtonElement = requireElement('#return-settings-button', HTMLButtonElement);
const CANCEL: HTMLButtonElement = requireElement('#cancel-exit-button', HTMLButtonElement);
const CONFIRM: HTMLButtonElement = requireElement('#confirm-exit-button', HTMLButtonElement);

/** Opens the exit confirmation without changing the round. */
function openExitDialog(): void {
  if (!DIALOG.open) {
    DIALOG.showModal();
    CANCEL.focus();
  }
}

/** Closes the dialog without leaving the round. */
export function closeExitDialog(): void {
  if (DIALOG.open) {
    DIALOG.close();
  }
}

/**
 * Reports whether card input should be blocked by the dialog.
 *
 * @returns Whether the confirmation is open.
 */
export function isExitDialogOpen(): boolean {
  return DIALOG.open;
}

/**
 * Connects the exit confirmation buttons.
 *
 * @param onExit - Callback for a confirmed exit.
 */
export function initExitDialog(onExit: () => void): void {
  EXIT.addEventListener('click', openExitDialog);
  CANCEL.addEventListener('click', closeExitDialog);
  CONFIRM.addEventListener('click', (): void => {
    closeExitDialog();
    onExit();
  });
}
