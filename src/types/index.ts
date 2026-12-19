export type Language = 'en' | 'hi';

export type SubjectId = 'physics' | 'chemistry' | 'mathematics';

export type QuestionType = 'mcq' | 'numerical';

export type AttemptStatus = 'in_progress' | 'submitted';

export type TimerPhase = 'normal' | 'warning' | 'critical';

export type PaletteStatus =
  | 'not_visited'
  | 'not_answered'
  | 'answered'
  | 'marked_for_review'
  | 'answered_and_marked';

export type KeypadKey =
  | '0'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '.'
  | '-'
  | 'backspace'
  | 'clear';

export interface SubjectConfig {
  readonly id: SubjectId;
  readonly mcqCount: number;
  readonly numericalCount: number;
  readonly totalQuestions: number;
}

export interface MarkingScheme {
  readonly correct: number;
  readonly incorrectMcq: number;
  readonly incorrectNumerical: number;
  readonly unattempted: number;
}

export interface NextSessionConfig {
  readonly label: LocalizedText;
  readonly isoDate: string;
}

export interface ExamConfig {
  readonly durationMinutes: number;
  readonly warningThresholdMinutes: number;
  readonly criticalThresholdMinutes: number;
  readonly resultCooldownSeconds: number;
  readonly totalQuestions: number;
  readonly totalMarks: number;
  readonly numericalTolerance: number;
  readonly weakChapterAccuracyThreshold: number;
  readonly slowQuestionThresholdSeconds: number;
  readonly nextSession: NextSessionConfig;
  readonly marking: MarkingScheme;
  readonly subjects: readonly SubjectConfig[];
  readonly paletteOrder: readonly PaletteStatus[];
  readonly defaultTestId: string;
}

export interface LocalizedText {
  readonly en: string;
  readonly hi?: string;
}

