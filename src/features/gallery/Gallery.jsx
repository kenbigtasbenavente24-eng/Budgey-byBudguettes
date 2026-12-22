import { useEffect, useMemo, useState } from "react";
import "./Gallery.css";
import icons from "../../shared/icons";
import { formatPeso, formatPesoFull } from "../../shared/money";
import Recap from "../recap/Recap";
import { buildRecap } from "../recap/recapData";
import { forecastSlideFor } from "../forecast/forecastSlide";
import FilterSheet from "./FilterSheet";
import {
  MONTHS,
  EMPTY_FILTER,
  applyFilter,
  countActive,
  pruneFilter,
  summaryLabel,
  topStat,
} from "./galleryFilter";

const REASON_ORDER = ["Need", "Reward", "Want"];

const formatDate = (iso) => {
  const d = new Date(iso);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${mm}/${dd}/${d.getFullYear()}`;
};

const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

export default function Gallery({ entries, settings, forecasts, onNavigate, onDelete, onEdit, onOpenSettings }) {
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

  // Group photos by month, newest first
  const groups = useMemo(() => {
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
  }, [visible]);

  // Spending summary: total and split by reason, for what is showing
  const stats = useMemo(() => {
    const byReason = { Need: 0, Reward: 0, Want: 0 };
    let total = 0;

    visible.forEach((e) => {
      total += e.amount;
      if (e.reason in byReason) byReason[e.reason] += e.amount;
    });

    return { total, byReason };
  }, [visible]);

  // Header text. The small stat shows whatever you are not filtering by.
  const heading = useMemo(() => summaryLabel(activeFilter, new Date()), [activeFilter]);
  const top = useMemo(
    () => topStat(visible, activeFilter, new Date()),
    [visible, activeFilter]
  );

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

  const confirmDelete = () => {
    onDelete?.(selected.id);
    setConfirming(false);
    setViewing(false);
    setSelected(null);
  };

  const selDate = selected ? new Date(selected.createdAt) : null;

  return (
    <main className="gallery">
      <header className="gallery__head">
        <div className="gallery__titlebar">
          <h1 className="gallery__title">Spending Summary</h1>
          <div className="gallery__actions">
            <button
              className="gallery__add"
              onClick={() => onNavigate("camera")}
              aria-label="Take a photo"
            >
              <img src={icons.addPhoto} width="22" height="22" alt="" />
            </button>
            <button
              className="gallery__filter"
              onClick={() => setFilterOpen(true)}
              aria-label={filtering ? `Filter, ${countActive(activeFilter)} active` : "Filter"}
              aria-haspopup="dialog"
            >
              <img src={icons.filter} width="24" height="24" alt="" />
              {filtering && <i className="gallery__filter-dot" aria-hidden="true" />}
            </button>
            <button
              className="gallery__settings"
              onClick={onOpenSettings}
              aria-label="Settings"
            >
              <img src={icons.settings} width="26" height="26" alt="" />
            </button>
          </div>
        </div>

        <p className="gallery__label">{heading}</p>
        <div className="gallery__total">
          <strong title={formatPesoFull(stats.total)}>{formatPeso(stats.total)}</strong>
          <div className="gallery__top">
            <b title={top.value}>{top.value}</b>
            <span>{top.caption}</span>
          </div>
        </div>

        <div
          className="bar"
          role="img"
          aria-label="Spending split by reason: need, reward, want"
        >
          {stats.total > 0 &&
            REASON_ORDER.filter((r) => stats.byReason[r] > 0).map((r) => (
              <span
                key={r}
                className={`bar__seg bar__seg--${r.toLowerCase()}`}
                style={{ flexGrow: stats.byReason[r] }}
              />
            ))}
        </div>

        <ul className="legend">
          {REASON_ORDER.map((r) => (
            <li key={r}>
              <i className={`dot dot--${r.toLowerCase()}`} />
              {r}
            </li>
          ))}
        </ul>
      </header>

            <section className="gallery__body">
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
              <button className="recap-banner" onClick={() => setRecapOpen(true)}>
                <span className="recap-banner__logo" aria-hidden="true">b.</span>
                <span className="recap-banner__text">
                  <b>Your {recap.label.replace(" · ", " ")} recap</b>
                  <small>See your spending story</small>
                </span>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 12h16M14 6l6 6-6 6" />
                </svg>
              </button>
            )}

            {groups.map((g) => (
              <div key={g.key} className="month">
                <h2 className="month__head">
                  <span>{g.month}, {g.year}</span>
                  <span className="month__total" title={formatPesoFull(g.total)}>
                    {formatPeso(g.total)}
                  </span>
                </h2>
                <div className="grid">
                  {g.items.map((e) => (
                    <button
                      key={e.id}
                      className="thumb"
                      onClick={() => setSelected(e)}
                      aria-label={`${e.name}, ${formatPesoFull(e.amount)}`}
                    >
                      <img src={e.photo} alt="" />
                      <span className="thumb__price">{formatPeso(e.amount)}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </section>

      {recapOpen && recap && (
      <Recap recap={recap} forecast={forecast} onClose={() => setRecapOpen(false)} />
)}

      {filterOpen && (
        <FilterSheet
          entries={entries}
          filter={activeFilter}
          resultCount={visible.length}
          onChange={setFilter}
          onClose={() => setFilterOpen(false)}
        />
      )}

      {/* Details card */}
      {selected && (
        <div className="overlay" onClick={() => setSelected(null)}>
          <div
            className="card"
            role="dialog"
            aria-modal="true"
            aria-label={selected.name}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="card__photo">
              <img src={selected.photo} alt={selected.name} />
              <button
                className="card__close"
                onClick={() => setSelected(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="card__body">
              <div className="card__row">
                <h3>{selected.name}</h3>
                <strong>{formatPesoFull(selected.amount)}</strong>
              </div>
              <div className="card__row card__row--meta">
                <span>{formatDate(selected.createdAt)}</span>
                <span className="pill">{selected.reason}</span>
              </div>
              <button className="card__view" onClick={() => setViewing(true)}>
                View this photo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full photo screen */}
      {selected && viewing && (
        <div className="viewer" role="dialog" aria-modal="true" aria-label="Photo">
          <header className="viewer__head">
            <button
              className="viewer__back"
              onClick={() => setViewing(false)}
              aria-label="Back"
            >
              <svg width="34" height="24" viewBox="0 0 34 24" fill="none"
                   stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                   strokeLinejoin="round" aria-hidden="true">
                <path d="M32 12H3" />
                <path d="M12 3 3 12l9 9" />
              </svg>
            </button>
            <div>
              <strong>
                {MONTHS[selDate.getMonth()]}, {selDate.getFullYear()}
              </strong>
              <span>{formatTime(selected.createdAt)}</span>
            </div>
          </header>

          <div className="viewer__photo">
            <img src={selected.photo} alt={selected.name} />
          </div>

          <footer className="viewer__bar">
            <button onClick={() => setConfirming(true)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M9 2h6l1 2h4a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2h4l1-2z" />
                <path d="M5 8h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 8zm4 3v8h2v-8H9zm4 0v8h2v-8h-2z" fillRule="evenodd" />
              </svg>
              Delete
            </button>
            <button onClick={() => onEdit?.(selected)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                   strokeLinejoin="round" aria-hidden="true">
                <path d="M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" />
                <path d="M18.4 2.6a2 2 0 0 1 2.9 2.9L12 14.8 8 16l1.2-4 9.2-9.4z" />
              </svg>
              Edit Details
            </button>
          </footer>

          {confirming && (
            <div className="confirm" onClick={() => setConfirming(false)}>
              <div
                className="confirm__box"
                role="alertdialog"
                aria-label="Delete selected item?"
                onClick={(e) => e.stopPropagation()}
              >
                <p>Delete selected item?</p>
                <div className="confirm__actions">
                  <button onClick={() => setConfirming(false)}>CANCEL</button>
                  <button className="is-danger" onClick={confirmDelete}>
                    DELETE
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}