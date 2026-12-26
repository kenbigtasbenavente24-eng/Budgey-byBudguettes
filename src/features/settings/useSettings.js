// src/features/settings/useSettings.js
import { useEffect, useState } from "react";
import { saveSettings } from "../../storage";
import { oldestEntryDate } from "../../storage/settingsStore";

// The user's settings, saved on every change. Takes what was loaded at startup.
// Takes: saved settings, entries. Returns: the settings and a setter. Side effects: saves changes.
export function useSettings(saved, entries) {
  // startedAt is set once. People who already have entries get it from their
  // oldest one the first time the app opens; new users get it on their first save.
  const [settings, setSettings] = useState(() =>
    saved.startedAt ? saved : { ...saved, startedAt: oldestEntryDate(entries) }
  );

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  return [settings, setSettings];
}
