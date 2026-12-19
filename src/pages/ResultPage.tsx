import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Clock,
  Download,
  MinusCircle,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { AnalysisDashboard } from '@/src/components/AnalysisDashboard';
import { MathText } from '@/src/components/MathText';
import { EXAM_CONFIG } from '@/src/config/exam';
import { getTestById } from '@/src/data/sampleQuestions';
import { analyzeAttempt, createRetestMiniTest } from '@/src/lib/analysis';
import {
  findLatestSubmittedAttempt,
  formatAttemptTimestamp,
} from '@/src/lib/attempt';
import {
  formatSignedMark,
  getTranslations,
  resolveLocalizedText,
} from '@/src/lib/i18n';
import { formatDurationCompact, scoreAttempt } from '@/src/lib/scoring';
import {
  formatMinutesSeconds,
  getCooldownRemainingSeconds,
} from '@/src/lib/timer';
import { useAttemptStore } from '@/src/store/useAttemptStore';
import { useBookmarkStore } from '@/src/store/useBookmarkStore';
import { useCustomTestStore } from '@/src/store/useCustomTestStore';
import { useLanguageStore } from '@/src/store/useLanguageStore';
import type {
  MistakeTag,
  Question,
  QuestionOutcome,
  ReviewFilter,
} from '@/src/types';

const MISTAKE_TAG_OPTIONS: readonly MistakeTag[] = [
  'concept',
  'calculation',
  'silly',
];

function findOptionText(
  question: Question,
  optionId: string,
): { en: string; hi?: string } | undefined {
  return question.options?.find((opt) => opt.id === optionId)?.text;
}

