import { useRef, useState } from 'react';
import { ImagePlus, Plus, Trash2 } from 'lucide-react';
import { addRoom, removeRoom, updateBookingSettings, updateRoom, useStore } from '../../../services/store';
import { useToast } from '../../../context/ToastContext';
import { minutesToLabel } from '../../../lib/booking';
import { releaseImage, uploadImage } from '../../../services/media';
import { IS_FIREBASE } from '../../../config';
import Img from '../../../components/ui/Img';

const ROOM_PHOTO = IS_FIREBASE ? { maxSide: 1600, maxBytes: 700_000 } : { maxSide: 1200, maxBytes: 300_000 };

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Rooms() {
  const rooms = useStore((s) => s.rooms);
  const bookings = useStore((s) => s.bookings);

  return (
    <div className="dash-page">
      <header className="dash-page__head">
        <div>
          <h1>Rooms &amp; booking rules</h1>
          <p className="muted">Add or edit bookable spaces and decide how licensees can book them.</p>
        </div>
        <button className="btn btn--primary" onClick={() => addRoom({ name: `New room ${rooms.length + 1}` })}>
          <Plus size={18} /> Add room
        </button>
      </header>

      <RulesForm />

      <h2 className="dash-section-title">Bookable spaces</h2>
      <div className="room-editor-grid">
        {rooms.map((r) => (
          <RoomEditor key={r.id} room={r} bookingCount={bookings.filter((b) => b.roomId === r.id && new Date(b.end) > new Date()).length} />
        ))}
      </div>
    </div>
  );
}

