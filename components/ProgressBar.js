// this is our custom animated progress bar (Week 10 - Showing Progress)
// props: progress, min, max, barColor, backColor, borderColor
// Kris can reuse this for savings goal progress too
import * as React from 'react';
import { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, Animated } from 'react-native';

export default function ProgressBar(props) {
  // this animated value moves smoothly from the old % to the new %
  const animatedProgressValue = useRef(new Animated.Value(0)).current;
  const [progressValue, setProgressValue] = useState(0);

  // this listens to the animation and saves the current % in state
  useEffect(() => {
    const listener = animatedProgressValue.addListener((callback) => {
      setProgressValue(callback.value);
    });
    // this removes the listener when the bar is removed from the screen
    return () => animatedProgressValue.removeListener(listener);
  }, [animatedProgressValue]);

  // this runs the animation every time the progress number changes
  useEffect(() => {
    let progress = getProgress(props);
    // this keeps the bar between 0% and 100%
    if (progress > 100) {
      progress = 100;
    }
    if (progress < 0) {
      progress = 0;
    }
    Animated.timing(animatedProgressValue, {
      toValue: progress,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [animatedProgressValue, props.progress, props.max]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: props.backColor, borderColor: props.borderColor },
      ]}
    >
      <View
        style={[
          styles.bar,
          { width: progressValue + '%', backgroundColor: props.barColor },
        ]}
      />
    </View>
  );
}

// this works out the percentage from the progress, min and max values
function getProgress(props) {
  const min = props.min || 0;
  // if there is no max (for example no limit set) the bar stays empty
  if (!props.max || props.max - min <= 0) {
    return 0;
  }
  return ((props.progress - min) / (props.max - min)) * 100;
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    height: 14,
    overflow: 'hidden',
    borderRadius: 7,
    width: '100%',
  },
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    borderRadius: 7,
  },
});
