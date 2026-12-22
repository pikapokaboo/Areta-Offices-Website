import { useState } from 'react';
import { Link } from 'react-router';
import { Cookie } from 'lucide-react';

// Tells visitors what the site stores (PDPA notice). The site only uses what it needs to
// work, plus Google reCAPTCHA on the enquiry forms, so it's a notice, not an opt-in.
// Bump KEY's version if what the site stores changes, to show the notice again.
const KEY = 'areta-cookie-notice-v1';

function seen() {
  try {
    return localStorage.getItem(KEY) === 'ok';
  } catch {
    return false;
  }
}

export default function CookieNotice() {
  const [open, setOpen] = useState(() => !seen());
  if (!open) return null;

  const accept = () => {
    try {
      localStorage.setItem(KEY, 'ok');
    } catch {
      /* private mode: just hide it for this visit */
    }
    setOpen(false);
  };

  return (
    <div className="cookie-notice" role="region" aria-label="Cookie notice">
      <Cookie size={22} className="cookie-notice__icon" aria-hidden />
      <p>
        We only use cookies and browser storage that the site needs to work, like keeping you signed in. Our enquiry forms use
        Google reCAPTCHA to block spam. No advertising or tracking cookies. <Link to="/privacy-policy">Privacy policy</Link>
      </p>
      <button className="btn btn--primary btn--sm" onClick={accept}>
        OK
      </button>
    </div>
  );
}
