import assert from 'node:assert/strict';
import test from 'node:test';
import type { Attempt } from '../types';
import {
  canStartTest,
  createAttemptRecord,
  findLatestSubmittedAttempt,
  findUnfinishedAttempt,
} from './attempt';

test('createAttemptRecord initializes in_progress attempt with ISO startedAt and zero integrity counts', () => {
  const fixedDate = new Date('2026-12-19T10:00:00.000Z');
  const attempt = createAttemptRecord({
    id: '11111111-1111-4111-8111-111111111111',
    testId: 'jee-mock-1',
    sessionId: '22222222-2222-4222-8222-222222222222',
    language: 'hi',
    now: fixedDate,
  });

  assert.equal(attempt.status, 'in_progress');
  assert.equal(attempt.startedAt, '2026-12-19T10:00:00.000Z');
  assert.equal(attempt.submittedAt, null);
  assert.equal(attempt.language, 'hi');
  assert.equal(attempt.testId, 'jee-mock-1');
  assert.equal(attempt.tabSwitchCount, 0);
  assert.equal(attempt.fullscreenExitCount, 0);
  assert.equal(attempt.autoSubmitted, false);
});

test('findUnfinishedAttempt returns matching in_progress attempt and ignores submitted or other tests', () => {
  const attempts: Attempt[] = [
    {
      id: 'a-1',
      testId: 'mock-1',
      sessionId: 's-1',
      language: 'en',
      startedAt: '2026-12-18T10:00:00.000Z',
      submittedAt: '2026-12-18T13:00:00.000Z',
      status: 'submitted',
    },
    {
      id: 'a-2',
      testId: 'mock-2',
      sessionId: 's-1',
      language: 'en',
      startedAt: '2026-12-19T09:00:00.000Z',
      submittedAt: null,
      status: 'in_progress',
    },
  ];

  assert.equal(findUnfinishedAttempt(attempts, 'mock-1'), null);
  assert.equal(findUnfinishedAttempt(attempts, 'mock-2')?.id, 'a-2');
  assert.equal(findLatestSubmittedAttempt(attempts, 'mock-1')?.id, 'a-1');
  assert.equal(findLatestSubmittedAttempt(attempts, 'mock-2'), null);
});

test('canStartTest requires acknowledgement checkbox to be ticked', () => {
  assert.equal(canStartTest(false), false);
  assert.equal(canStartTest(true), true);
});
