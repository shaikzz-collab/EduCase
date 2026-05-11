import React, {useCallback, useEffect, useRef} from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {
  loadMoreUsers,
  resetSearch,
  searchUsersThunk,
  setQuery,
} from '../store/slices/usersSlice';
import {User} from '../types';
import ErrorBanner from '../components/ErrorBanner';
import LoadingFooter from '../components/LoadingFooter';
import SearchBar from '../components/SearchBar';
import UserCard from '../components/UserCard';
import {useDebounce} from '../hooks/useDebounce';
import {useAppLifecycle} from '../hooks/useAppLifecycle';
import {CACHE_TTL_MS} from '../storage/storage';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const HomeScreen: React.FC<Props> = ({navigation}) => {
  const dispatch = useAppDispatch();
  const theme = useAppSelector(s => s.settings.theme);
  const isDark = theme === 'dark';
  
  const {list, searchResults, query, status, error, cursor, searchPage, hasMore} =
    useAppSelector(state => state.users);

  const lastFetchTime = useRef<number>(0);
  const isSearchMode = query.trim().length > 0;
  const data: User[] = isSearchMode ? searchResults : list;

  // ── Initial load ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (list.length === 0) {
      dispatch(loadMoreUsers());
    }
    lastFetchTime.current = Date.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── App lifecycle: refresh stale data on foreground ──────────────────────
  const handleForeground = useCallback(() => {
    const now = Date.now();
    if (
      !isSearchMode &&
      now - lastFetchTime.current > CACHE_TTL_MS
    ) {
      lastFetchTime.current = now;
      dispatch(loadMoreUsers());
    }
  }, [dispatch, isSearchMode]);

  useAppLifecycle(handleForeground);

  // ── Search (debounced) ───────────────────────────────────────────────────
  const executeSearch = useCallback(
    (q: string) => {
      if (q.trim().length > 0) {
        dispatch(searchUsersThunk({query: q.trim(), page: 1}));
      }
    },
    [dispatch],
  );

  const debouncedSearch = useDebounce(executeSearch, 300);

  const handleQueryChange = useCallback(
    (text: string) => {
      dispatch(setQuery(text));
      if (text.trim().length === 0) {
        dispatch(resetSearch());
      } else {
        debouncedSearch(text);
      }
    },
    [dispatch, debouncedSearch],
  );

  const handleClearSearch = useCallback(() => {
    dispatch(resetSearch());
  }, [dispatch]);

  // ── Pagination ───────────────────────────────────────────────────────────
  const handleEndReached = useCallback(() => {
    if (status === 'loading' || !hasMore) {
      return;
    }
    if (isSearchMode) {
      dispatch(searchUsersThunk({query: query.trim(), page: searchPage}));
    } else {
      dispatch(loadMoreUsers());
    }
  }, [status, hasMore, isSearchMode, dispatch, query, searchPage]);

  // ── Pull-to-refresh ──────────────────────────────────────────────────────
  const handleRefresh = useCallback(() => {
    if (isSearchMode) {
      dispatch(searchUsersThunk({query: query.trim(), page: 1}));
    } else {
      dispatch(loadMoreUsers());
    }
  }, [dispatch, isSearchMode, query]);

  // ── Navigation ───────────────────────────────────────────────────────────
  const handleUserPress = useCallback(
    (login: string) => {
      navigation.navigate('UserDetail', {login});
    },
    [navigation],
  );

  // ── Render helpers ───────────────────────────────────────────────────────
  const renderItem: ListRenderItem<User> = useCallback(
    ({item}) => <UserCard user={item} onPress={handleUserPress} />,
    [handleUserPress],
  );

  const keyExtractor = useCallback((item: User) => String(item.id), []);

  const renderFooter = useCallback(() => {
    if (!hasMore) {
      return null;
    }
    if (status === 'loading' && data.length > 0) {
      return <LoadingFooter />;
    }
    return null;
  }, [status, hasMore, data.length]);

  const renderEmpty = useCallback(() => {
    if (status === 'loading') {
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={isDark ? '#539BF5' : '#0366D6'} />
        </View>
      );
    }
    if (isSearchMode) {
      return (
        <View style={styles.centered}>
          <Text style={[styles.emptyText, isDark && {color: '#8B949E'}]}>No users found for "{query}"</Text>
        </View>
      );
    }
    return null;
  }, [status, isSearchMode, query, isDark]);

  return (
    <View style={[styles.container, isDark && {backgroundColor: '#0D1117'}]}>
      <SearchBar
        value={query}
        onChangeText={handleQueryChange}
        onClear={handleClearSearch}
      />

      {status === 'failed' && error && (
        <ErrorBanner message={error} onRetry={handleRefresh} />
      )}

      <FlatList
        data={data}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.3}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={status === 'loading' && data.length === 0}
            onRefresh={handleRefresh}
            tintColor={isDark ? '#539BF5' : '#0366D6'}
          />
        }
        // ── Performance optimizations ─────────────────
        windowSize={10}
        maxToRenderPerBatch={15}
        initialNumToRender={15}
        removeClippedSubviews={true}
        contentContainerStyle={data.length === 0 ? styles.flex : undefined}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F8FA',
  },
  flex: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 15,
    color: '#586069',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
});

export default HomeScreen;
