import { useNavigate } from 'react-router';
import { CircleCheck, CircleDashed, Eye, RefreshCw, RotateCcw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { regenerateDemoBookings, resetDemoData, useStore } from '../../services/store';
import { DATA_MODE, emailjs, firebaseConfigured } from '../../config';
import { ROLE_LABELS } from '../../lib/roles';

const PREVIEWS = [
  { role: 'visitor', to: '/', text: 'Signed-out public site' },
  { role: 'user', to: '/dashboard', text: 'Signed up, not a tenant' },
  { role: 'tenant', to: '/dashboard/book', text: 'Can book meeting rooms' },
  { role: 'admin', to: '/dashboard', text: 'Full management access' },
];

/** Only reachable by the developer account (configured in .env.local, never committed). */
export default function DevTools() {
  const { previewRole, setPreviewRole } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const counts = useStore((s) => s);

  const preview = (p) => {
    setPreviewRole(p.role);
    navigate(p.to);
  };

  return (
    <div className="dash-page">
      <header className="dash-page__head">
        <div>
          <h1>Dev tools</h1>
          <p className="muted">Test every view with fictional data. Nothing here touches real tenants.</p>
        </div>
      </header>

      <div className="card">
        <h3>
          <Eye size={18} /> Preview as role
        </h3>
        <p className="muted small">See exactly what each type of account sees. A banner at the top lets you exit.</p>
        <div className="preview-grid">
          {PREVIEWS.map((p) => (
            <button key={p.role} className={`preview-btn ${previewRole === p.role ? 'active' : ''}`} onClick={() => preview(p)}>
              <strong>{ROLE_LABELS[p.role]}</strong>
              <span>{p.text}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="ov-grid">
        <div className="card">
          <h3>Demo data</h3>
          <ul className="details-list">
            <li>{counts.users.length} fictional users</li>
            <li>{counts.bookings.length} bookings</li>
            <li>{counts.enquiries.length} enquiries</li>
          </ul>
          <div className="row-start">
            <button
              className="btn btn--ghost btn--sm"
              onClick={() => {
                regenerateDemoBookings();
                toast('Fresh demo bookings generated around today.');
              }}
            >
              <RefreshCw size={16} /> Regenerate bookings
            </button>
            <button
              className="btn btn--danger btn--sm"
              onClick={() => {
                if (confirm('Reset ALL demo data (content, suites, users, bookings) to defaults?')) {
                  resetDemoData();
                  toast('Demo data reset.');
                }
              }}
            >
              <RotateCcw size={16} /> Reset everything
            </button>
          </div>
        </div>

        <div className="card">
          <h3>Environment</h3>
          <ul className="env-list">
            <Env ok label="Data mode" value={DATA_MODE === 'demo' ? 'Demo (localStorage)' : 'Firebase'} />
            <Env ok={firebaseConfigured} label="Firebase config" value={firebaseConfigured ? 'Found' : 'Not set'} />
            <Env ok={emailjs.enabled} label="EmailJS" value={emailjs.enabled ? 'Sending real emails' : 'Simulated (console)'} />
            <Env ok label="Build" value={import.meta.env.MODE} />
          </ul>
        </div>
      </div>
    </div>
  );
}

function Env({ ok, label, value }) {
  return (
    <li>
      {ok ? <CircleCheck size={16} className="text-green" /> : <CircleDashed size={16} className="muted" />}
      <span>{label}</span>
      <strong>{value}</strong>
    </li>
  );
}
