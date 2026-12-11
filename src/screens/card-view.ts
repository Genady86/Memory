import { assetUrl } from '../config/card-catalog';
import { requireElement } from '../dom';
import type { MemoryCard } from '../types/card';

const TEMPLATE: HTMLTemplateElement = requireElement('#card-template', HTMLTemplateElement);

/**
 * Synchronizes a card button with its current state.
 *
 * @param button - Card element.
 * @param card - Card model.
 */
function updateCard(button: HTMLButtonElement, card: MemoryCard): void {
  button.classList.toggle('is-flipped', card.isFlipped);
  button.classList.toggle('is-matched', card.isMatched);
  button.setAttribute('aria-pressed', String(card.isFlipped));
  button.setAttribute('aria-label', card.isFlipped
    ? `Card ${card.id + 1}: ${card.motif.label}`
    : `Card ${card.id + 1}, covered`);
}

/**
 * Sets the original motif and card back on the cloned template.
 *
 * @param button - Card element.
 * @param card - Card model.
 */
function setCardImages(button: HTMLButtonElement, card: MemoryCard): void {
  const FRONT: HTMLImageElement | null = button.querySelector('.memory-card__motif');
  const BACK: HTMLImageElement | null = button.querySelector('.memory-card__mark');
  if (!FRONT || !BACK) {
    throw new Error('Card template is incomplete');
  }
  FRONT.src = card.motif.image;
  BACK.src = assetUrl('icons/card-back-mark.png');
}

/**
 * Toggles a card for the M1.2 interaction preview.
 *
 * @param button - Card element.
 * @param card - Card model.
 */
function flipCard(button: HTMLButtonElement, card: MemoryCard): void {
  if (card.isMatched) {
    return;
  }
  card.isFlipped = !card.isFlipped;
  updateCard(button, card);
}

/**
 * Creates a native button from the HTML card template.
 *
 * @param card - Card model.
 * @returns Interactive card element.
 */
export function renderCard(card: MemoryCard): HTMLButtonElement {
  const BUTTON: Node | undefined = TEMPLATE.content.firstElementChild?.cloneNode(true);
  if (!(BUTTON instanceof HTMLButtonElement)) {
    throw new Error('Invalid card template');
  }
  BUTTON.dataset.cardId = String(card.id);
  BUTTON.dataset.motif = card.motif.id;
  setCardImages(BUTTON, card);
  updateCard(BUTTON, card);
  BUTTON.addEventListener('click', (): void => flipCard(BUTTON, card));
  return BUTTON;
}
