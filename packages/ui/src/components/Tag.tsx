import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, radii, spacing } from "../tokens";

type TagProps = {
  label: string;
};

export const Tag: React.FC<TagProps> = ({ label }) => {
  return (
    <View style={styles.tag}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  tag: {
    backgroundColor: "rgba(140,107,255,0.18)",
    borderRadius: radii.squircle,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: "rgba(140,107,255,0.35)"
  },
  text: {
    color: colors.cloud,
    fontSize: 12,
    fontWeight: "600"
  }
});
