import type { ExamConfig } from '@/src/types';

export const EXAM_CONFIG: ExamConfig = {
  durationMinutes: 180,
  warningThresholdMinutes: 10,
  criticalThresholdMinutes: 5,
  resultCooldownSeconds: 120,
  totalQuestions: 75,
  totalMarks: 300,
  numericalTolerance: 0.01,
  weakChapterAccuracyThreshold: 60,
  slowQuestionThresholdSeconds: 90,
  nextSession: {
    label: {
      en: 'JEE Main Session 1 (Tentative)',
      hi: 'जेईई मेन सत्र 1 (संभावित)',
    },
    isoDate: '2027-01-22T09:00:00+05:30',
  },
  marking: {
    correct: 4,
    incorrectMcq: -1,
    incorrectNumerical: -1,
    unattempted: 0,
  },
  subjects: [
    {
      id: 'physics',
      mcqCount: 20,
      numericalCount: 5,
      totalQuestions: 25,
    },
    {
      id: 'chemistry',
      mcqCount: 20,
      numericalCount: 5,
      totalQuestions: 25,
    },
    {
      id: 'mathematics',
      mcqCount: 20,
      numericalCount: 5,
      totalQuestions: 25,
    },
  ],
  paletteOrder: [
    'not_visited',
    'not_answered',
    'answered',
    'marked_for_review',
    'answered_and_marked',
  ],
  defaultTestId: 'jee-main-2026-01-21-morning',
};

export function getTotalConfiguredQuestions(config: ExamConfig): number {
  return config.subjects.reduce((sum, subject) => sum + subject.totalQuestions, 0);
}

export function getTotalConfiguredMarks(config: ExamConfig): number {
  return getTotalConfiguredQuestions(config) * config.marking.correct;
}
