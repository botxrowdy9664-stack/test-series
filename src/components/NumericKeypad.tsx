import { Delete } from 'lucide-react';
import { applyNumericKey } from '@/src/lib/examEngine';
import type { KeypadKey } from '@/src/types';

interface NumericKeypadProps {
  readonly inputId: string;
  readonly value: string;
  readonly onChange: (nextValue: string) => void;
  readonly labels: {
    readonly inputLabel: string;
    readonly placeholder: string;
    readonly keypadLabel: string;
    readonly backspace: string;
    readonly clear: string;
    readonly minus: string;
    readonly decimal: string;
  };
}

const DIGIT_ROWS: readonly (readonly KeypadKey[])[] = [
  ['7', '8', '9'],
  ['4', '5', '6'],
  ['1', '2', '3'],
  ['-', '0', '.'],
];

export function NumericKeypad({
  inputId,
  value,
  onChange,
  labels,
}: NumericKeypadProps) {
  const handleKeyPress = (key: KeypadKey): void => {
    onChange(applyNumericKey(value, key));
  };

  return (
    <div className="max-w-xs space-y-3">
      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className="block text-sm font-semibold text-slate-800"
        >
          {labels.inputLabel}
        </label>
        <input
          id={inputId}
          type="text"
          readOnly
          inputMode="none"
          autoComplete="off"
          value={value}
          placeholder={labels.placeholder}
          onKeyDown={(event) => event.preventDefault()}
          onPaste={(event) => event.preventDefault()}
          onDrop={(event) => event.preventDefault()}
          className="w-full px-3.5 py-2.5 text-lg font-mono font-semibold text-slate-900 bg-white border-2 border-slate-400 rounded-sm cursor-default select-none focus-visible:outline-none focus-visible:border-blue-700 tabular-nums"
        />
      </div>

      <div
        role="group"
        aria-label={labels.keypadLabel}
        className="p-3 bg-slate-100 border border-slate-300 rounded-sm space-y-2"
      >
        <div className="grid grid-cols-3 gap-2">
          {DIGIT_ROWS.flat().map((key) => {
            const ariaLabel =
              key === '-'
                ? labels.minus
                : key === '.'
                  ? labels.decimal
                  : key;
            return (
              <button
                key={key}
                type="button"
                aria-label={ariaLabel}
                onClick={() => handleKeyPress(key)}
                className="h-11 text-base font-semibold font-mono text-slate-900 bg-white border border-slate-300 rounded-sm hover:bg-blue-50 hover:border-blue-500 active:bg-blue-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
              >
                {key}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => handleKeyPress('backspace')}
            className="h-10 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-sm hover:bg-slate-200 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
          >
            <Delete className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{labels.backspace}</span>
          </button>
          <button
            type="button"
            onClick={() => handleKeyPress('clear')}
            className="h-10 text-xs font-semibold text-red-700 bg-white border border-slate-300 rounded-sm hover:bg-red-50 hover:border-red-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
          >
            {labels.clear}
          </button>
        </div>
      </div>
    </div>
  );
}
