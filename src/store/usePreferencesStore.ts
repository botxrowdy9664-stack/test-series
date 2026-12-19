import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FontSizeLevel } from '@/src/types';

const FONT_SIZE_ORDER: readonly FontSizeLevel[] = ['sm', 'md', 'lg'];

interface PreferencesState {
  examDarkMode: boolean;
  examFontSize: FontSizeLevel;
  toggleExamDarkMode: () => void;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      examDarkMode: false,
      examFontSize: 'md',
      toggleExamDarkMode: () => {
        set((state) => ({ examDarkMode: !state.examDarkMode }));
      },
      increaseFontSize: () => {
        set((state) => {
          const idx = FONT_SIZE_ORDER.indexOf(state.examFontSize);
          const next = FONT_SIZE_ORDER[Math.min(FONT_SIZE_ORDER.length - 1, idx + 1)];
          return { examFontSize: next };
        });
      },
      decreaseFontSize: () => {
        set((state) => {
          const idx = FONT_SIZE_ORDER.indexOf(state.examFontSize);
          const next = FONT_SIZE_ORDER[Math.max(0, idx - 1)];
          return { examFontSize: next };
        });
      },
    }),
    {
      name: 'jee-mock-preferences',
    },
  ),
);
