// src/features/tagging/ReasonPicker.jsx
import { REASONS } from "./reasons";

// One button that cycles through the reasons.
// Takes: which reason is chosen, and what a tap does.
export default function ReasonPicker({ index, onCycle }) {
  const reason = REASONS[index];
  return (
    <div className="field">
      <span className="field__label">REASON</span>
      <div className="reason">
        <div className="reason__text">
          <strong>What's your reason for purchase?</strong>
          <small>Build mindful spending habits</small>
        </div>
        <button
          type="button"
          className={`reason__btn reason__btn--${reason.key}`}
          onClick={onCycle}
          aria-label={`Reason: ${reason.label}. Tap to change`}
        >
          {reason.label}
          <span className="reason__dots" aria-hidden="true">
            {REASONS.map((r, i) => (
              <i key={r.key} className={i === index ? "on" : ""} />
            ))}
          </span>
        </button>
      </div>
    </div>
  );
}
