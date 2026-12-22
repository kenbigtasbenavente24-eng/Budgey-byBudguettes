// src/features/settings/useSettings.js
import { useEffect, useState } from "react";
import { loadSettings, oldestEntryDate, saveSettings } from "../../storage/settingsStore";

// The user's settings, saved on every change. Takes the entries loaded at startup.
export function useSettings(entries) {
  // startedAt is set once. People who already have entries get it from their
  // oldest one the first time the app opens; new users get it on their first save.
  const [settings, setSettings] = useState(() => {
    const saved = loadSettings();
    return saved.startedAt
      ? saved
      : { ...saved, startedAt: oldestEntryDate(entries) };
  });

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  return [settings, setSettings];
}
