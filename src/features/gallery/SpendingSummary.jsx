// src/features/gallery/SpendingSummary.jsx
import icons from "../../shared/icons";
import { formatPeso, formatPesoFull } from "../../shared/money";

import { reasonLabel } from "../tagging/reasons";

const REASON_ORDER = ["Need", "Reward", "Want"];

// The gallery header: action buttons, total, top stat and the split by reason.
export default function SpendingSummary({
  heading,
  compare,
  stats,
  top,
  activeCount,
  onNavigate,
  onOpenFilter,
  onOpenSettings,
}) {
  return (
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
            onClick={onOpenFilter}
            aria-label={activeCount > 0 ? `Filter, ${activeCount} active` : "Filter"}
            aria-haspopup="dialog"
          >
            <img src={icons.filter} width="24" height="24" alt="" />
            {activeCount > 0 && <i className="gallery__filter-dot" aria-hidden="true" />}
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
        <div>
          <strong title={formatPesoFull(stats.total)}>{formatPeso(stats.total)}</strong>
          {compare && <small className="gallery__compare">{compare}</small>}
        </div>
        <div className="gallery__top">
          <span>{top.caption}</span>
          <b title={top.value}>{top.value}</b>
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
            {reasonLabel(r)}
          </li>
        ))}
      </ul>
    </header>
  );
}
