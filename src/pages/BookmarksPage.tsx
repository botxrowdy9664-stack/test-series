import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { MathText } from '@/src/components/MathText';
import { EXAM_CONFIG } from '@/src/config/exam';
import { ALL_SAMPLE_QUESTIONS } from '@/src/data/sampleQuestions';
import { getTranslations, resolveLocalizedText } from '@/src/lib/i18n';
import { useBookmarkStore } from '@/src/store/useBookmarkStore';
import { useCustomTestStore } from '@/src/store/useCustomTestStore';
import { useLanguageStore } from '@/src/store/useLanguageStore';
import type { Question } from '@/src/types';

export function BookmarksPage() {
  const language = useLanguageStore((state) => state.language);
  const t = getTranslations(language);

  const bookmarkedIds = useBookmarkStore((state) => state.bookmarkedIds);
  const removeBookmark = useBookmarkStore((state) => state.removeBookmark);
  const clearBookmarks = useBookmarkStore((state) => state.clearBookmarks);
  const customTests = useCustomTestStore((state) => state.customTests);

  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});

  const allQuestionsMap = useMemo(() => {
    const map = new Map<string, Question>();
    for (const q of ALL_SAMPLE_QUESTIONS) {
      map.set(q.id, q);
    }
    for (const test of Object.values(customTests)) {
      for (const q of test.questions) {
        if (!map.has(q.id)) {
          map.set(q.id, q);
        }
      }
    }
    return map;
  }, [customTests]);

  const savedQuestions = useMemo(() => {
    const items: Question[] = [];
    for (const id of bookmarkedIds) {
      const found = allQuestionsMap.get(id);
      if (found) {
        items.push(found);
      }
    }
    return items;
  }, [bookmarkedIds, allQuestionsMap]);

  const toggleSolution = (questionId: string): void => {
    setExpandedSolutions((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {t.study.bookmarks.heading}
          </h1>
          <p className="text-sm text-slate-600">{t.study.bookmarks.subtitle}</p>
        </div>

        {savedQuestions.length > 0 && (
          <button
            type="button"
            onClick={clearBookmarks}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-md transition-colors min-h-[40px] self-start sm:self-auto"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.study.bookmarks.clearAll}</span>
          </button>
        )}
      </div>

      {savedQuestions.length === 0 ? (
        <section className="p-8 sm:p-10 bg-white border border-slate-200 rounded-md text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-md bg-slate-100 flex items-center justify-center text-slate-400">
            <Bookmark className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-base font-semibold text-slate-900">
              {t.study.bookmarks.emptyTitle}
            </h2>
            <p className="text-sm text-slate-600">
              {t.study.bookmarks.emptyDescription}
            </p>
          </div>
          <div>
            <Link
              to={`/test/${EXAM_CONFIG.defaultTestId}/instructions`}
              className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors min-h-[44px]"
            >
              {t.study.bookmarks.startPractice}
            </Link>
          </div>
        </section>
      ) : (
        <div className="space-y-4">
          {savedQuestions.map((question, index) => {
            const promptResolved = resolveLocalizedText(question.prompt, language);
            const chapterResolved = resolveLocalizedText(question.chapter, language);
            const solutionResolved = resolveLocalizedText(question.solution, language);
            const isOpen = Boolean(expandedSolutions[question.id]);

            const correctOption =
              question.type === 'mcq' && question.correctOptionId
                ? question.options?.find((opt) => opt.id === question.correctOptionId)
                : undefined;

            return (
              <article
                key={question.id}
                className="bg-white border border-slate-200 rounded-md p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    <span className="font-mono font-bold text-sm text-slate-900">
                      #{index + 1}
                    </span>
                    <span className="font-semibold text-slate-700">
                      {t.subjects[question.subject]}
                    </span>
                    {chapterResolved.text && (
                      <>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <span className="text-slate-600">{chapterResolved.text}</span>
                      </>
                    )}
                    {question.difficulty && (
                      <>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <span className="text-slate-600 font-medium">
                          {t.result.difficultyLabels[question.difficulty]}
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => removeBookmark(question.id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 border border-slate-200 rounded-sm transition-colors min-h-[32px]"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.study.bookmarks.remove}</span>
                  </button>
                </div>

                <div className="text-sm sm:text-base text-slate-900 leading-relaxed">
                  <MathText text={promptResolved.text} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="text-xs sm:text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-sm inline-flex items-center gap-2">
                    <span className="font-semibold">
                      {t.study.bookmarks.correctAnswer}:
                    </span>
                    {question.type === 'mcq' && question.correctOptionId ? (
                      <span className="inline-flex items-baseline gap-1.5">
                        <span className="font-mono font-bold">
                          {question.correctOptionId}
                        </span>
                        {correctOption && (
                          <MathText
                            text={resolveLocalizedText(correctOption.text, language).text}
                          />
                        )}
                      </span>
                    ) : (
                      <span className="font-mono font-bold tabular-nums">
                        {question.correctNumeric}
                      </span>
                    )}
                  </div>

                  {solutionResolved.text && (
                    <button
                      type="button"
                      onClick={() => toggleSolution(question.id)}
                      aria-expanded={isOpen}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-sm transition-colors min-h-[34px]"
                    >
                      <span>
                        {isOpen
                          ? t.study.bookmarks.hideSolution
                          : t.study.bookmarks.showSolution}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>

                {isOpen && solutionResolved.text && (
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md text-sm text-slate-800 leading-relaxed">
                    <MathText text={solutionResolved.text} />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
