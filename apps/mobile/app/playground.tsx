import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { GlassCard, PrimaryButton, ScoreBadge, SquircleSurface, Superellipse, Tag, colors, spacing } from "@jobby/ui";

export default function PlaygroundScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ gap: spacing.lg, paddingBottom: spacing.lg }}>
      <Text style={styles.title}>UI Playground</Text>
      <GlassCard>
        <Text style={styles.subtitle}>Glass card with squircle content</Text>
        <SquircleSurface style={{ marginTop: spacing.md }}>
          <Text style={styles.body}>Premium frosted panel.</Text>
        </SquircleSurface>
      </GlassCard>
      <GlassCard>
        <Text style={styles.subtitle}>Primary button shine</Text>
        <PrimaryButton label="Watch the water-drop shine" onPress={() => {}} />
      </GlassCard>
      <GlassCard>
        <Text style={styles.subtitle}>Superellipse hero surface</Text>
        <View style={{ alignItems: "center", marginTop: spacing.md }}>
          <Superellipse width={240} height={120} />
        </View>
      </GlassCard>
      <GlassCard>
        <Text style={styles.subtitle}>Tags + score badge</Text>
        <View style={styles.row}>
          <Tag label="Glass" />
          <Tag label="Squircle" />
          <ScoreBadge score={91} />
        </View>
      </GlassCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    backgroundColor: colors.ink
  },
  title: {
    color: colors.cloud,
    fontSize: 22,
    fontWeight: "700"
  },
  subtitle: {
    color: "rgba(245,241,255,0.8)",
    fontWeight: "600",
    marginBottom: spacing.sm
  },
  body: {
    color: colors.cloud
  },
  row: {
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "center"
  }
});
