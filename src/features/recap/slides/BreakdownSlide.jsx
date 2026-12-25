import { peso } from "../recapData";

const total = (list) => list.reduce((s, e) => s + e.amount, 0);
const plural = (n) => `${n} ${n === 1 ? "purchase" : "purchases"}`;

// Top 3 groups; with more than 3, the top 2 plus "Others".
function groups(list, keyOf) {
  const map = new Map();
  list.forEach((e) => {
    const key = keyOf(e).trim().toLowerCase();
    const g = map.get(key) ?? { name: keyOf(e).trim(), amount: 0, count: 0 };
    g.amount += e.amount;
    g.count += 1;
    map.set(key, g);
  });
  const all = [...map.values()].sort((a, b) => b.amount - a.amount);
  if (all.length <= 3) return all;
  const rest = all.slice(2);
  return [...all.slice(0, 2), { name: "Others", amount: total(rest), count: total(rest.map((g) => ({ amount: g.count }))) }];
}

function Head({ label, amount }) {
  return <div className="bd__head"><span>{label}</span><b>{peso(amount)}</b></div>;
}

function Bars({ rows, showCount }) {
  const max = Math.max(...rows.map((g) => g.amount), 1);
  return rows.map((g) => (
    <div className="bd__bar" key={g.name}>
      <span>{g.name}{showCount && ` ×${g.count}`}</span><span>{peso(g.amount)}</span>
      <i style={{ width: `${(g.amount / max) * 100}%` }} />
    </div>
  ));
}

function Box({ title, note, amount }) {
  return <div className="bd__box"><div><b>{title}</b><small>{note}</small></div><span>{peso(amount)}</span></div>;
}

// One month split three ways: the biggest buy, buys under ₱100, and everything else.
// Whichever is largest leads the slide. Takes: recap.
export function BreakdownSlide({ recap }) {
  const { items } = recap;
  const top = items.reduce((a, b) => (b.amount > a.amount ? b : a));
  const big = top.amount >= 100 ? top : null;
  const small = items.filter((e) => e.amount < 100);
  const other = items.filter((e) => e !== big && e.amount >= 100);
  const sums = { big: big?.amount ?? 0, small: total(small), other: total(other) };
  const all = total(items);
  // ties go to the big purchase, then small buys
  const lead = ["big", "small", "other"].reduce((a, k) => (sums[k] > sums[a] ? k : a));
  const share = all ? sums[lead] / all : 0;
  const title = {
    big: share > 0.5 ? "One purchase took most of it" : "One purchase stood out the most",
    small: "Small buys added up the most",
    other: share > 0.5 ? "Over half went to everything else" : "Everything else added up the most",
  }[lead];
  const when = new Date(recap.year, recap.month - 1).toLocaleString("en-US", { month: "long", year: "numeric" });

  const smallBox = small.length > 0 &&
    <Box title="Small buys" note={`${plural(small.length)} under ₱100`} amount={sums.small} />;
  const otherBars = other.length > 0 && (
    <>
      <Head label="EVERYTHING ELSE" amount={sums.other} />
      <Bars rows={groups(other, (e) => e.category)} />
    </>
  );

  return (
    <div className="bd">
      <span className="habit__tag">BREAKDOWN</span>
      <h2>{title}</h2>
      <p className="bd__when">{when}</p>

      {lead === "big" && (
        <>
          <Head label="BIG PURCHASE" amount={big.amount} />
          {big.photo && <img className="bd__hero" src={big.photo} alt="" />}
          <b>{big.name}</b>
          <p className="bd__when">{Math.round(share * 100)}% of your spending</p>
          {otherBars}
          {smallBox}
        </>
      )}
      {lead === "small" && (
        <>
          <Head label="SMALL BUYS" amount={sums.small} />
          <p className="bd__when">{plural(small.length)} under ₱100</p>
          <Bars rows={groups(small, (e) => e.name)} showCount />
          {big && <Box title="Big purchase" note={big.category} amount={big.amount} />}
          {other.length > 0 && <Box title="Everything else" note={plural(other.length)} amount={sums.other} />}
        </>
      )}
      {lead === "other" && (
        <>
          {otherBars}
          {big && (
            <>
              <div className="bd__head"><span>BIG PURCHASE</span></div>
              <div className="bd__item">
                {big.photo && <img src={big.photo} alt="" />}
                <b>{big.category}</b><span>{peso(big.amount)}</span>
              </div>
            </>
          )}
          {smallBox}
        </>
      )}

      <div className="bd__total"><b>Total</b><strong>{peso(all)}</strong></div>
      <p className="bd__when">{plural(items.length)}</p>
    </div>
  );
}
