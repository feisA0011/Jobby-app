import "react-native-gesture-handler";
import React from "react";
import { Stack } from "expo-router";
import { ClerkProvider, useAuth } from "@clerk/clerk-expo";
import * as SecureStore from "expo-secure-store";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { darkTheme } from "@jobby/ui";
import { StoreProvider } from "./store";

const tokenCache = {
  async getToken(key: string) {
    return SecureStore.getItemAsync(key);
  },
  async saveToken(key: string, value: string) {
    return SecureStore.setItemAsync(key, value);
  }
};

const AuthedStack = () => {
  const { isSignedIn } = useAuth();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: darkTheme.colors.background },
        headerTintColor: darkTheme.colors.text,
        animation: "fade",
        contentStyle: { backgroundColor: darkTheme.colors.background }
      }}
    >
      {isSignedIn ? (
        <>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="orgs" options={{ title: "Your Org" }} />
          <Stack.Screen name="feed" options={{ title: "Matches" }} />
          <Stack.Screen name="apply-list" options={{ title: "Apply List" }} />
          <Stack.Screen name="profile" options={{ title: "Profile" }} />
          <Stack.Screen name="playground" options={{ title: "UI Playground" }} />
        </>
      ) : (
        <>
          <Stack.Screen name="auth/sign-in" options={{ title: "Sign in" }} />
          <Stack.Screen name="auth/sign-up" options={{ title: "Sign up" }} />
        </>
      )}
    </Stack>
  );
};

export default function RootLayout() {
  return (
    <ClerkProvider publishableKey={process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? ""} tokenCache={tokenCache}>
      <StoreProvider>
        <View style={{ flex: 1, backgroundColor: darkTheme.colors.background }}>
          <StatusBar style="light" />
          <AuthedStack />
        </View>
      </StoreProvider>
    </ClerkProvider>
  );
}
