// src/storage/index.js
// The one door to saved data. The app reads and writes only through here.
// Data lives in IndexedDB. If it can't be moved there, the app carries on with
// localStorage as before and tries again next start.
import { db } from "./db.js";
import { migrate } from "./migrate.js";
import { fromRecord, releasePhoto, toRecord } from "./photos.js";
import * as oldEntries from "./entryStore.js";
import * as oldForecasts from "./forecastStore.js";
import * as oldSettings from "./settingsStore.js";
import { migrateEntries } from "../shared/categories.js";

// Set once the data is in IndexedDB, to know localStorage is out of date
const MOVED_KEY = "budgey:moved";

let useDb = false;
let saved = new Map(); // id -> the entry object as last saved
let queue = Promise.resolve(); // saves run one at a time, in order

// Read once at startup. Resolves to { entries, settings, forecasts }. Rejects
// only if the data has moved to IndexedDB and can't be read from there.
// Side effects: may migrate old data into IndexedDB.
export async function loadData() {
  useDb = false;
  try {
    if (!(await db.kv.get("migrated"))) await migrate();
    const [records, order, settings, forecasts] = await Promise.all([
      db.entries.toArray(),
      db.kv.get("order"),
      db.kv.get("settings"),
      db.kv.get("forecasts"),
    ]);
    const byId = new Map(records.map((r) => [r.id, r]));
    const listed = order.value.filter((id) => byId.has(id));
    // Entries missing from the order (saved by another tab) go first
    const extra = [...byId.keys()].filter((id) => !listed.includes(id));
    const entries = [...extra, ...listed].map((id) => fromRecord(byId.get(id)));
    saved = new Map(entries.map((e) => [e.id, e]));
    useDb = true;
    try {
      localStorage.setItem(MOVED_KEY, "1");
    } catch {
      // Storage full: only the safety message below is lost
    }
    return {
      entries: migrateEntries(entries), // renames old category names
      settings: settings.value,
      forecasts: forecasts.value,
    };
  } catch (err) {
    // Falling back now would show old data, and changes would later vanish
    if (localStorage.getItem(MOVED_KEY)) throw err;
    console.warn("Staying on localStorage:", err);
    keepUnreadableEntries();
    return {
      entries: oldEntries.loadEntries(),
      settings: oldSettings.loadSettings(),
      forecasts: oldForecasts.loadForecasts(),
    };
  }
}

// The app would overwrite entries it can't read, so set a copy aside first
// Takes: nothing. Returns: nothing.
// Side effects: may write "budgey:entries.unreadable" to localStorage.
function keepUnreadableEntries() {
  const raw = localStorage.getItem("budgey:entries");
  try {
    if (raw) JSON.parse(raw);
  } catch {
    localStorage.setItem("budgey:entries.unreadable", raw);
  }
}

// Makes a save wait for the one before it, so they never overlap.
// Takes: a function that saves. Returns: a promise that resolves when it is done.
// Side effects: a failed save is logged, not thrown.
function enqueue(task) {
  queue = queue.then(task).catch((err) => console.warn("Could not save:", err));
  return queue;
}

// Saves the whole list: writes new and changed entries, removes deleted ones.
// Takes: the whole list. Returns: a promise.
// Side effects: changes the database (or localStorage) and frees deleted photos.
export function saveEntries(entries) {
  if (!useDb) return enqueue(() => oldEntries.saveEntries(entries));
  return enqueue(async () => {
    const ids = new Set(entries.map((e) => e.id));
    const changed = entries.filter((e) => saved.get(e.id) !== e);
    const removed = [...saved.keys()].filter((id) => !ids.has(id));
    const records = changed.map(toRecord);
    await db.transaction("rw", db.entries, db.kv, async () => {
      await db.entries.bulkDelete(removed);
      await db.entries.bulkPut(records);
      await db.kv.put({ key: "order", value: entries.map((e) => e.id) });
    });
    removed.forEach((id) => releasePhoto(saved.get(id).photo));
    saved = new Map(entries.map((e) => [e.id, e]));
  });
}

// Saves the settings.
// Takes: the settings object. Returns: a promise. Side effects: replaces what was saved.
export function saveSettings(settings) {
  return enqueue(() =>
    useDb ? db.kv.put({ key: "settings", value: settings }) : oldSettings.saveSettings(settings)
  );
}

// Saves the forecasts.
// Takes: all forecasts. Returns: a promise. Side effects: replaces what was saved.
export function saveForecasts(forecasts) {
  return enqueue(() =>
    useDb ? db.kv.put({ key: "forecasts", value: forecasts }) : oldForecasts.saveForecasts(forecasts)
  );
}
