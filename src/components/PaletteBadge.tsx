import { Check } from 'lucide-react';
import type { PaletteStatus } from '@/src/types';

interface PaletteBadgeProps {
  readonly status: PaletteStatus;
  readonly label: string | number;
  readonly size?: 'sm' | 'md';
}

export function PaletteBadge({
  status,
  label,
  size = 'md',
}: PaletteBadgeProps) {
  const dimensionClass = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-9 h-9 text-sm';

  if (status === 'not_visited') {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center shrink-0 font-semibold tabular-nums rounded-sm border border-slate-300 bg-slate-200 text-slate-800 ${dimensionClass}`}
      >
        {label}
      </span>
    );
  }

  if (status === 'not_answered') {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center shrink-0 font-semibold tabular-nums bg-red-600 text-white [clip-path:polygon(0_0,100%_0,100%_74%,80%_100%,20%_100%,0_74%)] ${dimensionClass}`}
      >
        {label}
      </span>
    );
  }

  if (status === 'answered') {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center shrink-0 font-semibold tabular-nums bg-emerald-600 text-white [clip-path:polygon(20%_0,80%_0,100%_26%,100%_100%,0_100%,0_26%)] ${dimensionClass}`}
      >
        {label}
      </span>
    );
  }

  if (status === 'marked_for_review') {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center shrink-0 font-semibold tabular-nums rounded-full bg-purple-700 text-white ${dimensionClass}`}
      >
        {label}
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex items-center justify-center shrink-0 font-semibold tabular-nums rounded-full bg-purple-700 text-white ${dimensionClass}`}
    >
      {label}
      <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border border-white flex items-center justify-center">
        <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
      </span>
    </span>
  );
}
