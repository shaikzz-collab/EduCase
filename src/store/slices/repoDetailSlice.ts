import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import {
  fetchRepoContributors,
  fetchRepoDetail,
  fetchRepoLanguages,
} from '../../api/githubApi';
import {AsyncStatus, Contributor, RepoDetail} from '../../types';

interface RepoDetailState {
  details: Record<string, RepoDetail>;
  languages: Record<string, Record<string, number>>;
  contributors: Record<string, Contributor[]>;
  detailStatus: Record<string, AsyncStatus>;
  langStatus: Record<string, AsyncStatus>;
  contribStatus: Record<string, AsyncStatus>;
  detailError: Record<string, string>;
}

const initialState: RepoDetailState = {
  details: {},
  languages: {},
  contributors: {},
  detailStatus: {},
  langStatus: {},
  contribStatus: {},
  detailError: {},
};

/** Key format: "owner/repoName" */
const key = (owner: string, repoName: string) => `${owner}/${repoName}`;

export const loadRepoDetail = createAsyncThunk(
  'repoDetail/loadDetail',
  async (
    {owner, repoName}: {owner: string; repoName: string},
    {rejectWithValue},
  ) => {
    try {
      const detail = await fetchRepoDetail(owner, repoName);
      return {key: key(owner, repoName), detail};
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  },
);

export const loadRepoLanguages = createAsyncThunk(
  'repoDetail/loadLanguages',
  async (
    {owner, repoName}: {owner: string; repoName: string},
    {rejectWithValue},
  ) => {
    try {
      const languages = await fetchRepoLanguages(owner, repoName);
      return {key: key(owner, repoName), languages};
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  },
);

export const loadRepoContributors = createAsyncThunk(
  'repoDetail/loadContributors',
  async (
    {owner, repoName}: {owner: string; repoName: string},
    {rejectWithValue},
  ) => {
    try {
      const contributors = await fetchRepoContributors(owner, repoName);
      return {key: key(owner, repoName), contributors};
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  },
);

const repoDetailSlice = createSlice({
  name: 'repoDetail',
  initialState,
  reducers: {},
  extraReducers: builder => {
    // ── Detail ────────────────────────────────────
    builder.addCase(loadRepoDetail.pending, (state, action) => {
      state.detailStatus[key(action.meta.arg.owner, action.meta.arg.repoName)] = 'loading';
    });
    builder.addCase(loadRepoDetail.fulfilled, (state, action) => {
      state.details[action.payload.key] = action.payload.detail;
      state.detailStatus[action.payload.key] = 'succeeded';
    });
    builder.addCase(loadRepoDetail.rejected, (state, action) => {
      const k = key(action.meta.arg.owner, action.meta.arg.repoName);
      state.detailStatus[k] = 'failed';
      state.detailError[k] = action.payload as string;
    });

    // ── Languages ─────────────────────────────────
    builder.addCase(loadRepoLanguages.pending, (state, action) => {
      state.langStatus[key(action.meta.arg.owner, action.meta.arg.repoName)] = 'loading';
    });
    builder.addCase(loadRepoLanguages.fulfilled, (state, action) => {
      state.languages[action.payload.key] = action.payload.languages;
      state.langStatus[action.payload.key] = 'succeeded';
    });
    builder.addCase(loadRepoLanguages.rejected, (state, action) => {
      state.langStatus[key(action.meta.arg.owner, action.meta.arg.repoName)] = 'failed';
    });

    // ── Contributors ──────────────────────────────
    builder.addCase(loadRepoContributors.pending, (state, action) => {
      state.contribStatus[key(action.meta.arg.owner, action.meta.arg.repoName)] = 'loading';
    });
    builder.addCase(loadRepoContributors.fulfilled, (state, action) => {
      state.contributors[action.payload.key] = action.payload.contributors;
      state.contribStatus[action.payload.key] = 'succeeded';
    });
    builder.addCase(loadRepoContributors.rejected, (state, action) => {
      state.contribStatus[key(action.meta.arg.owner, action.meta.arg.repoName)] = 'failed';
    });
  },
});

export default repoDetailSlice.reducer;
