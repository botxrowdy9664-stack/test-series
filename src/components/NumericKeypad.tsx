import { Delete } from 'lucide-react';
import { applyNumericKey, sanitizeNumericInput } from '@/src/lib/examEngine';
import type { KeypadKey } from '@/src/types';

interface NumericKeypadProps {
  readonly inputId: string;
  readonly value: string;
  readonly darkMode?: boolean;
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
  darkMode = false,
  onChange,
  labels,
}: NumericKeypadProps) {
  const handleKeyPress = (key: KeypadKey): void => {
    onChange(applyNumericKey(value, key));
  };

  const handleInputChange = (raw: string): void => {
    onChange(sanitizeNumericInput(raw));
  };

  return (
    <div className="max-w-xs space-y-3">
      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className={`block text-sm font-semibold ${
            darkMode ? 'text-slate-200' : 'text-slate-800'
          }`}
        >
          {labels.inputLabel}
        </label>
        <input
          id={inputId}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          placeholder={labels.placeholder}
          onChange={(event) => handleInputChange(event.target.value)}
          className={`w-full px-3.5 py-2.5 text-lg font-mono font-semibold border-2 rounded-sm focus-visible:outline-none tabular-nums ${
            darkMode
              ? 'text-slate-100 bg-slate-950 border-slate-600 placeholder:text-slate-500 focus-visible:border-blue-400'
              : 'text-slate-900 bg-white border-slate-400 focus-visible:border-blue-700'
          }`}
        />
      </div>

      <div
        role="group"
        aria-label={labels.keypadLabel}
        className={`p-3 border rounded-sm space-y-2 ${
          darkMode
            ? 'bg-slate-900 border-slate-700'
            : 'bg-slate-100 border-slate-300'
        }`}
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
                className={`h-11 text-base font-semibold font-mono border rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-500 ${
                  darkMode
                    ? 'text-slate-100 bg-slate-800 border-slate-600 hover:bg-blue-900 hover:border-blue-500 active:bg-blue-800'
                    : 'text-slate-900 bg-white border-slate-300 hover:bg-blue-50 hover:border-blue-500 active:bg-blue-100'
                }`}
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
            className={`h-10 inline-flex items-center justify-center gap-1.5 text-xs font-semibold border rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-500 ${
              darkMode
                ? 'text-slate-200 bg-slate-800 border-slate-600 hover:bg-slate-700'
                : 'text-slate-800 bg-white border-slate-300 hover:bg-slate-200'
            }`}
          >
            <Delete className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{labels.backspace}</span>
          </button>
          <button
            type="button"
            onClick={() => handleKeyPress('clear')}
            className={`h-10 text-xs font-semibold border rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-500 ${
              darkMode
                ? 'text-red-300 bg-slate-800 border-slate-600 hover:bg-red-950 hover:border-red-700'
                : 'text-red-700 bg-white border-slate-300 hover:bg-red-50 hover:border-red-300'
            }`}
          >
            {labels.clear}
          </button>
        </div>
      </div>
    </div>
  );
}
