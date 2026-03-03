import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useAuth, useOrganization } from "@clerk/clerk-expo";
import { GlassCard, PrimaryButton, Tag, colors, spacing, radii } from "@jobby/ui";
import { useViewTransition } from "../hooks/useViewTransition";

export default function HomeScreen() {
  const { isSignedIn } = useAuth();
  const { organization } = useOrganization();
  const navigate = useViewTransition();
  const activeOrg = organization?.name;

  return (
    <View style={styles.container}>
      <Text style={styles.headline}>Hej Denmark 👋</Text>
      <Text style={styles.subtitle}>Personalized job matching with glassy charm.</Text>
      <GlassCard>
        <Text style={styles.cardTitle}>Active Org</Text>
        <Text style={styles.cardValue}>{activeOrg ?? "Pick an organization"}</Text>
        <View style={styles.tagRow}>
          <Tag label="Clerk" />
          <Tag label="Org-scoped" />
          <Tag label="Glass UI" />
        </View>
      </GlassCard>
      <View style={styles.buttonRow}>
        <PrimaryButton
          label={isSignedIn ? "Choose org" : "Sign in"}
          onPress={() => navigate(isSignedIn ? "/orgs" : "/auth/sign-in")}
        />
        {isSignedIn && <PrimaryButton label="View matches" onPress={() => navigate("/feed")} />}
      </View>
      {isSignedIn && (
        <View style={styles.secondaryRow}>
          <PrimaryButton label="Apply list" onPress={() => navigate("/apply-list")} />
          <PrimaryButton label="Profile" onPress={() => navigate("/profile")} />
          <PrimaryButton label="UI Playground" onPress={() => navigate("/playground")} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.lg,
    backgroundColor: colors.ink
  },
  headline: {
    color: colors.cloud,
    fontSize: 28,
    fontWeight: "800"
  },
  subtitle: {
    color: "rgba(245,241,255,0.7)",
    fontSize: 15
  },
  cardTitle: {
    color: "rgba(245,241,255,0.7)",
    fontSize: 12,
    textTransform: "uppercase"
  },
  cardValue: {
    color: colors.cloud,
    fontSize: 18,
    fontWeight: "700",
    marginTop: spacing.sm
  },
  tagRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.md
  },
  buttonRow: {
    gap: spacing.md
  },
  secondaryRow: {
    gap: spacing.md
  },
  pill: {
    borderRadius: radii.squircle
  }
});
