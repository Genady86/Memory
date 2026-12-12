import type { MemoryCard } from '../types/card';
import type { PlayerColor } from '../types/settings';

/** Final outcome of a completed round. */
export type RoundOutcome = PlayerColor | 'draw' | null;

/** Current interaction phase of a memory round. */
export type RoundPhase = 'ready' | 'one-open' | 'checking' | 'closing' | 'complete' | 'disposed';

/** Points earned by the two players. */
export interface PlayerScores {
  blue: number;
  orange: number;
}

/** Observable round state. */
export interface RoundState {
  phase: RoundPhase;
  matchedPairs: number;
  totalPairs: number;
  currentPlayer: PlayerColor;
  scores: PlayerScores;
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
  private readonly scores: PlayerScores = { blue: 0, orange: 0 };
  private timer: number | null = null;
  private readonly cards: MemoryCard[];
  private readonly onChange: () => void;

  /**
   * Creates a round from a fresh paired deck.
   *
   * @param cards - Cards belonging to this round.
   * @param onChange - Notification after each state transition.
   * @param startingPlayer - Player selected in settings.
   */
  constructor(cards: MemoryCard[], onChange: () => void, startingPlayer: PlayerColor) {
    this.currentPlayer = startingPlayer;
    this.cards = cards;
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
      scores: { blue: this.scores.blue, orange: this.scores.orange },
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
    const CAN_PLAY: boolean = this.phase === 'ready' || this.phase === 'one-open';
    if (!CAN_PLAY || !this.hasCard(card)) {
      return false;
    }
    return !card.isFlipped && !card.isMatched;
  }

  /**
   * Checks that a card belongs to this round.
   *
   * @param card - Candidate card.
   * @returns Whether the exact card object belongs to this deck.
   */
  private hasCard(card: MemoryCard): boolean {
    for (const item of this.cards) {
      if (item === card) {
        return true;
      }
    }
    return false;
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
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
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
    if (this.currentPlayer === 'blue') {
      this.currentPlayer = 'orange';
    } else {
      this.currentPlayer = 'blue';
    }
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
    if (this.scores.blue > this.scores.orange) {
      return 'blue';
    }
    return 'orange';
  }

  /**
   * Unlocks the board or completes the round when every pair is found.
   */
  private finishTurn(): void {
    const TOTAL_PAIRS: number = this.cards.length / PAIR_SIZE;
    if (this.matchedPairs === TOTAL_PAIRS) {
      this.setPhase('complete');
    } else {
      this.setPhase('ready');
    }
  }

  /**
   * Starts a timer that runs only while it belongs to this round.
   *
   * @param callback - Action after the delay.
   * @param delay - Waiting time in milliseconds.
   */
  private schedule(callback: () => void, delay: number): void {
    if (this.phase === 'disposed') {
      return;
    }
    const TIMER: number = window.setTimeout((): void => {
      if (this.timer === TIMER && this.phase !== 'disposed') {
        this.timer = null;
        callback();
      }
    }, delay);
    this.timer = TIMER;
  }
}
