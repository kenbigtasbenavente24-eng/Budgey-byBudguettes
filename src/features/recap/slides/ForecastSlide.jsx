// src/features/recap/slides/ForecastSlide.jsx
import ForecastChart from "../../forecast/ForecastChart";
import { peso } from "../recapData";

// The forecast slide, shown from the first forecast on (it sits before "Budgey says").
// `forecast` comes from forecastSlideFor() in forecastSlide.js, which has the
// full story of the two modes: "first" (no earlier forecast to compare with) and
// "review" (last month's 4-week forecast against what was spent, plus the new
// forecast for the next 4 weeks).
// If the user has no target yet, a hint replaces the new forecast.
const FORECAST_TITLES = {
  first: "Where your spending is headed",
  review: "How the forecast did",
};

// How the weeks that passed compare with the forecast's likely range for the
// weekly average (a wide band, so "within" can still be some way from the single
// forecast number)
const REVIEW_VERDICTS = {
  within: "That's inside Budgey's likely range.",
  above: "That's above Budgey's likely range.",
  below: "That's below Budgey's likely range. Nice!",
};

// "1 week", "13 weeks" (and "1 WEEK", "13 WEEKS" for the capitalised captions)
const plural = (n, word) =>
  `${n} ${word}${n === 1 ? "" : word === word.toUpperCase() ? "S" : "s"}`;

// Peso text rounded to whole pesos.
const pesoRound = (n) => peso(Math.round(n));

// How last forecast compared with real spending.
function ForecastReviewCard({ review }) {
  return (
    <div className="rs__fcard">
      <span className="rs__fcard-label">
        LAST {plural(review.weeks, "WEEK")}
      </span>
      <p className="rs__fcard-text">
        You spent about <b>{pesoRound(review.actualAvg)}</b> a week; Budgey expected{" "}
        <b>{pesoRound(review.predictedAvg)}</b>. {REVIEW_VERDICTS[review.status]}
      </p>
      <p className="rs__fcard-range">
        Likely range for your weekly average: {pesoRound(review.lower)} – {pesoRound(review.upper)}
      </p>
    </div>
  );
}

// The new forecast: average, range and verdict.
function ForecastOutlookCard({ outlook }) {
  const warn = outlook.verdict === "warn";
  const avg = pesoRound(outlook.avg);
  const target = pesoRound(outlook.target);
  return (
    <div className="rs__fcard">
      <span className="rs__fcard-label">NEXT {plural(outlook.weeks, "WEEK")}</span>
      <p className="rs__fcard-text">
        {warn ? "At this pace you could spend about " : "You're on pace to spend about "}
        <b>{avg}</b> a week
        {warn ? `, above your ${target} target.` : `, within your ${target} target. Keep it up!`}
      </p>
      <p className="rs__fcard-range">
        Likely range for your weekly average: {pesoRound(outlook.lower)} – {pesoRound(outlook.upper)}
        {outlook.method === "moving_average" && " · early estimate from your recent weeks"}
      </p>
    </div>
  );
}

// The forecast slide. Takes: forecast slide data.
export function ForecastSlide({ forecast }) {
  const { state, mode, chart, review, outlook } = forecast;

  // Captions on each side of the line where the past ends and the forecast begins
  const past = chart.splitIndex;
  const ahead = past === null ? 0 : chart.slots.length - past;
  const splitLabels =
    past === null
      ? undefined
      : { left: `LAST ${plural(past, "WEEK")}`, right: `NEXT ${plural(ahead, "WEEK")}` };

  return (
    <div className="rs rs--cream rs--forecast">
      <span className="chip chip--orange">FORECAST</span>
      <h2 className="rs__title rs__title--sm rs__rise">{FORECAST_TITLES[mode]}</h2>

      <div className="rs__fchart">
        <ForecastChart chart={chart} splitLabels={splitLabels} />
      </div>

      <div className="rs__fcards">
        {review && <ForecastReviewCard review={review} />}
        {outlook && <ForecastOutlookCard outlook={outlook} />}
        {state === "needs_target" && (
          <p className="rs__fcard rs__fcard--hint">
            Set a target weekly spending in Settings to see your 4-week forecast here.
          </p>
        )}
      </div>
    </div>
  );
}
