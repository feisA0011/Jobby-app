export const colors = {
  ink: "#0E0B1D",
  inkLight: "#1C1630",
  cloud: "#F5F1FF",
  haze: "rgba(255,255,255,0.6)",
  glass: "rgba(255,255,255,0.18)",
  glassStrong: "rgba(255,255,255,0.28)",
  accent: "#8C6BFF",
  accentGlow: "#BFA9FF",
  mint: "#6FE7DD",
  sunset: "#FFB86C",
  danger: "#FF6B6B"
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32
};

export const radii = {
  sm: 14,
  md: 22,
  lg: 30,
  squircle: 28
};

export const shadows = {
  soft: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 6
  },
  glow: {
    shadowColor: "#BFA9FF",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.24,
    shadowRadius: 18,
    elevation: 8
  }
};

export const glassMaterials = {
  card: {
    backgroundColor: colors.glass,
    borderColor: "rgba(255,255,255,0.2)",
    borderWidth: 1
  },
  surface: {
    backgroundColor: colors.glassStrong,
    borderColor: "rgba(255,255,255,0.25)",
    borderWidth: 1
  }
};
