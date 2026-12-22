import { Link, Navigate, useLocation } from 'react-router';
import { Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { can, PERMISSION_LABELS } from '../lib/roles';

/**
 * Guards a route by permission (see lib/roles.js). With no `perm`, any signed-in account passes.
 * `real` checks the actual signed-in account, ignoring the dev's "preview as" role.
 */
export default function RequireRole({ perm, real = false, children }) {
  const { user, realUser, authReady } = useAuth();
  const location = useLocation();
  const subject = real ? realUser : user;

  // Firebase takes a moment to restore a session on page load.
  if (!authReady) return <div className="page-loading" aria-label="Loading" />;
  if (!realUser) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!subject && !real) return <Navigate to="/" replace />; // dev previewing as visitor

  if (perm && !can(subject, perm)) {
    return (
      <div className="empty-state">
        <Lock size={32} />
        <h2>{PERMISSION_LABELS[perm]} access only</h2>
        <p>
          {perm === 'book'
            ? 'Meeting room booking is available to Areta licensees. If you rent a suite with us, ask the management office to upgrade your account.'
            : "You don't have permission to view this page."}
        </p>
        <Link to="/dashboard" className="btn btn--ghost">
          Back to dashboard
        </Link>
      </div>
    );
  }
  return children;
}
