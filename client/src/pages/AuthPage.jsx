import { useState } from "react";
import { ArrowRight, LockKeyhole, Mail, Plane, UserRound } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import http, { getErrorMessage } from "../api/http.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { user, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) {
    const destination = location.state?.from;
    return <Navigate to={destination?.pathname || "/"} state={destination?.state} replace />;
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isRegister) await signUp(form);
      else await signIn({ email: form.email, password: form.password });
      if (location.state?.from?.pathname) {
        navigate(location.state.from.pathname, {
          replace: true,
          state: location.state.from.state,
        });
      }
      else navigate("/", { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "We couldn't sign you in."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-art">
        <div className="auth-art-content">
          <Link className="brand brand-light" to="/"><span className="brand-mark"><Plane size={18} /></span><span>skybook<span className="brand-dot">.</span></span></Link>
          <div className="auth-art-copy"><div className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> YOUR JOURNEY STARTS HERE</div><h1>Make room<br />for <em>somewhere new.</em></h1><p>Thoughtful travel planning, from the first search to the saved seat.</p></div>
          <div className="auth-route-decoration"><span>JFK</span><i /><span>SFO</span><small>38° 46′ N · 09° 08′ W</small></div>
          <span className="auth-art-caption">A calmer way to get there.</span>
        </div>
      </div>
      <div className="auth-form-side">
        <div className="auth-mobile-brand"><Link className="brand" to="/"><span className="brand-mark"><Plane size={17} /></span><span>skybook<span className="brand-dot">.</span></span></Link></div>
        <form className="auth-form" onSubmit={submit}>
          <div className="eyebrow"><span className="eyebrow-dot" /> {isRegister ? "WELCOME ABOARD" : "GOOD TO SEE YOU"}</div>
          <h2>{isRegister ? "Create your account" : "Welcome back"}</h2>
          <p>{isRegister ? "A few details and you're ready to find your next flight." : "Sign in to pick up right where you left off."}</p>
          {error && <div className="notice notice-error">{error}</div>}
          {isRegister && <label className="form-field"><span>Your name</span><div className="input-with-icon"><UserRound size={17} /><input autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} minLength="2" maxLength="100" required placeholder="Alex Morgan" /></div></label>}
          <label className="form-field"><span>Email address</span><div className="input-with-icon"><Mail size={17} /><input type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required placeholder="you@example.com" /></div></label>
          <label className="form-field"><span>Password</span><div className="input-with-icon"><LockKeyhole size={17} /><input type="password" autoComplete={isRegister ? "new-password" : "current-password"} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} minLength={isRegister ? 8 : undefined} required placeholder={isRegister ? "At least 8 characters" : "Your password"} /></div></label>
          {isRegister && <div className="privacy-note"><LockKeyhole size={14} /> Your password is securely hashed and never stored in plain text.</div>}
          <button className="button button-dark auth-submit" disabled={loading}>{loading ? "One moment..." : isRegister ? "Create account" : "Sign in"} <ArrowRight size={17} /></button>
          <div className="auth-switch">{isRegister ? "Already have an account?" : "New to SkyBook?"} <Link to={isRegister ? "/login" : "/register"} state={location.state}>{isRegister ? "Sign in" : "Create an account"}</Link></div>
          <div className="auth-disclaimer">Demo application · No live airline or payment connections</div>
        </form>
      </div>
    </section>
  );
}
