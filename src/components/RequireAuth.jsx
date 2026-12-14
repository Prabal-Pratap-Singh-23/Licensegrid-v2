import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

// Route guard: if nobody is signed in, send them to /login and remember where they were going
export default function RequireAuth({ children }) {
  const user = useSelector((s) => s.settings.user);
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}
