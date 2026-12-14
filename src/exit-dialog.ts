const DIALOG: HTMLDialogElement = document.getElementById('exit-dialog') as HTMLDialogElement;
const EXIT: HTMLButtonElement = document.getElementById('return-settings-button') as HTMLButtonElement;
const CANCEL: HTMLButtonElement = document.getElementById('cancel-exit-button') as HTMLButtonElement;
const CONFIRM: HTMLButtonElement = document.getElementById('confirm-exit-button') as HTMLButtonElement;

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
