import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {searchRepos} from '../../api/githubApi';
import {AsyncStatus, Repo} from '../../types';

interface RepoSearchState {
  results: Repo[];
  query: string;
  page: number;
  hasMore: boolean;
  status: AsyncStatus;
  error: string | null;
}

const initialState: RepoSearchState = {
  results: [],
  query: '',
  page: 1,
  hasMore: true,
  status: 'idle',
  error: null,
};

export const searchReposThunk = createAsyncThunk(
  'repoSearch/search',
  async (
    {query, page}: {query: string; page: number},
    {rejectWithValue},
  ) => {
    try {
      const result = await searchRepos(query, page);
      return {query, page, items: result.items};
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  },
);

const repoSearchSlice = createSlice({
  name: 'repoSearch',
  initialState,
  reducers: {
    setRepoQuery(state, action: PayloadAction<string>) {
      state.query = action.payload;
    },
    resetRepoSearch(state) {
      state.results = [];
      state.query = '';
      state.page = 1;
      state.hasMore = true;
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder.addCase(searchReposThunk.pending, state => {
      state.status = 'loading';
      state.error = null;
    });
    builder.addCase(searchReposThunk.fulfilled, (state, action) => {
      state.status = 'succeeded';
      const {page, items} = action.payload;
      if (page === 1) {
        state.results = items;
        state.page = 2;
      } else {
        const existingIds = new Set(state.results.map(r => r.id));
        state.results.push(...items.filter(r => !existingIds.has(r.id)));
        state.page = page + 1;
      }
      state.hasMore = items.length === 30;
    });
    builder.addCase(searchReposThunk.rejected, (state, action) => {
      state.status = 'failed';
      state.error = action.payload as string;
    });
  },
});

export const {setRepoQuery, resetRepoSearch} = repoSearchSlice.actions;
export default repoSearchSlice.reducer;
