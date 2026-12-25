// src/features/gallery/Gallery.jsx
import { formatPeso } from "../../shared/money";
import { useEffect, useMemo, useState } from "react";
import "./Gallery.css";
import icons from "../../shared/icons";
import DetailsCard from "./DetailsCard";
import MonthSection from "./MonthSection";
import PhotoViewer from "./PhotoViewer";
import RecapBanner from "./RecapBanner";
import SpendingSummary from "./SpendingSummary";
import { groupByMonth, spendingStats } from "./galleryData";
import { reasonLabel } from "../tagging/reasons";
import Recap from "../recap/Recap";
import { buildRecap } from "../recap/recapData";
import { forecastSlideFor } from "../forecast/forecastSlide";
import FilterSheet from "./FilterSheet";
import {
  EMPTY_FILTER,
  applyFilter,
  countActive,
  monthLabel,
  repeatNumbers,
  pruneFilter,
  summaryLabel,
  topStat,
} from "./galleryFilter";

// Gallery screen. Takes: entries, settings, forecasts and what each button does.
export default function Gallery({ entries, settings, forecasts, onNavigate, onDelete, onEdit, onTag, onOpenSettings }) {
  const [selected, setSelected] = useState(null);
  const [viewing, setViewing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [recapOpen, setRecapOpen] = useState(false);
  const [filter, setFilter] = useState(EMPTY_FILTER);
  const [filterOpen, setFilterOpen] = useState(false);
  // Drop a chosen value that has no entries left (e.g. its last photo was deleted)
  const activeFilter = useMemo(() => pruneFilter(filter, entries), [filter, entries]);
  const filtering = countActive(activeFilter) > 0;
  const visible = useMemo(() => applyFilter(entries, activeFilter), [entries, activeFilter]);
  const recap = useMemo(() => buildRecap(entries, new Date()), [entries]);
  // The recap's forecast slide (graph + notes), or null when this is not a forecast month
  const forecast = useMemo(
    () => forecastSlideFor(recap, forecasts, settings, entries),
    [recap, forecasts, settings, entries]
  );

  const groups = useMemo(() => groupByMonth(visible), [visible]);
  const stats = useMemo(() => spendingStats(visible), [visible]);

  // With no filter (or just the current month) the header covers this month only.
  const today = new Date();
  const thisMonth = Object.entries(activeFilter).every(([k, v]) =>
    v === null ||
    (k === "month" && Number(v) === today.getMonth() + 1) ||
    (k === "year" && Number(v) === today.getFullYear()));
  const inMonth = (e, d) => {
    const c = new Date(e.createdAt);
    return c.getFullYear() === d.getFullYear() && c.getMonth() === d.getMonth();
  };
  const headEntries = thisMonth ? entries.filter((e) => inMonth(e, today)) : visible;

  // Same day last month, or its last day if that month is shorter.
  const lastDay = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
  const then = new Date(today.getFullYear(), today.getMonth() - 1, Math.min(today.getDate(), lastDay));
  const earlier = thisMonth
    ? entries.filter((e) => inMonth(e, then) && new Date(e.createdAt).getDate() <= then.getDate())
    : [];
  const compare = earlier.length
    ? `vs ${formatPeso(spendingStats(earlier).total)} by ${then.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
    : null;

  // Header text. The small stat shows whatever you are not filtering by.
  const heading = useMemo(() => summaryLabel(activeFilter, new Date()), [activeFilter]);
  const counts = {};
  headEntries.forEach((e) => e.tile && (counts[e.tile] = (counts[e.tile] || 0) + 1));
  const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const top = best ? { value: best[0], caption: "Top reason" }
    : headEntries.length ? topStat(headEntries, activeFilter, today)
    : { value: "None yet", caption: "Top reason" };
  const repeats = useMemo(() => repeatNumbers(entries), [entries]);
  const now = new Date();
  const chips = Object.entries(activeFilter).filter(([, v]) => v !== null).map(([k, v]) => ({
    key: k,
    label: k === "month" ? monthLabel(`${activeFilter.year ?? now.getFullYear()}-${v}`, now)
      : k === "why" ? v[0] + (v.length > 1 ? ` +${v.length - 1}` : "")
      : k === "reason" ? reasonLabel(v)
      : k === "repeats" ? "Repeats only" : String(v),
  }));

  // Escape closes the newest layer first
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (filterOpen) setFilterOpen(false);
      else if (confirming) setConfirming(false);
      else if (viewing) setViewing(false);
      else setSelected(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [viewing, confirming, filterOpen]);

  // Side effects: deletes the open entry and closes the viewer.
  const confirmDelete = () => {
    onDelete?.(selected.id);
    setConfirming(false);
    setViewing(false);
    setSelected(null);
  };

  return (
    <main className="gallery">
      <SpendingSummary
        heading={thisMonth ? "This month so far" : heading}
        compare={compare}
        stats={spendingStats(headEntries)}
        top={top}
        activeCount={countActive(activeFilter)}
        onNavigate={onNavigate}
        onOpenFilter={() => setFilterOpen(true)}
        onOpenSettings={onOpenSettings}
      />

      <section className="gallery__body">
        {chips.length > 0 && (
          <div className="chips">
            {chips.map((c) => (
              <button key={c.key} aria-label={`Remove filter ${c.label}`}
                onClick={() => setFilter({ ...activeFilter, [c.key]: null })}>{c.label} ×</button>
            ))}
          </div>
        )}
        {entries.length === 0 ? (
          <div className="empty">
            <img src={icons.emptyGallery} width="150" height="130" alt="" />
            <p>The photos you took in this app will show up here</p>
          </div>
        ) : visible.length === 0 ? (
          <div className="empty">
            <img src={icons.emptyGallery} width="150" height="130" alt="" />
            <p>No purchases match these filters</p>
            <button className="empty__btn" onClick={() => setFilter(EMPTY_FILTER)}>
              Clear filters
            </button>
          </div>
        ) : (
          <>
            {recap && !filtering && (
              <RecapBanner recap={recap} onOpen={() => setRecapOpen(true)} />
            )}

            {groups.map((g) => (
              <MonthSection key={g.key} group={g} repeats={repeats} onSelect={setSelected} />
            ))}
          </>
        )}
      </section>

      {recapOpen && recap && (
      <Recap onTag={onTag} recap={recap} forecast={forecast} onClose={() => setRecapOpen(false)} />
)}

      {filterOpen && (
        <FilterSheet
          entries={entries}
          filter={activeFilter}
          resultCount={visible.length}
          resultTotal={stats.total}
          onChange={setFilter}
          onClose={() => setFilterOpen(false)}
        />
      )}

      {/* Details card */}
      {selected && (
        <DetailsCard
          entry={selected}
          onClose={() => setSelected(null)}
          onView={() => setViewing(true)}
        />
      )}

      {/* Full photo screen */}
      {selected && viewing && (
        <PhotoViewer
          entry={selected}
          confirming={confirming}
          onBack={() => setViewing(false)}
          onDelete={() => setConfirming(true)}
          onCancelDelete={() => setConfirming(false)}
          onConfirmDelete={confirmDelete}
          onEdit={onEdit}
        />
      )}
    </main>
  );
}
