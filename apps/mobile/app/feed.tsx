import React, { useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useOrganization } from "@clerk/clerk-expo";
import { BottomSheet, GlassCard, PrimaryButton, ScoreBadge, Tag, colors, spacing } from "@jobby/ui";
import { useStore } from "./store";

export default function FeedScreen() {
  const { organization } = useOrganization();
  const { matches, addToApplyList } = useStore();
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <View style={styles.container}>
      <FlatList
        data={matches}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: spacing.lg }}
        renderItem={({ item }) => (
          <GlassCard>
            <View style={styles.headerRow}>
              <Text style={styles.title}>{item.title}</Text>
              <ScoreBadge score={item.score} />
            </View>
            <Text style={styles.company}>{item.company}</Text>
            <Text style={styles.location}>{item.location}</Text>
            <View style={styles.tagRow}>
              {item.tags.map((tag) => (
                <Tag key={tag} label={tag} />
              ))}
            </View>
            <View style={styles.buttonRow}>
              <PrimaryButton
                label="Add to apply list"
                onPress={() => addToApplyList(item, organization?.id ?? "")}
              />
              <PrimaryButton label="Why this match?" onPress={() => setSheetOpen(true)} />
            </View>
          </GlassCard>
        )}
      />
      <BottomSheet
        visible={sheetOpen}
        title="Match breakdown"
        description="High fit on design systems, remote-friendly teams, and your Copenhagen availability."
        onClose={() => setSheetOpen(false)}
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  title: {
    color: colors.cloud,
    fontSize: 18,
    fontWeight: "700"
  },
  company: {
    color: "rgba(245,241,255,0.8)",
    fontSize: 14,
    marginTop: spacing.xs
  },
  location: {
    color: "rgba(245,241,255,0.6)",
    fontSize: 13
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginVertical: spacing.md
  },
  buttonRow: {
    gap: spacing.md
  }
});
