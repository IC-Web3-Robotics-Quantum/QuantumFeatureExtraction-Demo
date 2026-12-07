import { test } from 'node:test';
import assert from 'node:assert';
import { nextPath, previousPath } from '../src/data/guidedFlow.js';

test('Guided flow - Next follows the story, including the experiment scene', () => {
  const order = ['/experience', '/challenge', '/limit', '/method', '/experiment', '/features', '/results', '/lab'];
  for (let i = 0; i < order.length - 1; i++) {
    assert.strictEqual(nextPath(order[i]), order[i + 1], `next from ${order[i]}`);
  }
  assert.strictEqual(nextPath('/lab'), '/lab', 'Next on the last screen stays put');
});

test('Guided flow - Back returns along the same path', () => {
  assert.strictEqual(previousPath('/challenge'), '/experience');
  assert.strictEqual(previousPath('/limit'), '/challenge');
  assert.strictEqual(previousPath('/features'), '/method', 'Back from Features skips the experiment replay');
  assert.strictEqual(previousPath('/experiment'), '/method');
  assert.strictEqual(previousPath('/lab'), '/results');
  assert.strictEqual(previousPath('/unknown'), '/experience');
});
