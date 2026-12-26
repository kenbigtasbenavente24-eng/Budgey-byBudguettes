import assert from "node:assert/strict";
import { test } from "node:test";
import { buildRecap } from "./recapData.js";

const now = new Date(2026, 11, 22);
const item = (month, day, name, amount, reason) => ({
  name, amount, reason, category: "Food", photo: name,
  createdAt: new Date(2026, month, day).toISOString(),
});

test("recap covers last month only", () => {
  const recap = buildRecap(
    [item(10, 1, "Tea", 100, "Want"), item(10, 2, "Tea", 100, "Want"), item(10, 3, "Rice", 300, "Need"), item(9, 1, "Rice", 50, "Need")],
    now
  );
  assert.equal(recap.label, "November · 2026");
  assert.equal(recap.total, 500);
  assert.equal(recap.snapChange, 200);
  assert.equal(recap.favorite.name, "Tea");
  assert.equal(recap.reasons.wantReward, 40);
  assert.equal(recap.reasons.verdict, "over");
});

test("no recap without entries last month", () => {
  assert.equal(buildRecap([], now), null);
  assert.equal(buildRecap([item(11, 1, "Tea", 100, "Want")], now), null);
});
