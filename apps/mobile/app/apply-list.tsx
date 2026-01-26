import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { GlassCard, PrimaryButton, colors, spacing } from "@jobby/ui";
import { useStore } from "./store";

export default function ApplyListScreen() {
  const { applyList } = useStore();

  return (
    <View style={styles.container}>
      <FlatList
        data={applyList}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>No jobs yet. Add from matches.</Text>}
        contentContainerStyle={{ gap: spacing.md }}
        renderItem={({ item }) => (
          <GlassCard>
            <Text style={styles.title}>Application ready</Text>
            <Text style={styles.subtitle}>Job ID: {item.jobId}</Text>
            <PrimaryButton label="Send application" onPress={() => {}} />
          </GlassCard>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    backgroundColor: colors.ink
  },
  empty: {
    color: "rgba(245,241,255,0.6)",
    textAlign: "center",
    marginTop: spacing.lg
  },
  title: {
    color: colors.cloud,
    fontSize: 16,
    fontWeight: "700"
  },
  subtitle: {
    color: "rgba(245,241,255,0.7)",
    marginTop: spacing.xs,
    marginBottom: spacing.md
  }
});
