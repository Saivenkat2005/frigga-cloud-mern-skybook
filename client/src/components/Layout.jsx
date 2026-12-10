import { useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Plane,
  Ticket,
  UserRound,
  X,
} from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const navClass = ({ isActive }) =>
  `nav-link ${isActive ? "nav-link-active" : ""}`;

export default function Layout() {
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  function logout() {
    signOut();
    navigate("/");
    setMenuOpen(false);
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/" aria-label="SkyBook home">
            <span className="brand-mark"><Plane size={19} /></span>
            <span>skybook<span className="brand-dot">.</span></span>
          </Link>
          <button
            className="icon-button mobile-menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav className={`main-nav ${menuOpen ? "main-nav-open" : ""}`}>
            <NavLink className={navClass} to="/" onClick={() => setMenuOpen(false)}>
              Discover
            </NavLink>
            {user && (
              <NavLink className={navClass} to="/bookings" onClick={() => setMenuOpen(false)}>
                My trips
              </NavLink>
            )}
            {user?.role === "admin" && (
              <NavLink className={navClass} to="/admin" onClick={() => setMenuOpen(false)}>
                Dashboard
              </NavLink>
            )}
            <div className="nav-actions">
              {user ? (
                <div className="account-menu">
                  <NavLink className="account-link" to="/profile">
                    <span className="avatar">{user.name.charAt(0).toUpperCase()}</span>
                    <span>{user.name.split(" ")[0]}</span>
                    <ChevronDown size={15} />
                  </NavLink>
                  <button className="sign-out-button" onClick={logout}>
                    <LogOut size={15} /> Sign out
                  </button>
                </div>
              ) : (
                <>
                  <Link className="sign-in-link" to="/login" onClick={() => setMenuOpen(false)}>Sign in</Link>
                  <Link className="button button-dark button-small" to="/register" onClick={() => setMenuOpen(false)}>
                    Create account <ArrowUpRight size={15} />
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      </header>

      <main className="main-content"><Outlet /></main>

      <footer className="site-footer">
        <div className="footer-inner">
          <Link className="brand brand-footer" to="/">
            <span className="brand-mark"><Plane size={17} /></span><span>skybook<span className="brand-dot">.</span></span>
          </Link>
          <p>Thoughtful travel starts here.</p>
          <div className="footer-links">
            <span><Compass size={15} /> Demo inventory · not live airline data</span>
            <Link to="/bookings"><Ticket size={15} /> Your trips</Link>
            {user?.role === "admin" && <Link to="/admin"><LayoutDashboard size={15} /> Admin</Link>}
            {user && <Link to="/profile"><UserRound size={15} /> Profile</Link>}
          </div>
          <span className="footer-copy">© {new Date().getFullYear()} SkyBook</span>
        </div>
      </footer>
    </div>
  );
}
