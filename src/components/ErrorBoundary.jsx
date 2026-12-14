import { Component } from "react";

// Catches crashes in any child component so the whole app doesn't go blank
export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error("LicenseGrid crashed:", error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="state-box">
        <h1>Something went wrong</h1>
        <p>The page hit an unexpected error. Reload to try again. Your saved data is safe.</p>
        <button className="btn" onClick={() => window.location.reload()}>Reload the page</button>
      </div>
    );
  }
}
