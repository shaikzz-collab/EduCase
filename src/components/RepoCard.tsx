import React, {memo} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {Repo} from '../types';

interface RepoCardProps {
  repo: Repo;
  onPress?: (htmlUrl: string) => void;
}

/** Language color map for the most common languages. */
const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178C6',
  JavaScript: '#F1E05A',
  Python: '#3572A5',
  Java: '#B07219',
  Kotlin: '#A97BFF',
  Swift: '#F05138',
  Go: '#00ADD8',
  Rust: '#DEA584',
  'C++': '#F34B7D',
  C: '#555555',
  Ruby: '#CC342D',
  PHP: '#4F5D95',
  HTML: '#E34C26',
  CSS: '#563D7C',
  Shell: '#89E051',
};

/**
 * A card displaying repository name, description, language, stars and forks.
 * Memoized to prevent re-renders when parent scrolls.
 */
const RepoCard = memo<RepoCardProps>(({repo}) => {
  const langColor = repo.language
    ? LANG_COLORS[repo.language] ?? '#8A949E'
    : null;

  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.7}
      accessibilityLabel={`Repository ${repo.name}`}
      accessibilityRole="link">
      <Text style={styles.name} numberOfLines={1}>
        {repo.name}
      </Text>
      {repo.description ? (
        <Text style={styles.description} numberOfLines={2}>
          {repo.description}
        </Text>
      ) : null}
      <View style={styles.footer}>
        {repo.language && (
          <View style={styles.langRow}>
            <View style={[styles.langDot, {backgroundColor: langColor!}]} />
            <Text style={styles.langText}>{repo.language}</Text>
          </View>
        )}
        <View style={styles.stat}>
          <Text style={styles.statIcon}>⭐</Text>
          <Text style={styles.statText}>
            {repo.stargazers_count.toLocaleString()}
          </Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statIcon}>🍴</Text>
          <Text style={styles.statText}>
            {repo.forks_count.toLocaleString()}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

RepoCard.displayName = 'RepoCard';

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E1E4E8',
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 10,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0366D6',
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: '#586069',
    lineHeight: 18,
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  langDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 4,
  },
  langText: {
    fontSize: 12,
    color: '#586069',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 12,
    marginRight: 3,
  },
  statText: {
    fontSize: 12,
    color: '#586069',
  },
});

export default RepoCard;
