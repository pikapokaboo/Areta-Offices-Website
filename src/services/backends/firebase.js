// Firebase backend: Firebase Auth for accounts, Firestore for data.
//
// Firestore layout
//   settings/content   site text (announcement, hero, contact, testimonials, ...)
//   settings/booking   booking rules
//   suites/{number}    pricing & availability
//   rooms/{id}         bookable rooms
//   bookings/{id}      { roomId, userId, createdBy, title, start, end, createdAt }
//   locks/{roomId}_{ms} one doc per 15-minute block a booking covers. Security
//                      rules make these create-only, so two bookings can never
//                      claim the same block, even if two people click at once.
//   users/{uid}        profile + role
//   enquiries/{id}     tour requests and suite reminders
//
// Realtime listeners keep the shared state (services/state.js) up to date.
// Which collections we listen to depends on the signed-in user's role, matching
// what firestore.rules allows them to read.

import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  updateProfile,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { firebaseConfig } from '../../config';
import {
  bookingSettings as defaultSettings,
  content as defaultContent,
  defaultSite,
  rooms as defaultRooms,
  suites as defaultSuites,
  bySuiteNumber,
  suiteId,
} from '../../data/seed';
import { can } from '../../lib/roles';
import { validateBooking } from '../../lib/booking';
import { IMG } from '../../lib/assets';
import { getState, setState } from '../state';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export const LOCK_MINUTES = 15;
const BOOKING_HISTORY_DAYS = 60;

// ── Helpers ──────────────────────────────────────────────────────────────
const toISO = (v) => (v instanceof Timestamp ? v.toDate().toISOString() : v ?? null);

function fromDoc(snap) {
  const data = snap.data({ serverTimestamps: 'estimate' });
  const out = { id: snap.id };
  for (const [k, v] of Object.entries(data)) out[k] = v instanceof Timestamp ? toISO(v) : v;
  return out;
}

export function lockIds(roomId, start, end) {
  const ids = [];
  const step = LOCK_MINUTES * 60000;
  for (let t = new Date(start).getTime(); t < new Date(end).getTime(); t += step) ids.push(`${roomId}_${t}`);
  return ids;
}

const AUTH_ERRORS = {
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/invalid-login-credentials': 'Incorrect email or password.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/user-not-found': 'Incorrect email or password.',
  'auth/invalid-email': 'That email address doesn’t look right.',
  'auth/email-already-in-use': 'An account with this email already exists. Try signing in instead.',
  'auth/weak-password': 'Password must be at least 8 characters.',
  'auth/too-many-requests': 'Too many attempts. Please wait a minute and try again.',
  'auth/network-request-failed': 'Network error. Check your connection and try again.',
  'auth/operation-not-allowed': 'This sign-in method isn’t switched on in Firebase yet.',
  'auth/unauthorized-domain':
    'This website’s address isn’t allowed to sign in yet. Add it in Firebase: Authentication → Settings → Authorized domains.',
  'auth/account-exists-with-different-credential': 'This email is already registered with a password. Sign in with your password instead.',
};

function friendly(err) {
  if (err?.code === 'permission-denied') return new Error('You don’t have permission to do that.');
  if (err?.code && AUTH_ERRORS[err.code]) return new Error(AUTH_ERRORS[err.code]);
  return err instanceof Error ? err : new Error(String(err));
}

// ── Listeners ────────────────────────────────────────────────────────────
let seeded = false;
let lastSuites = null;
let lastRooms = null;
let roleUnsubs = [];
let profileUnsub = null;
let currentRole = null;
let pendingProfile = null; // name/company typed on the register form

function applySuites() {
  if (!lastSuites || (!seeded && lastSuites.length === 0)) return;
  const suites = [...lastSuites].sort(bySuiteNumber);
  const updated = suites.map((s) => s.updatedAt).filter(Boolean).sort().pop();
  setState({ suites, suitesUpdatedAt: updated ?? getState().suitesUpdatedAt });
}

function applyRooms() {
  if (!lastRooms || (!seeded && lastRooms.length === 0)) return;
  setState({ rooms: [...lastRooms].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)) });
}

const logErr = (e) => console.warn('[firestore]', e.code, e.message);

function startPublicListeners() {
  onSnapshot(doc(db, 'settings', 'content'), (snap) => {
    seeded = snap.exists();
    setState({ seeded, content: seeded ? { ...defaultContent, ...snap.data() } : getState().content });
    applySuites();
    applyRooms();
  }, logErr);
  onSnapshot(doc(db, 'settings', 'site'), (snap) => {
    if (snap.exists()) setState({ site: { ...defaultSite(), ...snap.data() } });
  }, logErr);
  onSnapshot(doc(db, 'settings', 'booking'), (snap) => {
    if (snap.exists()) setState({ bookingSettings: { ...defaultSettings, ...snap.data() } });
  }, logErr);
  onSnapshot(collection(db, 'suites'), (snap) => {
    lastSuites = snap.docs.map(fromDoc);
    applySuites();
  }, logErr);
  onSnapshot(collection(db, 'rooms'), (snap) => {
    lastRooms = snap.docs.map(fromDoc);
    applyRooms();
  }, logErr);
}

