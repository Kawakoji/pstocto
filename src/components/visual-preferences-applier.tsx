"use client";

import { useEffect } from "react";

const accentValues: Record<string, string> = {
  purple: "271 81% 56%",
  indigo: "244 75% 67%",
  amber: "43 96% 56%",
  cyan: "185 96% 55%",
};

type StoredPreferences = {
  theme?: string;
  accent?: string;
  density?: string;
  reduceMotion?: boolean;
};

export function applyVisualPreferences(preferences: StoredPreferences) {
  const root = document.documentElement;
  root.dataset.theme = preferences.theme === "light" ? "light" : "dark";
  root.dataset.density = preferences.density || "comfortable";
  root.dataset.reduceMotion = String(Boolean(preferences.reduceMotion));
  root.style.setProperty("--accent", accentValues[preferences.accent || "purple"] || accentValues.purple);
}

export function VisualPreferencesApplier() {
  useEffect(() => {
    const stored = window.localStorage.getItem("octolearn-preferences");
    applyVisualPreferences(stored ? JSON.parse(stored) : {});
  }, []);

  return null;
}
