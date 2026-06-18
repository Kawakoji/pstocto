"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { applyVisualPreferences } from "@/components/visual-preferences-applier";

const themeOptions = [
  { id: "dark", label: "Sombre" },
  { id: "light", label: "Clair" },
];

const accentOptions = [
  { id: "purple", label: "Purple", value: "271 81% 56%" },
  { id: "indigo", label: "Indigo", value: "244 75% 67%" },
  { id: "amber", label: "Amber", value: "43 96% 56%" },
  { id: "cyan", label: "Cyan", value: "185 96% 55%" },
];

const densityOptions = [
  { id: "comfortable", label: "Comfortable" },
  { id: "compact", label: "Compact" },
];

type Preferences = {
  theme: string;
  accent: string;
  density: string;
  reduceMotion: boolean;
};

const defaultPreferences: Preferences = {
  theme: "dark",
  accent: "purple",
  density: "comfortable",
  reduceMotion: false,
};

export function ProfilePreferences() {
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);

  useEffect(() => {
    const stored = window.localStorage.getItem("octolearn-preferences");

    if (stored) {
      setPreferences({ ...defaultPreferences, ...JSON.parse(stored) });
    }
  }, []);

  useEffect(() => {
    const accent = accentOptions.find((option) => option.id === preferences.accent) || accentOptions[0];
    applyVisualPreferences({ ...preferences, accent: accent.id });
    window.localStorage.setItem("octolearn-preferences", JSON.stringify(preferences));
  }, [preferences]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Préférences visuelles</CardTitle>
        <CardDescription>Personnalise l’apparence du site sur cet appareil.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label>Interface</Label>
          <div className="grid grid-cols-2 gap-2">
            {themeOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`rounded-xl border p-3 text-sm transition ${
                  preferences.theme === option.id
                    ? "border-foreground bg-white/10 text-foreground"
                    : "border-foreground/10 bg-white/[0.03] text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setPreferences((current) => ({ ...current, theme: option.id }))}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label>Couleur d’accent</Label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {accentOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`rounded-xl border p-3 text-left text-sm transition ${
                  preferences.accent === option.id
                    ? "border-foreground bg-white/10 text-foreground"
                    : "border-foreground/10 bg-white/[0.03] text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setPreferences((current) => ({ ...current, accent: option.id }))}
              >
                <span
                  className="mb-2 block h-5 w-5 rounded-full"
                  style={{ background: `hsl(${option.value})` }}
                />
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label>Densité</Label>
          <div className="grid grid-cols-2 gap-2">
            {densityOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`rounded-xl border p-3 text-sm transition ${
                  preferences.density === option.id
                    ? "border-foreground bg-white/10 text-foreground"
                    : "border-foreground/10 bg-white/[0.03] text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setPreferences((current) => ({ ...current, density: option.id }))}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-foreground/10 bg-white/[0.03] p-4">
          <span>
            <span className="block text-sm font-medium">Réduire les animations</span>
            <span className="text-xs text-muted-foreground">Utile si tu veux une interface plus calme.</span>
          </span>
          <input
            type="checkbox"
            checked={preferences.reduceMotion}
            onChange={(event) =>
              setPreferences((current) => ({ ...current, reduceMotion: event.target.checked }))
            }
            className="h-5 w-5 accent-primary"
          />
        </label>

        <Button
          type="button"
          variant="outline"
          onClick={() => setPreferences(defaultPreferences)}
        >
          Réinitialiser les préférences
        </Button>
      </CardContent>
    </Card>
  );
}
