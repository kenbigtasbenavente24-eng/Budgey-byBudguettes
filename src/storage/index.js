// src/storage/index.js
// The one door to saved data. The app reads and writes only through here, so
// the storage underneath can change without touching the screens. It is still
// localStorage for now; the functions are async because IndexedDB will be.
import { loadEntries, saveEntries as writeEntries } from "./entryStore";
import { loadForecasts, saveForecasts as writeForecasts } from "./forecastStore";
import { loadSettings, saveSettings as writeSettings } from "./settingsStore";

// Read once at startup. Resolves to { entries, settings, forecasts }.
export async function loadData() {
  return {
    entries: loadEntries(),
    settings: loadSettings(),
    forecasts: loadForecasts(),
  };
}

// Each replaces what is saved. A failure is logged, not thrown.
export async function saveEntries(entries) {
  writeEntries(entries);
}

export async function saveSettings(settings) {
  writeSettings(settings);
}

export async function saveForecasts(forecasts) {
  writeForecasts(forecasts);
}
