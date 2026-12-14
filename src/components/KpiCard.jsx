import { useEffect, useState } from "react";

// Numbers count up once when the card appears (skipped if the user prefers reduced motion)
function useCountUp(target, ms = 800) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (typeof target !== "number") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(target); return; }
    let raf, start;
    const tick = (t) => {
      start = start ?? t;
      const p = Math.min((t - start) / ms, 1);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

export default function KpiCard({ label, value, note, tone = "", format = (n) => Math.round(n) }) {
  const animated = useCountUp(typeof value === "number" ? value : 0);
  const shown = typeof value === "number" ? format(animated) : value;
  return (
    <div className={`kpi ${tone}`}>
      <span className="kpi-label">{label}</span>
      <strong className="kpi-value">{shown}</strong>
      {note && <span className="kpi-note">{note}</span>}
    </div>
  );
}
