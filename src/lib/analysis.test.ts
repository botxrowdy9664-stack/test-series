import { describe, expect, it } from 'vitest';
import { EXAM_CONFIG } from '../config/exam';
import type { Attempt, MockTest } from '../types';
import { analyzeAttempt, createRetestMiniTest } from './analysis';
import { scoreAttempt } from './scoring';

const ANALYSIS_TEST: MockTest = {
  id: 'analysis-fixture',
  title: { en: 'Analysis Fixture', hi: 'विश्लेषण टेस्ट' },
  questions: [
    {
      id: 'q1',
      subject: 'physics',
      type: 'mcq',
      chapterId: 'kinematics',
      chapter: { en: 'Kinematics', hi: 'गतिकी' },
      difficulty: 'easy',
      prompt: { en: 'Q1' },
      options: [{ id: 'A', text: { en: 'A' } }, { id: 'B', text: { en: 'B' } }],
      correctOptionId: 'A',
    },
    {
      id: 'q2',
      subject: 'physics',
      type: 'mcq',
      chapterId: 'electrostatics',
      chapter: { en: 'Electrostatics', hi: 'स्थिरवैद्युतिकी' },
      difficulty: 'hard',
      prompt: { en: 'Q2' },
      options: [{ id: 'A', text: { en: 'A' } }, { id: 'B', text: { en: 'B' } }],
      correctOptionId: 'B',
    },
    {
      id: 'q3',
      subject: 'chemistry',
      type: 'mcq',
      chapterId: 'equilibrium',
      chapter: { en: 'Equilibrium', hi: 'साम्यावस्था' },
      difficulty: 'medium',
      prompt: { en: 'Q3' },
      options: [{ id: 'A', text: { en: 'A' } }, { id: 'B', text: { en: 'B' } }],
      correctOptionId: 'A',
    },
    {
      id: 'q4',
      subject: 'mathematics',
      type: 'mcq',
      chapterId: 'calculus',
      chapter: { en: 'Calculus', hi: 'कलन' },
      difficulty: 'hard',
      prompt: { en: 'Q4' },
      options: [{ id: 'A', text: { en: 'A' } }, { id: 'B', text: { en: 'B' } }],
      correctOptionId: 'A',
    },
  ],
};

function makeAttempt(
  responses: Record<string, string>,
  timeSpentMs: Record<string, number>,
): Attempt {
  return {
    id: 'att-a1',
    testId: ANALYSIS_TEST.id,
    sessionId: 'sess-1',
    language: 'en',
    startedAt: '2026-01-01T10:00:00.000Z',
    submittedAt: '2026-01-01T10:30:00.000Z',
    status: 'submitted',
    responses,
    timeSpentMs,
  };
}

describe('analyzeAttempt', () => {
  it('computes chapter-wise accuracy, difficulty breakdown, time stats, negative marks, and weak areas', () => {
    const attempt = makeAttempt(
      {
        q1: 'A', // physics kinematics easy correct (+4)
        q2: 'A', // physics electrostatics hard wrong (-1)
        q3: 'B', // chemistry equilibrium medium wrong (-1)
        // q4 unattempted (mathematics calculus hard) (0)
      },
      {
        q1: 30000, // 30s
        q2: 120000, // 120s (slow >= 90s)
        q3: 95000, // 95s (slow >= 90s)
        q4: 10000, // 10s
      },
    );

    const score = scoreAttempt(attempt, ANALYSIS_TEST, EXAM_CONFIG);
    const analysis = analyzeAttempt(score, ANALYSIS_TEST, EXAM_CONFIG);

    expect(analysis.marksLostToNegative).toBe(2);
    expect(analysis.totalTimeSeconds).toBe(255);
    expect(analysis.averageTimeSeconds).toBe(64);
    expect(analysis.slowQuestions.map((q) => q.questionId)).toEqual(['q2', 'q3']);

    const easy = analysis.difficultyStats.find((d) => d.difficulty === 'easy');
    const medium = analysis.difficultyStats.find((d) => d.difficulty === 'medium');
    const hard = analysis.difficultyStats.find((d) => d.difficulty === 'hard');
    expect(easy?.accuracy).toBe(100);
    expect(medium?.accuracy).toBe(0);
    expect(hard?.correct).toBe(0);
    expect(hard?.wrong).toBe(1);
    expect(hard?.unattempted).toBe(1);

    const physicsTime = analysis.subjectAverageTime.find((s) => s.subject === 'physics');
    expect(physicsTime?.averageSeconds).toBe(75);
    expect(physicsTime?.totalSeconds).toBe(150);

    expect(analysis.weakAreas).toHaveLength(3);
    expect(analysis.weakAreas.map((w) => w.chapterId)).toEqual([
      'electrostatics',
      'equilibrium',
      'calculus',
    ]);
    expect(analysis.weakAreas[0].suggestionKey).toBe('revise_concepts');
    expect(analysis.weakAreas[2].suggestionKey).toBe('attempt_more');

    const kinematics = analysis.chapterStats.find((c) => c.chapterId === 'kinematics');
    expect(kinematics?.isWeak).toBe(false);
  });

  it('creates a retest mini-test with only wrong and unattempted questions', () => {
    const attempt = makeAttempt({ q1: 'A', q2: 'A' }, {});
    const score = scoreAttempt(attempt, ANALYSIS_TEST, EXAM_CONFIG);
    const retest = createRetestMiniTest(ANALYSIS_TEST, score, EXAM_CONFIG, 123456);

    expect(retest).not.toBeNull();
    expect(retest?.isRetest).toBe(true);
    expect(retest?.questions.map((q) => q.id)).toEqual(['q2', 'q3', 'q4']);
    expect(retest?.durationMinutes).toBeGreaterThanOrEqual(5);
  });

  it('returns null for retest mini-test when every question is answered correctly', () => {
    const attempt = makeAttempt({ q1: 'A', q2: 'B', q3: 'A', q4: 'A' }, {});
    const score = scoreAttempt(attempt, ANALYSIS_TEST, EXAM_CONFIG);
    const retest = createRetestMiniTest(ANALYSIS_TEST, score, EXAM_CONFIG, 123456);

    expect(retest).toBeNull();
  });
});
