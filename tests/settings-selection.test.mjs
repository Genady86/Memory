import assert from 'node:assert/strict';
import { test } from 'node:test';
import { completeSettings, readSelection } from '../src/game/settings-selection.ts';

class TestInput {
  constructor(value) {
    this.value = value;
  }
}

globalThis.HTMLInputElement = TestInput;

function formWith(values) {
  return {
    querySelector(selector) {
      const match = /^input\[name="(theme|player|board)"\]:checked$/.exec(selector);
      assert.ok(match, 'Expected a supported radio group');
      const value = values[match[1]];
      return value === undefined ? null : new TestInput(value);
    }
  };
}

test('all 24 valid settings combinations are accepted', () => {
  for (const theme of ['code-vibes', 'games', 'da-projects', 'food']) {
    for (const player of ['blue', 'orange']) {
      for (const board of ['4x4', '4x6', '6x6']) {
        const selection = readSelection(formWith({ theme, player, board }));
        assert.deepEqual(completeSettings(selection), {
          theme, playerColor: player, boardSize: board
        });
      }
    }
  }
});

test('each missing radio selection prevents starting a round', () => {
  for (const key of ['theme', 'player', 'board']) {
    const values = { theme: 'food', player: 'blue', board: '4x4' };
    delete values[key];
    assert.equal(completeSettings(readSelection(formWith(values))), null);
  }
  assert.deepEqual(readSelection(formWith({})), {
    theme: null, playerColor: null, boardSize: null
  });
});

test('unknown or empty radio values are rejected', () => {
  for (const key of ['theme', 'player', 'board']) {
    for (const value of ['', 'invalid']) {
      const values = { theme: 'food', player: 'orange', board: '6x6' };
      values[key] = value;
      assert.equal(completeSettings(readSelection(formWith(values))), null);
    }
  }
});

test('non-input elements cannot provide a radio selection', () => {
  const selection = readSelection({
    querySelector() { return { value: 'food' }; }
  });
  assert.deepEqual(selection, {
    theme: null, playerColor: null, boardSize: null
  });
  assert.equal(completeSettings(selection), null);
});

test('complete settings are independent of later selection changes', () => {
  const selection = readSelection(formWith({
    theme: 'games', player: 'orange', board: '4x6'
  }));
  const settings = completeSettings(selection);
  selection.theme = 'food';
  selection.playerColor = null;
  assert.deepEqual(settings, {
    theme: 'games', playerColor: 'orange', boardSize: '4x6'
  });
});
