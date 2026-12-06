"use client";

import { useState } from "react";

import { defaultTheme, themes, type ThemeId } from "./themes";

export function ThemePicker() {
  const [theme, setTheme] = useState<ThemeId>(defaultTheme);

  return (
    <label className="theme-picker">
      Theme
      <select
        value={theme}
        onChange={(event) => {
          const selected = themes.find(({ id }) => id === event.currentTarget.value);
          if (!selected) return;

          document.documentElement.dataset.theme = selected.id;
          setTheme(selected.id);
        }}
      >
        {themes.map(({ id, label }) => (
          <option key={id} value={id}>{label}</option>
        ))}
      </select>
    </label>
  );
}
