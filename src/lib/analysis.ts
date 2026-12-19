import { EXAM_CONFIG } from '@/src/config/exam';
import { calculateAccuracy } from '@/src/lib/scoring';
import type {
  AttemptAnalysis,
  AttemptScoreResult,
  ChapterAnalysis,
  Difficulty,
  DifficultyAnalysis,
  ExamConfig,
  LocalizedText,
  MockTest,
  Question,
  SubjectId,
  SubjectTimeAnalysis,
  SuggestionKey,
  TimePerQuestionPoint,
  WeakAreaItem,
} from '@/src/types';

const DIFFICULTY_ORDER: readonly Difficulty[] = ['easy', 'medium', 'hard'];

const DEFAULT_CHAPTER: LocalizedText = {
  en: 'General',
  hi: 'सामान्य',
};

function pickSuggestionKey(chapter: {
  attempted: number;
  wrong: number;
  unattempted: number;
  accuracy: number;
}): SuggestionKey {
  if (chapter.attempted === 0 && chapter.unattempted > 0) {
    return 'attempt_more';
  }
  if (chapter.wrong > 0 && chapter.accuracy < 50) {
    return 'revise_concepts';
  }
  if (chapter.wrong > 0) {
    return 'reduce_negative';
  }
  return 'practice_speed';
}

