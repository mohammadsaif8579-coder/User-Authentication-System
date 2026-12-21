import { useEffect, useState } from 'react';
import { LuChevronLeft, LuChevronRight, LuSearch, LuShield, LuTrash2, LuUsers } from 'react-icons/lu';
import toast from 'react-hot-toast';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api, { getErrorMessage } from '../services/api.js';
import { formatDate } from '../utils/formatters.js';

export default function AdminPanel() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyUser, setBusyUser] = useState('');
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (user.role !== 'admin') return undefined;
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const [listResponse, dashboardResponse] = await Promise.all([
          api.get('/api/admin/users', { params: { search, page, limit: 50 } }),
          api.get('/api/admin/dashboard'),
        ]);
        if (active) {
          setUsers(listResponse.data.users);
          setPages(Math.max(1, listResponse.data.pages));
          setTotalUsers(dashboardResponse.data.stats.totalUsers);
        }
      } catch (error) {
        if (active) toast.error(getErrorMessage(error));
      } finally {
        if (active) setLoading(false);
      }
    }, search ? 250 : 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [page, refresh, search, user.role]);

  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />;

  async function changeRole(target, role) {
    setBusyUser(target.id);
    try {
      await api.patch(`/api/admin/users/${target.id}/role`, { role });
      toast.success(`${target.email} is now ${role}.`);
      setRefresh((value) => value + 1);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusyUser('');
    }
  }

  async function removeUser(target) {
    if (!window.confirm(`Permanently delete ${target.email}? This cannot be undone.`)) return;
    setBusyUser(target.id);
    try {
      const { data } = await api.delete(`/api/admin/users/${target.id}`);
      toast.success(data.message);
      setRefresh((value) => value + 1);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusyUser('');
    }
  }

  return (
    <div className="section-page">
      <div className="section-heading admin-heading">
        <div><span className="form-step">WORKSPACE ADMINISTRATION</span><h1>Admin panel</h1><p>Manage account access and review registered users.</p></div>
        <div className="admin-total-card"><span className="metric-icon violet"><LuUsers size={19} /></span><div><span className="detail-label">TOTAL REGISTERED USERS</span><strong>{totalUsers}</strong></div></div>
      </div>
      <section className="workspace-card admin-table-card">
        <div className="admin-table-toolbar">
          <div><h2>All users</h2><p>{search ? `${users.length} matching users` : 'Search by email or update account roles.'}</p></div>
          <label className="admin-search"><LuSearch size={16} /><input aria-label="Search users by email" placeholder="Search email address…" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Registered</th><th>Last login</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="6"><div className="table-loading"><span className="spinner" /> Loading users…</div></td></tr> : users.length === 0 ? <tr><td colSpan="6"><div className="table-empty">No users found.</div></td></tr> : users.map((entry) => (
                <tr key={entry.id}>
                  <td><div className="table-user"><span className="table-avatar">{entry.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><strong>{entry.name}</strong></div></td>
                  <td className="table-email">{entry.email}</td>
                  <td><span className={`role-pill ${entry.role}`}>{entry.role === 'admin' && <LuShield size={12} />}{entry.role}</span></td>
                  <td>{formatDate(entry.createdAt)}</td>
                  <td>{formatDate(entry.lastLoginAt)}</td>
                  <td><div className="table-actions">
                    <select aria-label={`Change role for ${entry.email}`} className="role-select" value={entry.role} disabled={busyUser === entry.id || entry.id === user.id} onChange={(event) => changeRole(entry, event.target.value)}>
                      <option value="user">User</option><option value="admin">Admin</option>
                    </select>
                    <button className="delete-user-button" aria-label={`Delete ${entry.email}`} disabled={busyUser === entry.id || entry.id === user.id} onClick={() => removeUser(entry)}><LuTrash2 size={15} /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-pagination"><span>Page {page} of {pages}</span><div><button aria-label="Previous page" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)}><LuChevronLeft size={16} /></button><button aria-label="Next page" disabled={page >= pages || loading} onClick={() => setPage((value) => value + 1)}><LuChevronRight size={16} /></button></div></div>
      </section>
    </div>
  );
}
