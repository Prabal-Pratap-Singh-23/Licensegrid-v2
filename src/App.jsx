import { lazy, Suspense, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { useSelector } from "react-redux";
import Layout from "./components/Layout";
import RequireAuth from "./components/RequireAuth";
const Currency = lazy(() => import("./pages/Currency"));
const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Licenses = lazy(() => import("./pages/Licenses"));
const LicenseDetail = lazy(() => import("./pages/LicenseDetail"));
const People = lazy(() => import("./pages/People"));
const Renewals = lazy(() => import("./pages/Renewals"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Requests = lazy(() => import("./pages/Requests"));
const Activity = lazy(() => import("./pages/Activity"));
const NotFound = lazy(() => import("./pages/NotFound"));

export default function App() {
  const theme = useSelector((s) => s.settings.theme);
  // Theme applies to every page, including the public Home and Login pages
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  return (
    <Suspense fallback={<div className="state-box">Loading page…</div>}>
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      {/* Signed-in pages share the sidebar layout */}
      <Route element={<RequireAuth><Layout /></RequireAuth>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/licenses" element={<Licenses />} />
        <Route path="/licenses/:id" element={<LicenseDetail />} />
        <Route path="/people" element={<People />} />
        <Route path="/renewals" element={<Renewals />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/requests" element={<Requests />} />
        <Route path="/currency" element={<Currency />} />
        <Route path="/activity" element={<Activity />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
    </Suspense>
  );
}
