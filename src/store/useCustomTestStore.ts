import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MockTest } from '@/src/types';

interface CustomTestState {
  customTests: Record<string, MockTest>;
  saveCustomTest: (test: MockTest) => void;
  getCustomTest: (testId: string) => MockTest | null;
}

export const useCustomTestStore = create<CustomTestState>()(
  persist(
    (set, get) => ({
      customTests: {},
      saveCustomTest: (test) => {
        set((state) => ({
          customTests: {
            ...state.customTests,
            [test.id]: test,
          },
        }));
      },
      getCustomTest: (testId) => get().customTests[testId] ?? null,
    }),
    {
      name: 'jee-mock-custom-tests',
    },
  ),
);
