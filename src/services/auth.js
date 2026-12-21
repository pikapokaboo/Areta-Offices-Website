// Demo-mode authentication.
// Passwords are SHA-256 hashed before being stored in the browser. This is fine for
// a demo, but it is NOT real security. Firebase Auth replaces this file later.

import { devAccount } from '../config';
import { addUser, getState } from './store';

const SESSION_KEY = 'areta-session';
export const DEV_USER_ID = '__dev__';

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function devUser() {
  return {
    id: DEV_USER_ID,
    name: 'Developer',
    email: devAccount.email,
    role: 'dev',
    company: 'Dev account',
    suite: '',
  };
}

export function getSessionUserId() {
  return localStorage.getItem(SESSION_KEY);
}

/** Resolves the signed-in user from the session id and the current state. */
export function resolveUser(sessionId, users) {
  if (!sessionId) return null;
  if (sessionId === DEV_USER_ID) return devAccount.enabled ? devUser() : null;
  return users.find((u) => u.id === sessionId) ?? null;
}

export async function signIn(email, password) {
  const normalized = email.trim().toLowerCase();

  if (devAccount.enabled && normalized === devAccount.email && password === devAccount.password) {
    localStorage.setItem(SESSION_KEY, DEV_USER_ID);
    return devUser();
  }

  const user = getState().users.find((u) => u.email.toLowerCase() === normalized);
  if (!user || user.passwordHash !== (await sha256(password))) {
    throw new Error('Incorrect email or password.');
  }
  localStorage.setItem(SESSION_KEY, user.id);
  return user;
}

export async function register({ name, email, password, company }) {
  const normalized = email.trim().toLowerCase();
  if (password.length < 8) throw new Error('Password must be at least 8 characters.');
  const taken =
    getState().users.some((u) => u.email.toLowerCase() === normalized) ||
    (devAccount.email && normalized === devAccount.email);
  if (taken) throw new Error('An account with this email already exists.');

  const user = addUser({
    name: name.trim(),
    email: normalized,
    company: company?.trim() ?? '',
    role: 'user',
    passwordHash: await sha256(password),
  });
  localStorage.setItem(SESSION_KEY, user.id);
  return user;
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY);
}
