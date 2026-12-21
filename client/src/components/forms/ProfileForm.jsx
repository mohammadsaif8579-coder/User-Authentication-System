import { useEffect, useState } from 'react';
import { LuSave, LuUserRound } from 'react-icons/lu';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import api, { getErrorMessage } from '../../services/api.js';

export default function ProfileForm({ compact = false }) {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user.name);
  const [saving, setSaving] = useState(false);

  useEffect(() => setName(user.name), [user.name]);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch('/api/auth/profile', { name });
      updateUser(data.user);
      setName(data.user.name);
      toast.success('Profile updated.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className={`workspace-card workspace-form ${compact ? 'compact-form' : ''}`} onSubmit={submit}>
      <div className="workspace-card-heading">
        <span className="workspace-icon"><LuUserRound size={18} /></span>
        <div><h2>Edit profile</h2><p>Update the name shown on your Orbit account.</p></div>
      </div>
      <label className="workspace-label" htmlFor="profile-name">Full name</label>
      <input id="profile-name" className="workspace-input" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={100} required />
      <label className="workspace-label" htmlFor="profile-email">Email address</label>
      <input id="profile-email" className="workspace-input readonly-input" value={user.email} readOnly />
      <button className="workspace-primary" type="submit" disabled={saving || name.trim() === user.name}>
        {saving ? <span className="button-spinner" /> : <LuSave size={16} />}
        {saving ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  );
}
