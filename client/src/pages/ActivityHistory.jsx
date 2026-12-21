import { useEffect, useState } from 'react';
import { LuActivity, LuTriangleAlert, LuCheck, LuClock3, LuKeyRound, LuLogIn, LuLogOut, LuRefreshCw, LuShieldCheck, LuUserPlus } from 'react-icons/lu';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import api, { getErrorMessage } from '../services/api.js';
import { formatDate } from '../utils/formatters.js';

const descriptions = {
  account_created: ['Account created', LuUserPlus, 'green'],
  login_success: ['Successful sign in', LuLogIn, 'blue'],
  login_failed: ['Failed sign-in attempt', LuTriangleAlert, 'amber'],
  logout: ['Signed out', LuLogOut, 'violet'],
  profile_updated: ['Profile updated', LuCheck, 'green'],
  password_changed: ['Password changed', LuKeyRound, 'violet'],
  user_deleted: ['User deleted', LuTriangleAlert, 'red'],
  role_changed: ['User role changed', LuShieldCheck, 'blue'],
};

export default function ActivityHistory() {
  const { user } = useAuth();
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [allActivity, setAllActivity] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    const url = allActivity && user.role === 'admin' ? '/api/admin/activity' : '/api/auth/activity';
    api.get(url)
      .then(({ data }) => {
        if (active) setActivity(data.activity);
      })
      .catch((error) => {
        if (active) toast.error(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [allActivity, refresh, user.role]);

  function reload() {
    setLoading(true);
    setRefresh((value) => value + 1);
  }

  return (
    <div className="section-page">
      <div className="section-heading activity-heading">
        <div><span className="form-step">ACCOUNT SECURITY</span><h1>Activity history</h1><p>Recent account creation and sign-in activity.</p></div>
        <div className="activity-actions">
          {user.role === 'admin' && <button className={`workspace-secondary ${allActivity ? 'selected-filter' : ''}`} onClick={() => { setLoading(true); setAllActivity(!allActivity); }}>{allActivity ? 'All users' : 'My activity'}</button>}
          <button className="workspace-secondary refresh-button" onClick={reload} disabled={loading}><LuRefreshCw size={15} /> Refresh</button>
        </div>
      </div>
      <section className="workspace-card activity-card">
        <div className="activity-list-heading"><span><LuActivity size={17} /> {allActivity ? 'Recent user activity' : 'Your recent activity'}</span><span className="activity-count">{activity.length} events</span></div>
        {loading ? <div className="loading-card"><span className="spinner" /> Loading activity…</div> : activity.length === 0 ? (
          <div className="empty-state"><LuClock3 size={24} /><strong>No activity recorded yet</strong><span>Account and sign-in events will show up here.</span></div>
        ) : (
          <div className="activity-list">
            {activity.map((item) => {
              const [label, Icon, tone] = descriptions[item.type] || ['Account activity', LuActivity, 'violet'];
              return <article className="activity-row" key={item._id}>
                <span className={`activity-event-icon ${tone}`}><Icon size={17} /></span>
                <div className="activity-event-copy"><strong>{label}</strong><span>{allActivity ? (item.email || item.targetEmail || 'Unknown account') : item.metadata?.detail || 'Orbit account activity'}</span></div>
                <time dateTime={item.createdAt}><LuClock3 size={13} />{formatDate(item.createdAt)}</time>
              </article>;
            })}
          </div>
        )}
      </section>
    </div>
  );
}
