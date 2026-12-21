import { useState } from 'react';
import { LuLogOut, LuSettings2 } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import ChangePasswordForm from '../components/forms/ChangePasswordForm.jsx';
import ProfileForm from '../components/forms/ProfileForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../services/api.js';

export default function Settings() {
  const { logout } = useAuth();
  const navigate = useNavigate();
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
    <div className="section-page">
      <div className="section-heading"><span className="form-step">PREFERENCES</span><h1>Settings</h1><p>Manage your profile, password, and session.</p></div>
      <div className="section-columns settings-columns"><ProfileForm compact /><ChangePasswordForm compact /></div>
      <section className="workspace-card settings-logout">
        <div className="workspace-card-heading"><span className="workspace-icon"><LuSettings2 size={18} /></span><div><h2>Sign out</h2><p>End your current session on this device.</p></div><button className="workspace-danger" disabled={loggingOut} onClick={handleLogout}><LuLogOut size={15} />{loggingOut ? 'Signing out…' : 'Sign out'}</button></div>
      </section>
    </div>
  );
}
