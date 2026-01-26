import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, FlatList } from "react-native";
import { useOrganizationList } from "@clerk/clerk-expo";
import { GlassCard, PrimaryButton, colors, spacing } from "@jobby/ui";

export default function OrgsScreen() {
  const { userMemberships, setActive, createOrganization } = useOrganizationList();
  const [name, setName] = useState("");

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose your organization</Text>
      <FlatList
        data={userMemberships}
        keyExtractor={(item) => item.organization.id}
        contentContainerStyle={{ gap: spacing.md }}
        renderItem={({ item }) => (
          <GlassCard>
            <Text style={styles.orgName}>{item.organization.name}</Text>
            <PrimaryButton label="Set active" onPress={() => setActive?.({ organization: item.organization.id })} />
          </GlassCard>
        )}
      />
      <GlassCard>
        <Text style={styles.subtitle}>Create a new org</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Nordic Dream Team"
          placeholderTextColor="rgba(245,241,255,0.4)"
          style={styles.input}
        />
        <PrimaryButton
          label="Create organization"
          onPress={async () => {
            if (!name) return;
            const org = await createOrganization?.({ name });
            if (org) {
              setActive?.({ organization: org.id });
            }
            setName("");
          }}
        />
      </GlassCard>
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
  title: {
    color: colors.cloud,
    fontSize: 22,
    fontWeight: "700"
  },
  subtitle: {
    color: "rgba(245,241,255,0.8)",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: spacing.sm
  },
  orgName: {
    color: colors.cloud,
    fontSize: 16,
    fontWeight: "700",
    marginBottom: spacing.sm
  },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    padding: spacing.sm,
    color: colors.cloud,
    marginBottom: spacing.md
  }
});
