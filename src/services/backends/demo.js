// Demo backend: one state object persisted to localStorage, with fictional data.
// Used by the public portfolio demo. Changes sync live across browser tabs via
// the `storage` event, much like Firestore's realtime updates.

import { bySuiteNumber, createSeedState, generateDemoBookings, SEED_VERSION, suiteId } from '../../data/seed';
import { validateBooking } from '../../lib/booking';
import { IMG } from '../../lib/assets';
import { devAccount, LIVE_CONTENT } from '../../config';
import { getState, initState, replaceState, setState as setMemoryState } from '../state';

const KEY = 'areta-demo-state';
const SESSION_KEY = 'areta-session';
export const DEV_USER_ID = '__dev__';

// Session fields live in state but are stored under their own key.
const SESSION_FIELDS = ['sessionId', 'authReady'];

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

/** Saves state to localStorage. Returns false if the browser refused (usually: storage full). */
function persist() {
  try {
    const data = { ...getState() };
    SESSION_FIELDS.forEach((k) => delete data[k]);
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false; // storage full or blocked: keep working in memory
  }
}

function setState(updater) {
  setMemoryState(updater);
  return persist();
}

const session = () => ({ sessionId: localStorage.getItem(SESSION_KEY), authReady: true });

export function start() {
  initState({ ...(load() ?? createSeedState()), ...session() });
  persist();
  window.addEventListener('storage', (e) => {
    if (e.key === KEY && e.newValue) {
      try {
        replaceState({ ...JSON.parse(e.newValue), ...session() });
      } catch {
        /* ignore */
      }
    }
    if (e.key === SESSION_KEY) setMemoryState(session());
  });
  if (LIVE_CONTENT) loadLiveContent();
}

// Portfolio demo: the public pages mirror the real site. The live content replaces the
// demo copy on every visit, so edits made in the demo are local and temporary.
async function loadLiveContent() {
  try {
    const { fetchLiveContent } = await import('../liveContent');
    const patch = await fetchLiveContent();
    if (patch) setState(() => patch);
  } catch (err) {
    console.warn('[demo] Could not load the live site content; showing demo content.', err);
  }
}

const uid = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

// ── Site content ─────────────────────────────────────────────────────────
export function updateContent(section, value) {
  setState((s) => ({ content: { ...s.content, [section]: value } }));
}

// Website images (gallery, logos, page photos)
export function updateSite(patch) {
  const saved = setState((s) => ({ site: { ...s.site, ...patch } }));
  if (!saved) throw new Error('This browser’s demo storage is full. Remove a few photos, or reset the demo data in Dev tools.');
}

// Demo uploads stay inline as data: URLs, so there is nothing separate to delete.
// "media:" images come from the live site's content (see loadLiveContent).
export async function saveImage({ data }) {
  return { src: data };
}
export async function loadMedia(id) {
  if (!LIVE_CONTENT) return null;
  const { fetchLiveMedia } = await import('../liveContent');
  return fetchLiveMedia(id);
}
export async function deleteMedia() {}

// ── Suites ───────────────────────────────────────────────────────────────
export function updateSuite(id, patch) {
  setState((s) => ({
    suites: s.suites.map((x) => (x.id === id ? { ...x, ...patch } : x)),
    suitesUpdatedAt: new Date().toISOString(),
  }));
}

export function addSuite(suite) {
  const id = suiteId(suite.number);
  if (getState().suites.some((x) => x.id === id)) throw new Error(`Suite ${suite.number} already exists.`);
  setState((s) => ({
    suites: [...s.suites, { ...suite, id }].sort(bySuiteNumber),
    suitesUpdatedAt: new Date().toISOString(),
  }));
}

export function removeSuite(id) {
  setState((s) => ({ suites: s.suites.filter((x) => x.id !== id), suitesUpdatedAt: new Date().toISOString() }));
}

// ── Rooms & booking rules ────────────────────────────────────────────────
export function updateRoom(id, patch) {
  setState((s) => ({ rooms: s.rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));
}

export function addRoom(room) {
  setState((s) => ({
    rooms: [
      ...s.rooms,
      { id: uid('room'), kind: 'Meeting room', capacity: 4, features: [], image: IMG + 'meeting-room-small.jpg', active: true, ...room },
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
export function createBooking({ roomId, userId, start, end, title = '' }, { asAdmin = false } = {}) {
  const error = validateBooking({ roomId, userId, start, end }, getState(), { asAdmin });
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
function addUser(user) {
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
  replaceState({ ...createSeedState(), ...session() });
  persist();
  if (LIVE_CONTENT) loadLiveContent();
}

export function regenerateDemoBookings() {
  setState(() => ({ bookings: generateDemoBookings(new Date()) }));
}

// ── Auth ─────────────────────────────────────────────────────────────────
// Passwords are SHA-256 hashed before being stored in the browser. Fine for a
// demo of fictional accounts, but NOT real security; Firebase mode uses Firebase Auth.

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function setSession(id) {
  if (id) localStorage.setItem(SESSION_KEY, id);
  else localStorage.removeItem(SESSION_KEY);
  setMemoryState({ sessionId: id });
}

export function devUser() {
  return { id: DEV_USER_ID, name: 'Developer', email: devAccount.email, role: 'dev', company: 'Dev account', suite: '' };
}

export async function signIn(email, password) {
  const normalized = email.trim().toLowerCase();

  if (devAccount.enabled && normalized === devAccount.email && password === devAccount.password) {
    setSession(DEV_USER_ID);
    return;
  }

  const user = getState().users.find((u) => u.email.toLowerCase() === normalized);
  if (!user || user.passwordHash !== (await sha256(password))) {
    throw new Error('Incorrect email or password.');
  }
  setSession(user.id);
}

export async function register({ name, email, password, company }) {
  const normalized = email.trim().toLowerCase();
  if (password.length < 8) throw new Error('Password must be at least 8 characters.');
  const taken =
    getState().users.some((u) => u.email.toLowerCase() === normalized) || (devAccount.email && normalized === devAccount.email);
  if (taken) throw new Error('An account with this email already exists.');

  const user = addUser({
    name: name.trim(),
    email: normalized,
    company: company?.trim() ?? '',
    role: 'user',
    passwordHash: await sha256(password),
  });
  setSession(user.id);
}

export async function signInWithGoogle() {
  throw new Error('Google sign-in is turned off in the demo. Use one of the sample accounts below.');
}

export async function resetPassword() {
  throw new Error('Password reset is not available in the demo.');
}

export function signOut() {
  setSession(null);
}

export async function seedDatabase() {
  throw new Error('Only available in Firebase mode.');
}
