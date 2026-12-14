import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="state-box">
      <h1>Page not found</h1>
      <p>That address doesn't match any page in LicenseGrid.</p>
      <Link className="btn" to="/dashboard">Go to dashboard</Link>
    </div>
  );
}
