import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const location         = useLocation();
  const [open, setOpen]  = useState(false);
  const menuRef          = useRef(null);

  useEffect(() => { setOpen(false); }, [location.pathname]);

  useEffect(() => {
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="navbar" ref={menuRef}>
      <Link to="/" className="navbar-brand">🎬 ActorPortal</Link>

      {/* Desktop */}
      <div className="nav-links nav-desktop">
        <Link to="/explore">Explore</Link>
        <Link to="/agencies">Agencies</Link>
        <Link to="/casting">Casting</Link>
        <Link to="/events">Events</Link>
        <Link to="/blog">Blog</Link>
        {user ? (
          <>
            {user.isAdmin && <Link to="/admin" className="nav-admin-link">🎛️ Admin</Link>}
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/profile/edit">Edit Profile</Link>
            <button onClick={handleLogout} className="btn-logout">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="btn-register">Register</Link>
          </>
        )}
      </div>

      {/* Hamburger */}
      <button className={`hamburger ${open ? 'open' : ''}`} onClick={() => setOpen(!open)} aria-label="Toggle menu">
        <span /><span /><span />
      </button>

      {open && <div className="nav-overlay" onClick={() => setOpen(false)} />}
      <div className={`nav-drawer ${open ? 'drawer-open' : ''}`}>
        <div className="drawer-header">
          <span className="navbar-brand">🎬 ActorPortal</span>
          <button className="drawer-close" onClick={() => setOpen(false)}>✕</button>
        </div>
        {user && (
          <div className="drawer-user">
            <div className="drawer-avatar">{user.name?.charAt(0).toUpperCase()}</div>
            <div><strong>{user.name}</strong><span>{user.role}</span></div>
          </div>
        )}
        <div className="drawer-links">
          <Link to="/explore">🔍 Explore</Link>
          <Link to="/agencies">🏢 Agencies</Link>
          <Link to="/casting">🎬 Casting Calls</Link>
          <Link to="/events">📅 Events</Link>
          <Link to="/blog">📰 Blog</Link>
          {user ? (
            <>
              {user.isAdmin && <Link to="/admin">🎛️ Admin</Link>}
              <Link to="/dashboard">📊 Dashboard</Link>
              <Link to="/profile/edit">✏️ Edit Profile</Link>
              <button onClick={handleLogout} className="drawer-logout">🚪 Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">🔑 Login</Link>
              <Link to="/register" className="drawer-register">🎬 Register Free</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
