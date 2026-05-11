import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  GITHUB_TOKEN: '@educase/github_token',
  THEME: '@educase/theme',
} as const;

export type Theme = 'light' | 'dark';

interface SettingsState {
  githubToken: string | null;
  theme: Theme;
}

const initialState: SettingsState = {
  githubToken: null,
  theme: 'light',
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    hydrateSettings(state, action: PayloadAction<Partial<SettingsState>>) {
      if (action.payload.githubToken !== undefined) {
        state.githubToken = action.payload.githubToken;
      }
      if (action.payload.theme !== undefined) {
        state.theme = action.payload.theme;
      }
    },
    setGithubToken(state, action: PayloadAction<string | null>) {
      state.githubToken = action.payload;
      AsyncStorage.setItem(
        KEYS.GITHUB_TOKEN,
        action.payload ?? '',
      ).catch(() => {});
    },
    setTheme(state, action: PayloadAction<Theme>) {
      state.theme = action.payload;
      AsyncStorage.setItem(KEYS.THEME, action.payload).catch(() => {});
    },
  },
});

export const {hydrateSettings, setGithubToken, setTheme} = settingsSlice.actions;
export default settingsSlice.reducer;

// ─────────────────────────────────────────────
//  Storage helpers for App.tsx hydration
// ─────────────────────────────────────────────

export async function loadSettings(): Promise<Partial<SettingsState>> {
  const token = await AsyncStorage.getItem(KEYS.GITHUB_TOKEN);
  const theme = await AsyncStorage.getItem(KEYS.THEME);
  return {
    githubToken: token || null,
    theme: (theme as Theme) || 'light',
  };
}
