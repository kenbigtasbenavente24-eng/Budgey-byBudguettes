// src/shared/useEntries.js
import { useEffect, useState } from "react";
import { migrateEntries } from "./categories";
import { loadEntries, saveEntries } from "../storage/entryStore";

// The list of entries (newest first) and the ways to change it. Every change
// is saved to storage.
export function useEntries() {
  const [entries, setEntries] = useState(loadEntries);

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  // Adds a tagged entry (photo already shrunk). Returns its createdAt.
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
              }
            : e
        )
      )
    );

  const deleteEntry = (id) =>
    setEntries((prev) => prev.filter((e) => e.id !== id));

  // setEntries replaces the whole list (used by the dev seed importer)
  return { entries, addEntry, updateEntry, deleteEntry, replaceEntries: setEntries };
}
