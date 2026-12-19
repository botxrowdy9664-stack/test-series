import type {
  KeypadKey,
  PaletteStatus,
  Question,
  SubjectId,
} from '@/src/types';

export function hasAnswer(value: string | undefined): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

export function buildInitialStatuses(
  questions: readonly Question[],
  existingStatuses: Readonly<Record<string, PaletteStatus>> = {},
): Record<string, PaletteStatus> {
  const next: Record<string, PaletteStatus> = {};
  for (const question of questions) {
    next[question.id] = existingStatuses[question.id] ?? 'not_visited';
  }
  return next;
}

export function getQuestionStatus(
  statuses: Readonly<Record<string, PaletteStatus>> | undefined,
  questionId: string,
): PaletteStatus {
  return statuses?.[questionId] ?? 'not_visited';
}

export function markVisitedIfUnseen(
  statuses: Readonly<Record<string, PaletteStatus>>,
  questionId: string,
): Record<string, PaletteStatus> {
  const current = statuses[questionId] ?? 'not_visited';
  if (current !== 'not_visited') {
    return { ...statuses };
  }
  return {
    ...statuses,
    [questionId]: 'not_answered',
  };
}

export function countPaletteStatuses(
  questions: readonly Question[],
  statuses: Readonly<Record<string, PaletteStatus>> | undefined,
): Record<PaletteStatus, number> {
  const counts: Record<PaletteStatus, number> = {
    not_visited: 0,
    not_answered: 0,
    answered: 0,
    marked_for_review: 0,
    answered_and_marked: 0,
  };

  for (const question of questions) {
    const status = getQuestionStatus(statuses, question.id);
    counts[status] += 1;
  }

  return counts;
}

export function getSubjectQuestions(
  questions: readonly Question[],
  subject: SubjectId,
): Question[] {
  return questions.filter((question) => question.subject === subject);
}

export function getFirstQuestionIdForSubject(
  questions: readonly Question[],
  subject: SubjectId,
): string | null {
  const match = questions.find((question) => question.subject === subject);
  return match?.id ?? null;
}

export function getNextQuestionId(
  questions: readonly Question[],
  currentQuestionId: string,
): string | null {
  const index = questions.findIndex((q) => q.id === currentQuestionId);
  if (index === -1 || index >= questions.length - 1) {
    return null;
  }
  return questions[index + 1].id;
}

export function getPreviousQuestionId(
  questions: readonly Question[],
  currentQuestionId: string,
): string | null {
  const index = questions.findIndex((q) => q.id === currentQuestionId);
  if (index <= 0) {
    return null;
  }
  return questions[index - 1].id;
}

export function accumulateElapsedTime(
  timeSpentMs: Readonly<Record<string, number>> | undefined,
  questionId: string | undefined,
  startedAtMs: number | null | undefined,
  nowMs: number,
): Record<string, number> {
  const next: Record<string, number> = { ...(timeSpentMs ?? {}) };
  if (!questionId || typeof startedAtMs !== 'number' || startedAtMs <= 0) {
    return next;
  }
  const delta = Math.max(0, Math.round(nowMs - startedAtMs));
  next[questionId] = (next[questionId] ?? 0) + delta;
  return next;
}

export function sanitizeNumericInput(raw: string): string {
  let cleaned = '';
  let hasDecimal = false;

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch >= '0' && ch <= '9') {
      cleaned += ch;
    } else if (ch === '-' && cleaned.length === 0) {
      cleaned += ch;
    } else if (ch === '.' && !hasDecimal) {
      hasDecimal = true;
      cleaned += ch;
    }
  }

  return cleaned;
}

export function applyNumericKey(current: string, key: KeypadKey): string {
  if (key === 'clear') {
    return '';
  }

  if (key === 'backspace') {
    return current.slice(0, -1);
  }

  if (key === '-') {
    if (current.startsWith('-')) {
      return current.slice(1);
    }
    return `-${current}`;
  }

  if (key === '.') {
    if (current.includes('.')) {
      return current;
    }
    if (current === '' || current === '-') {
      return `${current}0.`;
    }
    return `${current}.`;
  }

  if (current === '0') {
    return key;
  }

  if (current === '-0') {
    return `-${key}`;
  }

  return `${current}${key}`;
}
