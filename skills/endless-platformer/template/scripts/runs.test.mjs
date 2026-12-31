import test from 'node:test';
import assert from 'node:assert/strict';
import { addRun, bestRun, cleanRuns, counts } from '../src/runs.js';

const event = { start: '2030-06-10T00:00:00+09:00', end: '2030-06-15T00:00:00+09:00' };
const run = (score, at) => ({ score, dist: 10, ms: 10000, at: Date.parse(at) });
const log = (...runs) => runs.reduce((all, r) => addRun(all, r).all, []);

test('keeps every run, highest first, earlier run first on a tie', () => {
  const runs = log(run(500, '2030-06-11T01:00:00Z'), run(900, '2030-06-11T02:00:00Z'), run(500, '2030-06-11T03:00:00Z'), run(20, '2030-06-11T04:00:00Z'));
  assert.deepEqual(runs.map(r => [r.score, r.number]), [[900, 2], [500, 1], [500, 3], [20, 4]]);
  const next = addRun(runs, run(600, '2030-06-11T05:00:00Z'));
  assert.equal(next.place, 2);
  assert.equal(next.number, 5);
});

test('with an event, only runs inside its dates count; without one, all do', () => {
  const inside = at => counts(run(1, at), event);
  assert.equal(inside('2030-06-09T23:59:59+09:00'), false);
  assert.equal(inside('2030-06-10T00:00:05+09:00'), false); // started before midnight
  assert.equal(inside('2030-06-10T00:00:10+09:00'), true);
  assert.equal(inside('2030-06-14T23:59:59+09:00'), true);
  assert.equal(inside('2030-06-15T00:00:00+09:00'), false);
  assert.equal(counts(run(1, '2001-01-01T00:00:00Z'), null), true);
});

test('a higher practice run does not replace the best event run on the card', () => {
  const practice = run(9000, '2030-06-09T12:00:00+09:00');
  assert.equal(bestRun(log(practice), event).score, 9000);
  assert.equal(bestRun(log(practice, run(300, '2030-06-12T12:00:00+09:00')), event).score, 300);
  assert.equal(bestRun([], event), null);
});

test('damaged saved data is skipped', () => {
  assert.deepEqual(cleanRuns('oops'), []);
  assert.equal(cleanRuns([null, { score: 'x' }, ...log(run(5, '2030-06-11T01:00:00Z'))]).length, 1);
});
