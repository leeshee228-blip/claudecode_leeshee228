/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseBackup, serialize } from '../backup';
import { createDefaultData, DEFAULT_EXERCISES, DEFAULT_SETS, defaultRepsFor } from '../defaults';
import { applyHistorySets, initialSetsFor, nextSetFor } from '../prefill';
import { exercisesFromRoutine } from '../routines';
import type { SetEntry } from '../types';

const s = (weight: number, reps: number, done = false): SetEntry => ({ id: Math.random().toString(36), weight, reps, done });
const vals = (list: SetEntry[]) => list.map((x) => [x.weight, x.reps, x.done]);

test('every built-in exercise has a non-zero default rep count', () => {
  for (const e of DEFAULT_EXERCISES) assert.ok(defaultRepsFor(e.id) > 0, e.name);
  assert.equal(defaultRepsFor('preset-6'), 8); // 데드리프트
  assert.equal(defaultRepsFor('preset-27'), 30); // 플랭크(초)
  assert.equal(defaultRepsFor('custom-x', '코어'), 15);
  assert.equal(defaultRepsFor('custom-y', '가슴'), 10);
});

test('adding an exercise: copies last session, else default sets x default reps', () => {
  const last = [{ ...s(60, 10, true), rpe: 8, note: 'x' }, s(62.5, 8, true), s(62.5, 6, true), s(50, 12, true)];
  const fromHistory = initialSetsFor('preset-1', '가슴', last);
  assert.deepEqual(vals(fromHistory), [[60, 10, false], [62.5, 8, false], [62.5, 6, false], [50, 12, false]]);
  assert.equal(fromHistory[0].rpe, undefined);
  assert.equal(fromHistory[0].note, undefined);
  const fresh = initialSetsFor('preset-20', '어깨', null);
  assert.equal(fresh.length, DEFAULT_SETS);
  assert.ok(fresh.every((x) => x.weight === 0 && x.reps === 15)); // 사이드 레터럴 레이즈 15회
});

test('next set: previous row, then same set number last time, then default reps', () => {
  assert.deepEqual(vals([nextSetFor('preset-1', '가슴', [s(70, 5)], null)]), [[70, 5, false]]);
  assert.deepEqual(vals([nextSetFor('preset-1', '가슴', [], [s(60, 10)])]), [[60, 10, false]]);
  assert.deepEqual(vals([nextSetFor('preset-6', '등', [], null)]), [[0, 8, false]]);
});

test('applying a past date keeps completed sets and takes its set count', () => {
  const current = [s(100, 5, true), s(100, 5), s(100, 5), s(100, 5)];
  const applied = applyHistorySets(current, [{ weight: 80, reps: 8 }, { weight: 80, reps: 8 }]);
  assert.deepEqual(vals(applied), [[100, 5, true], [80, 8, false]]);
  const moreDone = applyHistorySets([s(1, 1, true), s(2, 2, true), s(3, 3, true)], [{ weight: 9, reps: 9 }]);
  assert.deepEqual(vals(moreDone), [[1, 1, true], [2, 2, true], [3, 3, true]]);
});

test('routine without history fills default reps; unit is always kg', () => {
  const ex = exercisesFromRoutine({ id: 'r', name: 'r', createdAt: 0, items: [{ id: 'i', exerciseId: 'preset-6', sets: 2 }] }, [], 1);
  assert.deepEqual(vals(ex[0].sets), [[0, 8, false], [0, 8, false]]);
  const data = createDefaultData();
  (data.settings as { unit: string }).unit = 'lb';
  assert.equal(parseBackup(serialize(data)).settings.unit, 'kg');
});

test('complete-all drops untouched 0kg sets in weighted exercises only', async () => {
  const { completeUnchecked } = await import('../../store/reducer');
  assert.deepEqual(vals(completeUnchecked([s(100, 5, true), s(0, 10), s(90, 8)])), [[100, 5, true], [90, 8, true]]);
  assert.deepEqual(vals(completeUnchecked([s(0, 12, true), s(0, 10)])), [[0, 12, true], [0, 10, true]]); // 맨몸
});
