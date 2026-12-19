import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createAttemptRecord, findUnfinishedAttempt } from '@/src/lib/attempt';
import {
  accumulateElapsedTime,
  buildInitialStatuses,
  getNextQuestionId,
  getPreviousQuestionId,
  hasAnswer,
  markVisitedIfUnseen,
} from '@/src/lib/examEngine';
import { getOrCreateSessionId } from '@/src/lib/session';
import type { Attempt, Language, MistakeTag, Question } from '@/src/types';

interface SubmitOptions {
  readonly autoSubmitted?: boolean;
}

interface AttemptState {
  sessionId: string;
  attempts: Attempt[];
  ensureSessionId: () => string;
  startAttempt: (testId: string, language: Language) => Attempt;
  getUnfinishedAttempt: (testId: string) => Attempt | null;
  ensureAttemptSession: (testId: string, questions: readonly Question[]) => void;
  setQuestionResponse: (
    testId: string,
    questionId: string,
    value: string,
  ) => void;
  goToQuestion: (
    testId: string,
    questions: readonly Question[],
    targetQuestionId: string,
  ) => void;
  saveAndNext: (testId: string, questions: readonly Question[]) => void;
  markForReviewAndNext: (
    testId: string,
    questions: readonly Question[],
  ) => void;
  clearResponse: (testId: string, questionId: string) => void;
  goPrevious: (testId: string, questions: readonly Question[]) => void;
  flushActiveQuestionTime: (testId: string) => void;
  recordTabSwitch: (testId: string) => void;
  recordFullscreenExit: (testId: string) => void;
  setAttemptLanguage: (testId: string, language: Language) => void;
  submitAttempt: (testId: string, options?: SubmitOptions) => Attempt | null;
  setMistakeTag: (
    attemptId: string,
    questionId: string,
    tag: MistakeTag | null,
  ) => void;
}

function updateActiveAttempt(
  attempts: readonly Attempt[],
  testId: string,
  updater: (attempt: Attempt) => Attempt,
): Attempt[] {
  let targetIndex = -1;
  for (let i = attempts.length - 1; i >= 0; i -= 1) {
    if (attempts[i].testId === testId && attempts[i].status === 'in_progress') {
      targetIndex = i;
      break;
    }
  }
  if (targetIndex === -1) {
    return [...attempts];
  }
  return attempts.map((attempt, index) =>
    index === targetIndex ? updater(attempt) : attempt,
  );
}

