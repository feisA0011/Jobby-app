import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { glassMaterials, radii } from "../tokens";

type SquircleSurfaceProps = {
  children?: React.ReactNode;
  style?: ViewStyle;
};

export const SquircleSurface: React.FC<SquircleSurfaceProps> = ({ children, style }) => {
  return <View style={[styles.surface, style]}>{children}</View>;
};

const styles = StyleSheet.create({
  surface: {
    ...glassMaterials.surface,
    borderRadius: radii.squircle,
    padding: 12
  }
});
