// src/features/gallery/DetailsCard.jsx
import { formatPesoFull } from "../../shared/money";

import { reasonLabel } from "../tagging/reasons";

// Takes: a date string. Returns: "MM/DD/YYYY" style text.
const formatDate = (iso) => {
  const d = new Date(iso);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${mm}/${dd}/${d.getFullYear()}`;
};

// Details card shown over the gallery for one entry.
export default function DetailsCard({ entry, onClose, onView }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="card"
        role="dialog"
        aria-modal="true"
        aria-label={entry.name}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="card__photo">
          <img src={entry.photo} alt={entry.name} />
          <button
            className="card__close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <div className="card__body">
          <div className="card__row">
            <h3>{entry.name}</h3>
            <strong>{formatPesoFull(entry.amount)}</strong>
          </div>
          <div className="card__row card__row--meta">
            <span>{formatDate(entry.createdAt)}</span>
            <span className="pill">{[entry.tile, reasonLabel(entry.reason)].filter(Boolean).join(" · ")}</span>
          </div>
          <button className="card__view" onClick={onView}>
            View this photo
          </button>
        </div>
      </div>
    </div>
  );
}
