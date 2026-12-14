import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useLicenses } from "../context/LicenseContext";
import { computeStats, money, spendBy, idleSeatsOf, idleCost } from "../utils/helpers";
import { setTheme } from "../store/settingsSlice";
import { Donut } from "../components/Charts";
import KpiCard from "../components/KpiCard";
import Icon from "../components/Icons";

const FEATURES = [
  ["licenses", "One inventory for every tool", "See every subscription, vendor, cost and renewal date in a single searchable table. No more spreadsheets."],
  ["people", "Seats mapped to people", "Know who holds which seat, in which department and project. Offboard a leaver and release all their seats in one step."],
  ["renewals", "Renewal alerts and a kill-switch", "Countdowns and alerts at 90, 60 and 30 days, with auto-renew flags so nothing renews by surprise."],
  ["analytics", "Cost insights that save money", "Spend by category, department and tool, plus automatic tips like unused seats and duplicate tools."],
  ["requests", "Shadow IT under control", "Employees request tools, admins approve them, and unapproved software gets flagged before it spreads."],
  ["activity", "A full activity trail", "Every change is logged, and risky actions like revoking a seat can be undone in one click."],
];

const PROBLEMS = [
  ["SaaS sprawl", "Teams buy tools on their own, and the company pays twice for the same thing.", "Duplicate tool detection and spend by department."],
  ["Idle seats", "Departing employees and unused accounts keep costing money every month.", "Idle seat flags at 30, 60 and 90 days, with one-click revoke."],
  ["Surprise auto-renewals", "Cancellation windows pass unnoticed and a full year is billed.", "Cancel-by dates, countdowns and auto-renew alerts."],
  ["Shadow IT risk", "Unapproved apps hold company data with no review.", "A request and approval flow plus security flags."],
];

export default function Home() {
  const { licenses, loading } = useLicenses();
  const { user, theme } = useSelector((s) => s.settings);
  const dispatch = useDispatch();
  const s = computeStats(licenses);
  const topSavings = licenses.filter((l) => idleSeatsOf(l).length).sort((a, b) => idleCost(b) - idleCost(a)).slice(0, 3);

  const cta = user
    ? <Link to="/dashboard" className="btn">Open dashboard</Link>
    : <Link to="/login" className="btn">Sign in to try it</Link>;

  return (
    <div className="site">
      <header className="site-nav">
        <Link to="/" className="brand">License<span>Grid</span></Link>
        <nav>
          <a href="#features">Features</a>
          <a href="#problems">Problems solved</a>
          <a href="#roles">Roles</a>
        </nav>
        <div className="row">
          <button className="theme-btn" onClick={() => dispatch(setTheme(theme === "dark" ? "light" : "dark"))} aria-label="Toggle light and dark theme">
            <Icon name={theme === "dark" ? "sun" : "moon"} />
          </button>
          {cta}
        </div>
      </header>

      <section className="home-hero">
        <p className="eyebrow">Software license management</p>
        <h1>Stop paying for software nobody uses.</h1>
        <p className="home-lead">
          LicenseGrid tracks every subscription, seat and renewal in one place, so you can cut waste, avoid surprise renewals and keep unapproved tools in check.
        </p>
        <div className="row">
          {cta}
          <a href="#features" className="btn ghost">See what it does</a>
        </div>
      </section>

      <section className="site-section" aria-labelledby="live">
        <h2 id="live">Live overview</h2>
        <p className="muted lead">This is real data from the demo workspace, not a mock-up.</p>
        {loading ? (
          <div className="state-box"><div className="spinner" />Loading the demo workspace…</div>
        ) : (
          <>
            <div className="kpi-grid">
              <KpiCard label="Monthly spend" value={s.totalMonthly} format={(n) => money(n)} note={`${money(s.totalAnnual)} per year`} />
              <KpiCard label="Active licenses" value={s.licenseCount} note={`${s.assignedSeats} seats assigned`} />
              <KpiCard label="Idle seats" value={s.idleSeats} note={`${money(s.potentialSavings)} a month wasted`} tone="warn" />
              <KpiCard label="Renewals due in 30 days" value={s.renewalsDue} note="Auto-renew flags checked" tone={s.renewalsDue ? "danger" : ""} />
            </div>
            <div className="two-col">
              <section className="panel"><h2>Where the money goes</h2><Donut title="Spend by category" data={spendBy(licenses, "category")} /></section>
              <section className="panel">
                <h2>Biggest savings right now</h2>
                {topSavings.length === 0 && <p className="muted">No idle seats found.</p>}
                <ul className="list">
                  {topSavings.map((l) => (
                    <li key={l.id}>
                      <span><b>{l.name}</b><div className="muted small">{idleSeatsOf(l).length} unused seat{idleSeatsOf(l).length > 1 ? "s" : ""}</div></span>
                      <strong className="save">Save {money(idleCost(l))}/mo</strong>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </>
        )}
      </section>

      <section id="features" className="site-section">
        <h2>Everything in one place</h2>
        <div className="feature-grid">
          {FEATURES.map(([icon, title, text]) => (
            <article key={title} className="feature">
              <span className="feature-icon"><Icon name={icon} size={22} /></span>
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="problems" className="site-section">
        <h2>Four problems it solves</h2>
        <div className="problem-grid">
          {PROBLEMS.map(([title, problem, fix]) => (
            <article key={title} className="panel problem">
              <h3>{title}</h3>
              <p className="muted">{problem}</p>
              <p><b>How LicenseGrid helps:</b> {fix}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="roles" className="site-section">
        <h2>Built for two kinds of people</h2>
        <div className="two-col">
          <article className="panel"><h3>IT admin</h3><p className="muted">Full control. Add and edit licenses, assign, revoke and reallocate seats, offboard people, approve tool requests and set the budget.</p></article>
          <article className="panel"><h3>Finance</h3><p className="muted">Read-only access to spend, renewals, analytics and activity, so budgets can be reviewed without anyone changing seat assignments.</p></article>
        </div>
      </section>

      <section className="cta-band">
        <h2>Ready to see it in action?</h2>
        <p>Sign in as an IT admin or a Finance viewer. No setup needed.</p>
        {cta}
      </section>

      <footer className="site-foot muted small">LicenseGrid. Built for Front End Engineering-II at Chitkara University.</footer>
    </div>
  );
}
