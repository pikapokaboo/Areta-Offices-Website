import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { realUser, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', company: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  if (realUser) return <Navigate to="/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await register(form);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth">
      <div className="auth__card card">
        <h1 className="h2">Create an account</h1>
        <p className="muted">Renting a suite with us? Sign up, and the management office will link your account to your suite.</p>
        <form className="form" onSubmit={submit}>
          <label className="field">
            <span>Full name *</span>
            <input required value={form.name} onChange={set('name')} autoComplete="name" />
          </label>
          <label className="field">
            <span>Email *</span>
            <input type="email" required value={form.email} onChange={set('email')} autoComplete="email" />
          </label>
          <label className="field">
            <span>Company</span>
            <input value={form.company} onChange={set('company')} autoComplete="organization" />
          </label>
          <label className="field">
            <span>Password *</span>
            <input type="password" required minLength={8} value={form.password} onChange={set('password')} autoComplete="new-password" />
            <small className="muted">At least 8 characters.</small>
          </label>
          {error && <p className="form__error">{error}</p>}
          <button className="btn btn--primary btn--block" disabled={busy}>
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <div className="notice mt">
          <Info size={18} />
          <span>New accounts start as standard accounts. Tenant features like meeting room booking are switched on by our team.</span>
        </div>
        <p className="auth__switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </section>
  );
}
