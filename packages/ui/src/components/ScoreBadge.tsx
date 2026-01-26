import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring
} from "react-native-reanimated";
import { colors, radii } from "../tokens";

const AnimatedView = Animated.createAnimatedComponent(View);

type ScoreBadgeProps = {
  score: number;
};

export const ScoreBadge: React.FC<ScoreBadgeProps> = ({ score }) => {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (score > 85) {
      pulse.value = withRepeat(withSpring(1.08), -1, true);
    }
  }, [pulse, score]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }]
  }));

  return (
    <AnimatedView style={[styles.badge, animatedStyle]}>
      <Text style={styles.text}>{score}%</Text>
    </AnimatedView>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.squircle,
    backgroundColor: "rgba(111,231,221,0.2)",
    borderWidth: 1,
    borderColor: "rgba(111,231,221,0.5)"
  },
  text: {
    color: colors.cloud,
    fontSize: 12,
    fontWeight: "700"
  }
});
