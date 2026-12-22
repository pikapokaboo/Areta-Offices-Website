import { useEffect, useRef, useState } from 'react';
import { CalendarPlus, ChevronDown } from 'lucide-react';
import { useStore } from '../../services/store';
import { bookingEvent, downloadIcs, googleCalendarUrl, outlookCalendarUrl } from '../../lib/calendar';

/**
 * "Add to calendar" menu for a booking.
 * variant="buttons" shows the three choices side by side (after booking);
 * the default is a compact dropdown (booking lists).
 */
export default function AddToCalendar({ booking, variant = 'menu' }) {
  const rooms = useStore((s) => s.rooms);
  const contact = useStore((s) => s.content.contact);
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const event = bookingEvent(booking, rooms.find((r) => r.id === booking.roomId), contact);

  useEffect(() => {
    if (!open) return;
    const close = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const options = (
    <>
      <a className="cal-option" href={googleCalendarUrl(event)} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
        Google Calendar
      </a>
      <a className="cal-option" href={outlookCalendarUrl(event)} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
        Outlook
      </a>
      <button
        type="button"
        className="cal-option"
        onClick={() => {
          downloadIcs(event);
          setOpen(false);
        }}
      >
        Apple / other (.ics)
      </button>
    </>
  );

  if (variant === 'buttons') {
    return (
      <div className="cal-buttons">
        <span className="cal-buttons__label">
          <CalendarPlus size={16} /> Add to your calendar
        </span>
        <div className="cal-buttons__row">{options}</div>
      </div>
    );
  }

  return (
    <div className="cal-menu" ref={box}>
      <button type="button" className="btn btn--text btn--sm" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <CalendarPlus size={16} /> Add to calendar <ChevronDown size={14} />
      </button>
      {open && (
        <div className="cal-menu__list" role="menu">
          {options}
        </div>
      )}
    </div>
  );
}
