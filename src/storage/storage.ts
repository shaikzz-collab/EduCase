import AsyncStorage from '@react-native-async-storage/async-storage';
import {User, UserDetail} from '../types';

const KEYS = {
  BOOKMARKS: '@educase/bookmarks',
  CACHED_USERS: '@educase/cached_users',
  CACHED_USERS_TIMESTAMP: '@educase/cached_users_ts',
} as const;

// ─────────────────────────────────────────────
//  Bookmarks
// ─────────────────────────────────────────────

export async function saveBookmarks(bookmarks: UserDetail[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.BOOKMARKS, JSON.stringify(bookmarks));
}

export async function loadBookmarks(): Promise<UserDetail[]> {
  const raw = await AsyncStorage.getItem(KEYS.BOOKMARKS);
  if (!raw) {
    return [];
  }
  try {
    return JSON.parse(raw) as UserDetail[];
  } catch {
    return [];
  }
}

// ─────────────────────────────────────────────
//  Cached user list (for offline-first display)
// ─────────────────────────────────────────────

/** Save the current browse list and its timestamp to disk. */
export async function saveCachedUsers(users: User[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.CACHED_USERS, JSON.stringify(users));
  await AsyncStorage.setItem(KEYS.CACHED_USERS_TIMESTAMP, Date.now().toString());
}

export interface CachedUsersResult {
  users: User[];
  /** Unix timestamp (ms) when this cache was saved */
  timestamp: number;
}

/** Load the cached user list. Returns empty array if nothing is stored. */
export async function loadCachedUsers(): Promise<CachedUsersResult> {
  const raw = await AsyncStorage.getItem(KEYS.CACHED_USERS);
  const ts = await AsyncStorage.getItem(KEYS.CACHED_USERS_TIMESTAMP);

  if (!raw) {
    return {users: [], timestamp: 0};
  }
  try {
    return {
      users: JSON.parse(raw) as User[],
      timestamp: ts ? parseInt(ts, 10) : 0,
    };
  } catch {
    return {users: [], timestamp: 0};
  }
}

/** Maximum age (ms) before cached data is considered stale (5 minutes). */
export const CACHE_TTL_MS = 5 * 60 * 1000;
