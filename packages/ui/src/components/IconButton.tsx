import React from "react";
import { Pressable, StyleSheet, ViewStyle } from "react-native";
import { colors, radii } from "../tokens";

type IconButtonProps = {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
};

export const IconButton: React.FC<IconButtonProps> = ({ children, onPress, style }) => {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, style]}
    >
      {children}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: radii.squircle,
    backgroundColor: colors.glass,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)"
  },
  pressed: {
    transform: [{ scale: 0.96 }]
  }
});
