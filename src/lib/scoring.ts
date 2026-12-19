import { EXAM_CONFIG } from '@/src/config/exam';
import type {
  Attempt,
  AttemptScoreResult,
  ExamConfig,
  MockTest,
  Question,
  QuestionOutcome,
  QuestionResult,
  SubjectId,
  SubjectScore,
} from '@/src/types';

const FLOAT_EPSILON = 1e-9;
const INCOMPLETE_NUMERIC_INPUTS = new Set(['-', '.', '-.']);

export function parseNumericAnswer(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed.length === 0 || INCOMPLETE_NUMERIC_INPUTS.has(trimmed)) {
    return null;
  }
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

export function isNumericalAnswerCorrect(
  studentRaw: string,
  correctValue: number,
  tolerance: number,
): boolean {
  const parsed = parseNumericAnswer(studentRaw);
  if (parsed === null || !Number.isFinite(correctValue)) {
    return false;
  }
  const safeTolerance = Math.max(0, tolerance);
  return Math.abs(parsed - correctValue) <= safeTolerance + FLOAT_EPSILON;
}

export function calculateAccuracy(correct: number, attempted: number): number {
  if (attempted <= 0) {
    return 0;
  }
  return Math.round((correct / attempted) * 1000) / 10;
}

export function calculatePercentage(score: number, maxScore: number): number {
  if (maxScore <= 0) {
    return 0;
  }
  return Math.round((score / maxScore) * 1000) / 10;
}

export function formatDurationCompact(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) {
    return `${seconds}s`;
  }
  return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
}

function getCorrectAnswerDisplay(question: Question): string {
  if (question.type === 'mcq') {
    return question.correctOptionId ?? '';
  }
  return question.correctNumeric !== undefined ? String(question.correctNumeric) : '';
}

function evaluateQuestion(
  question: Question,
  rawResponse: string | undefined,
  config: ExamConfig,
): { outcome: QuestionOutcome; marksAwarded: number; studentAnswer: string | null } {
  const trimmed = typeof rawResponse === 'string' ? rawResponse.trim() : '';

  if (trimmed.length === 0) {
    return {
      outcome: 'unattempted',
      marksAwarded: config.marking.unattempted,
      studentAnswer: null,
    };
  }

  if (question.type === 'mcq') {
    const isCorrect =
      question.correctOptionId !== undefined && trimmed === question.correctOptionId;
    return {
      outcome: isCorrect ? 'correct' : 'wrong',
      marksAwarded: isCorrect ? config.marking.correct : config.marking.incorrectMcq,
      studentAnswer: trimmed,
    };
  }

  if (INCOMPLETE_NUMERIC_INPUTS.has(trimmed)) {
    return {
      outcome: 'unattempted',
      marksAwarded: config.marking.unattempted,
      studentAnswer: null,
    };
  }

  const isCorrect =
    question.correctNumeric !== undefined &&
    isNumericalAnswerCorrect(trimmed, question.correctNumeric, config.numericalTolerance);

  return {
    outcome: isCorrect ? 'correct' : 'wrong',
    marksAwarded: isCorrect
      ? config.marking.correct
      : config.marking.incorrectNumerical,
    studentAnswer: trimmed,
  };
}

export function scoreAttempt(
  attempt: Attempt,
  test: MockTest,
  config: ExamConfig = EXAM_CONFIG,
): AttemptScoreResult {
  const responses = attempt.responses ?? {};
  const timeSpentMap = attempt.timeSpentMs ?? {};

  const questionResults: QuestionResult[] = [];
  let totalScore = 0;
  let positiveMarks = 0;
  let negativeMarks = 0;
  let correct = 0;
  let wrong = 0;
  let unattempted = 0;

  const subjectBuckets = new Map<
    SubjectId,
    {
      totalQuestions: number;
      correct: number;
      wrong: number;
      unattempted: number;
      score: number;
      maxScore: number;
    }
  >();

  for (const subjectConfig of config.subjects) {
    subjectBuckets.set(subjectConfig.id, {
      totalQuestions: 0,
      correct: 0,
      wrong: 0,
      unattempted: 0,
      score: 0,
      maxScore: 0,
    });
  }

  test.questions.forEach((question, index) => {
    const evaluated = evaluateQuestion(question, responses[question.id], config);
    const maxMarks = config.marking.correct;

    totalScore += evaluated.marksAwarded;
    if (evaluated.marksAwarded > 0) {
      positiveMarks += evaluated.marksAwarded;
    } else if (evaluated.marksAwarded < 0) {
      negativeMarks += evaluated.marksAwarded;
    }

    let bucket = subjectBuckets.get(question.subject);
    if (!bucket) {
      bucket = {
        totalQuestions: 0,
        correct: 0,
        wrong: 0,
        unattempted: 0,
        score: 0,
        maxScore: 0,
      };
      subjectBuckets.set(question.subject, bucket);
    }

    bucket.totalQuestions += 1;
    bucket.score += evaluated.marksAwarded;
    bucket.maxScore += maxMarks;

    if (evaluated.outcome === 'correct') {
      correct += 1;
      bucket.correct += 1;
    } else if (evaluated.outcome === 'wrong') {
      wrong += 1;
      bucket.wrong += 1;
    } else {
      unattempted += 1;
      bucket.unattempted += 1;
    }

    questionResults.push({
      questionId: question.id,
      questionNumber: index + 1,
      subject: question.subject,
      type: question.type,
      outcome: evaluated.outcome,
      marksAwarded: evaluated.marksAwarded,
      maxMarks,
      studentAnswer: evaluated.studentAnswer,
      correctAnswer: getCorrectAnswerDisplay(question),
      timeSpentMs: Math.max(0, timeSpentMap[question.id] ?? 0),
    });
  });

  const subjects: SubjectScore[] = [];
  for (const [subject, bucket] of subjectBuckets.entries()) {
    const attemptedCount = bucket.correct + bucket.wrong;
    subjects.push({
      subject,
      totalQuestions: bucket.totalQuestions,
      attempted: attemptedCount,
      correct: bucket.correct,
      wrong: bucket.wrong,
      unattempted: bucket.unattempted,
      score: bucket.score,
      maxScore: bucket.maxScore,
      accuracy: calculateAccuracy(bucket.correct, attemptedCount),
    });
  }

  const totalQuestions = test.questions.length;
  const maxScore = totalQuestions * config.marking.correct;
  const attempted = correct + wrong;

  return {
    totalScore,
    maxScore,
    percentage: calculatePercentage(totalScore, maxScore),
    totalQuestions,
    attempted,
    correct,
    wrong,
    unattempted,
    accuracy: calculateAccuracy(correct, attempted),
    positiveMarks,
    negativeMarks,
    subjects,
    questionResults,
  };
}
