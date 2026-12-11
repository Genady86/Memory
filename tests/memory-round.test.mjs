import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MemoryCard } from '../src/types/card.ts';

let nextTimerId = 0;
const allTimers = new Map();
globalThis.window = {
  setTimeout(callback, delay) {
    const id = ++nextTimerId;
    allTimers.set(id, { callback, delay });
    return id;
  },
  clearTimeout(id) { allTimers.delete(id); }
};
import { MemoryRound, REVEAL_DELAY, FLIP_DELAY } from '../src/game/memory-round.ts';

function fixture(pairCount = 3, startingPlayer = 'blue') {
  allTimers.clear();
  const cards = Array.from({ length: pairCount * 2 }, (_, id) =>
    new MemoryCard(id, { id: String(Math.floor(id / 2)), label: 'Motif', image: '' })
  );
  const pending = allTimers;
  let notifications = 0;
  const round = new MemoryRound(cards, () => notifications++, startingPlayer);
  function tick(delay) {
    assert.equal(pending.size, 1);
    const [id, task] = pending.entries().next().value;
    assert.equal(task.delay, delay);
    pending.delete(id);
    task.callback();
    return task.callback;
  }
  return { cards, round, pending, tick, notifications: () => notifications };
}

test('round starts covered and ready', () => {
  const { cards, round } = fixture();
  assert.deepEqual(round.getState(), { phase: 'ready', matchedPairs: 0, totalPairs: 3, currentPlayer: 'blue', scores: { blue: 0, orange: 0 }, outcome: null });
  assert.ok(cards.every(card => !card.isFlipped && !card.isMatched && round.canSelect(card)));
});

test('first selection and duplicate clicks', () => {
  const { cards, round, notifications } = fixture();
  assert.equal(round.select(cards[0]), true);
  assert.equal(round.getState().phase, 'one-open');
  assert.equal(round.select(cards[0]), false);
  assert.equal(cards[0].isFlipped, true);
  assert.equal(notifications(), 1);
});

test('foreign cards are rejected', () => {
  const { cards, round } = fixture();
  assert.equal(round.select({ ...cards[0] }), false);
  assert.equal(round.getState().phase, 'ready');
});

test('matching cards remain open and cannot be selected again', () => {
  const { cards, round, tick } = fixture();
  round.select(cards[0]);
  round.select(cards[1]);
  assert.equal(round.getState().matchedPairs, 1);
  assert.ok(cards.slice(0, 2).every(card => card.isMatched && card.isFlipped));
  assert.equal(round.select(cards[2]), false);
  tick(FLIP_DELAY);
  assert.equal(round.getState().phase, 'ready');
  assert.equal(round.select(cards[0]), false);
  assert.equal(round.select(cards[2]), true);
});

test('mismatch locks input until both closing animations finish', () => {
  const { cards, round, tick } = fixture();
  round.select(cards[0]);
  round.select(cards[2]);
  assert.equal(round.getState().phase, 'checking');
  for (const card of cards) assert.equal(round.select(card), false);
  assert.equal(cards.filter(card => card.isFlipped).length, 2);
  tick(REVEAL_DELAY);
  assert.equal(round.getState().phase, 'closing');
  assert.ok(cards.every(card => !card.isFlipped));
  assert.equal(round.select(cards[4]), false);
  tick(FLIP_DELAY);
  assert.equal(round.getState().phase, 'ready');
  assert.equal(round.getState().matchedPairs, 0);
  assert.equal(round.select(cards[4]), true);
});

test('all supported pair counts complete exactly once', () => {
  for (const count of [8, 12, 18]) {
    const { cards, round, tick, pending } = fixture(count);
    for (let i = 0; i < cards.length; i += 2) {
      assert.equal(round.select(cards[i]), true);
      assert.equal(round.select(cards[i + 1]), true);
      tick(FLIP_DELAY);
    }
    assert.deepEqual(round.getState(), { phase: 'complete', matchedPairs: count, totalPairs: count, currentPlayer: 'blue', scores: { blue: count, orange: 0 }, outcome: 'blue' });
    assert.ok(cards.every(card => card.isMatched && card.isFlipped && !round.canSelect(card)));
    assert.equal(round.select(cards[0]), false);
    assert.equal(pending.size, 0);
  }
});

test('disposing during mismatch invalidates even a stale callback', () => {
  const { cards, round, pending, notifications } = fixture();
  round.select(cards[0]);
  round.select(cards[2]);
  const stale = [...pending.values()][0].callback;
  const before = notifications();
  round.dispose();
  round.dispose();
  stale();
  assert.equal(pending.size, 0);
  assert.equal(round.getState().phase, 'disposed');
  assert.equal(round.select(cards[4]), false);
  assert.equal(notifications(), before);
});

test('disposing during closing or match delay cancels pending work', () => {
  for (const match of [true, false]) {
    const { cards, round, tick, pending } = fixture();
    round.select(cards[0]);
    round.select(cards[match ? 1 : 2]);
    if (!match) tick(REVEAL_DELAY);
    const stale = [...pending.values()][0].callback;
    round.dispose();
    stale();
    assert.equal(round.getState().phase, 'disposed');
    assert.equal(pending.size, 0);
  }
});

