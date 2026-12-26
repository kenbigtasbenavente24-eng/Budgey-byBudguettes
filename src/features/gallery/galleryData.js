// src/features/gallery/galleryData.js
import { MONTHS } from "./galleryFilter.js";

// Group photos by month, newest first
// Takes: the entries showing. Returns: one group per month.
export function groupByMonth(visible) {
  const map = new Map();
  [...visible]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .forEach((e) => {
      const d = new Date(e.createdAt);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          month: MONTHS[d.getMonth()],
          year: d.getFullYear(),
          items: [],
          total: 0,
        });
      }
      const group = map.get(key);
      group.items.push(e);
      group.total += e.amount;
    });
  return [...map.values()];
}

// Spending summary: total and split by reason, for what is showing
// Takes: the entries showing. Returns: the totals.
export function spendingStats(visible) {
  const byReason = { Need: 0, Reward: 0, Want: 0 };
  let total = 0;

  visible.forEach((e) => {
    total += e.amount;
    if (e.reason in byReason) byReason[e.reason] += e.amount;
  });

  return { total, byReason };
}
