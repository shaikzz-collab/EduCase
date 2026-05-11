import {configureStore} from '@reduxjs/toolkit';
import bookmarksReducer from './slices/bookmarksSlice';
import repoDetailReducer from './slices/repoDetailSlice';
import repoSearchReducer from './slices/repoSearchSlice';
import settingsReducer from './slices/settingsSlice';
import userDetailReducer from './slices/userDetailSlice';
import usersReducer from './slices/usersSlice';

export const store = configureStore({
  reducer: {
    users: usersReducer,
    userDetail: userDetailReducer,
    bookmarks: bookmarksReducer,
    repoSearch: repoSearchReducer,
    repoDetail: repoDetailReducer,
    settings: settingsReducer,
  },
});

// Inferred types for use throughout the app
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
