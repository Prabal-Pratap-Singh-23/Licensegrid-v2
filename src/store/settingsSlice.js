import { createSlice } from "@reduxjs/toolkit";

const KEY = "licensegrid.settings";
const defaults = { role: "viewer", theme: "dark", budget: 650, user: null };

function load() {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return defaults; }
}

// Settings slice: who is signed in (user + role), how it looks (theme), and the monthly budget
const settingsSlice = createSlice({
  name: "settings",
  initialState: load(),
  reducers: {
    login(state, { payload }) { state.user = payload; state.role = payload.role; },
    logout(state) { state.user = null; state.role = "viewer"; },
    setTheme(state, { payload }) { state.theme = payload; },
    setBudget(state, { payload }) { state.budget = payload; },
  },
});

export const { login, logout, setTheme, setBudget } = settingsSlice.actions;
export default settingsSlice.reducer;
