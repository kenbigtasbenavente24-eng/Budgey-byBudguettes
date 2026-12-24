import { useState } from "react";
import { peso } from "../recapData";

// One slide for all the habits; each line shows only when there is enough data.
export function HabitsSlide({ recap }) {
  const { week: w, pattern: p, small, trigger, month, year } = recap;
  const monthName = new Date(year, month - 1).toLocaleString("en-US", { month: "long" });
  return (
    <div className="habit">
      <span className="habit__tag">YOUR SPENDING HABITS</span>
      {w && <h2>During the {w.week} week of {monthName}, you logged {w.count} {w.category} purchases costing {peso(w.amount)}.</h2>}
      {w && <div className="habit__photos habit__photos--strip">{w.photos.map((src, i) => <img key={i} src={src} alt="" />)}</div>}
      {p?.day && <p className="habit__line">You bought the most on {p.day.name}s.</p>}
      {p?.rise ? <p className="habit__line">In the last 3 months, your first-week daily spending was about {p.rise}% higher.</p>
        : p?.firstWeek && <p className="habit__line">Your first week ran higher in {p.firstWeek} of the last 3 months.</p>}
      <div className="habit__cards">
        {small && <div><b>Small buys</b>{small.count} under ₱100 added up to {peso(small.amount)}.</div>}
        {trigger && <div><b>Trigger</b>{trigger.count} Just because buys were tagged {trigger.tile}.</div>}
      </div>
    </div>
  );
}

export function WhySlide({ recap }) {
  const [by, setBy] = useState("amount");
  const rows = [...recap.why].sort((a, b) => b[by] - a[by]);
  const max = Math.max(...rows.map((r) => r[by]), 1);
  return (
    <div className="habit">
      <span className="habit__tag">WHY</span>
      <h2>What was behind your spending?</h2>
      <p>Based on the reasons you tagged.</p>
      <div className="why__toggle">
        {["amount", "count"].map((k) => (
          <button type="button" key={k} aria-pressed={by === k} onClick={() => setBy(k)}>By {k}</button>
        ))}
      </div>
      {rows.slice(0, 5).map((r) => (
        <div key={r.name} className="habit__row">
          <b>{r.name}</b>
          <small>{r.count} {r.count === 1 ? "snap" : "snaps"}{r.count > 0 && ` · ${peso(r.amount)}`}</small>
          <span><i style={{ width: `${(r[by] / max) * 100}%` }} /></span>
        </div>
      ))}
      <p className="why__hint">Tag a reason on each snap and this slide gets richer.</p>
    </div>
  );
}
