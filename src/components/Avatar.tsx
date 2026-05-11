import React, {memo, useState} from 'react';
import {
  Image,
  ImageStyle,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

interface AvatarProps {
  uri: string;
  size?: number;
  style?: ViewStyle;
}

/**
 * Displays a circular avatar image with a fallback placeholder while loading.
 * Uses React Native's built-in Image component — no third-party libraries.
 */
const Avatar = memo<AvatarProps>(({uri, size = 48, style}) => {
  const [hasError, setHasError] = useState(false);

  const containerStyle: ViewStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: '#E1E4E8',
    overflow: 'hidden',
  };

  const imageStyle: ImageStyle = {
    width: size,
    height: size,
  };

  if (hasError) {
    return (
      <View style={[containerStyle, styles.fallback, style]}>
        <Text style={[styles.fallbackText, {fontSize: size * 0.4}]}>
          {/* First letter as fallback */}
          ?
        </Text>
      </View>
    );
  }

  return (
    <View style={[containerStyle, style]}>
      <Image
        source={{uri}}
        style={imageStyle}
        onError={() => setHasError(true)}
        resizeMode="cover"
      />
    </View>
  );
});

Avatar.displayName = 'Avatar';

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    color: '#586069',
    fontWeight: '600',
  },
});

export default Avatar;
