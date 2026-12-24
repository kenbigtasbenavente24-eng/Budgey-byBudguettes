// src/features/tagging/PhotoTag.jsx
import { useState } from "react";
import CategoryField from "./CategoryField";
import ClassifyPill from "./ClassifyPill";
import ReasonPicker, { TilePicker } from "./ReasonPicker";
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

  const [reason, setReason] = useState(initial?.reason ?? "Need");
  const [tile, setTile] = useState(initial?.tile ?? null);
  const canSave = Number(amount) > 0 && category.trim();

  // Numbers and one decimal point only, max 7 digits and 2 decimal places
  // Takes: the typing event. Side effects: updates the amount.
  const handleAmount = (e) => {
    const cleaned = e.target.value.replace(/[^0-9.]/g, "");
    const [rawWhole, ...rest] = cleaned.split(".");
    const whole = rawWhole.replace(/^0+(?=\d)/, "").slice(0, MAX_WHOLE_DIGITS);
    setAmount(rest.length ? `${whole}.${rest.join("").slice(0, 2)}` : whole);
  };

  // Side effects: sends the details to onSave if the form is complete.
  const save = () => {
    if (!canSave) return;
    onSave?.({
      photo,
      name: name.trim() || category.trim(),
      amount: Number(amount),
      category: category.trim(),
      reason,
      tile,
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

        {/* inert: while the sheet is pulled down, its fields can't be tabbed to */}
        <div className="sheet__body" inert={collapsed}>
        <div className="sheet__top">
          <div>
            <h2 className="sheet__title">What was going on?</h2>
            <p className="sheet__sub">Pick the closest one, or skip.</p>
          </div>
          <button type="button" className="sheet__close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <TilePicker tile={tile} onTile={setTile} />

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
        <ReasonPicker reason={reason} onReason={setReason} />

        <label className="name-field">
          <span aria-hidden="true">+</span>
          <input value={name} onChange={(e) => setName(e.target.value)}
            placeholder="Add an item name (optional)" aria-label="Item name (optional)" />
        </label>

        <button className="sheet__save" onClick={save} disabled={!canSave}>
          {submitLabel}
        </button>
        </div>
      </section>
    </main>
  );
}
