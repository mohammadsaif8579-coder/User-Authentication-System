import { useState } from 'react';
import {
  LuActivity,
  LuArrowUpRight,
  LuChevronRight,
  LuCircleHelp,
  LuFingerprint,
  LuLayoutDashboard,
  LuLogOut,
  LuSettings,
  LuShieldCheck,
  LuUserRound,
  LuUsers,
} from 'react-icons/lu';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../services/api.js';

const navigation = [
  { to: '/dashboard', label: 'Dashboard', icon: LuLayoutDashboard, end: true },
  { to: '/dashboard/profile', label: 'My profile', icon: LuUserRound },
  { to: '/dashboard/security', label: 'Security center', icon: LuShieldCheck },
  { to: '/dashboard/activity', label: 'Activity history', icon: LuActivity },
  { to: '/dashboard/settings', label: 'Settings', icon: LuSettings },
];

const titles = {
  '/dashboard': 'Overview',
  '/dashboard/profile': 'My profile',
  '/dashboard/security': 'Security center',
  '/dashboard/activity': 'Activity history',
  '/dashboard/settings': 'Settings',
  '/dashboard/admin': 'Admin panel',
};

function initials(name) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      toast.success('You’ve been signed out.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      navigate('/login', { replace: true });
    }
  }

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <a className="brand dashboard-brand" href="/dashboard"><span className="brand-mark"><LuFingerprint size={20} /></span>orbit<span className="brand-period">.</span></a>
        <div className="sidebar-caption">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Dashboard navigation">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Icon size={18} /><span>{label}</span><LuChevronRight size={15} className="nav-chevron" />
            </NavLink>
          ))}
          {user.role === 'admin' && (
            <NavLink to="/dashboard/admin" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <LuUsers size={18} /><span>Admin panel</span><LuChevronRight size={15} className="nav-chevron" />
            </NavLink>
          )}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><LuCircleHelp size={17} /></div><strong>Need a hand?</strong><span>We’re here to help.</span><a href="mailto:support@example.com">Get in touch <LuArrowUpRight size={13} /></a></div>
          <div className="sidebar-profile"><div className="avatar avatar-small">{initials(user.name)}</div><div className="sidebar-profile-copy"><strong>{user.name}</strong><span>{user.email}</span></div><LuShieldCheck size={16} className="sidebar-secure" /></div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div className="breadcrumbs"><span>Workspace</span><LuChevronRight size={14} /><strong>{titles[location.pathname] || 'Overview'}</strong></div>
          <div className="header-actions">
            <span className="session-pill"><span className="live-dot" /> Session active</span>
            <button className="logout-button" onClick={handleLogout} disabled={loggingOut}>
              {loggingOut ? <span className="button-spinner dark-spinner" /> : <LuLogOut size={16} />}
              <span>{loggingOut ? 'Signing out…' : 'Sign out'}</span>
            </button>
          </div>
        </header>

        <section className="dashboard-content workspace-content">
          <Outlet />
        </section>
        <footer className="dashboard-page-footer"><span>© {new Date().getFullYear()} Orbit</span><span>Account overview <span className="footer-dot">·</span> Signed in securely</span></footer>
      </main>
    </div>
  );
}
