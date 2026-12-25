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

