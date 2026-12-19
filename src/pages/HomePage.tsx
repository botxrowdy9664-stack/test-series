import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  History,
} from 'lucide-react';
import {
  EXAM_CONFIG,
  getTotalConfiguredMarks,
  getTotalConfiguredQuestions,
} from '@/src/config/exam';
import {
  ALL_SAMPLE_QUESTIONS,
  SAMPLE_TESTS,
} from '@/src/data/sampleQuestions';
import { findUnfinishedAttempt } from '@/src/lib/attempt';
import {
  formatMarkingScheme,
  getTranslations,
  interpolate,
  resolveLocalizedText,
} from '@/src/lib/i18n';
import { scoreAttempt } from '@/src/lib/scoring';
import {
  buildChapterTest,
  buildSubjectTest,
  getCountdownToSession,
  getUniqueChapters,
} from '@/src/lib/studyHelpers';
import { useAttemptStore } from '@/src/store/useAttemptStore';
import { useBookmarkStore } from '@/src/store/useBookmarkStore';
import { useCustomTestStore } from '@/src/store/useCustomTestStore';
import { useLanguageStore } from '@/src/store/useLanguageStore';
import type { MockTest, SubjectId, TestTypeMode } from '@/src/types';

export function HomePage() {
  const navigate = useNavigate();
  const language = useLanguageStore((state) => state.language);
  const t = getTranslations(language);

  const bookmarkedCount = useBookmarkStore(
    (state) => state.bookmarkedIds.length,
  );
  const attempts = useAttemptStore((state) => state.attempts);
  const saveCustomTest = useCustomTestStore((state) => state.saveCustomTest);

  const [testMode, setTestMode] = useState<TestTypeMode>('full');
  const [chapterSubjectFilter, setChapterSubjectFilter] = useState<
    'all' | SubjectId
  >('all');
  const [countdown, setCountdown] = useState(() =>
    getCountdownToSession(EXAM_CONFIG.nextSession.isoDate),
  );

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setCountdown(getCountdownToSession(EXAM_CONFIG.nextSession.isoDate));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const totalQuestions = getTotalConfiguredQuestions(EXAM_CONFIG);
  const totalMarks = getTotalConfiguredMarks(EXAM_CONFIG);
  const defaultId = EXAM_CONFIG.defaultTestId;
  const questionBankTest = useMemo<MockTest>(
    () => ({
      id: 'question-bank',
      title: {
        en: 'Combined Question Bank',
        hi: 'संयुक्त प्रश्न बैंक',
      },
      questions: ALL_SAMPLE_QUESTIONS,
    }),
    [],
  );

  const completedAttemptsCount = useMemo(
    () => attempts.filter((a) => a.status === 'submitted').length,
    [attempts],
  );

  const paperStatuses = useMemo(() => {
    return SAMPLE_TESTS.map((paper) => {
      const unfinished = findUnfinishedAttempt(attempts, paper.id);
      const submittedForPaper = attempts.filter(
        (a) => a.testId === paper.id && a.status === 'submitted',
      );
      let bestScore: { score: number; max: number; pct: number } | null = null;
      for (const att of submittedForPaper) {
        const result = scoreAttempt(att, paper, EXAM_CONFIG);
        if (!bestScore || result.totalScore > bestScore.score) {
          bestScore = {
            score: result.totalScore,
            max: result.maxScore,
            pct: result.percentage,
          };
        }
      }
      const subjectSummary = EXAM_CONFIG.subjects
        .map((sub) => {
          const count = paper.questions.filter((q) => q.subject === sub.id).length;
          return { id: sub.id, count };
        })
        .filter((item) => item.count > 0);
      return {
        paper,
        unfinished,
        completedCount: submittedForPaper.length,
        bestScore,
        subjectSummary,
      };
    });
  }, [attempts]);

  const allChapters = useMemo(
    () => getUniqueChapters(questionBankTest.questions),
    [questionBankTest.questions],
  );

  const filteredChapters = useMemo(() => {
    if (chapterSubjectFilter === 'all') {
      return allChapters;
    }
    return allChapters.filter((ch) => ch.subject === chapterSubjectFilter);
  }, [allChapters, chapterSubjectFilter]);

  const handleStartSubjectTest = (subjectId: SubjectId): void => {
    const generated = buildSubjectTest(questionBankTest, subjectId, EXAM_CONFIG);
    if (!generated) {
      return;
    }
    saveCustomTest(generated);
    navigate(`/test/${encodeURIComponent(generated.id)}/instructions`);
  };

  const handleStartChapterTest = (chapterId: string): void => {
    const generated = buildChapterTest(questionBankTest, chapterId, EXAM_CONFIG);
    if (!generated) {
      return;
    }
    saveCustomTest(generated);
    navigate(`/test/${encodeURIComponent(generated.id)}/instructions`);
  };

  const sessionLabel = resolveLocalizedText(
    EXAM_CONFIG.nextSession.label,
    language,
  ).text;

  const modeTabs: readonly { id: TestTypeMode; label: string }[] = [
    { id: 'full', label: t.study.testTypes.fullMock },
    { id: 'subject', label: t.study.testTypes.subjectWise },
    { id: 'chapter', label: t.study.testTypes.chapterWise },
  ];

  const getApproxMinutes = (questionCount: number, min = 5): number =>
    Math.max(
      min,
      Math.ceil(
        (questionCount / Math.max(1, EXAM_CONFIG.totalQuestions)) *
          EXAM_CONFIG.durationMinutes,
      ),
    );

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Hero + Live Next Session Countdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-tight">
            {t.home.heading}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            {t.home.subtitle}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to={`/test/${defaultId}/instructions`}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 min-h-[44px]"
            >
              <span>{t.study.testTypes.startFullMock}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/history"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors min-h-[44px]"
            >
              <History className="w-4 h-4" aria-hidden="true" />
              <span>{t.nav.history}</span>
            </Link>
          </div>
        </div>

        <aside
          aria-label={t.study.countdown.eyebrow}
          className="lg:col-span-5 bg-blue-900 text-white rounded-md p-5 space-y-3 border border-blue-950"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-200">
            <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.study.countdown.eyebrow}</span>
          </div>
          <p className="text-sm font-semibold text-white">{sessionLabel}</p>

          {countdown.isExpired ? (
            <p className="text-sm font-medium text-amber-200 py-2">
              {t.study.countdown.expired}
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-2 text-center pt-1">
              {[
                { value: countdown.days, label: t.study.countdown.days },
                { value: countdown.hours, label: t.study.countdown.hours },
                { value: countdown.minutes, label: t.study.countdown.minutes },
                { value: countdown.seconds, label: t.study.countdown.seconds },
              ].map((part) => (
                <div
                  key={part.label}
                  className="bg-blue-950/80 border border-blue-800 rounded-sm py-2.5 px-1"
                >
                  <p className="font-mono text-2xl font-bold tabular-nums leading-none">
                    {String(part.value).padStart(2, '0')}
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-blue-200 uppercase tracking-wide">
                    {part.label}
                  </p>
                </div>
              ))}
            </div>
          )}

          <p className="text-[11px] text-blue-200/80">
            {t.study.countdown.editableNote}
          </p>
        </aside>
      </section>

      {/* Test Types: Full Mock / Subject-wise / Chapter-wise */}
      <section
        aria-labelledby="test-types-heading"
        className="border-t border-slate-200 pt-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="test-types-heading"
              className="text-lg font-semibold text-slate-900"
            >
              {t.study.testTypes.heading}
            </h2>
            <p className="text-sm text-slate-600">
              {t.study.testTypes.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={t.study.testTypes.heading}
            className="inline-flex flex-wrap gap-1 bg-white border border-slate-200 p-1 rounded-md self-start sm:self-auto"
          >
            {modeTabs.map((tab) => {
              const isActive = testMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setTestMode(tab.id)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap min-h-[36px] ${
                    isActive
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {testMode === 'full' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-700">
                {SAMPLE_TESTS.length === 1
                  ? t.study.testTypes.paperCountSingle
                  : interpolate(t.study.testTypes.papersCount, {
                      count: SAMPLE_TESTS.length,
                    })}
              </span>
              <span>{t.study.testTypes.localOnlyNote}</span>
            </div>

            <div className="space-y-3">
              {paperStatuses.map(
                ({
                  paper,
                  unfinished,
                  completedCount,
                  bestScore,
                  subjectSummary,
                }) => {
                  const titleText = resolveLocalizedText(
                    paper.title,
                    language,
                  ).text;
                  const duration =
                    paper.durationMinutes ?? EXAM_CONFIG.durationMinutes;
                  const maxMarks =
                    paper.questions.length * EXAM_CONFIG.marking.correct;

                  const statusLabel = unfinished
                    ? t.study.testTypes.statusInProgress
                    : completedCount > 0
                      ? t.study.testTypes.statusCompleted
                      : t.study.testTypes.statusNotStarted;

                  const statusClass = unfinished
                    ? 'text-amber-800 bg-amber-50 border-amber-200'
                    : completedCount > 0
                      ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                      : 'text-slate-600 bg-slate-50 border-slate-200';

                  return (
                    <article
                      key={paper.id}
                      className="bg-white border border-slate-200 rounded-md p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5"
                    >
                      <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-base font-bold text-slate-900">
                            {titleText}
                          </h3>
                          <span
                            className={`px-2 py-0.5 text-[11px] font-semibold border rounded-sm whitespace-nowrap ${statusClass}`}
                          >
                            {statusLabel}
                          </span>
                        </div>

                        <p className="text-xs font-mono text-slate-600 tabular-nums">
                          {interpolate(t.study.testTypes.questionsCount, {
                            count: paper.questions.length,
                          })}{' '}
                          · {duration} {t.common.minutesUnit} · {maxMarks}{' '}
                          {t.common.marksUnit}
                        </p>

                        <p className="text-xs text-slate-500">
                          {subjectSummary
                            .map((s) => `${t.subjects[s.id]}: ${s.count}`)
                            .join(' · ')}
                        </p>

                        {bestScore && (
                          <p className="text-xs font-semibold text-emerald-700 tabular-nums">
                            {interpolate(t.study.testTypes.bestScoreInline, {
                              score: bestScore.score,
                              max: bestScore.max,
                              pct: bestScore.pct,
                            })}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        {unfinished ? (
                          <Link
                            to={`/test/${encodeURIComponent(paper.id)}/attempt`}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-md transition-colors whitespace-nowrap min-h-[44px]"
                          >
                            <span>{t.study.testTypes.resumePaper}</span>
                            <ArrowRight
                              className="w-4 h-4"
                              aria-hidden="true"
                            />
                          </Link>
                        ) : completedCount > 0 ? (
                          <>
                            <Link
                              to={`/test/${encodeURIComponent(paper.id)}/result`}
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors whitespace-nowrap min-h-[44px]"
                            >
                              <span>{t.study.testTypes.viewResult}</span>
                            </Link>
                            <Link
                              to={`/test/${encodeURIComponent(paper.id)}/instructions`}
                              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap min-h-[44px]"
                            >
                              <span>{t.study.testTypes.retakePaper}</span>
                              <ArrowRight
                                className="w-4 h-4"
                                aria-hidden="true"
                              />
                            </Link>
                          </>
                        ) : (
                          <Link
                            to={`/test/${encodeURIComponent(paper.id)}/instructions`}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap min-h-[44px]"
                          >
                            <span>{t.study.testTypes.startTest}</span>
                            <ArrowRight
                              className="w-4 h-4"
                              aria-hidden="true"
                            />
                          </Link>
                        )}
                      </div>
                    </article>
                  );
                },
              )}
            </div>
          </div>
        )}

        {testMode === 'subject' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {EXAM_CONFIG.subjects.map((subject) => {
              const count = questionBankTest.questions.filter(
                (q) => q.subject === subject.id,
              ).length;
              const approxMin = getApproxMinutes(count, 10);
              return (
                <div
                  key={subject.id}
                  className="bg-white border border-slate-200 rounded-md p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-900">
                      {t.subjects[subject.id]}
                    </h3>
                    <p className="text-xs font-mono text-slate-500 tabular-nums">
                      {interpolate(t.study.testTypes.questionsCount, { count })}{' '}
                      ·{' '}
                      {interpolate(t.study.testTypes.durationApprox, {
                        minutes: approxMin,
                      })}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleStartSubjectTest(subject.id)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-sm transition-colors min-h-[40px]"
                  >
                    <span>{t.study.testTypes.startTest}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {testMode === 'chapter' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setChapterSubjectFilter('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-sm border transition-colors min-h-[34px] ${
                  chapterSubjectFilter === 'all'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {t.study.testTypes.allSubjects}
              </button>
              {EXAM_CONFIG.subjects.map((subject) => (
                <button
                  key={subject.id}
                  type="button"
                  onClick={() => setChapterSubjectFilter(subject.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-sm border transition-colors min-h-[34px] ${
                    chapterSubjectFilter === subject.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {t.subjects[subject.id]}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredChapters.map((ch) => {
                const chapterLabel = resolveLocalizedText(
                  ch.chapter,
                  language,
                ).text;
                return (
                  <button
                    key={ch.chapterId}
                    type="button"
                    onClick={() => handleStartChapterTest(ch.chapterId)}
                    className="group text-left bg-white border border-slate-200 hover:border-blue-600 rounded-md p-4 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 truncate">
                        {chapterLabel}
                      </p>
                      <p className="text-xs text-slate-500">
                        {t.subjects[ch.subject]} ·{' '}
                        {ch.questionCount === 1
                          ? t.study.testTypes.questionCountSingle
                          : interpolate(t.study.testTypes.questionsCount, {
                              count: ch.questionCount,
                            })}
                        {ch.difficulty
                          ? ` · ${t.result.difficultyLabels[ch.difficulty]}`
                          : ''}
                      </p>
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-slate-400 group-hover:text-blue-700 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Quick Study Links: Bookmarks & History */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          to="/bookmarks"
          className="group bg-white border border-slate-200 hover:border-blue-600 rounded-md p-5 flex items-start justify-between gap-4 transition-colors"
        >
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-md text-amber-700 shrink-0">
              <Bookmark className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-700">
                {t.study.quickLinks.bookmarksTitle}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {t.study.quickLinks.bookmarksDesc}
              </p>
              <p className="text-xs font-mono font-semibold text-slate-700 pt-0.5 tabular-nums">
                {interpolate(t.study.quickLinks.savedCount, {
                  count: bookmarkedCount,
                })}
              </p>
            </div>
          </div>
          <ArrowRight
            className="w-4 h-4 text-slate-400 group-hover:text-blue-700 shrink-0 mt-1"
            aria-hidden="true"
          />
        </Link>

        <Link
          to="/history"
          className="group bg-white border border-slate-200 hover:border-blue-600 rounded-md p-5 flex items-start justify-between gap-4 transition-colors"
        >
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-md text-blue-700 shrink-0">
              <History className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-700">
                {t.study.quickLinks.historyTitle}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {t.study.quickLinks.historyDesc}
              </p>
              <p className="text-xs font-mono font-semibold text-slate-700 pt-0.5 tabular-nums">
                {interpolate(t.study.quickLinks.attemptsCount, {
                  count: completedAttemptsCount,
                })}
              </p>
            </div>
          </div>
          <ArrowRight
            className="w-4 h-4 text-slate-400 group-hover:text-blue-700 shrink-0 mt-1"
            aria-hidden="true"
          />
        </Link>
      </section>

      {/* Exam Pattern Summary */}
      <section
        aria-labelledby="exam-pattern-heading"
        className="border-t border-slate-200 pt-6 space-y-5"
      >
        <h2
          id="exam-pattern-heading"
          className="text-lg font-semibold text-slate-900"
        >
          {t.home.examPatternTitle}
        </h2>

        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-8 gap-y-5">
          <div>
            <dt className="text-xs font-medium text-slate-500">
              {t.home.durationLabel}
            </dt>
            <dd className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
              {EXAM_CONFIG.durationMinutes}{' '}
              <span className="text-sm font-normal text-slate-500">
                {t.common.minutesUnit}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">
              {t.home.questionsLabel}
            </dt>
            <dd className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
              {totalQuestions}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">
              {t.home.marksLabel}
            </dt>
            <dd className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
              {totalMarks}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">
              {t.home.markingLabel}
            </dt>
            <dd className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {formatMarkingScheme(
                EXAM_CONFIG.marking.correct,
                EXAM_CONFIG.marking.incorrectMcq,
              )}
            </dd>
          </div>
        </dl>

        <div className="pt-1 overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-2 pr-4">{t.home.subjectBreakdownTitle}</th>
                <th className="py-2 px-4 text-right">{t.home.mcqShort}</th>
                <th className="py-2 px-4 text-right">
                  {t.home.numericalShort}
                </th>
                <th className="py-2 pl-4 text-right">
                  {t.home.questionsLabel}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {EXAM_CONFIG.subjects.map((subject) => (
                <tr key={subject.id}>
                  <td className="py-2.5 pr-4 font-medium text-slate-900">
                    {t.subjects[subject.id]}
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-700 font-mono tabular-nums">
                    {subject.mcqCount}
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-700 font-mono tabular-nums">
                    {subject.numericalCount}
                  </td>
                  <td className="py-2.5 pl-4 text-right font-semibold text-slate-900 font-mono tabular-nums">
                    {subject.totalQuestions}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
