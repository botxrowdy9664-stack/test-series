import { describe, expect, it } from 'vitest';
import { EXAM_CONFIG } from '../config/exam';
import type { Attempt, ExamConfig, MockTest } from '../types';
import {
  formatDurationCompact,
  isNumericalAnswerCorrect,
  parseNumericAnswer,
  scoreAttempt,
} from './scoring';

const TEST_FIXTURE: MockTest = {
  id: 'unit-test-1',
  title: { en: 'Unit Test 1', hi: 'यूनिट टेस्ट 1' },
  questions: [
    {
      id: 'p-1',
      subject: 'physics',
      type: 'mcq',
      prompt: { en: 'Physics MCQ' },
      options: [
        { id: 'A', text: { en: '1' } },
        { id: 'B', text: { en: '2' } },
      ],
      correctOptionId: 'B',
    },
    {
      id: 'p-2',
      subject: 'physics',
      type: 'numerical',
      prompt: { en: 'Physics Numerical' },
      correctNumeric: 3.14,
    },
    {
      id: 'c-1',
      subject: 'chemistry',
      type: 'mcq',
      prompt: { en: 'Chemistry MCQ' },
      options: [
        { id: 'A', text: { en: '1' } },
        { id: 'C', text: { en: '3' } },
      ],
      correctOptionId: 'A',
    },
    {
      id: 'c-2',
      subject: 'chemistry',
      type: 'numerical',
      prompt: { en: 'Chemistry Numerical' },
      correctNumeric: -5,
    },
    {
      id: 'm-1',
      subject: 'mathematics',
      type: 'mcq',
      prompt: { en: 'Math MCQ' },
      options: [
        { id: 'A', text: { en: '1' } },
        { id: 'D', text: { en: '4' } },
      ],
      correctOptionId: 'D',
    },
    {
      id: 'm-2',
      subject: 'mathematics',
      type: 'numerical',
      prompt: { en: 'Math Numerical' },
      correctNumeric: 12,
    },
  ],
};

function makeAttempt(responses: Record<string, string>, timeSpentMs: Record<string, number> = {}): Attempt {
  return {
    id: 'attempt-1',
    testId: TEST_FIXTURE.id,
    sessionId: 'session-1',
    language: 'en',
    startedAt: '2026-01-01T10:00:00.000Z',
    submittedAt: '2026-01-01T11:00:00.000Z',
    status: 'submitted',
    responses,
    timeSpentMs,
  };
}

