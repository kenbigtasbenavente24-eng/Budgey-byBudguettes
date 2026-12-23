import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeSeed } from "./mergeSeed.js";

const item = (name, day) => ({ name, amount: 10, createdAt: `2026-11-0${day}T09:00:00.000Z` });

test("importing keeps existing entries, newest first, without duplicates", () => {
  const mine = [item("my photo", 5)];
  const seed = [item("seed a", 1), item("seed b", 8)];
  const merged = mergeSeed(mine, seed);
  assert.deepEqual(merged.map((e) => e.name), ["seed b", "my photo", "seed a"]);
  assert.deepEqual(mergeSeed(merged, seed), merged);
});
