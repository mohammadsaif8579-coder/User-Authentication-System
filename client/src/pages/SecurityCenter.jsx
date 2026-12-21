import { useEffect, useState } from 'react';
import { LuClock3, LuKeyRound, LuLockKeyhole, LuShieldCheck } from 'react-icons/lu';
import toast from 'react-hot-toast';
import ChangePasswordForm from '../components/forms/ChangePasswordForm.jsx';
import api, { getErrorMessage } from '../services/api.js';
import { formatDate } from '../utils/formatters.js';

export default function SecurityCenter() {
  const [security, setSecurity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    api.get('/api/auth/security')
      .then(({ data }) => {
        if (active) setSecurity(data);
      })
      .catch((error) => {
        if (active) toast.error(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [refresh]);

  function refreshSecurity() {
    setSecurity(null);
    setLoading(true);
    setRefresh((value) => value + 1);
  }

  return (
    <div className="section-page">
      <div className="section-heading"><span className="form-step">PROTECTION</span><h1>Security center</h1><p>Review your sign-in session and password protection.</p></div>
      {loading ? <div className="workspace-card loading-card"><span className="spinner" /> Loading security status…</div> : security && (
        <div className="security-metrics">
          <article className="security-detail-card"><span className="security-detail-icon green"><LuShieldCheck size={19} /></span><div><span className="detail-label">JWT AUTHENTICATION</span><strong>{security.authenticated ? 'Verified session' : 'Not authenticated'}</strong></div><span className="status-tag">{security.accountStatus}</span></article>
          <article className="security-detail-card"><span className="security-detail-icon violet"><LuClock3 size={19} /></span><div><span className="detail-label">TOKEN EXPIRATION</span><strong>{formatDate(security.tokenExpiresAt)}</strong></div><span className="status-tag">1 hour</span></article>
          <article className="security-detail-card"><span className="security-detail-icon blue"><LuLockKeyhole size={19} /></span><div><span className="detail-label">PASSWORD PROTECTION</span><strong>{security.passwordHashing} hash</strong></div><span className="status-tag">Protected</span></article>
          <article className="security-detail-card"><span className="security-detail-icon amber"><LuKeyRound size={19} /></span><div><span className="detail-label">LAST LOGIN</span><strong>{formatDate(security.lastLoginAt)}</strong></div><span className="status-tag">Recorded</span></article>
        </div>
      )}
      <div className="section-columns security-columns">
        <ChangePasswordForm />
        <section className="workspace-card security-advice"><span className="workspace-icon"><LuShieldCheck size={18} /></span><h2>Keep your account safe</h2><p>Choose a password you don’t use on other sites. Changing your password invalidates previous sessions while keeping this one active.</p><button className="workspace-secondary" onClick={refreshSecurity}>Refresh security status</button></section>
      </div>
    </div>
  );
}
