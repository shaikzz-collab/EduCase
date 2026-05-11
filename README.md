# EduCase — GitHub Users Explorer

A production-quality React Native (CLI + TypeScript) application that demonstrates clean architecture, Redux-driven state management, local persistence, infinite scrolling, debounced search, and real-world app lifecycle handling.

---

## 📱 App Functionality

| Screen | Description |
|---|---|
| **Browse (Home)** | Infinite-scroll list of GitHub users loaded from the GitHub public API. Pull-to-refresh, debounced search, error handling. |
| **User Detail** | Full profile (avatar, bio, location, stats) + public repositories sorted by stars. Bookmark any user with the header button. |
| **Bookmarks** | Persisted list of saved users. Swipe left to remove a bookmark. Data survives app kills. |

---

## ⚙️ How to Run

### Prerequisites
- Node.js ≥ 18
- JDK 17
- Android Studio with an emulator (API 33+) **or** a physical Android device
- React Native environment set up: https://reactnative.dev/docs/environment-setup

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/EduCase.git
cd EduCase

# 2. Install JS dependencies
npm install

# 3. Android: install native dependencies and run
npx react-native run-android

# 4. iOS (macOS only):
cd ios && pod install && cd ..
npx react-native run-ios
```

> **Note**: The app uses the GitHub public API (60 req/hour unauthenticated). To raise limits, add a `GITHUB_TOKEN` variable to `src/api/githubApi.ts`.

---

## 🏗 Key Technical Decisions

### State Management — Redux Toolkit
Redux Toolkit was chosen over vanilla Redux to reduce boilerplate. Each domain (users list, user detail cache, bookmarks) lives in its own slice, making state changes predictable and easy to trace. `createAsyncThunk` handles loading/error lifecycle automatically with standardized `pending / fulfilled / rejected` action types.

### Dual Pagination Strategy
- **Browse mode**: GitHub's `/users` endpoint uses **cursor-based** pagination (the `since` ID of the last fetched user). This is efficient and avoids duplicate entries.
- **Search mode**: GitHub's `/search/users` endpoint uses standard **page-based** pagination. The two modes coexist in the same slice with separate state fields.

### Debounced Search — Zero Dependencies
The `useDebounce` hook uses `useRef` + `setTimeout` internally — no lodash or other libraries. It also uses a `callbackRef` pattern to avoid stale closure bugs while keeping the debounced function reference stable (safe to pass to `useCallback`).

### AsyncStorage Persistence — Manual Hydration
Rather than using `redux-persist`, persistence is implemented manually:
1. Bookmarks are written to AsyncStorage on every toggle.
2. The browse list is cached after every successful page load.
3. On startup, `App.tsx` runs `hydrateStore()` using `Promise.all` before rendering any UI — preventing a flash of empty state.

This approach makes the persistence logic explicit and testable, without adding a dependency that abstracts away what's happening.

### App Lifecycle — AppState API
`useAppLifecycle` wraps `AppState.addEventListener` in a reusable hook. HomeScreen uses it to detect foreground transitions and refresh user data if the cache is older than 5 minutes (configurable via `CACHE_TTL_MS`).

### FlatList Performance
The user list uses the following FlatList props for smooth 60fps scrolling on large datasets:
- `windowSize={10}` — keeps 10 screen-heights of items mounted
- `maxToRenderPerBatch={15}` — renders 15 items per JS frame
- `removeClippedSubviews={true}` — unmounts off-screen items from the native layer
- `initialNumToRender={15}` — avoids blank frames on first paint
- `React.memo` on every list item — prevents row re-renders during scroll

### No Third-Party UI Libraries
All components (Avatar, SearchBar, UserCard, RepoCard, ErrorBanner, LoadingFooter) are built from core React Native primitives. The swipe-to-delete in BookmarksScreen uses `PanResponder` + `Animated.Value` — no gesture handler library required.

---

## 🔭 Improvements With More Time

1. **Unit Tests**: Add Jest tests for Redux slices (thunks + reducers) and hook logic. The architecture is designed to be testable — slices are pure functions and thunks accept injectable API clients.
2. **GitHub Token via `.env`**: Integrate `react-native-config` to read `GITHUB_TOKEN` from `.env`, enabling authenticated API calls with higher rate limits.
3. **Network status detection**: Use `@react-native-community/netinfo` to show an offline banner and skip API calls when there's no connection.
4. **Skeleton loaders**: Replace the `ActivityIndicator` initial loading state with placeholder skeleton rows for a more polished feel.
5. **Repository links**: Use `Linking.openURL` to open repository pages in the system browser from the RepoCard.
6. **Error retry with exponential backoff**: For transient network errors, retry failed requests automatically with a jittered backoff strategy.
7. **Deep linking**: Configure React Navigation's deep link support so users can share GitHub profile links that open directly in the app.

---

## 📁 Project Structure

```
src/
├── api/
│   └── githubApi.ts         # Typed fetch wrappers for GitHub REST API
├── components/
│   ├── Avatar.tsx           # Circular image with error fallback
│   ├── ErrorBanner.tsx      # Inline error display with retry
│   ├── LoadingFooter.tsx    # Infinite scroll spinner
│   ├── RepoCard.tsx         # Repository row (stars, forks, language)
│   ├── SearchBar.tsx        # Controlled input with clear button
│   └── UserCard.tsx         # Memoized list row
├── hooks/
│   ├── useAppLifecycle.ts   # AppState foreground/background callbacks
│   └── useDebounce.ts       # 300ms debounce (no lodash)
├── navigation/
│   └── AppNavigator.tsx     # Bottom tabs + native stack
├── screens/
│   ├── BookmarksScreen.tsx  # Saved users, swipe-to-delete
│   ├── HomeScreen.tsx       # Browse + search + infinite scroll
│   └── UserDetailScreen.tsx # Profile, stats, repos, bookmark
├── storage/
│   └── storage.ts           # AsyncStorage helpers
├── store/
│   ├── hooks.ts             # Typed useAppDispatch / useAppSelector
│   ├── store.ts             # configureStore
│   └── slices/
│       ├── bookmarksSlice.ts
│       ├── userDetailSlice.ts
│       └── usersSlice.ts
└── types/
    └── index.ts             # Shared TypeScript interfaces
```
