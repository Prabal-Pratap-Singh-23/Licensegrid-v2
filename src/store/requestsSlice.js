import { createSlice } from "@reduxjs/toolkit";
import { seedRequests } from "../data/seed";

const KEY = "licensegrid.requests";

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    return Array.isArray(saved) ? saved : seedRequests();
  } catch { return seedRequests(); }
}

// Shadow IT: tools employees ask for. Admins approve or reject them.
const requestsSlice = createSlice({
  name: "requests",
  initialState: { items: load() },
  reducers: {
    addRequest: {
      reducer(state, { payload }) { state.items.unshift(payload); },
      prepare(data) { return { payload: { ...data, id: Math.random().toString(36).slice(2, 9), status: "pending", createdAt: Date.now() } }; },
    },
    setRequestStatus(state, { payload: { id, status } }) {
      const r = state.items.find((x) => x.id === id);
      if (r) r.status = status;
    },
  },
});

export const { addRequest, setRequestStatus } = requestsSlice.actions;
export default requestsSlice.reducer;
