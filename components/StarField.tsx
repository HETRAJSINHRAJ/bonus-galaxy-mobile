import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import { Colors } from '@/constants/Colors';

interface Star {
  x: number;
  y: number;
  size: number;
  delay: number;
}

export function StarField() {
  const { width, height } = Dimensions.get('window');
  const animatedValue = useRef(new Animated.Value(0)).current;
  
  // Generate stars
  const stars: Star[] = React.useMemo(() => {
    const result: Star[] = [];
    for (let i = 0; i < 100; i++) {
      result.push({
        x: Math.random() * width,
        y: Math.random() * height * 3, // Extended height for scrolling
        size: Math.random() * 2 + 1,
        delay: Math.random() * 3,
      });
    }
    return result;
  }, [width, height]);

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    );
    animation.start();
    return () => animation.stop();
  }, [animatedValue]);

  return (
    <View style={styles.container} pointerEvents="none">
      {stars.map((star, index) => (
        <Animated.View
          key={index}
          style={[
            styles.star,
            {
              left: star.x,
              top: star.y,
              width: star.size,
              height: star.size,
              borderRadius: star.size / 2,
              opacity: animatedValue.interpolate({
                inputRange: [0, 0.5, 1],
                outputRange: [0.3, 1, 0.3],
              }),
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.background,
  },
  star: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
  },
});
