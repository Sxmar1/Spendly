import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing, Image, StyleSheet } from 'react-native';

// This is the part where we show the Spendly logo spinning like a coin with a shadow under it
export default function SpinningLogo({ size = 84 }) {
  const spin = useRef(new Animated.Value(0)).current;

  // This is the part where the logo keeps spinning forever like a coin
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    // Stop the spin when the screen closes
    return () => loop.stop();
  }, []);

  // This is the part where we turn the spin number into a 3D turn
  const rotateY = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // This is the part where the shadow gets thin when the coin is sideways
  const shadowWidth = spin.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [1, 0.3, 1, 0.3, 1],
  });

  return (
    <View style={styles.box}>
      <Animated.View style={{ transform: [{ perspective: 800 }, { rotateY: rotateY }] }}>
        <Image
          source={require('../assets/logo.png')}
          style={{ width: size, height: size, borderRadius: size / 4 }}
        />
      </Animated.View>
      <Animated.View
        style={[
          styles.shadow,
          { width: size * 0.7, transform: [{ scaleX: shadowWidth }] },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
  },
  shadow: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(0,0,0,0.2)',
    marginTop: 6,
  },
});
