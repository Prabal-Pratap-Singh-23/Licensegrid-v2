import { useLicenses } from "../context/LicenseContext";
import { spendBy, money, computeStats, idleCost, idleSeatsOf, findDuplicates } from "../utils/helpers";
import { Donut, BarList, SeatBars } from "../components/Charts";

export default function Analytics() {
  const { licenses } = useLicenses();
  const s = computeStats(licenses);
  const waste = licenses.filter((l) => idleSeatsOf(l).length).map((l) => ({ label: l.name, value: idleCost(l) })).sort((a, b) => b.value - a.value);
  const dups = findDuplicates(licenses);

  return (
    <>
      <div className="page-head"><h1>Analytics</h1></div>
      <p className="muted lead">
        Monthly spend is {money(s.totalMonthly)}.{" "}
        {s.idleSeats > 0 ? `${s.idleSeats} idle seats could save ${money(s.potentialSavings)} a month, or ${money(s.potentialSavings * 12)} a year.` : "No idle seats found."}
      </p>

      <div className="two-col">
        <section className="panel"><h2>Spend by category</h2><Donut title="Spend by category" data={spendBy(licenses, "category")} /></section>
        <section className="panel"><h2>Spend by department</h2><Donut title="Spend by department" data={spendBy(licenses, "department")} /></section>
      </div>
      <div className="two-col">
        <section className="panel"><h2>Spend by tool (per month)</h2><BarList data={spendBy(licenses, "name")} /></section>
        <section className="panel"><h2>Wasted spend on idle seats (per month)</h2>{waste.length ? <BarList data={waste} /> : <p className="muted">No idle seats found.</p>}</section>
      </div>
      <div className="two-col">
        <section className="panel"><h2>Seat usage by app</h2><SeatBars licenses={licenses} /></section>
        <section className="panel">
          <h2>Duplicate tools</h2>
          {dups.length === 0 && <p className="muted">No overlapping tools found.</p>}
          <ul className="list">
            {dups.map((d) => (
              <li key={d.category}>
                <span><b>{d.category}</b><div className="muted small">{d.apps.join(", ")} cost {money(d.cost)} a month together.</div></span>
                <strong className="save">~{money(d.savings)}/mo</strong>
              </li>
            ))}
          </ul>
          {dups.length > 0 && <p className="muted small">Savings are an estimate: about 20% of the combined spend if you standardize on one app.</p>}
        </section>
      </div>
    </>
  );
}
