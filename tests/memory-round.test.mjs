import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MemoryRound, REVEAL_DELAY, FLIP_DELAY } from '../src/game/memory-round.ts';

function fixture(pairCount = 3) {
  const cards = Array.from({ length: pairCount * 2 }, (_, id) => ({
    id, motif: { id: String(Math.floor(id / 2)), label: 'Motif', image: '' },
    isFlipped: false, isMatched: false
  }));
  const pending = new Map();
  let nextId = 0;
  let notifications = 0;
  const scheduler = {
    set(callback, delay) {
      const id = ++nextId;
      pending.set(id, { callback, delay });
      return id;
    },
    clear(id) { pending.delete(id); }
  };
  const round = new MemoryRound(cards, scheduler, () => notifications++);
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
  assert.deepEqual(round.getState(), { phase: 'ready', matchedPairs: 0, totalPairs: 3 });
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
    assert.deepEqual(round.getState(), { phase: 'complete', matchedPairs: count, totalPairs: count });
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
