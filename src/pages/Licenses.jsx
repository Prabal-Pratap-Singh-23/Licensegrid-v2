import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useLicenses } from "../context/LicenseContext";
import { daysUntil, money, monthlyCost, idleSeatsOf, downloadCsv } from "../utils/helpers";
import useIsAdmin from "../hooks/useIsAdmin";
import Modal from "../components/Modal";
import LicenseForm from "../components/LicenseForm";
import Icon from "../components/Icons";

const FILTERS = [
  { key: "all", label: "All", test: () => true },
  { key: "idle", label: "Has idle seats", test: (l) => idleSeatsOf(l).length > 0 },
  { key: "renewing", label: "Renewing in 30 days", test: (l) => { const d = daysUntil(l.renewalDate); return d >= 0 && d <= 30; } },
  { key: "auto", label: "Auto-renew on", test: (l) => l.autoRenew },
  { key: "unapproved", label: "Not approved", test: (l) => l.approved === false },
];

// How each sortable column turns a license into something comparable
const SORTERS = {
  name: (l) => l.name.toLowerCase(),
  seats: (l) => l.seats.length,
  cost: (l) => monthlyCost(l),
  renewal: (l) => l.renewalDate,
  idle: (l) => idleSeatsOf(l).length,
};

export default function Licenses() {
  const { licenses, dispatch } = useLicenses();
  const isAdmin = useIsAdmin();
  // Local UI state: only this page cares about search, filter, sort and the modal
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [adding, setAdding] = useState(false);
  const [sort, setSort] = useState({ key: "name", dir: 1 });

  const rows = useMemo(() => {
    const test = FILTERS.find((f) => f.key === filter).test;
    const q = query.trim().toLowerCase();
    const get = SORTERS[sort.key];
    return licenses
      .filter((l) => test(l) && (!q || `${l.name} ${l.vendor} ${l.category} ${l.department}`.toLowerCase().includes(q)))
      .sort((a, b) => (get(a) > get(b) ? 1 : get(a) < get(b) ? -1 : 0) * sort.dir);
  }, [licenses, query, filter, sort]);

  const toggleSort = (key) => setSort((s) => (s.key === key ? { key, dir: -s.dir } : { key, dir: 1 }));
  const Th = ({ k, children }) => (
    <th aria-sort={sort.key === k ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
      <button className="th-btn" onClick={() => toggleSort(k)}>{children}{sort.key === k ? (sort.dir === 1 ? " ▲" : " ▼") : ""}</button>
    </th>
  );

  return (
    <>
      <div className="page-head">
        <h1>Licenses</h1>
        <div className="row">
          <button className="btn ghost" onClick={() => downloadCsv(rows)}><Icon name="download" size={16} /> Export CSV</button>
          {isAdmin && <button className="btn" onClick={() => setAdding(true)}>Add license</button>}
        </div>
      </div>

      <div className="toolbar">
        <input className="search" type="search" placeholder="Search by app, vendor, category or department" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search licenses" />
        <div className="chips">
          {FILTERS.map((f) => (
            <button key={f.key} className={`chip ${filter === f.key ? "on" : ""}`} onClick={() => setFilter(f.key)}>
              {f.label} <span>{licenses.filter(f.test).length}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><Th k="name">App</Th><th>Vendor</th><Th k="seats">Seats used</Th><Th k="cost">Monthly cost</Th><Th k="renewal">Renewal</Th><Th k="idle">Status</Th>{isAdmin && <th />}</tr>
          </thead>
          <tbody>
            {rows.map((l) => {
              const idle = idleSeatsOf(l).length;
              const d = daysUntil(l.renewalDate);
              return (
                <tr key={l.id}>
                  <td><Link to={`/licenses/${l.id}`}><b>{l.name}</b></Link><div className="muted small">{l.category}</div></td>
                  <td>{l.vendor}</td>
                  <td>{l.seats.length} / {l.totalSeats}</td>
                  <td>{money(monthlyCost(l))}</td>
                  <td>{l.renewalDate}<div className="muted small">{d < 0 ? "Expired" : `in ${d} days`}</div></td>
                  <td className="badges">
                    {idle > 0 && <span className="badge warn">{idle} idle</span>}
                    {d >= 0 && d <= 30 && <span className="badge danger">Renews soon</span>}
                    {l.autoRenew && <span className="badge neutral">Auto-renew</span>}
                    {l.approved === false && <span className="badge security">Not approved</span>}
                    {!idle && !(d >= 0 && d <= 30) && l.approved !== false && <span className="badge ok">Healthy</span>}
                  </td>
                  {isAdmin && (
                    <td><button className="link-btn danger-text" onClick={() => dispatch({ type: "DELETE_LICENSE", id: l.id })}>Delete</button></td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="empty">No licenses match. Clear the search or pick another filter.</p>}
      </div>

      {adding && (
        <Modal title="Add a license" onClose={() => setAdding(false)}>
          <LicenseForm onCancel={() => setAdding(false)} onSubmit={(data) => { dispatch({ type: "ADD_LICENSE", payload: data }); setAdding(false); }} />
        </Modal>
      )}
    </>
  );
}
