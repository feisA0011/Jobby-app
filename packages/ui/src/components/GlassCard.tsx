import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { glassMaterials, radii, shadows } from "../tokens";

type GlassCardProps = {
  children: React.ReactNode;
  style?: ViewStyle;
};

export const GlassCard: React.FC<GlassCardProps> = ({ children, style }) => {
  return <View style={[styles.card, style]}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    ...glassMaterials.card,
    borderRadius: radii.lg,
    padding: 16,
    ...shadows.soft
  }
});
