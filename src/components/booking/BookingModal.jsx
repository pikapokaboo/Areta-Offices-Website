import { useMemo, useState } from 'react';
import { CalendarDays, Clock, DoorOpen } from 'lucide-react';
import Modal from '../ui/Modal';
import { addMinutes, durationOptions, maxDurationFrom, minutesToLabel } from '../../lib/booking';
import { formatDate, formatTime } from '../../lib/format';
import { createBooking, useStore } from '../../services/store';
import { useToast } from '../../context/ToastContext';
import Img from '../ui/Img';

/** Confirm a new booking. Admins can also pick which licensee it's for. */
export default function BookingModal({ room, start, userId, isAdmin = false, onClose }) {
  const bookings = useStore((s) => s.bookings);
  const settings = useStore((s) => s.bookingSettings);
  const users = useStore((s) => s.users);
  const toast = useToast();

  const maxMins = maxDurationFrom(start, room.id, bookings, settings);
  const options = durationOptions(maxMins, settings);
  const [duration, setDuration] = useState(Math.min(60, maxMins) || options[0]);
  const [title, setTitle] = useState('');
  const [forUser, setForUser] = useState(isAdmin ? '' : userId);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const tenants = useMemo(() => users.filter((u) => u.role !== 'user' && u.role !== 'dev').sort((a, b) => a.name.localeCompare(b.name)), [users]);

  const end = addMinutes(start, duration);

  const confirm = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await createBooking({ roomId: room.id, userId: forUser, start, end, title }, { asAdmin: isAdmin });
      toast(`${room.name} booked for ${formatTime(start)} – ${formatTime(end)}.`);
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title="Book meeting room" onClose={onClose}>
      {options.length === 0 ? (
        <p>This slot is no longer available.</p>
      ) : (
        <form className="form" onSubmit={confirm}>
          <div className="booking-summary">
            <Img src={room.image} alt="" />
            <div>
              <p>
                <DoorOpen size={16} /> <strong>{room.name}</strong> · up to {room.capacity} people
              </p>
              <p>
                <CalendarDays size={16} /> {formatDate(start)}
              </p>
              <p>
                <Clock size={16} /> {formatTime(start)} – {formatTime(end)}
              </p>
            </div>
          </div>

          {isAdmin && (
            <label className="field">
              <span>Book for *</span>
              <select required value={forUser} onChange={(e) => setForUser(e.target.value)}>
                <option value="">Choose a licensee…</option>
                {tenants.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                    {u.suite ? ` · Suite ${u.suite}` : ''}
                    {u.company ? ` · ${u.company}` : ''}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="field">
            <span>Duration</span>
            <div className="duration-picker">
              {options.map((m) => (
                <button type="button" key={m} className={m === duration ? 'active' : ''} onClick={() => setDuration(m)}>
                  {minutesToLabel(m)}
                </button>
              ))}
            </div>
            {maxMins < settings.maxDurationMinutes && (
              <small className="muted">Limited to {minutesToLabel(maxMins)} because of the next booking.</small>
            )}
          </div>

          <label className="field">
            <span>Purpose (optional)</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Client meeting" maxLength={60} />
          </label>

          {error && <p className="form__error">{error}</p>}
          <button className="btn btn--primary btn--block btn--lg" disabled={busy}>
            {busy ? 'Booking…' : 'Confirm booking'}
          </button>
          <p className="small muted center">Free for licensees · booked instantly</p>
        </form>
      )}
    </Modal>
  );
}
