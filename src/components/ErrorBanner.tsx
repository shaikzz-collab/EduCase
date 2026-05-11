import React, {memo} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

/**
 * Inline error banner with an optional retry button.
 * Used within screens to surface API / network errors without
 * navigating away from the current state.
 */
const ErrorBanner = memo<ErrorBannerProps>(({message, onRetry}) => (
  <View style={styles.container}>
    <Text style={styles.icon}>⚠️</Text>
    <Text style={styles.message} numberOfLines={3}>
      {message}
    </Text>
    {onRetry && (
      <TouchableOpacity
        onPress={onRetry}
        style={styles.retryButton}
        accessibilityLabel="Retry"
        accessibilityRole="button">
        <Text style={styles.retryText}>Retry</Text>
      </TouchableOpacity>
    )}
  </View>
));

ErrorBanner.displayName = 'ErrorBanner';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    borderLeftWidth: 4,
    borderLeftColor: '#D73A49',
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 6,
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
  },
  message: {
    flex: 1,
    fontSize: 13,
    color: '#5A1E1E',
    lineHeight: 18,
  },
  retryButton: {
    marginLeft: 10,
    backgroundColor: '#D73A49',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});

export default ErrorBanner;
