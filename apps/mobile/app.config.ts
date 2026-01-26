import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "Jobby",
  slug: "jobby",
  scheme: "jobby",
  extra: {
    clerkPublishableKey: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY
  }
};

export default config;
