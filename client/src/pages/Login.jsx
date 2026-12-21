import { useState } from 'react';
import { LuArrowRight, LuEye, LuEyeOff, LuLockKeyhole, LuMail, LuSparkles } from 'react-icons/lu';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../services/api.js';

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await login({ email: form.email.trim(), password: form.password });
      toast.success('Welcome back!');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout mode="login">
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="field-label" htmlFor="email">Email address</label>
        <div className="input-wrap">
          <LuMail size={18} className="input-icon" />
          <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={update} required maxLength={254} />
        </div>
        <div className="label-row"><label className="field-label" htmlFor="password">Password</label><span className="secure-label"><LuLockKeyhole size={12} /> ENCRYPTED</span></div>
        <div className="input-wrap">
          <LuLockKeyhole size={18} className="input-icon" />
          <input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={update} required />
          <button className="icon-button" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <LuEyeOff size={18} /> : <LuEye size={18} />}</button>
        </div>
        <div className="form-options">
          <label className="remember-option"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} /><span className="custom-check" /> Remember me</label>
          <span className="remember-hint" title="This only remembers your preference on this page.">Preference only</span>
        </div>
        <button className="primary-button" type="submit" disabled={submitting}>
          {submitting ? <><span className="button-spinner" />Signing in…</> : <>Sign in <LuArrowRight size={17} /></>}
        </button>
      </form>
      <div className="auth-switch">New to Orbit? <Link to="/signup">Create an account <LuArrowRight size={14} /></Link></div>
      <div className="auth-promise"><LuSparkles size={15} /> A little more calm, every time you sign in.</div>
    </AuthLayout>
  );
}
