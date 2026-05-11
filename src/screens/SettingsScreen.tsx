import React, {useCallback, useState} from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {setGithubToken, setTheme} from '../store/slices/settingsSlice';
import {hydrateUsers} from '../store/slices/usersSlice';

const APP_VERSION = '1.0.0';

const SettingsScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const {githubToken, theme} = useAppSelector(s => s.settings);
  const [tokenInput, setTokenInput] = useState(githubToken ?? '');

  const isDark = theme === 'dark';

  const handleSaveToken = useCallback(() => {
    const trimmed = tokenInput.trim();
    dispatch(setGithubToken(trimmed || null));
    Alert.alert(
      'Token Saved',
      trimmed
        ? 'GitHub token saved. Rate limit raised to 5,000 req/hour.'
        : 'Token cleared. Using unauthenticated API (60 req/hour).',
    );
  }, [dispatch, tokenInput]);

  const handleThemeToggle = useCallback(() => {
    dispatch(setTheme(isDark ? 'light' : 'dark'));
  }, [dispatch, isDark]);

  const handleClearCache = useCallback(() => {
    Alert.alert(
      'Clear Cache',
      'This will remove cached user list data. Bookmarks are NOT affected.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await Promise.all([
              AsyncStorage.removeItem('@educase/cached_users'),
              AsyncStorage.removeItem('@educase/cached_users_ts'),
            ]);
            dispatch(hydrateUsers([]));
            Alert.alert('Done', 'Cache cleared.');
          },
        },
      ],
    );
  }, [dispatch]);

  return (
    <ScrollView style={[styles.container, isDark && {backgroundColor: '#0D1117'}]} contentContainerStyle={styles.content}>
      {/* GitHub Token */}
      <View style={[styles.section, isDark && {backgroundColor: '#1C2128', borderColor: '#30363D'}]}>
        <Text style={[styles.sectionTitle, isDark && {color: '#8B949E'}]}>GitHub API Token</Text>
        <Text style={[styles.hint, isDark && {color: '#8B949E'}]}>
          Optional personal access token to raise the rate limit from 60 to
          5,000 requests per hour. Generate one at github.com/settings/tokens.
        </Text>
        <TextInput
          style={[styles.tokenInput, isDark && {backgroundColor: '#0D1117', borderColor: '#30363D', color: '#F0F6FC'}]}
          value={tokenInput}
          onChangeText={setTokenInput}
          placeholder="ghp_xxxxxxxxxxxx"
          placeholderTextColor={isDark ? '#484F58' : '#8A949E'}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry={true}
          accessibilityLabel="GitHub personal access token input"
        />
        <TouchableOpacity
          style={[styles.saveBtn, isDark && {backgroundColor: '#1F6FEB'}]}
          onPress={handleSaveToken}
          accessibilityLabel="Save token"
          accessibilityRole="button">
          <Text style={styles.saveBtnText}>Save Token</Text>
        </TouchableOpacity>
        {githubToken && (
          <View style={[styles.tokenActive, isDark && {backgroundColor: '#16311C'}]}>
            <Text style={[styles.tokenActiveText, isDark && {color: '#3FB950'}]}>✅ Token active</Text>
          </View>
        )}
      </View>

      {/* Theme */}
      <View style={[styles.section, isDark && {backgroundColor: '#1C2128', borderColor: '#30363D'}]}>
        <Text style={[styles.sectionTitle, isDark && {color: '#8B949E'}]}>Appearance</Text>
        <View style={[styles.row, isDark && {borderBottomColor: '#30363D'}]}>
          <View>
            <Text style={[styles.rowLabel, isDark && {color: '#F0F6FC'}]}>Dark Mode</Text>
            <Text style={[styles.rowSub, isDark && {color: '#8B949E'}]}>
              {isDark ? 'Currently: Dark' : 'Currently: Light'}
            </Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={handleThemeToggle}
            trackColor={{false: '#E1E4E8', true: '#1F6FEB'}}
            thumbColor="#FFFFFF"
            accessibilityLabel="Toggle dark mode"
          />
        </View>
      </View>

      {/* Cache */}
      <View style={[styles.section, isDark && {backgroundColor: '#1C2128', borderColor: '#30363D'}]}>
        <Text style={[styles.sectionTitle, isDark && {color: '#8B949E'}]}>Data & Cache</Text>
        <TouchableOpacity
          style={[styles.dangerBtn, isDark && {borderColor: '#F85149'}]}
          onPress={handleClearCache}
          accessibilityLabel="Clear cache"
          accessibilityRole="button">
          <Text style={[styles.dangerBtnText, isDark && {color: '#F85149'}]}>🗑️  Clear User Cache</Text>
        </TouchableOpacity>
        <Text style={[styles.hint, isDark && {color: '#8B949E'}]}>
          Removes locally cached user list. Bookmarks are stored separately
          and will not be affected.
        </Text>
      </View>

      {/* About */}
      <View style={[styles.section, isDark && {backgroundColor: '#1C2128', borderColor: '#30363D'}]}>
        <Text style={[styles.sectionTitle, isDark && {color: '#8B949E'}]}>About</Text>
        <View style={[styles.row, isDark && {borderBottomColor: '#30363D'}]}>
          <Text style={[styles.rowLabel, isDark && {color: '#F0F6FC'}]}>App Version</Text>
          <Text style={[styles.rowSub, isDark && {color: '#8B949E'}]}>{APP_VERSION}</Text>
        </View>
        <View style={[styles.row, isDark && {borderBottomColor: '#30363D'}]}>
          <Text style={[styles.rowLabel, isDark && {color: '#F0F6FC'}]}>API</Text>
          <Text style={[styles.rowSub, isDark && {color: '#8B949E'}]}>GitHub REST API v3</Text>
        </View>
        <View style={[styles.row, isDark && {borderBottomColor: '#00000000'}]}>
          <Text style={[styles.rowLabel, isDark && {color: '#F0F6FC'}]}>Framework</Text>
          <Text style={[styles.rowSub, isDark && {color: '#8B949E'}]}>React Native 0.85 + TypeScript</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F6F8FA'},
  content: {paddingBottom: 40},
  section: {
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#E1E4E8',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#586069',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  hint: {fontSize: 13, color: '#586069', lineHeight: 18, marginBottom: 10},
  tokenInput: {
    borderWidth: 1,
    borderColor: '#E1E4E8',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#24292E',
    backgroundColor: '#F6F8FA',
    marginBottom: 10,
  },
  saveBtn: {
    backgroundColor: '#0366D6',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveBtnText: {color: '#FFFFFF', fontWeight: '600', fontSize: 14},
  tokenActive: {
    marginTop: 8,
    backgroundColor: '#DCFFE4',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  tokenActiveText: {color: '#22863A', fontSize: 13, fontWeight: '600'},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E1E4E8',
  },
  rowLabel: {fontSize: 15, color: '#24292E'},
  rowSub: {fontSize: 13, color: '#586069'},
  dangerBtn: {
    borderWidth: 1,
    borderColor: '#D73A49',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  dangerBtnText: {color: '#D73A49', fontWeight: '600', fontSize: 14},
});

export default SettingsScreen;
