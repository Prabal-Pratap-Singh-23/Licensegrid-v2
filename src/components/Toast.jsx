import { useEffect } from "react";
import { useLicenses } from "../context/LicenseContext";

// Shows "Seat revoked. Undo" for 7 seconds after a risky action
export default function Toast() {
  const { undo, dispatch } = useLicenses();

  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => dispatch({ type: "CLEAR_UNDO" }), 7000);
    return () => clearTimeout(t);
  }, [undo, dispatch]);

  if (!undo) return null;
  return (
    <div className="toast" role="status">
      <span>{undo.label}</span>
      <button className="link-btn" onClick={() => dispatch({ type: "UNDO" })}>Undo</button>
      <button className="icon-btn" onClick={() => dispatch({ type: "CLEAR_UNDO" })} aria-label="Dismiss">×</button>
    </div>
  );
}
