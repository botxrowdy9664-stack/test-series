import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Clock, User, X } from 'lucide-react';
import { MathText } from '@/src/components/MathText';
import { NumericKeypad } from '@/src/components/NumericKeypad';
import { QuestionPalette } from '@/src/components/QuestionPalette';
import { SubmitConfirmModal } from '@/src/components/SubmitConfirmModal';
import { EXAM_CONFIG } from '@/src/config/exam';
import { getTestById } from '@/src/data/sampleQuestions';
import { findUnfinishedAttempt } from '@/src/lib/attempt';
import {
  countPaletteStatuses,
  getFirstQuestionIdForSubject,
  getPreviousQuestionId,
  getSubjectQuestions,
} from '@/src/lib/examEngine';
import {
  formatMarkingScheme,
  getTranslations,
  interpolate,
  resolveLocalizedText,
} from '@/src/lib/i18n';
import {
  formatCountdown,
  getRemainingSeconds,
  getTimerPhase,
  isAttemptExpired,
} from '@/src/lib/timer';
import { useAttemptStore } from '@/src/store/useAttemptStore';
import { useCustomTestStore } from '@/src/store/useCustomTestStore';
import { useLanguageStore } from '@/src/store/useLanguageStore';
import { usePreferencesStore } from '@/src/store/usePreferencesStore';
import type { FontSizeLevel, SubjectId } from '@/src/types';

const PROMPT_SIZE_CLASS: Readonly<Record<FontSizeLevel, string>> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
};

const OPTION_SIZE_CLASS: Readonly<Record<FontSizeLevel, string>> = {
  sm: 'text-sm',
  md: 'text-sm sm:text-base',
  lg: 'text-base sm:text-lg',
};

function tryExitFullscreen(): void {
  try {
    if (
      typeof document !== 'undefined' &&
      document.fullscreenElement &&
      typeof document.exitFullscreen === 'function'
    ) {
      void document.exitFullscreen().catch(() => undefined);
    }
  } catch {
    // Ignore fullscreen exit failures.
  }
}

