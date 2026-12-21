import { useEffect, useMemo, useRef, useState } from 'react';
import { format, isToday } from 'date-fns';
import { Plus, Users } from 'lucide-react';
import { addMinutes, bookingsForDay, daySlots, isSlotPast, openWindow } from '../../lib/booking';
import { formatTimeRange } from '../../lib/format';

const ROW = 34; // px per slot

/**
 * Day timeline: one column per room, one row per slot.
 * Free slots are buttons; bookings are blocks laid over the column.
 */
export default function BookingGrid({ date, rooms, bookings, users = [], settings, currentUserId, isAdmin = false, onSlotClick, onBookingClick }) {
  const scrollRef = useRef(null);
  const [now, setNow] = useState(() => new Date());
  const slots = useMemo(() => daySlots(date, settings), [date, settings]);
  const win = openWindow(date, settings);
  const userById = useMemo(() => Object.fromEntries(users.map((u) => [u.id, u])), [users]);

  // Tick every minute so past slots grey out and the "now" line moves.
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  // Scroll to the current time (today) or to 8am.
  useEffect(() => {
    if (!scrollRef.current || !win) return;
    const target = isToday(date) ? addMinutes(new Date(), -60) : new Date(date).setHours(8, 0, 0, 0);
    const idx = Math.max(0, (new Date(target) - win.open) / 60000 / settings.slotMinutes);
    scrollRef.current.scrollTop = Math.floor(idx) * ROW;
  }, [date, settings.slotMinutes, settings.openTime]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!win || !slots.length) {
    return <div className="empty-state empty-state--small">Meeting rooms are closed on this day.</div>;
  }

  const minutesFromOpen = (d) => (new Date(d) - win.open) / 60000;
  const toPx = (mins) => (mins / settings.slotMinutes) * ROW;
  const nowTop = isToday(date) && now >= win.open && now < win.close ? toPx(minutesFromOpen(now)) : null;

  return (
    <div className="bgrid" style={{ '--cols': rooms.length }}>
      <div className="bgrid__head">
        <div className="bgrid__corner" />
        {rooms.map((r) => (
          <div key={r.id} className="bgrid__room">
            <strong>{r.name}</strong>
            <span>
              <Users size={12} /> {r.capacity}
            </span>
          </div>
        ))}
      </div>

      <div className="bgrid__body" ref={scrollRef}>
        <div className="bgrid__inner" style={{ height: slots.length * ROW }}>
          <div className="bgrid__times">
            {slots.map((s, i) => (
              <div key={i} className="bgrid__time" style={{ height: ROW }}>
                {s.getMinutes() === 0 ? format(s, 'h a') : ''}
              </div>
            ))}
          </div>

          {rooms.map((room) => {
            const dayBookings = bookingsForDay(bookings, date, room.id);
            return (
              <div key={room.id} className="bgrid__col">
                {slots.map((s, i) => {
                  const past = isSlotPast(s, settings, now);
                  return (
                    <button
                      key={i}
                      className={`bgrid__slot ${s.getMinutes() === 0 ? 'bgrid__slot--hour' : ''}`}
                      style={{ height: ROW }}
                      disabled={past || !room.active}
                      onClick={() => onSlotClick?.(room, s)}
                      aria-label={`Book ${room.name} at ${format(s, 'h:mm a')}`}
                    >
                      <span>
                        <Plus size={13} /> {format(s, 'h:mm')}
                      </span>
                    </button>
                  );
                })}

                {dayBookings.map((b) => {
                  const top = Math.max(0, toPx(minutesFromOpen(b.start)));
                  const bottom = Math.min(slots.length * ROW, toPx(minutesFromOpen(b.end)));
                  const mine = b.userId === currentUserId;
                  const owner = userById[b.userId];
                  const label = isAdmin ? owner?.name ?? 'Unknown' : mine ? 'Your booking' : 'Booked';
                  const showDetails = isAdmin || mine;
                  return (
                    <button
                      key={b.id}
                      className={`bgrid__booking ${mine ? 'bgrid__booking--mine' : ''} ${new Date(b.end) <= now ? 'bgrid__booking--past' : ''}`}
                      style={{ top, height: Math.max(bottom - top - 2, 16) }}
                      onClick={() => showDetails && onBookingClick?.(b)}
                      disabled={!showDetails}
                      title={`${label} · ${formatTimeRange(b.start, b.end)}`}
                    >
                      <strong>{label}</strong>
                      <span>
                        {formatTimeRange(b.start, b.end)}
                        {showDetails && b.title ? ` · ${b.title}` : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}

          {nowTop !== null && (
            <div className="bgrid__now" style={{ top: nowTop }}>
              <span>{format(now, 'h:mm')}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
