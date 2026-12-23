// src/storage/migrate.js
// One-time copy from localStorage into IndexedDB. It only reads localStorage:
// the old data is left there.
import { db } from "./db.js";
import { dataUrlToBlob, toRecord } from "./photos.js";
import { loadForecasts } from "./forecastStore.js";
import { loadSettings } from "./settingsStore.js";

// Throws if the saved entries can't be read, so they are never treated as empty
// Takes: nothing. Returns: the old entries, each with a unique id.
function readOldEntries() {
  const raw = localStorage.getItem("budgey:entries");
  const list = raw ? JSON.parse(raw) : [];
  if (!Array.isArray(list)) throw new Error("Saved entries are not a list");
  // The database needs a unique id for each entry
  const seen = new Set();
  return list.map((e, i) => {
    const id = e.id && !seen.has(e.id) ? e.id : `migrated-${i}-${Date.now()}`;
    seen.add(id);
    return { ...e, id };
  });
}

// Same fields, and for photos the same bytes
// Checks that a copied entry matches the original.
// Takes: the database record and the old entry. Returns: a promise of true or false.
async function sameEntry(saved, old) {
  if (!saved) return false;
  const { photo: a, ...savedRest } = saved;
  const { photo: b, ...oldRest } = old;
  const text = (o) => JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k]]));
  if (text(savedRest) !== text(oldRest)) return false;
  if (typeof b !== "string" || !b.startsWith("data:")) return a === b;
  const expected = dataUrlToBlob(b);
  if (a.type !== expected.type || a.size !== expected.size) return false;
  const [x, y] = await Promise.all([a.arrayBuffer(), expected.arrayBuffer()]);
  const other = new Uint8Array(y);
  return new Uint8Array(x).every((byte, i) => byte === other[i]);
}

// Copies everything, reads it back, and marks the migration done only if it
// matches. Throws otherwise; the next app start tries again.
// Takes: nothing. Returns: a promise.
// Side effects: replaces the database contents; never changes localStorage.
export async function migrate() {
  const entries = readOldEntries();
  const records = entries.map(toRecord);
  const order = entries.map((e) => e.id);
  const settings = loadSettings();
  const forecasts = loadForecasts();

  await db.transaction("rw", db.entries, db.kv, async () => {
    await db.entries.clear();
    await db.entries.bulkAdd(records);
    await db.kv.bulkPut([
      { key: "order", value: order },
      { key: "settings", value: settings },
      { key: "forecasts", value: forecasts },
    ]);
  });

  const saved = await db.entries.bulkGet(order);
  if ((await db.entries.count()) !== entries.length) {
    throw new Error("Migration check failed: entry count differs");
  }
  for (let i = 0; i < entries.length; i++) {
    if (!(await sameEntry(saved[i], entries[i]))) {
      throw new Error(`Migration check failed at entry ${entries[i].id}`);
    }
  }
  for (const [key, value] of Object.entries({ order, settings, forecasts })) {
    if (JSON.stringify((await db.kv.get(key)).value) !== JSON.stringify(value)) {
      throw new Error(`Migration check failed: ${key}`);
    }
  }
  await db.kv.put({ key: "migrated", value: new Date().toISOString() });
}
