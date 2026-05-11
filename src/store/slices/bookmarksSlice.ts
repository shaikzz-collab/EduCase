import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {saveBookmarks} from '../../storage/storage';
import {UserDetail} from '../../types';

// ─────────────────────────────────────────────
//  State
// ─────────────────────────────────────────────

interface BookmarksState {
  items: UserDetail[];
}

const initialState: BookmarksState = {
  items: [],
};

// ─────────────────────────────────────────────
//  Slice
// ─────────────────────────────────────────────

const bookmarksSlice = createSlice({
  name: 'bookmarks',
  initialState,
  reducers: {
    /** Hydrate bookmarks from AsyncStorage on app start. */
    hydrateBookmarks(state, action: PayloadAction<UserDetail[]>) {
      state.items = action.payload;
    },
    /** Toggle bookmark: add if not present, remove if already saved. */
    toggleBookmark(state, action: PayloadAction<UserDetail>) {
      const index = state.items.findIndex(
        u => u.login === action.payload.login,
      );
      if (index === -1) {
        state.items.push(action.payload);
      } else {
        state.items.splice(index, 1);
      }
      // Persist after every change (fire-and-forget)
      saveBookmarks(state.items).catch(() => {});
    },
    /** Remove a bookmark by login. */
    removeBookmark(state, action: PayloadAction<string>) {
      state.items = state.items.filter(u => u.login !== action.payload);
      saveBookmarks(state.items).catch(() => {});
    },
  },
});

export const {hydrateBookmarks, toggleBookmark, removeBookmark} =
  bookmarksSlice.actions;
export default bookmarksSlice.reducer;
