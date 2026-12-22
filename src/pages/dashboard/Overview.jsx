import { useMemo } from 'react';
import { Link } from 'react-router';
import { isToday } from 'date-fns';
import { ArrowRight, Building2, CalendarCheck, CalendarDays, Images, Inbox, Mail, PenLine, Phone, Users, Wrench } from 'lucide-react';
import { useStore } from '../../services/store';
import { useAuth } from '../../context/AuthContext';
import { can, ROLE_LABELS } from '../../lib/roles';
import { formatDate, formatTime, formatTimeRange, timeAgo } from '../../lib/format';

export default function Overview() {
  const { user } = useAuth();
  const greeting = (() => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  })();

  return (
    <div className="dash-page">
      <header className="dash-page__head">
        <div>
          <h1>
            {greeting}, {user.name.split(' ')[0]}
          </h1>
          <p className="muted">
            {ROLE_LABELS[user.role]} account
            {user.company ? ` · ${user.company}` : ''}
            {user.suite ? ` · Suite ${user.suite}` : ''}
          </p>
        </div>
      </header>

      {!can(user, 'book') && <StandardAccount />}
      {can(user, 'book') && <TenantOverview />}
      {can(user, 'manage') && <AdminOverview />}
      {can(user, 'devTools') && <DevOverview />}
    </div>
  );
}

function StandardAccount() {
  const contact = useStore((s) => s.content.contact);
  return (
    <div className="card callout">
      <h3>Are you an Areta licensee?</h3>
      <p>
        Your account is set up, but it isn't linked to a suite yet. Once the management office confirms you're a licensee, you'll
        be able to book meeting rooms here.
      </p>
      <div className="callout__actions">
        <a href={`mailto:${contact.email}`} className="btn btn--ghost">
          <Mail size={16} /> Email the office
        </a>
        <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="btn btn--ghost">
          <Phone size={16} /> {contact.phone}
        </a>
        <Link to="/book-a-tour" className="btn btn--primary">
          Looking for an office? Book a tour
        </Link>
      </div>
    </div>
  );
}

