import React, {useCallback, useEffect} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Linking,
  ListRenderItem,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {
  loadRepoContributors,
  loadRepoDetail,
  loadRepoLanguages,
} from '../store/slices/repoDetailSlice';
import type {Contributor, RootStackParamList} from '../types';
import Avatar from '../components/Avatar';
import ErrorBanner from '../components/ErrorBanner';

type Props = NativeStackScreenProps<RootStackParamList, 'RepoDetail'>;

// ─────────────────────────────────────────────
//  Language bar component
// ─────────────────────────────────────────────

const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178C6', JavaScript: '#F1E05A', Python: '#3572A5',
  Java: '#B07219', Kotlin: '#A97BFF', Swift: '#F05138',
  Go: '#00ADD8', Rust: '#DEA584', 'C++': '#F34B7D', C: '#555555',
  Ruby: '#CC342D', PHP: '#4F5D95', HTML: '#E34C26', CSS: '#563D7C',
  Shell: '#89E051',
};

const LanguageBar = ({languages}: {languages: Record<string, number>}) => {
  const entries = Object.entries(languages);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  if (total === 0) {return null;}
  return (
    <View>
      <View style={styles.langBar}>
        {entries.map(([lang, bytes]) => (
          <View
            key={lang}
            style={[
              styles.langSegment,
              {
                flex: bytes / total,
                backgroundColor: LANG_COLORS[lang] ?? '#8A949E',
              },
            ]}
          />
        ))}
      </View>
      <View style={styles.langLegend}>
        {entries.slice(0, 6).map(([lang, bytes]) => (
          <View key={lang} style={styles.legendItem}>
            <View
              style={[
                styles.legendDot,
                {backgroundColor: LANG_COLORS[lang] ?? '#8A949E'},
              ]}
            />
            <Text style={styles.legendLabel}>{lang}</Text>
            <Text style={styles.legendPct}>
              {((bytes / total) * 100).toFixed(1)}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// ─────────────────────────────────────────────
//  Contributor row
// ─────────────────────────────────────────────

const ContributorRow = ({
  item,
  onPress,
}: {
  item: Contributor;
  onPress: (login: string) => void;
}) => (
  <TouchableOpacity
    style={styles.contribRow}
    onPress={() => onPress(item.login)}
    activeOpacity={0.7}
    accessibilityLabel={`${item.login}, ${item.contributions} contributions`}
    accessibilityRole="button">
    <Avatar uri={item.avatar_url} size={36} />
    <Text style={styles.contribLogin} numberOfLines={1}>
      {item.login}
    </Text>
    <Text style={styles.contribCount}>
      {item.contributions.toLocaleString()} commits
    </Text>
  </TouchableOpacity>
);

// ─────────────────────────────────────────────
//  StatBadge helper
// ─────────────────────────────────────────────

const StatBadge = ({icon, value, label}: {icon: string; value: number | string; label: string}) => (
  <View style={styles.statBadge}>
    <Text style={styles.statIcon}>{icon}</Text>
    <Text style={styles.statValue}>{typeof value === 'number' ? value.toLocaleString() : value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

// ─────────────────────────────────────────────
//  Screen
// ─────────────────────────────────────────────

const RepoDetailScreen: React.FC<Props> = ({route, navigation}) => {
  const {owner, repoName, fullName} = route.params;
  const repoKey = `${owner}/${repoName}`;
  const dispatch = useAppDispatch();

  const detail = useAppSelector(s => s.repoDetail.details[repoKey]);
  const languages = useAppSelector(s => s.repoDetail.languages[repoKey]);
  const contributors = useAppSelector(s => s.repoDetail.contributors[repoKey]);
  const detailStatus = useAppSelector(s => s.repoDetail.detailStatus[repoKey] ?? 'idle');
  const detailError = useAppSelector(s => s.repoDetail.detailError[repoKey]);

  useEffect(() => {
    dispatch(loadRepoDetail({owner, repoName}));
    dispatch(loadRepoLanguages({owner, repoName}));
    dispatch(loadRepoContributors({owner, repoName}));
  }, [dispatch, owner, repoName]);

  const handleOpenUrl = useCallback(() => {
    if (detail?.html_url) {
      Linking.openURL(detail.html_url);
    }
  }, [detail]);

  const handleContribPress = useCallback(
    (login: string) => {
      navigation.navigate('UserDetail', {login});
    },
    [navigation],
  );

  const renderContrib: ListRenderItem<Contributor> = useCallback(
    ({item}) => <ContributorRow item={item} onPress={handleContribPress} />,
    [handleContribPress],
  );

  if (!detail && detailStatus === 'loading') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0366D6" />
      </View>
    );
  }

  if (!detail && detailStatus === 'failed') {
    return (
      <View style={styles.centered}>
        <ErrorBanner
          message={detailError ?? 'Failed to load repository.'}
          onRetry={() => dispatch(loadRepoDetail({owner, repoName}))}
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.fullName}>{fullName}</Text>
        {detail?.description ? (
          <Text style={styles.description}>{detail.description}</Text>
        ) : null}
        {detail?.homepage ? (
          <TouchableOpacity onPress={() => Linking.openURL(detail.homepage!)}>
            <Text style={styles.homepage} numberOfLines={1}>
              🔗 {detail.homepage}
            </Text>
          </TouchableOpacity>
        ) : null}

        {/* Stats */}
        {detail && (
          <View style={styles.statsRow}>
            <StatBadge icon="⭐" value={detail.stargazers_count} label="Stars" />
            <StatBadge icon="🍴" value={detail.forks_count} label="Forks" />
            <StatBadge icon="⚠️" value={detail.open_issues_count} label="Issues" />
            <StatBadge icon="👁️" value={detail.watchers_count} label="Watchers" />
          </View>
        )}

        {/* Meta row */}
        {detail && (
          <View style={styles.metaRow}>
            {detail.license && (
              <Text style={styles.metaChip}>⚖️ {detail.license.name}</Text>
            )}
            <Text style={styles.metaChip}>
              🌿 {detail?.default_branch ?? 'main'}
            </Text>
            {detail.topics?.slice(0, 4).map(t => (
              <Text key={t} style={styles.topicChip}>{t}</Text>
            ))}
          </View>
        )}

        {/* Open in browser */}
        <TouchableOpacity style={styles.openBtn} onPress={handleOpenUrl}>
          <Text style={styles.openBtnText}>Open on GitHub ↗</Text>
        </TouchableOpacity>
      </View>

      {/* Language breakdown */}
      {languages && Object.keys(languages).length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Languages</Text>
          <LanguageBar languages={languages} />
        </View>
      )}

      {/* Contributors */}
      {contributors && contributors.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Top Contributors ({contributors.length})
          </Text>
          <FlatList
            data={contributors}
            keyExtractor={c => String(c.id)}
            renderItem={renderContrib}
            scrollEnabled={false}
          />
        </View>
      )}

      <View style={styles.bottomPad} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F6F8FA'},
  centered: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E1E4E8',
    marginBottom: 12,
  },
  fullName: {fontSize: 18, fontWeight: '700', color: '#0366D6', marginBottom: 8},
  description: {fontSize: 14, color: '#444D56', lineHeight: 20, marginBottom: 6},
  homepage: {fontSize: 13, color: '#0366D6', marginBottom: 8},
  statsRow: {flexDirection: 'row', gap: 10, marginTop: 14, flexWrap: 'wrap'},
  statBadge: {
    alignItems: 'center',
    backgroundColor: '#F6F8FA',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E1E4E8',
    paddingVertical: 8,
    paddingHorizontal: 12,
    minWidth: 70,
  },
  statIcon: {fontSize: 16, marginBottom: 2},
  statValue: {fontSize: 15, fontWeight: '700', color: '#24292E'},
  statLabel: {fontSize: 10, color: '#586069', marginTop: 1},
  metaRow: {flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12},
  metaChip: {
    fontSize: 12, color: '#586069',
    backgroundColor: '#F1F8FF',
    borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3,
  },
  topicChip: {
    fontSize: 12, color: '#0366D6',
    backgroundColor: '#DBE9FF',
    borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3,
  },
  openBtn: {
    marginTop: 14,
    backgroundColor: '#0366D6',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  openBtnText: {color: '#FFFFFF', fontWeight: '600', fontSize: 14},
  section: {backgroundColor: '#FFFFFF', marginBottom: 12, padding: 16},
  sectionTitle: {fontSize: 15, fontWeight: '600', color: '#24292E', marginBottom: 12},
  langBar: {
    flexDirection: 'row',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#E1E4E8',
    marginBottom: 10,
  },
  langSegment: {height: 8},
  langLegend: {flexDirection: 'row', flexWrap: 'wrap', gap: 10},
  legendItem: {flexDirection: 'row', alignItems: 'center'},
  legendDot: {width: 10, height: 10, borderRadius: 5, marginRight: 4},
  legendLabel: {fontSize: 12, color: '#24292E', marginRight: 2},
  legendPct: {fontSize: 12, color: '#586069'},
  contribRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E1E4E8',
  },
  contribLogin: {flex: 1, marginLeft: 10, fontSize: 14, fontWeight: '500', color: '#24292E'},
  contribCount: {fontSize: 12, color: '#586069'},
  bottomPad: {height: 32},
});

export default RepoDetailScreen;
