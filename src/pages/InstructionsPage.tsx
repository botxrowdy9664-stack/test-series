import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, User } from 'lucide-react';
import { PaletteBadge } from '@/src/components/PaletteBadge';
import {
  EXAM_CONFIG,
  getTotalConfiguredMarks,
  getTotalConfiguredQuestions,
} from '@/src/config/exam';
import {
  canStartTest,
  findUnfinishedAttempt,
  formatAttemptTimestamp,
} from '@/src/lib/attempt';
import { formatSignedMark, getTranslations, interpolate, resolveLocalizedText } from '@/src/lib/i18n';
import { useAttemptStore } from '@/src/store/useAttemptStore';
import { useCustomTestStore } from '@/src/store/useCustomTestStore';
import { useLanguageStore } from '@/src/store/useLanguageStore';
import type { Language } from '@/src/types';

export function InstructionsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const language = useLanguageStore((state) => state.language);
  const setLanguage = useLanguageStore((state) => state.setLanguage);

  const sessionId = useAttemptStore((state) => state.sessionId);
  const attempts = useAttemptStore((state) => state.attempts);
  const startAttempt = useAttemptStore((state) => state.startAttempt);
  const customTests = useCustomTestStore((state) => state.customTests);

  const [acknowledged, setAcknowledged] = useState(false);

  const testId = id ?? EXAM_CONFIG.defaultTestId;
  const customTest = customTests[testId] ?? null;
  const t = getTranslations(language);

  const durationMinutes = customTest?.durationMinutes ?? EXAM_CONFIG.durationMinutes;
  const totalQuestions = customTest
    ? customTest.questions.length
    : getTotalConfiguredQuestions(EXAM_CONFIG);
  const totalMarks = customTest
    ? customTest.questions.length * EXAM_CONFIG.marking.correct
    : getTotalConfiguredMarks(EXAM_CONFIG);

  const subjectRows = useMemo(() => {
    if (!customTest) {
      return EXAM_CONFIG.subjects;
    }
    return EXAM_CONFIG.subjects
      .map((subject) => {
        const subset = customTest.questions.filter((q) => q.subject === subject.id);
        const mcqCount = subset.filter((q) => q.type === 'mcq').length;
        const numericalCount = subset.filter((q) => q.type === 'numerical').length;
        return {
          id: subject.id,
          mcqCount,
          numericalCount,
          totalQuestions: subset.length,
        };
      })
      .filter((row) => row.totalQuestions > 0);
  }, [customTest]);

  const pageTitle = customTest
    ? resolveLocalizedText(customTest.title, language).text
    : t.instructions.heading;

  const unfinishedAttempt = useMemo(
    () => findUnfinishedAttempt(attempts, testId),
    [attempts, testId],
  );

  const displaySessionId = sessionId ? `${sessionId.slice(0, 8)}...` : '—';
  const startEnabled = canStartTest(acknowledged);

  const handleLanguageChange = (next: string): void => {
    const selected: Language = next === 'hi' ? 'hi' : 'en';
    setLanguage(selected);
  };

  const tryRequestFullscreen = (): void => {
    try {
      if (
        typeof document !== 'undefined' &&
        !document.fullscreenElement &&
        typeof document.documentElement.requestFullscreen === 'function'
      ) {
        void document.documentElement.requestFullscreen().catch(() => undefined);
      }
    } catch {
      // Fullscreen may be unavailable or denied in embedded contexts.
    }
  };

  const handleStartTest = (): void => {
    if (!startEnabled) {
      return;
    }
    tryRequestFullscreen();
    startAttempt(testId, language);
    navigate(`/test/${encodeURIComponent(testId)}/attempt`);
  };

  const handleResumeTest = (): void => {
    tryRequestFullscreen();
    navigate(`/test/${encodeURIComponent(testId)}/attempt`);
  };

  const paletteSampleLabels: Record<
    (typeof EXAM_CONFIG.paletteOrder)[number],
    number
  > = {
    not_visited: 1,
    not_answered: 2,
    answered: 3,
    marked_for_review: 4,
    answered_and_marked: 5,
  };

  return (
    <div className="bg-slate-100 min-h-[calc(100vh-4rem)] flex flex-col">
      <div className="bg-blue-900 text-white border-b border-blue-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <h1 className="text-base sm:text-lg font-semibold tracking-tight truncate">
              {pageTitle}
            </h1>
            <span className="hidden sm:inline text-blue-300" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline text-xs sm:text-sm font-mono text-blue-100 whitespace-nowrap">
              {testId}
            </span>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-blue-100 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.instructions.backToHome}</span>
          </Link>
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 flex-1 grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-5 items-start">
        <section
          aria-label={t.instructions.heading}
          className="bg-white border border-slate-300 rounded-sm overflow-hidden flex flex-col"
        >
          <div className="bg-slate-100 border-b border-slate-300 px-5 py-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-slate-900">
              {t.instructions.readCarefully}
            </p>
            <p className="text-xs text-slate-600 tabular-nums">
              {durationMinutes} {t.common.minutesUnit} ·{' '}
              {totalQuestions} {t.common.questionsUnit} · {totalMarks}{' '}
              {t.common.marksUnit}
            </p>
          </div>

          <div className="p-5 sm:p-6 space-y-7 text-sm leading-relaxed text-slate-800">
            <div className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
                {t.instructions.generalSectionTitle}
              </h2>
              <ol className="list-decimal list-outside pl-5 space-y-2.5 text-slate-700">
                <li>
                  {interpolate(t.instructions.items.duration, {
                    duration: durationMinutes,
                    questions: totalQuestions,
                    marks: totalMarks,
                  })}
                </li>
                <li>{t.instructions.items.timer}</li>
                <li>{t.instructions.items.palette}</li>
                <li>{t.instructions.items.navigating}</li>
                <li>{t.instructions.items.answering}</li>
                <li>{t.instructions.items.reviewNote}</li>
              </ol>
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
                {t.instructions.paletteSectionTitle}
              </h2>
              <p className="text-slate-600">{t.instructions.paletteNote}</p>
              <ul className="grid grid-cols-1 gap-3 pt-1">
                {EXAM_CONFIG.paletteOrder.map((status) => (
                  <li
                    key={status}
                    className="flex items-center gap-3.5 text-slate-800"
                  >
                    <PaletteBadge
                      status={status}
                      label={paletteSampleLabels[status]}
                      size="sm"
                    />
                    <span className="text-sm">{t.paletteLegend[status]}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
                {t.instructions.markingSectionTitle}
              </h2>
              <div className="overflow-x-auto border border-slate-200 rounded-sm">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-2.5 px-4">
                        {t.instructions.markingColumns.category}
                      </th>
                      <th className="py-2.5 px-4 text-right">
                        {t.instructions.markingColumns.marks}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="py-2.5 px-4 text-slate-800">
                        {t.instructions.markingRows.correct}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                        {formatSignedMark(EXAM_CONFIG.marking.correct)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 text-slate-800">
                        {t.instructions.markingRows.incorrectMcq}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold text-red-700 tabular-nums">
                        {formatSignedMark(EXAM_CONFIG.marking.incorrectMcq)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 text-slate-800">
                        {t.instructions.markingRows.incorrectNumerical}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold text-red-700 tabular-nums">
                        {formatSignedMark(EXAM_CONFIG.marking.incorrectNumerical)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 text-slate-800">
                        {t.instructions.markingRows.unattempted}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold text-slate-600 tabular-nums">
                        {formatSignedMark(EXAM_CONFIG.marking.unattempted)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
                {t.instructions.subjectSummaryTitle}
              </h2>
              <div className="overflow-x-auto border border-slate-200 rounded-sm">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-2.5 px-4">
                        {t.instructions.subjectColumns.subject}
                      </th>
                      <th className="py-2.5 px-4 text-right">
                        {t.instructions.subjectColumns.mcq}
                      </th>
                      <th className="py-2.5 px-4 text-right">
                        {t.instructions.subjectColumns.numerical}
                      </th>
                      <th className="py-2.5 px-4 text-right">
                        {t.instructions.subjectColumns.total}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {subjectRows.map((subject) => (
                      <tr key={subject.id}>
                        <td className="py-2.5 px-4 font-medium text-slate-900">
                          {t.subjects[subject.id]}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                          {subject.mcqCount}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                          {subject.numericalCount}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {subject.totalQuestions}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-300 bg-slate-50 px-5 sm:px-6 py-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <label
                htmlFor="instructions-language-select"
                className="text-sm font-semibold text-slate-900 whitespace-nowrap"
              >
                {t.instructions.languageSelector.label}
              </label>
              <select
                id="instructions-language-select"
                value={language}
                onChange={(event) => handleLanguageChange(event.target.value)}
                className="px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 min-h-[40px] sm:w-52"
              >
                <option value="en">
                  {t.instructions.languageSelector.optionEn}
                </option>
                <option value="hi">
                  {t.instructions.languageSelector.optionHi}
                </option>
              </select>
              <p className="text-xs text-slate-500">
                {t.instructions.languageSelector.helper}
              </p>
            </div>

            {unfinishedAttempt ? (
              <div className="border border-blue-200 bg-blue-50/70 rounded-sm p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-blue-950">
                    {t.instructions.resumeBanner.title}
                  </p>
                  <p className="text-xs text-blue-900/80">
                    {t.instructions.resumeBanner.startedAtLabel}:{' '}
                    <span className="font-medium tabular-nums">
                      {formatAttemptTimestamp(
                        unfinishedAttempt.startedAt,
                        language,
                      )}
                    </span>
                  </p>
                  <p className="text-xs text-slate-600">
                    {t.instructions.resumeBanner.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResumeTest}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-sm transition-colors whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  <span>{t.instructions.resumeButton}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <label
                  htmlFor="instructions-ack-checkbox"
                  className="flex items-start gap-3 cursor-pointer select-none"
                >
                  <input
                    id="instructions-ack-checkbox"
                    type="checkbox"
                    checked={acknowledged}
                    onChange={(event) => setAcknowledged(event.target.checked)}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-blue-700 rounded-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  />
                  <span className="text-sm text-slate-800 leading-snug">
                    {t.instructions.declaration.checkboxLabel}
                  </span>
                </label>

                <div className="flex justify-center sm:justify-start pt-1">
                  <button
                    type="button"
                    disabled={!startEnabled}
                    onClick={handleStartTest}
                    className="inline-flex items-center justify-center gap-2 px-8 py-2.5 text-sm font-semibold rounded-sm transition-colors whitespace-nowrap min-h-[44px] bg-blue-700 text-white hover:bg-blue-800 disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  >
                    <span>{t.instructions.startButton}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        <aside
          aria-label={t.instructions.candidatePanel.label}
          className="bg-white border border-slate-300 rounded-sm overflow-hidden lg:sticky lg:top-5"
        >
          <div className="p-5 flex flex-col items-center text-center border-b border-slate-200 space-y-3">
            <div
              className="w-20 h-20 rounded-sm bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400"
              aria-hidden="true"
            >
              <User className="w-10 h-10 stroke-[1.5]" />
            </div>
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-slate-900">
                {t.instructions.candidatePanel.guestName}
              </p>
              <p
                className="text-xs text-slate-500 font-mono"
                title={sessionId || undefined}
              >
                {t.instructions.candidatePanel.sessionIdLabel}:{' '}
                {displaySessionId}
              </p>
            </div>
          </div>

          <dl className="divide-y divide-slate-200 text-sm">
            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <dt className="text-slate-600">
                {t.instructions.candidatePanel.durationLabel}
              </dt>
              <dd className="font-semibold text-slate-900 tabular-nums">
                {durationMinutes} {t.common.minutesUnit}
              </dd>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <dt className="text-slate-600">
                {t.instructions.candidatePanel.totalQuestionsLabel}
              </dt>
              <dd className="font-semibold text-slate-900 tabular-nums">
                {totalQuestions}
              </dd>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <dt className="text-slate-600">
                {t.instructions.candidatePanel.totalMarksLabel}
              </dt>
              <dd className="font-semibold text-slate-900 tabular-nums">
                {totalMarks}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
