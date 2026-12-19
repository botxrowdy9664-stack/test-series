import assert from 'node:assert/strict';
import test from 'node:test';
import {
  EXAM_CONFIG,
  getTotalConfiguredMarks,
  getTotalConfiguredQuestions,
} from '../config/exam';
import {
  formatMarkingScheme,
  resolveLocalizedText,
  TRANSLATIONS,
} from './i18n';

function collectKeys(obj: object, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object') {
      keys.push(...collectKeys(value as object, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

test('English and Hindi translation dictionaries have identical keys', () => {
  const enKeys = collectKeys(TRANSLATIONS.en);
  const hiKeys = collectKeys(TRANSLATIONS.hi);
  assert.deepEqual(enKeys, hiKeys);
});

test('EXAM_CONFIG totals match subject breakdown and marking scheme', () => {
  assert.equal(getTotalConfiguredQuestions(EXAM_CONFIG), EXAM_CONFIG.totalQuestions);
  assert.equal(getTotalConfiguredMarks(EXAM_CONFIG), EXAM_CONFIG.totalMarks);
});

test('formatMarkingScheme formats positive and negative marks cleanly', () => {
  assert.equal(formatMarkingScheme(4, -1), '+4 / -1');
  assert.equal(formatMarkingScheme(0, 0), '0 / 0');
});

test('resolveLocalizedText returns Hindi when present and safely falls back to English when missing or blank', () => {
  assert.deepEqual(
    resolveLocalizedText({ en: 'Force', hi: 'बल' }, 'hi'),
    { text: 'बल', usedFallback: false },
  );
  assert.deepEqual(
    resolveLocalizedText({ en: 'Force' }, 'hi'),
    { text: 'Force', usedFallback: true },
  );
  assert.deepEqual(
    resolveLocalizedText({ en: 'Force', hi: '   ' }, 'hi'),
    { text: 'Force', usedFallback: true },
  );
  assert.deepEqual(
    resolveLocalizedText({ en: 'Force', hi: 'बल' }, 'en'),
    { text: 'Force', usedFallback: false },
  );
  assert.deepEqual(
    resolveLocalizedText(undefined, 'hi'),
    { text: '', usedFallback: false },
  );
});