function stopRoleListeners() {
  roleUnsubs.forEach((u) => u());
  roleUnsubs = [];
}

function startRoleListeners(me) {
  stopRoleListeners();
  const onError = logErr;

  if (can(me, 'book')) {
    const since = Timestamp.fromDate(new Date(Date.now() - BOOKING_HISTORY_DAYS * 864e5));
    roleUnsubs.push(
      onSnapshot(query(collection(db, 'bookings'), where('end', '>=', since)), (snap) => setState({ bookings: snap.docs.map(fromDoc) }), onError),
    );
  } else {
    setState({ bookings: [] });
  }

  if (can(me, 'manage')) {
    roleUnsubs.push(onSnapshot(query(collection(db, 'users'), where('role', 'in', ['user', 'tenant', 'admin'])), (snap) => setState({ users: snap.docs.map(fromDoc) }), onError));
    roleUnsubs.push(
      onSnapshot(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc')), (snap) => setState({ enquiries: snap.docs.map(fromDoc) }), onError),
    );
  } else {
    setState({ users: [me], enquiries: [] });
  }
}

async function ensureProfile(fbUser) {
  const extra = pendingProfile ?? {};
  pendingProfile = null;
  await setDoc(doc(db, 'users', fbUser.uid), {
    name: extra.name || fbUser.displayName || fbUser.email.split('@')[0],
    email: fbUser.email.toLowerCase(),
    company: extra.company || '',
    suite: '',
    role: 'user',
    createdAt: serverTimestamp(),
  });
}

export function start() {
  startPublicListeners();

  onAuthStateChanged(auth, (fbUser) => {
    profileUnsub?.();
    profileUnsub = null;

    if (!fbUser) {
      stopRoleListeners();
      currentRole = null;
      setState({ sessionId: null, authReady: true, users: [], bookings: [], enquiries: [] });
      return;
    }

    profileUnsub = onSnapshot(
      doc(db, 'users', fbUser.uid),
      (snap) => {
        if (!snap.exists()) {
          ensureProfile(fbUser).catch((e) => {
            console.error('[auth] could not create profile', e);
            setState({ authReady: true, authError: friendly(e).message });
          });
          return;
        }
        const me = fromDoc(snap);
        // Keep the full users list for admins; otherwise just me.
        const others = can(me, 'manage') ? getState().users.filter((u) => u.id !== me.id) : [];
        setState({ sessionId: me.id, authReady: true, users: [...others, me] });
        if (me.role !== currentRole) {
          currentRole = me.role;
          startRoleListeners(me);
        }
      },
      (e) => {
        console.error('[auth] profile listener', e);
        setState({ authReady: true, authError: friendly(e).message });
      },
    );
  });
}

// ── Auth actions ─────────────────────────────────────────────────────────
export async function signIn(email, password) {
  try {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  } catch (e) {
    throw friendly(e);
  }
}

export async function register({ name, email, password, company }) {
  if (password.length < 8) throw new Error('Password must be at least 8 characters.');
  pendingProfile = { name: name.trim(), company: company?.trim() ?? '' };
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: name.trim() });
  } catch (e) {
    pendingProfile = null;
    throw friendly(e);
  }
}

export async function signInWithGoogle() {
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
  } catch (e) {
    if (e?.code === 'auth/popup-closed-by-user' || e?.code === 'auth/cancelled-popup-request') return;
    throw friendly(e);
  }
}

export async function resetPassword(email) {
  try {
    await sendPasswordResetEmail(auth, email.trim());
  } catch (e) {
    throw friendly(e);
  }
}

export async function signOut() {
  await fbSignOut(auth);
}

// ── Data actions ─────────────────────────────────────────────────────────
async function run(fn) {
  try {
    return await fn();
  } catch (e) {
    throw friendly(e);
  }
}

export const updateContent = (section, value) =>
  run(() => setDoc(doc(db, 'settings', 'content'), { [section]: value }, { mergeFields: [section] }));

export const updateSuite = (id, patch) => run(() => updateDoc(doc(db, 'suites', id), { ...patch, updatedAt: serverTimestamp() }));

export const addSuite = (suite) =>
  run(() =>
    runTransaction(db, async (tx) => {
      const ref = doc(db, 'suites', suiteId(suite.number));
      if ((await tx.get(ref)).exists()) throw new Error(`Suite ${suite.number} already exists.`);
      tx.set(ref, { ...suite, updatedAt: serverTimestamp() });
    }),
  );

export const removeSuite = (id) => run(() => deleteDoc(doc(db, 'suites', id)));

export const updateRoom = (id, patch) => run(() => updateDoc(doc(db, 'rooms', id), patch));

export const addRoom = (room) =>
  run(() =>
    addDoc(collection(db, 'rooms'), {
      kind: 'Meeting room',
      capacity: 4,
      features: [],
      image: IMG + 'meeting-room-small.jpg',
      active: true,
      order: Date.now(),
      ...room,
    }),
  );

