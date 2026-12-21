// Meeting-room booking rules. Pure functions, no UI and no storage,
// so the same rules can later run in a Firebase Cloud Function / security rules.

const MIN = 60000;

export function timeToMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToLabel(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} min`;
  return m ? `${h} hr ${m} min` : `${h} hr${h > 1 ? 's' : ''}`;
}

export function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addMinutes(date, mins) {
  return new Date(new Date(date).getTime() + mins * MIN);
}

export function overlaps(aStart, aEnd, bStart, bEnd) {
  return new Date(aStart) < new Date(bEnd) && new Date(bStart) < new Date(aEnd);
}

/** Opening window for a given day, as Dates. Null if closed that day. */
export function openWindow(date, settings) {
  const day = startOfDay(date);
  if (!settings.openDays.includes(day.getDay())) return null;
  return {
    open: addMinutes(day, timeToMinutes(settings.openTime)),
    close: addMinutes(day, timeToMinutes(settings.closeTime)),
  };
}

/** Every slot start time in a day's opening window. */
export function daySlots(date, settings) {
  const win = openWindow(date, settings);
  if (!win) return [];
  const slots = [];
  for (let t = win.open; t < win.close; t = addMinutes(t, settings.slotMinutes)) slots.push(t);
  return slots;
}

/** Bookings for a room that touch the given day, sorted by start. */
export function bookingsForDay(bookings, date, roomId) {
  const dayStart = startOfDay(date);
  const dayEnd = addMinutes(dayStart, 24 * 60);
  return bookings
    .filter((b) => (!roomId || b.roomId === roomId) && overlaps(b.start, b.end, dayStart, dayEnd))
    .sort((a, b) => new Date(a.start) - new Date(b.start));
}

/** A slot can be booked if it hasn't fully passed. The current, in-progress slot is allowed. */
export function isSlotPast(slotStart, settings, now = new Date()) {
  return addMinutes(slotStart, settings.slotMinutes) <= now;
}

export function slotBooking(bookings, roomId, slotStart, settings) {
  const slotEnd = addMinutes(slotStart, settings.slotMinutes);
  return bookings.find((b) => b.roomId === roomId && overlaps(b.start, b.end, slotStart, slotEnd));
}

/** Longest booking (in minutes) that can start at `start` without hitting another booking or closing time. */
export function maxDurationFrom(start, roomId, bookings, settings) {
  const win = openWindow(start, settings);
  let limit = settings.maxDurationMinutes;
  if (win) limit = Math.min(limit, (win.close - new Date(start)) / MIN);
  for (const b of bookings) {
    if (b.roomId !== roomId) continue;
    const bStart = new Date(b.start);
    if (bStart >= new Date(start)) limit = Math.min(limit, (bStart - new Date(start)) / MIN);
  }
  return Math.max(0, Math.floor(limit / settings.slotMinutes) * settings.slotMinutes);
}

export function durationOptions(maxMinutes, settings) {
  const out = [];
  for (let m = settings.slotMinutes; m <= maxMinutes; m += settings.slotMinutes) out.push(m);
  return out;
}

/** Returns an error message, or null if the booking is allowed. */
export function validateBooking({ roomId, userId, start, end }, state, { asAdmin = false, now = new Date() } = {}) {
  const { rooms, bookings, bookingSettings: settings } = state;
  const s = new Date(start);
  const e = new Date(end);
  const room = rooms.find((r) => r.id === roomId);

  if (!room || !room.active) return 'This room is not available for booking.';
  if (!userId) return 'Please choose who the booking is for.';
  if (!(e > s)) return 'The end time must be after the start time.';

  const duration = (e - s) / MIN;
  if (duration % settings.slotMinutes !== 0) return `Bookings must be in ${settings.slotMinutes}-minute blocks.`;
  if (duration > settings.maxDurationMinutes)
    return `Bookings can be at most ${minutesToLabel(settings.maxDurationMinutes)}.`;
  if (isSlotPast(s, settings, now)) return 'That time has already passed.';

  const latest = addMinutes(startOfDay(now), (settings.advanceDays + 1) * 24 * 60);
  if (s >= latest) return `Rooms can be booked up to ${settings.advanceDays} days ahead.`;

  const win = openWindow(s, settings);
  if (!win || s < win.open || e > win.close) return 'That time is outside booking hours.';

  if (bookings.some((b) => b.roomId === roomId && overlaps(b.start, b.end, s, e)))
    return 'Sorry, someone just booked that slot. Please pick another time.';

  if (!asAdmin && settings.maxUpcomingPerTenant > 0) {
    const upcoming = bookings.filter((b) => b.userId === userId && new Date(b.end) > now).length;
    if (upcoming >= settings.maxUpcomingPerTenant)
      return `You can have at most ${settings.maxUpcomingPerTenant} upcoming bookings.`;
  }
  return null;
}
