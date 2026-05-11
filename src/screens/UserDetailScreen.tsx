import React, {useCallback, useEffect, useLayoutEffect} from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {loadUserDetail, loadUserRepos} from '../store/slices/userDetailSlice';
import {toggleBookmark} from '../store/slices/bookmarksSlice';
import type {Repo, RootStackParamList} from '../types';
import Avatar from '../components/Avatar';
import ErrorBanner from '../components/ErrorBanner';
import RepoCard from '../components/RepoCard';

type Props = NativeStackScreenProps<RootStackParamList, 'UserDetail'>;

const UserDetailScreen: React.FC<Props> = ({route, navigation}) => {
  const {login} = route.params;
  const dispatch = useAppDispatch();

  const profile = useAppSelector(state => state.userDetail.profiles[login]);
  const repos = useAppSelector(state => state.userDetail.repos[login]);
  const profileStatus = useAppSelector(
    state => state.userDetail.profileStatus[login] ?? 'idle',
  );
  const repoStatus = useAppSelector(
    state => state.userDetail.repoStatus[login] ?? 'idle',
  );
  const profileError = useAppSelector(
    state => state.userDetail.profileError[login],
  );
  const isBookmarked = useAppSelector(state =>
    state.bookmarks.items.some(u => u.login === login),
  );

  // ── Fetch data ────────────────────────────────────────────────────────────
  useEffect(() => {
    dispatch(loadUserDetail(login));
    dispatch(loadUserRepos(login));
  }, [dispatch, login]);

  // ── Header bookmark button ────────────────────────────────────────────────
  const handleToggleBookmark = useCallback(() => {
    if (profile) {
      dispatch(toggleBookmark(profile));
    }
  }, [dispatch, profile]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={handleToggleBookmark}
          style={styles.bookmarkBtn}
          accessibilityLabel={
            isBookmarked ? 'Remove bookmark' : 'Add bookmark'
          }
          accessibilityRole="button">
          <Text style={styles.bookmarkIcon}>
            {isBookmarked ? '🔖' : '🏷️'}
          </Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, handleToggleBookmark, isBookmarked]);

  // ── Repo list renderer ────────────────────────────────────────────────────
  const handleRepoPress = useCallback(
    (repo: Repo) => {
      navigation.navigate('RepoDetail', {
        owner: login,
        repoName: repo.name,
        fullName: repo.full_name,
      });
    },
    [navigation, login],
  );

  const renderRepo: ListRenderItem<Repo> = useCallback(
    ({item}) => (
      <TouchableOpacity activeOpacity={0.8} onPress={() => handleRepoPress(item)}>
        <RepoCard repo={item} />
      </TouchableOpacity>
    ),
    [handleRepoPress],
  );


  const repoKeyExtractor = useCallback((item: Repo) => String(item.id), []);

  // ── Loading state (no cached profile yet) ─────────────────────────────────
  if (!profile && profileStatus === 'loading') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0366D6" />
      </View>
    );
  }

  if (!profile && profileStatus === 'failed') {
    return (
      <View style={styles.centered}>
        <ErrorBanner
          message={profileError ?? 'Failed to load profile.'}
          onRetry={() => dispatch(loadUserDetail(login))}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View style={styles.header}>
        {profile ? (
          <>
            <Avatar uri={profile.avatar_url} size={90} style={styles.avatar} />
            <Text style={styles.name}>{profile.name ?? profile.login}</Text>
            <Text style={styles.login}>@{profile.login}</Text>
            {profile.bio && (
              <Text style={styles.bio}>{profile.bio}</Text>
            )}
            {profile.location && (
              <Text style={styles.meta}>📍 {profile.location}</Text>
            )}
            {profile.company && (
              <Text style={styles.meta}>🏢 {profile.company}</Text>
            )}
            {profile.blog ? (
              <Text style={styles.meta} numberOfLines={1}>
                🔗 {profile.blog}
              </Text>
            ) : null}

            {/* Stats row */}
            <View style={styles.statsRow}>
              <StatPill label="Followers" value={profile.followers} />
              <StatPill label="Following" value={profile.following} />
              <StatPill label="Repos" value={profile.public_repos} />
              <StatPill label="Gists" value={profile.public_gists} />
            </View>
          </>
        ) : (
          // Show login while profile loads in background
          <Text style={styles.login}>@{login}</Text>
        )}
      </View>

      {/* Repos section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Public Repositories
          {repos ? ` (${repos.length})` : ''}
        </Text>

        {repoStatus === 'loading' && !repos && (
          <ActivityIndicator
            size="small"
            color="#0366D6"
            style={styles.repoLoader}
          />
        )}
        {repoStatus === 'failed' && (
          <ErrorBanner
            message="Failed to load repositories."
            onRetry={() => dispatch(loadUserRepos(login))}
          />
        )}
        {repos && repos.length === 0 && (
          <Text style={styles.emptyText}>No public repositories.</Text>
        )}
        {repos && (
          <FlatList
            data={repos}
            keyExtractor={repoKeyExtractor}
            renderItem={renderRepo}
            scrollEnabled={false} // Parent ScrollView handles scrolling
            removeClippedSubviews={false}
          />
        )}
      </View>
    </ScrollView>
  );
};

// ─────────────────────────────────────────────
//  Sub-component
// ─────────────────────────────────────────────

const StatPill = ({label, value}: {label: string; value: number}) => (
  <View style={styles.pill}>
    <Text style={styles.pillValue}>{value.toLocaleString()}</Text>
    <Text style={styles.pillLabel}>{label}</Text>
  </View>
);

// ─────────────────────────────────────────────
//  Styles
// ─────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F8FA',
  },
  content: {
    paddingBottom: 32,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingTop: 28,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E1E4E8',
    marginBottom: 12,
  },
  avatar: {
    marginBottom: 12,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#24292E',
    marginBottom: 2,
  },
  login: {
    fontSize: 16,
    color: '#586069',
    marginBottom: 8,
  },
  bio: {
    fontSize: 14,
    color: '#444D56',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 6,
  },
  meta: {
    fontSize: 13,
    color: '#586069',
    marginTop: 3,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  pill: {
    alignItems: 'center',
    backgroundColor: '#F6F8FA',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E1E4E8',
    paddingVertical: 8,
    paddingHorizontal: 14,
    minWidth: 70,
  },
  pillValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#24292E',
  },
  pillLabel: {
    fontSize: 11,
    color: '#586069',
    marginTop: 2,
  },
  section: {
    paddingTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#24292E',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  repoLoader: {
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#586069',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  bookmarkBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  bookmarkIcon: {
    fontSize: 22,
  },
});

export default UserDetailScreen;
