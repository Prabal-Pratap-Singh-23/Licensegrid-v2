import { useMemo, useState } from "react";
import { useLicenses } from "../context/LicenseContext";
import { peopleFrom, money } from "../utils/helpers";
import useIsAdmin from "../hooks/useIsAdmin";
import useDebounce from "../hooks/useDebounce";
import Pagination from "../components/Pagination";
import Modal from "../components/Modal";

export default function People() {
  const { licenses, dispatch } = useLicenses();
  const isAdmin = useIsAdmin();
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState(null); // person being offboarded

  const [page, setPage] = useState(1);
  const q = useDebounce(query).trim().toLowerCase();
  const people = useMemo(
    () => peopleFrom(licenses).filter((p) => !q || `${p.name} ${p.dept}`.toLowerCase().includes(q)),
    [licenses, q]
  );
  const pages = Math.max(1, Math.ceil(people.length / 8));
  const current = Math.min(page, pages); // stays valid after offboarding or filtering

  return (
    <>
      <div className="page-head"><h1>People</h1></div>
      <p className="muted lead">Every employee with a seat, and what they cost. When someone leaves, offboard them to release all their seats at once.</p>
      <input className="search" type="search" placeholder="Search by name or department" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} aria-label="Search people" style={{ marginBottom: "1rem" }} />

      <div className="table-wrap">
        <table>
          <thead><tr><th>Employee</th><th>Department</th><th>Apps</th><th>Cost per month</th><th>Idle seats</th>{isAdmin && <th />}</tr></thead>
          <tbody>
            {people.slice((current - 1) * 8, current * 8).map((p) => (
              <tr key={p.key}>
                <td><b>{p.name}</b></td>
                <td>{p.dept}</td>
                <td className="badges">{p.apps.map((a) => (<span key={a.seat.id} className={`badge ${a.seat.lastActiveDays >= 30 ? "warn" : "neutral"}`}>{a.license.name}</span>))}</td>
                <td>{money(p.cost)}</td>
                <td>{p.idle > 0 ? <span className="badge warn">{p.idle}</span> : <span className="muted">0</span>}</td>
                {isAdmin && <td><button className="link-btn danger-text" onClick={() => setTarget(p)}>Offboard</button></td>}
              </tr>
            ))}
          </tbody>
        </table>
        {people.length === 0 && <p className="empty">No one matches your search.</p>}
      </div>

      <Pagination page={current} pages={pages} onChange={setPage} />

      {target && (
        <Modal title={`Offboard ${target.name}`} onClose={() => setTarget(null)}>
          <p>This releases {target.apps.length} seat{target.apps.length === 1 ? "" : "s"} and saves {money(target.cost)} a month. You can undo it right after.</p>
          <ul className="list">
            {target.apps.map((a) => (<li key={a.seat.id}><span>{a.license.name}</span><span className="muted">{money(a.license.costPerSeat)}/mo</span></li>))}
          </ul>
          <div className="form-actions" style={{ display: "flex", justifyContent: "flex-end", gap: ".6rem", marginTop: "1rem" }}>
            <button className="btn ghost" onClick={() => setTarget(null)}>Cancel</button>
            <button className="btn" onClick={() => { dispatch({ type: "OFFBOARD", name: target.name }); setTarget(null); }}>Release all seats</button>
          </div>
        </Modal>
      )}
    </>
  );
}
