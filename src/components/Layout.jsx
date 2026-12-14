import { Suspense, useEffect, useState } from "react";
import { NavLink, Link, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useLicenses } from "../context/LicenseContext";
import useFetch from "../hooks/useFetch";
import { computeAlerts, setFx } from "../utils/helpers";
import { setAlerts } from "../store/alertsSlice";
import { setTheme, logout } from "../store/settingsSlice";
import AlertBanner from "./AlertBanner";
import Toast from "./Toast";
import Icon from "./Icons";

const NAV = [
  ["/dashboard", "Dashboard", "dashboard"],
  ["/licenses", "Licenses", "licenses"],
  ["/people", "People", "people"],
  ["/renewals", "Renewals", "renewals"],
  ["/analytics", "Analytics", "analytics"],
  ["/currency", "Currency", "analytics"],
  ["/requests", "Tool requests", "requests"],
  ["/activity", "Activity", "activity"],
];

const RATES = `${import.meta.env.VITE_RATES_URL || "https://api.frankfurter.dev/v1/latest"}?base=USD&symbols=INR,EUR,GBP`;

const initials = (name = "") => name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

export default function Layout() {
  const { licenses, loading, error, reload, resetData } = useLicenses();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { role, theme, budget, user } = useSelector((s) => s.settings);
  const pending = useSelector((s) => s.requests.items.filter((r) => r.status === "pending").length);

  const [currency, setCurrency] = useState(() => localStorage.getItem("licensegrid.currency") || "USD");
  const { data, error: rateError, retry } = useFetch(RATES);
  const rate = currency === "USD" ? 1 : data?.rates?.[currency];
  const shown = rate ? currency : "USD";
  setFx(currency, rate); // set before the pages below render
  useEffect(() => localStorage.setItem("licensegrid.currency", currency), [currency]);

  // Context -> Redux bridge: whenever licenses or budget change, rebuild the alert list
  useEffect(() => {
    if (!loading) dispatch(setAlerts(computeAlerts(licenses, budget)));
  }, [licenses, loading, budget, shown, rate, dispatch]);

  const signOut = () => { dispatch(logout()); navigate("/login"); };

  return (
    <div className="app">
      <aside className="sidebar">
        <Link to="/" className="brand">License<span>Grid</span></Link>
        <nav>
          <NavLink to="/" end><Icon name="home" /> Home</NavLink>
          {NAV.map(([to, label, icon]) => (
            <NavLink key={to} to={to}>
              <Icon name={icon} /> {label}
              {to === "/requests" && pending > 0 && <em className="pill">{pending}</em>}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <div className="profile">
            <span className="avatar" aria-hidden="true">{initials(user?.name)}</span>
            <div>
              <b>{user?.name}</b>
              <div className="small">{user?.title}</div>
            </div>
          </div>
          <div className="row">
            <button className="theme-btn" onClick={() => dispatch(setTheme(theme === "dark" ? "light" : "dark"))} aria-label="Toggle light and dark theme">
              <Icon name={theme === "dark" ? "sun" : "moon"} /> {theme === "dark" ? "Light" : "Dark"}
            </button>
            <button className="theme-btn" onClick={signOut}>Sign out</button>
          </div>
          <button className="link-btn side-reset" onClick={resetData}>Reset demo data</button>
        </div>
      </aside>

      <main>
        <div className="row end" role="group" aria-label="Currency" style={{ margin: "0 0 1rem" }}>
          {["USD", "INR", "EUR", "GBP"].map((c) => (
            <button key={c} className={`btn small ${shown === c ? "" : "ghost"}`} aria-pressed={shown === c}
              disabled={c !== "USD" && !data} onClick={() => setCurrency(c)}>{c}</button>
          ))}
          {rateError && <button className="link-btn" onClick={retry}>Rates failed. Try again</button>}
        </div>
        {role === "viewer" && <p className="viewer-note">You're signed in as Finance. You can see everything, but changes are turned off.</p>}
        {loading && <div className="state-box"><div className="spinner" />Loading your licenses…</div>}
        {error && (
          <div className="state-box err">
            <p>{error}</p>
            <div className="row">
              <button className="btn" onClick={reload}>Try again</button>
              <button className="btn ghost" onClick={resetData}>Reset demo data</button>
            </div>
          </div>
        )}
        {!loading && !error && (<><AlertBanner /><div key={`${shown}-${rate}`}><Suspense fallback={<p role="status">Loading page…</p>}><Outlet /></Suspense></div></>)}
      </main>
      <Toast />
    </div>
  );
}
