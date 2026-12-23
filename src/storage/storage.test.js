import "fake-indexeddb/auto";
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { db } from "./db.js";
import { loadData, saveEntries } from "./index.js";

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, String(v)),
};
const photo = "data:image/jpeg;base64," + btoa("fake photo");
const entry = (id, category) => ({
  id, name: id, amount: 10, category, reason: "Need", photo, createdAt: "2026-11-01T00:00:00.000Z",
});
const old = JSON.stringify([entry("b", "Food"), entry("a", "Apparel")]);

beforeEach(async () => {
  await Promise.all([db.entries.clear(), db.kv.clear()]);
  store.clear();
});

test("migrates entries in order, with photos as Blobs, and keeps the old data", async () => {
  store.set("budgey:entries", old);
  store.set("budgey:settings", '{"targetWeekly":500,"startedAt":"2026-11-01T00:00:00.000Z"}');
  const data = await loadData();
  assert.deepEqual(data.entries.map((e) => [e.id, e.category]), [["b", "Food"], ["a", "Clothing"]]);
  assert.equal(data.settings.targetWeekly, 500);
  const blob = (await db.entries.get("a")).photo;
  assert.equal(await blob.text(), "fake photo");
  assert.equal(store.get("budgey:entries"), old);
});

test("saves adds, edits and deletes, and does not migrate twice", async () => {
  store.set("budgey:entries", old);
  const { entries } = await loadData();
  await saveEntries([entry("c", "Food"), { ...entries[0], name: "edited" }]);
  const again = await loadData();
  assert.deepEqual(again.entries.map((e) => e.name), ["c", "edited"]);
  assert.equal(await (await db.entries.get("b")).photo.text(), "fake photo");
});

test("unreadable old data is kept and not marked as migrated", async () => {
  store.set("budgey:entries", "{broken");
  await loadData();
  assert.equal(store.get("budgey:entries.unreadable"), "{broken");
  assert.equal(await db.kv.get("migrated"), undefined);
});

test("a fresh install starts empty", async () => {
  assert.deepEqual((await loadData()).entries, []);
});
