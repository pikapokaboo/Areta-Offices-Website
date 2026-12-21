// The app's in-memory state, shared by both backends.
//
// Components read it with useStore(). Only the backends (services/backends/*)
// write to it: the demo backend from localStorage, the Firebase backend from
// Firestore realtime listeners.

import { useSyncExternalStore } from 'react';

let state = null;
const listeners = new Set();

export function initState(initial) {
  state = initial;
}

export function getState() {
  return state;
}

export function setState(updater) {
  const patch = typeof updater === 'function' ? updater(state) : updater;
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function replaceState(next) {
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Subscribe a component to a slice of state.
 * The selector must return something already in state (e.g. `s => s.bookings`),
 * not a new object or array. Derive with useMemo instead.
 */
export function useStore(selector) {
  return useSyncExternalStore(subscribe, () => selector(state));
}
