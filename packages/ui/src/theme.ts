import { colors, spacing, radii } from "./tokens";

export const darkTheme = {
  colors: {
    background: "#0B0914",
    card: "rgba(255,255,255,0.08)",
    text: "#F5F1FF",
    muted: "rgba(245,241,255,0.7)",
    accent: colors.accent,
    accentGlow: colors.accentGlow
  },
  spacing,
  radii
};

export const lightTheme = {
  colors: {
    background: colors.cloud,
    card: "rgba(255,255,255,0.6)",
    text: colors.ink,
    muted: "rgba(14,11,29,0.7)",
    accent: colors.accent,
    accentGlow: colors.accentGlow
  },
  spacing,
  radii
};
