import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import {
  Building2,
  CalendarDays,
  CalendarRange,
  DoorOpen,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  ListChecks,
  LogOut,
  PenLine,
  Users,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../services/store';
import { hasRole, ROLE_LABELS } from '../../lib/roles';
import Avatar from '../../components/ui/Avatar';
import { IMG } from '../../lib/assets';

const NAV = [
  { group: null, items: [{ to: '/dashboard', label: 'Overview', icon: LayoutDashboard, role: 'user', end: true }] },
  {
    group: 'Meeting rooms',
    items: [
      { to: '/dashboard/book', label: 'Book a room', icon: CalendarDays, role: 'tenant' },
      { to: '/dashboard/bookings', label: 'My bookings', icon: ListChecks, role: 'tenant' },
    ],
  },
  {
    group: 'Manage',
    items: [
      { to: '/dashboard/admin/bookings', label: 'All bookings', icon: CalendarRange, role: 'admin' },
      { to: '/dashboard/admin/enquiries', label: 'Enquiries', icon: Inbox, role: 'admin', badge: 'enquiries' },
      { to: '/dashboard/admin/users', label: 'Users & roles', icon: Users, role: 'admin' },
      { to: '/dashboard/admin/suites', label: 'Suites & pricing', icon: Building2, role: 'admin' },
      { to: '/dashboard/admin/rooms', label: 'Rooms & rules', icon: DoorOpen, role: 'admin' },
      { to: '/dashboard/admin/content', label: 'Website content', icon: PenLine, role: 'admin' },
    ],
  },
];

export default function DashboardLayout() {
  const { user, isDev, signOut } = useAuth();
  const navigate = useNavigate();
  const newEnquiries = useStore((s) => s.enquiries).filter((e) => e.status === 'new').length;

  const groups = NAV.map((g) => ({ ...g, items: g.items.filter((i) => hasRole(user, i.role)) })).filter((g) => g.items.length);

  const link = (i) => (
    <NavLink key={i.to} to={i.to} end={i.end} className="dash-nav__link">
      <i.icon size={18} />
      <span>{i.label}</span>
      {i.badge === 'enquiries' && newEnquiries > 0 && <span className="dash-nav__badge">{newEnquiries}</span>}
    </NavLink>
  );

  return (
    <div className="dash">
      <aside className="dash__side">
        <Link to="/" className="dash__logo">
          <img src={IMG + 'logo.png'} alt="Areta fitted offices" width="130" height="36" />
        </Link>
        <nav className="dash-nav" aria-label="Dashboard">
          {groups.map((g, gi) => (
            <div key={gi} className="dash-nav__group">
              {g.group && <span className="dash-nav__label">{g.group}</span>}
              {g.items.map(link)}
            </div>
          ))}
          {isDev && (
            <div className="dash-nav__group">
              <span className="dash-nav__label">Developer</span>
              {link({ to: '/dashboard/dev', label: 'Dev tools', icon: Wrench })}
            </div>
          )}
        </nav>
        <div className="dash__side-foot">
          <Link to="/" className="dash-nav__link">
            <ExternalLink size={18} />
            <span>View website</span>
          </Link>
          <div className="dash__me">
            <Avatar name={user?.name} />
            <div>
              <strong>{user?.name}</strong>
              <span className={`role-pill role-pill--${user?.role}`}>{ROLE_LABELS[user?.role]}</span>
            </div>
            <button
              className="icon-btn"
              aria-label="Sign out"
              title="Sign out"
              onClick={() => {
                signOut();
                navigate('/');
              }}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
      <main className="dash__main">
        <Outlet />
      </main>
    </div>
  );
}
