export const themes = [
  { id: "moonlight-garden", label: "Moonlight Garden" },
  { id: "pixel-arcade", label: "Pixel Arcade" },
  { id: "cozy-home", label: "Cozy Home" },
] as const;

export type ThemeId = (typeof themes)[number]["id"];

export const defaultTheme = themes[0].id;
