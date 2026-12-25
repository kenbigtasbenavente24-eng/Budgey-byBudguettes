// src/features/recap/slides/SaysSlide.jsx
import { useState } from "react";
import { shareRecapCard } from "../recapShare";
import { ShareIcon } from "../icons";
import { peso } from "../recapData";

// Last slide: Budgey's message and pie chart. Takes: recap, close action.
export function SaysSlide({ recap, onClose }) {
  const [status, setStatus] = useState("idle"); // idle | working | downloaded | error

  const [hideAmounts, setHide] = useState(false);
  const [feel, setFeel] = useState(null); // a moment to reflect; not saved
  const { biggest, total } = recap;
  // Whichever weighs more on the month: the biggest buy, or all buys under ₱100 together
  const smallWins = recap.small && recap.small.amount > biggest.amount;
  const focus = smallWins
    ? { name: `${recap.small.count} small buys`, amount: recap.small.amount }
    : biggest;
  const pct = total ? Math.round((focus.amount / total) * 100) : 0;
  const month = new Date(recap.year, recap.month - 1).toLocaleString("en-US", { month: "long" });

  // Side effects: makes the share card and updates the button text.
  const share = async () => {
    setStatus("working");
    try {
      const result = await shareRecapCard({ ...recap, hideAmounts });
      setStatus(result === "downloaded" ? "downloaded" : "idle");
    } catch (err) {
      console.warn("Could not make the share card:", err);
      setStatus("error");
    }
  };

  const label = {
    idle: "Save & Share Card",
    working: "Preparing…",
    downloaded: "Saved to your device",
    error: "Couldn't make the card. Try again",
  }[status];

  return (
    <div className="rs rs--dark rs--says">
      <span className="chip chip--orange">BUDGEY SAYS</span>
      <h2 className="says__title">
        {smallWins ? "Purchases under ₱100" : "One purchase"} made up {pct}% of {month}.
      </h2>
      <div className="says__chart">
        <div className="says__donut" role="img" aria-label={`${focus.name}: ${pct}% of ${month}`}
          style={{ background: `conic-gradient(#ee9a30 ${pct}%, #187a36 0)` }} />
        <ul>
          <li><i style={{ background: "#ee9a30" }} />{focus.name}<b>{peso(focus.amount)}</b></li>
          <li><i style={{ background: "#187a36" }} />Rest of {month}<b>{peso(total - focus.amount)}</b></li>
        </ul>
      </div>
      <div className="says__box">
        <small>A QUICK LOOK BACK</small>
        <b>How {smallWins ? "do" : "does"} the {peso(focus.amount)} {smallWins ? "in small buys " : ""}feel now?</b>
        <div className="says__feel">
          {["Glad", "Okay", "Not sure"].map((f) => (
            <button type="button" key={f} aria-pressed={feel === f} onClick={() => setFeel(feel === f ? null : f)}>{f}</button>
          ))}
        </div>
        <small>Optional. You can skip this.</small>
      </div>
      <div className="says__box">Next month: try tagging a reason on each snap.</div>
      <label className="says__hide">
        <input type="checkbox" checked={hideAmounts} onChange={(e) => setHide(e.target.checked)} />
        Hide amounts on the shared card
      </label>

      <div className="rs__actions">
        <button className="btn btn--solid" onClick={share} disabled={status === "working"}>
          <ShareIcon /> {label}
        </button>
        <button className="btn btn--ghost" onClick={onClose}>
          Back to Feed
        </button>
      </div>
    </div>
  );
}
