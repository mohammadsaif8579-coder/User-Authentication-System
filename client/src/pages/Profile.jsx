import { LuCalendarDays, LuFingerprint, LuMail, LuShieldCheck } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext.jsx';
import ProfileForm from '../components/forms/ProfileForm.jsx';
import { formatDate } from '../utils/formatters.js';

export default function Profile() {
  const { user } = useAuth();
  return (
    <div className="section-page">
      <div className="section-heading"><span className="form-step">ACCOUNT</span><h1>My profile</h1><p>Your personal details and account information.</p></div>
      <div className="section-columns">
        <section className="workspace-card profile-summary-card">
          <div className="profile-identity"><div className="avatar">{user.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</div><div><h2>{user.name}</h2><span className="role-label">{user.role === 'admin' ? 'Administrator' : 'Personal account'}</span></div></div>
          <div className="profile-detail"><span className="detail-icon"><LuMail size={16} /></span><div><span className="detail-label">EMAIL ADDRESS</span><strong>{user.email}</strong></div></div>
          <div className="profile-detail"><span className="detail-icon"><LuFingerprint size={16} /></span><div><span className="detail-label">USER ID</span><strong className="account-id">{user.id}</strong></div></div>
          <div className="profile-detail"><span className="detail-icon"><LuShieldCheck size={16} /></span><div><span className="detail-label">ROLE</span><strong>{user.role}</strong></div></div>
          <div className="profile-detail"><span className="detail-icon"><LuCalendarDays size={16} /></span><div><span className="detail-label">REGISTERED</span><strong>{formatDate(user.createdAt)}</strong></div></div>
        </section>
        <ProfileForm />
      </div>
    </div>
  );
}
