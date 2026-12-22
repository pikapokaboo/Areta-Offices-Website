import { useNavigate } from 'react-router';
import { CircleCheck, CircleDashed, DatabaseZap, Eye, RefreshCw, RotateCcw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { regenerateDemoBookings, resetDemoData, seedDatabase, useStore } from '../../services/store';
import { DATA_MODE, emailjs, firebaseConfigured, firebaseConfig, IS_FIREBASE, LIVE_CONTENT } from '../../config';
import { ROLE_LABELS } from '../../lib/roles';
import { releaseImage } from '../../services/media';
import { defaultSite } from '../../data/seed';

const PREVIEWS = [
  { role: 'visitor', to: '/', text: 'Signed-out public site' },
  { role: 'user', to: '/dashboard', text: 'Signed up, not a licensee' },
  { role: 'tenant', to: '/dashboard/book', text: 'Can book meeting rooms' },
  { role: 'admin', to: '/dashboard', text: 'Full management access' },
];

/**
 * Only reachable by the developer account: in demo mode it's set in .env.local (never committed);
 * with Firebase it's any account whose role is set to "dev" in the Firestore console.
 */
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
          <p className="muted">
            {IS_FIREBASE ? 'Connected to the live Firebase project.' : 'Test every view with fictional data. Nothing here touches real licensees.'}
          </p>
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
        {IS_FIREBASE ? <DatabaseCard /> : (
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
        )}

        <div className="card">
          <h3>Environment</h3>
          <ul className="env-list">
            <Env ok label="Data mode" value={DATA_MODE === 'demo' ? 'Demo (localStorage)' : `Firebase (${firebaseConfig.projectId})`} />
            {!IS_FIREBASE && <Env ok={LIVE_CONTENT} label="Public content" value={LIVE_CONTENT ? 'Live site (read-only)' : 'Built-in demo content'} />}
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

/** Firebase mode: copy the built-in site content into an empty Firestore database. */
function DatabaseCard() {
  const toast = useToast();
  const seeded = useStore((s) => s.seeded);
  const site = useStore((s) => s.site);

  const seed = async () => {
    const msg = seeded
      ? 'Reset the website text and images to the defaults from the code? Text edits, uploaded photos, gallery changes and logo changes will be lost. Suites, rooms, bookings and users are not touched.'
      : 'Copy the website text, images, suites, rooms and booking rules into Firestore? Anything already saved there is kept.';
    if (!confirm(msg)) return;
    const before = site;
    if (!(await seedDatabase({ full: !seeded }))) return;
    toast(seeded ? 'Website text and images reset.' : 'Firestore is set up with the site content.');
    if (!seeded) return;
    // Delete uploads the reset left unused.
    const uploads = [...Object.values(before.images), ...before.gallery.map((g) => g.src), ...before.clients.map((c) => c.logo)];
    uploads.forEach((src) => releaseImage(src, defaultSite()));
  };

  return (
    <div className="card">
      <h3>
        <DatabaseZap size={18} /> Database
      </h3>
      <ul className="details-list">
        <li>{seeded === null ? 'Checking…' : seeded ? 'Site content is in Firestore' : 'Firestore is empty: the site is showing built-in defaults'}</li>
        <li>{site.gallery.length} gallery photos, {site.clients.length} licensee logos</li>
        <li>{Object.keys(site.images).length} page photos changed</li>
      </ul>
      <div className="row-start">
        <button className={`btn btn--sm ${seeded ? 'btn--ghost' : 'btn--primary'}`} onClick={seed} disabled={seeded === null}>
          <DatabaseZap size={16} /> {seeded ? 'Reset website text & images' : 'Set up database'}
        </button>
      </div>
    </div>
  );
}