export function AttemptPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const testId = id ?? EXAM_CONFIG.defaultTestId;

  const language = useLanguageStore((state) => state.language);
  const toggleLanguage = useLanguageStore((state) => state.toggleLanguage);
  const t = getTranslations(language);

  const attempts = useAttemptStore((state) => state.attempts);
  const ensureAttemptSession = useAttemptStore(
    (state) => state.ensureAttemptSession,
  );
  const setQuestionResponse = useAttemptStore(
    (state) => state.setQuestionResponse,
  );
  const goToQuestion = useAttemptStore((state) => state.goToQuestion);
  const saveAndNext = useAttemptStore((state) => state.saveAndNext);
  const markForReviewAndNext = useAttemptStore(
    (state) => state.markForReviewAndNext,
  );
  const clearResponse = useAttemptStore((state) => state.clearResponse);
  const goPrevious = useAttemptStore((state) => state.goPrevious);
  const flushActiveQuestionTime = useAttemptStore(
    (state) => state.flushActiveQuestionTime,
  );
  const recordTabSwitch = useAttemptStore((state) => state.recordTabSwitch);
  const recordFullscreenExit = useAttemptStore(
    (state) => state.recordFullscreenExit,
  );
  const setAttemptLanguage = useAttemptStore(
    (state) => state.setAttemptLanguage,
  );
  const submitAttempt = useAttemptStore((state) => state.submitAttempt);

  const examFontSize = usePreferencesStore((state) => state.examFontSize);
  const increaseFontSize = usePreferencesStore(
    (state) => state.increaseFontSize,
  );
  const decreaseFontSize = usePreferencesStore(
    (state) => state.decreaseFontSize,
  );

  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [integrityAlert, setIntegrityAlert] = useState<
    | null
    | { kind: 'tab' | 'fullscreen'; count: number }
    | { kind: 'keyboard' | 'context' }
  >(null);
  const lockAlertTimerRef = useRef<number | null>(null);

  const customTests = useCustomTestStore((state) => state.customTests);
  const resolvedTest = useMemo(
    () => customTests[testId] ?? getTestById(testId),
    [customTests, testId],
  );
  const questions = resolvedTest.questions;
  const durationMinutes =
    resolvedTest.durationMinutes ?? EXAM_CONFIG.durationMinutes;

  const visibleSubjects = useMemo(
    () =>
      EXAM_CONFIG.subjects.filter((subject) =>
        questions.some((q) => q.subject === subject.id),
      ),
    [questions],
  );

  const activeAttempt = useMemo(
    () => findUnfinishedAttempt(attempts, testId),
    [attempts, testId],
  );
  const hasActiveAttempt = activeAttempt !== null;
  const startedAt = activeAttempt?.startedAt ?? '';

  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    startedAt
      ? getRemainingSeconds(startedAt, durationMinutes)
      : durationMinutes * 60,
  );

  const hasSubmittedRef = useRef(false);
  const wasFullscreenRef = useRef(false);
  const isUnloadingRef = useRef(false);

  const finalizeSubmission = useCallback(
    (autoSubmitted: boolean) => {
      if (hasSubmittedRef.current) {
        return;
      }
      hasSubmittedRef.current = true;
      setSubmitModalOpen(false);
      submitAttempt(testId, { autoSubmitted });
      tryExitFullscreen();
      navigate(`/test/${encodeURIComponent(testId)}/result`, { replace: true });
    },
    [submitAttempt, testId, navigate],
  );

  useEffect(() => {
    if (!hasActiveAttempt || !startedAt) {
      return;
    }

    hasSubmittedRef.current = false;
    isUnloadingRef.current = false;

    if (isAttemptExpired(startedAt, durationMinutes)) {
      finalizeSubmission(true);
      return;
    }

    ensureAttemptSession(testId, questions);
    setRemainingSeconds(getRemainingSeconds(startedAt, durationMinutes));

    const syncRemaining = (): void => {
      const next = getRemainingSeconds(startedAt, durationMinutes);
      setRemainingSeconds(next);
      if (next <= 0) {
        finalizeSubmission(true);
      }
    };

    const intervalId = window.setInterval(syncRemaining, 1000);

    const handleBeforeUnload = (): void => {
      isUnloadingRef.current = true;
      if (!hasSubmittedRef.current) {
        flushActiveQuestionTime(testId);
      }
    };

    const handlePageHide = (): void => {
      isUnloadingRef.current = true;
    };

    const handleFocus = (): void => {
      isUnloadingRef.current = false;
      syncRemaining();
    };

    const handleVisibilityChange = (): void => {
      if (hasSubmittedRef.current || isUnloadingRef.current) {
        return;
      }
      if (document.visibilityState === 'hidden') {
        recordTabSwitch(testId);
        const latest = findUnfinishedAttempt(
          useAttemptStore.getState().attempts,
          testId,
        );
        setIntegrityAlert({
          kind: 'tab',
          count: latest?.tabSwitchCount ?? 1,
        });
      } else {
        syncRemaining();
      }
    };

    wasFullscreenRef.current = Boolean(document.fullscreenElement);

    const handleFullscreenChange = (): void => {
      if (hasSubmittedRef.current || isUnloadingRef.current) {
        return;
      }
      const isNowFullscreen = Boolean(document.fullscreenElement);
      if (wasFullscreenRef.current && !isNowFullscreen) {
        recordFullscreenExit(testId);
        const latest = findUnfinishedAttempt(
          useAttemptStore.getState().attempts,
          testId,
        );
        setIntegrityAlert({
          kind: 'fullscreen',
          count: latest?.fullscreenExitCount ?? 1,
        });
      }
      wasFullscreenRef.current = isNowFullscreen;
    };

    const showLockWarning = (kind: 'keyboard' | 'context'): void => {
      setIntegrityAlert({ kind });
      if (lockAlertTimerRef.current !== null) {
        window.clearTimeout(lockAlertTimerRef.current);
      }
      lockAlertTimerRef.current = window.setTimeout(() => {
        setIntegrityAlert((prev) => (prev?.kind === kind ? null : prev));
        lockAlertTimerRef.current = null;
      }, 3500);
    };

    const handleBlockedKey = (event: KeyboardEvent): void => {
      event.preventDefault();
      event.stopPropagation();
      if (event.type === 'keydown' && !event.repeat) {
        showLockWarning('keyboard');
      }
    };

    const handleBlockedContextOrClipboard = (event: Event): void => {
      event.preventDefault();
      event.stopPropagation();
      if (event.type === 'contextmenu' || event.type === 'copy' || event.type === 'cut' || event.type === 'paste') {
        showLockWarning('context');
      }
    };

    window.addEventListener('keydown', handleBlockedKey, { capture: true });
    window.addEventListener('keypress', handleBlockedKey, { capture: true });
    window.addEventListener('keyup', handleBlockedKey, { capture: true });
    document.addEventListener('contextmenu', handleBlockedContextOrClipboard, { capture: true });
    document.addEventListener('copy', handleBlockedContextOrClipboard, { capture: true });
    document.addEventListener('cut', handleBlockedContextOrClipboard, { capture: true });
    document.addEventListener('paste', handleBlockedContextOrClipboard, { capture: true });
    document.addEventListener('dragstart', handleBlockedContextOrClipboard, { capture: true });

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      window.clearInterval(intervalId);
      if (lockAlertTimerRef.current !== null) {
        window.clearTimeout(lockAlertTimerRef.current);
        lockAlertTimerRef.current = null;
      }
      window.removeEventListener('keydown', handleBlockedKey, { capture: true });
      window.removeEventListener('keypress', handleBlockedKey, { capture: true });
      window.removeEventListener('keyup', handleBlockedKey, { capture: true });
      document.removeEventListener('contextmenu', handleBlockedContextOrClipboard, { capture: true });
      document.removeEventListener('copy', handleBlockedContextOrClipboard, { capture: true });
      document.removeEventListener('cut', handleBlockedContextOrClipboard, { capture: true });
      document.removeEventListener('paste', handleBlockedContextOrClipboard, { capture: true });
      document.removeEventListener('dragstart', handleBlockedContextOrClipboard, { capture: true });
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      if (!hasSubmittedRef.current) {
        flushActiveQuestionTime(testId);
      }
    };
  }, [
    hasActiveAttempt,
    startedAt,
    durationMinutes,
    testId,
    questions,
    ensureAttemptSession,
    flushActiveQuestionTime,
    recordTabSwitch,
    recordFullscreenExit,
    finalizeSubmission,
  ]);

  if (!activeAttempt || questions.length === 0) {
    return (
      <main className="max-w-xl mx-auto px-4 sm:px-6 py-16 space-y-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {t.attempt.noAttemptTitle}
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          {t.attempt.noAttemptDescription}
        </p>
        <div className="pt-1">
          <Link
            to={`/test/${encodeURIComponent(testId)}/instructions`}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-sm transition-colors min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.attempt.goToInstructions}</span>
          </Link>
        </div>
      </main>
    );
  }

  const currentQuestionId =
    activeAttempt.currentQuestionId &&
    questions.some((q) => q.id === activeAttempt.currentQuestionId)
      ? activeAttempt.currentQuestionId
      : questions[0].id;

  const currentQuestionIndex = questions.findIndex(
    (q) => q.id === currentQuestionId,
  );
  const currentQuestion = questions[currentQuestionIndex] ?? questions[0];
  const activeSubject = currentQuestion.subject;
  const subjectQuestions = getSubjectQuestions(questions, activeSubject);

  const statuses = activeAttempt.statuses ?? {};
  const responses = activeAttempt.responses ?? {};
  const currentResponse = responses[currentQuestion.id] ?? '';
  const paletteCounts = countPaletteStatuses(questions, statuses);

  const incorrectMark =
    currentQuestion.type === 'mcq'
      ? EXAM_CONFIG.marking.incorrectMcq
      : EXAM_CONFIG.marking.incorrectNumerical;
  const marksLabel = `${t.attempt.marksPrefix}: ${formatMarkingScheme(
    EXAM_CONFIG.marking.correct,
    incorrectMark,
  )}`;

  const hasPrevious =
    getPreviousQuestionId(questions, currentQuestion.id) !== null;

  const timerPhase = getTimerPhase(
    remainingSeconds,
    EXAM_CONFIG.warningThresholdMinutes,
    EXAM_CONFIG.criticalThresholdMinutes,
  );
  const formattedTime = formatCountdown(remainingSeconds);

  const timerBadgeClass =
    timerPhase === 'critical'
      ? 'bg-red-600 text-white border-red-400'
      : timerPhase === 'warning'
        ? 'bg-amber-400 text-slate-950 border-amber-300'
        : 'bg-blue-950 text-white border-blue-700';

  const handleSubjectTab = (subjectId: SubjectId): void => {
    const firstId = getFirstQuestionIdForSubject(questions, subjectId);
    if (firstId) {
      goToQuestion(testId, questions, firstId);
    }
  };

  const handleToggleLanguage = (): void => {
    const nextLanguage = language === 'en' ? 'hi' : 'en';
    toggleLanguage();
    setAttemptLanguage(testId, nextLanguage);
  };

  const resolvedPrompt = resolveLocalizedText(
    currentQuestion.prompt,
    language,
  );
  const promptTextClass = PROMPT_SIZE_CLASS[examFontSize];
  const optionTextClass = OPTION_SIZE_CLASS[examFontSize];
  const paperTitle = resolveLocalizedText(resolvedTest.title, language).text;

  return (
    <div className="min-h-screen lg:h-screen bg-white text-slate-900 flex flex-col lg:overflow-hidden select-none">
      <header className="bg-blue-900 text-white border-b border-blue-950 shrink-0">
        <div className="px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-sm sm:text-base font-bold tracking-tight whitespace-nowrap">
              {t.brandName}
            </span>
            <span className="hidden sm:inline text-blue-300" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline text-xs font-medium text-blue-100 truncate">
              {paperTitle}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={handleToggleLanguage}
              aria-label={t.languageToggle.ariaLabel}
              className="px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white bg-blue-800 hover:bg-blue-700 border border-blue-600 rounded-sm transition-colors whitespace-nowrap min-h-[36px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {language === 'en' ? t.languageToggle.hi : t.languageToggle.en}
            </button>

            <div
              role="timer"
              aria-live="off"
              aria-label={`${t.attempt.timer.timeLeftLabel} ${formattedTime}`}
              className={`inline-flex items-center gap-1.5 px-2 sm:px-3 py-1 rounded-sm border font-mono text-xs sm:text-base font-semibold tabular-nums transition-colors min-h-[36px] ${timerBadgeClass}`}
            >
              <Clock className="hidden sm:block w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline text-xs font-sans font-medium opacity-90">
                {t.attempt.timer.timeLeftLabel}:
              </span>
              <span data-testid="countdown-timer">{formattedTime}</span>
            </div>

            <button
              type="button"
              onClick={() => setSubmitModalOpen(true)}
              className="px-2.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 border border-emerald-500 rounded-sm transition-colors whitespace-nowrap min-h-[36px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {t.attempt.submit.button}
            </button>

            <div className="hidden lg:flex items-center gap-1.5 text-xs text-blue-100 shrink-0 pl-1">
              <User className="w-4 h-4 text-blue-200" aria-hidden="true" />
              <span className="whitespace-nowrap">
                {t.attempt.candidateName}
              </span>
            </div>
          </div>
        </div>
      </header>

      {timerPhase !== 'normal' && (
        <div
          role="alert"
          className={`px-4 sm:px-6 py-2 text-xs sm:text-sm font-medium flex items-center gap-2 border-b shrink-0 ${
            timerPhase === 'critical'
              ? 'bg-red-50 text-red-900 border-red-200'
              : 'bg-amber-50 text-amber-950 border-amber-200'
          }`}
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {timerPhase === 'critical'
              ? interpolate(t.attempt.timer.criticalBanner, {
                  minutes: EXAM_CONFIG.criticalThresholdMinutes,
                })
              : interpolate(t.attempt.timer.warningBanner, {
                  minutes: EXAM_CONFIG.warningThresholdMinutes,
                })}
          </span>
        </div>
      )}

      {integrityAlert && (
        <div
          role="alert"
          className="px-4 sm:px-6 py-2 text-xs sm:text-sm font-medium bg-orange-50 text-orange-950 border-b border-orange-200 flex items-center justify-between gap-3 shrink-0"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {integrityAlert.kind === 'tab'
                ? interpolate(t.attempt.integrity.tabSwitchWarning, {
                    count: integrityAlert.count,
                  })
                : integrityAlert.kind === 'fullscreen'
                  ? interpolate(t.attempt.integrity.fullscreenExitWarning, {
                      count: integrityAlert.count,
                    })
                  : integrityAlert.kind === 'keyboard'
                    ? t.attempt.integrity.keyboardBlockedWarning
                    : t.attempt.integrity.contextMenuBlockedWarning}
            </span>
          </span>
          <button
            type="button"
            aria-label={t.attempt.integrity.dismiss}
            onClick={() => setIntegrityAlert(null)}
            className="p-1 text-orange-900 hover:bg-orange-100 rounded-sm transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="bg-slate-100 border-b border-slate-300 px-3 sm:px-6 shrink-0">
        <div
          role="tablist"
          aria-label={t.attempt.subjectsLabel}
          className="flex items-center gap-1 overflow-x-auto"
        >
          {visibleSubjects.map((subject) => {
            const isActive = subject.id === activeSubject;
            return (
              <button
                key={subject.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSubjectTab(subject.id)}
                className={`whitespace-nowrap shrink-0 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-700 ${
                  isActive
                    ? 'bg-blue-700 text-white border-blue-900'
                    : 'bg-transparent text-slate-700 border-transparent hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {t.subjects[subject.id]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_320px] min-h-0">
        <main className="flex flex-col min-h-0 bg-white">
          <div className="px-4 sm:px-6 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0 bg-slate-50/70">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-bold text-slate-900 tabular-nums">
                {t.attempt.questionNumberPrefix} {currentQuestionIndex + 1}
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="text-xs font-medium text-slate-600">
                {currentQuestion.type === 'mcq'
                  ? t.attempt.questionTypeMcq
                  : t.attempt.questionTypeNumerical}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-xs sm:text-sm font-semibold font-mono text-slate-800 tabular-nums">
                {marksLabel}
              </span>

              <div className="inline-flex items-center rounded-sm border border-slate-300 overflow-hidden">
                <button
                  type="button"
                  onClick={decreaseFontSize}
                  disabled={examFontSize === 'sm'}
                  aria-label={t.study.tools.decreaseFont}
                  title={t.study.tools.decreaseFont}
                  className="px-2 py-1 text-xs font-bold min-h-[32px] bg-white text-slate-700 hover:bg-slate-100 border-r border-slate-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={increaseFontSize}
                  disabled={examFontSize === 'lg'}
                  aria-label={t.study.tools.increaseFont}
                  title={t.study.tools.increaseFont}
                  className="px-2 py-1 text-xs font-bold min-h-[32px] bg-white text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  A+
                </button>
              </div>
            </div>
          </div>

          <div className="flex-1 lg:overflow-y-auto px-4 sm:px-6 py-6 space-y-6">
            {resolvedPrompt.usedFallback && (
              <p className="text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-sm px-3 py-2 max-w-3xl">
                {t.attempt.translationFallbackNotice}
              </p>
            )}

            <div
              data-testid="question-prompt"
              className={`${promptTextClass} text-slate-900 leading-relaxed max-w-3xl`}
            >
              <MathText text={resolvedPrompt.text} />
            </div>

            {currentQuestion.type === 'mcq' && currentQuestion.options ? (
              <fieldset className="space-y-3 max-w-2xl">
                <legend className="sr-only">
                  {t.attempt.questionTypeMcq}
                </legend>
                {currentQuestion.options.map((option) => {
                  const isSelected = currentResponse === option.id;
                  const radioId = `q-${currentQuestion.id}-opt-${option.id}`;
                  const resolvedOption = resolveLocalizedText(
                    option.text,
                    language,
                  );
                  return (
                    <label
                      key={option.id}
                      htmlFor={radioId}
                      className={`flex items-start gap-3 p-3.5 rounded-sm border cursor-pointer transition-colors min-h-[48px] ${
                        isSelected
                          ? 'border-blue-700 bg-blue-50/60'
                          : 'border-slate-300 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <input
                        id={radioId}
                        type="radio"
                        name={`question-${currentQuestion.id}`}
                        value={option.id}
                        checked={isSelected}
                        onChange={() =>
                          setQuestionResponse(
                            testId,
                            currentQuestion.id,
                            option.id,
                          )
                        }
                        className="mt-1 h-4 w-4 shrink-0 accent-blue-700 cursor-pointer"
                      />
                      <span className="text-sm font-semibold text-slate-600 shrink-0 mt-0.5">
                        ({option.id})
                      </span>
                      <span className={`${optionTextClass} text-slate-900 leading-snug`}>
                        <MathText text={resolvedOption.text} />
                      </span>
                    </label>
                  );
                })}
              </fieldset>
            ) : (
              <NumericKeypad
                inputId={`numerical-${currentQuestion.id}`}
                value={currentResponse}
                onChange={(nextValue) =>
                  setQuestionResponse(testId, currentQuestion.id, nextValue)
                }
                labels={t.attempt.numerical}
              />
            )}
          </div>

          <div className="border-t border-slate-300 bg-slate-50 px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 shrink-0">
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2">
              <button
                type="button"
                onClick={() => markForReviewAndNext(testId, questions)}
                className="col-span-2 sm:col-span-1 px-4 py-2 text-xs sm:text-sm font-semibold text-purple-800 bg-white border border-purple-400 rounded-sm hover:bg-purple-50 transition-colors whitespace-nowrap min-h-[42px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700"
              >
                {t.attempt.buttons.markForReviewAndNext}
              </button>
              <button
                type="button"
                onClick={() => clearResponse(testId, currentQuestion.id)}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-sm hover:bg-slate-100 transition-colors whitespace-nowrap min-h-[42px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                {t.attempt.buttons.clearResponse}
              </button>
              <button
                type="button"
                disabled={!hasPrevious}
                onClick={() => goPrevious(testId, questions)}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-sm hover:bg-slate-100 disabled:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed transition-colors whitespace-nowrap min-h-[42px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                {t.attempt.buttons.previous}
              </button>
            </div>

            <button
              type="button"
              onClick={() => saveAndNext(testId, questions)}
              className="w-full sm:w-auto px-6 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-sm transition-colors whitespace-nowrap min-h-[42px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              {t.attempt.buttons.saveAndNext}
            </button>
          </div>
        </main>

        <QuestionPalette
          allQuestions={questions}
          subjectQuestions={subjectQuestions}
          activeSubject={activeSubject}
          activeSubjectLabel={t.subjects[activeSubject]}
          currentQuestionId={currentQuestion.id}
          statuses={statuses}
          counts={paletteCounts}
          statusLabels={t.attempt.statusShort}
          questionNumberPrefix={t.attempt.questionNumberPrefix}
          title={t.attempt.paletteTitle}
          subtitle={t.attempt.paletteSectionSubtitle}
          onSelectQuestion={(targetId) =>
            goToQuestion(testId, questions, targetId)
          }
        />
      </div>

      <SubmitConfirmModal
        open={submitModalOpen}
        counts={paletteCounts}
        statusLabels={t.attempt.statusShort}
        title={t.attempt.submit.modalTitle}
        confirmQuestion={t.attempt.submit.confirmQuestion}
        cancelLabel={t.attempt.submit.cancel}
        confirmLabel={t.attempt.submit.confirm}
        onCancel={() => setSubmitModalOpen(false)}
        onConfirm={() => finalizeSubmission(false)}
      />
    </div>
  );
}
