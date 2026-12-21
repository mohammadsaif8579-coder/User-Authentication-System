import { LuArrowUpRight, LuFingerprint, LuShieldCheck } from 'react-icons/lu';

export default function AuthLayout({ children, mode }) {
  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <a className="brand brand-light" href="/login" aria-label="Orbit home">
          <span className="brand-mark"><LuFingerprint size={21} /></span>
          orbit<span className="brand-period">.</span>
        </a>
        <div className="brand-copy">
          <div className="eyebrow"><span className="live-dot" /> YOUR SPACE, SECURED</div>
          <h1>Everything you need.<br /><span>Nothing you don’t.</span></h1>
          <p>A calmer, more considered way to manage your account and keep your information safe.</p>
        </div>
        <div className="brand-note">
          <div className="note-icon"><LuShieldCheck size={18} /></div>
          <div><strong>Security comes standard</strong><span>Your credentials stay yours. Always.</span></div>
          <LuArrowUpRight size={17} className="note-arrow" />
        </div>
        <div className="brand-orb brand-orb-one" />
        <div className="brand-orb brand-orb-two" />
      </section>
      <section className="auth-form-panel">
        <div className="auth-mobile-brand">
          <span className="brand-mark"><LuFingerprint size={20} /></span> orbit<span className="brand-period">.</span>
        </div>
        <div className="auth-form-wrap">
          <div className="form-heading">
            <span className="form-step">{mode === 'signup' ? 'GET STARTED' : 'WELCOME BACK'}</span>
            <h2>{mode === 'signup' ? 'Create your account' : 'Sign in to Orbit'}</h2>
            <p>{mode === 'signup' ? 'A few details and you’re all set.' : 'Enter your details to continue to your space.'}</p>
          </div>
          {children}
          <div className="form-legal">Protected by industry-standard encryption <span>·</span> <a href="mailto:support@example.com">Need help?</a></div>
        </div>
        <div className="form-footer"><span>© {new Date().getFullYear()} Orbit</span><span>Made for peace of mind</span></div>
      </section>
    </main>
  );
}
