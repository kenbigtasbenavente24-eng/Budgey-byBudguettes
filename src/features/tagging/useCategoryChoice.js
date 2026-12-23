// src/features/tagging/useCategoryChoice.js
import { useState } from "react";
import { CATEGORIES as LISTED_CATEGORIES, OTHER } from "../../shared/categories";

// The dropdown: the listed categories, then "Other" (opens the type-your-own box)
export const CATEGORIES = [...LISTED_CATEGORIES, OTHER];

// What the category box shows when the model is sure it is none of the above
const OTHER_CATEGORY = OTHER;

// The chosen category, and filling it in from the classifier's suggestion.
// Takes: the entry being edited (if any) and classifier state.
export function useCategoryChoice(initial, classification) {
  const startsOther = !!initial && !CATEGORIES.includes(initial.category);

  const [category, setCategory] = useState(initial?.category ?? "");
  const [otherMode, setOtherMode] = useState(startsOther);

  // Fill in the suggested category when it arrives, but never overwrite
  // something the user already picked or typed.
  const suggestion =
    classification?.status === "done"
      ? classification.category ?? (classification.others ? OTHER_CATEGORY : null)
      : null;
  const [autofilled, setAutofilled] = useState(false); // shows "Autofilled by Budgey"
  const [seenSuggestion, setSeenSuggestion] = useState(null);
  if (suggestion !== seenSuggestion) {
    setSeenSuggestion(suggestion);
    if (suggestion && !category && !otherMode) {
      if (suggestion === OTHER_CATEGORY) {
        // Others: open the "Other:" box empty so the user types the category name
        setOtherMode(true);
      } else {
        setCategory(suggestion);
      }
      setAutofilled(true);
    }
  }

  // Takes: the picked name.
  const chooseCategory = (c) => {
    setAutofilled(false); // the user picked this one themselves
    if (c === OTHER) {
      setOtherMode(true);
      setCategory("");
    } else {
      setOtherMode(false);
      setCategory(c);
    }
  };

  // For the type-your-own box
  // Takes: the typed text.
  const typeCategory = (value) => {
    setCategory(value);
    setAutofilled(false);
  };

  return { category, otherMode, autofilled, chooseCategory, typeCategory };
}
