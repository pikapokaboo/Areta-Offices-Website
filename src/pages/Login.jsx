import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { FlaskConical } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEMO_PASSWORD, DEMO_QUICK_LOGINS } from '../data/seed';
import { DATA_MODE } from '../config';

export default function Login() {
  const { realUser, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const redirectTo = location.state?.from ?? '/dashboard';

  if (realUser) return <Navigate to={redirectTo} replace />;

  const doSignIn = async (e, p) => {
    setError('');
    setBusy(true);
    try {
      await signIn(e, p);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth">
      <div className="auth__card card">
        <h1 className="h2">Welcome back</h1>
        <p className="muted">Sign in to book meeting rooms and manage your account.</p>

        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            doSignIn(email, password);
          }}
        >
          <label className="field">
            <span>Email</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </label>
          <label className="field">
            <span>Password</span>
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

        {DATA_MODE === 'demo' && (
          <div className="demo-box">
            <div className="demo-box__head">
              <FlaskConical size={16} /> Demo mode: try a sample account
            </div>
            <div className="demo-box__grid">
              {DEMO_QUICK_LOGINS.map((d) => (
                <button key={d.email} type="button" className="demo-login" disabled={busy} onClick={() => doSignIn(d.email, DEMO_PASSWORD)}>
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
