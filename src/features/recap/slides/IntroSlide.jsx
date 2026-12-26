// src/features/recap/slides/IntroSlide.jsx
import { peso } from "../recapData";
import { ArrowRight, CameraIcon, SparkleIcon } from "../icons";
import { useCountUp } from "../useCountUp";

// First slide: month, total and number of photos. Takes: recap.
export function IntroSlide({ recap }) {
  const total = useCountUp(recap.total);
  return (
    <div className="rs rs--orange">
      <span className="chip chip--dark">{recap.label}</span>
      <h2 className="rs__title rs__rise">Your monthly spending story</h2>

      <div className="rs__logo" aria-hidden="true">
        <span>b<i>.</i></span>
        <SparkleIcon />
      </div>

      <p className="rs__eyebrow">YOU LOGGED A TOTAL OF</p>
      <p className="rs__big rs__big--peso">{peso(Math.round(total))}</p>
      <p className="rs__pill">
        <CameraIcon /> across <b>{recap.snaps}</b> logged {recap.snaps === 1 ? "snap" : "snaps"}
      </p>

      <p className="rs__hint">
        TAP RIGHT FOR NEXT SLIDE <ArrowRight />
      </p>
    </div>
  );
}
