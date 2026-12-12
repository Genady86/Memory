import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registerHooks } from 'node:module';
import { existsSync } from 'node:fs';

// Node-only support for the extensionless imports used by Vite.
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('.') && !/\.[a-z]+$/i.test(specifier)) {
      return nextResolve(specifier + '.ts', context);
    }
    return nextResolve(specifier, context);
  }
});
const { createDeck, BOARD_DIMENSIONS } = await import('../src/game/deck.ts');
const { getMotifs } = await import('../src/config/card-catalog.ts');
const { MemoryCard } = await import('../src/types/card.ts');
hooks.deregister();

const themes = ['code-vibes', 'games', 'da-projects', 'food'];
const sizes = { '4x4': 16, '4x6': 24, '6x6': 36 };
const players = ['blue', 'orange'];

function withRandom(random, action) {
  const original = Math.random;
  Math.random = random;
  try { return action(); }
  finally { Math.random = original; }
}

function seededRandom(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function checkDeck(theme, boardSize, playerColor) {
  const cards = createDeck({ theme, boardSize, playerColor });
  const count = sizes[boardSize];
  const motifs = getMotifs(theme);
  assert.equal(cards.length, count);
  assert.equal(new Set(cards).size, count);
  assert.deepEqual(cards.map(card => card.id), Array.from({ length: count }, (_, i) => i));
  const groups = new Map();
  for (const card of cards) {
    assert.ok(card instanceof MemoryCard);
    assert.equal(card.isFlipped, false);
    assert.equal(card.isMatched, false);
    assert.deepEqual(card.motif, motifs.find(motif => motif.id === card.motif.id));
    assert.ok(existsSync('public/' + card.motif.image.slice(2)), card.motif.image);
    groups.set(card.motif.id, (groups.get(card.motif.id) || 0) + 1);
  }
  assert.equal(groups.size, count / 2);
  assert.ok([...groups.values()].every(value => value === 2));
  return cards;
}

test('each theme has 18 distinct original motifs and fresh lists', () => {
  for (const theme of themes) {
    const motifs = getMotifs(theme);
    assert.equal(motifs.length, 18);
    assert.equal(new Set(motifs.map(m => m.id)).size, 18);
    motifs.pop();
    assert.equal(getMotifs(theme).length, 18);
  }
});

test('all board dimensions match the expected card counts', () => {
  for (const [size, count] of Object.entries(sizes)) {
    assert.equal(BOARD_DIMENSIONS[size].rows * BOARD_DIMENSIONS[size].columns, count);
  }
});

test('all 24 configurations create valid pairs across six deterministic random streams', () => {
  for (const theme of themes) {
    for (const size of Object.keys(sizes)) {
      for (const player of players) {
        for (const random of [() => 0, () => 1 - Number.EPSILON, ...[1, 2, 42, 2026].map(seededRandom)]) {
          withRandom(random, () => checkDeck(theme, size, player));
        }
      }
    }
  }
});

test('shuffle changes card positions without losing pairs', () => {
  for (const theme of themes) {
    const order = random => withRandom(random, () =>
      checkDeck(theme, '6x6', 'blue').map(card => card.motif.id));
    assert.notDeepEqual(order(() => 0), order(() => 1 - Number.EPSILON));
    assert.notDeepEqual(order(seededRandom(42)), order(seededRandom(2026)));
  }
});

test('smaller boards use different valid subsets of motifs', () => {
  for (const theme of themes) {
    for (const size of ['4x4', '4x6']) {
      const subset = random => withRandom(random, () =>
        [...new Set(checkDeck(theme, size, 'orange').map(card => card.motif.id))].sort());
      assert.notDeepEqual(subset(() => 0), subset(() => 1 - Number.EPSILON));
    }
  }
});

test('new rounds and individual cards have independent state', () => {
  const settings = { theme: 'food', boardSize: '4x4', playerColor: 'blue' };
  const first = withRandom(seededRandom(42), () => createDeck(settings));
  const second = withRandom(seededRandom(42), () => createDeck(settings));
  assert.deepEqual(first.map(c => c.motif.id), second.map(c => c.motif.id));
  const partner = first.find(c => c !== first[0] && c.motif.id === first[0].motif.id);
  first[0].isFlipped = true;
  first[0].isMatched = true;
  assert.equal(partner.isFlipped, false);
  assert.equal(partner.isMatched, false);
  assert.ok(second.every(c => !c.isFlipped && !c.isMatched && !first.includes(c)));
});
