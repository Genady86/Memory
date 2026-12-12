import { assetUrl } from '../config/card-catalog';
import { requireTemplate } from '../dom';
import type { MemoryCard } from '../types/card';

const TEMPLATE: HTMLTemplateElement = requireTemplate('card-template');

/**
 * Returns a card label without exposing covered motifs.
 *
 * @param card - Card model.
 * @returns Accessible label.
 */
function getCardLabel(card: MemoryCard): string {
  const PREFIX: string = `Card ${card.id + 1}`;
  if (card.isMatched) {
    return `${PREFIX}: ${card.motif.label}, matched`;
  }
  if (card.isFlipped) {
    return `${PREFIX}: ${card.motif.label}`;
  }
  return `${PREFIX}, covered`;
}

/**
 * Synchronizes a card button with its model and available actions.
 *
 * @param button - Card element.
 * @param card - Card model.
 * @param selectable - Whether the round accepts this selection.
 */
export function updateCard(button: HTMLButtonElement, card: MemoryCard, selectable: boolean): void {
  button.classList.toggle('is-flipped', card.isFlipped);
  button.classList.toggle('is-matched', card.isMatched);
  button.setAttribute('aria-pressed', String(card.isFlipped));
  button.setAttribute('aria-disabled', String(!selectable));
  button.setAttribute('aria-label', getCardLabel(card));
  button.tabIndex = card.isMatched ? -1 : 0;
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
 * Clones the button from the HTML card template.
 *
 * @returns A new card button.
 */
function cloneCardButton(): HTMLButtonElement {
  const SOURCE: Element | null = TEMPLATE.content.firstElementChild;
  if (!SOURCE) {
    throw new Error('Missing card template content');
  }
  const BUTTON: Node = SOURCE.cloneNode(true);
  if (!(BUTTON instanceof HTMLButtonElement)) {
    throw new Error('Invalid card template');
  }
  return BUTTON;
}

/**
 * Creates a card button from the separate HTML template.
 *
 * @param card - Card model.
 * @returns Interactive card element.
 */
export function renderCard(card: MemoryCard): HTMLButtonElement {
  const BUTTON: HTMLButtonElement = cloneCardButton();
  BUTTON.dataset.cardId = String(card.id);
  BUTTON.dataset.motif = card.motif.id;
  setCardImages(BUTTON, card);
  updateCard(BUTTON, card, true);
  return BUTTON;
}
