import type { MemoryCard } from '../types/card';
import type { PlayerColor } from '../types/settings';

/** Final outcome of a completed round. */
export type RoundOutcome = PlayerColor | 'draw' | null;

/** Current interaction phase of a memory round. */
export type RoundPhase = 'ready' | 'one-open' | 'checking' | 'closing' | 'complete' | 'disposed';

/** Timer abstraction for deterministic tests and browser integration. */
export interface RoundScheduler {
  set(callback: () => void, delay: number): number;
  clear(id: number): void;
}

/** Observable round state. */
export interface RoundState {
  phase: RoundPhase;
  matchedPairs: number;
  totalPairs: number;
  currentPlayer: PlayerColor;
  scores: Readonly<Record<PlayerColor, number>>;
  outcome: RoundOutcome;
}

export const REVEAL_DELAY: number = 1000;
export const FLIP_DELAY: number = 450;
const PAIR_SIZE: number = 2;
const POINTS_PER_PAIR: number = 1;

/** Manages card selection, matching and cancellation within one round. */
export class MemoryRound {
  private phase: RoundPhase = 'ready';
  private first: MemoryCard | null = null;
  private matchedPairs: number = 0;
  private currentPlayer: PlayerColor;
  private readonly scores: Record<PlayerColor, number> = { blue: 0, orange: 0 };
  private timer: number | null = null;
  private generation: number = 0;
  private readonly cards: MemoryCard[];
  private readonly scheduler: RoundScheduler;
  private readonly onChange: () => void;

  /**
   * Creates a round from a fresh paired deck.
   *
   * @param cards - Cards belonging to this round.
   * @param scheduler - Timer implementation.
   * @param onChange - Notification after each state transition.
   * @param startingPlayer - Player selected in settings.
   */
  constructor(cards: MemoryCard[], scheduler: RoundScheduler, onChange: () => void, startingPlayer: PlayerColor) {
    this.currentPlayer = startingPlayer;
    this.cards = cards;
    this.scheduler = scheduler;
    this.onChange = onChange;
  }

  /**
   * Returns the current round summary.
   *
   * @returns Phase and pair counts.
   */
  getState(): RoundState {
    return {
      phase: this.phase,
      matchedPairs: this.matchedPairs,
      totalPairs: this.cards.length / PAIR_SIZE,
      currentPlayer: this.currentPlayer,
      scores: { ...this.scores },
      outcome: this.getOutcome()
    };
  }

  /**
   * Determines whether a card can currently be selected.
   *
   * @param card - Candidate card.
   * @returns Whether selection is allowed.
   */
  canSelect(card: MemoryCard): boolean {
    const IS_OPEN: boolean = this.phase === 'ready' || this.phase === 'one-open';
    return IS_OPEN && this.cards.includes(card) && !card.isFlipped && !card.isMatched;
  }

  /**
   * Reveals a valid card and compares it with the first selection.
   *
   * @param card - Selected card.
   * @returns Whether the selection was accepted.
   */
  select(card: MemoryCard): boolean {
    if (!this.canSelect(card)) {
      return false;
    }
    card.isFlipped = true;
    if (this.first === null) {
      this.first = card;
      this.setPhase('one-open');
    } else {
      this.comparePair(this.first, card);
    }
    return true;
  }

  /**
   * Cancels pending work and permanently deactivates this round.
   */
  dispose(): void {
    this.generation++;
    if (this.timer !== null) {
      this.scheduler.clear(this.timer);
      this.timer = null;
    }
    this.first = null;
    this.phase = 'disposed';
  }

  /**
   * Updates the phase and notifies the view.
   *
   * @param phase - New interaction phase.
   */
  private setPhase(phase: RoundPhase): void {
    this.phase = phase;
    this.onChange();
  }

  /**
   * Compares two selected motifs and begins evaluation.
   *
   * @param first - First revealed card.
   * @param second - Second revealed card.
   */
  private comparePair(first: MemoryCard, second: MemoryCard): void {
    this.first = null;
    if (first.motif.id === second.motif.id) {
      this.markPair(first, second);
      return;
    }
    this.setPhase('checking');
    this.schedule((): void => this.closePair(first, second), REVEAL_DELAY);
  }

  /**
   * Permanently marks a matching pair and waits for the reveal animation.
   *
   * @param first - First matching card.
   * @param second - Second matching card.
   */
  private markPair(first: MemoryCard, second: MemoryCard): void {
    first.isMatched = true;
    second.isMatched = true;
    this.matchedPairs++;
    this.scores[this.currentPlayer] += POINTS_PER_PAIR;
    this.setPhase('checking');
    this.schedule((): void => this.finishTurn(), FLIP_DELAY);
  }

  /**
   * Turns a mismatched pair face down while retaining the input lock.
   *
   * @param first - First mismatching card.
   * @param second - Second mismatching card.
   */
  private closePair(first: MemoryCard, second: MemoryCard): void {
    first.isFlipped = false;
    second.isFlipped = false;
    this.setPhase('closing');
    this.schedule((): void => this.finishMismatch(), FLIP_DELAY);
  }

  /**
   * Changes the active player after the closing animation.
   */
  private finishMismatch(): void {
    this.currentPlayer = this.currentPlayer === 'blue' ? 'orange' : 'blue';
    this.finishTurn();
  }

  /**
   * Determines the winner only after the round is complete.
   *
   * @returns Winning color, draw, or null during play.
   */
  private getOutcome(): RoundOutcome {
    if (this.phase !== 'complete') {
      return null;
    }
    if (this.scores.blue === this.scores.orange) {
      return 'draw';
    }
    return this.scores.blue > this.scores.orange ? 'blue' : 'orange';
  }

  /**
   * Unlocks the board or completes the round when every pair is found.
   */
  private finishTurn(): void {
    const COMPLETE: boolean = this.matchedPairs === this.cards.length / PAIR_SIZE;
    this.setPhase(COMPLETE ? 'complete' : 'ready');
  }

  /**
   * Schedules a transition guarded against obsolete round callbacks.
   *
   * @param callback - Deferred state transition.
   * @param delay - Delay in milliseconds.
   */
  private schedule(callback: () => void, delay: number): void {
    if (this.phase === 'disposed') {
      return;
    }
    const GENERATION: number = ++this.generation;
    this.timer = this.scheduler.set((): void => {
      if (this.generation === GENERATION && this.phase !== 'disposed') {
        this.generation++;
        this.timer = null;
        callback();
      }
    }, delay);
  }
}
