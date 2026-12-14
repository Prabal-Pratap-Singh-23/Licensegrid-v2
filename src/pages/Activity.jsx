import { useLicenses } from "../context/LicenseContext";
import { timeAgo } from "../utils/helpers";

export default function Activity() {
  const { log } = useLicenses();
  return (
    <>
      <div className="page-head"><h1>Activity</h1></div>
      <p className="muted lead">A record of every change made in LicenseGrid, newest first.</p>
      <section className="panel">
        {log.length === 0 && <p className="muted">Nothing yet. Assign a seat or edit a license and it will appear here.</p>}
        <ul className="list">
          {log.map((e) => (
            <li key={e.id}><span>{e.message}</span><span className="muted small" title={new Date(e.at).toLocaleString()}>{timeAgo(e.at)}</span></li>
          ))}
        </ul>
      </section>
    </>
  );
}
