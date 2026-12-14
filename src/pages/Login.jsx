import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../store/settingsSlice";
import { ACCOUNTS } from "../data/accounts";
import InputField from "../components/InputField";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((s) => s.settings.user);
  const [values, setValues] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({});
  const [formError, setFormError] = useState("");

  // Already signed in: go straight to the dashboard
  if (user) return <Navigate to="/dashboard" replace />;

  const goTo = location.state?.from || "/dashboard";

  const signIn = (account) => {
    dispatch(login({ name: account.name, email: account.email, role: account.role, title: account.title }));
    navigate(goTo, { replace: true });
  };

  const errors = {};
  if (!values.email.trim()) errors.email = "Enter your email.";
  else if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = "Enter a valid email, like you@company.com.";
  if (!values.password) errors.password = "Enter your password.";

  const change = (e) => { setValues((v) => ({ ...v, [e.target.name]: e.target.value })); setFormError(""); };
  const blur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const submit = (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (Object.keys(errors).length) return;
    const match = ACCOUNTS.find((a) => a.email === values.email.trim().toLowerCase() && a.password === values.password);
    if (!match) { setFormError("That email and password don't match a demo account."); return; }
    signIn(match);
  };

  return (
    <div className="login-page">
      <div className="login-wrap">
        <Link to="/" className="brand big">License<span>Grid</span></Link>
        <h1>Sign in to LicenseGrid</h1>
        <p className="muted">Pick a role to try the app, or enter a demo email and password.</p>

        <div className="role-cards">
          {ACCOUNTS.map((a) => (
            <button key={a.role} className="role-card" onClick={() => signIn(a)}>
              <span className="role-title">{a.title}</span>
              <span className="role-blurb">{a.blurb}</span>
              <span className="role-go">Sign in as {a.title} →</span>
            </button>
          ))}
        </div>

        <div className="divider"><span>or use email and password</span></div>

        <form onSubmit={submit} noValidate className="form-grid one">
          <InputField label="Email" name="email" type="email" autoComplete="username" value={values.email} onChange={change} onBlur={blur} error={touched.email ? errors.email : undefined} />
          <InputField label="Password" name="password" type="password" autoComplete="current-password" value={values.password} onChange={change} onBlur={blur} error={touched.password ? errors.password : undefined} />
          {formError && <p className="error" role="alert">{formError}</p>}
          <button type="submit" className="btn wide">Sign in</button>
        </form>

        <div className="demo-creds">
          <b>Demo logins</b>
          {ACCOUNTS.map((a) => (<div key={a.role} className="small muted">{a.title}: {a.email} / {a.password}</div>))}
        </div>
      </div>
    </div>
  );
}
