import React, {memo} from 'react';
import {ActivityIndicator, StyleSheet, View} from 'react-native';

/**
 * Spinning indicator shown at the bottom of a FlatList during
 * infinite-scroll pagination loading.
 */
const LoadingFooter = memo(() => (
  <View style={styles.container}>
    <ActivityIndicator size="small" color="#0366D6" />
  </View>
));

LoadingFooter.displayName = 'LoadingFooter';

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default LoadingFooter;
