import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import App from "./App";
import { store } from "./store";
import { LicenseProvider } from "./context/LicenseContext";
import ErrorBoundary from "./components/ErrorBoundary";
import "./index.css";

// ErrorBoundary -> Redux (alerts, settings, requests) -> Router -> Context (licenses) -> App
ReactDOM.createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <Provider store={store}>
      <BrowserRouter>
        <LicenseProvider>
          <App />
        </LicenseProvider>
      </BrowserRouter>
    </Provider>
  </ErrorBoundary>
);
