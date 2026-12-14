import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useLicenses } from "../context/LicenseContext";
import { daysUntil, money, monthlyCost, idleSeatsOf, idleCost, idleTier, freeSeats, cancelBy } from "../utils/helpers";
import useIsAdmin from "../hooks/useIsAdmin";
import Modal from "../components/Modal";
import AssignSeatForm from "../components/AssignSeatForm";
import LicenseForm from "../components/LicenseForm";
import PaymentForm from "../components/PaymentForm";
import KpiCard from "../components/KpiCard";

export default function LicenseDetail() {
  const { id } = useParams(); // dynamic route param
  const navigate = useNavigate();
  const { licenses, dispatch } = useLicenses();
  const isAdmin = useIsAdmin();
  const [assigning, setAssigning] = useState(false);
  const [editing, setEditing] = useState(false);
  const [paying, setPaying] = useState(false);
  const [moving, setMoving] = useState(null); // seat being reallocated

  const l = licenses.find((x) => x.id === id);
  if (!l) {
    return (
      <div className="state-box">
        <p>We couldn't find that license. It may have been deleted.</p>
        <Link className="btn" to="/licenses">Back to licenses</Link>
      </div>
    );
  }

  const d = daysUntil(l.renewalDate);
  const idle = idleSeatsOf(l).length;
  const targets = licenses.filter((x) => x.id !== l.id && freeSeats(x) > 0);
  const payments = l.payments || [];

  return (
    <>
      <p className="crumb"><Link to="/licenses">Licenses</Link> / {l.name}</p>
      <div className="page-head">
        <h1>{l.name}</h1>
        {isAdmin && (
          <div className="row">
            <button className="btn ghost" onClick={() => setEditing(true)}>Edit license</button>
            <button className="btn ghost" onClick={() => dispatch({ type: "TOGGLE_AUTORENEW", id: l.id })}>{l.autoRenew ? "Turn off auto-renew" : "Turn on auto-renew"}</button>
            <button className="btn" onClick={() => setAssigning(true)} disabled={freeSeats(l) === 0}>Assign seat</button>
          </div>
        )}
      </div>

      <section className="kpi-grid">
        <KpiCard label="Monthly cost" value={money(monthlyCost(l))} note={`${money(l.costPerSeat)} per seat`} />
        <KpiCard label="Seats used" value={`${l.seats.length} / ${l.totalSeats}`} note={`${freeSeats(l)} unassigned`} />
        <KpiCard label="Idle seats" value={idle} note={idle ? `Save ${money(idleCost(l))} a month` : "None"} tone={idle ? "warn" : ""} />
        <KpiCard label="Renews" value={d < 0 ? "Expired" : `${d} days`} note={`${l.renewalDate}, ${l.autoRenew ? "auto-renews" : "manual"}`} tone={d >= 0 && d <= 30 && l.autoRenew ? "danger" : ""} />
      </section>

      <div className="two-col">
        <section className="panel">
          <h2>Vendor details</h2>
          <dl className="details">
            <div><dt>Vendor</dt><dd>{l.vendor}</dd></div>
            <div><dt>Category</dt><dd>{l.category}</dd></div>
            <div><dt>Owning department</dt><dd>{l.department}</dd></div>
            <div><dt>Contact</dt><dd>{l.contact || "Not provided"}</dd></div>
            <div><dt>IT approval</dt><dd>{l.approved === false ? "Not approved" : "Approved"}</dd></div>
          </dl>
          {isAdmin && l.approved === false && <button className="btn small" style={{ marginTop: ".9rem" }} onClick={() => dispatch({ type: "TOGGLE_APPROVED", id: l.id })}>Approve this tool</button>}
        </section>

        <section className="panel">
          <h2>Contract terms</h2>
          <dl className="details">
            <div><dt>Term</dt><dd>{l.contractTerm || "Not set"}</dd></div>
            <div><dt>Started</dt><dd>{l.startDate || "Not set"}</dd></div>
            <div><dt>Billing</dt><dd>{l.billing}</dd></div>
            <div><dt>Cancel notice</dt><dd>{l.noticeDays ? `${l.noticeDays} days` : "None"}</dd></div>
            <div><dt>Cancel by</dt><dd>{l.autoRenew && l.noticeDays ? cancelBy(l) : "Not needed"}</dd></div>
            <div><dt>Auto-renew</dt><dd>{l.autoRenew ? "On" : "Off"}</dd></div>
          </dl>
        </section>
      </div>

      <section className="panel" style={{ marginTop: "1.25rem" }}>
        <div className="panel-head">
          <h2>Payment history</h2>
          {isAdmin && <button className="btn small" onClick={() => setPaying(true)}>Record payment</button>}
        </div>
        {payments.length === 0 && <p className="muted">No payments recorded yet.</p>}
        {payments.length > 0 && (
          <div className="table-wrap flat">
            <table style={{ minWidth: 420 }}>
              <thead><tr><th>Date</th><th>Amount</th><th>Note</th></tr></thead>
              <tbody>{payments.map((p) => (<tr key={p.id}><td>{p.date}</td><td>{money(p.amount)}</td><td>{p.note}</td></tr>))}</tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel">
        <h2>Seats</h2>
        {l.seats.length === 0 && <p className="muted">No one has a seat yet.{isAdmin ? " Use Assign seat to add the first person." : ""}</p>}
        {l.seats.length > 0 && (
          <div className="table-wrap flat">
            <table>
              <thead><tr><th>Employee</th><th>Department</th><th>Project</th><th>Last active</th><th>Status</th>{isAdmin && <th>Actions</th>}</tr></thead>
              <tbody>
                {l.seats.map((s) => {
                  const tier = idleTier(s.lastActiveDays);
                  return (
                    <tr key={s.id}>
                      <td><b>{s.user}</b></td>
                      <td>{s.dept}</td>
                      <td>{s.project || <span className="muted">None</span>}</td>
                      <td>{s.lastActiveDays === 0 ? "Today" : `${s.lastActiveDays} days ago`}</td>
                      <td>{tier ? <span className={`badge ${tier >= 90 ? "danger" : "warn"}`}>Idle {tier}+ days</span> : <span className="badge ok">Active</span>}</td>
                      {isAdmin && (
                        <td className="row">
                          <button className="link-btn" onClick={() => dispatch({ type: "TOGGLE_SEAT_ACTIVITY", id: l.id, seatId: s.id })}>{tier ? "Mark active" : "Mark inactive"}</button>
                          <button className="link-btn" onClick={() => setMoving(s)} disabled={targets.length === 0}>Reallocate</button>
                          <button className="link-btn danger-text" onClick={() => dispatch({ type: "REVOKE_SEAT", id: l.id, seatId: s.id })}>Revoke</button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {isAdmin && (
        <div className="row end">
          <button className="link-btn danger-text" onClick={() => { dispatch({ type: "DELETE_LICENSE", id: l.id }); navigate("/licenses"); }}>Delete this license</button>
        </div>
      )}

      {assigning && (
        <Modal title={`Assign a ${l.name} seat`} onClose={() => setAssigning(false)}>
          <AssignSeatForm license={l} onCancel={() => setAssigning(false)}
            onSubmit={({ user, dept, project }) => { dispatch({ type: "ASSIGN_SEAT", id: l.id, user, dept, project }); setAssigning(false); }} />
        </Modal>
      )}

      {editing && (
        <Modal title={`Edit ${l.name}`} onClose={() => setEditing(false)}>
          <LicenseForm initial={l} minSeats={l.seats.length} submitLabel="Save changes" onCancel={() => setEditing(false)}
            onSubmit={(changes) => { dispatch({ type: "UPDATE_LICENSE", id: l.id, changes }); setEditing(false); }} />
        </Modal>
      )}

      {paying && (
        <Modal title={`Record a ${l.name} payment`} onClose={() => setPaying(false)}>
          <PaymentForm defaultAmount={l.billing === "Annual" ? monthlyCost(l) * 12 : monthlyCost(l)} onCancel={() => setPaying(false)}
            onSubmit={(payment) => { dispatch({ type: "ADD_PAYMENT", id: l.id, payment }); setPaying(false); }} />
        </Modal>
      )}

      {moving && (
        <Modal title={`Move ${moving.user} to another app`} onClose={() => setMoving(null)}>
          <p className="muted">This frees the {l.name} seat and gives {moving.user} a seat in the app you choose.</p>
          <ul className="list pick">
            {targets.map((t) => (
              <li key={t.id}>
                <span>{t.name} <span className="muted small">({freeSeats(t)} seats free)</span></span>
                <button className="btn small" onClick={() => { dispatch({ type: "REALLOCATE_SEAT", id: l.id, seatId: moving.id, toId: t.id }); setMoving(null); }}>Move here</button>
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </>
  );
}
