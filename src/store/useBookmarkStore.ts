import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface BookmarkState {
  bookmarkedIds: string[];
  toggleBookmark: (questionId: string) => void;
  removeBookmark: (questionId: string) => void;
  clearBookmarks: () => void;
}

export const useBookmarkStore = create<BookmarkState>()(
  persist(
    (set) => ({
      bookmarkedIds: [],
      toggleBookmark: (questionId) => {
        set((state) => {
          const exists = state.bookmarkedIds.includes(questionId);
          return {
            bookmarkedIds: exists
              ? state.bookmarkedIds.filter((id) => id !== questionId)
              : [...state.bookmarkedIds, questionId],
          };
        });
      },
      removeBookmark: (questionId) => {
        set((state) => ({
          bookmarkedIds: state.bookmarkedIds.filter((id) => id !== questionId),
        }));
      },
      clearBookmarks: () => {
        set({ bookmarkedIds: [] });
      },
    }),
    {
      name: 'jee-mock-bookmarks',
    },
  ),
);
