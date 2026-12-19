import type { Attempt, Language } from '@/src/types';
import { generateSessionId } from './session';

export interface CreateAttemptParams {
  readonly testId: string;
  readonly sessionId: string;
  readonly language: Language;
  readonly now?: Date;
  readonly id?: string;
}

export function createAttemptRecord(params: CreateAttemptParams): Attempt {
  const createdAt = params.now ?? new Date();
  return {
    id: params.id ?? generateSessionId(),
    testId: params.testId,
    sessionId: params.sessionId,
    language: params.language,
    startedAt: createdAt.toISOString(),
    submittedAt: null,
    status: 'in_progress',
    tabSwitchCount: 0,
    fullscreenExitCount: 0,
    autoSubmitted: false,
  };
}

export function findUnfinishedAttempt(
  attempts: readonly Attempt[],
  testId: string,
): Attempt | null {
  for (let i = attempts.length - 1; i >= 0; i -= 1) {
    const attempt = attempts[i];
    if (attempt.testId === testId && attempt.status === 'in_progress') {
      return attempt;
    }
  }
  return null;
}

export function findLatestSubmittedAttempt(
  attempts: readonly Attempt[],
  testId: string,
): Attempt | null {
  for (let i = attempts.length - 1; i >= 0; i -= 1) {
    const attempt = attempts[i];
    if (attempt.testId === testId && attempt.status === 'submitted') {
      return attempt;
    }
  }
  return null;
}

export function canStartTest(acknowledged: boolean): boolean {
  return acknowledged;
}

export function formatAttemptTimestamp(
  isoString: string,
  language: Language,
): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  const locale = language === 'hi' ? 'hi-IN' : 'en-IN';
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
