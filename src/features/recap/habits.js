// Numbers for the Why, busiest week and pattern slides. Pure functions.
import { normalizeCategory } from "../../shared/categories.js";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKS = ["1st", "2nd", "3rd", "4th"]; // days 29 to 31 count in the 4th
const weekOf = (e) => Math.min(3, Math.floor((new Date(e.createdAt).getDate() - 1) / 7));
const sum = (l) => l.reduce((t, e) => t + e.amount, 0);
const group = (list, key) => {
  const m = new Map();
  list.forEach((e) => m.set(key(e), [...(m.get(key(e)) || []), e]));
  return [...m].sort((a, b) => b[1].length - a[1].length || sum(b[1]) - sum(a[1]));
};

export function why(items) {
  const rows = group(items, (e) => e.tile || "No reason tagged")
    .map(([name, l]) => ({ name, count: l.length, amount: sum(l) }))
    .sort((a, b) => b.amount - a.amount);
  if (!rows.some((r) => r.name === "No reason tagged")) rows.push({ name: "No reason tagged", count: 0, amount: 0 });
  return rows;
}

// Most repeated category within one week. Null unless it has 2+ purchases.
export function busiestWeek(items) {
  const [key, list] = group(items, (e) => `${weekOf(e)}|${normalizeCategory(e.category)}`)[0];
  if (list.length < 2) return null;
  const [week, category] = key.split("|");
  return { week: WEEKS[week], category, count: list.length, amount: sum(list),
    photos: list.map((e) => e.photo).filter(Boolean).slice(0, 4) };
}

// Weekday needs 8+ purchases over 3+ weeks and a clear winner.
// First-week pattern needs 3 months with purchases.
export function pattern(items, entries, year, month) {
  let day = null;
  if (items.length >= 8 && new Set(items.map(weekOf)).size >= 3) {
    const [a, b] = group(items, (e) => new Date(e.createdAt).getDay());
    if (a[1].length > (b?.[1].length ?? 0)) day = { name: DAYS[a[0]], count: a[1].length };
  }
  const months = [0, 1, 2].map((back) => {
    const m = new Date(year, month - back, 1);
    return entries.filter((e) => {
      const c = new Date(e.createdAt);
      return c.getFullYear() === m.getFullYear() && c.getMonth() === m.getMonth();
    });
  });
  let firstWeek = null;
  if (months.every((l) => l.length)) {
    const higher = months.filter((l) =>
      sum(l.filter((e) => weekOf(e) === 0)) > sum(l.filter((e) => weekOf(e) > 0)) / 3).length;
    if (higher >= 2) firstWeek = higher;
  }
  // Average % by which a first-week day outspends a later day, over 3 months
  let rise = null;
  if (firstWeek) {
    let first = 0, rest = 0, restDays = 0;
    months.forEach((l, back) => {
      first += sum(l.filter((e) => weekOf(e) === 0));
      rest += sum(l.filter((e) => weekOf(e) > 0));
      restDays += new Date(year, month - back + 1, 0).getDate() - 7;
    });
    const pct = rest ? Math.round((first / 21 / (rest / restDays) - 1) * 100) : 0;
    if (pct > 0) rise = pct;
  }
  return day || firstWeek ? { day, firstWeek, rise } : null;
}

// Purchases under ₱100 (needs 3+), and the tag most often on "Just because" buys (2+).
export function smallBuys(items) {
  const list = items.filter((e) => e.amount < 100);
  return list.length >= 3 ? { count: list.length, amount: sum(list) } : null;
}
export function trigger(items) {
  const tagged = items.filter((e) => e.reason === "Want" && e.tile);
  if (!tagged.length) return null;
  const [[tile, list], next] = group(tagged, (e) => e.tile);
  return list.length >= 2 && list.length > (next?.[1].length ?? 0) ? { tile, count: list.length } : null;
}
