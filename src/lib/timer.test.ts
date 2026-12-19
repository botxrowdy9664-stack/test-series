import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatCountdown,
  getRemainingMs,
  getRemainingSeconds,
  getTimerPhase,
  isAttemptExpired,
} from './timer';

test('getRemainingMs and getRemainingSeconds derive remaining time from startedAt timestamp', () => {
  const startedAt = '2026-12-19T10:00:00.000Z';
  const thirtyMinutesLater = Date.parse('2026-12-19T10:30:00.000Z');
  assert.equal(getRemainingMs(startedAt, 180, thirtyMinutesLater), 150 * 60_000);
  assert.equal(getRemainingSeconds(startedAt, 180, thirtyMinutesLater), 150 * 60);

  const fractionalMs = Date.parse('2026-12-19T10:00:00.250Z');
  assert.equal(getRemainingSeconds(startedAt, 1, fractionalMs), 60);
});

test('getRemainingMs clamps to 0 and isAttemptExpired detects expired tests', () => {
  const startedAt = '2026-12-19T10:00:00.000Z';
  const beforeEnd = Date.parse('2026-12-19T10:00:59.000Z');
  const exactEnd = Date.parse('2026-12-19T10:01:00.000Z');
  const afterEnd = Date.parse('2026-12-19T12:00:00.000Z');

  assert.equal(isAttemptExpired(startedAt, 1, beforeEnd), false);
  assert.equal(isAttemptExpired(startedAt, 1, exactEnd), true);
  assert.equal(getRemainingMs(startedAt, 1, afterEnd), 0);
  assert.equal(isAttemptExpired(startedAt, 1, afterEnd), true);
});

test('formatCountdown formats HH:MM:SS cleanly with zero padding', () => {
  assert.equal(formatCountdown(10800), '03:00:00');
  assert.equal(formatCountdown(599), '00:09:59');
  assert.equal(formatCountdown(65), '00:01:05');
  assert.equal(formatCountdown(0), '00:00:00');
  assert.equal(formatCountdown(-5), '00:00:00');
});

test('getTimerPhase classifies normal, warning (<=10 min), and critical (<=5 min)', () => {
  assert.equal(getTimerPhase(601, 10, 5), 'normal');
  assert.equal(getTimerPhase(600, 10, 5), 'warning');
  assert.equal(getTimerPhase(301, 10, 5), 'warning');
  assert.equal(getTimerPhase(300, 10, 5), 'critical');
  assert.equal(getTimerPhase(0, 10, 5), 'critical');
});
