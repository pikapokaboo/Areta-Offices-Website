// Demo-mode backend: one state object persisted to localStorage.
//
// Every write goes through an action in this file, so swapping in Firebase later
// means re-implementing these functions with Firestore calls. Components stay as they are.
//
// Changes sync live across browser tabs (via the `storage` event), which mimics
// the realtime updates Firestore will give us.

import { useSyncExternalStore } from 'react';
import { createSeedState, generateDemoBookings, SEED_VERSION } from '../data/seed';
import { validateBooking } from '../lib/booking';
import { IMG } from '../lib/assets';

const KEY = 'areta-demo-state';
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed.version === SEED_VERSION ? parsed : null;
  } catch {
    return null;
  }
}

let state = load() ?? createSeedState();
persist();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
}

function emit() {
  listeners.forEach((l) => l());
}

function setState(updater) {
  state = { ...state, ...updater(state) };
  persist();
  emit();
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY && e.newValue) {
      try {
        state = JSON.parse(e.newValue);
        emit();
      } catch {
        /* ignore */
      }
    }
  });
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getState() {
  return state;
}

/**
 * Subscribe a component to a slice of state.
 * The selector must return something already in state (e.g. `s => s.bookings`),
 * not a new object or array. Derive with useMemo instead.
 */
export function useStore(selector) {
  return useSyncExternalStore(subscribe, () => selector(state));
}

const uid = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

// ── Site content ─────────────────────────────────────────────────────────
export function updateContent(section, value) {
  setState((s) => ({ content: { ...s.content, [section]: value } }));
}

// ── Suites ───────────────────────────────────────────────────────────────
export function updateSuite(id, patch) {
  setState((s) => ({
    suites: s.suites.map((x) => (x.id === id ? { ...x, ...patch } : x)),
    suitesUpdatedAt: new Date().toISOString(),
  }));
}

// ── Rooms & booking rules ────────────────────────────────────────────────
export function updateRoom(id, patch) {
  setState((s) => ({ rooms: s.rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));
}

export function addRoom(room) {
  setState((s) => ({
    rooms: [
      ...s.rooms,
      { id: uid('room'), kind: 'Meeting room', capacity: 4, features: [], image: IMG + 'meeting-rooms.jpg', active: true, ...room },
    ],
  }));
}

export function removeRoom(id) {
  setState((s) => ({
    rooms: s.rooms.filter((r) => r.id !== id),
    bookings: s.bookings.filter((b) => b.roomId !== id),
  }));
}

export function updateBookingSettings(patch) {
  setState((s) => ({ bookingSettings: { ...s.bookingSettings, ...patch } }));
}

// ── Bookings ─────────────────────────────────────────────────────────────
/** Instant booking: validated against the latest state, then saved. Throws on conflict. */
export function createBooking({ roomId, userId, start, end, title = '' }, { asAdmin = false } = {}) {
  const error = validateBooking({ roomId, userId, start, end }, state, { asAdmin });
  if (error) throw new Error(error);
  const booking = {
    id: uid('bk'),
    roomId,
    userId,
    title: title.trim(),
    start: new Date(start).toISOString(),
    end: new Date(end).toISOString(),
    createdAt: new Date().toISOString(),
  };
  setState((s) => ({ bookings: [...s.bookings, booking] }));
  return booking;
}

export function cancelBooking(id) {
  setState((s) => ({ bookings: s.bookings.filter((b) => b.id !== id) }));
}

// ── Users ────────────────────────────────────────────────────────────────
export function addUser(user) {
  const created = { id: uid('u'), role: 'user', company: '', suite: '', createdAt: new Date().toISOString(), ...user };
  setState((s) => ({ users: [...s.users, created] }));
  return created;
}

export function updateUser(id, patch) {
  setState((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) }));
}

// ── Enquiries (tour requests + reminder waitlist) ────────────────────────
export function addEnquiry(enquiry) {
  const created = { id: uid('enq'), status: 'new', createdAt: new Date().toISOString(), ...enquiry };
  setState((s) => ({ enquiries: [created, ...s.enquiries] }));
  return created;
}

export function updateEnquiry(id, patch) {
  setState((s) => ({ enquiries: s.enquiries.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
}

export function removeEnquiry(id) {
  setState((s) => ({ enquiries: s.enquiries.filter((e) => e.id !== id) }));
}

// ── Dev tools ────────────────────────────────────────────────────────────
export function resetDemoData() {
  state = createSeedState();
  persist();
  emit();
}

export function regenerateDemoBookings() {
  setState(() => ({ bookings: generateDemoBookings(new Date()) }));
}
