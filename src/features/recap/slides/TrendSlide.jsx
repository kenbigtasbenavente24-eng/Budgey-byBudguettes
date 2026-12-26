// src/features/recap/slides/TrendSlide.jsx
import { ArrowUp, ArrowDown } from "../icons";
import { useCountUp } from "../useCountUp";

// Change in number of photos since the month before. Takes: recap.
export function TrendSlide({ recap }) {
  const change = recap.snapChange;
  const count = useCountUp(change === null ? recap.snaps : Math.abs(change));

  let big;
  let title;
  let sub;
  let up = true;

  if (change === null) {
    big = String(Math.round(count));
    title = "A great start!";
    sub = "This is your first recap. Keep logging to see how you grow next month.";
  } else if (change > 0) {
    big = `+${Math.round(count)}%`;
    title = "Healthy logging growth!";
    sub = "Steady progress compared to last month.";
  } else if (change < 0) {
    big = `−${Math.round(count)}%`;
    title = "A quieter month";
    sub = "You logged fewer snaps than last month. Every photo counts, so keep going!";
    up = false;
  } else {
    big = "0%";
    title = "Right on pace";
    sub = "You logged just as much as last month.";
  }

  return (
    <div className="rs rs--green">
      <span className="chip chip--orange">TREND CHECK</span>

      <div className="rs__rings">
        <span className="rs__ring rs__ring--outer" />
        <span className="rs__ring rs__ring--inner" />
        <p className="rs__big rs__big--xl">{big}</p>
        {change === null && <p className="rs__caption">logged snaps</p>}
        {change !== null && change !== 0 && (
          <span className="rs__arrow">{up ? <ArrowUp /> : <ArrowDown />}</span>
        )}
      </div>

      <h2 className="rs__title rs__title--sm rs__rise">{title}</h2>
      <p className="rs__sub">{sub}</p>
    </div>
  );
}
