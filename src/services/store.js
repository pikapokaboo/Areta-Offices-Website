// Data layer used by every component.
//
// Two interchangeable backends implement the same functions:
//   backends/demo.js      fictional data in localStorage (public portfolio demo)
//   backends/firebase.js  Firebase Auth + Firestore (the real site)
// See DATA_MODE in config.js. Components only ever import from here.
//
// Writes return promises. Most failures are reported through onStoreError (a toast);
// createBooking and addEnquiry throw instead, so their forms can show the message.

import { IS_FIREBASE } from '../config';
import { createPublicState } from '../data/seed';
import * as demo from './backends/demo';
import { initState, setState } from './state';

export { getState, useStore } from './state';

if (IS_FIREBASE) {
  // Show the built-in content straight away; Firestore listeners replace it as it loads.
  initState(createPublicState());
} else {
  demo.start();
}

const backendPromise = IS_FIREBASE
  ? import('./backends/firebase').then((m) => {
      m.start();
      return m;
    })
  : Promise.resolve(demo);

backendPromise.catch((e) => {
  console.error('[store] backend failed to start', e);
  setState({ authReady: true, backendError: e.message });
});

export const backend = () => backendPromise;

let errorHandler = (err) => console.error(err);
/** Register how write errors are shown (the ToastProvider does this). */
export function onStoreError(fn) {
  errorHandler = fn;
}

/** Wraps a backend function. Resolves to true on success, false if it failed (already reported). */
const reported =
  (name) =>
  async (...args) => {
    try {
      await (await backendPromise)[name](...args);
      return true;
    } catch (err) {
      errorHandler(err);
      return false;
    }
  };

/** Wraps a backend function and lets errors through to the caller. */
const thrown =
  (name) =>
  async (...args) =>
    (await backendPromise)[name](...args);

// ── Site content, suites, rooms ──────────────────────────────────────────
export const updateSite = reported('updateSite');
export const updateContent = reported('updateContent');
export const updateSuite = reported('updateSuite');
export const updateRoom = reported('updateRoom');
export const addRoom = reported('addRoom');
export const removeRoom = reported('removeRoom');
export const updateBookingSettings = reported('updateBookingSettings');

// ── Bookings ─────────────────────────────────────────────────────────────
export const createBooking = thrown('createBooking');
export const cancelBooking = reported('cancelBooking');

// ── Users & enquiries ────────────────────────────────────────────────────
export const updateUser = reported('updateUser');
export const addEnquiry = thrown('addEnquiry');
export const updateEnquiry = reported('updateEnquiry');
export const removeEnquiry = reported('removeEnquiry');

// ── Dev tools ────────────────────────────────────────────────────────────
export const resetDemoData = reported('resetDemoData');
export const regenerateDemoBookings = reported('regenerateDemoBookings');
export const seedDatabase = reported('seedDatabase');
