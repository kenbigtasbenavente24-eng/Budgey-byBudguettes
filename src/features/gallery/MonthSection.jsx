// src/features/gallery/MonthSection.jsx
import { formatPeso, formatPesoFull } from "../../shared/money";

// One month's heading and photo grid.
export default function MonthSection({ group, onSelect }) {
  return (
    <div className="month">
      <h2 className="month__head">
        <span>{group.month}, {group.year}</span>
        <span className="month__total" title={formatPesoFull(group.total)}>
          {formatPeso(group.total)}
        </span>
      </h2>
      <div className="grid">
        {group.items.map((e) => (
          <button
            key={e.id}
            className="thumb"
            onClick={() => onSelect(e)}
            aria-label={`${e.name}, ${formatPesoFull(e.amount)}`}
          >
            <img src={e.photo} alt="" />
            <span className="thumb__price">{formatPeso(e.amount)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
