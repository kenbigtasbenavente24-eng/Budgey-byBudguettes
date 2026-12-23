// src/features/tagging/ClassifyPill.jsx
// Budgey is "confident" at or above this (same 85% the backend uses)
const CONFIDENT = 0.85;

// Small pill on the photo: what Budgey thinks it is, and how sure it is
// Takes: the classifier's state.
export default function ClassifyPill({ classification }) {
  if (!classification || classification.status === "error") return null;

  if (classification.status === "loading") {
    return (
      <div className="ai-pill" role="status" aria-live="polite">
        <i className="ai-pill__dot ai-pill__dot--loading" />
        <span>Analyzing photo…</span>
      </div>
    );
  }

  const { category, confidence } = classification;
  const pct = confidence == null ? null : Math.round(confidence * 100);
  const sure = confidence != null && confidence >= CONFIDENT;
  const label = category ?? "Others";
  const title =
    pct == null
      ? undefined
      : category
        ? `Budgey is ${pct}% confident this is ${category}`
        : `Budgey couldn't match this to a listed category (${pct}%), so it chose Others. Type the name yourself.`;

  return (
    <div className="ai-pill" role="status" aria-live="polite" title={title}>
      <i className={`ai-pill__dot ${sure ? "is-sure" : "is-unsure"}`} />
      <strong>{label}</strong>
      {pct != null && <span>{pct}%</span>}
    </div>
  );
}
