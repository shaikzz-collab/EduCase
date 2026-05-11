import React, {memo} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {User} from '../types';
import Avatar from './Avatar';

interface UserCardProps {
  user: User;
  onPress: (login: string) => void;
}

import {useAppSelector} from '../store/hooks';

/**
 * A single row in the user browse/search list.
 * Wrapped in React.memo to avoid unnecessary re-renders during FlatList scrolling.
 */
const UserCard = memo<UserCardProps>(({user, onPress}) => {
  const theme = useAppSelector(s => s.settings.theme);
  const isDark = theme === 'dark';

  return (
    <TouchableOpacity
      style={[styles.container, isDark && {backgroundColor: '#1C2128', borderBottomColor: '#30363D'}]}
      onPress={() => onPress(user.login)}
      activeOpacity={0.7}
      accessibilityLabel={`View profile of ${user.login}`}
      accessibilityRole="button">
      <Avatar uri={user.avatar_url} size={52} />
      <View style={styles.content}>
        <Text style={[styles.login, isDark && {color: '#F0F6FC'}]} numberOfLines={1}>
          {user.login}
        </Text>
        {user.score !== undefined && (
          <Text style={[styles.score, isDark && {color: '#8B949E'}]}>
            Score: {user.score.toFixed(2)}
          </Text>
        )}
      </View>
      <View style={styles.chevronContainer}>
        <Text style={[styles.chevron, isDark && {color: '#484F58'}]}>›</Text>
      </View>
    </TouchableOpacity>
  );
});

UserCard.displayName = 'UserCard';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E1E4E8',
  },
  content: {
    flex: 1,
    marginLeft: 12,
  },
  login: {
    fontSize: 16,
    fontWeight: '600',
    color: '#24292E',
  },
  score: {
    marginTop: 2,
    fontSize: 12,
    color: '#586069',
  },
  chevronContainer: {
    paddingLeft: 8,
  },
  chevron: {
    fontSize: 24,
    color: '#C6CBD1',
    fontWeight: '300',
  },
});

export default UserCard;
