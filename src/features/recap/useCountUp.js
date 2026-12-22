// src/features/recap/useCountUp.js
import { useEffect, useState } from "react";

export const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

// Counts from 0 to `target` when the slide appears
export function useCountUp(target, ms = 1000) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const duration = prefersReducedMotion() ? 0 : ms;
    let frame;
    let start;
    const tick = (now) => {
      start ??= now;
      const t = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(target * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, ms]);

  return value;
}
