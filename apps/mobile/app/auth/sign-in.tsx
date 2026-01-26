import React from "react";
import { SignIn } from "@clerk/clerk-expo";
import { View } from "react-native";
import { darkTheme } from "@jobby/ui";

export default function SignInScreen() {
  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: darkTheme.colors.background }}>
      <SignIn routing="virtual" />
    </View>
  );
}
