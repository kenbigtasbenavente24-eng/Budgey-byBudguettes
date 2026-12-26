// src/features/recap/slides/BreakdownSlide.jsx
import { peso } from "../recapData";

const BAR_COLORS = ["#ee9a2f", "#c47a1c", "#8c6b3f", "#1f1712", "#1b7a3c"];

// Spending per category. Takes: recap.
export function BreakdownSlide({ recap }) {
  return (
    <div className="rs rs--cream">
      <span className="chip chip--orange">BREAKDOWN</span>
      <h2 className="rs__title rs__rise">Where the money went</h2>

      <ol className="rs__rows">
        {recap.rows.map((row, i) => (
          <li key={row.name}>
            <div className="rs__row">
              <span className="rs__rank">{String(i + 1).padStart(2, "0")}</span>
              <span className="rs__name">{row.name}</span>
              <span className="rs__amount">{peso(row.amount)}</span>
            </div>
            <div className="rs__track">
              <span
                className="rs__fill"
                style={{
                  width: `${Math.max(row.share * 100, 3)}%`,
                  background: BAR_COLORS[i],
                  animationDelay: `${0.15 + i * 0.12}s`,
                }}
              />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
