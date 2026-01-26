import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { colors, radii, shadows, spacing } from "../tokens";
import { useReducedMotion } from "react-native-reanimated";

const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

type PrimaryButtonProps = {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
};

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({ label, onPress, disabled }) => {
  const progress = useSharedValue(0);
  const scale = useSharedValue(1);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      return;
    }
    progress.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.quad) }),
        withDelay(900, withTiming(0, { duration: 0 }))
      ),
      -1,
      false
    );
  }, [progress, reducedMotion]);

  const shineStyle = useAnimatedStyle(() => {
    const translateX = progress.value * 220 - 60;
    const translateY = progress.value * 60 - 30;
    const opacity = reducedMotion ? 0 : 0.5;
    return {
      opacity,
      transform: [{ translateX }, { translateY }, { rotate: "-18deg" }]
    };
  });

  const specularStyle = useAnimatedStyle(() => {
    const translateX = progress.value * 220 + 10;
    const translateY = progress.value * 60 - 20;
    return {
      opacity: reducedMotion ? 0 : 0.7,
      transform: [{ translateX }, { translateY }]
    };
  });

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  const handlePressIn = () => {
    progress.value = progress.value;
    scale.value = withSpring(0.96, { damping: 18, stiffness: 240 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 18, stiffness: 240 });
  };

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
      >
        <View style={styles.innerGlow} />
        <AnimatedLinearGradient
          colors={["rgba(255,255,255,0.0)", "rgba(255,255,255,0.6)", "rgba(255,255,255,0.0)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.shine, shineStyle]}
        />
        <Animated.View style={[styles.specular, specularStyle]} />
        <Text style={styles.label}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: radii.squircle,
    ...shadows.glow
  },
  pressable: {
    backgroundColor: colors.glassStrong,
    borderRadius: radii.squircle,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)"
  },
  pressed: {
    opacity: 0.95
  },
  label: {
    color: colors.cloud,
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.4
  },
  shine: {
    position: "absolute",
    width: 160,
    height: 80,
    borderRadius: 80
  },
  specular: {
    position: "absolute",
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.9)"
  },
  innerGlow: {
    position: "absolute",
    inset: 4,
    borderRadius: radii.squircle - 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)"
  }
});
