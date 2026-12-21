import { useState } from 'react';
import { LuEye, LuEyeOff, LuKeyRound, LuLockKeyhole } from 'react-icons/lu';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import { getErrorMessage } from '../../services/api.js';

export default function ChangePasswordForm({ compact = false }) {
  const { changePassword } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      toast.error('The new passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      await changePassword(form);
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed. Your current session remains active.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className={`workspace-card workspace-form ${compact ? 'compact-form' : ''}`} onSubmit={submit}>
      <div className="workspace-card-heading">
        <span className="workspace-icon"><LuKeyRound size={18} /></span>
        <div><h2>Change password</h2><p>Enter your current password and choose a new one.</p></div>
        <button className="subtle-icon-button" type="button" onClick={() => setShowPasswords(!showPasswords)} aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}>
          {showPasswords ? <LuEyeOff size={17} /> : <LuEye size={17} />}
        </button>
      </div>
      <label className="workspace-label" htmlFor={`current-password-${compact ? 'settings' : 'security'}`}>Current password</label>
      <div className="workspace-input-icon"><LuLockKeyhole size={16} /><input id={`current-password-${compact ? 'settings' : 'security'}`} className="workspace-input" name="currentPassword" type={showPasswords ? 'text' : 'password'} autoComplete="current-password" value={form.currentPassword} onChange={update} required minLength={8} maxLength={72} /></div>
      <label className="workspace-label" htmlFor={`new-password-${compact ? 'settings' : 'security'}`}>New password</label>
      <div className="workspace-input-icon"><LuLockKeyhole size={16} /><input id={`new-password-${compact ? 'settings' : 'security'}`} className="workspace-input" name="newPassword" type={showPasswords ? 'text' : 'password'} autoComplete="new-password" value={form.newPassword} onChange={update} required minLength={8} maxLength={72} /></div>
      <label className="workspace-label" htmlFor={`confirm-password-${compact ? 'settings' : 'security'}`}>Confirm new password</label>
      <div className="workspace-input-icon"><LuLockKeyhole size={16} /><input id={`confirm-password-${compact ? 'settings' : 'security'}`} className="workspace-input" name="confirmPassword" type={showPasswords ? 'text' : 'password'} autoComplete="new-password" value={form.confirmPassword} onChange={update} required minLength={8} maxLength={72} /></div>
      <p className="workspace-hint">Use 8–72 characters. Your password is stored as a bcrypt hash.</p>
      <button className="workspace-primary" type="submit" disabled={saving}>
        {saving ? <span className="button-spinner" /> : <LuKeyRound size={16} />}
        {saving ? 'Updating…' : 'Update password'}
      </button>
    </form>
  );
}
