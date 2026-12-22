// "Add to calendar" for meeting room bookings: links for Google Calendar and Outlook,
// and a standard .ics file for Apple Calendar and everything else. No emails needed:
// the licensee's own calendar app reminds them.

/** { title, details, location, start, end } for a booking. */
export function bookingEvent(booking, room, contact) {
  const purpose = booking.title ? ` · ${booking.title}` : '';
  return {
    uid: `${booking.id}@aretaoffices.com`,
    title: `${room?.name ?? 'Meeting room'} at Areta${purpose}`,
    details: `Meeting room booking at Areta Fitted Offices.\nTo change or cancel it, go to My bookings on the Areta website.`,
    location: [contact?.addressLine1, contact?.addressLine2].filter(Boolean).join(' ').replace(/,\s*$/, '') || 'Areta Fitted Offices',
    start: new Date(booking.start),
    end: new Date(booking.end),
  };
}

/** 20261223T013000Z */
const utc = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

export function googleCalendarUrl(e) {
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates: `${utc(e.start)}/${utc(e.end)}`,
    details: e.details,
    location: e.location,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function outlookCalendarUrl(e) {
  const q = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: e.title,
    startdt: e.start.toISOString(),
    enddt: e.end.toISOString(),
    location: e.location,
    body: e.details,
  });
  return `https://outlook.live.com/calendar/0/deeplink/compose?${q}`;
}

// Text values in .ics files escape \ ; , and newlines.
const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

export function icsFile(e) {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Areta Fitted Offices//Meeting rooms//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${e.uid}`,
    `DTSTAMP:${utc(new Date())}`,
    `DTSTART:${utc(e.start)}`,
    `DTEND:${utc(e.end)}`,
    `SUMMARY:${esc(e.title)}`,
    `DESCRIPTION:${esc(e.details)}`,
    `LOCATION:${esc(e.location)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT15M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(e.title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

export function downloadIcs(e) {
  const url = URL.createObjectURL(new Blob([icsFile(e)], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `areta-booking-${e.start.toISOString().slice(0, 10)}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
