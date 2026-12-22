import assert from "node:assert/strict";
import { test } from "node:test";
import { migrateEntries, normalizeCategory } from "./categories.js";

test("normalizeCategory handles case, old names, custom names and empty", () => {
  assert.equal(normalizeCategory(" food "), "Food");
  assert.equal(normalizeCategory("Apparel"), "Clothing");
  assert.equal(normalizeCategory("drinks"), "Beverages");
  assert.equal(normalizeCategory("Toys"), "Toys");
  assert.equal(normalizeCategory("  "), "Other");
});

test("migrateEntries merges spellings and keeps the same array when unchanged", () => {
  const at = (category, day) => ({ category, createdAt: `2026-01-0${day}T00:00:00Z` });
  const merged = migrateEntries([at("toys", 2), at("Toys", 1), at("Clothes", 3)]);
  assert.deepEqual(merged.map((e) => e.category), ["Toys", "Toys", "Clothing"]);
  assert.equal(migrateEntries(merged), merged);
});