export const removeRoom = (id) =>
  run(async () => {
    const batch = writeBatch(db);
    for (const b of getState().bookings.filter((x) => x.roomId === id)) {
      batch.delete(doc(db, 'bookings', b.id));
      lockIds(b.roomId, b.start, b.end).forEach((l) => batch.delete(doc(db, 'locks', l)));
    }
    batch.delete(doc(db, 'rooms', id));
    await batch.commit();
  });

export const updateBookingSettings = (patch) => run(() => setDoc(doc(db, 'settings', 'booking'), patch, { merge: true }));

export async function createBooking({ roomId, userId, start, end, title = '' }, { asAdmin = false } = {}) {
  const error = validateBooking({ roomId, userId, start, end }, getState(), { asAdmin });
  if (error) throw new Error(error);

  const me = auth.currentUser?.uid;
  const ref = doc(collection(db, 'bookings'));
  const batch = writeBatch(db);
  batch.set(ref, {
    roomId,
    userId,
    createdBy: me,
    title: title.trim(),
    start: Timestamp.fromDate(new Date(start)),
    end: Timestamp.fromDate(new Date(end)),
    createdAt: serverTimestamp(),
  });
  for (const id of lockIds(roomId, start, end)) {
    batch.set(doc(db, 'locks', id), { bookingId: ref.id, roomId, userId, createdBy: me });
  }
  try {
    await batch.commit();
  } catch (e) {
    if (e?.code === 'permission-denied') throw new Error('Sorry, that slot was just taken. Please pick another time.');
    throw friendly(e);
  }
  return { id: ref.id };
}

export const cancelBooking = (id) =>
  run(async () => {
    const b = getState().bookings.find((x) => x.id === id);
    if (!b) return;
    const batch = writeBatch(db);
    lockIds(b.roomId, b.start, b.end).forEach((l) => batch.delete(doc(db, 'locks', l)));
    batch.delete(doc(db, 'bookings', id));
    await batch.commit();
  });

export const updateUser = (id, patch) => run(() => updateDoc(doc(db, 'users', id), patch));

export const addEnquiry = (enquiry) =>
  run(() =>
    addDoc(collection(db, 'enquiries'), {
      kind: enquiry.kind,
      name: enquiry.name ?? '',
      email: enquiry.email ?? '',
      phone: enquiry.phone ?? '',
      company: enquiry.company ?? '',
      suite: enquiry.suite ?? '',
      preferredDate: enquiry.preferredDate ?? '',
      message: enquiry.message ?? '',
      status: 'new',
      createdAt: serverTimestamp(),
    }),
  );

export const updateEnquiry = (id, patch) => run(() => updateDoc(doc(db, 'enquiries', id), patch));

export const removeEnquiry = (id) => run(() => deleteDoc(doc(db, 'enquiries', id)));

/**
 * First run (`full`): copies the site content, website images, suites, rooms and
 * booking rules into Firestore. Only fills in what's missing, so anything already
 * edited (e.g. the gallery, before the rest was set up) is kept.
 * Afterwards: resets only the website text and images to the defaults in the code
 * (the developer can't overwrite business data like suites or rooms).
 */
export const seedDatabase = ({ full = false } = {}) =>
  run(async () => {
    const batch = writeBatch(db);
    if (!full) {
      batch.set(doc(db, 'settings', 'content'), defaultContent);
      batch.set(doc(db, 'settings', 'site'), defaultSite());
    } else {
      const writes = [
        [doc(db, 'settings', 'content'), defaultContent],
        [doc(db, 'settings', 'site'), defaultSite()],
        [doc(db, 'settings', 'booking'), defaultSettings],
        ...defaultSuites.map((s) => [doc(db, 'suites', s.id), { ...s, updatedAt: serverTimestamp() }]),
        ...defaultRooms.map((r, i) => [doc(db, 'rooms', r.id), { ...r, order: i }]),
      ];
      const existing = await Promise.all(writes.map(([ref]) => getDoc(ref).then((s) => s.exists())));
      writes.forEach(([ref, data], i) => existing[i] || batch.set(ref, data));
    }
    await batch.commit();
  });

// ── Website images ───────────────────────────────────────────────────────
export const updateSite = (patch) => run(() => setDoc(doc(db, 'settings', 'site'), patch, { mergeFields: Object.keys(patch) }));

/** Stores an uploaded (already compressed) image. Returns its src, "media:<id>". */
export const saveImage = ({ data, width, height, name }) =>
  run(async () => {
    const ref = await addDoc(collection(db, 'media'), {
      data,
      width,
      height,
      name: (name ?? '').slice(0, 200),
      createdBy: auth.currentUser?.uid ?? null,
      createdAt: serverTimestamp(),
    });
    return { src: `media:${ref.id}`, id: ref.id };
  });

export async function loadMedia(id) {
  const snap = await getDoc(doc(db, 'media', id));
  return snap.exists() ? snap.data().data : null;
}

export const deleteMedia = (id) => run(() => deleteDoc(doc(db, 'media', id)));

// Demo-only tools don't exist here.
export async function resetDemoData() {
  throw new Error('Not available with Firebase.');
}
export const regenerateDemoBookings = resetDemoData;
