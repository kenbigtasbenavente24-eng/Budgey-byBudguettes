// src/features/tagging/CategoryField.jsx
import { useEffect, useRef, useState } from "react";
import { CATEGORIES } from "./useCategoryChoice";

// Small up or down arrow.
function Chevron({ up }) {
  return (
    <svg
      width="12"
      height="8"
      viewBox="0 0 12 8"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ transform: up ? "rotate(180deg)" : "none" }}
    >
      <path d="M1 1.5l5 5 5-5" />
    </svg>
  );
}

// The category box and its dropdown. Takes what useCategoryChoice returns.
export default function CategoryField({
  category,
  otherMode,
  autofilled,
  chooseCategory,
  typeCategory,
}) {
  const [open, setOpen] = useState(false);
  const categoryRef = useRef(null);

  // Close the dropdown when clicking outside it or pressing Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (!categoryRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Picks a category and closes the list.
  const choose = (c) => {
    chooseCategory(c);
    setOpen(false);
  };

  return (
    <div className="field field--category" ref={categoryRef}>
      <span className="field__label field__label--split" id="category-label">
        CATEGORY
        {autofilled && (
          <em className="autofill">
            <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
              <path d="M4 0l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="currentColor" />
            </svg>
            Autofilled by Budgey
          </em>
        )}
      </span>

      {otherMode ? (
        <div className="box box--other">
          <span className="box__other-label">Other:</span>
          <input
            autoFocus={!autofilled} // don't steal focus when Budgey autofilled it
            value={category}
            onChange={(e) => typeCategory(e.target.value)}
            placeholder="Type the category name"
            maxLength={24}
            aria-label="Type your own category"
          />
          <button
            type="button"
            className="box__chev"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label="Choose a category from the list"
          >
            <Chevron up={open} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="box box--select"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby="category-label"
        >
          <span className={category ? "" : "is-placeholder"}>
            {category || "Choose"}
          </span>
          <span className="box__chev">
            <Chevron up={open} />
          </span>
        </button>
      )}

      {open && (
        <ul className="menu">
          {CATEGORIES.map((c) => (
            <li key={c} className={c === category ? "is-selected" : ""}>
              <button type="button" onClick={() => choose(c)}>
                {c}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
