/**
 * Retrieves a required DOM element and verifies its element type.
 *
 * @param selector - CSS selector for the element.
 * @param elementType - Expected DOM constructor.
 * @returns The verified element.
 */
export function requireElement<T extends Element>(
  selector: string, elementType: { new(): T }
): T {
  const ELEMENT: Element | null = document.querySelector(selector);
  if (!(ELEMENT instanceof elementType)) {
    throw new Error(`Missing or invalid element: ${selector}`);
  }
  return ELEMENT;
}