export const useAttemptStore = create<AttemptState>()(
  persist(
    (set, get) => ({
      sessionId: '',
      attempts: [],
      ensureSessionId: () => {
        const current = get().sessionId;
        if (current) {
          return current;
        }
        const resolved = getOrCreateSessionId();
        set({ sessionId: resolved });
        return resolved;
      },
      startAttempt: (testId, language) => {
        const existing = findUnfinishedAttempt(get().attempts, testId);
        if (existing) {
          return existing;
        }
        const sessionId = get().ensureSessionId();
        const created = createAttemptRecord({
          testId,
          sessionId,
          language,
        });
        set((state) => ({
          attempts: [...state.attempts, created],
        }));
        return created;
      },
      getUnfinishedAttempt: (testId) =>
        findUnfinishedAttempt(get().attempts, testId),
      ensureAttemptSession: (testId, questions) => {
        if (questions.length === 0) {
          return;
        }
        const nowMs = Date.now();
        set((state) => ({
          attempts: updateActiveAttempt(state.attempts, testId, (attempt) => {
            const firstId = questions[0].id;
            const currentId =
              attempt.currentQuestionId &&
              questions.some((q) => q.id === attempt.currentQuestionId)
                ? attempt.currentQuestionId
                : firstId;
            const baseStatuses = buildInitialStatuses(
              questions,
              attempt.statuses,
            );
            const nextStatuses = markVisitedIfUnseen(baseStatuses, currentId);
            return {
              ...attempt,
              currentQuestionId: currentId,
              responses: attempt.responses ?? {},
              statuses: nextStatuses,
              timeSpentMs: attempt.timeSpentMs ?? {},
              activeQuestionStartedAt: nowMs,
              tabSwitchCount: attempt.tabSwitchCount ?? 0,
              fullscreenExitCount: attempt.fullscreenExitCount ?? 0,
            };
          }),
        }));
      },
      setQuestionResponse: (testId, questionId, value) => {
        set((state) => ({
          attempts: updateActiveAttempt(state.attempts, testId, (attempt) => {
            const nextResponses = { ...(attempt.responses ?? {}) };
            if (value === '') {
              delete nextResponses[questionId];
            } else {
              nextResponses[questionId] = value;
            }
            return {
              ...attempt,
              responses: nextResponses,
            };
          }),
        }));
      },
      goToQuestion: (testId, questions, targetQuestionId) => {
        if (!questions.some((q) => q.id === targetQuestionId)) {
          return;
        }
        const nowMs = Date.now();
        set((state) => ({
          attempts: updateActiveAttempt(state.attempts, testId, (attempt) => {
            const prevId = attempt.currentQuestionId;
            const nextTimeSpent = accumulateElapsedTime(
              attempt.timeSpentMs,
              prevId,
              attempt.activeQuestionStartedAt,
              nowMs,
            );
            const baseStatuses = buildInitialStatuses(
              questions,
              attempt.statuses,
            );
            const nextStatuses = markVisitedIfUnseen(
              baseStatuses,
              targetQuestionId,
            );
            return {
              ...attempt,
              currentQuestionId: targetQuestionId,
              statuses: nextStatuses,
              timeSpentMs: nextTimeSpent,
              activeQuestionStartedAt: nowMs,
            };
          }),
        }));
      },
      saveAndNext: (testId, questions) => {
        const nowMs = Date.now();
        set((state) => ({
          attempts: updateActiveAttempt(state.attempts, testId, (attempt) => {
            const currentId = attempt.currentQuestionId ?? questions[0]?.id;
            if (!currentId) {
              return attempt;
            }
            const nextTimeSpent = accumulateElapsedTime(
              attempt.timeSpentMs,
              currentId,
              attempt.activeQuestionStartedAt,
              nowMs,
            );
            const responses = attempt.responses ?? {};
            const baseStatuses = buildInitialStatuses(
              questions,
              attempt.statuses,
            );
            baseStatuses[currentId] = hasAnswer(responses[currentId])
              ? 'answered'
              : 'not_answered';

            const nextId = getNextQuestionId(questions, currentId) ?? currentId;
            const nextStatuses = markVisitedIfUnseen(baseStatuses, nextId);

            return {
              ...attempt,
              currentQuestionId: nextId,
              statuses: nextStatuses,
              timeSpentMs: nextTimeSpent,
              activeQuestionStartedAt: nowMs,
            };
          }),
        }));
      },
      markForReviewAndNext: (testId, questions) => {
        const nowMs = Date.now();
        set((state) => ({
          attempts: updateActiveAttempt(state.attempts, testId, (attempt) => {
            const currentId = attempt.currentQuestionId ?? questions[0]?.id;
            if (!currentId) {
              return attempt;
            }
            const nextTimeSpent = accumulateElapsedTime(
              attempt.timeSpentMs,
              currentId,
              attempt.activeQuestionStartedAt,
              nowMs,
            );
            const responses = attempt.responses ?? {};
            const baseStatuses = buildInitialStatuses(
              questions,
              attempt.statuses,
            );
            baseStatuses[currentId] = hasAnswer(responses[currentId])
              ? 'answered_and_marked'
              : 'marked_for_review';

            const nextId = getNextQuestionId(questions, currentId) ?? currentId;
            const nextStatuses = markVisitedIfUnseen(baseStatuses, nextId);

            return {
              ...attempt,
              currentQuestionId: nextId,
              statuses: nextStatuses,
              timeSpentMs: nextTimeSpent,
              activeQuestionStartedAt: nowMs,
            };
          }),
        }));
      },
      clearResponse: (testId, questionId) => {
        set((state) => ({
          attempts: updateActiveAttempt(state.attempts, testId, (attempt) => {
            const nextResponses = { ...(attempt.responses ?? {}) };
            delete nextResponses[questionId];
            const nextStatuses = {
              ...(attempt.statuses ?? {}),
              [questionId]: 'not_answered' as const,
            };
            return {
              ...attempt,
              responses: nextResponses,
              statuses: nextStatuses,
            };
          }),
        }));
      },
      goPrevious: (testId, questions) => {
        const nowMs = Date.now();
        set((state) => ({
          attempts: updateActiveAttempt(state.attempts, testId, (attempt) => {
            const currentId = attempt.currentQuestionId ?? questions[0]?.id;
            if (!currentId) {
              return attempt;
            }
            const prevId = getPreviousQuestionId(questions, currentId);
            if (!prevId) {
              return attempt;
            }
            const nextTimeSpent = accumulateElapsedTime(
              attempt.timeSpentMs,
              currentId,
              attempt.activeQuestionStartedAt,
              nowMs,
            );
            const baseStatuses = buildInitialStatuses(
              questions,
              attempt.statuses,
            );
            const nextStatuses = markVisitedIfUnseen(baseStatuses, prevId);
            return {
              ...attempt,
              currentQuestionId: prevId,
              statuses: nextStatuses,
              timeSpentMs: nextTimeSpent,
              activeQuestionStartedAt: nowMs,
            };
          }),
        }));
      },
      flushActiveQuestionTime: (testId) => {
        const nowMs = Date.now();
        set((state) => ({
          attempts: updateActiveAttempt(state.attempts, testId, (attempt) => {
            const nextTimeSpent = accumulateElapsedTime(
              attempt.timeSpentMs,
              attempt.currentQuestionId,
              attempt.activeQuestionStartedAt,
              nowMs,
            );
            return {
              ...attempt,
              timeSpentMs: nextTimeSpent,
              activeQuestionStartedAt: null,
            };
          }),
        }));
      },
      recordTabSwitch: (testId) => {
        set((state) => ({
          attempts: updateActiveAttempt(state.attempts, testId, (attempt) => ({
            ...attempt,
            tabSwitchCount: (attempt.tabSwitchCount ?? 0) + 1,
          })),
        }));
      },
      recordFullscreenExit: (testId) => {
        set((state) => ({
          attempts: updateActiveAttempt(state.attempts, testId, (attempt) => ({
            ...attempt,
            fullscreenExitCount: (attempt.fullscreenExitCount ?? 0) + 1,
          })),
        }));
      },
      setAttemptLanguage: (testId, language) => {
        set((state) => ({
          attempts: updateActiveAttempt(state.attempts, testId, (attempt) => ({
            ...attempt,
            language,
          })),
        }));
      },
      submitAttempt: (testId, options) => {
        const nowMs = Date.now();
        const submittedAt = new Date(nowMs).toISOString();
        let submitted: Attempt | null = null;

        set((state) => ({
          attempts: updateActiveAttempt(state.attempts, testId, (attempt) => {
            const nextTimeSpent = accumulateElapsedTime(
              attempt.timeSpentMs,
              attempt.currentQuestionId,
              attempt.activeQuestionStartedAt,
              nowMs,
            );
            const next: Attempt = {
              ...attempt,
              status: 'submitted',
              submittedAt,
              timeSpentMs: nextTimeSpent,
              activeQuestionStartedAt: null,
              autoSubmitted: options?.autoSubmitted ?? false,
            };
            submitted = next;
            return next;
          }),
        }));

        return submitted;
      },
      setMistakeTag: (attemptId, questionId, tag) => {
        set((state) => ({
          attempts: state.attempts.map((attempt) => {
            if (attempt.id !== attemptId) {
              return attempt;
            }
            const nextTags: Record<string, MistakeTag> = {
              ...(attempt.mistakeTags ?? {}),
            };
            if (tag === null) {
              delete nextTags[questionId];
            } else {
              nextTags[questionId] = tag;
            }
            return {
              ...attempt,
              mistakeTags: nextTags,
            };
          }),
        }));
      },
    }),
    {
      name: 'jee-mock-attempts',
    },
  ),
);