export function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const language = useLanguageStore((state) => state.language);
  const attempts = useAttemptStore((state) => state.attempts);
  const setMistakeTag = useAttemptStore((state) => state.setMistakeTag);
  const customTests = useCustomTestStore((state) => state.customTests);
  const saveCustomTest = useCustomTestStore((state) => state.saveCustomTest);
  const bookmarkedIds = useBookmarkStore((state) => state.bookmarkedIds);
  const toggleBookmark = useBookmarkStore((state) => state.toggleBookmark);
  const [activeFilter, setActiveFilter] = useState<ReviewFilter>('all');

  const t = getTranslations(language);
  const testId = id ?? EXAM_CONFIG.defaultTestId;

  const latestSubmitted = useMemo(
    () => findLatestSubmittedAttempt(attempts, testId),
    [attempts, testId],
  );

  const submittedAt = latestSubmitted?.submittedAt ?? null;
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(() =>
    getCooldownRemainingSeconds(submittedAt, EXAM_CONFIG.resultCooldownSeconds),
  );

  useEffect(() => {
    const syncCooldown = (): void => {
      setCooldownRemaining(
        getCooldownRemainingSeconds(
          submittedAt,
          EXAM_CONFIG.resultCooldownSeconds,
        ),
      );
    };

    syncCooldown();
    if (!submittedAt) {
      return;
    }

    const initialRemaining = getCooldownRemainingSeconds(
      submittedAt,
      EXAM_CONFIG.resultCooldownSeconds,
    );
    if (initialRemaining <= 0) {
      return;
    }

    const intervalId = window.setInterval(syncCooldown, 1000);
    window.addEventListener('focus', syncCooldown);
    document.addEventListener('visibilitychange', syncCooldown);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncCooldown);
      document.removeEventListener('visibilitychange', syncCooldown);
    };
  }, [submittedAt]);

  const test = useMemo(
    () => customTests[testId] ?? getTestById(testId),
    [customTests, testId],
  );

  const questionMap = useMemo(() => {
    const map = new Map<string, Question>();
    for (const question of test.questions) {
      map.set(question.id, question);
    }
    return map;
  }, [test.questions]);

  const scoreResult = useMemo(() => {
    if (!latestSubmitted) {
      return null;
    }
    return scoreAttempt(latestSubmitted, test, EXAM_CONFIG);
  }, [latestSubmitted, test]);

  const analysis = useMemo(() => {
    if (!scoreResult) {
      return null;
    }
    return analyzeAttempt(scoreResult, test, EXAM_CONFIG);
  }, [scoreResult, test]);

  const retestCount = scoreResult
    ? scoreResult.wrong + scoreResult.unattempted
    : 0;

  const handleRetestWrong = (): void => {
    if (!scoreResult) {
      return;
    }
    const miniTest = createRetestMiniTest(test, scoreResult, EXAM_CONFIG);
    if (!miniTest) {
      return;
    }
    saveCustomTest(miniTest);
    navigate(`/test/${encodeURIComponent(miniTest.id)}/instructions`);
  };

  const handleDownloadPdf = (): void => {
    window.print();
  };

  const filteredQuestions = useMemo(() => {
    if (!scoreResult) {
      return [];
    }
    if (activeFilter === 'all') {
      return scoreResult.questionResults;
    }
    return scoreResult.questionResults.filter(
      (item) => item.outcome === activeFilter,
    );
  }, [scoreResult, activeFilter]);

  const testTitleResolved = resolveLocalizedText(test.title, language);

  const filterOptions: readonly { id: ReviewFilter; label: string; count: number }[] =
    scoreResult
      ? [
          {
            id: 'all',
            label: t.result.review.filters.all,
            count: scoreResult.totalQuestions,
          },
          {
            id: 'correct',
            label: t.result.review.filters.correct,
            count: scoreResult.correct,
          },
          {
            id: 'wrong',
            label: t.result.review.filters.wrong,
            count: scoreResult.wrong,
          },
          {
            id: 'unattempted',
            label: t.result.review.filters.unattempted,
            count: scoreResult.unattempted,
          },
        ]
      : [];

  const getOutcomeStyles = (
    outcome: QuestionOutcome,
  ): { border: string; badge: string; mark: string } => {
    if (outcome === 'correct') {
      return {
        border: 'border-l-emerald-600',
        badge: 'text-emerald-800 bg-emerald-50 border-emerald-200',
        mark: 'text-emerald-700',
      };
    }
    if (outcome === 'wrong') {
      return {
        border: 'border-l-red-600',
        badge: 'text-red-800 bg-red-50 border-red-200',
        mark: 'text-red-700',
      };
    }
    return {
      border: 'border-l-slate-300',
      badge: 'text-slate-700 bg-slate-100 border-slate-200',
      mark: 'text-slate-600',
    };
  };

  const renderOutcomeIcon = (outcome: QuestionOutcome) => {
    if (outcome === 'correct') {
      return <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    }
    if (outcome === 'wrong') {
      return <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    }
    return <MinusCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  };

  const renderAnswerValue = (question: Question, rawAnswer: string | null) => {
    if (rawAnswer === null) {
      return (
        <span className="text-slate-500 italic">
          {t.result.review.notAnswered}
        </span>
      );
    }

    if (question.type === 'mcq') {
      const optionLocalized = findOptionText(question, rawAnswer);
      const resolvedOption = resolveLocalizedText(optionLocalized, language);
      return (
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="font-mono font-bold text-slate-900">
            {t.result.review.optionPrefix} {rawAnswer}
          </span>
          {resolvedOption.text && (
            <MathText
              text={resolvedOption.text}
              className="text-sm text-slate-800"
            />
          )}
        </div>
      );
    }

    return (
      <span className="font-mono font-bold text-base text-slate-900 tabular-nums">
        {rawAnswer}
      </span>
    );
  };

  if (latestSubmitted && cooldownRemaining > 0) {
    const progressPct = Math.max(
      0,
      Math.min(
        100,
        ((EXAM_CONFIG.resultCooldownSeconds - cooldownRemaining) /
          EXAM_CONFIG.resultCooldownSeconds) *
          100,
      ),
    );
    const formattedCooldown = formatMinutesSeconds(cooldownRemaining);

    return (
      <div
        role="status"
        aria-live="polite"
        data-testid="result-cooldown-screen"
        className="fixed inset-0 z-50 bg-white text-slate-900 flex flex-col justify-between items-center px-6 py-10 sm:py-14 select-none"
      >
        <div aria-hidden="true" className="h-4" />

        <div className="w-full max-w-md text-center space-y-6">
          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              {t.result.cooldown.heading}
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              {t.result.cooldown.timerLabel}
            </p>
          </div>

          <div
            data-testid="result-cooldown-timer"
            className="font-mono text-6xl sm:text-7xl font-bold tracking-tight text-blue-800 tabular-nums"
          >
            {formattedCooldown}
          </div>

          <div className="w-full h-1.5 bg-slate-100 rounded-sm overflow-hidden">
            <div
              className="h-full bg-blue-700 transition-all duration-1000 ease-linear"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <footer className="max-w-lg w-full text-center space-y-1.5 border-t border-slate-200 pt-5">
          <p className="text-xs sm:text-sm font-semibold text-slate-800">
            {t.result.cooldown.bottomTitle}
          </p>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {t.result.cooldown.bottomDescription}
          </p>
        </footer>
      </div>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5 min-w-0">
          <p className="text-xs font-medium text-slate-500 font-mono break-all">
            {t.common.testIdLabel}: {testId}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {t.result.heading}
          </h1>
          <p className="text-sm text-slate-600">{testTitleResolved.text}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          {latestSubmitted && scoreResult && (
            <>
              <button
                type="button"
                onClick={handleRetestWrong}
                disabled={retestCount === 0}
                title={
                  retestCount === 0
                    ? t.result.actions.allCorrectNoRetest
                    : undefined
                }
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed rounded-md transition-colors min-h-[42px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>
                  {t.result.actions.retestWrong}
                  {retestCount > 0 ? ` (${retestCount})` : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors min-h-[42px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{t.result.actions.downloadPdf}</span>
              </button>
            </>
          )}
          <Link
            to={`/test/${encodeURIComponent(testId)}/instructions`}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors min-h-[42px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{t.result.retakeRoute}</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors min-h-[42px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.common.backToHome}</span>
          </Link>
        </div>
      </div>

      {!latestSubmitted || !scoreResult ? (
        <section className="p-6 sm:p-8 bg-white border border-slate-200 rounded-md space-y-4">
          <div className="space-y-1.5">
            <h2 className="text-base font-semibold text-slate-900">
              {t.result.noSubmissionTitle}
            </h2>
            <p className="text-sm text-slate-600">
              {t.result.noSubmissionDescription}
            </p>
          </div>
          <div>
            <Link
              to={`/test/${encodeURIComponent(testId)}/instructions`}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <span>{t.result.goToInstructions}</span>
            </Link>
          </div>
        </section>
      ) : (
        <>
          {latestSubmitted.autoSubmitted && (
            <div
              role="status"
              className="flex items-start gap-2.5 px-4 py-3 bg-amber-50 border border-amber-200 rounded-md text-sm text-amber-900"
            >
              <AlertTriangle
                className="w-4 h-4 shrink-0 mt-0.5 text-amber-700"
                aria-hidden="true"
              />
              <span>{t.result.autoSubmittedNote}</span>
            </div>
          )}

          {/* Scorecard */}
          <section
            aria-labelledby="scorecard-heading"
            className="bg-white border border-slate-200 rounded-md overflow-hidden"
          >
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <h2
                id="scorecard-heading"
                className="text-sm font-bold text-slate-900"
              >
                {t.result.scorecard.title}
              </h2>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs font-medium text-slate-600 tabular-nums">
                <span>
                  {t.result.scorecard.positiveMarksLabel}:{' '}
                  <strong className="font-mono text-emerald-700">
                    {formatSignedMark(scoreResult.positiveMarks)}
                  </strong>
                </span>
                <span>
                  {t.result.scorecard.negativeMarksLabel}:{' '}
                  <strong className="font-mono text-red-700">
                    {scoreResult.negativeMarks}
                  </strong>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
              <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-5">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {t.result.scorecard.totalScoreLabel}
                  </p>
                  <div className="flex items-baseline gap-2.5">
                    <span
                      className={`text-4xl sm:text-5xl font-bold font-mono tabular-nums tracking-tight ${
                        scoreResult.totalScore < 0
                          ? 'text-red-700'
                          : 'text-blue-800'
                      }`}
                    >
                      {scoreResult.totalScore}
                    </span>
                    <span className="text-base font-medium text-slate-500 tabular-nums">
                      / {scoreResult.maxScore} {t.common.marksUnit}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="w-full h-2 bg-slate-100 rounded-sm overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        scoreResult.totalScore < 0
                          ? 'bg-red-600'
                          : 'bg-blue-700'
                      }`}
                      style={{
                        width: `${Math.max(0, Math.min(100, scoreResult.percentage))}%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                    <span>
                      {t.result.scorecard.percentageLabel}:{' '}
                      <strong className="font-mono text-slate-900">
                        {scoreResult.percentage}%
                      </strong>
                    </span>
                    <span>
                      {t.result.scorecard.accuracyLabel}:{' '}
                      <strong className="font-mono text-slate-900">
                        {scoreResult.accuracy}%
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-px bg-slate-200">
                <div className="bg-white p-5 flex flex-col justify-center">
                  <p className="text-xs font-medium text-slate-500">
                    {t.result.scorecard.attemptedLabel}
                  </p>
                  <p className="mt-1.5 text-2xl font-bold font-mono text-slate-900 tabular-nums">
                    {scoreResult.attempted}
                    <span className="text-sm font-normal text-slate-400">
                      /{scoreResult.totalQuestions}
                    </span>
                  </p>
                </div>

                <div className="bg-white p-5 flex flex-col justify-center">
                  <p className="text-xs font-medium text-emerald-700">
                    {t.result.scorecard.correctLabel}
                  </p>
                  <p className="mt-1.5 text-2xl font-bold font-mono text-emerald-700 tabular-nums">
                    {scoreResult.correct}
                  </p>
                </div>

                <div className="bg-white p-5 flex flex-col justify-center">
                  <p className="text-xs font-medium text-red-700">
                    {t.result.scorecard.wrongLabel}
                  </p>
                  <p className="mt-1.5 text-2xl font-bold font-mono text-red-700 tabular-nums">
                    {scoreResult.wrong}
                  </p>
                </div>

                <div className="bg-white p-5 flex flex-col justify-center">
                  <p className="text-xs font-medium text-slate-500">
                    {t.result.scorecard.unattemptedLabel}
                  </p>
                  <p className="mt-1.5 text-2xl font-bold font-mono text-slate-700 tabular-nums">
                    {scoreResult.unattempted}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Subject-wise Performance Table */}
          <section
            aria-labelledby="subject-table-heading"
            className="bg-white border border-slate-200 rounded-md overflow-hidden"
          >
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
              <h2
                id="subject-table-heading"
                className="text-sm font-bold text-slate-900"
              >
                {t.result.subjectTable.title}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600 bg-white">
                    <th className="sticky left-0 z-10 bg-white py-3 px-5">
                      {t.result.subjectTable.subject}
                    </th>
                    <th className="py-3 px-3 text-right">
                      {t.result.subjectTable.total}
                    </th>
                    <th className="py-3 px-3 text-right">
                      {t.result.subjectTable.attempted}
                    </th>
                    <th className="py-3 px-3 text-right text-emerald-700">
                      {t.result.subjectTable.correct}
                    </th>
                    <th className="py-3 px-3 text-right text-red-700">
                      {t.result.subjectTable.wrong}
                    </th>
                    <th className="py-3 px-3 text-right">
                      {t.result.subjectTable.unattempted}
                    </th>
                    <th className="py-3 px-3 text-right">
                      {t.result.subjectTable.accuracy}
                    </th>
                    <th className="py-3 px-5 text-right">
                      {t.result.subjectTable.score}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 tabular-nums">
                  {scoreResult.subjects.map((row) => (
                    <tr key={row.subject} className="group hover:bg-slate-50/70">
                      <td className="sticky left-0 z-10 bg-white group-hover:bg-slate-50 py-3.5 px-5 font-semibold text-slate-900">
                        {t.subjects[row.subject]}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-slate-700">
                        {row.totalQuestions}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-slate-900">
                        {row.attempted}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono font-medium text-emerald-700">
                        {row.correct}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono font-medium text-red-700">
                        {row.wrong}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-slate-600">
                        {row.unattempted}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-slate-800">
                        {row.accuracy}%
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono font-bold text-slate-900">
                        <span className={row.score < 0 ? 'text-red-700' : ''}>
                          {row.score}
                        </span>
                        <span className="font-normal text-slate-400">
                          {' '}
                          / {row.maxScore}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-slate-900 tabular-nums">
                    <td className="sticky left-0 z-10 bg-slate-50 py-3 px-5">
                      {t.result.subjectTable.totalRow}
                    </td>
                    <td className="py-3 px-3 text-right font-mono">
                      {scoreResult.totalQuestions}
                    </td>
                    <td className="py-3 px-3 text-right font-mono">
                      {scoreResult.attempted}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-emerald-700">
                      {scoreResult.correct}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-red-700">
                      {scoreResult.wrong}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-600">
                      {scoreResult.unattempted}
                    </td>
                    <td className="py-3 px-3 text-right font-mono">
                      {scoreResult.accuracy}%
                    </td>
                    <td className="py-3 px-5 text-right font-mono">
                      <span
                        className={
                          scoreResult.totalScore < 0 ? 'text-red-700' : ''
                        }
                      >
                        {scoreResult.totalScore}
                      </span>
                      <span className="font-normal text-slate-500">
                        {' '}
                        / {scoreResult.maxScore}
                      </span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* Compact Submission Metadata */}
          <section
            aria-labelledby="submission-meta-heading"
            className="px-5 py-4 bg-white border border-slate-200 rounded-md"
          >
            <h2 id="submission-meta-heading" className="sr-only">
              {t.result.submittedTitle}
            </h2>
            <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  {t.result.startedAtLabel}
                </dt>
                <dd className="mt-0.5 font-medium text-slate-900 tabular-nums">
                  {formatAttemptTimestamp(latestSubmitted.startedAt, language)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  {t.result.submittedAtLabel}
                </dt>
                <dd className="mt-0.5 font-medium text-slate-900 tabular-nums">
                  {latestSubmitted.submittedAt
                    ? formatAttemptTimestamp(
                        latestSubmitted.submittedAt,
                        language,
                      )
                    : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  {t.result.tabSwitchesLabel}
                </dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                  {latestSubmitted.tabSwitchCount ?? 0}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  {t.result.fullscreenExitsLabel}
                </dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                  {latestSubmitted.fullscreenExitCount ?? 0}
                </dd>
              </div>
            </dl>
          </section>

          {/* Analysis Dashboard */}
          {analysis && (
            <AnalysisDashboard
              scoreResult={scoreResult}
              analysis={analysis}
              language={language}
              t={t}
            />
          )}

          {/* Question-wise Review */}
          <section
            aria-labelledby="question-review-heading"
            className="space-y-4 pt-2"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h2
                id="question-review-heading"
                className="text-lg font-bold tracking-tight text-slate-900"
              >
                {t.result.review.title}
              </h2>

              <div
                role="tablist"
                aria-label={t.result.review.filterAriaLabel}
                className="inline-flex flex-wrap gap-1.5 bg-white border border-slate-200 p-1 rounded-md print:hidden"
              >
                {filterOptions.map((option) => {
                  const isActive = activeFilter === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveFilter(option.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap min-h-[34px] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                        isActive
                          ? 'bg-blue-700 text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {option.label} ({option.count})
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredQuestions.length === 0 ? (
              <div className="p-8 bg-white border border-slate-200 rounded-md text-center space-y-1">
                <p className="text-sm font-semibold text-slate-900">
                  {t.result.review.emptyFilterTitle}
                </p>
                <p className="text-xs text-slate-600">
                  {t.result.review.emptyFilterDescription}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredQuestions.map((item) => {
                  const question = questionMap.get(item.questionId);
                  if (!question) {
                    return null;
                  }

                  const styles = getOutcomeStyles(item.outcome);
                  const promptResolved = resolveLocalizedText(
                    question.prompt,
                    language,
                  );
                  const solutionResolved = resolveLocalizedText(
                    question.solution,
                    language,
                  );
                  const chapterResolved = resolveLocalizedText(
                    question.chapter,
                    language,
                  );
                  const selectedMistakeTag =
                    latestSubmitted.mistakeTags?.[item.questionId] ?? null;
                  const isBookmarked = bookmarkedIds.includes(item.questionId);

                  return (
                    <article
                      key={item.questionId}
                      className={`bg-white border border-slate-200 border-l-4 ${styles.border} rounded-md p-4 sm:p-5 space-y-4 print-avoid-break`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                          <span className="font-mono font-bold text-sm text-slate-900">
                            Q{item.questionNumber}
                          </span>
                          <span className="font-semibold text-slate-700">
                            {t.subjects[item.subject]}
                          </span>
                          {chapterResolved.text && (
                            <>
                              <span className="text-slate-300" aria-hidden="true">
                                ·
                              </span>
                              <span className="text-slate-600">
                                {chapterResolved.text}
                              </span>
                            </>
                          )}
                          {question.difficulty && (
                            <>
                              <span className="text-slate-300" aria-hidden="true">
                                ·
                              </span>
                              <span className="text-slate-600 font-medium">
                                {t.result.difficultyLabels[question.difficulty]}
                              </span>
                            </>
                          )}
                          <span className="text-slate-300" aria-hidden="true">
                            |
                          </span>
                          <span className="text-slate-600">
                            {item.type === 'mcq'
                              ? t.attempt.questionTypeMcq
                              : t.attempt.questionTypeNumerical}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {formatDurationCompact(item.timeSpentMs)}
                            </span>
                          </span>
                          <span
                            className={`font-mono font-bold ${styles.mark}`}
                          >
                            {t.result.review.marksAwardedLabel}:{' '}
                            {formatSignedMark(item.marksAwarded)}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold border rounded-sm ${styles.badge}`}
                          >
                            {renderOutcomeIcon(item.outcome)}
                            <span>
                              {t.result.review.outcomeLabels[item.outcome]}
                            </span>
                          </span>
                          <button
                            type="button"
                            aria-pressed={isBookmarked}
                            onClick={() => toggleBookmark(item.questionId)}
                            className={`print:hidden inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-sm border transition-colors min-h-[26px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                              isBookmarked
                                ? 'bg-amber-50 text-amber-800 border-amber-300'
                                : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <Bookmark
                              className={`w-3 h-3 ${isBookmarked ? 'fill-current' : ''}`}
                              aria-hidden="true"
                            />
                            <span>
                              {isBookmarked
                                ? t.study.bookmarks.bookmarkSaved
                                : t.study.bookmarks.bookmarkAdd}
                            </span>
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {promptResolved.usedFallback && (
                          <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-sm">
                            {t.attempt.translationFallbackNotice}
                          </p>
                        )}
                        <div className="text-sm sm:text-[15px] text-slate-900 leading-relaxed">
                          <MathText text={promptResolved.text} />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div
                          className={`p-3 rounded-md border text-sm ${
                            item.outcome === 'correct'
                              ? 'bg-emerald-50/50 border-emerald-200'
                              : item.outcome === 'wrong'
                                ? 'bg-red-50/50 border-red-200'
                                : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1">
                            {t.result.review.studentAnswerLabel}
                          </p>
                          {renderAnswerValue(question, item.studentAnswer)}
                        </div>

                        <div className="p-3 rounded-md border border-emerald-200 bg-emerald-50/40 text-sm">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-800 mb-1">
                            {t.result.review.correctAnswerLabel}
                          </p>
                          {renderAnswerValue(question, item.correctAnswer)}
                        </div>
                      </div>

                      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md space-y-1.5">
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-700">
                          {t.result.review.solutionLabel}
                        </p>
                        {solutionResolved.usedFallback && (
                          <p className="text-xs font-medium text-amber-800">
                            {t.result.review.solutionFallbackNotice}
                          </p>
                        )}
                        {solutionResolved.text ? (
                          <div className="text-sm text-slate-800 leading-relaxed">
                            <MathText text={solutionResolved.text} />
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500 italic">
                            {t.result.review.solutionUnavailable}
                          </p>
                        )}
                      </div>

                      {item.outcome === 'wrong' && (
                        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-slate-600 mr-1">
                            {t.result.mistakeTags.label}
                          </span>
                          {MISTAKE_TAG_OPTIONS.map((tagKey) => {
                            const isSelected = selectedMistakeTag === tagKey;
                            return (
                              <button
                                key={tagKey}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() =>
                                  setMistakeTag(
                                    latestSubmitted.id,
                                    item.questionId,
                                    isSelected ? null : tagKey,
                                  )
                                }
                                className={`px-2.5 py-1 text-xs font-medium rounded-sm border transition-colors min-h-[30px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                                  isSelected
                                    ? 'bg-red-700 text-white border-red-800'
                                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                }`}
                              >
                                {t.result.mistakeTags[tagKey]}
                              </button>
                            );
                          })}
                          {selectedMistakeTag && (
                            <span className="text-[11px] font-medium text-emerald-700 ml-1">
                              {t.result.mistakeTags.savedHint}
                            </span>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
