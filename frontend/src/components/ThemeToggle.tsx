/**
 * ThemeToggle – cycles through Light → Dark → System themes.
 * Shows the icon and label for the CURRENT mode.
 * Tooltip shows what clicking will switch to.
 */

import type { ReactNode } from "react";
import { IconSun, IconMoon, IconMonitor } from "./Icons";
import type { Theme } from "../types";

interface ThemeToggleProps {
  theme: Theme;
  onToggle: () => void;
}

const THEME_CONFIG: Record<
  Theme,
  { icon: ReactNode; label: string; title: string }
> = {
  light: {
    icon: <IconSun size={16} />,
    label: "Light",
    title: "Light mode — click to switch to Dark",
  },
  dark: {
    icon: <IconMoon size={16} />,
    label: "Dark",
    title: "Dark mode — click to switch to System",
  },
  system: {
    icon: <IconMonitor size={16} />,
    label: "System",
    title: "System mode — click to switch to Light",
  },
};

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const config = THEME_CONFIG[theme];

  return (
    <button
      id="theme-toggle"
      className="theme-toggle-btn"
      onClick={onToggle}
      title={config.title}
      aria-label={config.title}
    >
      {config.icon}
      <span className="theme-toggle-label">{config.label}</span>
    </button>
  );
}
