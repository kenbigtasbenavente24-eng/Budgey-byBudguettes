// src/shared/useEntries.js
import { useEffect, useState } from "react";
import { migrateEntries } from "./categories";
import { saveEntries } from "../storage";

// The list of entries (newest first) and the ways to change it. Every change
// is saved to storage.
// Takes: the entries loaded at startup.
// Returns: the entries and functions to add, edit, delete and replace them.
export function useEntries(saved) {
  const [entries, setEntries] = useState(saved);

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  // Adds a tagged entry (photo already shrunk). Returns its createdAt.
  // Takes: the tagged details and photo. Side effects: updates the list, which saves it.
  const addEntry = (entry) => {
    const createdAt = new Date().toISOString();
    // migrateEntries makes a newly typed category use the spelling already in use
    setEntries((prev) =>
      migrateEntries([
        {
          ...entry,
          id: Date.now().toString(36) + Math.random().toString(36).slice(2),
          createdAt,
        },
        ...prev,
      ])
    );
    return createdAt;
  };

  // Changes the tagged details of one entry; photo, id and date stay.
  // Takes: the entry's id and new details. Side effects: updates and saves the list.
  const updateEntry = (id, changes) =>
    setEntries((prev) =>
      migrateEntries(
        prev.map((e) =>
          e.id === id
            ? {
                ...e,
                name: changes.name,
                amount: changes.amount,
                category: changes.category,
                reason: changes.reason,
                tile: changes.tile,
              }
            : e
        )
      )
    );

  // Removes one entry.
  // Takes: its id. Returns: nothing. Side effects: updates and saves the list.
  const deleteEntry = (id) =>
    setEntries((prev) => prev.filter((e) => e.id !== id));

  // setEntries replaces the whole list (used by the dev seed importer)
  return { entries, addEntry, updateEntry, deleteEntry, replaceEntries: setEntries };
}
