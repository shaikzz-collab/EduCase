import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {fetchUsers, searchUsers} from '../../api/githubApi';
import {saveCachedUsers} from '../../storage/storage';
import {AsyncStatus, User} from '../../types';

// ─────────────────────────────────────────────
//  Slice state
// ─────────────────────────────────────────────

interface UsersState {
  /** Browse-mode user list (cursor-paginated) */
  list: User[];
  /** Search-mode results (page-paginated) */
  searchResults: User[];
  /** Current active search query (empty = browse mode) */
  query: string;
  /** ID of the last user fetched in browse mode (cursor) */
  cursor: number;
  /** Current page in search mode (1-indexed) */
  searchPage: number;
  /** Whether there are more items to load */
  hasMore: boolean;
  /** Loading / error state */
  status: AsyncStatus;
  error: string | null;
}

const initialState: UsersState = {
  list: [],
  searchResults: [],
  query: '',
  cursor: 0,
  searchPage: 1,
  hasMore: true,
  status: 'idle',
  error: null,
};

// ─────────────────────────────────────────────
//  Thunks
// ─────────────────────────────────────────────

/** Load the next page of users in browse mode. */
export const loadMoreUsers = createAsyncThunk(
  'users/loadMore',
  async (_, {getState, rejectWithValue}) => {
    const state = (getState() as {users: UsersState}).users;
    try {
      const users = await fetchUsers(state.cursor);
      return users;
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  },
  {
    // Don't fire if already loading or no more items
    condition: (_, {getState}) => {
      const {users} = getState() as {users: UsersState};
      return users.status !== 'loading' && users.hasMore;
    },
  },
);

/** Search users — resets results on page 1, appends on subsequent pages. */
export const searchUsersThunk = createAsyncThunk(
  'users/search',
  async (
    {query, page}: {query: string; page: number},
    {rejectWithValue},
  ) => {
    try {
      const result = await searchUsers(query, page);
      return {query, page, items: result.items, total: result.total_count};
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  },
);

// ─────────────────────────────────────────────
//  Slice
// ─────────────────────────────────────────────

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    setQuery(state, action: PayloadAction<string>) {
      state.query = action.payload;
    },
    resetSearch(state) {
      state.query = '';
      state.searchResults = [];
      state.searchPage = 1;
    },
    /** Hydrate browse list from AsyncStorage on app start. */
    hydrateUsers(state, action: PayloadAction<User[]>) {
      if (state.list.length === 0 && action.payload.length > 0) {
        state.list = action.payload;
        // Set cursor to the last user's ID so the next fetch continues correctly
        const lastUser = action.payload[action.payload.length - 1];
        state.cursor = lastUser.id;
        state.status = 'succeeded';
      }
    },
  },
  extraReducers: builder => {
    // ── Browse mode ──────────────────────────────
    builder.addCase(loadMoreUsers.pending, state => {
      state.status = 'loading';
      state.error = null;
    });
    builder.addCase(loadMoreUsers.fulfilled, (state, action) => {
      state.status = 'succeeded';
      const newUsers = action.payload;
      if (newUsers.length === 0) {
        state.hasMore = false;
        return;
      }
      // Deduplicate by id
      const existingIds = new Set(state.list.map(u => u.id));
      const unique = newUsers.filter(u => !existingIds.has(u.id));
      state.list.push(...unique);
      state.cursor = newUsers[newUsers.length - 1].id;

      // Persist to storage (fire-and-forget)
      saveCachedUsers(state.list).catch(() => {});
    });
    builder.addCase(loadMoreUsers.rejected, (state, action) => {
      state.status = 'failed';
      state.error = action.payload as string;
    });

    // ── Search mode ──────────────────────────────
    builder.addCase(searchUsersThunk.pending, state => {
      state.status = 'loading';
      state.error = null;
    });
    builder.addCase(searchUsersThunk.fulfilled, (state, action) => {
      state.status = 'succeeded';
      const {page, items} = action.payload;
      if (page === 1) {
        // Fresh search — replace results
        state.searchResults = items;
        state.searchPage = 2;
      } else {
        // Paginate — append
        const existingIds = new Set(state.searchResults.map(u => u.id));
        const unique = items.filter(u => !existingIds.has(u.id));
        state.searchResults.push(...unique);
        state.searchPage = page + 1;
      }
      state.hasMore = items.length === 30;
    });
    builder.addCase(searchUsersThunk.rejected, (state, action) => {
      state.status = 'failed';
      state.error = action.payload as string;
    });
  },
});

export const {setQuery, resetSearch, hydrateUsers} = usersSlice.actions;
export default usersSlice.reducer;
