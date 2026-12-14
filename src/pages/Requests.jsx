import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useLicenses } from "../context/LicenseContext";
import { addRequest, setRequestStatus } from "../store/requestsSlice";
import { addDays, todayStr, timeAgo, money } from "../utils/helpers";
import useIsAdmin from "../hooks/useIsAdmin";
import Modal from "../components/Modal";
import RequestForm from "../components/RequestForm";

export default function Requests() {
  const { licenses, dispatch: ldispatch } = useLicenses();
  const requests = useSelector((s) => s.requests.items);
  const dispatch = useDispatch();
  const isAdmin = useIsAdmin();
  const [open, setOpen] = useState(false);

  const untracked = licenses.filter((l) => l.approved === false);

  // Approving a request creates a tracked license (Redux status + Context data)
  const approve = (r) => {
    dispatch(setRequestStatus({ id: r.id, status: "approved" }));
    ldispatch({ type: "ADD_LICENSE", payload: {
      name: r.tool, vendor: r.tool, category: "Other", department: r.department, costPerSeat: r.estCost || 1, totalSeats: 1,
      billing: "Monthly", renewalDate: addDays(30), autoRenew: false, contact: "", approved: true,
      contractTerm: "Monthly", noticeDays: 0, startDate: todayStr(),
    } });
  };

  return (
    <>
      <div className="page-head">
        <h1>Tool requests</h1>
        <button className="btn" onClick={() => setOpen(true)}>Request a tool</button>
      </div>
      <p className="muted lead">Shadow IT is software people use without IT knowing. Employees can ask for tools here, and admins approve them before money is spent.</p>

      <section className="panel">
        <h2>Tracked tools that are not approved <span className="count">{untracked.length}</span></h2>
        {untracked.length === 0 && <p className="muted">Everything you track is approved.</p>}
        <ul className="list">
          {untracked.map((l) => (
            <li key={l.id}>
              <span><Link to={`/licenses/${l.id}`}>{l.name}</Link><div className="muted small">{l.department} team, {l.seats.length} seats in use</div></span>
              {isAdmin && <button className="btn small" onClick={() => ldispatch({ type: "TOGGLE_APPROVED", id: l.id })}>Approve</button>}
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h2>Requests <span className="count">{requests.length}</span></h2>
        {requests.length === 0 && <p className="muted">No requests yet. Use Request a tool to send the first one.</p>}
        <ul className="list">
          {requests.map((r) => (
            <li key={r.id}>
              <span>
                <b>{r.tool}</b> <span className="muted small">for {r.department}, about {money(r.estCost)}/mo</span>
                <div className="muted small">{r.requester}: {r.reason} ({timeAgo(r.createdAt)})</div>
              </span>
              {r.status === "pending" && isAdmin ? (
                <span className="row">
                  <button className="btn small" onClick={() => approve(r)}>Approve</button>
                  <button className="btn small ghost" onClick={() => dispatch(setRequestStatus({ id: r.id, status: "rejected" }))}>Reject</button>
                </span>
              ) : (
                <span className={`badge ${r.status === "approved" ? "ok" : r.status === "rejected" ? "danger" : "warn"}`}>{r.status === "pending" ? "Waiting for admin" : r.status === "approved" ? "Approved" : "Rejected"}</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      {open && (
        <Modal title="Request a tool" onClose={() => setOpen(false)}>
          <RequestForm onCancel={() => setOpen(false)} onSubmit={(data) => { dispatch(addRequest(data)); setOpen(false); }} />
        </Modal>
      )}
    </>
  );
}
