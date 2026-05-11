import React, {useCallback, useRef} from 'react';
import {
  Animated,
  FlatList,
  ListRenderItem,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {removeBookmark} from '../store/slices/bookmarksSlice';
import type {RootStackParamList, UserDetail} from '../types';
import Avatar from '../components/Avatar';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

// ─────────────────────────────────────────────
//  Swipeable bookmark row using PanResponder
// ─────────────────────────────────────────────

interface BookmarkRowProps {
  user: UserDetail;
  onRemove: (login: string) => void;
  onPress: (login: string) => void;
}

const DELETE_THRESHOLD = -80;

const BookmarkRow: React.FC<BookmarkRowProps> = ({user, onRemove, onPress}) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const swipeActive = useRef(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dx) > 5 && Math.abs(gestureState.dy) < 10,
      onPanResponderGrant: () => {
        swipeActive.current = false;
      },
      onPanResponderMove: (_, gestureState) => {
        // Only allow swiping left
        if (gestureState.dx < 0) {
          translateX.setValue(Math.max(gestureState.dx, DELETE_THRESHOLD));
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < DELETE_THRESHOLD / 2) {
          // Snap to reveal delete button
          Animated.spring(translateX, {
            toValue: DELETE_THRESHOLD,
            useNativeDriver: true,
          }).start();
          swipeActive.current = true;
        } else {
          // Snap back
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
          swipeActive.current = false;
        }
      },
    }),
  ).current;

  const handlePress = useCallback(() => {
    if (swipeActive.current) {
      // Close swipe first
      Animated.spring(translateX, {
        toValue: 0,
        useNativeDriver: true,
      }).start(() => {
        swipeActive.current = false;
      });
    } else {
      onPress(user.login);
    }
  }, [onPress, translateX, user.login]);

  return (
    <View style={styles.rowWrapper}>
      {/* Delete button revealed underneath */}
      <TouchableOpacity
        style={styles.deleteAction}
        onPress={() => onRemove(user.login)}
        accessibilityLabel={`Remove ${user.login} from bookmarks`}
        accessibilityRole="button">
        <Text style={styles.deleteIcon}>🗑️</Text>
        <Text style={styles.deleteText}>Remove</Text>
      </TouchableOpacity>

      {/* Main row — slides left on swipe */}
      <Animated.View
        style={[styles.row, {transform: [{translateX}]}]}
        {...panResponder.panHandlers}>
        <TouchableOpacity
          style={styles.rowInner}
          onPress={handlePress}
          activeOpacity={0.7}
          accessibilityLabel={`View bookmarked user ${user.login}`}
          accessibilityRole="button">
          <Avatar uri={user.avatar_url} size={52} />
          <View style={styles.rowContent}>
            <Text style={styles.name} numberOfLines={1}>
              {user.name ?? user.login}
            </Text>
            <Text style={styles.login} numberOfLines={1}>
              @{user.login}
            </Text>
            {user.bio ? (
              <Text style={styles.bio} numberOfLines={1}>
                {user.bio}
              </Text>
            ) : null}
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

// ─────────────────────────────────────────────
//  BookmarksScreen
// ─────────────────────────────────────────────

const BookmarksScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const dispatch = useAppDispatch();
  const bookmarks = useAppSelector(state => state.bookmarks.items);

  const handleRemove = useCallback(
    (login: string) => {
      dispatch(removeBookmark(login));
    },
    [dispatch],
  );

  const handlePress = useCallback(
    (login: string) => {
      navigation.navigate('UserDetail', {login});
    },
    [navigation],
  );

  const renderItem: ListRenderItem<UserDetail> = useCallback(
    ({item}) => (
      <BookmarkRow
        user={item}
        onRemove={handleRemove}
        onPress={handlePress}
      />
    ),
    [handleRemove, handlePress],
  );

  const keyExtractor = useCallback((item: UserDetail) => String(item.id), []);

  if (bookmarks.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyIcon}>🔖</Text>
        <Text style={styles.emptyTitle}>No bookmarks yet</Text>
        <Text style={styles.emptySubtitle}>
          Open a user profile and tap the tag icon to save them here.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={bookmarks}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        windowSize={8}
        removeClippedSubviews={true}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F8FA',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    backgroundColor: '#F6F8FA',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#24292E',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#586069',
    textAlign: 'center',
    lineHeight: 20,
  },
  rowWrapper: {
    backgroundColor: '#D73A49', // Delete background always visible
  },
  row: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E1E4E8',
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  rowContent: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#24292E',
  },
  login: {
    fontSize: 13,
    color: '#586069',
    marginTop: 1,
  },
  bio: {
    fontSize: 12,
    color: '#8A949E',
    marginTop: 2,
  },
  chevron: {
    fontSize: 24,
    color: '#C6CBD1',
    fontWeight: '300',
    paddingLeft: 8,
  },
  deleteAction: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 80,
    backgroundColor: '#D73A49',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteIcon: {
    fontSize: 18,
  },
  deleteText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
});

export default BookmarksScreen;