test('obsolete callbacks cannot unlock a later phase or a new round', () => {
  const old = fixture();
  old.round.select(old.cards[0]);
  old.round.select(old.cards[2]);
  const stale = old.tick(REVEAL_DELAY);
  stale();
  assert.equal(old.round.getState().phase, 'closing');
  old.round.dispose();
  const fresh = fixture();
  fresh.round.select(fresh.cards[0]);
  stale();
  assert.equal(fresh.round.getState().phase, 'one-open');
  assert.equal(fresh.cards.filter(card => card.isFlipped).length, 1);
});

test('both selected colors start at zero and keep their turn on a match', () => {
  for (const player of ['blue', 'orange']) {
    const { round, cards, tick } = fixture(3, player);
    assert.equal(round.getState().currentPlayer, player);
    assert.deepEqual(round.getState().scores, { blue: 0, orange: 0 });
    round.select(cards[0]);
    assert.equal(round.getState().scores[player], 0);
    round.select(cards[1]);
    assert.equal(round.getState().scores[player], 1);
    assert.equal(round.getState().outcome, null);
    tick(FLIP_DELAY);
    round.select(cards[0]); round.select(cards[1]);
    assert.equal(round.getState().scores[player], 1);
    assert.equal(round.getState().currentPlayer, player);
  }
});

test('mismatch switches only after closing with no points', () => {
  for (const player of ['blue', 'orange']) {
    const { round, cards, tick } = fixture(3, player);
    round.select(cards[0]); round.select(cards[2]);
    assert.equal(round.getState().currentPlayer, player);
    tick(REVEAL_DELAY);
    assert.equal(round.getState().currentPlayer, player);
    tick(FLIP_DELAY);
    assert.equal(round.getState().currentPlayer, player === 'blue' ? 'orange' : 'blue');
    assert.deepEqual(round.getState().scores, { blue: 0, orange: 0 });
  }
});

test('blue winner, orange winner and draw for every board and starter', () => {
  for (const count of [8, 12, 18]) {
    for (const firstPlayer of ['blue', 'orange']) {
      for (const firstScore of [count / 2 - 1, count / 2, count / 2 + 1]) {
        const { cards, round, tick } = fixture(count, firstPlayer);
        for (let i = 0; i < count; i++) {
          if (i === firstScore) {
            round.select(cards[2 * i]); round.select(cards[2 * i + 2]);
            tick(REVEAL_DELAY); tick(FLIP_DELAY);
          }
          round.select(cards[2 * i]); round.select(cards[2 * i + 1]);
          tick(FLIP_DELAY);
          const state = round.getState();
          assert.equal(state.scores.blue + state.scores.orange, i + 1);
          if (i < count - 1) assert.equal(state.outcome, null);
        }
        const secondPlayer = firstPlayer === 'blue' ? 'orange' : 'blue';
        const expected = firstScore === count / 2 ? 'draw' : firstScore > count / 2 ? firstPlayer : secondPlayer;
        assert.equal(round.getState().outcome, expected);
        assert.equal(round.getState().scores[firstPlayer], firstScore);
        assert.equal(round.getState().scores[secondPlayer], count - firstScore);
      }
    }
  }
});

test('score snapshots cannot mutate the round and fresh rounds reset', () => {
  const { round, cards, tick, pending } = fixture(3, 'orange');
  round.select(cards[0]); round.select(cards[1]); tick(FLIP_DELAY);
  round.getState().scores.orange = 99;
  assert.equal(round.getState().scores.orange, 1);
  round.select(cards[2]); round.select(cards[4]);
  tick(REVEAL_DELAY);
  const stale = [...pending.values()][0].callback;
  round.dispose(); stale();
  assert.equal(round.getState().currentPlayer, 'orange');
  const fresh = fixture(3, 'blue').round.getState();
  assert.deepEqual(fresh.scores, { blue: 0, orange: 0 });
  assert.equal(fresh.currentPlayer, 'blue');
  assert.equal(fresh.outcome, null);
});

test('a consumed timer callback cannot notify twice', () => {
  const { cards, round, tick, notifications } = fixture(1);
  round.select(cards[0]); round.select(cards[1]);
  const stale = tick(FLIP_DELAY);
  const before = notifications();
  stale();
  assert.equal(notifications(), before);
  assert.equal(round.getState().outcome, 'blue');
  assert.equal(round.getState().scores.blue, 1);
});

test('disposed round with one open card cannot accept further input', () => {
  const { cards, round, pending } = fixture();
  round.select(cards[0]);
  round.dispose();
  assert.equal(round.select(cards[1]), false);
  assert.equal(round.getState().matchedPairs, 0);
  assert.equal(pending.size, 0);
});

test('each card is a separate class instance', () => {
  const { cards } = fixture();
  assert.ok(cards.every(card => card instanceof MemoryCard));
  assert.notEqual(cards[0], cards[1]);
  cards[0].isFlipped = true;
  assert.equal(cards[1].isFlipped, false);
});
