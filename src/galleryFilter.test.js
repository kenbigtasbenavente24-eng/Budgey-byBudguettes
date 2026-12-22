import assert from "node:assert/strict";
import { test } from "node:test";
import { EMPTY_FILTER, applyFilter, pruneFilter, summaryLabel, topStat } from "./galleryFilter.js";

const now = new Date(2026, 11, 22);
const item = (month, category, reason, amount) => ({
  category, reason, amount, createdAt: new Date(2026, month, 5).toISOString(),
});
const entries = [item(9, "Food", "Need", 100), item(10, "Toys", "Want", 300)];

test("filters, labels and top stat follow the chosen values", () => {
  const filter = { ...EMPTY_FILTER, month: 9 };
  assert.deepEqual(applyFilter(entries, filter), [entries[0]]);
  assert.equal(applyFilter(entries, EMPTY_FILTER), entries);
  assert.equal(summaryLabel(filter, now), "October Spending");
  assert.deepEqual(topStat(entries, EMPTY_FILTER, now), { value: "Toys", caption: "Top Category" });
  const food = { ...EMPTY_FILTER, category: "Food" };
  assert.deepEqual(topStat(applyFilter(entries, food), food, now), {
    value: "October", caption: "Top Month",
  });
});

test("pruneFilter drops values with no entries left", () => {
  const stale = { ...EMPTY_FILTER, category: "Shoes" };
  assert.equal(pruneFilter(stale, entries, now).category, null);
});
