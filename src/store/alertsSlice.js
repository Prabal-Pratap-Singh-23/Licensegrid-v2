import { createSlice } from "@reduxjs/toolkit";

// Redux owns cross-cutting alerts; Context owns the license data they come from.
const alertsSlice = createSlice({
  name: "alerts",
  initialState: { items: [], dismissed: [] },
  reducers: {
    // Immer lets us "mutate" here safely; RTK turns it into immutable updates.
    setAlerts(state, { payload }) {
      state.items = payload.filter((a) => !state.dismissed.includes(a.id));
    },
    dismissAlert(state, { payload: id }) {
      state.dismissed.push(id);
      state.items = state.items.filter((a) => a.id !== id);
    },
    restoreAlerts(state) {
      state.dismissed = [];
    },
  },
});

export const { setAlerts, dismissAlert, restoreAlerts } = alertsSlice.actions;
export default alertsSlice.reducer;
