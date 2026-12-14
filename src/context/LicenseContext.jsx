import { createContext, useContext, useEffect, useReducer, useCallback } from "react";
import { makeSeed } from "../data/seed";

const LicenseContext = createContext(null);
const STORAGE_KEY = "licensegrid.v2";
const MAX_LOG = 60;

const initialState = { licenses: [], log: [], undo: null, loading: true, error: null };
const uid = () => Math.random().toString(36).slice(2, 9);

// Pure function: (oldState, action) -> newState. Never mutate state.
export function reducer(state, action) {
  const find = (id) => state.licenses.find((l) => l.id === id);
  const mapL = (id, fn) => state.licenses.map((l) => (l.id === id ? fn(l) : l));
  // Every change goes through commit(): updates licenses, writes an activity log entry,
  // and (for risky actions) keeps a snapshot so the user can undo.
  const commit = (licenses, message, undoable = false) => ({
    ...state,
    licenses,
    log: [{ id: uid(), at: Date.now(), message }, ...state.log].slice(0, MAX_LOG),
    undo: undoable ? { label: message, licenses: state.licenses, at: Date.now() } : null,
  });

  switch (action.type) {
    case "LOAD_START":
      return { ...state, loading: true, error: null };
    case "LOAD_SUCCESS":
      return { ...initialState, licenses: action.payload.licenses, log: action.payload.log || [], loading: false };
    case "LOAD_ERROR":
      return { ...state, loading: false, error: action.payload };

    case "ADD_LICENSE":
      return commit([{ payments: [], ...action.payload, id: uid(), seats: [] }, ...state.licenses], `Added license ${action.payload.name}`);
    case "UPDATE_LICENSE": {
      const l = find(action.id);
      return l ? commit(mapL(action.id, (x) => ({ ...x, ...action.changes })), `Updated ${l.name}`) : state;
    }
    case "DELETE_LICENSE": {
      const l = find(action.id);
      return l ? commit(state.licenses.filter((x) => x.id !== action.id), `Deleted ${l.name}`, true) : state;
    }
    case "TOGGLE_AUTORENEW": {
      const l = find(action.id);
      return l ? commit(mapL(action.id, (x) => ({ ...x, autoRenew: !x.autoRenew })), `Turned auto-renew ${l.autoRenew ? "off" : "on"} for ${l.name}`) : state;
    }
    case "TOGGLE_APPROVED": {
      const l = find(action.id);
      return l ? commit(mapL(action.id, (x) => ({ ...x, approved: x.approved === false })), `${l.approved === false ? "Approved" : "Unapproved"} ${l.name}`) : state;
    }
    case "ADD_PAYMENT": {
      const l = find(action.id);
      return l ? commit(mapL(action.id, (x) => ({ ...x, payments: [{ id: uid(), ...action.payment }, ...(x.payments || [])] })), `Recorded a ${l.name} payment`) : state;
    }

    case "ASSIGN_SEAT": {
      const l = find(action.id);
      if (!l) return state;
      const seat = { id: uid(), user: action.user, dept: action.dept, project: action.project || "", lastActiveDays: 0 };
      return commit(mapL(action.id, (x) => ({ ...x, seats: [...x.seats, seat] })), `Assigned a ${l.name} seat to ${action.user}`);
    }
    case "REVOKE_SEAT": {
      const l = find(action.id);
      const s = l?.seats.find((x) => x.id === action.seatId);
      if (!s) return state;
      return commit(mapL(action.id, (x) => ({ ...x, seats: x.seats.filter((y) => y.id !== action.seatId) })), `Revoked ${l.name} seat from ${s.user}`, true);
    }
    // Mark a seat inactive (60 days) or active again (0 days)
    case "TOGGLE_SEAT_ACTIVITY": {
      const l = find(action.id);
      const s = l?.seats.find((x) => x.id === action.seatId);
      if (!s) return state;
      const wasIdle = s.lastActiveDays >= 30;
      return commit(
        mapL(action.id, (x) => ({ ...x, seats: x.seats.map((y) => (y.id === action.seatId ? { ...y, lastActiveDays: wasIdle ? 0 : 60 } : y)) })),
        `Marked ${s.user} ${wasIdle ? "active" : "inactive"} on ${l.name}`
      );
    }
    case "REALLOCATE_SEAT": {
      const from = find(action.id);
      const to = find(action.toId);
      const seat = from?.seats.find((s) => s.id === action.seatId);
      if (!seat || !to) return state;
      const licenses = state.licenses.map((l) => {
        if (l.id === action.id) return { ...l, seats: l.seats.filter((s) => s.id !== action.seatId) };
        if (l.id === action.toId) return { ...l, seats: [...l.seats, { ...seat, id: uid(), lastActiveDays: 0 }] };
        return l;
      });
      return commit(licenses, `Moved ${seat.user} from ${from.name} to ${to.name}`);
    }
    // Bulk offboarding: release every seat a person holds, in every app
    case "OFFBOARD": {
      const key = action.name.toLowerCase();
      let count = 0;
      const licenses = state.licenses.map((l) => {
        const kept = l.seats.filter((s) => s.user.toLowerCase() !== key);
        count += l.seats.length - kept.length;
        return kept.length === l.seats.length ? l : { ...l, seats: kept };
      });
      return count ? commit(licenses, `Offboarded ${action.name}: released ${count} seat${count === 1 ? "" : "s"}`, true) : state;
    }

    case "UNDO":
      return state.undo
        ? { ...state, licenses: state.undo.licenses, undo: null, log: [{ id: uid(), at: Date.now(), message: `Undid: ${state.undo.label}` }, ...state.log].slice(0, MAX_LOG) }
        : state;
    case "CLEAR_UNDO":
      return { ...state, undo: null };
    default:
      return state;
  }
}

export function LicenseProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Simulated async load (localStorage behind a short delay) with loading/error states
  const load = useCallback(() => {
    dispatch({ type: "LOAD_START" });
    const t = setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const saved = raw ? JSON.parse(raw) : null;
        const ok = saved && Array.isArray(saved.licenses);
        dispatch({ type: "LOAD_SUCCESS", payload: ok ? saved : { licenses: makeSeed(), log: [] } });
      } catch {
        dispatch({ type: "LOAD_ERROR", payload: "Saved data could not be read. Reset the demo data to continue." });
      }
    }, 700);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => load(), [load]);

  useEffect(() => {
    if (!state.loading && !state.error) localStorage.setItem(STORAGE_KEY, JSON.stringify({ licenses: state.licenses, log: state.log }));
  }, [state.licenses, state.log, state.loading, state.error]);

  const resetData = () => {
    localStorage.removeItem(STORAGE_KEY);
    dispatch({ type: "LOAD_SUCCESS", payload: { licenses: makeSeed(), log: [] } });
  };

  return <LicenseContext.Provider value={{ ...state, dispatch, reload: load, resetData }}>{children}</LicenseContext.Provider>;
}

export const useLicenses = () => {
  const ctx = useContext(LicenseContext);
  if (!ctx) throw new Error("useLicenses must be used inside <LicenseProvider>");
  return ctx;
};

