import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useLicenses } from "../context/LicenseContext";
import { computeStats, daysUntil, money, idleSeatsOf, idleCost, findDuplicates, timeAgo } from "../utils/helpers";
import { setBudget } from "../store/settingsSlice";
import useIsAdmin from "../hooks/useIsAdmin";
import KpiCard from "../components/KpiCard";
import InputField from "../components/InputField";

export default function Dashboard() {
  const { licenses, log } = useLicenses();
  const budget = useSelector((s) => s.settings.budget);
  const dispatch = useDispatch();
  const isAdmin = useIsAdmin();
  const [draft, setDraft] = useState(String(budget));
  const [err, setErr] = useState("");
  const s = computeStats(licenses);

  const upcoming = [...licenses]
    .filter((l) => daysUntil(l.renewalDate) >= 0)
    .sort((a, b) => daysUntil(a.renewalDate) - daysUntil(b.renewalDate))
    .slice(0, 5);
  const savings = licenses.filter((l) => idleSeatsOf(l).length).sort((a, b) => idleCost(b) - idleCost(a));
  const dups = findDuplicates(licenses);

  const over = budget > 0 && s.totalMonthly > budget;
  const pct = budget > 0 ? Math.min(100, (s.totalMonthly / budget) * 100) : 0;

  const saveBudget = (e) => {
    e.preventDefault();
    const n = Number(draft);
    if (draft === "" || !(n >= 0)) { setErr("Enter a budget of 0 or more."); return; }
    setErr("");
    dispatch(setBudget(n));
  };

  return (
    <>
      <section className="hero">
        <h1>{s.idleSeats > 0 ? `${s.idleSeats} paid seat${s.idleSeats === 1 ? " is" : "s are"} sitting unused.` : "Every paid seat is in use."}</h1>
        <p>
          {s.licenseCount} subscriptions cost {money(s.totalMonthly)} a month ({money(s.totalAnnual)} a year).
          {s.potentialSavings > 0 && ` Releasing idle seats would save ${money(s.potentialSavings)} a month.`}
        </p>
        <div className="row">
          <Link to="/licenses" className="btn">Manage licenses</Link>
          <Link to="/analytics" className="btn ghost">See where the money goes</Link>
        </div>
      </section>

      <section className="kpi-grid">
        <KpiCard label="Monthly spend" value={s.totalMonthly} format={(n) => money(n)} note={`${money(s.totalAnnual)} per year`} />
        <KpiCard label="Active licenses" value={s.licenseCount} note={`${s.assignedSeats} seats assigned`} />
        <KpiCard label="Idle seats" value={s.idleSeats} note={`${money(s.potentialSavings)} a month wasted`} tone="warn" />
        <KpiCard label="Renewals due in 30 days" value={s.renewalsDue} note="Check auto-renew settings" tone={s.renewalsDue ? "danger" : ""} />
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Monthly budget</h2>
          <span className={over ? "badge danger" : "badge ok"}>{budget > 0 ? (over ? `${money(s.totalMonthly - budget)} over` : `${money(budget - s.totalMonthly)} left`) : "No budget set"}</span>
        </div>
        <div className="progress" aria-label="Budget used"><i className={over ? "danger" : ""} style={{ width: `${pct}%` }} /></div>
        <p className="muted small">{money(s.totalMonthly)} of {budget > 0 ? money(budget) : "no budget"} used</p>
        {isAdmin ? (
          <form className="inline-form" onSubmit={saveBudget} noValidate>
            <InputField label="Set monthly budget ($)" name="budget" type="number" min="0" value={draft} onChange={(e) => setDraft(e.target.value)} error={err} hint="Enter 0 to turn the budget alert off" />
            <button className="btn" type="submit">Save budget</button>
          </form>
        ) : <p className="muted small">Only IT admins can change the budget.</p>}
      </section>

      <div className="two-col">
        <section className="panel">
          <h2>Optimization insights</h2>
          {savings.length === 0 && dups.length === 0 && <p className="muted">No savings found right now. Nice work.</p>}
          <ul className="list">
            {savings.map((l) => (
              <li key={l.id}>
                <span><Link to={`/licenses/${l.id}`}>{l.name}</Link><div className="muted small">{idleSeatsOf(l).length} unused seat{idleSeatsOf(l).length > 1 ? "s" : ""}</div></span>
                <strong className="save">Save {money(idleCost(l))}/mo</strong>
              </li>
            ))}
            {dups.map((d) => (
              <li key={d.category}>
                <span><b>Duplicate tools in {d.category}</b><div className="muted small">{d.apps.join(" and ")} overlap. Standardizing on one could cut about 20%.</div></span>
                <strong className="save">~{money(d.savings)}/mo</strong>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel">
          <h2>Upcoming renewals</h2>
          {upcoming.length === 0 && <p className="muted">No upcoming renewals. Add a license to start tracking.</p>}
          <ul className="list">
            {upcoming.map((l) => {
              const d = daysUntil(l.renewalDate);
              return (
                <li key={l.id}>
                  <span><Link to={`/licenses/${l.id}`}>{l.name}</Link><div className="muted small">{l.autoRenew ? "Auto-renews" : "Manual renewal"}</div></span>
                  <span className={`badge ${d <= 30 ? "danger" : d <= 60 ? "warn" : "ok"}`}>{d} days</span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className="panel" style={{ marginTop: "1.25rem" }}>
        <div className="panel-head"><h2>Recent activity</h2><Link to="/activity">View all</Link></div>
        {log.length === 0 && <p className="muted">Nothing yet. Changes you make will show up here.</p>}
        <ul className="list">
          {log.slice(0, 5).map((e) => (<li key={e.id}><span>{e.message}</span><span className="muted small">{timeAgo(e.at)}</span></li>))}
        </ul>
      </section>
    </>
  );
}
