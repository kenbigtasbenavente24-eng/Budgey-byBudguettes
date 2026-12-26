// src/features/settings/mergeSeed.js

// Adds imported seed entries to the ones already saved, without removing any.
// Takes: the saved entries and the imported ones.
// Returns: one list, newest first. An imported entry with the same name, amount
// and date as a saved one is skipped, so importing a folder twice is safe.
export function mergeSeed(current, imported) {
  const keyOf = (e) => `${e.name}|${e.amount}|${e.createdAt}`;
  const have = new Set(current.map(keyOf));
  const added = imported.filter((e) => !have.has(keyOf(e)));
  return [...current, ...added].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
