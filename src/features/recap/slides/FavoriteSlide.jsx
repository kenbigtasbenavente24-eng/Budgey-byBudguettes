// src/features/recap/slides/FavoriteSlide.jsx
import { peso } from "../recapData";
import { StarIcon } from "../icons";

// Most logged item (or biggest buy). Takes: recap.
export function FavoriteSlide({ recap }) {
  const f = recap.favorite;
  return (
    <div className="rs rs--dark">
      <div className="rs__photo">
        <img src={f.photo} alt={f.name} />
        <span className="chip chip--float"><StarIcon /> {f.badge}</span>
      </div>

      <p className="rs__eyebrow rs__eyebrow--soft">{f.label.toUpperCase()}</p>
      <h2 className="rs__item rs__rise">{f.name}</h2>
      <span className="chip chip--outline">{f.category}</span>

      <dl className="rs__stats">
        <div>
          <dt>TIMEFRAME</dt>
          <dd>{f.timeframe}</dd>
        </div>
        <div>
          <dt>SPENT</dt>
          <dd className="is-accent">{peso(f.spent)}</dd>
        </div>
        <div>
          <dt>SNAPS</dt>
          <dd className="is-accent">{f.snaps} {f.snaps === 1 ? "photo" : "photos"}</dd>
        </div>
      </dl>
    </div>
  );
}
