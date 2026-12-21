// Sign-in actions. The backend (demo or Firebase, see store.js) does the work;
// the signed-in user then shows up in the store as `sessionId`.

import { devAccount } from '../config';
import { backend } from './store';
import { DEV_USER_ID, devUser } from './backends/demo';

export const signIn = async (email, password) => (await backend()).signIn(email, password);
export const register = async (data) => (await backend()).register(data);
export const signInWithGoogle = async () => (await backend()).signInWithGoogle();
export const resetPassword = async (email) => (await backend()).resetPassword(email);
export const signOut = async () => (await backend()).signOut();

/** Finds the signed-in user's profile. The demo dev account isn't in the users list. */
export function resolveUser(sessionId, users) {
  if (!sessionId) return null;
  if (sessionId === DEV_USER_ID) return devAccount.enabled ? devUser() : null;
  return users.find((u) => u.id === sessionId) ?? null;
}
