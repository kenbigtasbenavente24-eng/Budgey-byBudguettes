import { REASONS, TILES } from "./reasons";

const HINTS = {
  "Treat myself": "A small reward", "Stressed or down": "Needed a break",
  "Feeling good": "In a happy mood", "Bored": "Just passing time",
  "Bargain": "It was on sale", "With friends": "A social plan",
  "Got curious": "Wanted to try it", "Gift or occasion": "For someone or an event",
};

// Left column: emotion. Right column: situation. One tile at most; tap again to skip.
export function TilePicker({ tile, onTile }) {
  return (
    <div className="tiles" role="group" aria-label="What was going on? Pick one, or skip">
      {Object.values(TILES).flat().map((n) => (
        <button type="button" key={n} aria-pressed={tile === n}
          onClick={() => onTile(tile === n ? null : n)}>
          <strong>{n}</strong>
          <small>{HINTS[n]}</small>
        </button>
      ))}
    </div>
  );
}

// How necessary it was.
export default function ReasonPicker({ reason, onReason }) {
  return (
      <div className="field" role="group" aria-label="How necessary was it?">
        <span className="field__label">How necessary was it?</span>
        <div className="choices">
          {REASONS.map((r) => (
            <button type="button" key={r.key} aria-pressed={reason === r.value}
              onClick={() => onReason(r.value)}>{r.label}</button>
          ))}
        </div>
        <small>{REASONS.map((r) => `${r.label}: ${r.hint}`).join(" ")}</small>
      </div>
  );
}
