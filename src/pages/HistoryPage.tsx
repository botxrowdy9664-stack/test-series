import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, History } from 'lucide-react';
import { EXAM_CONFIG } from '@/src/config/exam';
import { getTestById, SAMPLE_TESTS } from '@/src/data/sampleQuestions';
import { formatAttemptTimestamp } from '@/src/lib/attempt';
import { getTranslations, resolveLocalizedText } from '@/src/lib/i18n';
import { buildHistoryEntries } from '@/src/lib/studyHelpers';
import { useAttemptStore } from '@/src/store/useAttemptStore';
import { useCustomTestStore } from '@/src/store/useCustomTestStore';
import { useLanguageStore } from '@/src/store/useLanguageStore';

export function HistoryPage() {
  const language = useLanguageStore((state) => state.language);
  const t = getTranslations(language);

  const attempts = useAttemptStore((state) => state.attempts);
  const customTests = useCustomTestStore((state) => state.customTests);

  const defaultTest = useMemo(() => getTestById(EXAM_CONFIG.defaultTestId), []);

  const entries = useMemo(
    () =>
      buildHistoryEntries(
        attempts,
        customTests,
        defaultTest,
        EXAM_CONFIG,
        SAMPLE_TESTS,
      ),
    [attempts, customTests, defaultTest],
  );

  const chartData = useMemo(() => {
    const chronological = [...entries].reverse();
    return chronological.map((entry, idx) => ({
      label: `#${idx + 1}`,
      scorePct: Math.max(0, entry.percentage),
      accuracy: entry.accuracy,
      testName: resolveLocalizedText(entry.testTitle, language).text,
    }));
  }, [entries, language]);

  const summary = useMemo(() => {
    if (entries.length === 0) {
      return { bestScorePct: 0, avgAccuracy: 0, avgScorePct: 0 };
    }
    const bestScorePct = Math.max(...entries.map((e) => e.percentage));
    const avgAccuracy =
      Math.round(
        (entries.reduce((sum, e) => sum + e.accuracy, 0) / entries.length) * 10,
      ) / 10;
    const avgScorePct =
      Math.round(
        (entries.reduce((sum, e) => sum + e.percentage, 0) / entries.length) * 10,
      ) / 10;
    return { bestScorePct, avgAccuracy, avgScorePct };
  }, [entries]);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="space-y-1.5 border-b border-slate-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          {t.study.history.heading}
        </h1>
        <p className="text-sm text-slate-600">{t.study.history.subtitle}</p>
      </div>

      {entries.length === 0 ? (
        <section className="p-8 sm:p-10 bg-white border border-slate-200 rounded-md text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-md bg-slate-100 flex items-center justify-center text-slate-400">
            <History className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-base font-semibold text-slate-900">
              {t.study.history.emptyTitle}
            </h2>
            <p className="text-sm text-slate-600">
              {t.study.history.emptyDescription}
            </p>
          </div>
          <div>
            <Link
              to={`/test/${EXAM_CONFIG.defaultTestId}/instructions`}
              className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors min-h-[44px]"
            >
              {t.study.history.takeFirstTest}
            </Link>
          </div>
        </section>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-md overflow-hidden">
            <div className="bg-white p-5 space-y-1">
              <p className="text-xs font-medium text-slate-500">
                {t.study.history.totalAttempts}
              </p>
              <p className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                {entries.length}
              </p>
            </div>
            <div className="bg-white p-5 space-y-1">
              <p className="text-xs font-medium text-blue-700">
                {t.study.history.bestScore}
              </p>
              <p className="text-2xl font-bold font-mono text-blue-800 tabular-nums">
                {summary.bestScorePct}%
              </p>
            </div>
            <div className="bg-white p-5 space-y-1">
              <p className="text-xs font-medium text-slate-500">
                {t.study.history.avgScore}
              </p>
              <p className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                {summary.avgScorePct}%
              </p>
            </div>
            <div className="bg-white p-5 space-y-1">
              <p className="text-xs font-medium text-emerald-700">
                {t.study.history.avgAccuracy}
              </p>
              <p className="text-2xl font-bold font-mono text-emerald-700 tabular-nums">
                {summary.avgAccuracy}%
              </p>
            </div>
          </div>

          <section className="bg-white border border-slate-200 rounded-md overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 space-y-0.5">
              <h2 className="text-sm font-bold text-slate-900">
                {t.study.history.progressChartTitle}
              </h2>
              <p className="text-xs text-slate-500">
                {t.study.history.progressChartSubtitle}
              </p>
            </div>
            <div className="p-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 10, right: 20, left: -12, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                  />
                  <XAxis
                    dataKey="label"
                    padding={{ left: 20, right: 20 }}
                    tick={{ fontSize: 12, fill: '#334155' }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
                  />
                  <Tooltip
                    formatter={(value) => [`${String(value ?? 0)}%`, '']}
                    contentStyle={{
                      fontSize: 12,
                      borderRadius: 6,
                      border: '1px solid #cbd5e1',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line
                    type="monotone"
                    dataKey="scorePct"
                    name={t.study.history.scorePctSeries}
                    stroke="#1d4ed8"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#1d4ed8' }}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="accuracy"
                    name={t.study.history.accuracySeries}
                    stroke="#059669"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#059669' }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-md overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
              <h2 className="text-sm font-bold text-slate-900">
                {t.study.history.tableTitle}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse min-w-[660px]">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600 bg-white">
                    <th className="py-3 px-5">{t.study.history.columns.date}</th>
                    <th className="py-3 px-3">{t.study.history.columns.test}</th>
                    <th className="py-3 px-3 text-right">
                      {t.study.history.columns.score}
                    </th>
                    <th className="py-3 px-3 text-right">
                      {t.study.history.columns.accuracy}
                    </th>
                    <th className="py-3 px-3 text-right">
                      {t.study.history.columns.outcome}
                    </th>
                    <th className="py-3 px-5 text-right">
                      {t.study.history.columns.action}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 tabular-nums">
                  {entries.map((entry) => (
                    <tr key={entry.attemptId} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-5 text-xs text-slate-600 whitespace-nowrap">
                        {formatAttemptTimestamp(entry.submittedAt, language)}
                      </td>
                      <td className="py-3.5 px-3 font-medium text-slate-900">
                        <div className="flex flex-wrap items-center gap-2">
                          <span>
                            {resolveLocalizedText(entry.testTitle, language).text}
                          </span>
                          {entry.isRetest && (
                            <span className="px-1.5 py-0.5 text-[10px] font-semibold text-blue-800 bg-blue-50 border border-blue-200 rounded-sm">
                              {t.study.history.retestBadge}
                            </span>
                          )}
                          {entry.autoSubmitted && (
                            <span className="px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-sm">
                              {t.study.history.autoSubmittedBadge}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-900">
                        <span
                          className={entry.totalScore < 0 ? 'text-red-700' : ''}
                        >
                          {entry.totalScore}
                        </span>
                        <span className="font-normal text-slate-400">
                          /{entry.maxScore}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-slate-800">
                        {entry.accuracy}%
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-xs">
                        <span className="text-emerald-700 font-semibold">
                          {entry.correct}
                        </span>
                        <span className="text-slate-400"> / </span>
                        <span className="text-red-700 font-semibold">
                          {entry.wrong}
                        </span>
                        <span className="text-slate-400"> / </span>
                        <span className="text-slate-600">
                          {entry.unattempted}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <Link
                          to={`/test/${encodeURIComponent(entry.testId)}/result`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
                        >
                          <span>{t.study.history.viewResult}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
