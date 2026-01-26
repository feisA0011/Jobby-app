import React from "react";
import { SignUp } from "@clerk/clerk-expo";
import { View } from "react-native";
import { darkTheme } from "@jobby/ui";

export default function SignUpScreen() {
  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: darkTheme.colors.background }}>
      <SignUp routing="virtual" />
    </View>
  );
}
