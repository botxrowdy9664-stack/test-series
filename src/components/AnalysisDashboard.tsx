import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, Clock, TrendingDown } from 'lucide-react';
import { interpolate, resolveLocalizedText } from '@/src/lib/i18n';
import type { Translations } from '@/src/lib/i18n';
import { formatDurationCompact } from '@/src/lib/scoring';
import type {
  AttemptAnalysis,
  AttemptScoreResult,
  Language,
  TimePerQuestionPoint,
} from '@/src/types';

interface AnalysisDashboardProps {
  readonly scoreResult: AttemptScoreResult;
  readonly analysis: AttemptAnalysis;
  readonly language: Language;
  readonly t: Translations;
}

function getTimeBarColor(point: TimePerQuestionPoint): string {
  if (point.isSlow) {
    return '#d97706';
  }
  if (point.outcome === 'correct') {
    return '#059669';
  }
  if (point.outcome === 'wrong') {
    return '#dc2626';
  }
  return '#94a3b8';
}

export function AnalysisDashboard({
  scoreResult,
  analysis,
  language,
  t,
}: AnalysisDashboardProps) {
  const subjectChartData = scoreResult.subjects.map((row) => ({
    name: t.subjects[row.subject],
    score: row.score,
    maxScore: row.maxScore,
  }));

  const timeChartData = analysis.timePerQuestion.map((point) => ({
    ...point,
    subjectName: t.subjects[point.subject],
  }));

  const hasSlowBar = analysis.timePerQuestion.some(
    (p) => p.seconds >= analysis.slowThresholdSeconds,
  );
  const maxSeconds = Math.max(
    analysis.slowThresholdSeconds,
    ...analysis.timePerQuestion.map((p) => p.seconds),
    10,
  );

  return (
    <section
      aria-labelledby="analysis-section-heading"
      className="space-y-6 pt-2"
    >
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <h2
          id="analysis-section-heading"
          className="text-lg font-bold tracking-tight text-slate-900"
        >
          {t.result.analysis.sectionTitle}
        </h2>
      </div>

      {/* Analysis KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-md overflow-hidden print-avoid-break">
        <div className="bg-white p-4 sm:p-5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-red-700">
            <TrendingDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.result.analysis.marksLostLabel}</span>
          </div>
          <p className="text-2xl font-bold font-mono text-red-700 tabular-nums">
            {analysis.marksLostToNegative > 0
              ? `-${analysis.marksLostToNegative}`
              : '0'}
          </p>
          <p className="text-[11px] text-slate-500">
            {interpolate(t.result.analysis.marksLostSubtext, {
              count: scoreResult.wrong,
            })}
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.result.analysis.totalTimeLabel}</span>
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {formatDurationCompact(analysis.totalTimeSeconds * 1000)}
          </p>
          <p className="text-[11px] text-slate-500 tabular-nums">
            {scoreResult.totalQuestions} {t.common.questionsUnit}
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">
            {t.result.analysis.avgTimeLabel}
          </p>
          <p className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {formatDurationCompact(analysis.averageTimeSeconds * 1000)}
          </p>
          <p className="text-[11px] text-slate-500">
            {t.result.analysis.timeSection.avgPerQuestion}
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5 space-y-1">
          <p className="text-xs font-medium text-amber-800">
            {interpolate(t.result.analysis.slowCountLabel, {
              seconds: analysis.slowThresholdSeconds,
            })}
          </p>
          <p className="text-2xl font-bold font-mono text-amber-700 tabular-nums">
            {analysis.slowQuestions.length}
          </p>
          <p className="text-[11px] text-slate-500 tabular-nums">
            / {scoreResult.totalQuestions} {t.common.questionsUnit}
          </p>
        </div>
      </div>

      {/* Weak Areas Summary Card */}
      <div className="bg-white border border-slate-200 border-l-4 border-l-amber-500 rounded-md overflow-hidden print-avoid-break">
        <div className="px-5 py-3.5 bg-amber-50/60 border-b border-slate-200 flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle
              className="w-4 h-4 text-amber-700 shrink-0"
              aria-hidden="true"
            />
            <h3 className="text-sm font-bold text-slate-900">
              {t.result.analysis.weakAreasTitle}
            </h3>
          </div>
          <p className="text-xs text-slate-600">
            {t.result.analysis.weakAreasSubtitle}
          </p>
        </div>

        {analysis.weakAreas.length === 0 ? (
          <p className="p-5 text-sm text-emerald-800 font-medium">
            {t.result.analysis.noWeakAreas}
          </p>
        ) : (
          <ol className="divide-y divide-slate-200">
            {analysis.weakAreas.map((area, index) => {
              const chapterName = resolveLocalizedText(
                area.chapter,
                language,
              ).text;
              return (
                <li
                  key={area.chapterId}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-mono text-xs font-bold text-amber-800">
                        #{index + 1}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">
                        {chapterName}
                      </span>
                      <span className="text-xs text-slate-500">
                        · {t.subjects[area.subject]}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {t.result.analysis.suggestions[area.suggestionKey]}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 text-xs tabular-nums">
                    <span className="px-2 py-0.5 bg-red-50 text-red-800 border border-red-200 rounded-sm font-mono font-semibold">
                      {area.accuracy}%
                    </span>
                    <span className="text-slate-600 font-medium">
                      {area.wrong} {t.result.scorecard.wrongLabel} ·{' '}
                      {area.unattempted} {t.result.scorecard.unattemptedLabel}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      {/* Recharts Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-md overflow-hidden print-avoid-break">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 space-y-0.5">
            <h3 className="text-sm font-bold text-slate-900">
              {t.result.analysis.charts.subjectScoreTitle}
            </h3>
            <p className="text-xs text-slate-500">
              {t.result.analysis.charts.subjectScoreSubtitle}
            </p>
          </div>
          <div className="p-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={subjectChartData}
                margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: '#334155' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    fontSize: 12,
                    borderRadius: 6,
                    border: '1px solid #cbd5e1',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="score"
                  name={t.result.analysis.charts.scoreSeries}
                  fill="#1d4ed8"
                  radius={[3, 3, 0, 0]}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="maxScore"
                  name={t.result.analysis.charts.maxScoreSeries}
                  fill="#cbd5e1"
                  radius={[3, 3, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-md overflow-hidden print-avoid-break">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 space-y-0.5">
            <h3 className="text-sm font-bold text-slate-900">
              {t.result.analysis.charts.timePerQuestionTitle}
            </h3>
            <p className="text-xs text-slate-500">
              {interpolate(t.result.analysis.charts.timePerQuestionSubtitle, {
                seconds: analysis.slowThresholdSeconds,
              })}
            </p>
          </div>
          <div className="p-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={timeChartData}
                margin={{ top: 14, right: 56, left: -12, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#334155' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                  minTickGap={8}
                />
                <YAxis
                  domain={[0, Math.ceil(maxSeconds * 1.15)]}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  unit="s"
                />
                <Tooltip
                  formatter={(value) => [
                    `${String(value ?? 0)}s`,
                    t.result.analysis.charts.secondsLabel,
                  ]}
                  contentStyle={{
                    fontSize: 12,
                    borderRadius: 6,
                    border: '1px solid #cbd5e1',
                  }}
                />
                {(hasSlowBar || maxSeconds >= analysis.slowThresholdSeconds) && (
                  <ReferenceLine
                    y={analysis.slowThresholdSeconds}
                    stroke="#b45309"
                    strokeDasharray="4 4"
                    label={{
                      value: interpolate(
                        t.result.analysis.charts.thresholdLabel,
                        { seconds: analysis.slowThresholdSeconds },
                      ),
                      position: 'right',
                      fill: '#92400e',
                      fontSize: 11,
                    }}
                  />
                )}
                <Bar
                  dataKey="seconds"
                  name={t.result.analysis.charts.secondsLabel}
                  radius={[3, 3, 0, 0]}
                  isAnimationActive={false}
                >
                  {timeChartData.map((entry) => (
                    <Cell
                      key={entry.questionId}
                      fill={getTimeBarColor(entry)}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Difficulty-wise Performance + Time Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-md overflow-hidden print-avoid-break">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">
              {t.result.analysis.difficultySection.title}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse min-w-[420px]">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600 bg-white">
                  <th className="py-2.5 px-4">
                    {t.result.analysis.difficultySection.level}
                  </th>
                  <th className="py-2.5 px-2 text-right">
                    {t.result.analysis.difficultySection.total}
                  </th>
                  <th className="py-2.5 px-2 text-right text-emerald-700">
                    {t.result.analysis.difficultySection.correct}
                  </th>
                  <th className="py-2.5 px-2 text-right text-red-700">
                    {t.result.analysis.difficultySection.wrong}
                  </th>
                  <th className="py-2.5 px-2 text-right">
                    {t.result.analysis.difficultySection.unattempted}
                  </th>
                  <th className="py-2.5 px-2 text-right">
                    {t.result.analysis.difficultySection.accuracy}
                  </th>
                  <th className="py-2.5 px-4 text-right">
                    {t.result.analysis.difficultySection.score}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {analysis.difficultyStats.map((row) => (
                  <tr key={row.difficulty}>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {t.result.difficultyLabels[row.difficulty]}
                    </td>
                    <td className="py-3 px-2 text-right font-mono text-slate-700">
                      {row.totalQuestions}
                    </td>
                    <td className="py-3 px-2 text-right font-mono font-medium text-emerald-700">
                      {row.correct}
                    </td>
                    <td className="py-3 px-2 text-right font-mono font-medium text-red-700">
                      {row.wrong}
                    </td>
                    <td className="py-3 px-2 text-right font-mono text-slate-500">
                      {row.unattempted}
                    </td>
                    <td className="py-3 px-2 text-right font-mono text-slate-800">
                      {row.accuracy}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                      <span className={row.score < 0 ? 'text-red-700' : ''}>
                        {row.score}
                      </span>
                      <span className="font-normal text-slate-400">
                        /{row.maxScore}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-md overflow-hidden flex flex-col print-avoid-break">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">
              {t.result.analysis.timeSection.title}
            </h3>
          </div>
          <div className="p-4 space-y-4 flex-1">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {t.result.analysis.timeSection.subjectAvgTitle}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {analysis.subjectAverageTime.map((row) => (
                  <div
                    key={row.subject}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-sm space-y-1"
                  >
                    <p className="text-xs font-semibold text-slate-700 truncate">
                      {t.subjects[row.subject]}
                    </p>
                    <p className="text-lg font-bold font-mono text-slate-900 tabular-nums">
                      {formatDurationCompact(row.averageSeconds * 1000)}
                    </p>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      {t.result.analysis.timeSection.totalTime}:{' '}
                      {formatDurationCompact(row.totalSeconds * 1000)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t.result.analysis.timeSection.slowQuestionsTitle}
                </p>
                <span className="text-[11px] text-slate-500">
                  {interpolate(t.result.analysis.timeSection.slowThresholdNote, {
                    seconds: analysis.slowThresholdSeconds,
                  })}
                </span>
              </div>

              {analysis.slowQuestions.length === 0 ? (
                <p className="text-xs text-slate-600 py-2">
                  {interpolate(t.result.analysis.timeSection.noSlowQuestions, {
                    seconds: analysis.slowThresholdSeconds,
                  })}
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 border border-slate-200 rounded-sm">
                  {analysis.slowQuestions.slice(0, 5).map((item) => (
                    <li
                      key={item.questionId}
                      className="px-3 py-2 flex items-center justify-between gap-3 text-xs bg-amber-50/40"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="font-mono font-bold text-slate-900">
                          {item.label}
                        </span>
                        <span className="text-slate-600 truncate">
                          {t.subjects[item.subject]}
                        </span>
                        <span
                          className={`font-semibold ${
                            item.outcome === 'correct'
                              ? 'text-emerald-700'
                              : item.outcome === 'wrong'
                                ? 'text-red-700'
                                : 'text-slate-500'
                          }`}
                        >
                          ({t.result.review.outcomeLabels[item.outcome]})
                        </span>
                      </span>
                      <span className="font-mono font-bold text-amber-800 tabular-nums shrink-0">
                        {formatDurationCompact(item.seconds * 1000)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Chapter-wise Accuracy Table */}
      <div className="bg-white border border-slate-200 rounded-md overflow-hidden print-avoid-break">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 space-y-0.5">
          <h3 className="text-sm font-bold text-slate-900">
            {t.result.analysis.chapterTable.title}
          </h3>
          <p className="text-xs text-slate-500">
            {interpolate(t.result.analysis.chapterTable.subtitle, {
              threshold: analysis.weakChapterThreshold,
            })}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600 bg-white">
                <th className="sticky left-0 z-10 bg-white py-2.5 px-5">
                  {t.result.analysis.chapterTable.chapter}
                </th>
                <th className="py-2.5 px-3">
                  {t.result.analysis.chapterTable.subject}
                </th>
                <th className="py-2.5 px-2 text-right">
                  {t.result.analysis.chapterTable.attempted}
                </th>
                <th className="py-2.5 px-2 text-right text-emerald-700">
                  {t.result.analysis.chapterTable.correct}
                </th>
                <th className="py-2.5 px-2 text-right text-red-700">
                  {t.result.analysis.chapterTable.wrong}
                </th>
                <th className="py-2.5 px-3 text-right">
                  {t.result.analysis.chapterTable.accuracy}
                </th>
                <th className="py-2.5 px-5 text-right">
                  {t.result.analysis.chapterTable.status}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 tabular-nums">
              {analysis.chapterStats.map((row) => {
                const chapterLabel = resolveLocalizedText(
                  row.chapter,
                  language,
                ).text;
                const rowBg = row.isWeak ? 'bg-red-50/40' : 'bg-white';
                return (
                  <tr key={row.chapterId} className={rowBg}>
                    <td
                      className={`sticky left-0 z-10 ${rowBg} py-2.5 px-5 font-semibold text-slate-900`}
                    >
                      {chapterLabel}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-600">
                      {t.subjects[row.subject]}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-slate-800">
                      {row.attempted}/{row.totalQuestions}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono font-medium text-emerald-700">
                      {row.correct}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono font-medium text-red-700">
                      {row.wrong}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-900">
                      {row.accuracy}%
                    </td>
                    <td className="py-2.5 px-5 text-right">
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-semibold border rounded-sm whitespace-nowrap ${
                          row.isWeak
                            ? 'text-red-800 bg-red-50 border-red-200'
                            : 'text-emerald-800 bg-emerald-50 border-emerald-200'
                        }`}
                      >
                        {row.isWeak
                          ? t.result.analysis.chapterTable.weakTag
                          : t.result.analysis.chapterTable.strongTag}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
