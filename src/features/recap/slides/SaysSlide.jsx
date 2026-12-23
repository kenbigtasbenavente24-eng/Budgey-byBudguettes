// src/features/recap/slides/SaysSlide.jsx
import { useState } from "react";
import { shareRecapCard } from "../recapShare";
import { ShareIcon } from "../icons";
import { ReasonPie } from "./ReasonPie";

// Last slide: Budgey's message and pie chart. Takes: recap, close action.
export function SaysSlide({ recap, onClose }) {
  const [status, setStatus] = useState("idle"); // idle | working | downloaded | error

  // Side effects: makes the share card and updates the button text.
  const share = async () => {
    setStatus("working");
    try {
      const result = await shareRecapCard(recap);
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

      <div className="rs__says">
        <span className="rs__avatar" aria-hidden="true">b.</span>
        <p className="rs__message rs__rise">
          {recap.message.map((part, i) =>
            part.hl ? <em key={i}>{part.hl}</em> : <span key={i}>{part.text}</span>
          )}
        </p>
        {recap.reasons && <ReasonPie reasons={recap.reasons} />}
      </div>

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
