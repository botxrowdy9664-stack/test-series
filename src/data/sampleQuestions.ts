import type { MockTest, Question } from '@/src/types';
import testsJson from './tests.json';

interface TestsJsonFile {
  readonly version: number;
  readonly papers: readonly MockTest[];
}

const TEST_BANK = testsJson as TestsJsonFile;

/**
 * All mock test papers loaded from the single JSON source: src/data/tests.json
 * To add/edit papers or questions, update src/data/tests.json directly.
 */
export const SAMPLE_TESTS: readonly MockTest[] = TEST_BANK.papers;

export const SAMPLE_QUESTIONS: readonly Question[] =
  SAMPLE_TESTS[0]?.questions ?? [];

export const ALL_SAMPLE_QUESTIONS: readonly Question[] = SAMPLE_TESTS.flatMap(
  (paper) => paper.questions,
);

export function getTestById(testId: string): MockTest {
  const found = SAMPLE_TESTS.find((paper) => paper.id === testId);
  if (found) {
    return found;
  }
  return {
    ...SAMPLE_TESTS[0],
    id: testId,
  };
}

export function getQuestionsForTest(testId: string): readonly Question[] {
  return getTestById(testId).questions;
}
