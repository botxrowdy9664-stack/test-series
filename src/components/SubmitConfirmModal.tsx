import { useEffect } from 'react';
import { PaletteBadge } from '@/src/components/PaletteBadge';
import { EXAM_CONFIG } from '@/src/config/exam';
import type { PaletteStatus } from '@/src/types';

interface SubmitConfirmModalProps {
  readonly open: boolean;
  readonly counts: Readonly<Record<PaletteStatus, number>>;
  readonly statusLabels: Readonly<Record<PaletteStatus, string>>;
  readonly title: string;
  readonly confirmQuestion: string;
  readonly cancelLabel: string;
  readonly confirmLabel: string;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

export function SubmitConfirmModal({
  open,
  counts,
  statusLabels,
  title,
  confirmQuestion,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: SubmitConfirmModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-300 rounded-sm shadow-lg overflow-hidden">
        <div className="bg-blue-900 text-white px-5 py-3.5">
          <h2 id="submit-modal-title" className="text-base font-semibold">
            {title}
          </h2>
        </div>

        <div className="p-5 space-y-5">
          <ul className="divide-y divide-slate-200 border border-slate-200 rounded-sm">
            {EXAM_CONFIG.paletteOrder.map((status) => (
              <li
                key={status}
                className="px-4 py-2.5 flex items-center justify-between gap-3 text-sm"
              >
                <span className="flex items-center gap-3 text-slate-800">
                  <PaletteBadge
                    status={status}
                    label={counts[status]}
                    size="sm"
                  />
                  <span>{statusLabels[status]}</span>
                </span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {counts[status]}
                </span>
              </li>
            ))}
          </ul>

          <p className="text-sm text-slate-700 leading-relaxed">
            {confirmQuestion}
          </p>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-sm hover:bg-slate-100 transition-colors min-h-[42px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="px-5 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-sm transition-colors min-h-[42px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
