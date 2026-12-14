import { money, idleSeatsOf } from "../utils/helpers";

const COLORS = ["#3de0c0", "#6c8cff", "#ffb454", "#ff6b6b", "#b794ff", "#5ec8ff", "#9be564"];

// Donut chart drawn with SVG circles (no chart library needed)
export function Donut({ data, title }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 140 140" className="donut" role="img" aria-label={title}>
        <g transform="rotate(-90 70 70)">
          <circle cx="70" cy="70" r={r} fill="none" stroke="var(--line)" strokeWidth="16" />
          {data.map((d, i) => {
            const len = (d.value / total) * c;
            const el = (
              <circle key={d.label} cx="70" cy="70" r={r} fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="16"
                strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} />
            );
            offset += len;
            return el;
          })}
        </g>
        <text x="70" y="68" textAnchor="middle" className="donut-total">{money(data.reduce((s, d) => s + d.value, 0))}</text>
        <text x="70" y="84" textAnchor="middle" className="donut-sub">per month</text>
      </svg>
      <ul className="legend">
        {data.map((d, i) => (
          <li key={d.label}><i style={{ background: COLORS[i % COLORS.length] }} />{d.label}<b>{money(d.value)}</b></li>
        ))}
      </ul>
    </div>
  );
}

// Horizontal bars with plain CSS
export function BarList({ data }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  if (data.length === 0) return <p className="muted">No data yet.</p>;
  return (
    <ul className="bars">
      {data.map((d, i) => (
        <li key={d.label}>
          <span className="bar-label">{d.label}</span>
          <div className="bar"><i style={{ width: `${(d.value / max) * 100}%`, background: COLORS[i % COLORS.length] }} /></div>
          <span className="bar-val">{money(d.value)} <em>{Math.round((d.value / total) * 100)}%</em></span>
        </li>
      ))}
    </ul>
  );
}

// Stacked bar per app: active seats, idle seats, unassigned seats
export function SeatBars({ licenses }) {
  return (
    <>
      <p className="legend-inline"><i className="a" /> Active <i className="i" /> Idle <i className="f" /> Unassigned</p>
      <ul className="bars seatbars">
        {licenses.map((l) => {
          const idle = idleSeatsOf(l).length;
          const active = l.seats.length - idle;
          const free = Math.max(0, l.totalSeats - l.seats.length);
          const t = l.totalSeats || 1;
          return (
            <li key={l.id}>
              <span className="bar-label">{l.name}</span>
              <div className="stack">
                <i className="a" style={{ width: `${(active / t) * 100}%` }} />
                <i className="i" style={{ width: `${(idle / t) * 100}%` }} />
                <i className="f" style={{ width: `${(free / t) * 100}%` }} />
              </div>
              <span className="bar-val">{active} / {idle} / {free}</span>
            </li>
          );
        })}
      </ul>
    </>
  );
}