describe('scoreAttempt', () => {
  it('scores all correct answers accurately across MCQ and numerical questions', () => {
    const attempt = makeAttempt({
      'p-1': 'B',
      'p-2': '3.14',
      'c-1': 'A',
      'c-2': '-5',
      'm-1': 'D',
      'm-2': '12',
    });

    const result = scoreAttempt(attempt, TEST_FIXTURE, EXAM_CONFIG);

    expect(result.totalScore).toBe(24);
    expect(result.maxScore).toBe(24);
    expect(result.percentage).toBe(100);
    expect(result.accuracy).toBe(100);
    expect(result.correct).toBe(6);
    expect(result.wrong).toBe(0);
    expect(result.unattempted).toBe(0);
    expect(result.attempted).toBe(6);
    expect(result.positiveMarks).toBe(24);
    expect(result.negativeMarks).toBe(0);
    expect(result.subjects).toHaveLength(3);
    for (const subject of result.subjects) {
      expect(subject.score).toBe(8);
      expect(subject.accuracy).toBe(100);
    }
  });

  it('scores all wrong answers with negative marking from config', () => {
    const attempt = makeAttempt({
      'p-1': 'A',
      'p-2': '9.99',
      'c-1': 'C',
      'c-2': '5',
      'm-1': 'A',
      'm-2': '0',
    });

    const result = scoreAttempt(attempt, TEST_FIXTURE, EXAM_CONFIG);

    expect(result.totalScore).toBe(-6);
    expect(result.positiveMarks).toBe(0);
    expect(result.negativeMarks).toBe(-6);
    expect(result.correct).toBe(0);
    expect(result.wrong).toBe(6);
    expect(result.unattempted).toBe(0);
    expect(result.attempted).toBe(6);
    expect(result.accuracy).toBe(0);
    expect(result.percentage).toBe(-25);
  });

  it('scores all blank attempts as unattempted with zero score and accuracy', () => {
    const attempt = makeAttempt({});
    const result = scoreAttempt(attempt, TEST_FIXTURE, EXAM_CONFIG);

    expect(result.totalScore).toBe(0);
    expect(result.maxScore).toBe(24);
    expect(result.percentage).toBe(0);
    expect(result.accuracy).toBe(0);
    expect(result.attempted).toBe(0);
    expect(result.correct).toBe(0);
    expect(result.wrong).toBe(0);
    expect(result.unattempted).toBe(6);
    expect(result.questionResults.every((q) => q.outcome === 'unattempted')).toBe(true);
    expect(result.questionResults.every((q) => q.studentAnswer === null)).toBe(true);
  });

  it('handles mixed responses including answered, wrong, blank, and incomplete keypad input', () => {
    const attempt = makeAttempt(
      {
        'p-1': 'B', // correct (+4)
        'p-2': '3.145', // correct within 0.01 (+4)
        'c-1': 'C', // wrong (-1)
        'c-2': '-', // incomplete numeric -> unattempted (0)
        'm-1': '   ', // blank -> unattempted (0)
        'm-2': '11', // wrong (-1)
      },
      { 'p-1': 45000, 'c-1': 12000 },
    );

    const result = scoreAttempt(attempt, TEST_FIXTURE, EXAM_CONFIG);

    expect(result.totalScore).toBe(6);
    expect(result.positiveMarks).toBe(8);
    expect(result.negativeMarks).toBe(-2);
    expect(result.correct).toBe(2);
    expect(result.wrong).toBe(2);
    expect(result.unattempted).toBe(2);
    expect(result.attempted).toBe(4);
    expect(result.accuracy).toBe(50);

    const physics = result.subjects.find((s) => s.subject === 'physics');
    const chemistry = result.subjects.find((s) => s.subject === 'chemistry');
    const math = result.subjects.find((s) => s.subject === 'mathematics');

    expect(physics).toEqual({
      subject: 'physics',
      totalQuestions: 2,
      attempted: 2,
      correct: 2,
      wrong: 0,
      unattempted: 0,
      score: 8,
      maxScore: 8,
      accuracy: 100,
    });
    expect(chemistry?.score).toBe(-1);
    expect(chemistry?.unattempted).toBe(1);
    expect(chemistry?.accuracy).toBe(0);
    expect(math?.score).toBe(-1);
    expect(math?.unattempted).toBe(1);

    expect(result.questionResults[0].timeSpentMs).toBe(45000);
    expect(result.questionResults[2].timeSpentMs).toBe(12000);
    expect(result.questionResults[3].outcome).toBe('unattempted');
  });

  it('respects custom negative marking values from ExamConfig separately for MCQ and numerical', () => {
    const customConfig: ExamConfig = {
      ...EXAM_CONFIG,
      marking: {
        correct: 5,
        incorrectMcq: -2,
        incorrectNumerical: 0,
        unattempted: 0,
      },
    };

    const attempt = makeAttempt({
      'p-1': 'B', // +5
      'p-2': '100', // 0 (incorrectNumerical)
      'c-1': 'C', // -2 (incorrectMcq)
      'c-2': '-5', // +5
    });

    const result = scoreAttempt(attempt, TEST_FIXTURE, customConfig);

    expect(result.maxScore).toBe(30);
    expect(result.totalScore).toBe(8);
    expect(result.positiveMarks).toBe(10);
    expect(result.negativeMarks).toBe(-2);
    expect(result.questionResults[1].marksAwarded).toBe(0);
    expect(result.questionResults[2].marksAwarded).toBe(-2);
  });

  it('validates numerical tolerance boundaries cleanly', () => {
    expect(isNumericalAnswerCorrect('3.14', 3.14, 0.01)).toBe(true);
    expect(isNumericalAnswerCorrect('3.15', 3.14, 0.01)).toBe(true);
    expect(isNumericalAnswerCorrect('3.13', 3.14, 0.01)).toBe(true);
    expect(isNumericalAnswerCorrect('3.151', 3.14, 0.01)).toBe(false);
    expect(isNumericalAnswerCorrect('3.129', 3.14, 0.01)).toBe(false);
    expect(isNumericalAnswerCorrect('-5.005', -5, 0.01)).toBe(true);
    expect(isNumericalAnswerCorrect('-5.02', -5, 0.01)).toBe(false);
    expect(isNumericalAnswerCorrect('12.0', 12, 0)).toBe(true);
    expect(isNumericalAnswerCorrect('12.001', 12, 0)).toBe(false);
    expect(isNumericalAnswerCorrect('12.5', 12, 0.5)).toBe(true);
    expect(isNumericalAnswerCorrect('abc', 12, 0.5)).toBe(false);
  });

  it('parses numeric answers and treats bare punctuation or non-numeric strings as null', () => {
    expect(parseNumericAnswer(' 42.5 ')).toBe(42.5);
    expect(parseNumericAnswer('-3')).toBe(-3);
    expect(parseNumericAnswer('')).toBeNull();
    expect(parseNumericAnswer('-')).toBeNull();
    expect(parseNumericAnswer('.')).toBeNull();
    expect(parseNumericAnswer('-.')).toBeNull();
    expect(parseNumericAnswer('NaN')).toBeNull();
  });

  it('formats elapsed question durations concisely', () => {
    expect(formatDurationCompact(0)).toBe('0s');
    expect(formatDurationCompact(18400)).toBe('18s');
    expect(formatDurationCompact(72000)).toBe('1m 12s');
  });
});
