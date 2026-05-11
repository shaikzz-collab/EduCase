import React, {useCallback, useRef, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {
  searchUsersThunk,
  setQuery,
  resetSearch,
} from '../store/slices/usersSlice';
import {
  searchReposThunk,
  setRepoQuery,
  resetRepoSearch,
} from '../store/slices/repoSearchSlice';
import type {Repo, RootStackParamList, User} from '../types';
import SearchBar from '../components/SearchBar';
import UserCard from '../components/UserCard';
import RepoCard from '../components/RepoCard';
import LoadingFooter from '../components/LoadingFooter';
import ErrorBanner from '../components/ErrorBanner';
import {useDebounce} from '../hooks/useDebounce';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;
type SearchTab = 'users' | 'repos';

// ─────────────────────────────────────────────
//  Tab bar
// ─────────────────────────────────────────────

const TabBar = ({
  active,
  onChange,
}: {
  active: SearchTab;
  onChange: (t: SearchTab) => void;
}) => (
  <View style={styles.tabBar}>
    {(['users', 'repos'] as SearchTab[]).map(tab => (
      <TouchableOpacity
        key={tab}
        style={[styles.tab, active === tab && styles.tabActive]}
        onPress={() => onChange(tab)}
        accessibilityRole="tab"
        accessibilityState={{selected: active === tab}}>
        <Text
          style={[
            styles.tabLabel,
            active === tab && styles.tabLabelActive,
          ]}>
          {tab === 'users' ? '👥 Users' : '📦 Repositories'}
        </Text>
      </TouchableOpacity>
    ))}
  </View>
);

// ─────────────────────────────────────────────
//  SearchScreen
// ─────────────────────────────────────────────

const SearchScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const dispatch = useAppDispatch();

  const [activeTab, setActiveTab] = useState<SearchTab>('users');
  const [inputValue, setInputValue] = useState('');

  const userResults = useAppSelector(s => s.users.searchResults);
  const userStatus = useAppSelector(s => s.users.status);
  const userError = useAppSelector(s => s.users.error);
  const userHasMore = useAppSelector(s => s.users.hasMore);
  const userPage = useAppSelector(s => s.users.searchPage);

  const repoResults = useAppSelector(s => s.repoSearch.results);
  const repoStatus = useAppSelector(s => s.repoSearch.status);
  const repoError = useAppSelector(s => s.repoSearch.error);
  const repoHasMore = useAppSelector(s => s.repoSearch.hasMore);
  const repoPage = useAppSelector(s => s.repoSearch.page);

  const currentQuery = useRef('');

  const executeSearch = useCallback(
    (q: string) => {
      const trimmed = q.trim();
      if (!trimmed) {
        return;
      }
      currentQuery.current = trimmed;
      dispatch(setQuery(trimmed));
      dispatch(searchUsersThunk({query: trimmed, page: 1}));
      dispatch(setRepoQuery(trimmed));
      dispatch(searchReposThunk({query: trimmed, page: 1}));
    },
    [dispatch],
  );

  const debouncedSearch = useDebounce(executeSearch, 300);

  const handleInputChange = useCallback(
    (text: string) => {
      setInputValue(text);
      if (text.trim().length === 0) {
        dispatch(resetSearch());
        dispatch(resetRepoSearch());
        currentQuery.current = '';
      } else {
        debouncedSearch(text);
      }
    },
    [dispatch, debouncedSearch],
  );

  const handleClear = useCallback(() => {
    setInputValue('');
    dispatch(resetSearch());
    dispatch(resetRepoSearch());
    currentQuery.current = '';
  }, [dispatch]);

  const handleEndReached = useCallback(() => {
    const q = currentQuery.current;
    if (!q) {
      return;
    }
    if (activeTab === 'users' && userStatus !== 'loading' && userHasMore) {
      dispatch(searchUsersThunk({query: q, page: userPage}));
    } else if (
      activeTab === 'repos' &&
      repoStatus !== 'loading' &&
      repoHasMore
    ) {
      dispatch(searchReposThunk({query: q, page: repoPage}));
    }
  }, [
    activeTab,
    dispatch,
    userStatus,
    userHasMore,
    userPage,
    repoStatus,
    repoHasMore,
    repoPage,
  ]);

  const handleUserPress = useCallback(
    (login: string) => navigation.navigate('UserDetail', {login}),
    [navigation],
  );

  const handleRepoPress = useCallback(
    (repo: Repo) => {
      navigation.navigate('RepoDetail', {
        owner: repo.full_name.split('/')[0],
        repoName: repo.name,
        fullName: repo.full_name,
      });
    },
    [navigation],
  );

  const renderUser: ListRenderItem<User> = useCallback(
    ({item}) => <UserCard user={item} onPress={handleUserPress} />,
    [handleUserPress],
  );

  const renderRepo: ListRenderItem<Repo> = useCallback(
    ({item}) => (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => handleRepoPress(item)}>
        <RepoCard repo={item} />
      </TouchableOpacity>
    ),
    [handleRepoPress],
  );

  const isLoading =
    (activeTab === 'users' ? userStatus : repoStatus) === 'loading';
  const error = activeTab === 'users' ? userError : repoError;
  const data: User[] | Repo[] =
    activeTab === 'users' ? userResults : repoResults;
  const hasQuery = inputValue.trim().length > 0;

  const renderFooter = useCallback(
    () => (isLoading && data.length > 0 ? <LoadingFooter /> : null),
    [isLoading, data.length],
  );

  const renderEmpty = useCallback(() => {
    if (isLoading && data.length === 0) {
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#0366D6" />
        </View>
      );
    }
    if (hasQuery) {
      return (
        <View style={styles.centered}>
          <Text style={styles.emptyIcon}>
            {activeTab === 'users' ? '👥' : '📦'}
          </Text>
          <Text style={styles.emptyText}>
            No {activeTab === 'users' ? 'users' : 'repositories'} found
          </Text>
        </View>
      );
    }
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyIcon}>🔍</Text>
        <Text style={styles.emptyText}>
          Search GitHub users and repositories
        </Text>
      </View>
    );
  }, [isLoading, data.length, hasQuery, activeTab]);

  return (
    <View style={styles.container}>
      <SearchBar
        value={inputValue}
        onChangeText={handleInputChange}
        onClear={handleClear}
        placeholder="Search users or repositories…"
      />

      <TabBar active={activeTab} onChange={setActiveTab} />

      {error != null && <ErrorBanner message={error} />}

      <FlatList
        key={activeTab}
        data={data}
        keyExtractor={item => String(item.id)}
        renderItem={
          activeTab === 'users'
            ? (renderUser as ListRenderItem<User | Repo>)
            : (renderRepo as ListRenderItem<User | Repo>)
        }
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.3}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        windowSize={10}
        maxToRenderPerBatch={15}
        removeClippedSubviews={true}
        contentContainerStyle={data.length === 0 ? styles.flex : undefined}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F6F8FA'},
  flex: {flex: 1},
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E1E4E8',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {borderBottomColor: '#0366D6'},
  tabLabel: {fontSize: 14, fontWeight: '500', color: '#586069'},
  tabLabelActive: {color: '#0366D6', fontWeight: '700'},
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  emptyIcon: {fontSize: 40, marginBottom: 12},
  emptyText: {
    fontSize: 15,
    color: '#586069',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
});

export default SearchScreen;