export interface QuestionOption {
  readonly id: string;
  readonly text: LocalizedText;
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export type MistakeTag = 'concept' | 'calculation' | 'silly';

export interface Question {
  readonly id: string;
  readonly subject: SubjectId;
  readonly type: QuestionType;
  readonly prompt: LocalizedText;
  readonly options?: readonly QuestionOption[];
  readonly correctOptionId?: string;
  readonly correctNumeric?: number;
  readonly solution?: LocalizedText;
  readonly chapterId?: string;
  readonly chapter?: LocalizedText;
  readonly difficulty?: Difficulty;
}

export interface Attempt {
  readonly id: string;
  readonly testId: string;
  readonly sessionId: string;
  readonly language: Language;
  readonly startedAt: string;
  readonly submittedAt: string | null;
  readonly status: AttemptStatus;
  readonly currentQuestionId?: string;
  readonly responses?: Record<string, string>;
  readonly statuses?: Record<string, PaletteStatus>;
  readonly timeSpentMs?: Record<string, number>;
  readonly activeQuestionStartedAt?: number | null;
  readonly tabSwitchCount?: number;
  readonly fullscreenExitCount?: number;
  readonly autoSubmitted?: boolean;
  readonly mistakeTags?: Record<string, MistakeTag>;
}

export interface MockTestSummary {
  readonly id: string;
  readonly title: Record<Language, string>;
  readonly durationMinutes: number;
  readonly totalQuestions: number;
  readonly totalMarks: number;
}

export interface MockTest {
  readonly id: string;
  readonly title: LocalizedText;
  readonly questions: readonly Question[];
  readonly durationMinutes?: number;
  readonly sourceTestId?: string;
  readonly isRetest?: boolean;
}

export type QuestionOutcome = 'correct' | 'wrong' | 'unattempted';

export type ReviewFilter = 'all' | QuestionOutcome;

export interface QuestionResult {
  readonly questionId: string;
  readonly questionNumber: number;
  readonly subject: SubjectId;
  readonly type: QuestionType;
  readonly outcome: QuestionOutcome;
  readonly marksAwarded: number;
  readonly maxMarks: number;
  readonly studentAnswer: string | null;
  readonly correctAnswer: string;
  readonly timeSpentMs: number;
}

export interface SubjectScore {
  readonly subject: SubjectId;
  readonly totalQuestions: number;
  readonly attempted: number;
  readonly correct: number;
  readonly wrong: number;
  readonly unattempted: number;
  readonly score: number;
  readonly maxScore: number;
  readonly accuracy: number;
}

export interface AttemptScoreResult {
  readonly totalScore: number;
  readonly maxScore: number;
  readonly percentage: number;
  readonly totalQuestions: number;
  readonly attempted: number;
  readonly correct: number;
  readonly wrong: number;
  readonly unattempted: number;
  readonly accuracy: number;
  readonly positiveMarks: number;
  readonly negativeMarks: number;
  readonly subjects: readonly SubjectScore[];
  readonly questionResults: readonly QuestionResult[];
}

export type SuggestionKey =
  | 'revise_concepts'
  | 'reduce_negative'
  | 'attempt_more'
  | 'practice_speed';

export interface ChapterAnalysis {
  readonly chapterId: string;
  readonly chapter: LocalizedText;
  readonly subject: SubjectId;
  readonly totalQuestions: number;
  readonly attempted: number;
  readonly correct: number;
  readonly wrong: number;
  readonly unattempted: number;
  readonly score: number;
  readonly maxScore: number;
  readonly accuracy: number;
  readonly isWeak: boolean;
}

export interface DifficultyAnalysis {
  readonly difficulty: Difficulty;
  readonly totalQuestions: number;
  readonly attempted: number;
  readonly correct: number;
  readonly wrong: number;
  readonly unattempted: number;
  readonly score: number;
  readonly maxScore: number;
  readonly accuracy: number;
}

export interface SubjectTimeAnalysis {
  readonly subject: SubjectId;
  readonly totalQuestions: number;
  readonly timedQuestions: number;
  readonly totalSeconds: number;
  readonly averageSeconds: number;
}

export interface TimePerQuestionPoint {
  readonly questionId: string;
  readonly questionNumber: number;
  readonly label: string;
  readonly subject: SubjectId;
  readonly seconds: number;
  readonly outcome: QuestionOutcome;
  readonly isSlow: boolean;
}

export interface WeakAreaItem {
  readonly chapterId: string;
  readonly chapter: LocalizedText;
  readonly subject: SubjectId;
  readonly accuracy: number;
  readonly wrong: number;
  readonly unattempted: number;
  readonly suggestionKey: SuggestionKey;
}

export interface AttemptAnalysis {
  readonly chapterStats: readonly ChapterAnalysis[];
  readonly difficultyStats: readonly DifficultyAnalysis[];
  readonly timePerQuestion: readonly TimePerQuestionPoint[];
  readonly slowQuestions: readonly TimePerQuestionPoint[];
  readonly subjectAverageTime: readonly SubjectTimeAnalysis[];
  readonly totalTimeSeconds: number;
  readonly averageTimeSeconds: number;
  readonly marksLostToNegative: number;
  readonly weakAreas: readonly WeakAreaItem[];
  readonly slowThresholdSeconds: number;
  readonly weakChapterThreshold: number;
}

export type FontSizeLevel = 'sm' | 'md' | 'lg';

export type TestTypeMode = 'full' | 'subject' | 'chapter';

export interface CountdownParts {
  readonly days: number;
  readonly hours: number;
  readonly minutes: number;
  readonly seconds: number;
  readonly isExpired: boolean;
}

export interface ChapterOption {
  readonly chapterId: string;
  readonly chapter: LocalizedText;
  readonly subject: SubjectId;
  readonly questionCount: number;
  readonly difficulty: Difficulty | undefined;
}

export interface HistoryEntry {
  readonly attemptId: string;
  readonly testId: string;
  readonly testTitle: LocalizedText;
  readonly submittedAt: string;
  readonly startedAt: string;
  readonly totalScore: number;
  readonly maxScore: number;
  readonly percentage: number;
  readonly accuracy: number;
  readonly correct: number;
  readonly wrong: number;
  readonly unattempted: number;
  readonly autoSubmitted: boolean;
  readonly isRetest: boolean;
}
