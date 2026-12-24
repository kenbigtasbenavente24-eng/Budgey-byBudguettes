// src/features/gallery/MonthSection.jsx
import { formatPeso, formatPesoFull } from "../../shared/money";

const ordinal = (n) =>
  n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");

// One month's heading and photo grid.
export default function MonthSection({ group, repeats, onSelect }) {
  return (
    <div className="month">
      <h2 className="month__head">
        <span>{group.month}, {group.year}</span>
        <span className="month__total" title={formatPesoFull(group.total)}>
          {group.items.length} {group.items.length === 1 ? "snap" : "snaps"} · {formatPeso(group.total)}
        </span>
      </h2>
      <div className="grid">
        {group.items.map((e) => (
          <div className="snap" key={e.id}>
          <button
            key={e.id}
            className="thumb"
            onClick={() => onSelect(e)}
            aria-label={`${e.name}, ${formatPesoFull(e.amount)}`}
          >
            <img src={e.photo} alt="" />
            <span className="thumb__price">{formatPeso(e.amount)}</span>
            {repeats.get(e.id) > 1 && <span className="thumb__nth">{ordinal(repeats.get(e.id))}</span>}
          </button>
          </div>
        ))}
      </div>
    </div>
  );
}
