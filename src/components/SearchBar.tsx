import React, {memo, useCallback, useRef} from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onClear: () => void;
  placeholder?: string;
}

/**
 * Controlled search bar with an inline clear button.
 * Built entirely from core React Native components.
 */
const SearchBar = memo<SearchBarProps>(
  ({value, onChangeText, onClear, placeholder = 'Search GitHub users…'}) => {
    const inputRef = useRef<TextInput>(null);

    const handleClear = useCallback(() => {
      onClear();
      inputRef.current?.focus();
    }, [onClear]);

    return (
      <View style={styles.container}>
        <View style={styles.searchIcon}>
          <Text style={styles.searchIconText}>🔍</Text>
        </View>
        <TextInput
          ref={inputRef}
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#8A949E"
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="never" // We render our own clear button
          accessibilityLabel="Search input"
        />
        {value.length > 0 && (
          <TouchableOpacity
            onPress={handleClear}
            style={styles.clearButton}
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
            accessibilityLabel="Clear search"
            accessibilityRole="button">
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  },
);

SearchBar.displayName = 'SearchBar';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F6F8FA',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E1E4E8',
    marginHorizontal: 16,
    marginVertical: 10,
    paddingHorizontal: 10,
    height: 44,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchIconText: {
    fontSize: 14,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#24292E',
    padding: 0, // Remove Android default padding
  },
  clearButton: {
    padding: 4,
    marginLeft: 4,
  },
  clearText: {
    fontSize: 14,
    color: '#8A949E',
    fontWeight: '600',
  },
});

export default SearchBar;