export function analyzeAttempt(
  scoreResult: AttemptScoreResult,
  test: MockTest,
  config: ExamConfig = EXAM_CONFIG,
): AttemptAnalysis {
  const questionMap = new Map<string, Question>();
  for (const question of test.questions) {
    questionMap.set(question.id, question);
  }

  const chapterBuckets = new Map<
    string,
    {
      chapterId: string;
      chapter: LocalizedText;
      subject: SubjectId;
      totalQuestions: number;
      correct: number;
      wrong: number;
      unattempted: number;
      score: number;
      maxScore: number;
    }
  >();

  const difficultyBuckets = new Map<
    Difficulty,
    {
      totalQuestions: number;
      correct: number;
      wrong: number;
      unattempted: number;
      score: number;
      maxScore: number;
    }
  >();

  for (const diff of DIFFICULTY_ORDER) {
    difficultyBuckets.set(diff, {
      totalQuestions: 0,
      correct: 0,
      wrong: 0,
      unattempted: 0,
      score: 0,
      maxScore: 0,
    });
  }

  const subjectTimeBuckets = new Map<
    SubjectId,
    {
      totalQuestions: number;
      timedQuestions: number;
      totalSeconds: number;
    }
  >();

  for (const subject of config.subjects) {
    subjectTimeBuckets.set(subject.id, {
      totalQuestions: 0,
      timedQuestions: 0,
      totalSeconds: 0,
    });
  }

  const timePerQuestion: TimePerQuestionPoint[] = [];
  let totalTimeSeconds = 0;
  let timedQuestionCount = 0;

  for (const item of scoreResult.questionResults) {
    const question = questionMap.get(item.questionId);
    const chapterId = question?.chapterId ?? `${item.subject}-general`;
    const chapter = question?.chapter ?? DEFAULT_CHAPTER;
    const difficulty: Difficulty = question?.difficulty ?? 'medium';

    let chBucket = chapterBuckets.get(chapterId);
    if (!chBucket) {
      chBucket = {
        chapterId,
        chapter,
        subject: item.subject,
        totalQuestions: 0,
        correct: 0,
        wrong: 0,
        unattempted: 0,
        score: 0,
        maxScore: 0,
      };
      chapterBuckets.set(chapterId, chBucket);
    }

    chBucket.totalQuestions += 1;
    chBucket.score += item.marksAwarded;
    chBucket.maxScore += item.maxMarks;

    const diffBucket = difficultyBuckets.get(difficulty)!;
    diffBucket.totalQuestions += 1;
    diffBucket.score += item.marksAwarded;
    diffBucket.maxScore += item.maxMarks;

    if (item.outcome === 'correct') {
      chBucket.correct += 1;
      diffBucket.correct += 1;
    } else if (item.outcome === 'wrong') {
      chBucket.wrong += 1;
      diffBucket.wrong += 1;
    } else {
      chBucket.unattempted += 1;
      diffBucket.unattempted += 1;
    }

    const seconds = Math.max(0, Math.round(item.timeSpentMs / 1000));
    totalTimeSeconds += seconds;
    if (seconds > 0) {
      timedQuestionCount += 1;
    }

    let subTimeBucket = subjectTimeBuckets.get(item.subject);
    if (!subTimeBucket) {
      subTimeBucket = {
        totalQuestions: 0,
        timedQuestions: 0,
        totalSeconds: 0,
      };
      subjectTimeBuckets.set(item.subject, subTimeBucket);
    }
    subTimeBucket.totalQuestions += 1;
    subTimeBucket.totalSeconds += seconds;
    if (seconds > 0) {
      subTimeBucket.timedQuestions += 1;
    }

    timePerQuestion.push({
      questionId: item.questionId,
      questionNumber: item.questionNumber,
      label: `Q${item.questionNumber}`,
      subject: item.subject,
      seconds,
      outcome: item.outcome,
      isSlow: seconds >= config.slowQuestionThresholdSeconds,
    });
  }

  const chapterStats: ChapterAnalysis[] = Array.from(chapterBuckets.values())
    .map((bucket) => {
      const attempted = bucket.correct + bucket.wrong;
      const accuracy = calculateAccuracy(bucket.correct, attempted);
      const isWeak =
        attempted === 0 || accuracy < config.weakChapterAccuracyThreshold;
      return {
        chapterId: bucket.chapterId,
        chapter: bucket.chapter,
        subject: bucket.subject,
        totalQuestions: bucket.totalQuestions,
        attempted,
        correct: bucket.correct,
        wrong: bucket.wrong,
        unattempted: bucket.unattempted,
        score: bucket.score,
        maxScore: bucket.maxScore,
        accuracy,
        isWeak,
      };
    })
    .sort((a, b) => {
      if (a.accuracy !== b.accuracy) {
        return a.accuracy - b.accuracy;
      }
      if (a.wrong !== b.wrong) {
        return b.wrong - a.wrong;
      }
      return b.unattempted - a.unattempted;
    });

  const difficultyStats: DifficultyAnalysis[] = DIFFICULTY_ORDER.map(
    (difficulty) => {
      const bucket = difficultyBuckets.get(difficulty)!;
      const attempted = bucket.correct + bucket.wrong;
      return {
        difficulty,
        totalQuestions: bucket.totalQuestions,
        attempted,
        correct: bucket.correct,
        wrong: bucket.wrong,
        unattempted: bucket.unattempted,
        score: bucket.score,
        maxScore: bucket.maxScore,
        accuracy: calculateAccuracy(bucket.correct, attempted),
      };
    },
  );

  const subjectAverageTime: SubjectTimeAnalysis[] = Array.from(
    subjectTimeBuckets.entries(),
  ).map(([subject, bucket]) => ({
    subject,
    totalQuestions: bucket.totalQuestions,
    timedQuestions: bucket.timedQuestions,
    totalSeconds: bucket.totalSeconds,
    averageSeconds:
      bucket.timedQuestions > 0
        ? Math.round(bucket.totalSeconds / bucket.timedQuestions)
        : 0,
  }));

  const slowQuestions = timePerQuestion
    .filter((point) => point.isSlow)
    .sort((a, b) => b.seconds - a.seconds);

  const weakAreas: WeakAreaItem[] = chapterStats
    .filter((chapter) => chapter.wrong > 0 || chapter.unattempted > 0 || chapter.accuracy < 100)
    .sort((a, b) => {
      if (a.wrong !== b.wrong && (a.accuracy === 0 && b.accuracy === 0)) {
        return b.wrong - a.wrong;
      }
      if (a.accuracy !== b.accuracy) {
        return a.accuracy - b.accuracy;
      }
      return b.wrong - a.wrong;
    })
    .slice(0, 3)
    .map((chapter) => ({
      chapterId: chapter.chapterId,
      chapter: chapter.chapter,
      subject: chapter.subject,
      accuracy: chapter.accuracy,
      wrong: chapter.wrong,
      unattempted: chapter.unattempted,
      suggestionKey: pickSuggestionKey(chapter),
    }));

  return {
    chapterStats,
    difficultyStats,
    timePerQuestion,
    slowQuestions,
    subjectAverageTime,
    totalTimeSeconds,
    averageTimeSeconds:
      timedQuestionCount > 0
        ? Math.round(totalTimeSeconds / timedQuestionCount)
        : 0,
    marksLostToNegative: Math.abs(scoreResult.negativeMarks),
    weakAreas,
    slowThresholdSeconds: config.slowQuestionThresholdSeconds,
    weakChapterThreshold: config.weakChapterAccuracyThreshold,
  };
}

export function createRetestMiniTest(
  sourceTest: MockTest,
  scoreResult: AttemptScoreResult,
  config: ExamConfig = EXAM_CONFIG,
  nowMs: number = Date.now(),
): MockTest | null {
  const retryIds = new Set(
    scoreResult.questionResults
      .filter((item) => item.outcome === 'wrong' || item.outcome === 'unattempted')
      .map((item) => item.questionId),
  );

  const questions = sourceTest.questions.filter((q) => retryIds.has(q.id));
  if (questions.length === 0) {
    return null;
  }

  const ratio =
    config.totalQuestions > 0 ? questions.length / config.totalQuestions : 0.25;
  const scaledMinutes = Math.max(5, Math.ceil(ratio * config.durationMinutes));

  const id = `retest-${sourceTest.id}-${nowMs.toString(36)}`;

  return {
    id,
    sourceTestId: sourceTest.id,
    isRetest: true,
    durationMinutes: scaledMinutes,
    title: {
      en: `Retest: Wrong & Unattempted (${questions.length} Qs)`,
      hi: `पुनः अभ्यास: गलत एवं अनुत्तरित (${questions.length} प्रश्न)`,
    },
    questions,
  };
}
