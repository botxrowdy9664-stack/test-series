import { EXAM_CONFIG } from '@/src/config/exam';
import { scoreAttempt } from '@/src/lib/scoring';
import type {
  Attempt,
  ChapterOption,
  CountdownParts,
  ExamConfig,
  HistoryEntry,
  MockTest,
  Question,
  SubjectId,
} from '@/src/types';

export function getCountdownToSession(
  isoDate: string,
  nowMs: number = Date.now(),
): CountdownParts {
  const targetMs = Date.parse(isoDate);
  if (!Number.isFinite(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }
  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isExpired: false };
}

export function getUniqueChapters(
  questions: readonly Question[],
): ChapterOption[] {
  const map = new Map<string, ChapterOption>();
  for (const q of questions) {
    const chapterId = q.chapterId ?? `${q.subject}-general`;
    const existing = map.get(chapterId);
    if (existing) {
      map.set(chapterId, {
        ...existing,
        questionCount: existing.questionCount + 1,
      });
    } else {
      map.set(chapterId, {
        chapterId,
        chapter: q.chapter ?? { en: 'General', hi: 'सामान्य' },
        subject: q.subject,
        questionCount: 1,
        difficulty: q.difficulty,
      });
    }
  }
  return Array.from(map.values());
}

const SUBJECT_NAMES = {
  physics: { en: 'Physics', hi: 'भौतिक विज्ञान' },
  chemistry: { en: 'Chemistry', hi: 'रसायन विज्ञान' },
  mathematics: { en: 'Mathematics', hi: 'गणित' },
} as const;

export function buildSubjectTest(
  sourceTest: MockTest,
  subject: SubjectId,
  config: ExamConfig = EXAM_CONFIG,
  nowMs: number = Date.now(),
): MockTest | null {
  const questions = sourceTest.questions.filter((q) => q.subject === subject);
  if (questions.length === 0) {
    return null;
  }
  const scaledMinutes = Math.max(
    10,
    Math.ceil((questions.length / Math.max(1, config.totalQuestions)) * config.durationMinutes),
  );
  const label = SUBJECT_NAMES[subject];
  return {
    id: `subject-${subject}-${nowMs.toString(36)}`,
    sourceTestId: sourceTest.id,
    durationMinutes: scaledMinutes,
    title: {
      en: `${label.en} Subject Test (${questions.length} Qs)`,
      hi: `${label.hi} विषय टेस्ट (${questions.length} प्रश्न)`,
    },
    questions,
  };
}

export function buildChapterTest(
  sourceTest: MockTest,
  chapterId: string,
  config: ExamConfig = EXAM_CONFIG,
  nowMs: number = Date.now(),
): MockTest | null {
  const questions = sourceTest.questions.filter((q) => q.chapterId === chapterId);
  if (questions.length === 0) {
    return null;
  }
  const chapter = questions[0].chapter ?? { en: chapterId, hi: chapterId };
  const scaledMinutes = Math.max(
    5,
    Math.ceil((questions.length / Math.max(1, config.totalQuestions)) * config.durationMinutes),
  );
  return {
    id: `chapter-${chapterId}-${nowMs.toString(36)}`,
    sourceTestId: sourceTest.id,
    durationMinutes: scaledMinutes,
    title: {
      en: `${chapter.en} Practice (${questions.length} Qs)`,
      hi: `${chapter.hi ?? chapter.en} अभ्यास (${questions.length} प्रश्न)`,
    },
    questions,
  };
}

export function buildHistoryEntries(
  attempts: readonly Attempt[],
  customTests: Readonly<Record<string, MockTest>>,
  defaultTest: MockTest,
  config: ExamConfig = EXAM_CONFIG,
  builtInTests: readonly MockTest[] = [],
): HistoryEntry[] {
  const entries: HistoryEntry[] = [];
  const builtInMap = new Map<string, MockTest>();
  for (const paper of builtInTests) {
    builtInMap.set(paper.id, paper);
  }

  for (const attempt of attempts) {
    if (attempt.status !== 'submitted' || !attempt.submittedAt) {
      continue;
    }
    const resolvedTest =
      customTests[attempt.testId] ??
      builtInMap.get(attempt.testId) ?? {
        ...defaultTest,
        id: attempt.testId,
      };
    const score = scoreAttempt(attempt, resolvedTest, config);
    entries.push({
      attemptId: attempt.id,
      testId: attempt.testId,
      testTitle: resolvedTest.title,
      submittedAt: attempt.submittedAt,
      startedAt: attempt.startedAt,
      totalScore: score.totalScore,
      maxScore: score.maxScore,
      percentage: score.percentage,
      accuracy: score.accuracy,
      correct: score.correct,
      wrong: score.wrong,
      unattempted: score.unattempted,
      autoSubmitted: Boolean(attempt.autoSubmitted),
      isRetest: Boolean(resolvedTest.isRetest),
    });
  }

  return entries.sort(
    (a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt),
  );
}
