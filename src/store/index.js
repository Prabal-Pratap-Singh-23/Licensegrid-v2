import { configureStore } from "@reduxjs/toolkit";
import alertsReducer from "./alertsSlice";
import settingsReducer from "./settingsSlice";
import requestsReducer from "./requestsSlice";

export const store = configureStore({
  reducer: { alerts: alertsReducer, settings: settingsReducer, requests: requestsReducer },
});

// Keep settings and requests across page refreshes
store.subscribe(() => {
  try {
    const { settings, requests } = store.getState();
    localStorage.setItem("licensegrid.settings", JSON.stringify(settings));
    localStorage.setItem("licensegrid.requests", JSON.stringify(requests.items));
  } catch { /* storage unavailable: ignore */ }
});
