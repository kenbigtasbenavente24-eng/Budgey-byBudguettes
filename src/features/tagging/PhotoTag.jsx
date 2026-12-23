// src/features/tagging/PhotoTag.jsx
import { useState } from "react";
import CategoryField from "./CategoryField";
import ClassifyPill from "./ClassifyPill";
import ReasonPicker from "./ReasonPicker";
import { REASONS } from "./reasons";
import { useCategoryChoice } from "./useCategoryChoice";
import { useSheetDrag } from "./useSheetDrag";
import "./PhotoTag.css";

// Most digits before the decimal point: 7 digits = up to ₱9,999,999
const MAX_WHOLE_DIGITS = 7;

// Tag or edit screen. Takes: photo, classifier state, close and save actions.
export default function PhotoTag({
  photo,
  initial,
  classification, // classifier result; may arrive after the screen opens:
  // null | { status: "loading" } | { status: "error" } |
  // { status: "done", category: "Footwear" | ... | null, confidence: 0..1,
  //   others: true when the model is sure it is something else }
  submitLabel = "Add to Gallery",
  onClose,
  onSave,
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const categoryChoice = useCategoryChoice(initial, classification);
  const { category } = categoryChoice;
  const { sheetRef, offset, dragging, collapsed, handleProps } = useSheetDrag();

  const [reasonIndex, setReasonIndex] = useState(
    Math.max(0, REASONS.findIndex((r) => r.label === initial?.reason))
  );

  const reason = REASONS[reasonIndex];
  const canSave = name.trim() && Number(amount) > 0 && category.trim();

  // Numbers and one decimal point only, max 7 digits and 2 decimal places
  // Takes: the typing event. Side effects: updates the amount.
  const handleAmount = (e) => {
    const cleaned = e.target.value.replace(/[^0-9.]/g, "");
    const [rawWhole, ...rest] = cleaned.split(".");
    const whole = rawWhole.replace(/^0+(?=\d)/, "").slice(0, MAX_WHOLE_DIGITS);
    setAmount(rest.length ? `${whole}.${rest.join("").slice(0, 2)}` : whole);
  };

  // Moves to the next reason.
  const cycleReason = () => setReasonIndex((i) => (i + 1) % REASONS.length);

  // Side effects: sends the details to onSave if the form is complete.
  const save = () => {
    if (!canSave) return;
    onSave?.({
      photo,
      name: name.trim(),
      amount: Number(amount),
      category: category.trim(),
      reason: reason.label,
    });
  };

  return (
    <main className="tag">
      <div className="tag__photo">
        <img src={photo} alt="The photo you just took" />
        <ClassifyPill classification={classification} />
      </div>

      <section
        className={`sheet${dragging ? " is-dragging" : ""}`}
        ref={sheetRef}
        style={{ "--drag": `${offset}px` }}
        aria-label="Tag this photo"
      >
        <button
          type="button"
          className="sheet__handle"
          {...handleProps}
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Show the form" : "Hide the form to see the photo"}
        />

        <div className="sheet__top">
          <span className="sheet__pill">TAG THIS PHOTO</span>
          <button className="sheet__close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {/* inert: while the sheet is pulled down, its fields can't be tabbed to */}
        <div className="sheet__body" inert={collapsed}>
        <h2 className="sheet__title">What did you get?</h2>

        {/* Item name */}
        <label className="field">
          <span className="field__label">ITEM NAME</span>
          <input
            className="box"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Capybara Squishy"
          />
        </label>

        <div className="row">
          {/* Amount */}
          <label className="field">
            <span className="field__label">AMOUNT</span>
            <div className="box box--money">
              <span>₱</span>
              <input
                value={amount}
                onChange={handleAmount}
                inputMode="decimal"
                placeholder="0"
                aria-label="Amount in pesos"
              />
            </div>
          </label>

          {/* Category dropdown */}
          <CategoryField {...categoryChoice} />
        </div>

        {/* Reason */}
        <ReasonPicker index={reasonIndex} onCycle={cycleReason} />

        <button className="sheet__save" onClick={save} disabled={!canSave}>
          {submitLabel}
        </button>
        </div>
      </section>
    </main>
  );
}
