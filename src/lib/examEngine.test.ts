import assert from 'node:assert/strict';
import test from 'node:test';
import type { PaletteStatus, Question } from '../types';
import {
  accumulateElapsedTime,
  applyNumericKey,
  countPaletteStatuses,
  getFirstQuestionIdForSubject,
  getNextQuestionId,
  getPreviousQuestionId,
  markVisitedIfUnseen,
  sanitizeNumericInput,
} from './examEngine';
import { parseMathSegments } from './math';

const MOCK_QS: readonly Question[] = [
  {
    id: 'p1',
    subject: 'physics',
    type: 'mcq',
    prompt: { en: 'P1', hi: 'P1' },
  },
  {
    id: 'p2',
    subject: 'physics',
    type: 'numerical',
    prompt: { en: 'P2', hi: 'P2' },
  },
  {
    id: 'c1',
    subject: 'chemistry',
    type: 'mcq',
    prompt: { en: 'C1', hi: 'C1' },
  },
];

test('applyNumericKey handles digits, minus toggle, single decimal, backspace, and clear', () => {
  let val = '';
  val = applyNumericKey(val, '1');
  val = applyNumericKey(val, '2');
  assert.equal(val, '12');

  val = applyNumericKey(val, '.');
  val = applyNumericKey(val, '5');
  val = applyNumericKey(val, '.');
  assert.equal(val, '12.5');

  val = applyNumericKey(val, '-');
  assert.equal(val, '-12.5');

  val = applyNumericKey(val, '-');
  assert.equal(val, '12.5');

  val = applyNumericKey(val, 'backspace');
  assert.equal(val, '12.');

  val = applyNumericKey(val, 'clear');
  assert.equal(val, '');

  assert.equal(applyNumericKey('', '.'), '0.');
  assert.equal(applyNumericKey('0', '5'), '5');
});

test('sanitizeNumericInput strips invalid characters and extra decimals or minus signs', () => {
  assert.equal(sanitizeNumericInput('-12.3a.4-5'), '-12.345');
  assert.equal(sanitizeNumericInput('abc'), '');
});

test('countPaletteStatuses aggregates all five statuses accurately', () => {
  const statuses: Record<string, PaletteStatus> = {
    p1: 'answered',
    p2: 'marked_for_review',
    c1: 'not_visited',
  };
  assert.deepEqual(countPaletteStatuses(MOCK_QS, statuses), {
    not_visited: 1,
    not_answered: 0,
    answered: 1,
    marked_for_review: 1,
    answered_and_marked: 0,
  });
});

test('markVisitedIfUnseen only promotes not_visited to not_answered', () => {
  const s1 = markVisitedIfUnseen({ p1: 'not_visited', p2: 'answered' }, 'p1');
  assert.equal(s1.p1, 'not_answered');

  const s2 = markVisitedIfUnseen(s1, 'p2');
  assert.equal(s2.p2, 'answered');
});

test('navigation helpers resolve previous, next, and subject first question', () => {
  assert.equal(getFirstQuestionIdForSubject(MOCK_QS, 'chemistry'), 'c1');
  assert.equal(getNextQuestionId(MOCK_QS, 'p1'), 'p2');
  assert.equal(getNextQuestionId(MOCK_QS, 'c1'), null);
  assert.equal(getPreviousQuestionId(MOCK_QS, 'p1'), null);
  assert.equal(getPreviousQuestionId(MOCK_QS, 'c1'), 'p2');
});

test('accumulateElapsedTime adds non-negative elapsed milliseconds per question', () => {
  const t1 = accumulateElapsedTime({}, 'p1', 1000, 3500);
  assert.equal(t1.p1, 2500);

  const t2 = accumulateElapsedTime(t1, 'p1', 5000, 6200);
  assert.equal(t2.p1, 3700);
});

test('parseMathSegments splits text, inline math, and block math accurately', () => {
  const parts = parseMathSegments(
    'Given $x = 2$, find $$\\int_0^2 x\\,dx$$ done.',
  );
  assert.deepEqual(parts, [
    { type: 'text', value: 'Given ' },
    { type: 'inline', value: 'x = 2' },
    { type: 'text', value: ', find ' },
    { type: 'block', value: '\\int_0^2 x\\,dx' },
    { type: 'text', value: ' done.' },
  ]);
});
