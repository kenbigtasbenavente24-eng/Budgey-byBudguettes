// src/storage/entryStore.js
// The saved entries, kept in localStorage.
import { migrateEntries } from "../shared/categories.js";

const STORAGE_KEY = "budgey:entries";

// Returns the saved entries, or [] when there are none or they can't be read.
// Takes: nothing.
export function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    // Old category names (Clothes, Apparel, Drinks) are renamed on load; the
    // save effect in useEntries then writes the renamed entries back.
    return raw ? migrateEntries(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

// Writes all entries. A failure (for example storage full) is only logged.
// Takes: the list of entries.
// Returns: nothing. Side effects: overwrites the saved list in localStorage.
export function saveEntries(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (err) {
    console.warn("Could not save entries:", err);
  }
}
