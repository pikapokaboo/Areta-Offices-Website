import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { FlaskConical } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DEMO_PASSWORD, DEMO_QUICK_LOGINS } from '../data/seed';
import { IS_FIREBASE } from '../config';
import GoogleButton from '../components/ui/GoogleButton';

export default function Login() {
  const { realUser, signIn, signInWithGoogle, resetPassword } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const redirectTo = location.state?.from ?? '/dashboard';

  // Once the session (and, with Firebase, the profile) has loaded, move on.
  if (realUser) return <Navigate to={redirectTo} replace />;

  const attempt = async (fn) => {
    setError('');
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const forgot = () =>
    attempt(async () => {
      if (!email) throw new Error('Type your email above first, then click “Forgot password?” again.');
      await resetPassword(email);
      toast(`Password reset link sent to ${email}.`);
    });

  return (
    <section className="auth">
      <div className="auth__card card">
        <h1 className="h2">Welcome back</h1>
        <p className="muted">Sign in to book meeting rooms and manage your account.</p>

        {IS_FIREBASE && (
          <>
            <GoogleButton disabled={busy} onClick={() => attempt(signInWithGoogle)} />
            <div className="auth__divider">
              <span>or</span>
            </div>
          </>
        )}

        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            attempt(() => signIn(email, password));
          }}
        >
          <label className="field">
            <span>Email</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </label>
          <label className="field">
            <span className="field__label-row">
              Password
              {IS_FIREBASE && (
                <button type="button" className="btn btn--text btn--sm" onClick={forgot} disabled={busy}>
                  Forgot password?
                </button>
              )}
            </span>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </label>
          {error && <p className="form__error">{error}</p>}
          <button className="btn btn--primary btn--block" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="auth__switch">
          New here? <Link to="/register">Create an account</Link>
        </p>

        {!IS_FIREBASE && (
          <div className="demo-box">
            <div className="demo-box__head">
              <FlaskConical size={16} /> Demo mode: try a sample account
            </div>
            <div className="demo-box__grid">
              {DEMO_QUICK_LOGINS.map((d) => (
                <button key={d.email} type="button" className="demo-login" disabled={busy} onClick={() => attempt(() => signIn(d.email, DEMO_PASSWORD))}>
                  <strong>{d.label}</strong>
                  <span>{d.hint}</span>
                </button>
              ))}
            </div>
            <p className="small muted">All demo accounts and bookings are fictional and stored only in this browser.</p>
          </div>
        )}
      </div>
    </section>
  );
}
