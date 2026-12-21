import { useEffect, useState } from 'react';
import { LuActivity, LuCalendarDays, LuLogIn, LuShieldCheck, LuUsers } from 'react-icons/lu';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import api, { getErrorMessage } from '../services/api.js';
import { formatDate } from '../utils/formatters.js';

export default function DashboardOverview() {
  const { user, tokenExpiresAt } = useAuth();
  const [adminStats, setAdminStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(user.role === 'admin');

  useEffect(() => {
    if (user.role !== 'admin') return undefined;
    let active = true;
    api.get('/api/admin/dashboard')
      .then(({ data }) => {
        if (active) setAdminStats(data.stats);
      })
      .catch((error) => {
        if (active) toast.error(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoadingStats(false);
      });
    return () => { active = false; };
  }, [user.role]);

  const cards = [
    ...(user.role === 'admin' ? [{
      label: 'Registered users',
      value: loadingStats ? '…' : adminStats?.totalUsers ?? '—',
      note: 'Across all Orbit accounts',
      icon: LuUsers,
      tone: 'violet',
    }] : []),
    {
      label: user.role === 'admin' ? 'Total login count' : 'Your login count',
      value: loadingStats && user.role === 'admin' ? '…' : user.role === 'admin' ? adminStats?.totalLogins ?? '—' : user.loginCount ?? 0,
      note: user.role === 'admin' ? 'Successful sign-ins' : 'Successful sign-ins to your account',
      icon: LuLogIn,
      tone: 'blue',
    },
    {
      label: 'Account status',
      value: user.status === 'active' ? 'Active' : 'Disabled',
      note: 'Current account standing',
      icon: LuShieldCheck,
      tone: 'green',
    },
    {
      label: 'Current session',
      value: tokenExpiresAt && new Date(tokenExpiresAt) > new Date() ? 'Active' : 'Check session',
      note: tokenExpiresAt ? `Expires ${formatDate(tokenExpiresAt)}` : 'Session expiry unavailable',
      icon: LuActivity,
      tone: 'amber',
    },
  ];

  return (
    <>
      <div className="workspace-welcome">
        <div><span className="form-step">YOUR PERSONAL SPACE</span><h1>Good to have you here, <span>{user.name.split(' ')[0]}.</span></h1><p>Your account information and security, all in one place.</p></div>
        <div className="welcome-date"><LuCalendarDays size={16} /> Joined {formatDate(user.createdAt)}</div>
      </div>
      <div className="metrics-grid">
        {cards.map(({ label, value, note, icon: Icon, tone }) => (
          <article className="metric-card" key={label}>
            <div className={`metric-icon ${tone}`}><Icon size={19} /></div>
            <span className="metric-label">{label}</span>
            <strong className="metric-value">{value}</strong>
            <span className="metric-note">{note}</span>
          </article>
        ))}
      </div>
      {user.role === 'admin' && adminStats?.loginTrend && (
        <section className="workspace-card login-chart-card">
          <div className="chart-heading"><div><span className="card-label">SIGN-IN ACTIVITY</span><h2>Successful logins</h2><p>Daily activity over the last seven days.</p></div><span className="chart-total">{adminStats.totalLogins} all time</span></div>
          <div className="login-chart" role="img" aria-label="Successful login counts for the last seven days">
            {adminStats.loginTrend.map((day) => {
              const max = Math.max(1, ...adminStats.loginTrend.map((entry) => entry.count));
              const height = day.count === 0 ? 5 : Math.max(12, Math.round((day.count / max) * 100));
              return <div className="chart-day" key={day.date} title={`${day.date}: ${day.count} logins`}><span className="chart-bar-value">{day.count || ''}</span><div className="chart-bar-track"><span className="chart-bar" style={{ height: `${height}%` }} /></div><span className="chart-day-label">{new Intl.DateTimeFormat(undefined, { weekday: 'short', timeZone: 'UTC' }).format(new Date(`${day.date}T12:00:00Z`))}</span></div>;
            })}
          </div>
        </section>
      )}
      <div className="dashboard-grid workspace-overview-grid">
        <section className="profile-card">
          <div className="card-topline"><span className="card-label">YOUR PROFILE</span><span className="status-tag"><LuShieldCheck size={13} /> {user.role === 'admin' ? 'Administrator' : 'Account active'}</span></div>
          <div className="profile-identity"><div className="avatar">{user.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</div><div><h2>{user.name}</h2><span className="role-label">{user.email}</span></div></div>
          <div className="profile-divider" />
          <div className="profile-detail"><span className="detail-icon"><LuCalendarDays size={16} /></span><div><span className="detail-label">ACCOUNT CREATED</span><strong>{formatDate(user.createdAt)}</strong></div></div>
          <div className="profile-detail"><span className="detail-icon"><LuLogIn size={16} /></span><div><span className="detail-label">LAST LOGIN</span><strong>{formatDate(user.lastLoginAt)}</strong></div></div>
          <div className="profile-detail"><span className="detail-icon"><LuActivity size={16} /></span><div><span className="detail-label">USER ID</span><strong className="account-id">{user.id}</strong></div></div>
        </section>
        <section className="security-card overview-security">
          <div className="security-card-icon"><LuShieldCheck size={20} /></div>
          <div className="card-label">ACCOUNT SECURITY</div>
          <h3>Your account is protected.</h3>
          <p>Authentication uses a private, HttpOnly session cookie. Passwords are protected with bcrypt hashing.</p>
          <div className="security-status"><span><span className="live-dot" /> Session</span><strong>Active</strong></div>
          <div className="security-status"><span><span className="live-dot" /> Password</span><strong>Protected</strong></div>
        </section>
      </div>
    </>
  );
}
