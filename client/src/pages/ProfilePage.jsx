import { useState } from "react";
import { ArrowLeft, Check, Mail, ShieldCheck, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import http, { getErrorMessage } from "../api/http.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user.name);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const { data } = await http.patch("/auth/me", { name });
      updateUser(data.user);
      setName(data.user.name);
      setMessage("Your profile has been updated.");
    } catch (requestError) {
      setError(getErrorMessage(requestError, "We couldn't update your profile."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-container profile-page">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to SkyBook</Link>
      <div className="page-title-block"><div className="eyebrow"><span className="eyebrow-dot" /> YOUR ACCOUNT</div><h1>A few details,<br /><em>all in one place.</em></h1><p>Update your profile and keep your account up to date.</p></div>
      <form className="profile-card" onSubmit={submit}>
        <div className="profile-card-heading"><span className="profile-avatar">{user.name.charAt(0).toUpperCase()}</span><span><strong>Profile information</strong><small>Passenger account</small></span><ShieldCheck size={19} /></div>
        {error && <div className="notice notice-error">{error}</div>}
        {message && <div className="notice notice-success"><Check size={15} />{message}</div>}
        <label className="form-field"><span>Full name</span><div className="input-with-icon"><UserRound size={17} /><input value={name} onChange={(event) => setName(event.target.value)} minLength="2" maxLength="100" required /></div></label>
        <label className="form-field"><span>Email address</span><div className="input-with-icon"><Mail size={17} /><input value={user.email} disabled /></div><small className="field-note">Email address cannot be changed here.</small></label>
        <div className="profile-card-footer"><span>Joined {new Date(user.createdAt || Date.now()).toLocaleDateString(undefined, { month: "long", year: "numeric" })}</span><button className="button button-dark" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button></div>
      </form>
    </div>
  );
}
