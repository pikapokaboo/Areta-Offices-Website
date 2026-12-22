import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { format } from 'date-fns';
import { CalendarPlus, X } from 'lucide-react';
import { cancelBooking, useStore } from '../../services/store';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatTimeRange } from '../../lib/format';
import AddToCalendar from '../../components/booking/AddToCalendar';

export default function MyBookings() {
  const { user } = useAuth();
  const bookings = useStore((s) => s.bookings);
  const rooms = useStore((s) => s.rooms);
  const toast = useToast();
  const [tab, setTab] = useState('upcoming');
  const roomName = (id) => rooms.find((r) => r.id === id)?.name ?? 'Removed room';

  const { upcoming, past } = useMemo(() => {
    const now = new Date();
    const mine = bookings.filter((b) => b.userId === user.id);
    return {
      upcoming: mine.filter((b) => new Date(b.end) > now).sort((a, b) => new Date(a.start) - new Date(b.start)),
      past: mine.filter((b) => new Date(b.end) <= now).sort((a, b) => new Date(b.start) - new Date(a.start)),
    };
  }, [bookings, user.id]);

  const list = tab === 'upcoming' ? upcoming : past;

  const cancel = async (b) => {
    if (!confirm(`Cancel your ${roomName(b.roomId)} booking on ${format(new Date(b.start), 'd MMM')}?`)) return;
    if (!(await cancelBooking(b.id))) return;
    toast('Booking cancelled.');
  };

  return (
    <div className="dash-page">
      <header className="dash-page__head">
        <div>
          <h1>My bookings</h1>
          <p className="muted">Your meeting room reservations.</p>
        </div>
        <Link to="/dashboard/book" className="btn btn--primary">
          <CalendarPlus size={18} /> New booking
        </Link>
      </header>

      <div className="segmented">
        <button className={tab === 'upcoming' ? 'active' : ''} onClick={() => setTab('upcoming')}>
          Upcoming ({upcoming.length})
        </button>
        <button className={tab === 'past' ? 'active' : ''} onClick={() => setTab('past')}>
          Past ({past.length})
        </button>
      </div>

      {list.length === 0 ? (
        <div className="empty-state empty-state--small">
          <p>{tab === 'upcoming' ? "You don't have any upcoming bookings." : 'No past bookings yet.'}</p>
          {tab === 'upcoming' && (
            <Link to="/dashboard/book" className="btn btn--ghost">
              Book a meeting room
            </Link>
          )}
        </div>
      ) : (
        <ul className="booking-list">
          {list.map((b) => (
            <li key={b.id} className={`booking-item ${tab === 'past' ? 'booking-item--past' : ''}`}>
              <div className="booking-item__date">
                <span>{format(new Date(b.start), 'MMM')}</span>
                <strong>{format(new Date(b.start), 'd')}</strong>
                <span>{format(new Date(b.start), 'EEE')}</span>
              </div>
              <div className="booking-item__info">
                <strong>{roomName(b.roomId)}</strong>
                <span>{formatTimeRange(b.start, b.end)}</span>
                {b.title && <small>{b.title}</small>}
              </div>
              {tab === 'upcoming' && (
                <div className="booking-item__actions">
                  <AddToCalendar booking={b} />
                  <button className="btn btn--text btn--sm text-danger" onClick={() => cancel(b)}>
                    <X size={16} /> Cancel
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