function RulesForm() {
  const settings = useStore((s) => s.bookingSettings);
  const toast = useToast();
  const [form, setForm] = useState(settings);
  const set = (k, parse = (v) => v) => (e) => setForm((f) => ({ ...f, [k]: parse(e.target.value) }));
  const allDay = form.openTime === '00:00' && form.closeTime === '24:00';
  const dirty = JSON.stringify(form) !== JSON.stringify(settings);

  const toggleDay = (d) =>
    setForm((f) => ({ ...f, openDays: f.openDays.includes(d) ? f.openDays.filter((x) => x !== d) : [...f.openDays, d].sort() }));

  const save = async (e) => {
    e.preventDefault();
    if (form.maxDurationMinutes % form.slotMinutes !== 0) {
      toast('Maximum booking length must be a multiple of the slot length.', 'error');
      return;
    }
    if (!allDay && form.closeTime <= form.openTime) {
      toast('Closing time must be after opening time.', 'error');
      return;
    }
    if (!(await updateBookingSettings(form))) return;
    toast('Booking rules saved. Existing bookings are not affected.');
  };

  return (
    <form className="card form rules-form" onSubmit={save}>
      <h3>Booking rules</h3>
      <div className="form__grid">
        <label className="field">
          <span>Time slot length</span>
          <select value={form.slotMinutes} onChange={set('slotMinutes', Number)}>
            {[15, 30, 60].map((m) => (
              <option key={m} value={m}>
                {minutesToLabel(m)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Maximum per booking</span>
          <select value={form.maxDurationMinutes} onChange={set('maxDurationMinutes', Number)}>
            {[30, 60, 90, 120, 180, 240, 480].map((m) => (
              <option key={m} value={m}>
                {minutesToLabel(m)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Book up to (days ahead)</span>
          <input type="number" min="1" max="365" value={form.advanceDays} onChange={set('advanceDays', Number)} />
        </label>
        <label className="field">
          <span>Max upcoming bookings per licensee</span>
          <input type="number" min="0" max="50" value={form.maxUpcomingPerTenant} onChange={set('maxUpcomingPerTenant', Number)} />
          <small className="muted">0 = unlimited</small>
        </label>
      </div>

      <div className="field">
        <span>Opening hours</span>
        <label className="check">
          <input
            type="checkbox"
            checked={allDay}
            onChange={(e) => setForm((f) => ({ ...f, openTime: e.target.checked ? '00:00' : '08:00', closeTime: e.target.checked ? '24:00' : '20:00' }))}
          />
          Open 24 hours
        </label>
        {!allDay && (
          <div className="form__row">
            <input type="time" step="1800" value={form.openTime} onChange={set('openTime')} aria-label="Opening time" />
            <input type="time" step="1800" value={form.closeTime} onChange={set('closeTime')} aria-label="Closing time" />
          </div>
        )}
      </div>

      <div className="field">
        <span>Open days</span>
        <div className="day-toggles">
          {DAYS.map((d, i) => (
            <button type="button" key={d} className={form.openDays.includes(i) ? 'active' : ''} onClick={() => toggleDay(i)}>
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="row-end">
        {dirty && (
          <button type="button" className="btn btn--text" onClick={() => setForm(settings)}>
            Discard
          </button>
        )}
        <button className="btn btn--primary" disabled={!dirty}>
          Save rules
        </button>
      </div>
    </form>
  );
}

function RoomEditor({ room, bookingCount }) {
  const toast = useToast();
  const gallery = useStore((s) => s.site.gallery);
  const [form, setForm] = useState({ ...room, features: room.features.join(', ') });
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef(null);
  const set = (k, parse = (v) => v) => (e) => setForm((f) => ({ ...f, [k]: parse(e.target.value) }));
  const dirty = form.name !== room.name || form.kind !== room.kind || form.capacity !== room.capacity || form.image !== room.image || form.features !== room.features.join(', ');

  const save = async (e) => {
    e.preventDefault();
    const ok = await updateRoom(room.id, {
      name: form.name.trim(),
      kind: form.kind,
      capacity: form.capacity,
      image: form.image,
      features: form.features.split(',').map((f) => f.trim()).filter(Boolean),
    });
    if (ok) toast(`${form.name} saved.`);
  };

  // A new photo is saved straight away (no need to press Save room).
  const upload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const old = room.image;
      const image = await uploadImage(file, ROOM_PHOTO);
      if (await updateRoom(room.id, { image })) {
        setForm((f) => ({ ...f, image }));
        toast(`New photo saved for ${room.name}.`);
        releaseImage(old);
      }
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const remove = async () => {
    const msg = bookingCount
      ? `Delete ${room.name}? Its ${bookingCount} upcoming booking(s) will be cancelled.`
      : `Delete ${room.name}?`;
    if (confirm(msg)) {
      if (await removeRoom(room.id)) {
        toast(`${room.name} deleted.`);
        releaseImage(room.image);
      }
    }
  };

  return (
    <form className={`card room-editor ${room.active ? '' : 'room-editor--off'}`} onSubmit={save}>
      <Img src={form.image} alt="" />
      <div className="form">
        <div className="row-between">
          <label className="switch">
            <input type="checkbox" checked={room.active} onChange={(e) => updateRoom(room.id, { active: e.target.checked })} />
            <span>{room.active ? 'Bookable' : 'Hidden from licensees'}</span>
          </label>
          <button type="button" className="icon-btn text-danger" onClick={remove} aria-label={`Delete ${room.name}`}>
            <Trash2 size={18} />
          </button>
        </div>
        <label className="field">
          <span>Name</span>
          <input required value={form.name} onChange={set('name')} />
        </label>
        <div className="form__row">
          <label className="field">
            <span>Type</span>
            <select value={form.kind} onChange={set('kind')}>
              <option>Meeting room</option>
              <option>Meeting pod</option>
              <option>Phone booth</option>
            </select>
          </label>
          <label className="field">
            <span>Capacity</span>
            <input type="number" min="1" max="50" value={form.capacity} onChange={set('capacity', Number)} />
          </label>
        </div>
        <label className="field">
          <span>Features (comma separated)</span>
          <input value={form.features} onChange={set('features')} placeholder="TV screen, Whiteboard" />
        </label>
        <div className="field">
          <span>Photo</span>
          <div className="form__row">
            <select value={form.image} onChange={set('image')} aria-label="Pick a photo from the gallery">
              {!gallery.some((g) => g.src === form.image) && <option value={form.image}>Current photo</option>}
              {gallery.map((g) => (
                <option key={g.id ?? g.src} value={g.src}>
                  From gallery: {g.caption}
                </option>
              ))}
            </select>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => fileInput.current?.click()} disabled={uploading}>
              <ImagePlus size={16} /> {uploading ? 'Uploading…' : 'Upload photo'}
            </button>
          </div>
          <input ref={fileInput} type="file" accept="image/*" hidden onChange={upload} />
        </div>
        <button className="btn btn--primary btn--sm" disabled={!dirty}>
          Save room
        </button>
      </div>
    </form>
  );
}
