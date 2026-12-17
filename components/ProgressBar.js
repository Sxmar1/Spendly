import * as React from 'react';
import { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, Animated } from 'react-native';

// This is the part where we draw a bar that fills up smoothly
export default function ProgressBar(props) {
  const animatedProgressValue = useRef(new Animated.Value(0)).current;
  const [progressValue, setProgressValue] = useState(0);

  // This is the part where we save the moving number in state so the bar can redraw
  useEffect(() => {
    const listener = animatedProgressValue.addListener((callback) => {
      setProgressValue(callback.value);
    });
    return () => animatedProgressValue.removeListener(listener);
  }, [animatedProgressValue]);

  // This is the part where the bar animates every time the progress changes
  useEffect(() => {
    let progress = getProgress(props);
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

  let height = 10;
  if (props.height) {
    height = props.height;
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: props.backColor, height: height, borderRadius: height / 2 },
      ]}
    >
      <View
        style={[
          styles.bar,
          { width: progressValue + '%', backgroundColor: props.barColor, borderRadius: height / 2 },
        ]}
      />
    </View>
  );
}

// This is the part where we work out the percentage from the progress, min and max
function getProgress(props) {
  let min = 0;
  if (props.min) {
    min = props.min;
  }
  if (!props.max || props.max - min <= 0) {
    return 0;
  }
  return ((props.progress - min) / (props.max - min)) * 100;
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    width: '100%',
  },
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
  },
});