function TenantOverview() {
  const { user } = useAuth();
  const bookings = useStore((s) => s.bookings);
  const rooms = useStore((s) => s.rooms);

  const { next, upcomingCount, roomStatus } = useMemo(() => {
    const now = new Date();
    const mine = bookings.filter((b) => b.userId === user.id && new Date(b.end) > now).sort((a, b) => new Date(a.start) - new Date(b.start));
    const roomStatus = rooms
      .filter((r) => r.active)
      .map((r) => {
        const current = bookings.find((b) => b.roomId === r.id && new Date(b.start) <= now && new Date(b.end) > now);
        return { room: r, busyUntil: current ? current.end : null };
      });
    return { next: mine[0], upcomingCount: mine.length, roomStatus };
  }, [bookings, rooms, user.id]);

  const roomName = (id) => rooms.find((r) => r.id === id)?.name;

  return (
    <div className="ov-grid">
      <div className="card next-booking">
        <span className="eyebrow">Your next booking</span>
        {next ? (
          <>
            <h3>{roomName(next.roomId)}</h3>
            <p>
              <CalendarDays size={16} /> {isToday(new Date(next.start)) ? 'Today' : formatDate(next.start)}
            </p>
            <p>
              <CalendarCheck size={16} /> {formatTimeRange(next.start, next.end)}
            </p>
            {next.title && <p className="muted">{next.title}</p>}
            <Link to="/dashboard/bookings" className="link-arrow">
              All my bookings ({upcomingCount}) <ArrowRight size={16} />
            </Link>
          </>
        ) : (
          <>
            <p className="muted">No upcoming bookings.</p>
          </>
        )}
        <Link to="/dashboard/book" className="btn btn--primary btn--block mt">
          Book a meeting room
        </Link>
      </div>

      <div className="card">
        <span className="eyebrow">Rooms right now</span>
        <ul className="room-status">
          {roomStatus.map(({ room, busyUntil }) => (
            <li key={room.id}>
              <span className={`status-dot ${busyUntil ? 'status-dot--busy' : 'status-dot--free'}`} />
              <div>
                <strong>{room.name}</strong>
                <span className="muted">{busyUntil ? `In use until ${formatTime(busyUntil)}` : 'Free now'}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function AdminOverview() {
  const bookings = useStore((s) => s.bookings);
  const suites = useStore((s) => s.suites);
  const users = useStore((s) => s.users);
  const enquiries = useStore((s) => s.enquiries);
  const rooms = useStore((s) => s.rooms);

  const today = useMemo(
    () => bookings.filter((b) => isToday(new Date(b.start))).sort((a, b) => new Date(a.start) - new Date(b.start)),
    [bookings],
  );
  const newEnquiries = enquiries.filter((e) => e.status === 'new');
  const userName = (id) => users.find((u) => u.id === id)?.name ?? 'Developer';
  const roomName = (id) => rooms.find((r) => r.id === id)?.name;

  const stats = [
    { label: 'Bookings today', value: today.length, icon: CalendarCheck, to: '/dashboard/admin/bookings' },
    { label: 'New enquiries', value: newEnquiries.length, icon: Inbox, to: '/dashboard/admin/enquiries' },
    { label: 'Suites available', value: `${suites.filter((s) => s.status === 'Available').length}/${suites.length}`, icon: Building2, to: '/dashboard/admin/suites' },
    { label: 'Licensees', value: users.filter((u) => u.role === 'tenant').length, icon: Users, to: '/dashboard/admin/users' },
  ];

  return (
    <>
      <h2 className="dash-section-title">Management</h2>
      <div className="stat-grid">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className="stat">
            <s.icon size={20} />
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </Link>
        ))}
      </div>

      <div className="ov-grid">
        <div className="card">
          <div className="row-between">
            <span className="eyebrow">Today's schedule</span>
            <Link to="/dashboard/admin/bookings" className="link-arrow small">
              Calendar <ArrowRight size={14} />
            </Link>
          </div>
          {today.length === 0 ? (
            <p className="muted">No bookings today.</p>
          ) : (
            <ul className="schedule">
              {today.map((b) => (
                <li key={b.id} className={new Date(b.end) < new Date() ? 'is-past' : ''}>
                  <span className="schedule__time">{formatTime(b.start)}</span>
                  <div>
                    <strong>{roomName(b.roomId)}</strong>
                    <span className="muted">
                      {userName(b.userId)} · {formatTimeRange(b.start, b.end)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="row-between">
            <span className="eyebrow">Latest enquiries</span>
            <Link to="/dashboard/admin/enquiries" className="link-arrow small">
              Inbox <ArrowRight size={14} />
            </Link>
          </div>
          {enquiries.length === 0 ? (
            <p className="muted">No enquiries yet.</p>
          ) : (
            <ul className="schedule">
              {enquiries.slice(0, 5).map((e) => (
                <li key={e.id}>
                  <span className={`tag tag--${e.kind}`}>{e.kind === 'tour' ? 'Tour' : 'Reminder'}</span>
                  <div>
                    <strong>
                      {e.name} {e.status === 'new' && <span className="new-dot" />}
                    </strong>
                    <span className="muted">
                      {e.suite ? `Suite ${e.suite} · ` : ''}
                      {timeAgo(e.createdAt)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

function DevOverview() {
  const site = useStore((s) => s.site);
  const links = [
    { to: '/dashboard/site/images', icon: Images, value: site.gallery.length, label: 'Gallery photos' },
    { to: '/dashboard/site/images', icon: Images, value: Object.keys(site.images).length, label: 'Page photos changed' },
    { to: '/dashboard/admin/content', icon: PenLine, value: 'Edit', label: 'Website text' },
    { to: '/dashboard/dev', icon: Wrench, value: 'Open', label: 'Dev tools' },
  ];
  return (
    <>
      <h2 className="dash-section-title">Website maintenance</h2>
      <div className="stat-grid">
        {links.map((s) => (
          <Link key={s.label} to={s.to} className="stat">
            <s.icon size={20} />
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
