/**
 * useTheme – Light / Dark / System theme management.
 *
 * - Reads preference from localStorage (key: "scms-theme")
 * - Applies the effective theme to document.documentElement via [data-theme]
 * - Listens to system preference changes when theme === "system"
 * - Syncs with the FOUC-prevention script in index.html
 */

import { useState, useEffect } from "react";
import type { Theme } from "../types";

const STORAGE_KEY = "scms-theme";

/** Resolve "system" to "light" or "dark" based on OS preference. */
function resolveEffective(theme: Theme): "light" | "dark" {
  if (theme === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  return theme;
}

/** Write the effective theme to the <html> data-theme attribute. */
function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute("data-theme", resolveEffective(theme));
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "light" || stored === "dark" || stored === "system"
      ? stored
      : "system";
  });

  // Apply + persist whenever preference changes
  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  // Re-apply when OS preference changes (only relevant when theme === "system")
  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyTheme("system");
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  function setTheme(next: Theme): void {
    setThemeState(next);
  }

  /** Cycle through light → dark → system → light */
  function cycleTheme(): void {
    const cycle: Record<Theme, Theme> = {
      light: "dark",
      dark: "system",
      system: "light",
    };
    setTheme(cycle[theme]);
  }

  return { theme, setTheme, cycleTheme };
}
