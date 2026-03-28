// src/components/WaveformAnimation.tsx

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { Colors } from '../theme';

interface WaveformAnimationProps {
  isActive: boolean;
  barCount?: number;
  color?: string;
  height?: number;
  style?: object;
}

const WaveformAnimation: React.FC<WaveformAnimationProps> = ({
  isActive,
  barCount = 9,
  color = Colors.orange[500],
  height = 32,
  style,
}) => {
  const animations = useRef<Animated.Value[]>(
    Array.from({ length: barCount }, () => new Animated.Value(0.3)),
  ).current;

  useEffect(() => {
    if (!isActive) {
      animations.forEach(anim => {
        Animated.spring(anim, { toValue: 0.3, useNativeDriver: false }).start();
      });
      return;
    }

    const loops = animations.map((anim, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration: 400 + i * 60,
            delay: i * 80,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
          Animated.timing(anim, {
            toValue: 0.2,
            duration: 400 + i * 60,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
        ]),
      ),
    );

    loops.forEach(l => l.start());
    return () => loops.forEach(l => l.stop());
  }, [isActive, animations]);

  return (
    <View style={[styles.container, { height }, style]}>
      {animations.map((anim, i) => (
        <Animated.View
          key={i}
          style={[
            styles.bar,
            {
              backgroundColor: color,
              height: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [4, height],
              }),
              opacity: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.35, 1],
              }),
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  bar: {
    width: 3,
    borderRadius: 2,
  },
});

export default WaveformAnimation;
