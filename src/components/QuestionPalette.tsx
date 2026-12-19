import { PaletteBadge } from '@/src/components/PaletteBadge';
import { EXAM_CONFIG } from '@/src/config/exam';
import { getQuestionStatus } from '@/src/lib/examEngine';
import type { PaletteStatus, Question, SubjectId } from '@/src/types';

interface QuestionPaletteProps {
  readonly allQuestions: readonly Question[];
  readonly subjectQuestions: readonly Question[];
  readonly activeSubject: SubjectId;
  readonly activeSubjectLabel: string;
  readonly currentQuestionId: string;
  readonly statuses: Readonly<Record<string, PaletteStatus>>;
  readonly counts: Readonly<Record<PaletteStatus, number>>;
  readonly statusLabels: Readonly<Record<PaletteStatus, string>>;
  readonly questionNumberPrefix: string;
  readonly title: string;
  readonly subtitle: string;
  readonly onSelectQuestion: (questionId: string) => void;
}

export function QuestionPalette({
  allQuestions,
  subjectQuestions,
  activeSubjectLabel,
  currentQuestionId,
  statuses,
  counts,
  statusLabels,
  questionNumberPrefix,
  title,
  subtitle,
  onSelectQuestion,
}: QuestionPaletteProps) {
  const questionNumberMap = new Map<string, number>();
  allQuestions.forEach((question, index) => {
    questionNumberMap.set(question.id, index + 1);
  });

  return (
    <aside
      aria-label={title}
      className="bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-300 text-slate-900 flex flex-col lg:min-h-0"
    >
      <div className="p-4 border-b border-slate-300 bg-white">
        <ul className="grid grid-cols-2 gap-x-3 gap-y-2.5">
          {EXAM_CONFIG.paletteOrder.map((status) => (
            <li
              key={status}
              className={`flex items-center gap-2 text-xs text-slate-700 leading-tight ${
                status === 'answered_and_marked' ? 'col-span-2' : ''
              }`}
            >
              <PaletteBadge status={status} label={counts[status]} size="sm" />
              <span>{statusLabels[status]}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-blue-800 text-white px-4 py-2 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{activeSubjectLabel}</h2>
        <span className="text-xs text-blue-100 tabular-nums">
          {subjectQuestions.length}
        </span>
      </div>

      <div className="p-4 flex-1 lg:overflow-y-auto space-y-3">
        <p className="text-xs font-semibold text-slate-700">{subtitle}</p>
        <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-4 gap-2.5">
          {subjectQuestions.map((question) => {
            const qNumber = questionNumberMap.get(question.id) ?? 0;
            const status = getQuestionStatus(statuses, question.id);
            const isCurrent = question.id === currentQuestionId;

            return (
              <button
                key={question.id}
                type="button"
                aria-current={isCurrent ? 'true' : undefined}
                aria-label={`${questionNumberPrefix} ${qNumber}, ${statusLabels[status]}`}
                onClick={() => onSelectQuestion(question.id)}
                className={`inline-flex items-center justify-center p-1 rounded-sm transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 min-h-[44px] ${
                  isCurrent ? 'ring-2 ring-blue-700 bg-blue-50' : 'hover:bg-slate-200/70'
                }`}
              >
                <PaletteBadge status={status} label={qNumber} size="md" />
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
