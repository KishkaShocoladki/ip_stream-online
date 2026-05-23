import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { APP_CONFIG } from '../../config';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const cfg = APP_CONFIG;

  const links = buildLinks(cfg, isAdmin, !!user);

  return (
    <>
      {isAdmin && (
        <div className="admin-bar">
          <i className="bi bi-shield-check"></i> Режим администратора
        </div>
      )}
      <nav className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="nav-brand">{cfg.appName}</Link>

          <div className={`nav-links${open ? ' open' : ''}`}>
            {links.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                onClick={() => setOpen(false)}
              >
                <i className={`bi bi-${link.icon}`}></i>
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="nav-right">
            {user ? (
              <>
                <span className="nav-user">
                  <i className="bi bi-person"></i>
                  {user.username}
                  {user.role === 'admin' && (
                    <span className="badge badge-admin" style={{ marginLeft: 4 }}>admin</span>
                  )}
                </span>
                <button className="btn btn-ghost btn-sm" onClick={logout}>
                  <i className="bi bi-box-arrow-right"></i>
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="btn btn-ghost btn-sm">Войти</NavLink>
                <NavLink to="/register" className="btn btn-primary btn-sm">Регистрация</NavLink>
              </>
            )}
          </div>

          <button className="nav-burger btn-ghost btn" onClick={() => setOpen(o => !o)}>
            <i className={`bi bi-${open ? 'x' : 'list'}`}></i>
          </button>
        </div>
      </nav>
    </>
  );
}

function buildLinks(cfg, isAdmin, isLoggedIn) {
  const { primary, secondary, favorites, themeKey } = cfg;
  const links = [
    { to: '/',                  label: 'Главная',           icon: 'house' },
    { to: `/${primary.endpoint}`, label: primary.plural,     icon: primary.icon },
  ];

  // Secondary entity - admin always sees it; for non-series themes non-admins also see it
  if (isAdmin || themeKey !== 'streamingSeries') {
    links.push({ to: `/${secondary.endpoint}`, label: secondary.plural, icon: secondary.icon });
  }

  // Tags/attributes - everyone can browse
  if (cfg.tag) {
    links.push({ to: `/tags`, label: cfg.tag.plural, icon: cfg.tag.icon });
  }

  if (isLoggedIn && favorites?.enabled) {
    links.push({ to: '/favorites', label: favorites.label, icon: 'heart' });
  }

  if (isAdmin) {
    links.push({ to: '/admin', label: 'Управление', icon: 'gear' });
  }

  return links;
}
