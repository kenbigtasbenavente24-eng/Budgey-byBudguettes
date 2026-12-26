import assert from "node:assert/strict";
import { test } from "node:test";
import { formatPeso, formatPesoFull } from "./money.js";

test("formatPeso shortens large amounts", () => {
  assert.equal(formatPeso(948.33), "₱948.33");
  assert.equal(formatPeso(12345.67), "₱12,346");
  assert.equal(formatPeso(500000), "₱500K");
  assert.equal(formatPeso(999950), "₱1M");
  assert.equal(formatPeso("abc"), "₱0");
});

test("formatPesoFull keeps centavos", () => {
  assert.equal(formatPesoFull(1234567.5), "₱1,234,567.5");
});
