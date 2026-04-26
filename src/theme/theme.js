export const COLORS = {
  cream: "#FFF8F2",
  warmWhite: "#FFFDFB",
  card: "#FCEFE3",
  peach: "#FFDFC9",
  orange: "#F68B42",
  orangeDeep: "#DB6D24",
  textPrimary: "#2C180A",
  textSecondary: "#6C4C3C",
  border: "#F2D7C2",
  success: "#2EA56B",
};

export const SPACING = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
};

export const RADIUS = {
  card: 20,
  pill: 999,
};

export const THEME = {
  navigationTheme: {
    dark: false,
    colors: {
      primary: COLORS.orange,
      background: COLORS.warmWhite,
      card: COLORS.warmWhite,
      text: COLORS.textPrimary,
      border: COLORS.border,
      notification: COLORS.orangeDeep,
    },
    fonts: {
      regular: { fontFamily: "System", fontWeight: "400" },
      medium: { fontFamily: "System", fontWeight: "500" },
      bold: { fontFamily: "System", fontWeight: "700" },
      heavy: { fontFamily: "System", fontWeight: "800" },
    },
  },
};
