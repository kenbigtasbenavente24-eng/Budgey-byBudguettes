import { peso } from "../recapData";

// Spending per category. Takes: recap.
export function BreakdownSlide({ recap }) {
  return (
    <div className="habit">
      <span className="habit__tag">BREAKDOWN</span>
      <h2>Where the money went</h2>
      {recap.rows.map((row, i) => (
        <div className="cat" key={row.name}>
          {i < 2 && <small className="cat__group">{i === 0 ? "BIG PURCHASE" : "EVERYDAY"}</small>}
          {row.photo ? <img src={row.photo} alt="" /> : <span />}
          <b>{row.name}</b>
          <small>{row.count} {row.count === 1 ? "snap" : "snaps"} · {peso(row.amount)}</small>
          <i style={{ width: `${Math.max(row.share * 100, 3)}%`, background: i ? "#187a36" : "#ee9a30" }} />
        </div>
      ))}
    </div>
  );
}
