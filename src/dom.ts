/**
 * Finds an existing HTML element by its ID.
 *
 * @param id - ID without the hash sign.
 * @returns The HTML element.
 */
export function requireElement(id: string): HTMLElement {
  const ELEMENT: HTMLElement | null = document.getElementById(id);
  if (!ELEMENT) {
    throw new Error('Missing element: ' + id);
  }
  return ELEMENT;
}

/**
 * Finds an existing button.
 *
 * @param id - Button ID.
 * @returns The button.
 */
export function requireButton(id: string): HTMLButtonElement {
  const ELEMENT: HTMLElement = requireElement(id);
  if (!(ELEMENT instanceof HTMLButtonElement)) {
    throw new Error('Not a button: ' + id);
  }
  return ELEMENT;
}

/**
 * Finds an existing form.
 *
 * @param id - Form ID.
 * @returns The form.
 */
export function requireForm(id: string): HTMLFormElement {
  const ELEMENT: HTMLElement = requireElement(id);
  if (!(ELEMENT instanceof HTMLFormElement)) {
    throw new Error('Not a form: ' + id);
  }
  return ELEMENT;
}

/**
 * Finds an existing HTML template.
 *
 * @param id - Template ID.
 * @returns The template.
 */
export function requireTemplate(id: string): HTMLTemplateElement {
  const ELEMENT: HTMLElement = requireElement(id);
  if (!(ELEMENT instanceof HTMLTemplateElement)) {
    throw new Error('Not a template: ' + id);
  }
  return ELEMENT;
}

/**
 * Finds an existing dialog.
 *
 * @param id - Dialog ID.
 * @returns The dialog.
 */
export function requireDialog(id: string): HTMLDialogElement {
  const ELEMENT: HTMLElement = requireElement(id);
  if (!(ELEMENT instanceof HTMLDialogElement)) {
    throw new Error('Not a dialog: ' + id);
  }
  return ELEMENT;
}
