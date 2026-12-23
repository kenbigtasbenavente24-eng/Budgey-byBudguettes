// src/storage/db.js
// The IndexedDB database. "entries" holds one record per entry; "kv" holds
// the entry order (newest first), settings, forecasts and the migration mark.
// budgeyfill.js writes to these tables too, so change both together.
import Dexie from "dexie";

export const db = new Dexie("budgey");
db.version(1).stores({ entries: "id", kv: "key" });
