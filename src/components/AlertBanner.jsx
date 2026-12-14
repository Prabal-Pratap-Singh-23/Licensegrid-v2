import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { dismissAlert, restoreAlerts } from "../store/alertsSlice";

export default function AlertBanner() {
  const alerts = useSelector((s) => s.alerts.items);
  const dismissedCount = useSelector((s) => s.alerts.dismissed.length);
  const dispatch = useDispatch();
  const [all, setAll] = useState(false);

  if (alerts.length === 0 && dismissedCount === 0) return null;
  const visible = all ? alerts : alerts.slice(0, 3);

  return (
    <div className="alert-stack" aria-live="polite">
      {visible.map((a) => (
        <div key={a.id} className={`alert ${a.level}`}>
          <b>{a.tag}</b>
          <span>{a.message}</span>
          <Link to={a.link}>Review</Link>
          <button className="icon-btn" onClick={() => dispatch(dismissAlert(a.id))} aria-label="Dismiss alert">×</button>
        </div>
      ))}
      <div className="row">
        {alerts.length > 3 && (
          <button className="link-btn" onClick={() => setAll(!all)}>{all ? "Show fewer alerts" : `Show all ${alerts.length} alerts`}</button>
        )}
        {dismissedCount > 0 && (
          <button className="link-btn" onClick={() => dispatch(restoreAlerts())}>Restore {dismissedCount} dismissed</button>
        )}
      </div>
    </div>
  );
}
