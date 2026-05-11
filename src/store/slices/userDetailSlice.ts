import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import {fetchUserDetail, fetchUserRepos} from '../../api/githubApi';
import {AsyncStatus, Repo, UserDetail} from '../../types';

// ─────────────────────────────────────────────
//  State
// ─────────────────────────────────────────────

interface UserDetailState {
  profiles: Record<string, UserDetail>;
  repos: Record<string, Repo[]>;
  /** Per-user loading status */
  profileStatus: Record<string, AsyncStatus>;
  repoStatus: Record<string, AsyncStatus>;
  profileError: Record<string, string>;
  repoError: Record<string, string>;
}

const initialState: UserDetailState = {
  profiles: {},
  repos: {},
  profileStatus: {},
  repoStatus: {},
  profileError: {},
  repoError: {},
};

// ─────────────────────────────────────────────
//  Thunks
// ─────────────────────────────────────────────

export const loadUserDetail = createAsyncThunk(
  'userDetail/loadProfile',
  async (login: string, {rejectWithValue}) => {
    try {
      return await fetchUserDetail(login);
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  },
);

export const loadUserRepos = createAsyncThunk(
  'userDetail/loadRepos',
  async (login: string, {rejectWithValue}) => {
    try {
      const repos = await fetchUserRepos(login);
      return {login, repos};
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  },
);

// ─────────────────────────────────────────────
//  Slice
// ─────────────────────────────────────────────

const userDetailSlice = createSlice({
  name: 'userDetail',
  initialState,
  reducers: {},
  extraReducers: builder => {
    // ── Profile ─────────────────────────────────
    builder.addCase(loadUserDetail.pending, (state, action) => {
      state.profileStatus[action.meta.arg] = 'loading';
      delete state.profileError[action.meta.arg];
    });
    builder.addCase(loadUserDetail.fulfilled, (state, action) => {
      const {login} = action.payload;
      state.profiles[login] = action.payload;
      state.profileStatus[login] = 'succeeded';
    });
    builder.addCase(loadUserDetail.rejected, (state, action) => {
      const login = action.meta.arg;
      state.profileStatus[login] = 'failed';
      state.profileError[login] = action.payload as string;
    });

    // ── Repos ────────────────────────────────────
    builder.addCase(loadUserRepos.pending, (state, action) => {
      state.repoStatus[action.meta.arg] = 'loading';
      delete state.repoError[action.meta.arg];
    });
    builder.addCase(loadUserRepos.fulfilled, (state, action) => {
      const {login, repos} = action.payload;
      state.repos[login] = repos;
      state.repoStatus[login] = 'succeeded';
    });
    builder.addCase(loadUserRepos.rejected, (state, action) => {
      const login = action.meta.arg;
      state.repoStatus[login] = 'failed';
      state.repoError[login] = action.payload as string;
    });
  },
});

export default userDetailSlice.reducer;
