import React, { useState } from "react";
import { Linking, StyleSheet, Text, TextInput, View } from "react-native";
import { useAuth } from "@clerk/clerk-expo";
import { GlassCard, PrimaryButton, Tag, colors, spacing } from "@jobby/ui";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000";

export default function ProfileScreen() {
  const { getToken } = useAuth();
  const [twitterUrl, setTwitterUrl] = useState("");
  const [saved, setSaved] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    const token = await getToken({ template: "fastify" });
    const res = await fetch(`${API_URL}/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      const data = await res.json();
      const url = data.twitterUrl ?? "";
      setTwitterUrl(url);
      setSaved(url || null);
    }
  };

  React.useEffect(() => {
    fetchProfile();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getToken({ template: "fastify" });
      const res = await fetch(`${API_URL}/profile`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ twitterUrl: twitterUrl.trim() || null })
      });
      if (!res.ok) throw new Error("Failed to save profile");
      const data = await res.json();
      setSaved(data.twitterUrl ?? null);
    } catch {
      setError("Could not save. Check the URL and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Profile</Text>
      <GlassCard>
        <Text style={styles.label}>X / Twitter profile URL</Text>
        <TextInput
          value={twitterUrl}
          onChangeText={setTwitterUrl}
          placeholder="https://x.com/yourhandle"
          placeholderTextColor="rgba(245,241,255,0.4)"
          autoCapitalize="none"
          keyboardType="url"
          style={styles.input}
        />
        {error && <Text style={styles.error}>{error}</Text>}
        <PrimaryButton label={loading ? "Saving…" : "Save"} onPress={handleSave} />
      </GlassCard>
      {saved && (
        <GlassCard>
          <Text style={styles.label}>Linked account</Text>
          <View style={styles.row}>
            <Tag label="X / Twitter" />
            <Text style={styles.handle} numberOfLines={1}>
              {saved}
            </Text>
          </View>
          <PrimaryButton label="Open on X" onPress={() => Linking.openURL(saved)} />
        </GlassCard>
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
  title: {
    color: colors.cloud,
    fontSize: 22,
    fontWeight: "700"
  },
  label: {
    color: "rgba(245,241,255,0.7)",
    fontSize: 12,
    textTransform: "uppercase",
    marginBottom: spacing.sm
  },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    padding: spacing.sm,
    color: colors.cloud,
    marginBottom: spacing.md
  },
  error: {
    color: "#ff6b6b",
    fontSize: 13,
    marginBottom: spacing.sm
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md
  },
  handle: {
    color: colors.cloud,
    fontSize: 14,
    flex: 1
  }
});
