import { describe, expect, it } from 'vitest';
import { EXAM_CONFIG } from '../config/exam';
import type { Attempt, MockTest } from '../types';
import {
  buildChapterTest,
  buildHistoryEntries,
  buildSubjectTest,
  getCountdownToSession,
  getUniqueChapters,
} from './studyHelpers';

const STUDY_FIXTURE: MockTest = {
  id: 'mock-1',
  title: { en: 'Mock 1', hi: 'मॉक 1' },
  questions: [
    {
      id: 'p1',
      subject: 'physics',
      type: 'mcq',
      chapterId: 'kinematics',
      chapter: { en: 'Kinematics', hi: 'गतिकी' },
      difficulty: 'easy',
      prompt: { en: 'P1' },
      options: [{ id: 'A', text: { en: 'A' } }],
      correctOptionId: 'A',
    },
    {
      id: 'p2',
      subject: 'physics',
      type: 'mcq',
      chapterId: 'kinematics',
      chapter: { en: 'Kinematics', hi: 'गतिकी' },
      difficulty: 'medium',
      prompt: { en: 'P2' },
      options: [{ id: 'B', text: { en: 'B' } }],
      correctOptionId: 'B',
    },
    {
      id: 'c1',
      subject: 'chemistry',
      type: 'mcq',
      chapterId: 'bonding',
      chapter: { en: 'Bonding', hi: 'आबंधन' },
      difficulty: 'easy',
      prompt: { en: 'C1' },
      options: [{ id: 'A', text: { en: 'A' } }],
      correctOptionId: 'A',
    },
  ],
};

describe('studyHelpers', () => {
  it('computes countdown parts cleanly and clamps expired dates to zero', () => {
    const target = '2027-01-22T09:00:00Z';
    const oneDayTwoHours = Date.parse(target) - (86400 + 7200 + 180 + 5) * 1000;
    expect(getCountdownToSession(target, oneDayTwoHours)).toEqual({
      days: 1,
      hours: 2,
      minutes: 3,
      seconds: 5,
      isExpired: false,
    });

    expect(getCountdownToSession(target, Date.parse(target) + 5000)).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isExpired: true,
    });

    expect(getCountdownToSession('invalid-date', Date.now()).isExpired).toBe(true);
  });

  it('extracts unique chapters with counts from question tags', () => {
    const chapters = getUniqueChapters(STUDY_FIXTURE.questions);
    expect(chapters).toHaveLength(2);
    expect(chapters[0].chapterId).toBe('kinematics');
    expect(chapters[0].questionCount).toBe(2);
    expect(chapters[1].chapterId).toBe('bonding');
    expect(chapters[1].questionCount).toBe(1);
  });

  it('builds subject-wise and chapter-wise tests from tagged questions', () => {
    const phyTest = buildSubjectTest(STUDY_FIXTURE, 'physics', EXAM_CONFIG, 1000);
    expect(phyTest).not.toBeNull();
    expect(phyTest?.questions.map((q) => q.id)).toEqual(['p1', 'p2']);

    const emptyMath = buildSubjectTest(STUDY_FIXTURE, 'mathematics', EXAM_CONFIG, 1000);
    expect(emptyMath).toBeNull();

    const chTest = buildChapterTest(STUDY_FIXTURE, 'bonding', EXAM_CONFIG, 1000);
    expect(chTest).not.toBeNull();
    expect(chTest?.questions.map((q) => q.id)).toEqual(['c1']);
    expect(chTest?.durationMinutes).toBeGreaterThanOrEqual(5);

    expect(buildChapterTest(STUDY_FIXTURE, 'missing', EXAM_CONFIG, 1000)).toBeNull();
  });

  it('builds sorted test history entries for submitted attempts only', () => {
    const attempts: Attempt[] = [
      {
        id: 'att-1',
        testId: 'mock-1',
        sessionId: 's1',
        language: 'en',
        startedAt: '2026-12-01T10:00:00Z',
        submittedAt: '2026-12-01T10:20:00Z',
        status: 'submitted',
        responses: { p1: 'A' },
      },
      {
        id: 'att-draft',
        testId: 'mock-1',
        sessionId: 's1',
        language: 'en',
        startedAt: '2026-12-02T10:00:00Z',
        submittedAt: null,
        status: 'in_progress',
      },
      {
        id: 'att-2',
        testId: 'mock-1',
        sessionId: 's1',
        language: 'en',
        startedAt: '2026-12-05T10:00:00Z',
        submittedAt: '2026-12-05T10:25:00Z',
        status: 'submitted',
        responses: { p1: 'A', p2: 'B', c1: 'A' },
      },
    ];

    const history = buildHistoryEntries(attempts, {}, STUDY_FIXTURE, EXAM_CONFIG);
    expect(history).toHaveLength(2);
    expect(history[0].attemptId).toBe('att-2');
    expect(history[0].totalScore).toBe(12);
    expect(history[0].percentage).toBe(100);
    expect(history[1].attemptId).toBe('att-1');
    expect(history[1].totalScore).toBe(4);
    expect(history[1].accuracy).toBe(100);
  });

  it('scores multiple built-in papers independently in history', () => {
    const paper2: MockTest = {
      id: 'mock-2',
      title: { en: 'Mock 2', hi: 'मॉक 2' },
      questions: [
        {
          id: 'm2-q1',
          subject: 'mathematics',
          type: 'mcq',
          chapterId: 'vectors',
          chapter: { en: 'Vectors', hi: 'सदिश' },
          difficulty: 'easy',
          prompt: { en: 'Q1' },
          options: [
            { id: 'A', text: { en: 'A' } },
            { id: 'B', text: { en: 'B' } },
          ],
          correctOptionId: 'B',
        },
        {
          id: 'm2-q2',
          subject: 'physics',
          type: 'numerical',
          chapterId: 'nlm',
          chapter: { en: 'Laws of Motion', hi: 'गति के नियम' },
          difficulty: 'medium',
          prompt: { en: 'Q2' },
          correctNumeric: 42,
        },
      ],
    };

    const attempts: Attempt[] = [
      {
        id: 'att-p1',
        testId: 'mock-1',
        sessionId: 's1',
        language: 'en',
        startedAt: '2026-12-01T10:00:00Z',
        submittedAt: '2026-12-01T10:20:00Z',
        status: 'submitted',
        responses: { p1: 'A', p2: 'B' },
      },
      {
        id: 'att-p2',
        testId: 'mock-2',
        sessionId: 's1',
        language: 'en',
        startedAt: '2026-12-03T10:00:00Z',
        submittedAt: '2026-12-03T10:15:00Z',
        status: 'submitted',
        responses: { 'm2-q1': 'B', 'm2-q2': '42' },
      },
    ];

    const history = buildHistoryEntries(
      attempts,
      {},
      STUDY_FIXTURE,
      EXAM_CONFIG,
      [STUDY_FIXTURE, paper2],
    );
    expect(history).toHaveLength(2);
    expect(history[0].testId).toBe('mock-2');
    expect(history[0].testTitle.en).toBe('Mock 2');
    expect(history[0].totalScore).toBe(8);
    expect(history[0].maxScore).toBe(8);
    expect(history[0].percentage).toBe(100);

    expect(history[1].testId).toBe('mock-1');
    expect(history[1].testTitle.en).toBe('Mock 1');
    expect(history[1].totalScore).toBe(8);
    expect(history[1].maxScore).toBe(12);
  });
});
