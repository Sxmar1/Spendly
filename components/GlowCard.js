// From Uiverse.io by bhaveshxrawat - https://uiverse.io/bhaveshxrawat/dangerous-quail-58
// MIT License, Copyright (c) bhaveshxrawat (Bhavesh Rawat)
import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, Easing, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const CARD_BACKGROUND = '#0B2A1A';
const GLOW_COLORS = ['#3CCB72', '#F5C04A'];

// This is the part where we make a dark card with a glowing line that travels around its border
export default function GlowCard({ children, style }) {
  const spin = useRef(new Animated.Value(0)).current;
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);

  // This is the part where the gradient strip keeps spinning forever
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
    return () => loop.stop();
  }, [spin]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  // This is the part where the strip is made as long as the card's diagonal so it reaches the corners
  const diagonal = Math.sqrt(width * width + height * height);
  const stripLength = Math.ceil(diagonal) + 10;

  // This is the part where we remember the card size once it is drawn
  const handleLayout = (event) => {
    setWidth(event.nativeEvent.layout.width);
    setHeight(event.nativeEvent.layout.height);
  };

  return (
    <View style={[styles.card, style]} onLayout={handleLayout}>
      {/* This is the part where the spinning gradient strip sits behind everything */}
      {width > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.strip,
            {
              height: stripLength,
              left: width / 2 - 50,
              top: height / 2 - stripLength / 2,
              transform: [{ rotate: rotate }],
            },
          ]}
        >
          <LinearGradient colors={GLOW_COLORS} style={{ flex: 1 }} />
        </Animated.View>
      ) : null}

      {/* This is the part where the inner box covers everything except a thin glowing edge */}
      <View style={styles.inner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: CARD_BACKGROUND,
    borderRadius: 20,
    overflow: 'hidden',
    padding: 5,
    marginTop: 12,
  },
  strip: {
    position: 'absolute',
    width: 100,
  },
  inner: {
    backgroundColor: CARD_BACKGROUND,
    borderRadius: 15,
    padding: 18,
  },
});
