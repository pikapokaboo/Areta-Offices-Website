import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { CalendarDays, LayoutDashboard, LogIn, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { hasRole, ROLE_LABELS } from '../../lib/roles';
import Avatar from '../ui/Avatar';

export default function UserMenu({ mobile = false }) {
  const { user, realUser, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const handleSignOut = () => {
    signOut();
    navigate('/');
  };

  if (!user) {
    // A dev previewing as a visitor still needs a way back.
    if (realUser) return null;
    return (
      <Link to="/login" className={mobile ? 'btn btn--ghost btn--block' : 'header__login'}>
        <LogIn size={18} /> Sign in
      </Link>
    );
  }

  if (mobile) {
    return (
      <div className="mobile-user">
        <div className="mobile-user__who">
          <Avatar name={user.name} />
          <div>
            <strong>{user.name}</strong>
            <span>{ROLE_LABELS[user.role]} account</span>
          </div>
        </div>
        <Link to="/dashboard" className="btn btn--ghost btn--block">
          <LayoutDashboard size={18} /> Dashboard
        </Link>
        {hasRole(user, 'tenant') && (
          <Link to="/dashboard/book" className="btn btn--ghost btn--block">
            <CalendarDays size={18} /> Book a meeting room
          </Link>
        )}
        <button className="btn btn--text btn--block" onClick={handleSignOut}>
          <LogOut size={18} /> Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="user-menu" ref={ref}>
      <button className="user-menu__trigger" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Avatar name={user.name} />
      </button>
      {open && (
        <div className="user-menu__panel" onClick={() => setOpen(false)}>
          <div className="user-menu__head">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
            <span className={`role-pill role-pill--${user.role}`}>{ROLE_LABELS[user.role]}</span>
          </div>
          <Link to="/dashboard">
            <LayoutDashboard size={16} /> Dashboard
          </Link>
          {hasRole(user, 'tenant') && (
            <Link to="/dashboard/book">
              <CalendarDays size={16} /> Book a meeting room
            </Link>
          )}
          <button onClick={handleSignOut}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}
