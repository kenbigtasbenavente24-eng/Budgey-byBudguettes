// src/features/forecast/forecast.js
// Schedule and input for the spending forecast. Pure functions only
// (no React), so they are easy to test.
//
// Team rules:
//  - Months are calendar months.
//  - The first forecast is due on the 1st of the 4th month after the user
//    started (first entry any day in January -> April 1), so there are at
//    least 12 weeks of history to work from. After that a new forecast is due
//    on the 1st of every month (May 1, June 1, ...), so each monthly recap can
//    compare the last forecast with what was actually spent.
//  - Each forecast covers the next 4 weeks.
//  - The backend is stateless: the app sends weekly totals and the user's
//    target, and gets back a verdict (POST /v1/forecast).

export const FIRST_FORECAST_MONTHS = 3; // months of history before the first forecast
export const FORECAST_EVERY_MONTHS = 1; // after the first, a new forecast this often
export const HORIZON_WEEKS = 4;

const DAY_MS = 24 * 60 * 60 * 1000;
// Adds a leading zero: 5 -> "05".
const pad = (n) => String(n).padStart(2, "0");

// Local YYYY-MM-DD. toISOString() would move the day back for users ahead of
// UTC (midnight in the Philippines is the previous day in UTC).
// Takes: a date. Returns: text.
export const toDateKey = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// First day of the month, `offset` months after the month of `d`
const monthStart = (d, offset = 0) =>
  new Date(d.getFullYear(), d.getMonth() + offset, 1);

// Whole days between two dates, by calendar day (ignores time of day)
export const dayDiff = (a, b) =>
  Math.round(
    (Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) -
      Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) /
      DAY_MS
  );

// Every forecast date that has arrived by `now`, oldest first.
// `startedAt` is when the user started (their first entry), as a date or ISO string.
// Returns: a list of dates.
export function dueDates(startedAt, now = new Date()) {
  const started = new Date(startedAt);
  // No start date yet (or an unreadable one): nothing is due. Without this,
  // null would be read as 1970 and every month since then would be "due".
  if (!startedAt || Number.isNaN(started.getTime())) return [];
  const start = monthStart(started);
  const dates = [];
  for (let k = 0; k < 600; k++) {
    const due = monthStart(start, FIRST_FORECAST_MONTHS + FORECAST_EVERY_MONTHS * k);
    if (due > now) break;
    dates.push(due);
  }
  return dates;
}

// The forecast to generate now, or null. If several are overdue (the app was
// not opened for months) only the latest matters. `savedKeys` are the
// date keys (toDateKey) of forecasts that were already generated and saved.
// Returns: a date or null.
export function pendingDue(startedAt, savedKeys = [], now = new Date()) {
  // Only the newest due date counts. An older one that was skipped is never
  // generated later: it would be stale, and it would sit between the saved ones.
  const due = dueDates(startedAt, now);
  if (!due.length) return null;
  const latest = due[due.length - 1];
  return new Set(savedKeys).has(toDateKey(latest)) ? null : latest;
}

// Weekly spending totals up to `due` (the day the forecast is generated).
// Weeks are 7-day blocks that end on the day before `due`, so the newest
// week is always complete. Days left over at the very start are dropped,
// because recent habits matter more than the first few days. Weeks with no
// spending are 0, not missing. Amounts are raw; the backend caps one-off
// big purchases itself.
// Takes: entries, start date, forecast date. Returns: list of weekly pesos.
export function weeklyTotals(entries, startedAt, due) {
  const start = monthStart(new Date(startedAt));
  const weeks = Math.floor(dayDiff(start, due) / 7);
  if (weeks < 1) return [];

  const first = new Date(due.getFullYear(), due.getMonth(), due.getDate() - 7 * weeks);
  const totals = new Array(weeks).fill(0);

  for (const e of entries) {
    const amount = Number(e?.amount);
    const when = new Date(e?.createdAt);
    if (!Number.isFinite(amount) || amount < 0 || Number.isNaN(when.getTime())) continue;
    const week = Math.floor(dayDiff(first, when) / 7);
    if (week >= 0 && week < weeks) totals[week] += amount;
  }

  return totals.map((total, i) => ({
    week_start: toDateKey(
      new Date(first.getFullYear(), first.getMonth(), first.getDate() + 7 * i)
    ),
    total: Math.round(total * 100) / 100,
  }));
}

// (Which forecasts a monthly recap shows is decided in forecastSlide.js, by
// forecastSlideFor(): the new one, and last month's to compare with.)

// The body for POST /v1/forecast
// Takes: entries, start date, forecast date, weekly target.
export function buildForecastRequest(entries, startedAt, due, targetWeekly) {
  const target = Number(targetWeekly);
  if (!(target > 0)) throw new Error("Set a target weekly spending first");
  return {
    weekly_totals: weeklyTotals(entries, startedAt, due),
    horizon: HORIZON_WEEKS,
    target_weekly: target,
  };
}
