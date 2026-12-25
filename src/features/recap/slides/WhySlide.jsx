import { useState } from "react";
import { peso } from "../recapData";

// tag: [as a topic, as a moment]
const TAGS = {
  "Treat myself": ["Treating yourself", "You treated yourself."],
  "Stressed or down": ["Feeling stressed", "You needed a break."],
  "Feeling good": ["Feeling good", "You were in a good mood."],
  "Bored": ["Boredom", "You were passing time."],
  "Bargain": ["A good deal", "You spotted a bargain."],
  "With friends": ["Being with friends", "You were with friends."],
  "Got curious": ["Curiosity", "You got curious."],
  "Gift or occasion": ["A gift or occasion", "There was an occasion."],
};
const NEEDS = [
  { value: "Need", label: "Must-have", color: "#f4efe3", title: "Most of your month was things you needed." },
  { value: "Reward", label: "Nice-to-have", color: "#b98d52", title: "Most of your month was nice-to-haves." },
  { value: "Want", label: "Just because", color: "#ee9a30", title: "Most of your month was just because." },
];
const snaps = (n) => `${n} ${n === 1 ? "purchase" : "purchases"}`;
const sum = (list) => list.reduce((n, e) => n + e.amount, 0);

// Why the whole month's purchases happened. Every purchase has a necessity;
// reason tags are optional and only add detail.
export function WhySlide({ recap, onTag }) {
  const { items } = recap;
  const untagged = items.filter((e) => !TAGS[e.tile]).sort((a, b) => b.amount - a.amount);
  const [queue, setQueue] = useState([]); // ids being asked about
  const [step, setStep] = useState(0);
  const asking = items.find((e) => e.id === queue[step]);

  if (asking) {
    return (
      <div className="why">
        <span className="habit__tag">ADD A REASON · {step + 1} OF {queue.length}</span>
        <h2>What was behind this one?</h2>
        {asking.photo && <img className="why__hero" src={asking.photo} alt="" />}
        <p><b>{asking.name}</b> · {peso(asking.amount)}</p>
        <div className="why__chips">
          {Object.keys(TAGS).map((name) => (
            <button type="button" key={name}
              onClick={() => { onTag(asking.id, { ...asking, tile: name }); setStep(step + 1); }}>
              {name}
            </button>
          ))}
          <button type="button" className="why__skip" onClick={() => setStep(step + 1)}>Skip</button>
          <button type="button" className="why__skip" onClick={() => setQueue([])}>Done</button>
        </div>
      </div>
    );
  }

  const groups = NEEDS.map((n) => ({ ...n, list: items.filter((e) => e.reason === n.value) }));
  const [lead, next] = [...groups].sort((a, b) => b.list.length - a.list.length);
  const want = groups[2].list;
  const byCategory = {};
  want.forEach((e) => (byCategory[e.category] = (byCategory[e.category] || 0) + 1));
  const [category, times] = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0] ?? [];
  const reasons = Object.keys(TAGS)
    .map((name) => ({ name, count: items.filter((e) => e.tile === name).length }))
    .filter((r) => r.count).sort((a, b) => b.count - a.count);
  const feltKey = `budgey-felt-${recap.year}-${recap.month}`;

  return (
    <div className="why">
      <span className="habit__tag">WHY</span>
      <h2>{lead.list.length > next.list.length && lead.list.length * 2 > items.length
        ? lead.title : "Your month was a mix of needs and wants."}</h2>

      <div className="why__split">
        {groups.map((g) => g.list.length > 0 && <i key={g.value} style={{ flex: g.list.length, background: g.color }} />)}
      </div>
      <ul className="why__legend">
        {groups.map((g) => (
          <li key={g.value}><i style={{ background: g.color }} />{g.label}
            <span>{g.list.length} of {items.length} · {peso(sum(g.list))}</span></li>
        ))}
      </ul>

      {times > 1 && <p>Your just-because buys were mostly <b>{category}</b>, {times} of {want.length}.</p>}

      <div className="why__felt">
        <p>{reasons.length ? "Reasons you added" : "You haven’t added reasons yet."}</p>
        {reasons.length > 0 && (
          <ul className="why__tags">{reasons.map((r) => <li key={r.name}>{r.name} × {r.count}</li>)}</ul>
        )}
        {untagged.length > 0 && (
          <div>
            <button type="button" onClick={() => { setStep(0); setQueue(untagged.map((e) => e.id)); }}>
              Add reasons to {snaps(untagged.length)}
            </button>
          </div>
        )}
      </div>

      {want.length > 0 && <Felt key={feltKey} storageKey={feltKey}
        question={`Looking at your ${want.length} just-because ${want.length === 1 ? "buy" : "buys"}, would you buy them again?`} />}
    </div>
  );
}

// The user's own answer to "was it worth it", kept in this browser for the month.
function Felt({ storageKey, question }) {
  const [felt, setFelt] = useState(() => {
    try { return localStorage.getItem(storageKey); } catch { return null; }
  });
  const pick = (value) => {
    setFelt(value);
    try { localStorage.setItem(storageKey, value); } catch { /* not saved */ }
  };
  return (
    <div className="why__felt">
      <p>{question}</p>
      <div>
        {["Yes", "Not really"].map((v) => (
          <button type="button" key={v} aria-pressed={felt === v} onClick={() => pick(v)}>{v}</button>
        ))}
      </div>
    </div>
  );
}
