import { Link } from "react-router-dom";
import { useLicenses } from "../context/LicenseContext";
import { daysUntil, renewalBucket, money, monthlyCost, cancelBy } from "../utils/helpers";
import useIsAdmin from "../hooks/useIsAdmin";

const GROUPS = [
  { key: "overdue", title: "Past renewal date" },
  { key: "30", title: "Within 30 days" },
  { key: "60", title: "31 to 60 days" },
  { key: "90", title: "61 to 90 days" },
  { key: "later", title: "More than 90 days away" },
];

export default function Renewals() {
  const { licenses, dispatch } = useLicenses();
  const isAdmin = useIsAdmin();
  const sorted = [...licenses].sort((a, b) => daysUntil(a.renewalDate) - daysUntil(b.renewalDate));

  return (
    <>
      <div className="page-head"><h1>Renewals</h1></div>
      <p className="muted lead">Turn off auto-renew on anything you plan to drop. The switch takes effect in LicenseGrid immediately; remember to cancel with the vendor too.</p>

      {GROUPS.map((g) => {
        const items = sorted.filter((l) => renewalBucket(daysUntil(l.renewalDate)) === g.key);
        if (!items.length) return null;
        return (
          <section className="panel" key={g.key}>
            <h2>{g.title} <span className="count">{items.length}</span></h2>
            <ul className="list">
              {items.map((l) => {
                const d = daysUntil(l.renewalDate);
                const pct = Math.max(0, Math.min(100, 100 - (d / 90) * 100));
                return (
                  <li key={l.id} className="renewal-row">
                    <div>
                      <Link to={`/licenses/${l.id}`}><b>{l.name}</b></Link>
                      <div className="muted small">
                        {l.renewalDate}, {money(monthlyCost(l))} a month, billed {l.billing.toLowerCase()}
                        {l.autoRenew && l.noticeDays > 0 && `. Cancel by ${cancelBy(l)}`}
                      </div>
                    </div>
                    <div className="countdown" aria-label={`${d} days left`}>
                      <div className="bar"><i style={{ width: `${pct}%` }} className={d <= 30 ? "danger" : d <= 60 ? "warn" : "ok"} /></div>
                      <span>{d < 0 ? "Expired" : `${d} days`}</span>
                    </div>
                    <label className="switch">
                      <input type="checkbox" checked={l.autoRenew} disabled={!isAdmin} onChange={() => dispatch({ type: "TOGGLE_AUTORENEW", id: l.id })} />
                      <span>{l.autoRenew ? "Auto-renew on" : "Auto-renew off"}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
  );
}
