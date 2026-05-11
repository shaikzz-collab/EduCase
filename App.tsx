/**
 * EduCase — GitHub Users Explorer
 *
 * Root component responsibilities:
 *  1. Provide the Redux store to the entire component tree.
 *  2. Hydrate persisted state (bookmarks, cached users, settings) from
 *     AsyncStorage before rendering — preventing a flash of empty state.
 *  3. Mount the navigation container.
 */

import React, {useEffect, useState} from 'react';
import {ActivityIndicator, StyleSheet, View} from 'react-native';
import {Provider} from 'react-redux';
import {store} from './src/store/store';
import {hydrateBookmarks} from './src/store/slices/bookmarksSlice';
import {hydrateUsers} from './src/store/slices/usersSlice';
import {hydrateSettings, loadSettings} from './src/store/slices/settingsSlice';
import {loadBookmarks, loadCachedUsers} from './src/storage/storage';
import AppNavigator from './src/navigation/AppNavigator';

/**
 * Loads all persisted data from AsyncStorage and dispatches hydration actions
 * before the UI renders. Uses Promise.all to run all reads in parallel.
 */
async function hydrateStore(): Promise<void> {
  const [bookmarks, cachedUsersResult, settings] = await Promise.all([
    loadBookmarks(),
    loadCachedUsers(),
    loadSettings(),
  ]);

  if (bookmarks.length > 0) {
    store.dispatch(hydrateBookmarks(bookmarks));
  }
  if (cachedUsersResult.users.length > 0) {
    store.dispatch(hydrateUsers(cachedUsersResult.users));
  }
  store.dispatch(hydrateSettings(settings));
}

// ─────────────────────────────────────────────
//  Inner component (rendered after hydration)
// ─────────────────────────────────────────────

const HydratedApp: React.FC = () => {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    hydrateStore()
      .catch(() => {
        // Non-fatal: app works fine without cached data
      })
      .finally(() => {
        setHydrated(true);
      });
  }, []);

  if (!hydrated) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color="#0366D6" />
      </View>
    );
  }

  return <AppNavigator />;
};

// ─────────────────────────────────────────────
//  Root export
// ─────────────────────────────────────────────

const App: React.FC = () => (
  <Provider store={store}>
    <HydratedApp />
  </Provider>
);

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F6F8FA',
  },
});

export default App;
