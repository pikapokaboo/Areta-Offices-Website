import { useState } from 'react';
import { Info } from 'lucide-react';
import { useStore } from '../../services/store';
import { useAuth } from '../../context/AuthContext';
import { minutesToLabel, startOfDay } from '../../lib/booking';
import DateStrip from '../../components/booking/DateStrip';
import BookingGrid from '../../components/booking/BookingGrid';
import BookingModal from '../../components/booking/BookingModal';
import BookingDetailsModal from '../../components/booking/BookingDetailsModal';
import Img from '../../components/ui/Img';

export default function BookRoom() {
  const { user } = useAuth();
  const rooms = useStore((s) => s.rooms);
  const bookings = useStore((s) => s.bookings);
  const settings = useStore((s) => s.bookingSettings);
  const [date, setDate] = useState(() => startOfDay(new Date()));
  const [pending, setPending] = useState(null);
  const [viewing, setViewing] = useState(null);
  const activeRooms = rooms.filter((r) => r.active);
  const allDay = settings.openTime === '00:00' && settings.closeTime === '24:00';

  return (
    <div className="dash-page">
      <header className="dash-page__head">
        <div>
          <h1>Book a meeting room</h1>
          <p className="muted">Pick a day, then tap a free time slot. Bookings are confirmed instantly.</p>
        </div>
      </header>

      <div className="rules-bar">
        <Info size={16} />
        <span>
          Free for licensees · up to <strong>{minutesToLabel(settings.maxDurationMinutes)}</strong> per booking ·{' '}
          {allDay ? 'open 24/7' : `${settings.openTime}–${settings.closeTime}`} · book up to {settings.advanceDays} days ahead
          {settings.maxUpcomingPerTenant > 0 && ` · max ${settings.maxUpcomingPerTenant} upcoming bookings`}
        </span>
      </div>

      <div className="room-cards">
        {activeRooms.map((r) => (
          <div key={r.id} className="room-card">
            <Img src={r.image} alt="" />
            <div>
              <strong>{r.name}</strong>
              <span>
                {r.kind} · up to {r.capacity} people
              </span>
              {r.features?.length > 0 && <small>{r.features.join(' · ')}</small>}
            </div>
          </div>
        ))}
      </div>

      <DateStrip value={date} onChange={setDate} toOffset={settings.advanceDays} isOpenDay={(d) => settings.openDays.includes(d.getDay())} />

      <BookingGrid
        date={date}
        rooms={activeRooms}
        bookings={bookings}
        settings={settings}
        currentUserId={user.id}
        onSlotClick={(room, start) => setPending({ room, start })}
        onBookingClick={setViewing}
      />

      <div className="legend">
        <span>
          <i className="legend__free" /> Free
        </span>
        <span>
          <i className="legend__mine" /> Your booking
        </span>
        <span>
          <i className="legend__taken" /> Booked
        </span>
      </div>

      {pending && <BookingModal room={pending.room} start={pending.start} userId={user.id} onClose={() => setPending(null)} />}
      {viewing && <BookingDetailsModal booking={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}
