import { useMemo, useState } from 'react';
import { useStore } from '../../../services/store';
import { useAuth } from '../../../context/AuthContext';
import { bookingsForDay, startOfDay } from '../../../lib/booking';
import { formatTimeRange } from '../../../lib/format';
import DateStrip from '../../../components/booking/DateStrip';
import BookingGrid from '../../../components/booking/BookingGrid';
import BookingModal from '../../../components/booking/BookingModal';
import BookingDetailsModal from '../../../components/booking/BookingDetailsModal';

export default function AdminBookings() {
  const { user } = useAuth();
  const rooms = useStore((s) => s.rooms);
  const bookings = useStore((s) => s.bookings);
  const users = useStore((s) => s.users);
  const settings = useStore((s) => s.bookingSettings);
  const [date, setDate] = useState(() => startOfDay(new Date()));
  const [pending, setPending] = useState(null);
  const [viewing, setViewing] = useState(null);

  const dayList = useMemo(() => bookingsForDay(bookings, date), [bookings, date]);
  const userName = (id) => users.find((u) => u.id === id)?.name ?? 'Developer';
  const roomName = (id) => rooms.find((r) => r.id === id)?.name ?? 'Removed room';

  return (
    <div className="dash-page">
      <header className="dash-page__head">
        <div>
          <h1>All bookings</h1>
          <p className="muted">See who has booked each room. Tap a booking to see details or cancel it, or tap a free slot to book on a licensee's behalf.</p>
        </div>
      </header>

      <DateStrip value={date} onChange={setDate} fromOffset={-14} toOffset={60} isOpenDay={(d) => settings.openDays.includes(d.getDay())} />

      <div className="admin-bookings">
        <BookingGrid
          date={date}
          rooms={rooms}
          bookings={bookings}
          users={users}
          settings={settings}
          currentUserId={user.id}
          isAdmin
          onSlotClick={(room, start) => setPending({ room, start })}
          onBookingClick={setViewing}
        />

        <div className="card day-list">
          <h3>{dayList.length} booking{dayList.length === 1 ? '' : 's'} this day</h3>
          {dayList.length === 0 ? (
            <p className="muted">Nothing booked.</p>
          ) : (
            <ul className="schedule">
              {dayList.map((b) => (
                <li key={b.id}>
                  <button className="schedule__btn" onClick={() => setViewing(b)}>
                    <span className="schedule__time">{formatTimeRange(b.start, b.end)}</span>
                    <div>
                      <strong>{userName(b.userId)}</strong>
                      <span className="muted">
                        {roomName(b.roomId)}
                        {b.title ? ` · ${b.title}` : ''}
                      </span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {pending && <BookingModal room={pending.room} start={pending.start} isAdmin onClose={() => setPending(null)} />}
      {viewing && <BookingDetailsModal booking={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}
