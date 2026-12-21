import { useState } from 'react';
import { LuArrowRight, LuCheck, LuEye, LuEyeOff, LuLockKeyhole, LuMail, LuUserRound } from 'react-icons/lu';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../services/api.js';

export default function Signup() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const passwordsMatch = form.confirmPassword.length > 0 && form.password === form.confirmPassword;

  if (user) return <Navigate to="/dashboard" replace />;

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Your passwords don’t match.');
      return;
    }
    setSubmitting(true);
    try {
      await register(form);
      toast.success('Your account is ready. Sign in to continue.');
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout mode="signup">
      <form className="auth-form signup-form" onSubmit={handleSubmit}>
        <label className="field-label" htmlFor="name">Full name</label>
        <div className="input-wrap"><LuUserRound size={18} className="input-icon" /><input id="name" name="name" type="text" autoComplete="name" placeholder="Your name" value={form.name} onChange={update} required minLength={2} maxLength={100} /></div>
        <label className="field-label" htmlFor="email">Email address</label>
        <div className="input-wrap"><LuMail size={18} className="input-icon" /><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={update} required maxLength={254} /></div>
        <label className="field-label" htmlFor="password">Password</label>
        <div className="input-wrap"><LuLockKeyhole size={18} className="input-icon" /><input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={update} required minLength={8} maxLength={72} /><button className="icon-button" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <LuEyeOff size={18} /> : <LuEye size={18} />}</button></div>
        <label className="field-label" htmlFor="confirmPassword">Confirm password</label>
        <div className={`input-wrap ${passwordsMatch ? 'input-valid' : ''}`}><LuLockKeyhole size={18} className="input-icon" /><input id="confirmPassword" name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Re-enter your password" value={form.confirmPassword} onChange={update} required minLength={8} maxLength={72} /><button className="icon-button" type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}>{showConfirmPassword ? <LuEyeOff size={18} /> : <LuEye size={18} />}</button>{passwordsMatch && <LuCheck size={16} className="match-icon" />}</div>
        <div className="password-hint">Use 8–72 characters. Your password is stored securely.</div>
        <button className="primary-button" type="submit" disabled={submitting}>
          {submitting ? <><span className="button-spinner" />Creating account…</> : <>Create account <LuArrowRight size={17} /></>}
        </button>
      </form>
      <div className="auth-switch">Already have an account? <Link to="/login">Sign in <LuArrowRight size={14} /></Link></div>
    </AuthLayout>
  );
}
