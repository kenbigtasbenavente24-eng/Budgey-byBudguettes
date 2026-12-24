// src/features/recap/Recap.jsx
import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "./icons";
import { prefersReducedMotion } from "./useCountUp";
import { IntroSlide } from "./slides/IntroSlide";
import { FavoriteSlide } from "./slides/FavoriteSlide";
import { BreakdownSlide } from "./slides/BreakdownSlide";
import { ForecastSlide } from "./slides/ForecastSlide";
import { HabitsSlide, WhySlide } from "./slides/HabitSlides";
import { SaysSlide } from "./slides/SaysSlide";
import "./Recap.css";

const SLIDE_MS = 6000; // how long each slide stays before moving on

const SLIDE_MS_BY_KEY = { forecast: 10000 }; // the graph and its two notes take longer to read

// Plays the recap slides. Takes: recap data, forecast data, close action.
// Side effects: runs a timer and listens to the keyboard.
export default function Recap({ recap, forecast, onClose }) {
  // The forecast slide only exists on forecast months. The current slide is kept
  // by name, not by number, so a forecast that arrives while the recap is open
  // cannot move the viewer to a different slide.
  const slides = [
    { key: "intro", node: <IntroSlide recap={recap} /> },
    { key: "favorite", node: <FavoriteSlide recap={recap} /> },
    { key: "breakdown", node: <BreakdownSlide recap={recap} /> },
    ...(recap.week || recap.pattern || recap.small || recap.trigger
      ? [{ key: "habits", node: <HabitsSlide recap={recap} /> }] : []),
    ...(recap.why ? [{ key: "why", node: <WhySlide recap={recap} /> }] : []),
    ...(forecast ? [{ key: "forecast", node: <ForecastSlide forecast={forecast} /> }] : []),
    { key: "says", node: <SaysSlide recap={recap} onClose={onClose} /> },
  ];
  const keys = slides.map((s) => s.key);
  const count = slides.length;

  const [currentKey, setCurrentKey] = useState("intro");
  const [paused, setPaused] = useState(false);
  const [autoplay] = useState(() => !prefersReducedMotion());
  const downAt = useRef(0);

  // The key and timer handlers below are set up once, so they read the slide
  // list through a ref to always see the current one.
  const keysRef = useRef(keys);
  useEffect(() => {
    keysRef.current = keys;
  });

  const index = Math.max(0, keys.indexOf(currentKey));
  const current = slides[index];

  // Moves slides. Takes: +1 or -1.
  const go = (step) =>
    setCurrentKey((k) => {
      const list = keysRef.current;
      return list[Math.min(list.length - 1, Math.max(0, list.indexOf(k) + step))];
    });

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Press and hold pauses the timer. A quick tap changes slide.
  const press = () => {
    downAt.current = performance.now();
    setPaused(true);
  };
  // Takes: direction. Returns: a function that unpauses and, after a quick tap, moves.
  const release = (step) => () => {
    setPaused(false);
    if (performance.now() - downAt.current < 250) go(step);
  };
  // Ends a press without changing slide.
  const cancel = () => setPaused(false);

  return (
    <div
      className={`recap recap--${current.key}`}
      role="dialog"
      aria-modal="true"
      aria-label={`Budgey recap, slide ${index + 1} of ${count}`}
    >
      <div className="recap__top">
        <div className="recap__bars" aria-hidden="true">
          {slides.map((s, i) => (
            <span key={s.key} className="recap__seg">
              {i < index && <span className="recap__fill is-done" />}
              {i === index && (
                <span
                  key={s.key}
                  className={`recap__fill ${autoplay ? "is-running" : "is-done"}`}
                  style={{
                    animationDuration: `${SLIDE_MS_BY_KEY[s.key] ?? SLIDE_MS}ms`,
                    animationPlayState: paused ? "paused" : "running",
                  }}
                  onAnimationEnd={() => go(1)}
                />
              )}
            </span>
          ))}
        </div>
        <div className="recap__bar-row">
          <span className="recap__brand">BUDGEY RECAP</span>
          <button className="recap__close" onClick={onClose} aria-label="Close recap">
            <CloseIcon />
          </button>
        </div>
      </div>

      <div className="recap__slide" key={current.key}>
        {current.node}
      </div>

      {/* Invisible tap zones: left goes back, right goes forward */}
      <button className="recap__zone recap__zone--prev" tabIndex={-1} aria-label="Previous slide"
              onPointerDown={press} onPointerUp={release(-1)}
              onPointerLeave={cancel} onPointerCancel={cancel}
              onContextMenu={(e) => e.preventDefault()} />
      <button className="recap__zone recap__zone--next" tabIndex={-1} aria-label="Next slide"
              onPointerDown={press} onPointerUp={release(1)}
              onPointerLeave={cancel} onPointerCancel={cancel}
              onContextMenu={(e) => e.preventDefault()} />
    </div>
  );
}
