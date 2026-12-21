import { Eye, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS } from '../lib/roles';

/** Shown while the developer is previewing the site as another role. */
export default function DevPreviewBanner() {
  const { isDev, previewRole, setPreviewRole } = useAuth();
  if (!isDev || !previewRole) return null;
  return (
    <div className="dev-banner">
      <Eye size={16} />
      <span>
        Previewing as <strong>{ROLE_LABELS[previewRole]}</strong>
      </span>
      <button className="dev-banner__exit" onClick={() => setPreviewRole(null)}>
        <X size={14} /> Exit preview
      </button>
    </div>
  );
}
